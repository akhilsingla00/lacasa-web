import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import sharp from "sharp";
import { cloudinaryStorage } from "./lib/storage/cloudinary";
import { brevoAdapter } from "./lib/brevo";
import { autoSeed, restoreSeedMedia } from "./lib/seed/run";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Categories } from "./collections/Categories";
import { Products } from "./collections/Products";
import { Solutions } from "./collections/Solutions";
import { Projects } from "./collections/Projects";
import { Enquiries } from "./collections/Enquiries";
import { Reviews } from "./collections/Reviews";
import { SiteSettings } from "./globals/SiteSettings";
import { HomePage } from "./globals/HomePage";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Accept the site address with and without "www." so either works for logging in.
const withWww = (url?: string) => {
  if (!url) return [];
  try {
    const u = new URL(url);
    const bare = u.hostname.replace(/^www\./, "");
    const port = u.port ? `:${u.port}` : "";
    return [`${u.protocol}//${bare}${port}`, `${u.protocol}//www.${bare}${port}`];
  } catch {
    return [];
  }
};

// Sites allowed to use the admin login cookie (CSRF protection). Empty in development so any localhost port works.
const allowedOrigins = process.env.NODE_ENV === "production" ? withWww(process.env.NEXT_PUBLIC_SITE_URL) : [];

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "dev-secret-change-me",
  csrf: allowedOrigins,
  cors: allowedOrigins,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: " · LACASA admin", icons: [{ rel: "icon", type: "image/png", url: "/icon.png" }] },
    importMap: { baseDir: dirname },
  },
  collections: [Products, Categories, Solutions, Projects, Reviews, Media, Enquiries, Users],
  globals: [HomePage, SiteSettings],
  editor: lexicalEditor(),
  email: brevoAdapter,
  // MongoDB Atlas. Collections and indexes are created automatically: no migrations to run.
  db: mongooseAdapter({ url: process.env.DATABASE_URI || "", transactionOptions: false }),
  // Create every collection and its indexes at startup, so the first writes on a new database don't clash.
  onInit: async (payload) => {
    type Model = { createCollection: () => Promise<unknown>; createIndexes: () => Promise<unknown> };
    const models = Object.values((payload.db as unknown as { connection: { models: Record<string, Model> } }).connection.models);
    await Promise.allSettled(models.map((m) => m.createCollection()));
    await Promise.allSettled(models.map((m) => m.createIndexes()));
    // First start on an empty database: load the starting catalog from seed-assets/.
    await autoSeed(payload);
    // After a redeploy: put back starting-catalog photos that were on the old app folder.
    await restoreSeedMedia(payload);
  },
  plugins: [
    // Uploads go to Cloudinary once CLOUDINARY_URL is set; until then they're saved locally (development only).
    cloudinaryStorage({ collections: { media: { folder: "lacasa/media", visibility: "public" } } }),
  ],
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
});
