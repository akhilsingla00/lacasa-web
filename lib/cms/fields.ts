import type { Field } from "payload";
import { slugFrom } from "./access";

export const slugField = (from = "name"): Field => ({
  name: "slug",
  type: "text",
  required: true,
  unique: true,
  index: true,
  admin: { position: "sidebar", description: "The page address. Filled in automatically from the name; lowercase letters, numbers and dashes." },
  hooks: { beforeValidate: [slugFrom(from)] },
});

export const seoField: Field = {
  name: "seo",
  type: "group",
  label: "Google & sharing",
  admin: { description: "Optional. Leave empty to use the name and short description." },
  fields: [
    { name: "title", type: "text", admin: { description: "Shown as the Google result title (about 60 characters)." } },
    { name: "description", type: "textarea", admin: { description: "Shown under the title on Google (about 155 characters)." } },
    { name: "image", type: "upload", relationTo: "media", admin: { description: "Picture shown when the page is shared on WhatsApp, Facebook etc." } },
  ],
};
