"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { UnlockIcon } from "@/components/UnlockIcons";

const EASE = [0.28, 0.11, 0.32, 1] as const;

export type HeroFeature = { method: string; label: string };

function Callout({ f, i, side, reduce }: { f: HeroFeature; i: number; side: "l" | "r"; reduce: boolean | null }) {
  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, x: side === "l" ? -16 : 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, delay: 0.9 + i * 0.15, ease: EASE }}
      className={`flex items-center gap-3 ${side === "l" ? "flex-row-reverse text-right" : ""}`}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/[0.07] ring-1 ring-white/15 backdrop-blur">
        <UnlockIcon method={f.method} className="size-5 text-white" />
      </span>
      <span className="max-w-[150px] text-[15px] leading-tight text-white/80">{f.label}</span>
    </motion.li>
  );
}

/**
 * The home page's opening scene: a dark stage, a soft light behind the flagship product,
 * and its key features floating in around it. Everything settles once, then the product
 * drifts gently as you scroll away.
 */
export function HeroStage({ image, alt, features, children }: { image: string | null; alt: string; features: HeroFeature[]; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 120]);
  const glow = useTransform(scrollYProgress, [0, 0.8], reduce ? [1, 1] : [1, 0.3]);
  const left = features.slice(0, 2);
  const right = features.slice(2, 4);

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-night text-white">
      {/* stage light */}
      <motion.div aria-hidden style={{ opacity: glow }} className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[58%] h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(76_178_236/0.32),rgb(0_96_140/0.12)_55%,transparent)] blur-2xl sm:h-[900px] sm:w-[900px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(rgb(255_255_255)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />

      <div className="container-lux pt-14 text-center sm:pt-20">
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }} className="flex flex-col items-center">
          {children}
        </motion.div>
      </div>

      <div className="relative mx-auto mt-4 grid max-w-[1180px] items-center px-5 lg:grid-cols-[1fr_minmax(0,560px)_1fr] lg:px-8">
        <ul className="hidden space-y-10 justify-self-end lg:block">
          {left.map((f, i) => (
            <Callout key={f.method} f={f} i={i} side="l" reduce={reduce} />
          ))}
        </ul>
        {image ? (
          <motion.div
            style={{ y }}
            initial={reduce ? false : { opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.2, ease: EASE }}
            className="relative h-[360px] w-full sm:h-[500px] lg:h-[580px]"
          >
            <Image src={image} alt={alt} fill preload fetchPriority="high" sizes="(min-width:1024px) 560px, 100vw" className="object-contain drop-shadow-[0_40px_60px_rgb(0_0_0/0.6)]" />
          </motion.div>
        ) : null}
        <ul className="hidden space-y-10 lg:block">
          {right.map((f, i) => (
            <Callout key={f.method} f={f} i={i + 2} side="r" reduce={reduce} />
          ))}
        </ul>
      </div>

      {/* phones: features as a row of chips */}
      <ul className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-12 pt-2 lg:hidden">
        {features.map((f) => (
          <li key={f.method} className="flex shrink-0 items-center gap-2 rounded-full bg-white/[0.07] py-2 pl-2 pr-4 text-[13px] text-white/80 ring-1 ring-white/10">
            <UnlockIcon method={f.method} className="size-4 text-white" />
            {f.label}
          </li>
        ))}
      </ul>
      <div className="hidden h-16 lg:block" />
    </section>
  );
}
