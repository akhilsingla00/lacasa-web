import Link from "next/link";
import { ChevronRight, Download } from "lucide-react";
import type { SiteSetting } from "@/payload-types";
import { whatsappUrl } from "@/lib/contact";
import { mediaUrl } from "@/lib/media";
import { WhatsAppGlyph } from "./ContactBar";

export function CtaBand({ settings, title = "Let's plan your smart home.", text }: { settings: SiteSetting; title?: string; text?: string }) {
  const catalog = mediaUrl(settings.catalog, "original");
  return (
    <section className="container-wide py-3">
      <div className="rounded-[var(--radius-card)] bg-stone px-6 py-20 text-center sm:py-28">
        <h2 className="headline mx-auto max-w-[18ch]">{title}</h2>
        <p className="subhead mx-auto mt-4 max-w-[44ch]">
          {text ?? "Tell us about your home, project or property. We suggest the right products, share prices and arrange installation anywhere in India."}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href={whatsappUrl(settings.whatsapp, "Hi LACASA, I'd like help planning my smart home.")} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white hover:brightness-110">
            <WhatsAppGlyph className="size-4" /> Chat on WhatsApp
          </a>
          <Link href="/quote" className="btn-outline">
            Request a quote
          </Link>
        </div>
        {catalog ? (
          <a href={catalog} target="_blank" rel="noopener noreferrer" className="link-lux mt-6">
            <Download className="size-4" strokeWidth={1.8} /> Download the catalogue <ChevronRight className="size-4" strokeWidth={2} />
          </a>
        ) : null}
      </div>
    </section>
  );
}
