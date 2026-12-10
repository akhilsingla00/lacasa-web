import { revalidatePath } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/**
 * The site is small, so any save in the admin refreshes every cached page: changes are live within seconds.
 * Skipped outside a Next.js request (e.g. the seed script).
 */
function refreshSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // not running inside Next.js
  }
}

export const refreshAfterChange: CollectionAfterChangeHook = ({ doc, context }) => {
  if (!context.disableRevalidate) refreshSite();
  return doc;
};
export const refreshAfterDelete: CollectionAfterDeleteHook = ({ doc, context }) => {
  if (!context.disableRevalidate) refreshSite();
  return doc;
};
export const refreshGlobal: GlobalAfterChangeHook = ({ doc, context }) => {
  if (!context.disableRevalidate) refreshSite();
  return doc;
};
