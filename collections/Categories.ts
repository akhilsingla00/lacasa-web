import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/lib/cms/access";
import { seoField, slugField } from "@/lib/cms/fields";
import { refreshAfterChange, refreshAfterDelete } from "@/lib/cms/revalidate";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "Category", plural: "Categories" },
  admin: { useAsTitle: "name", group: "Catalog", defaultColumns: ["name", "order", "slug"] },
  defaultSort: "order",
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: "name", type: "text", required: true },
    slugField(),
    { name: "order", type: "number", defaultValue: 10, admin: { position: "sidebar", description: "Lower numbers show first in menus." } },
    { name: "tagline", type: "text", admin: { description: "One short line, e.g. “Advanced security. No keys, no worries.”" } },
    { name: "description", type: "textarea" },
    { name: "image", type: "upload", relationTo: "media", admin: { description: "Shown on the category tile and in the menu." } },
    { name: "heroImage", type: "upload", relationTo: "media", admin: { description: "Large image at the top of the category page (optional)." } },
    {
      name: "faqs",
      type: "array",
      labels: { singular: "Question", plural: "FAQs" },
      fields: [
        { name: "question", type: "text", required: true },
        { name: "answer", type: "textarea", required: true },
      ],
    },
    seoField,
  ],
};
