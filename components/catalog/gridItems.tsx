import type { Category, Product, SiteSetting } from "@/payload-types";
import { ProductCard } from "../ProductCard";
import type { GridItem } from "./ProductGrid";
import { priceInfo } from "@/lib/price";

export function toGridItems(products: Product[], settings: SiteSetting, categories: Category[]): GridItem[] {
  return products.map((p) => {
    const price = priceInfo(p, settings);
    return {
      id: String(p.id),
      name: p.name,
      model: p.model,
      unlock: p.unlockMethods ?? [],
      doors: p.doorTypes ?? [],
      connectivity: p.connectivity,
      power: p.power,
      price: price.show ? price.price : null,
      specs: (p.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
      card: <ProductCard product={p} settings={settings} categories={categories} />,
    };
  });
}
