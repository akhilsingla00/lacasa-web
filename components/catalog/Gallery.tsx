"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

export function Gallery({ images, name }: { images: { src: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="aspect-square rounded-[2rem] bg-stone" />;
  return (
    <div className="lg:sticky lg:top-24">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-stone">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,#ffffff,transparent)]" />
        <AnimatePresence mode="wait">
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={images[i].src} alt={images[i].alt || name} fill preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} sizes="(min-width:1024px) 50vw, 100vw" className="object-contain p-10 drop-shadow-[0_24px_40px_rgba(0,0,0,0.18)] sm:p-16" />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 ? (
        <div className="mt-4 flex gap-3 overflow-x-auto">
          {images.map((img, k) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show image ${k + 1}`}
              aria-current={k === i}
              className={`relative size-20 shrink-0 overflow-hidden rounded-2xl bg-stone ring-2 transition ${k === i ? "ring-ink" : "ring-transparent hover:ring-line"}`}
            >
              <Image src={img.src} alt="" fill sizes="80px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
