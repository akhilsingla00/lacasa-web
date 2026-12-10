"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const EASE = [0.28, 0.11, 0.32, 1] as const;

/**
 * The one orchestrated moment on the home page: the headline settles first,
 * then the flagship lock rises into place and grows slightly as you scroll past it.
 */
export function HeroShowcase({ image, alt, children }: { image: string | null; alt: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0.2, 0.7], reduce ? [1, 1] : [0.94, 1.04]);

  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="flex flex-col items-center px-5"
      >
        {children}
      </motion.div>
      {image ? (
        <div ref={ref} className="relative mt-6 h-[380px] w-full max-w-[980px] sm:h-[520px] lg:h-[600px]">
          <motion.div
            className="absolute inset-0"
            style={{ scale }}
            initial={reduce ? false : { opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.25, ease: EASE }}
          >
            <Image src={image} alt={alt} fill preload fetchPriority="high" sizes="(min-width:1024px) 980px, 100vw" className="object-contain" />
          </motion.div>
        </div>
      ) : null}
    </div>
  );
}
