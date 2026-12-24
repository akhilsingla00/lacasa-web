"use client";

import { useRef } from "react";

export type Scene = { ceiling: number; lamp: number; glow: number; curtain: number; colour: number };

/* Glow colours: what the visitor sees on the swatch, and the light it casts (linear RGB). */
export const COLOURS: { name: string; hex: string; light: [number, number, number] }[] = [
  { name: "Lamplight", hex: "#ffb870", light: [1, 0.58, 0.28] },
  { name: "LACASA blue", hex: "#6cc3ff", light: [0.16, 1.0, 3.2] },
  { name: "Leaf green", hex: "#7fe3a0", light: [0.18, 1.9, 0.55] },
  { name: "Rose", hex: "#ff8fb4", light: [2.6, 0.3, 0.95] },
  { name: "Violet", hex: "#b79cff", light: [1.15, 0.36, 3.0] },
];

export const SCENES: { name: string; set: Omit<Scene, "colour"> }[] = [
  { name: "Evening", set: { ceiling: 1, lamp: 1, glow: 1, curtain: 1 } },
  { name: "Film night", set: { ceiling: 0, lamp: 0.12, glow: 1.5, curtain: 0 } },
  { name: "Good night", set: { ceiling: 0, lamp: 0, glow: 0.05, curtain: 0 } },
];

const ICONS = {
  ceiling: "M12 3v5M4 12.5C4 10 7.6 8 12 8s8 2 8 4.5ZM12 16v3M7.5 15.5 6 18M16.5 15.5 18 18",
  lamp: "M8 4h8l2.5 8h-13ZM12 12v8M8.5 20h7",
  glow: "M4 6h16v10H4ZM9 20h6M2 3l1 1M22 3l-1 1M2 19l1-1M22 19l-1-1",
  curtain: "M3 4h18M4.5 4v16M19.5 4v16M5 20c3.5-3 5-8 5-16M19 20c-3.5-3-5-8-5-16",
};

/**
 * A LACASA Elite touch panel on the page: black glass, a brass edge and backlit icons.
 * Four icons switch the room, the row below sets a whole scene, and the dots change the colour
 * of both the wall glow and the panel's own backlight.
 */
export function ElitePanel({ scene, onChange }: { scene: Scene; onChange: (next: Scene) => void }) {
  const colour = COLOURS[scene.colour];
  const dots = useRef<HTMLDivElement>(null);
  const keys = [
    { id: "ceiling", label: "Ceiling", on: scene.ceiling > 0.02, flip: () => ({ ceiling: scene.ceiling > 0.02 ? 0 : 1 }) },
    { id: "lamp", label: "Lamps", on: scene.lamp > 0.02, flip: () => ({ lamp: scene.lamp > 0.02 ? 0 : 1 }) },
    { id: "glow", label: "Wall glow", on: scene.glow > 0.06, flip: () => ({ glow: scene.glow > 0.06 ? 0 : 1 }) },
    { id: "curtain", label: "Curtains", on: scene.curtain > 0.5, flip: () => ({ curtain: scene.curtain > 0.5 ? 0 : 1 }) },
  ] as const;

  const pick = (i: number) => onChange({ ...scene, colour: i, glow: 1 });

  return (
    <div
      className="w-full max-w-[460px] rounded-[14px] bg-gradient-to-br from-[#e3c591] via-[#8d6a3c] to-[#d9b67d] p-[1.5px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)]"
      style={{ "--lit": colour.hex } as React.CSSProperties}
      role="group"
      aria-label="Control this room"
    >
      <div className="rounded-[12.5px] bg-[linear-gradient(155deg,#1a1c20_0%,#0a0b0d_38%,#050607_100%)] px-3 pb-3 pt-4 text-white sm:px-5 sm:pb-4 sm:pt-5">
        <div className="grid grid-cols-4">
          {keys.map((k) => (
            <button key={k.id} type="button" aria-pressed={k.on} onClick={() => onChange({ ...scene, ...k.flip() })} className="group flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-[10px] transition-colors hover:bg-white/[0.05]">
              <svg
                viewBox="0 0 24 24"
                className="size-8 transition-[color,filter,opacity] duration-500 sm:size-9"
                style={k.on ? { color: "var(--lit)", filter: "drop-shadow(0 0 7px var(--lit))" } : { color: "#fff", opacity: 0.45 }}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.1}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={ICONS[k.id]} />
              </svg>
              <span className={`text-[13px] transition-colors ${k.on ? "text-white" : "text-white/60"}`}>{k.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 border-t border-white/10 pt-3">
          <div className="flex">
            {SCENES.map((s) => (
              <button key={s.name} type="button" onClick={() => onChange({ ...s.set, colour: scene.colour })} className="min-h-11 whitespace-nowrap rounded-[8px] px-3 text-[14px] text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white">
                {s.name}
              </button>
            ))}
          </div>
          <div
            ref={dots}
            role="radiogroup"
            aria-label="Glow colour"
            className="flex"
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (scene.colour + step + COLOURS.length) % COLOURS.length;
              pick(next);
              (dots.current?.children[next] as HTMLElement | undefined)?.focus();
            }}
          >
            {COLOURS.map((c, i) => (
              <button key={c.name} type="button" role="radio" aria-checked={i === scene.colour} aria-label={c.name} title={c.name} tabIndex={i === scene.colour ? 0 : -1} onClick={() => pick(i)} className="grid h-11 w-9 place-items-center sm:w-7">
                <span className={`size-3.5 rounded-full transition-transform duration-300 ${i === scene.colour ? "scale-[1.25] ring-1 ring-white ring-offset-2 ring-offset-black" : "hover:scale-110"}`} style={{ backgroundColor: c.hex }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
