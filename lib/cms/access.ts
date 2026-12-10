import type { Access, FieldHook } from "payload";

export const anyone: Access = () => true;
export const authenticated: Access = ({ req }) => Boolean(req.user);
export const nobody: Access = () => false;

/** Logged-in editors see drafts; visitors only see published documents. */
export const publishedOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true;
  return { _status: { equals: "published" } };
};

/** Turns "Smart Door Locks" into "smart-door-locks". */
export const toSlug = (value: string) =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

/** Fills the slug from another field when it's left empty. */
export const slugFrom =
  (field: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === "string" && value.trim()) return toSlug(value);
    const source = data?.[field];
    return typeof source === "string" ? toSlug(source) : value;
  };
