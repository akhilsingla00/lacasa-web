"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { UnlockIcons } from "@/components/UnlockIcons";

export type LockItem = { id: string; model: string; name: string; tagline?: string | null; href: string; image: string | null; alt: string; badge?: string | null; price: string; unlock: string[] };
export type LockGroup = { key: string; label: string; href: string; items: LockItem[] };

/**
 * Every lock by model number. Pointing at a number puts that lock on the wall; pressing it opens the product.
 * On phones the same list becomes a row of cards to swipe.
 */
export function LockWall({ groups }: { groups: LockGroup[] }) {
  const [active, setActive] = useState(groups[0]?.key);
  const [chosen, setChosen] = useState<string | null>(null);
  const group = groups.find((g) => g.key === active) ?? groups[0];
  if (!group) return null;
  const item = group.items.find((i) => i.id === chosen) ?? group.items[0];

  return (
    <div>
      {groups.length > 1 ? (
        <div role="tablist" aria-label="Door type" className="container-lux flex gap-7 overflow-x-auto no-scrollbar">
          {groups.map((g) => {
            const on = g.key === group.key;
            return (
              <button
                key={g.key}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls="lock-wall"
                onClick={() => {
                  setActive(g.key);
                  setChosen(null);
                }}
                className={`min-h-11 shrink-0 border-b-2 text-[17px] font-medium transition-colors ${on ? "border-ink text-ink" : "border-transparent text-smoke hover:text-ink"}`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div id="lock-wall" role="tabpanel">
        {/* Large screens: the wall and the list */}
        <div className="container-lux mt-8 hidden gap-14 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative min-h-[620px] overflow-hidden rounded-[var(--radius-card)] bg-[radial-gradient(120%_90%_at_50%_0%,#ffffff_0%,#e9ecf2_55%,#d4dae4_100%)]">
            {group.items.map((p) =>
              p.image ? (
                <Image
                  key={p.id}
                  src={p.image}
                  alt={p.id === item.id ? p.alt : ""}
                  fill
                  sizes="600px"
                  className={`object-contain px-10 pb-36 pt-10 mix-blend-multiply transition-[opacity,transform] duration-500 ease-[var(--ease-lux)] ${p.id === item.id ? "" : "translate-y-3 opacity-0"}`}
                />
              ) : null,
            )}
            <div className="absolute inset-x-8 bottom-7 flex items-end justify-between gap-6">
              <div>
                <p className="max-w-[34ch] text-[16px] leading-snug text-charcoal">{item.tagline ?? item.name}</p>
                <div className="mt-3">
                  <UnlockIcons methods={item.unlock} limit={7} />
                </div>
              </div>
              <Link href={item.href} className="btn-dark shrink-0">
                See the {item.model}
              </Link>
            </div>
          </div>
          <ul className="flex flex-col justify-center border-t border-line">
            {group.items.map((p) => {
              const on = p.id === item.id;
              return (
                <li key={p.id} className="border-b border-line">
                  <Link href={p.href} onMouseEnter={() => setChosen(p.id)} onFocus={() => setChosen(p.id)} className="flex items-baseline gap-5 py-[9px]">
                    <span className={`model-no text-[38px] leading-[1.1] transition-[color,transform] duration-300 ${on ? "translate-x-2 text-accent" : "text-ink"}`}>{p.model}</span>
                    <span className="min-w-0 flex-1 truncate text-[15px] text-smoke">{p.badge ? `${p.name}, ${p.badge.toLowerCase()}` : p.name}</span>
                    <span className="shrink-0 text-[15px] tabular-nums">{p.price}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Phones and tablets */}
        <ul className="no-scrollbar mt-6 flex snap-x gap-3 overflow-x-auto rail-pad pb-2 lg:hidden">
          {group.items.map((p) => (
            <li key={p.id} className="w-[74vw] max-w-[320px] shrink-0 snap-start">
              <Link href={p.href} className="block h-full rounded-[var(--radius-card)] bg-[linear-gradient(180deg,#ffffff,#dfe4ec)] p-5">
                <span className="relative block h-[280px]">{p.image ? <Image src={p.image} alt={p.alt} fill sizes="320px" className="object-contain mix-blend-multiply" /> : null}</span>
                <span className="model-no mt-5 block text-[38px] leading-none">{p.model}</span>
                <span className="mt-1.5 block text-[15px] text-smoke">{p.name}</span>
                <span className="mt-3 block text-[15px] font-medium">{p.price}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
