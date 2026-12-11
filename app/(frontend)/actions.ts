"use server";

import { headers } from "next/headers";
import { getPayloadClient, getSettings } from "@/lib/cms/queries";
import { enquirySchema, type EnquiryInput, type EnquiryResult } from "@/lib/enquiry";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { sendWithBrevo } from "@/lib/brevo";
import { siteUrl } from "@/lib/contact";

const KIND_LABEL = { quote: "Quote request", contact: "Contact form", partner: "Partner application", visit: "Home visit booking", warranty: "Warranty registration" } as const;

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Saves an enquiry from the website to the admin inbox and emails it to the team. */
export async function submitEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "Please check the form", field: String(issue?.path?.[0] ?? "") };
  }
  const data = parsed.data;
  if (data.website) return { ok: true }; // bot

  const h = await headers();
  if (!rateLimit(`enquiry:${clientIp(h)}`, 5, 10 * 60 * 1000)) {
    return { ok: false, error: "Too many requests. Please try again in a few minutes, or message us on WhatsApp." };
  }

  const payload = await getPayloadClient();

  // Only link products that really exist.
  const ids = (data.items ?? []).map((i) => i.id);
  const found = ids.length
    ? (await payload.find({ collection: "products", where: { id: { in: ids } }, depth: 0, limit: 50, select: { slug: true } })).docs.map((d) => String(d.id))
    : [];

  try {
    await payload.create({
      collection: "enquiries",
      overrideAccess: true,
      data: {
        kind: data.kind,
        status: "new",
        name: data.name,
        phone: data.phone,
        email: data.email || undefined,
        city: data.city,
        customerType: data.customerType,
        company: data.company,
        message: data.message,
        items: (data.items ?? []).map((i) => ({ product: found.includes(i.id) ? i.id : undefined, name: i.name, qty: i.qty })),
        preferredDate: data.preferredDate,
        timeSlot: data.timeSlot,
        address: data.address,
        productModel: data.productModel,
        invoiceNo: data.invoiceNo,
        sourcePage: data.sourcePage,
        utm: data.utm,
      },
    });
  } catch (e) {
    payload.logger.error({ err: e }, "Could not save enquiry");
    return { ok: false, error: "Something went wrong. Please message us on WhatsApp instead." };
  }

  // Email the team (doesn't block the visitor if email isn't set up yet).
  try {
    const s = await getSettings();
    const to = s.notifyEmail || s.email;
    const rows: [string, unknown][] = [
      ["Name", data.name],
      ["Phone", data.phone],
      ["Email", data.email],
      ["City", data.city],
      ["Customer type", data.customerType],
      ["Company", data.company],
      ["Message", data.message],
      [data.kind === "warranty" ? "Purchase date" : "Preferred date", data.preferredDate],
      ["Preferred time", data.timeSlot],
      ["Address", data.address],
      ["Product", data.productModel],
      ["Invoice no.", data.invoiceNo],
      ["Page", data.sourcePage],
    ];
    const items = (data.items ?? []).map((i) => `<li>${esc(i.qty)} × ${esc(i.name)}</li>`).join("");
    await sendWithBrevo({
      to: [{ email: to }],
      replyTo: data.email ? { email: data.email, name: data.name } : undefined,
      subject: `${KIND_LABEL[data.kind]} from ${data.name} (${data.phone})`,
      html: `<h2 style="font-family:Georgia,serif">${KIND_LABEL[data.kind]}</h2><table cellpadding="6">${rows
        .filter(([, v]) => v)
        .map(([k, v]) => `<tr><td style="color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`)
        .join("")}</table>${items ? `<p><b>Products</b></p><ul>${items}</ul>` : ""}<p><a href="${siteUrl()}/admin/collections/enquiries">Open the enquiry inbox</a></p>`,
    });
  } catch {
    // ignore: the enquiry is saved in the admin either way
  }

  return { ok: true };
}
