import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "@/lib/cms/access";
import { refreshAfterChange, refreshAfterDelete } from "@/lib/cms/revalidate";

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Project", plural: "Projects" },
  admin: { useAsTitle: "title", group: "Content", description: "Installations to show in the Projects gallery." },
  defaultSort: "-date",
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: "title", type: "text", required: true, admin: { description: "e.g. Villa main door, Panchkula" } },
    { name: "location", type: "text" },
    { name: "type", type: "select", options: [
      { label: "Home", value: "home" },
      { label: "Villa", value: "villa" },
      { label: "Apartment project", value: "apartment" },
      { label: "Hotel", value: "hotel" },
      { label: "Office / commercial", value: "commercial" },
    ] },
    { name: "date", type: "date" },
    { name: "image", type: "upload", relationTo: "media", required: true },
    { name: "gallery", type: "array", fields: [{ name: "image", type: "upload", relationTo: "media", required: true }] },
    { name: "description", type: "textarea" },
    { name: "products", type: "relationship", relationTo: "products", hasMany: true },
  ],
};
