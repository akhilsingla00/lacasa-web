import "server-only";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Category, Product } from "@/payload-types";

export const getPayloadClient = () => getPayload({ config });

const published = { _status: { equals: "published" } } as const;

export const getSettings = cache(async () => (await getPayloadClient()).findGlobal({ slug: "site-settings", depth: 1 }));

export const getHome = cache(async () => (await getPayloadClient()).findGlobal({ slug: "home-page", depth: 2 }));

export const getCategories = cache(async () => {
  const res = await (await getPayloadClient()).find({ collection: "categories", depth: 1, limit: 100, sort: "order" });
  return res.docs;
});

export const getCategory = cache(async (slug: string) => {
  const res = await (await getPayloadClient()).find({ collection: "categories", where: { slug: { equals: slug } }, depth: 1, limit: 1 });
  return res.docs[0] ?? null;
});

export const getProducts = cache(async (categoryId?: string) => {
  const res = await (await getPayloadClient()).find({
    collection: "products",
    where: categoryId ? { and: [published, { category: { equals: categoryId } }] } : published,
    depth: 1,
    limit: 500,
    sort: "order",
  });
  return res.docs;
});

export const getProduct = cache(async (slug: string) => {
  const res = await (await getPayloadClient()).find({
    collection: "products",
    where: { and: [published, { slug: { equals: slug } }] },
    depth: 2,
    limit: 1,
  });
  return res.docs[0] ?? null;
});

export const getSolutions = cache(async () => {
  const res = await (await getPayloadClient()).find({ collection: "solutions", depth: 2, limit: 50, sort: "order" });
  return res.docs;
});

export const getSolution = cache(async (slug: string) => {
  const res = await (await getPayloadClient()).find({ collection: "solutions", where: { slug: { equals: slug } }, depth: 2, limit: 1 });
  return res.docs[0] ?? null;
});

export const getProjects = cache(async () => {
  const res = await (await getPayloadClient()).find({ collection: "projects", depth: 1, limit: 200, sort: "-date" });
  return res.docs;
});

export const getReviews = cache(async () => {
  const res = await (await getPayloadClient()).find({ collection: "reviews", where: { show: { equals: true } }, depth: 0, limit: 30 });
  return res.docs;
});

/** The category slug of a product (relationship may be an id or a populated doc). */
export const categorySlugOf = (p: Product, categories?: Category[]) => {
  const c = p.category;
  if (c && typeof c === "object") return c.slug;
  return categories?.find((x) => x.id === c)?.slug ?? "all";
};

export const productPath = (p: Product, categories?: Category[]) => `/products/${categorySlugOf(p, categories)}/${p.slug}`;
