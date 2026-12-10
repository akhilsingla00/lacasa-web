"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type QuoteItem = { id: string; slug: string; name: string; model?: string | null; image?: string | null; href: string; qty: number };

type QuoteCtx = {
  items: QuoteItem[];
  count: number;
  add: (item: Omit<QuoteItem, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
  lastAdded: QuoteItem | null;
};

const Ctx = createContext<QuoteCtx | null>(null);
const KEY = "lacasa-quote-v1";

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [lastAdded, setLastAdded] = useState<QuoteItem | null>(null);

  // Load the saved list after the first render (localStorage isn't available on the server).
  useEffect(() => {
    let saved: unknown = [];
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {}
    if (Array.isArray(saved) && saved.length) Promise.resolve().then(() => setItems(saved as QuoteItem[]));
  }, []);

  const save = useCallback((next: QuoteItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const value = useMemo<QuoteCtx>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      add: (item, qty = 1) => {
        const existing = items.find((i) => i.id === item.id);
        const next = existing ? items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + qty } : i)) : [...items, { ...item, qty }];
        save(next);
        setLastAdded({ ...item, qty });
        window.setTimeout(() => setLastAdded(null), 3200);
      },
      setQty: (id, qty) => save(items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(999, qty)) } : i))),
      remove: (id) => save(items.filter((i) => i.id !== id)),
      clear: () => save([]),
      has: (id) => items.some((i) => i.id === id),
      lastAdded,
    }),
    [items, lastAdded, save],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useQuote() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useQuote must be used inside QuoteProvider");
  return ctx;
}
