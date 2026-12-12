"use client";

import { createContext, useContext } from "react";

/** A light list of every published product, shared with browser-side features (compare tray, recently viewed). */
export type MiniProduct = { slug: string; name: string; model?: string | null; image?: string | null; href: string; category: string };

const Ctx = createContext<MiniProduct[]>([]);

export function CatalogProvider({ products, children }: { products: MiniProduct[]; children: React.ReactNode }) {
  return <Ctx.Provider value={products}>{children}</Ctx.Provider>;
}

export const useCatalog = () => useContext(Ctx);
