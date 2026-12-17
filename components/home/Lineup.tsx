"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type LineupItem = { id: string; model: string; name: string; href: string; image: string | null; alt: string; badge?: string | null };
export type LineupGroup = { key: string; label: string; href: string; items: LineupItem[] };

/**
 * Locks stood side by side on a stone shelf, like hardware in a showroom,
 * with each model number set wide underneath. Tabs switch between door types.
 */
export function Lineup({ groups }: { groups: LineupGroup[] }) {
  const [active, setActive] = useState(groups[0]?.key);
  const group = groups.find((g) => g.key === active) ?? groups[0];
  if (!group) return null;

  return (
    <div>
      {groups.length > 1 ? (
        <div role="tablist" aria-label="Door type" className="container-lux flex gap-1 overflow-x-auto no-scrollbar">
          {groups.map((g) => {
            const on = g.key === group.key;
            return (
              <button
                key={g.key}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls="lineup-panel"
                onClick={() => setActive(g.key)}
                className={`min-h-11 shrink-0 rounded-full px-4 text-[15px] font-medium transition-colors ${on ? "bg-ink text-white" : "text-smoke hover:bg-ink/5 hover:text-ink"}`}
              >
                {g.label} <span className={on ? "text-white/60" : "text-mist"}>{g.items.length}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div id="lineup-panel" role="tabpanel" className="relative mt-6">
        <ul className="no-scrollbar flex snap-x gap-2 overflow-x-auto rail-pad">
          {group.items.map((p, i) => (
            <li key={p.id} className="w-[200px] shrink-0 snap-start sm:w-[232px]">
              <Link href={p.href} className="group block">
                <span className="relative block h-[230px] sm:h-[260px]">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={p.alt}
                      fill
                      sizes="232px"
                      preload={i < 3}
                      className="object-contain object-bottom transition-transform duration-500 ease-[var(--ease-lux)] group-hover:-translate-y-2"
                    />
                  ) : null}
                </span>
                {/* The shelf */}
                <span className="mt-0 block h-[10px] bg-sand shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_8px_14px_-10px_rgb(24_33_31/0.5)]" aria-hidden />
                <span className="mt-5 block px-1">
                  <span className="model-no block text-[30px] leading-none text-ink transition-colors group-hover:text-accent">{p.model}</span>
                  <span className="mt-2 block text-[14px] leading-snug text-smoke">{p.name}</span>
                  {p.badge ? <span className="mt-2 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[12px] font-medium text-accent">{p.badge}</span> : null}
                </span>
              </Link>
            </li>
          ))}
          <li className="w-[200px] shrink-0 snap-start sm:w-[232px]">
            <Link href={group.href} className="group flex h-[300px] flex-col justify-end rounded-[var(--radius-card)] border border-dashed border-ink/20 p-6 transition-colors hover:border-accent sm:h-[340px]">
              <span className="text-[19px] font-semibold leading-tight [font-stretch:112%]">See every {group.label.toLowerCase()} lock side by side</span>
              <span className="link-lux mt-3 !text-[15px]">Open the range</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
