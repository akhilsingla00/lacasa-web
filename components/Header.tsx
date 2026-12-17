"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, ClipboardList, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useQuote } from "./QuoteProvider";
import { SearchDialog, type SearchItem } from "./SearchDialog";

export type NavCategory = {
  name: string;
  slug: string;
  tagline?: string | null;
  image?: string | null;
  products?: { name: string; href: string }[];
};
export type NavSolution = { label: string; slug: string };

/* Short labels for the bar; the full category name is used everywhere else. */
const SHORT: Record<string, string> = {
  "smart-door-locks": "Door Locks",
  "glass-door-locks": "Glass Locks",
  "hotel-door-locks": "Hotel Locks",
  "touch-panels": "Touch Panels",
  "motorized-curtains": "Curtains",
  "video-doorbells": "Doorbells",
  "sensors-smart-plugs": "Sensors",
};
const shortName = (c: NavCategory) => SHORT[c.slug] ?? c.name;

type NavLink = { name: string; href: string };
type Menu = { key: string; title: string; label: string; href: string; primary: NavLink[] };

const EASE = [0.28, 0.11, 0.32, 1] as const;

const HELP: NavLink[] = [
  { name: "Find the right lock", href: "/lock-finder" },
  { name: "Plan your smart home", href: "/planner" },
  { name: "Compare products", href: "/compare" },
  { name: "Book a home visit", href: "/book-visit" },
  { name: "Installation & support", href: "/support" },
  { name: "For builders & installers", href: "/partners" },
  { name: "Our projects", href: "/projects" },
];
const TALK: NavLink[] = [
  { name: "Contact", href: "/contact" },
  { name: "Your quote list", href: "/quote" },
  { name: "About LACASA", href: "/about" },
];

export function Header({
  categories,
  solutions,
  searchItems,
  announcement,
}: {
  categories: NavCategory[];
  solutions: NavSolution[];
  searchItems: SearchItem[];
  phone?: string;
  announcement?: string | null;
}) {
  const pathname = usePathname();
  const { count } = useQuote();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const timer = useRef<number | null>(null);

  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(null);
    setMobile(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const hover = (key: string | null) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(key), key ? 120 : 200);
  };

  const menus: Menu[] = [
    ...categories.map((c) => ({
      key: c.slug,
      title: shortName(c),
      label: c.name,
      href: `/products/${c.slug}`,
      primary: [...(c.products ?? []).slice(0, 6), { name: `All ${c.name}`, href: `/products/${c.slug}` }],
    })),
    {
      key: "solutions",
      title: "Solutions",
      label: "Solutions",
      href: solutions[0] ? `/solutions/${solutions[0].slug}` : "/products",
      primary: solutions.map((s) => ({ name: s.label, href: `/solutions/${s.slug}` })),
    },
  ];
  const active = menus.find((m) => m.key === open);

  return (
    <>
      <header className="sticky top-0 z-50" onMouseLeave={() => hover(null)}>
        <div className={`relative border-b transition-colors duration-300 ${active ? "border-line bg-paper" : "glass border-ink/[0.06]"}`}>
          <nav className="mx-auto flex h-14 max-w-[1180px] items-center justify-between px-4 sm:px-8" aria-label="Main">
            <Link href="/" aria-label="LACASA home" className="shrink-0 py-2" onMouseEnter={() => hover(null)}>
              <Image src="/brand/lacasa-logo.png" alt="LACASA" width={1281} height={398} preload className="h-[24px] w-auto" />
            </Link>

            <ul className="hidden flex-1 items-center justify-center lg:flex">
              {menus.map((m) => (
                <li key={m.key}>
                  <Link
                    href={m.href}
                    className={`relative block px-2 py-4 text-[13px] font-medium transition-colors xl:px-3 xl:text-[14px] ${
                      open === m.key || pathname.startsWith(m.href) ? "text-ink after:absolute after:inset-x-2 after:bottom-2.5 after:h-px after:bg-ink xl:after:inset-x-3" : "text-ink/70 hover:text-ink"
                    }`}
                    onMouseEnter={() => hover(m.key)}
                    onFocus={() => setOpen(m.key)}
                    aria-expanded={open === m.key}
                  >
                    {m.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/support" className="block px-2 py-4 text-[13px] font-medium text-ink/70 transition-colors hover:text-ink xl:px-3 xl:text-[14px]" onMouseEnter={() => hover(null)}>
                  Support
                </Link>
              </li>
            </ul>

            <div className="flex items-center" onMouseEnter={() => hover(null)}>
              <button type="button" onClick={() => setSearch(true)} className="grid size-11 place-items-center text-ink/80 transition hover:text-ink" aria-label="Search products">
                <Search className="size-[17px]" strokeWidth={1.6} />
              </button>
              <Link href="/quote" className="relative grid size-11 place-items-center text-ink/80 transition hover:text-ink" aria-label={`Quote list, ${count} items`}>
                <ClipboardList className="size-[18px]" strokeWidth={1.6} />
                {count > 0 ? (
                  <span className="absolute right-1.5 top-2 grid min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold leading-4 text-white">{count}</span>
                ) : null}
              </Link>
              <button type="button" onClick={() => setMobile(true)} className="grid size-11 place-items-center text-ink lg:hidden" aria-label="Open menu">
                <span className="relative block h-[9px] w-[17px]">
                  <span className="absolute inset-x-0 top-0 h-px bg-current" />
                  <span className="absolute inset-x-0 bottom-0 h-px bg-current" />
                </span>
              </button>
            </div>
          </nav>

          <AnimatePresence>
            {active ? (
              <motion.div
                key="flyout"
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.32, ease: EASE }}
                className="absolute inset-x-0 top-full hidden overflow-hidden border-b border-line bg-paper lg:block"
                onMouseEnter={() => hover(active.key)}
              >
                <motion.div
                  key={active.key}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: EASE, delay: 0.05 }}
                  className="mx-auto flex max-w-[1180px] gap-20 px-8 pb-14 pt-9"
                >
                  <div className="min-w-[320px]">
                    <p className="text-[14px] text-smoke">Explore {active.label}</p>
                    <ul className="mt-3.5 space-y-2">
                      {active.primary.map((l, i) => (
                        <li key={l.href + i}>
                          <Link href={l.href} className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink transition [font-stretch:114%] hover:text-accent">
                            {l.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {[
                    { title: "Get help", links: HELP },
                    { title: "Talk to us", links: TALK },
                  ].map((col) => (
                    <div key={col.title}>
                      <p className="text-[14px] text-smoke">{col.title}</p>
                      <ul className="mt-3.5 space-y-2.5">
                        {col.links.map((l) => (
                          <li key={l.href + l.name}>
                            <Link href={l.href} className="text-[14px] font-medium text-ink/90 transition hover:text-accent">
                              {l.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        {announcement ? <div className="bg-ink px-4 py-2.5 text-center text-[14px] text-white/85">{announcement}</div> : null}
      </header>

      {/* Blur the page while a flyout is open, so the menu reads as a layer above it. */}
      <AnimatePresence>
        {active ? (
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 top-14 z-40 hidden bg-paper/40 backdrop-blur-xl lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {mobile ? (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-paper lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex h-14 items-center justify-between px-4">
              <Image src="/brand/lacasa-logo.png" alt="LACASA" width={1281} height={398} className="h-[22px] w-auto" />
              <button type="button" onClick={() => setMobile(false)} className="grid size-11 place-items-center" aria-label="Close menu">
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>
            <motion.div
              className="flex-1 overflow-y-auto px-8 pb-12 pt-4 sm:px-12"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE, delay: 0.05 }}
            >
              <ul className="space-y-1">
                {menus.map((m) => (
                  <li key={m.key}>
                    <Link href={m.href} className="flex items-center justify-between py-1.5 text-[28px] font-semibold tracking-[-0.02em] text-ink [font-stretch:114%]">
                      {m.label}
                      <ChevronRight className="size-5 shrink-0 text-mist" strokeWidth={1.6} />
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-8 space-y-3 text-[17px] text-charcoal">
                {[...HELP, ...TALK].map((l) => (
                  <li key={l.href + l.name}>
                    <Link href={l.href}>{l.name}</Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SearchDialog open={search} onClose={() => setSearch(false)} items={searchItems} />
    </>
  );
}
