"use client";

import Image from "next/image";
import { useState } from "react";
import { COLOURS } from "@/components/walk/ElitePanel";

const ICONS = "url(/home/elite-panel-icons.webp)";

/** The real Elite panel, photographed, with only its icons recoloured. */
export function EliteColours() {
  const [c, setC] = useState(COLOURS[1]);
  return (
    <div>
      <div className="relative aspect-[1028/376] w-full">
        <div aria-hidden className="absolute inset-[8%] blur-[60px] transition-[background-color] duration-700" style={{ backgroundColor: c.hex, opacity: 0.32 }} />
        <Image src="/home/elite-panel.webp" alt="LACASA Elite Series glass touch panel with ten backlit icons and a brass edge" fill sizes="(min-width:1024px) 860px, 100vw" className="object-contain drop-shadow-[0_40px_50px_rgb(0_0_0/0.55)]" />
        <div
          aria-hidden
          className="absolute inset-0 transition-[background-color] duration-700"
          style={{ backgroundColor: c.hex, maskImage: ICONS, WebkitMaskImage: ICONS, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
        />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
        <div role="group" aria-label="Backlight colour" className="-ml-2.5 flex">
          {COLOURS.map((s) => (
            <button key={s.name} type="button" aria-pressed={s === c} aria-label={s.name} onClick={() => setC(s)} className="grid size-11 place-items-center">
              <span className={`size-5 rounded-full transition-transform duration-300 ${s === c ? "scale-110 ring-1 ring-white ring-offset-[3px] ring-offset-night" : "hover:scale-110"}`} style={{ backgroundColor: s.hex }} />
            </button>
          ))}
        </div>
        <p className="text-[15px] text-white/70" aria-live="polite">
          {c.name}. Your icons and colours are made to order.
        </p>
      </div>
    </div>
  );
}
