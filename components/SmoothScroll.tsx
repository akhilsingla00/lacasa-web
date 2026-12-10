"use client";

import { useEffect } from "react";

/** Smooth wheel scrolling on desktop, loaded after the page is idle so it never delays the first paint. Skipped on touch screens and for reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let lenis: { raf: (t: number) => void; destroy: () => void } | null = null;
    let cancelled = false;
    const start = async () => {
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;
      lenis = new Lenis({ lerp: 0.1, anchors: true });
      raf = requestAnimationFrame(function loop(t) {
        lenis?.raf(t);
        raf = requestAnimationFrame(loop);
      });
    };
    const timer = window.setTimeout(start, 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);
  return null;
}
