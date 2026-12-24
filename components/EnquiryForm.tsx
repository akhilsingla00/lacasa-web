"use client";

import { useState, useTransition } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { submitEnquiry } from "@/app/(frontend)/actions";
import { CUSTOMER_TYPES } from "@/lib/catalog";
import type { EnquiryInput } from "@/lib/enquiry";

type Props = {
  kind: "quote" | "contact" | "partner" | "visit" | "warranty";
  /** Extra fields shown before the message (used by the visit and warranty forms). */
  extra?: React.ReactNode;
  messageLabel?: string;
  messagePlaceholder?: string;
  items?: { id: string; name: string; qty: number }[];
  submitLabel?: string;
  defaultCustomerType?: string;
  onSent?: () => void;
  companyField?: boolean;
};

export function EnquiryForm({ kind, items, submitLabel = "Send enquiry", defaultCustomerType, onSent, companyField = false, extra, messageLabel, messagePlaceholder }: Props) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="rounded-[var(--radius-card)] bg-stone p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-accent" strokeWidth={1.3} />
        <h3 className="mt-3 font-display text-[34px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[42px]">Thank you.</h3>
        <p className="mx-auto mt-3 max-w-sm text-smoke">We&apos;ve received your {kind === "partner" ? "application" : kind === "visit" ? "booking request" : kind === "warranty" ? "warranty registration" : "enquiry"}. Our team will call or WhatsApp you shortly, usually within a few working hours.</p>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => (f.get(k) as string | null) ?? undefined;
    const params = new URLSearchParams(window.location.search);
    const utm = ["utm_source", "utm_campaign", "utm_medium"].map((k) => params.get(k)).filter(Boolean).join(" / ");
    const input: EnquiryInput = {
      kind,
      name: get("name") ?? "",
      phone: get("phone") ?? "",
      email: get("email") ?? "",
      city: get("city"),
      customerType: (get("customerType") || undefined) as EnquiryInput["customerType"],
      company: get("company"),
      message: get("message"),
      preferredDate: get("preferredDate"),
      timeSlot: get("timeSlot"),
      address: get("address"),
      productModel: get("productModel"),
      invoiceNo: get("invoiceNo"),
      items,
      sourcePage: window.location.pathname,
      utm: utm || undefined,
      website: get("website") ?? "",
    };
    setError(null);
    start(async () => {
      const res = await submitEnquiry(input);
      if (res.ok) {
        setSent(true);
        onSent?.();
        const w = window as unknown as { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void };
        w.fbq?.("track", "Lead");
        w.gtag?.("event", "generate_lead", { form: kind });
      } else setError({ msg: res.error, field: res.field });
    });
  };

  const field = (name: string) => (error?.field === name ? "!border-red-400" : "");

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
      <label className="grid gap-1.5 text-sm">
        <span className="text-smoke">Name *</span>
        <input name="name" required autoComplete="name" className={`input-lux ${field("name")}`} />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="text-smoke">Mobile number *</span>
        <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxxxxxxx" className={`input-lux ${field("phone")}`} />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="text-smoke">Email</span>
        <input name="email" type="email" autoComplete="email" className={`input-lux ${field("email")}`} />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="text-smoke">City</span>
        <input name="city" autoComplete="address-level2" className="input-lux" />
      </label>
      <label className="grid gap-1.5 text-sm">
        <span className="text-smoke">I am a</span>
        <select name="customerType" defaultValue={defaultCustomerType ?? ""} className="input-lux">
          <option value="">Select…</option>
          {CUSTOMER_TYPES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      {companyField ? (
        <label className="grid gap-1.5 text-sm">
          <span className="text-smoke">Company / shop name</span>
          <input name="company" autoComplete="organization" className="input-lux" />
        </label>
      ) : (
        <div className="hidden sm:block" />
      )}
      {extra}
      <label className="grid gap-1.5 text-sm sm:col-span-2">
        <span className="text-smoke">{messageLabel ?? (kind === "partner" ? "Tell us about your business" : "Message")}</span>
        <textarea name="message" rows={4} className="input-lux resize-y" placeholder={messagePlaceholder ?? (kind === "quote" ? "Number of doors, door type, installation needed, timeline…" : "")} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error ? <p className="text-sm text-red-600 sm:col-span-2" role="alert">{error.msg}</p> : null}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-dark disabled:opacity-60">
          {pending ? "Sending…" : submitLabel} <ArrowRight className="size-4" strokeWidth={1.5} />
        </button>
        <p className="text-xs text-smoke">We reply within a few working hours. No spam, ever.</p>
      </div>
    </form>
  );
}
