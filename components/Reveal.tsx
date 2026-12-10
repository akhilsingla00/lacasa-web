"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";

/** Fades its children in, lifted slightly, the first time they scroll into view. */
export function Reveal({ children, delay = 0, y = 16, className }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, delay, ease: [0.28, 0.11, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A plain headline. Kept as a component so pages can change the tag in one place. */
export function RevealWords({ text, className, as: Tag = "h2" }: { text: string; className?: string; as?: "h1" | "h2" | "h3" | "p" }) {
  return <Tag className={className}>{text}</Tag>;
}
