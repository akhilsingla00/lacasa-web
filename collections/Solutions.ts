import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/lib/cms/access";
import { seoField, slugField } from "@/lib/cms/fields";
import { refreshAfterChange, refreshAfterDelete } from "@/lib/cms/revalidate";

/** Pages for each kind of customer: homes, builders, installers, hotels. */
export const Solutions: CollectionConfig = {
  slug: "solutions",
  labels: { singular: "Solution", plural: "Solutions" },
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "order", "slug"] },
  defaultSort: "order",
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: "title", type: "text", required: true, admin: { description: "e.g. For builders & developers" } },
    slugField("title"),
    { name: "order", type: "number", defaultValue: 10, admin: { position: "sidebar" } },
    { name: "menuLabel", type: "text", admin: { description: "Short name for menus, e.g. Builders" } },
    { name: "headline", type: "text", required: true },
    { name: "intro", type: "textarea", required: true },
    { name: "image", type: "upload", relationTo: "media" },
    {
      name: "benefits",
      type: "array",
      labels: { singular: "Benefit", plural: "Benefits" },
      fields: [
        { name: "title", type: "text", required: true },
        { name: "text", type: "textarea", required: true },
      ],
    },
    { name: "products", type: "relationship", relationTo: "products", hasMany: true, admin: { description: "Recommended products." } },
    { name: "ctaText", type: "text", admin: { description: "Button text, e.g. “Request project pricing”." } },
    seoField,
  ],
};
