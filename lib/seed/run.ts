import path from "path";
import type { Payload } from "payload";
import { CATEGORIES, PRODUCTS, SOLUTIONS } from "./data";

/**
 * Loads the starting catalog (categories, products with photos, solutions, home page) into an empty database.
 * Safe to run again: anything that already exists (matched by slug) is left alone.
 */
export async function runSeed(payload: Payload) {
  const ASSETS = path.resolve(process.cwd(), "seed-assets");
  const ctx = { disableRevalidate: true };
  const mediaIds = new Map<string, string>();
  async function media(file: string, alt: string): Promise<string> {
    if (mediaIds.has(file)) return mediaIds.get(file)!;
    const existing = await payload.find({ collection: "media", where: { filename: { equals: file } }, limit: 1, depth: 0 });
    let id = existing.docs[0]?.id as string | undefined;
    if (!id) {
      const doc = await payload.create({ collection: "media", data: { alt }, filePath: path.join(ASSETS, file), context: ctx });
      id = doc.id as string;
      payload.logger.info(`uploaded ${file}`);
    }
    mediaIds.set(file, id);
    return id;
  }

  async function findBySlug(collection: "categories" | "products" | "solutions", slug: string) {
    const res = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0, draft: true });
    return res.docs[0];
  }

  // Admin user
  const admins = await payload.count({ collection: "users" });
  if (!admins.totalDocs && process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    await payload.create({ collection: "users", data: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, name: "Admin" } });
    payload.logger.info(`created admin ${process.env.SEED_ADMIN_EMAIL}`);
  }

  // The hero photo first, so it keeps a descriptive alt text.
  await media("villa.jpg", "Modern villa with LACASA smart home automation");

  // Categories
  const categoryIds = new Map<string, string>();
  for (const c of CATEGORIES) {
    const found = await findBySlug("categories", c.slug);
    if (found) {
      categoryIds.set(c.slug, found.id as string);
      continue;
    }
    const doc = await payload.create({
      collection: "categories",
      data: { name: c.name, slug: c.slug, order: c.order, tagline: c.tagline, description: c.description, image: await media(c.image, c.name) },
      context: ctx,
    });
    categoryIds.set(c.slug, doc.id as string);
    payload.logger.info(`category ${c.slug}`);
  }

  // Products
  const productIds = new Map<string, string>();
  for (const p of PRODUCTS) {
    const found = await findBySlug("products", p.slug);
    if (found) {
      productIds.set(p.slug, found.id as string);
      continue;
    }
    const images = [];
    for (const f of p.images) images.push({ image: await media(f, p.name) });
    const doc = await payload.create({
      collection: "products",
      draft: false,
      data: {
        _status: "published",
        name: p.name,
        model: p.model,
        slug: p.slug,
        category: categoryIds.get(p.category)!,
        featured: p.featured ?? false,
        badge: p.badge,
        order: p.order ?? 10,
        tagline: p.tagline,
        summary: p.summary,
        highlights: (p.highlights ?? []).map((text) => ({ text })),
        unlockMethods: p.unlockMethods as never,
        doorTypes: p.doorTypes as never,
        connectivity: p.connectivity as never,
        power: p.power as never,
        specs: (p.specs ?? []).map(([label, value]) => ({ label, value })),
        images,
        finishes: p.finishes ?? [],
        price: p.price,
        priceDisplay: p.priceDisplay ?? (p.price ? "site" : "request"),
        faqs: p.faqs ?? [],
      },
      context: ctx,
    });
    productIds.set(p.slug, doc.id as string);
    payload.logger.info(`product ${p.slug}`);
  }

  // Solutions
  for (const s of SOLUTIONS) {
    if (await findBySlug("solutions", s.slug)) continue;
    await payload.create({
      collection: "solutions",
      data: {
        title: s.title,
        slug: s.slug,
        menuLabel: s.menuLabel,
        order: s.order,
        headline: s.headline,
        intro: s.intro,
        image: await media(s.image, s.title),
        benefits: s.benefits,
        products: s.products.map((slug) => productIds.get(slug)).filter(Boolean) as string[],
        ctaText: s.ctaText,
      },
      context: ctx,
    });
    payload.logger.info(`solution ${s.slug}`);
  }

  // Home page
  const home = await payload.findGlobal({ slug: "home-page", depth: 0 });
  if (!home.heroImage) {
    await payload.updateGlobal({
      slug: "home-page",
      data: {
        heroImage: await media("villa.jpg", "Modern villa with LACASA smart home automation"),
        spotlight: productIds.get("lc820"),
        featuredProducts: ["lc820", "lc815", "lc850", "elite-series-touch-panel"].map((s) => productIds.get(s)!).filter(Boolean),
      },
      context: ctx,
    });
    payload.logger.info("home page");
  }

  // Site settings: save once so the defaults are stored.
  await payload.updateGlobal({ slug: "site-settings", data: {}, context: ctx });

  payload.logger.info("Seed complete.");
}

/** On a brand-new database (no products yet), load the starting catalog once at server start. */
export async function autoSeed(payload: Payload) {
  if (process.env.AUTO_SEED === "0" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { totalDocs } = await payload.count({ collection: "products" });
  if (totalDocs > 0) return;
  payload.logger.info("Empty database: loading the starting LACASA catalog…");
  try {
    await runSeed(payload);
  } catch (err) {
    payload.logger.error({ err }, "Auto-seed failed");
  }
}
