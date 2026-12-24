import Image from "next/image";
import Link from "next/link";
import { Download, MapPin, Phone } from "lucide-react";
import type { SiteSetting } from "@/payload-types";
import { telUrl, whatsappUrl } from "@/lib/contact";
import { mediaUrl } from "@/lib/media";
import { SCENES } from "@/lib/scenes";
import { WhatsAppGlyph } from "./ContactBar";

/** Closing band: the three ways to reach LACASA, with the real numbers and address from Site Settings. */
export function CtaBand({ settings, title = "Let's plan your smart home.", text }: { settings: SiteSetting; title?: string; text?: string }) {
  const catalog = mediaUrl(settings.catalog, "original");
  const ways = [
    {
      icon: <WhatsAppGlyph className="size-5" />,
      label: "Chat on WhatsApp",
      detail: "Prices, photos and answers from the team",
      href: whatsappUrl(settings.whatsapp, "Hi LACASA, I'd like help planning my smart home."),
      external: true,
    },
    settings.phone
      ? { icon: <Phone className="size-5" strokeWidth={1.5} />, label: `Call ${settings.phone}`, detail: settings.hours ?? "Talk it through with us", href: telUrl(settings.phone), external: false }
      : null,
    settings.address
      ? { icon: <MapPin className="size-5" strokeWidth={1.5} />, label: "Visit or book a home visit", detail: settings.address.replace(/\n/g, ", "), href: "/book-visit", external: false }
      : null,
  ].filter((w): w is NonNullable<typeof w> => Boolean(w));

  return (
    <section className="relative overflow-hidden bg-night text-white">
      <Image src={SCENES.evening} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/45 to-night/90 to-75% max-lg:to-night/85" aria-hidden />
      <div className="container-lux relative grid gap-12 py-24 sm:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center">
        <div>
          <h2 className="headline max-w-[14ch] text-white">{title}</h2>
          <p className="mt-5 max-w-[44ch] text-[18px] leading-[1.5] text-white/85">
            {text ?? "Tell us about your home, project or property. We suggest the right products, share prices and arrange installation anywhere in India."}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/quote" className="btn-light">
              Request a quote
            </Link>
            {catalog ? (
              <a href={catalog} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[15px] font-medium text-accent-light underline decoration-accent-light/30 underline-offset-[5px] hover:decoration-accent-light">
                <Download className="size-4" strokeWidth={1.8} /> Download the catalogue
              </a>
            ) : null}
          </div>
        </div>
        <ul className="border-t border-white/15">
          {ways.map((w) => {
            const inner = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/[0.07] text-accent-light ring-1 ring-white/10 transition-colors group-hover:bg-accent group-hover:text-white">{w.icon}</span>
                <span className="min-w-0">
                  <span className="block text-[18px] font-semibold">{w.label}</span>
                  <span className="block text-[14px] text-white/75">{w.detail}</span>
                </span>
              </>
            );
            return (
              <li key={w.label} className="border-b border-white/15">
                {w.external ? (
                  <a href={w.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-5">
                    {inner}
                  </a>
                ) : (
                  <Link href={w.href} className="group flex items-center gap-4 py-5">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
