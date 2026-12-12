import Image from "next/image";
import Link from "next/link";
import type { Category, SiteSetting, Solution } from "@/payload-types";
import { telUrl, whatsappUrl } from "@/lib/contact";

const Social = ({ href, label, d }: { href?: string | null; label: string; d: string }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-8 place-items-center rounded-full transition hover:bg-sand hover:text-ink">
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
  const cols: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    { title: "Shop and learn", links: [...categories.map((c) => ({ label: c.name, href: `/products/${c.slug}` })), { label: "All products", href: "/products" }] },
    { title: "Solutions", links: [...solutions.map((s) => ({ label: s.menuLabel || s.title, href: `/solutions/${s.slug}` })), { label: "Projects", href: "/projects" }] },
    {
      title: "Help",
      links: [
        { label: "Find the right lock", href: "/lock-finder" },
        { label: "Smart home planner", href: "/planner" },
        { label: "Compare products", href: "/compare" },
        { label: "Book a home visit", href: "/book-visit" },
        { label: "Installation & support", href: "/support" },
        { label: "Register warranty", href: "/support#register" },
        { label: "Request a quote", href: "/quote" },
        { label: "Chat on WhatsApp", href: whatsappUrl(settings.whatsapp, "Hi LACASA, I need some help."), external: true },
        { label: "Contact us", href: "/contact" },
      ],
    },
    {
      title: "About LACASA",
      links: [
        { label: "Our story", href: "/about" },
        { label: "For builders & installers", href: "/partners" },
        { label: "Privacy policy", href: "/privacy" },
      ],
    },
  ];
  return (
    <footer className="mt-3 bg-stone text-[12px] leading-[1.33] text-smoke">
      <div className="mx-auto max-w-[1080px] px-5 pb-6 pt-12 sm:px-6">
        <p className="border-b border-line pb-4">
          Prices shown include GST where listed. Installation is quoted separately for each home. LACASA® is a registered trademark.
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 md:grid-cols-5">
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="font-semibold text-ink">{c.title}</h3>
              <ul className="mt-2.5 space-y-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-charcoal/80 hover:text-ink hover:underline">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="text-charcoal/80 hover:text-ink hover:underline">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 md:col-span-1">
            <h3 className="font-semibold text-ink">Visit or call</h3>
            <address className="mt-2.5 space-y-2 not-italic text-charcoal/80">
              {settings.address ? <p className="whitespace-pre-line">{settings.address}</p> : null}
              <p>
                <a href={telUrl(settings.phone)} className="hover:text-ink hover:underline">{settings.phone}</a>
                {settings.phone2 ? (
                  <>
                    <br />
                    <a href={telUrl(settings.phone2)} className="hover:text-ink hover:underline">{settings.phone2}</a>
                  </>
                ) : null}
              </p>
              {settings.email ? (
                <p>
                  <a href={`mailto:${settings.email}`} className="hover:text-ink hover:underline">{settings.email}</a>
                </p>
              ) : null}
              {settings.hours ? <p>{settings.hours}</p> : null}
            </address>
            <div className="mt-4 flex gap-1 text-charcoal">
              <Social href={settings.instagram} label="Instagram" d={ICONS.instagram} />
              <Social href={settings.facebook} label="Facebook" d={ICONS.facebook} />
              <Social href={settings.youtube} label="YouTube" d={ICONS.youtube} />
              <Social href={settings.linkedin} label="LinkedIn" d={ICONS.linkedin} />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Copyright © {year} {settings.legalName || "LACASA"}. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <Image src="/brand/lacasa-logo.png" alt="LACASA" width={1281} height={398} className="h-4 w-auto opacity-80" />
            <span>India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
