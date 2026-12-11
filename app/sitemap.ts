import type { MetadataRoute } from "next";
import { getCategories, getProducts, getSolutions, productPath } from "@/lib/cms/queries";
import { siteUrl } from "@/lib/contact";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [categories, products, solutions] = await Promise.all([getCategories(), getProducts(), getSolutions()]);
  const statics = ["", "/products", "/projects", "/partners", "/about", "/contact", "/support", "/quote", "/lock-finder", "/planner", "/compare", "/book-visit"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 }));
  return [
    ...statics,
    ...categories.map((c) => ({ url: `${base}/products/${c.slug}`, lastModified: c.updatedAt, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}${productPath(p, categories)}`, lastModified: p.updatedAt, priority: 0.9 })),
    ...solutions.map((s) => ({ url: `${base}/solutions/${s.slug}`, lastModified: s.updatedAt, priority: 0.7 })),
  ];
}
