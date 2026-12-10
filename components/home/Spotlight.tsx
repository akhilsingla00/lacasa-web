"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { UnlockIcon } from "../UnlockIcons";
import { unlockLabel } from "@/lib/catalog";

export function Spotlight({
  title,
  text,
  name,
  model,
  href,
  image,
  methods,
  highlights,
}: {
  title: string;
  text: string;
  name: string;
  model?: string | null;
  href: string;
  image?: string | null;
  methods: string[];
  highlights: string[];
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["12%", "-12%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  const glow = useTransform(scrollYProgress, [0.2, 0.5, 0.8], [0.2, 0.9, 0.2]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-ink text-stone">
      <motion.div style={{ opacity: glow }} className="pointer-events-none absolute left-1/4 top-1/2 size-[60vw] max-w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(169,132,79,0.35),transparent)]" />
      <div className="container-lux relative grid items-center gap-12 py-24 lg:grid-cols-2 lg:py-36">
        <motion.div style={{ y, rotate }} className="relative mx-auto aspect-[3/4] w-full max-w-[440px]">
          {image ? (
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-gradient-to-b from-charcoal to-graphite ring-1 ring-white/10">
              <Image src={image} alt={name} fill sizes="(min-width:1024px) 40vw, 90vw" className="object-contain p-10 drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
            </div>
          ) : null}
          <div className="absolute -bottom-5 -right-4 rounded-2xl bg-graphite/90 px-5 py-4 ring-1 ring-white/10 backdrop-blur sm:-right-10">
            <p className="eyebrow !text-bronze-light">{model}</p>
            <p className="mt-1 text-sm text-stone/80">{methods.length} ways to unlock</p>
          </div>
        </motion.div>

        <div>
          <p className="eyebrow !text-bronze-light">Flagship · {model}</p>
          <h2 className="display mt-5 text-5xl sm:text-6xl lg:text-7xl">{title}</h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-stone/70">{text}</p>
          <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {methods.slice(0, 9).map((m, i) => (
              <motion.li
                key={m}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ delay: i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 text-sm text-stone/85"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/5 ring-1 ring-white/10">
                  <UnlockIcon method={m} className="size-4 text-bronze-light" />
                </span>
                {unlockLabel(m)}
              </motion.li>
            ))}
          </ul>
          {highlights.length ? (
            <ul className="mt-10 space-y-3 border-t border-white/10 pt-8 text-sm text-stone/70">
              {highlights.slice(0, 3).map((h) => (
                <li key={h} className="flex gap-3">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-bronze" />
                  {h}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={href} className="btn-light">
              Discover {model} <ArrowRight className="size-4" strokeWidth={1.5} />
            </Link>
            <Link href="/products/smart-door-locks" className="btn-outline-light">
              All smart locks
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
