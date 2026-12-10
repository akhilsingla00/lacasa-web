"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useQuote } from "./QuoteProvider";
import { SearchDialog, type SearchItem } from "./SearchDialog";

export type NavCategory = { name: string; slug: string; tagline?: string | null; image?: string | null };
export type NavSolution = { label: string; slug: string };

export function Header({
  categories,
  solutions,
  searchItems,
  phone,
  announcement,
}: {
  categories: NavCategory[];
  solutions: NavSolution[];
  searchItems: SearchItem[];
  phone: string;
  announcement?: string | null;
}) {
  const pathname = usePathname();
  const { count } = useQuote();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<null | "products" | "solutions">(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus after navigating to another page.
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
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const hover = (menu: "products" | "solutions" | null) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (menu) setOpen(menu);
    else closeTimer.current = window.setTimeout(() => setOpen(null), 160);
  };

  const navLink = "relative px-3 py-2 text-[13px] font-medium tracking-wide text-charcoal transition hover:text-ink";

  return (
    <>
      {announcement ? (
        <div className="bg-ink px-4 py-2 text-center text-[12px] tracking-wide text-stone/90">{announcement}</div>
      ) : null}
      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${scrolled || open ? "bg-paper/90 shadow-[0_1px_0_0_var(--color-line)] backdrop-blur-xl" : "bg-paper/0"}`}
        onMouseLeave={() => hover(null)}
      >
        <div className="container-lux flex h-[72px] items-center justify-between gap-6">
          <Link href="/" aria-label="LACASA home" className="shrink-0">
            <Image src="/brand/lacasa-logo.png" alt="LACASA" width={1281} height={398} preload className="h-8 w-auto sm:h-9" />
          </Link>

          <nav className="hidden items-center lg:flex" aria-label="Main">
            <button
              type="button"
              className={`${navLink} inline-flex items-center gap-1`}
              aria-expanded={open === "products"}
              onMouseEnter={() => hover("products")}
              onClick={() => setOpen(open === "products" ? null : "products")}
            >
              Products <ChevronDown className={`size-3.5 transition ${open === "products" ? "rotate-180" : ""}`} />
            </button>
            <button
              type="button"
              className={`${navLink} inline-flex items-center gap-1`}
              aria-expanded={open === "solutions"}
              onMouseEnter={() => hover("solutions")}
              onClick={() => setOpen(open === "solutions" ? null : "solutions")}
            >
              Solutions <ChevronDown className={`size-3.5 transition ${open === "solutions" ? "rotate-180" : ""}`} />
            </button>
            <Link href="/projects" className={navLink} onMouseEnter={() => hover(null)}>Projects</Link>
            <Link href="/partners" className={navLink} onMouseEnter={() => hover(null)}>Partners</Link>
            <Link href="/about" className={navLink} onMouseEnter={() => hover(null)}>About</Link>
            <Link href="/contact" className={navLink} onMouseEnter={() => hover(null)}>Contact</Link>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setSearch(true)} className="grid size-10 place-items-center rounded-full text-charcoal transition hover:bg-stone" aria-label="Search products">
              <Search className="size-[18px]" strokeWidth={1.5} />
            </button>
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hidden size-10 place-items-center rounded-full text-charcoal transition hover:bg-stone sm:grid xl:hidden" aria-label="Call us">
              <Phone className="size-[18px]" strokeWidth={1.5} />
            </a>
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hidden items-center gap-2 px-2 text-[13px] text-charcoal xl:inline-flex">
              <Phone className="size-4" strokeWidth={1.5} /> {phone}
            </a>
            <Link href="/quote" className="relative grid size-10 place-items-center rounded-full text-charcoal transition hover:bg-stone" aria-label={`Quote list, ${count} items`}>
              <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
              {count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-bronze px-1 text-[10px] font-semibold leading-5 text-white">{count}</span>
              ) : null}
            </Link>
            <Link href="/quote" className="btn-dark ml-1 hidden !px-5 !py-2.5 md:inline-flex">Get a quote</Link>
            <button type="button" onClick={() => setMobile(true)} className="grid size-10 place-items-center rounded-full text-ink lg:hidden" aria-label="Open menu">
              <Menu className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open ? (
            <motion.div
              key={open}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full hidden border-t border-line bg-paper/97 backdrop-blur-xl lg:block"
              onMouseEnter={() => hover(open)}
            >
              {open === "products" ? (
                <div className="container-lux grid grid-cols-4 gap-4 py-8">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/products/${c.slug}`} className="group flex items-center gap-4 rounded-2xl p-3 transition hover:bg-stone">
                      <span className="on-stone relative size-20 shrink-0 overflow-hidden rounded-xl bg-stone">
                        {c.image ? <Image src={c.image} alt="" fill sizes="80px" className="product-shot object-contain p-2" /> : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{c.name}</span>
                        {c.tagline ? <span className="mt-1 line-clamp-2 block text-xs text-smoke">{c.tagline}</span> : null}
                      </span>
                    </Link>
                  ))}
                  <Link href="/products" className="group flex items-center justify-between rounded-2xl bg-ink p-5 text-stone">
                    <span>
                      <span className="eyebrow !text-bronze-light">Full range</span>
                      <span className="display mt-2 block text-2xl">View all products</span>
                    </span>
                    <ArrowRight className="size-5 transition group-hover:translate-x-1" strokeWidth={1.4} />
                  </Link>
                </div>
              ) : (
                <div className="container-lux grid grid-cols-4 gap-4 py-8">
                  {solutions.map((s) => (
                    <Link key={s.slug} href={`/solutions/${s.slug}`} className="group rounded-2xl border border-line p-6 transition hover:border-bronze/40 hover:bg-white">
                      <span className="eyebrow">Solutions</span>
                      <span className="display mt-3 block text-[28px]">{s.label}</span>
                      <span className="mt-6 inline-flex items-center gap-2 text-sm text-smoke group-hover:text-ink">
                        Explore <ArrowRight className="size-4" strokeWidth={1.4} />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobile ? (
          <motion.div
            className="fixed inset-0 z-[60] flex flex-col bg-paper lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="container-lux flex h-[72px] items-center justify-between">
              <Image src="/brand/lacasa-logo.png" alt="LACASA" width={1281} height={398} className="h-8 w-auto" />
              <button type="button" onClick={() => setMobile(false)} className="grid size-10 place-items-center rounded-full" aria-label="Close menu">
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="container-lux flex-1 overflow-y-auto pb-10">
              <p className="eyebrow mt-4">Products</p>
              <ul className="mt-3 divide-y divide-line">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/products/${c.slug}`} className="flex items-center justify-between py-3.5 text-lg">
                      {c.name} <ArrowRight className="size-4 text-mist" strokeWidth={1.4} />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="eyebrow mt-8">Solutions</p>
              <ul className="mt-3 divide-y divide-line">
                {solutions.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/solutions/${s.slug}`} className="flex items-center justify-between py-3.5 text-lg">
                      {s.label} <ArrowRight className="size-4 text-mist" strokeWidth={1.4} />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-8 grid grid-cols-2 gap-3 text-[15px]">
                {[
                  ["/projects", "Projects"],
                  ["/partners", "Partners"],
                  ["/about", "About"],
                  ["/support", "Support"],
                  ["/contact", "Contact"],
                  ["/quote", "Quote list"],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="rounded-xl bg-stone px-4 py-3">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SearchDialog open={search} onClose={() => setSearch(false)} items={searchItems} />
    </>
  );
}
