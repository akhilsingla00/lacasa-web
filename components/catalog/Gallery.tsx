"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export function Gallery({ images, name }: { images: { src: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="aspect-square rounded-[var(--radius-card)] bg-stone" />;
  return (
    <div className="lg:sticky lg:top-32">
      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-[radial-gradient(120%_90%_at_50%_0%,#ffffff_0%,#e9ecf2_55%,#d4dae4_100%)] lg:aspect-[1/1.08]">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={images[i].src} alt={images[i].alt || name} fill preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} sizes="(min-width:1024px) 50vw, 100vw" className="object-contain p-8 mix-blend-multiply sm:p-12" />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 ? (
        <div className="no-scrollbar mt-4 flex justify-center gap-2 overflow-x-auto">
          {images.map((img, k) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show image ${k + 1}`}
              aria-current={k === i}
              className={`relative size-16 shrink-0 overflow-hidden rounded-xl bg-stone ring-2 ring-offset-2 transition ${k === i ? "ring-accent" : "ring-transparent hover:ring-line"}`}
            >
              <Image src={img.src} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
