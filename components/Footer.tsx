import Image from "next/image";
import Link from "next/link";
import type { Category, SiteSetting, Solution } from "@/payload-types";
import { telUrl, whatsappUrl } from "@/lib/contact";

const Social = ({ href, label, d }: { href?: string | null; label: string; d: string }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full ring-1 ring-ink/10 transition hover:bg-ink hover:text-stone">
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
        <path d={d} />
      </svg>
    </a>
  ) : null;

const ICONS = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.8a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zm5.2-9.6a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z",
  facebook: "M13.5 21v-8.1h2.7l.4-3.2h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.3c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5v3.2h2.7V21h3.3z",
  youtube:
    "M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.3-1C16.6 3.6 12 3.6 12 3.6s-4.6 0-7.8.3c-.4.1-1.4.1-2.3 1C1.2 5.6 1 7.2 1 7.2S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.6.3 7.6.3s4.6 0 7.8-.3c.4-.1 1.4-.1 2.3-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.7 14.9V8.3l6.2 3.3-6.2 3.3z",
  linkedin:
    "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 110-4.2 2.1 2.1 0 010 4.2zM7.1 20.5H3.5V9h3.6v11.5z",
};

export function Footer({ settings, categories, solutions }: { settings: SiteSetting; categories: Category[]; solutions: Solution[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-sand text-ink">
      <div className="container-lux grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:py-20">
        <div>
          <Image src="/brand/lacasa-logo.png" alt="LACASA" width={1281} height={398} className="h-10 w-auto" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-charcoal/80">
            Premium smart locks, touch panels and home automation, designed for Indian homes, builders and hotels.
          </p>
          <div className="mt-6 flex gap-2">
            <Social href={settings.instagram} label="Instagram" d={ICONS.instagram} />
            <Social href={settings.facebook} label="Facebook" d={ICONS.facebook} />
            <Social href={settings.youtube} label="YouTube" d={ICONS.youtube} />
            <Social href={settings.linkedin} label="LinkedIn" d={ICONS.linkedin} />
          </div>
        </div>
        <div>
          <p className="eyebrow">Products</p>
          <ul className="mt-5 space-y-1 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/products/${c.slug}`} className="inline-block py-1 text-charcoal/80 transition hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Company</p>
          <ul className="mt-5 space-y-1 text-sm">
            {solutions.map((s) => (
              <li key={s.id}>
                <Link href={`/solutions/${s.slug}`} className="inline-block py-1 text-charcoal/80 transition hover:text-ink">
                  {s.menuLabel || s.title}
                </Link>
              </li>
            ))}
            {[
              ["/projects", "Projects"],
              ["/partners", "Become a partner"],
              ["/about", "About LACASA"],
              ["/support", "Support & warranty"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="inline-block py-1 text-charcoal/80 transition hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Talk to us</p>
          <ul className="mt-5 space-y-3 text-sm text-charcoal/80">
            <li>
              <a href={whatsappUrl(settings.whatsapp, "Hi LACASA, I'd like to know more about your products.")} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                WhatsApp {settings.phone}
              </a>
            </li>
            {settings.phone2 ? (
              <li>
                <a href={telUrl(settings.phone2)} className="hover:text-ink">
                  Call {settings.phone2}
                </a>
              </li>
            ) : null}
            <li>
              <a href={`mailto:${settings.email}`} className="hover:text-ink">
                {settings.email}
              </a>
            </li>
            {settings.address ? <li className="whitespace-pre-line leading-relaxed">{settings.address}</li> : null}
            {settings.hours ? <li>{settings.hours}</li> : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-ink/10">
        <div className="container-lux flex flex-col gap-2 py-6 text-xs text-charcoal/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} LACASA®. {settings.legalName ? `A product of ${settings.legalName}.` : ""} All rights reserved.
          </p>
          <p className="flex gap-5">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/support" className="hover:text-ink">Warranty</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
