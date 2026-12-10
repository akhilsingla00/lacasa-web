import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import type { SiteSetting } from "@/payload-types";
import { whatsappUrl } from "@/lib/contact";
import { mediaUrl } from "@/lib/media";
import { WhatsAppGlyph } from "./ContactBar";

export function CtaBand({ settings, title = "Let's plan your smart home.", text }: { settings: SiteSetting; title?: string; text?: string }) {
  const catalog = mediaUrl(settings.catalog, "original");
  return (
    <section className="container-lux py-20 lg:py-28">
      <div className="relative overflow-hidden rounded-[2rem] bg-graphite px-6 py-16 text-stone sm:px-12 lg:px-20 lg:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(169,132,79,0.35),transparent)]" />
        <p className="eyebrow !text-bronze-light">Free consultation</p>
        <h2 className="display mt-5 max-w-3xl text-4xl sm:text-5xl lg:text-6xl">{title}</h2>
        <p className="mt-5 max-w-xl text-stone/70">
          {text ?? "Tell us about your home, project or property. Our team suggests the right products, shares pricing and arranges installation anywhere in India."}
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href={whatsappUrl(settings.whatsapp, "Hi LACASA, I'd like help planning my smart home.")} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white hover:brightness-110">
            <WhatsAppGlyph className="size-4" /> Chat on WhatsApp
          </a>
          <Link href="/quote" className="btn-light">
            Request a quote <ArrowRight className="size-4" strokeWidth={1.5} />
          </Link>
          {catalog ? (
            <a href={catalog} target="_blank" rel="noopener noreferrer" className="btn-outline-light">
              <Download className="size-4" strokeWidth={1.5} /> Download catalog
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
