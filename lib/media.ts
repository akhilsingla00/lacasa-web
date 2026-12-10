import type { Media } from "@/payload-types";

type MaybeMedia = Media | string | null | undefined;

/** URL of an uploaded image, preferring a resized version when it exists. */
export function mediaUrl(m: MaybeMedia, size: "card" | "large" | "original" = "large"): string | null {
  if (!m || typeof m !== "object") return null;
  if (size !== "original") {
    const s = m.sizes?.[size]?.url;
    if (s) return s;
  }
  return m.url ?? null;
}

export const mediaAlt = (m: MaybeMedia, fallback = "") => (m && typeof m === "object" ? m.alt || fallback : fallback);

export const isMedia = (m: MaybeMedia): m is Media => Boolean(m && typeof m === "object");
