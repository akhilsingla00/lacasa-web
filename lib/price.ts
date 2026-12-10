import type { Product, SiteSetting } from "@/payload-types";

export type PriceInfo = { show: boolean; price?: number; mrp?: number; note?: string | null };

/** Whether and what price to show for a product, following the site switch unless the product overrides it. */
export function priceInfo(p: Pick<Product, "price" | "mrp" | "priceDisplay">, s: Pick<SiteSetting, "showPrices" | "priceNote">): PriceInfo {
  const mode = p.priceDisplay ?? "site";
  const wanted = mode === "show" || (mode === "site" && s.showPrices !== false);
  if (!wanted || !p.price) return { show: false };
  return { show: true, price: p.price, mrp: p.mrp && p.mrp > p.price ? p.mrp : undefined, note: s.priceNote };
}
