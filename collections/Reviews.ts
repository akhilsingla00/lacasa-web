import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/lib/cms/access";
import { refreshAfterChange, refreshAfterDelete } from "@/lib/cms/revalidate";

export const Reviews: CollectionConfig = {
  slug: "reviews",
  labels: { singular: "Review", plural: "Reviews" },
  admin: { useAsTitle: "author", group: "Content", description: "Only add real reviews (e.g. copied from your Google Business Profile) and tick “Show on website”." },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: "author", type: "text", required: true },
    { name: "detail", type: "text", admin: { description: "e.g. Homeowner · Mohali" } },
    { name: "rating", type: "number", min: 1, max: 5, defaultValue: 5 },
    { name: "text", type: "textarea", required: true },
    { name: "source", type: "select", defaultValue: "google", options: [
      { label: "Google", value: "google" },
      { label: "Amazon", value: "amazon" },
      { label: "Direct", value: "direct" },
    ] },
    { name: "show", type: "checkbox", label: "Show on website", defaultValue: false },
  ],
};
