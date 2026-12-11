import type { Category, Product, SiteSetting } from "@/payload-types";
import { mediaUrl } from "@/lib/media";
import { priceInfo } from "@/lib/price";

/**
 * A small, serialisable view of a product for the browser-side tools
 * (compare, lock finder, smart home planner, recently viewed).
 * Prices are included only where the site shows them.
 */
export type ProductLite = {
  id: string;
  slug: string;
  name: string;
  model: string | null;
  href: string;
  image: string | null;
  badge: string | null;
  tagline: string | null;
  category: string;
  categorySlug: string;
  unlock: string[];
  doors: string[];
  connectivity: string | null;
  power: string | null;
  price: number | null;
  mrp: number | null;
  specs: { label: string; value: string }[];
};

export function toLite(p: Product, settings: SiteSetting, categories: Category[]): ProductLite {
  const cat = typeof p.category === "object" ? p.category : categories.find((c) => c.id === p.category);
  const price = priceInfo(p, settings);
  return {
    id: String(p.id),
    slug: p.slug,
    name: p.name,
    model: p.model ?? null,
    href: `/products/${cat?.slug ?? "all"}/${p.slug}`,
    image: mediaUrl(p.images?.[0]?.image, "card"),
    badge: p.badge ?? null,
    tagline: p.tagline ?? null,
    category: cat?.name ?? "",
    categorySlug: cat?.slug ?? "all",
    unlock: p.unlockMethods ?? [],
    doors: p.doorTypes ?? [],
    connectivity: p.connectivity ?? null,
    power: p.power ?? null,
    price: price.show ? (price.price ?? null) : null,
    mrp: price.show ? (price.mrp ?? null) : null,
    specs: (p.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
  };
}

export const CONNECTIVITY_LABEL: Record<string, string> = {
  wifi: "Wi-Fi app",
  bluetooth: "Bluetooth app",
  "wifi-optional": "Wi-Fi optional",
  none: "No app needed",
};

export const POWER_LABEL: Record<string, string> = {
  lithium: "Rechargeable lithium battery",
  aa: "AA / AAA batteries",
  mains: "Mains (wired)",
};
