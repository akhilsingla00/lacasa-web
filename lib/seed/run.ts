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

/**
 * Hostinger replaces the app folder on every deploy, so photos saved on its disk (media/) disappear
 * while the database still points at them. On start, put back any starting-catalog photo that is
 * missing, with its resized copies. Once Cloudinary is set up, copy them there instead (once).
 * Photos uploaded later in the admin can't be restored this way: set up Cloudinary to keep those.
 */
export async function restoreSeedMedia(payload: Payload) {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.CLOUDINARY_URL) {
    console.log("[cloudinary-copy] Checking catalog photos in Cloudinary.");
    return copySeedMediaToCloudinary(payload);
  }
  const fs = await import("fs/promises");
  const exists = (p: string) => fs.access(p).then(() => true, () => false);
  const ASSETS = path.resolve(process.cwd(), "seed-assets");
  const staticDir = path.resolve(process.cwd(), "media");
  const sharp = (await import("sharp")).default;
  const widths: Record<string, number> = { card: 800, large: 1600 };
  try {
    const { docs } = await payload.find({ collection: "media", limit: 1000, depth: 0, pagination: false });
    let restored = 0;
    for (const d of docs) {
      if (!d.filename) continue;
      const src = path.join(ASSETS, d.filename);
      if (!(await exists(src))) continue;
      await fs.mkdir(staticDir, { recursive: true });
      const target = path.join(staticDir, d.filename);
      if (!(await exists(target))) {
        await fs.copyFile(src, target);
        restored++;
      }
      for (const [name, size] of Object.entries(d.sizes ?? {})) {
        const file = (size as { filename?: string | null } | undefined)?.filename;
        if (!file || !widths[name]) continue;
        const out = path.join(staticDir, file);
        if (await exists(out)) continue;
        await sharp(src).resize({ width: widths[name], withoutEnlargement: true }).toFile(out);
        restored++;
      }
    }
    if (restored) payload.logger.info(`Restored ${restored} catalog photo files after deploy.`);
  } catch (err) {
    payload.logger.error({ err }, "Could not restore catalog photos");
  }
}

/** A Cloudinary failure as one line, from its message and code only: the full error carries the request, key and secret. */
function cloudinaryErrorText(err: unknown): string {
  type E = { message?: unknown; http_code?: unknown; code?: unknown; error?: { message?: unknown; http_code?: unknown; code?: unknown } };
  const e = (err ?? {}) as E;
  const parts = [e.message, e.error?.message, e.http_code ?? e.error?.http_code, e.code ?? e.error?.code]
    .filter((v) => typeof v === "string" || typeof v === "number")
    .map(String);
  return parts.length ? parts.join(", ") : "unknown error";
}

/**
 * When Cloudinary is switched on, the catalog photos already in the database were saved on the
 * app's disk, so their new Cloudinary links point at nothing. Upload any starting-catalog photo
 * (and its resized copies) that Cloudinary doesn't have yet, under the same names the links use.
 */
async function copySeedMediaToCloudinary(payload: Payload) {
  const MEDIA_FOLDER = "lacasa/media"; // keep in step with payload.config.ts
  try {
    const { v2: cloudinary } = await import("cloudinary");
    if (!cloudinary.config().api_secret) {
      console.error("[cloudinary-copy] Cloudinary has no API secret, so catalog photos were not copied.");
      return;
    }
    const fs = await import("fs/promises");
    const exists = (p: string) => fs.access(p).then(() => true, () => false);
    const sharp = (await import("sharp")).default;
    const ASSETS = path.resolve(process.cwd(), "seed-assets");
    const widths: Record<string, number> = { card: 800, large: 1600 };
    const publicId = (file: string) => `${MEDIA_FOLDER}/${file.slice(0, -path.extname(file).length || undefined)}`;

    const have = new Set<string>();
    let cursor: string | undefined;
    do {
      const res = await cloudinary.api.resources({ type: "upload", resource_type: "image", prefix: `${MEDIA_FOLDER}/`, max_results: 500, next_cursor: cursor });
      for (const r of res.resources as { public_id: string }[]) have.add(r.public_id);
      cursor = res.next_cursor;
    } while (cursor);

    const upload = (input: string | Buffer, id: string) =>
      new Promise((resolve, reject) => {
        const opts = { public_id: id, resource_type: "image" as const, type: "upload", overwrite: false };
        if (typeof input === "string") cloudinary.uploader.upload(input, opts).then(resolve, reject);
        else cloudinary.uploader.upload_stream(opts, (e, r) => (e ? reject(e) : resolve(r))).end(input);
      });

    const { docs } = await payload.find({ collection: "media", limit: 1000, depth: 0, pagination: false });
    // Plain console lines: the host's log viewer only shows these, not Payload's own logger.
    console.log(
      `[cloudinary-copy] ${docs.length} media docs, ${have.size} files already in Cloudinary, ` +
        `photos folder ${ASSETS} ${(await exists(ASSETS)) ? "found" : "missing"}.`,
    );
    let copied = 0;
    let failed = 0;
    for (const d of docs) {
      if (!d.filename) continue;
      const src = path.join(ASSETS, d.filename);
      if (!(await exists(src))) {
        console.log(`[cloudinary-copy] No starting photo for ${d.filename}, skipped.`);
        continue;
      }
      try {
        if (!have.has(publicId(d.filename))) {
          await upload(src, publicId(d.filename));
          copied++;
        }
        for (const [name, size] of Object.entries(d.sizes ?? {})) {
          const file = (size as { filename?: string | null } | undefined)?.filename;
          if (!file || !widths[name] || have.has(publicId(file))) continue;
          const buf = await sharp(src).resize({ width: widths[name], withoutEnlargement: true }).toBuffer();
          await upload(buf, publicId(file));
          copied++;
        }
      } catch (err) {
        failed++;
        console.error(`[cloudinary-copy] Could not copy ${d.filename}: ${cloudinaryErrorText(err)}`);
      }
    }
    console.log(`[cloudinary-copy] Copied ${copied} catalog photo files to Cloudinary; ${failed} photos failed.`);
  } catch (err) {
    console.error(`[cloudinary-copy] Could not copy catalog photos to Cloudinary: ${cloudinaryErrorText(err)}`);
  }
}
