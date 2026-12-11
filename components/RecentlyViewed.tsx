"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { recentList } from "@/lib/localList";
import { useCatalog } from "./CatalogContext";

/** Remembers that this product was opened (in the visitor's browser only). */
export function RecordView({ slug }: { slug: string }) {
  useEffect(() => {
    recentList.push(slug);
  }, [slug]);
  return null;
}

/** A row of the products this visitor looked at recently. Renders nothing until there are some. */
export function RecentlyViewed({ exclude, title = "Recently viewed.", className = "" }: { exclude?: string; title?: string; className?: string }) {
  const ids = recentList.useIds();
  const catalog = useCatalog();
  const items = ids
    .filter((id) => id !== exclude)
    .map((id) => catalog.find((p) => p.slug === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 6);
  if (!items.length) return null;
  return (
    <section className={className} aria-label="Recently viewed products">
      <div className="container-lux flex items-end justify-between gap-4">
        <h2 className="text-[28px] font-semibold tracking-[-0.025em] sm:text-[32px]">{title}</h2>
        <button type="button" onClick={() => recentList.clear()} className="text-[14px] text-smoke hover:text-ink">
          Clear
        </button>
      </div>
      <ul className="no-scrollbar mt-6 flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 sm:px-8 xl:px-[calc((100vw-1180px)/2+2rem)]">
        {items.map((p) => (
          <li key={p.slug} className="w-[200px] shrink-0 snap-start">
            <Link href={p.href} className="group block rounded-2xl bg-stone p-4 transition hover:bg-sand">
              <span className="relative block aspect-square">
                {p.image ? <Image src={p.image} alt={p.name} fill sizes="200px" className="object-contain mix-blend-multiply transition duration-500 group-hover:scale-105" /> : null}
              </span>
              <span className="mt-3 block text-[15px] font-semibold">{p.model || p.name}</span>
              <span className="block truncate text-[13px] text-smoke">{p.category}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
