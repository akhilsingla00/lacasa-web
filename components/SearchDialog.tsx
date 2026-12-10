"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type SearchItem = { name: string; model?: string | null; href: string; image?: string | null; category: string; keywords: string };

export function SearchDialog({ open, onClose, items }: { open: boolean; onClose: () => void; items: SearchItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) window.setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const close = () => {
    setQ("");
    setActive(0);
    onClose();
  };

  const results = useMemo(() => {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return items.slice(0, 8);
    return items.filter((i) => terms.every((t) => i.keywords.includes(t))).slice(0, 12);
  }, [q, items]);

  const go = (href: string) => {
    close();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/40 p-4 pt-[12vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div
            role="dialog"
            aria-label="Search products"
            className="w-full max-w-xl overflow-hidden rounded-3xl bg-paper shadow-2xl ring-1 ring-line"
            initial={{ y: 16, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 text-mist" strokeWidth={1.5} />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, results.length - 1));
                  if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
                  if (e.key === "Enter" && results[active]) go(results[active].href);
                  if (e.key === "Escape") close();
                }}
                placeholder="Search locks, panels, curtains… try “face” or “glass”"
                className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-mist"
              />
              <button type="button" onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-stone" aria-label="Close search">
                <X className="size-4" />
              </button>
            </div>
            <ul className="max-h-[60vh] overflow-y-auto p-2">
              {results.length ? (
                results.map((r, i) => (
                  <li key={r.href}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(r.href)}
                      className={`flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition ${i === active ? "bg-stone" : ""}`}
                    >
                      <span className="on-stone relative size-14 shrink-0 overflow-hidden rounded-xl bg-stone">
                        {r.image ? <Image src={r.image} alt="" fill sizes="56px" className="product-shot object-contain p-1.5" /> : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{r.name}</span>
                        <span className="block text-xs text-smoke">{r.category}</span>
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="p-6 text-center text-sm text-smoke">Nothing found. Ask us on WhatsApp and we&apos;ll help.</li>
              )}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
