"use client";

import Image from "next/image";
import { useState } from "react";

const COLOURS = [
  { name: "Ice blue", value: "#7fd3ff" },
  { name: "Warm white", value: "#ffd9a0" },
  { name: "Champagne", value: "#e7c78f" },
  { name: "Emerald", value: "#5fe0b0" },
  { name: "Rose", value: "#ff9fb2" },
];

/** The Elite Series panel with a backlight colour picker: the glow behind it changes with the chosen colour. */
export function EliteGlow({ image }: { image?: string | null }) {
  const [c, setC] = useState(COLOURS[0]);
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink">
        <div
          className="absolute inset-0 transition-[background] duration-700"
          style={{ background: `radial-gradient(60% 55% at 50% 55%, ${c.value}33, transparent 70%)` }}
        />
        {image ? (
          <Image
            src={image}
            alt="LACASA Elite Series glass touch panel"
            fill
            sizes="(min-width:1024px) 50vw, 100vw"
            className="object-contain p-10 transition-[filter] duration-700"
            style={{ filter: `drop-shadow(0 0 28px ${c.value}55)` }}
          />
        ) : null}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="text-xs uppercase tracking-[0.2em] text-smoke">Backlight</span>
        {COLOURS.map((col) => (
          <button
            key={col.name}
            type="button"
            onClick={() => setC(col)}
            aria-pressed={c.name === col.name}
            title={col.name}
            className={`size-7 rounded-full ring-2 ring-offset-2 ring-offset-sand transition ${c.name === col.name ? "ring-ink" : "ring-transparent"}`}
            style={{ background: col.value }}
          >
            <span className="sr-only">{col.name}</span>
          </button>
        ))}
        <span className="text-xs text-smoke">{c.name}</span>
      </div>
    </div>
  );
}
