"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { compareList } from "@/lib/localList";
import { useCatalog, type MiniProduct } from "@/components/CatalogContext";


/** Floating bar that appears once something is picked to compare, on every page except /compare. */
export function CompareTray() {
  const products = useCatalog();
  const ids = compareList.useIds();
  const pathname = usePathname();
  const picked = ids.map((id) => products.find((p) => p.slug === id)).filter((p): p is MiniProduct => Boolean(p));
  const show = picked.length > 0 && !pathname.startsWith("/compare");

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.28, 0.11, 0.32, 1] }}
          className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-[640px] md:bottom-6"
          role="region"
          aria-label="Compare products"
        >
          <div className="glass-dark flex items-center gap-3 rounded-2xl p-2.5 pl-4 text-white shadow-2xl ring-1 ring-white/10">
            <p className="hidden shrink-0 text-[13px] text-white/70 sm:block" aria-live="polite">
              Compare <span className="font-semibold text-white">{picked.length}</span>/{compareList.max}
            </p>
            <ul className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto">
              {picked.map((p) => (
                <li key={p.slug} className="flex shrink-0 items-center gap-2 rounded-xl bg-white/10 py-1 pl-1 pr-1.5">
                  <span className="relative size-8 overflow-hidden rounded-lg bg-white">
                    {p.image ? <Image src={p.image} alt="" fill sizes="32px" className="object-contain p-0.5" /> : null}
                  </span>
                  <span className="text-[13px] font-medium">{p.model || p.name}</span>
                  <button type="button" onClick={() => compareList.remove(p.slug)} className="grid size-6 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white" aria-label={`Remove ${p.name}`}>
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <Link
              href={`/compare?p=${picked.map((p) => p.slug).join(",")}`}
              className={`btn shrink-0 !px-4 !py-2 !text-[14px] ${picked.length > 1 ? "bg-white text-ink hover:bg-stone" : "pointer-events-none bg-white/20 text-white/60"}`}
              aria-disabled={picked.length < 2}
            >
              {picked.length > 1 ? "Compare now" : "Pick one more"}
            </Link>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
