import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/cms/queries";
import { telUrl, whatsappUrl } from "@/lib/contact";
import { PageHero } from "@/components/PageHero";
import { EnquiryForm } from "@/components/EnquiryForm";
import { WhatsAppGlyph } from "@/components/ContactBar";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp or visit LACASA in Zirakpur (Chandigarh Tricity). Smart locks and home automation across India.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  const mapQuery = encodeURIComponent(`LACASA Automation, ${s.address ?? ""}`);
  return (
    <>
      <PageHero eyebrow="Contact" title="We'd love to hear from you." text="Questions about a product, a project or an installation? Message us on WhatsApp for the fastest reply." crumbs={[{ name: "Contact", path: "/contact" }]} />
      <section className="container-lux grid gap-12 pb-24 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <ul className="space-y-6">
            <li>
              <a href={whatsappUrl(s.whatsapp, "Hi LACASA,")} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-whatsapp text-white"><WhatsAppGlyph className="size-5" /></span>
                <span><span className="block text-sm text-smoke">WhatsApp</span><span className="text-lg group-hover:underline">{s.phone}</span></span>
              </a>
            </li>
            <li>
              <a href={telUrl(s.phone)} className="group flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-stone"><Phone className="size-5" strokeWidth={1.5} /></span>
                <span><span className="block text-sm text-smoke">Call</span><span className="text-lg group-hover:underline">{s.phone}{s.phone2 ? ` · ${s.phone2}` : ""}</span></span>
              </a>
            </li>
            <li>
              <a href={`mailto:${s.email}`} className="group flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-stone"><Mail className="size-5" strokeWidth={1.5} /></span>
                <span><span className="block text-sm text-smoke">Email</span><span className="text-lg group-hover:underline">{s.email}</span></span>
              </a>
            </li>
            {s.address ? (
              <li className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-stone"><MapPin className="size-5" strokeWidth={1.5} /></span>
                <span><span className="block text-sm text-smoke">Visit</span><span className="whitespace-pre-line text-lg">{s.address}</span></span>
              </li>
            ) : null}
            {s.hours ? (
              <li className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-stone"><Clock className="size-5" strokeWidth={1.5} /></span>
                <span><span className="block text-sm text-smoke">Hours</span><span className="text-lg">{s.hours}</span></span>
              </li>
            ) : null}
          </ul>
          <div className="mt-10 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-stone ring-1 ring-line">
            <iframe title="LACASA on Google Maps" src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} className="size-full grayscale-[0.4]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
        <div className="rounded-[var(--radius-card)] bg-stone p-6 sm:p-10">
          <h2 className="font-display text-[34px] font-[430] leading-[1.02] tracking-[-0.01em] sm:text-[42px]">Send us a message</h2>
          <div className="mt-8">
            <EnquiryForm kind="contact" />
          </div>
        </div>
      </section>
    </>
  );
}
