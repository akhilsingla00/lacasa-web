"use client";

import Image from "next/image";
import { useState } from "react";

/* Sample colours for the preview only. The real panel's backlight is personalised to order. */
const SWATCHES = [
  { name: "Ice white", hex: "#e8f6ff" },
  { name: "Lock blue", hex: "#6fd3ff" },
  { name: "Warm amber", hex: "#ffb25c" },
  { name: "Soft green", hex: "#7fe0a8" },
  { name: "Rose", hex: "#ff8fb1" },
];

/** The Elite Series panel on slate, with a backlight colour the visitor can change. */
export function EliteGlow({ image, alt }: { image: string; alt: string }) {
  const [c, setC] = useState(SWATCHES[1]);
  return (
    <div>
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[560px]">
        <div
          aria-hidden
          className="absolute inset-[12%] rounded-full blur-[70px] transition-[background-color] duration-700"
          style={{ backgroundColor: c.hex, opacity: 0.35 }}
        />
        <Image
          src={image}
          alt={alt}
          fill
          sizes="(min-width:1024px) 560px, 90vw"
          className="object-contain transition-[filter] duration-700"
          style={{ filter: `drop-shadow(0 0 18px ${c.hex}55)` }}
        />
      </div>
      <div className="mt-8 flex flex-col items-center gap-3">
        <div role="radiogroup" aria-label="Preview a backlight colour" className="flex gap-3">
          {SWATCHES.map((s) => {
            const on = s.hex === c.hex;
            return (
              <button
                key={s.hex}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={s.name}
                onClick={() => setC(s)}
                className={`grid size-11 place-items-center rounded-full ring-1 transition ${on ? "ring-white" : "ring-white/15 hover:ring-white/50"}`}
              >
                <span className="size-6 rounded-full" style={{ backgroundColor: s.hex, boxShadow: `0 0 14px ${s.hex}` }} />
              </button>
            );
          })}
        </div>
        <p className="text-[14px] text-white/60" aria-live="polite">
          {c.name}. A preview: your panel&apos;s colours are made to order.
        </p>
      </div>
    </div>
  );
}
