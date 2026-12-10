import type { CollectionConfig } from "payload";
import { authenticated, publishedOrAuthenticated } from "@/lib/cms/access";
import { seoField, slugField } from "@/lib/cms/fields";
import { refreshAfterChange, refreshAfterDelete } from "@/lib/cms/revalidate";
import { DOOR_TYPES, UNLOCK_METHODS } from "@/lib/catalog";

export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "Product", plural: "Products" },
  admin: {
    useAsTitle: "name",
    group: "Catalog",
    defaultColumns: ["name", "model", "category", "price", "_status"],
    description: "Every product on the website. Save as draft to hide it, Publish to show it.",
  },
  defaultSort: "order",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrAuthenticated, create: authenticated, update: authenticated, delete: authenticated },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { width: "60%", description: "e.g. LC820 Face Recognition Smart Lock" } },
        { name: "model", type: "text", admin: { width: "40%", description: "Model number, e.g. LC820" } },
      ],
    },
    slugField(),
    { name: "category", type: "relationship", relationTo: "categories", required: true, admin: { position: "sidebar" } },
    { name: "featured", type: "checkbox", admin: { position: "sidebar", description: "Show on the home page." } },
    { name: "badge", type: "text", admin: { position: "sidebar", description: "Optional small label, e.g. “Flagship” or “New”." } },
    { name: "order", type: "number", defaultValue: 10, admin: { position: "sidebar", description: "Lower numbers show first." } },
    {
      type: "tabs",
      tabs: [
        {
          label: "Overview",
          fields: [
            { name: "tagline", type: "text", admin: { description: "One line under the name." } },
            { name: "summary", type: "textarea", admin: { description: "Two or three sentences for the product page and Google." } },
            {
              name: "highlights",
              type: "array",
              labels: { singular: "Highlight", plural: "Highlights" },
              admin: { description: "Short selling points, shown as a list." },
              fields: [{ name: "text", type: "text", required: true }],
            },
            {
              name: "unlockMethods",
              type: "select",
              hasMany: true,
              options: UNLOCK_METHODS.map((m) => ({ label: m.label, value: m.value })),
              admin: { description: "For locks: shown as icons and used by the filters." },
            },
            {
              name: "doorTypes",
              type: "select",
              hasMany: true,
              options: DOOR_TYPES.map((m) => ({ label: m.label, value: m.value })),
              admin: { description: "For locks: which doors it suits." },
            },
          ],
        },
        {
          label: "Images & video",
          fields: [
            {
              name: "images",
              type: "array",
              labels: { singular: "Image", plural: "Images" },
              admin: { description: "The first image is the main one. Product shots on a light or transparent background look best." },
              fields: [{ name: "image", type: "upload", relationTo: "media", required: true }],
            },
            { name: "video", type: "text", admin: { description: "Optional YouTube link." } },
            {
              name: "finishes",
              type: "array",
              labels: { singular: "Finish", plural: "Colours / finishes" },
              fields: [
                { type: "row", fields: [
                  { name: "name", type: "text", required: true, admin: { width: "50%" } },
                  { name: "swatch", type: "text", admin: { width: "50%", description: "Colour code, e.g. #2b2b2b" } },
                ] },
              ],
            },
          ],
        },
        {
          label: "Specifications",
          fields: [
            {
              name: "specs",
              type: "array",
              labels: { singular: "Spec", plural: "Specifications" },
              fields: [
                { type: "row", fields: [
                  { name: "label", type: "text", required: true, admin: { width: "40%" } },
                  { name: "value", type: "text", required: true, admin: { width: "60%" } },
                ] },
              ],
            },
            { name: "connectivity", type: "select", options: [
              { label: "Wi-Fi", value: "wifi" },
              { label: "Bluetooth", value: "bluetooth" },
              { label: "Wi-Fi optional", value: "wifi-optional" },
              { label: "No app (standalone)", value: "none" },
            ] },
            { name: "power", type: "select", options: [
              { label: "Rechargeable lithium battery", value: "lithium" },
              { label: "AA / AAA batteries", value: "aa" },
              { label: "Mains (wired)", value: "mains" },
            ] },
          ],
        },
        {
          label: "Price",
          fields: [
            {
              name: "priceDisplay",
              type: "select",
              defaultValue: "site",
              options: [
                { label: "Follow site setting", value: "site" },
                { label: "Always show price", value: "show" },
                { label: "Price on request", value: "request" },
              ],
              admin: { description: "“Follow site setting” uses the switch in Settings → Site settings." },
            },
            { type: "row", fields: [
              { name: "price", type: "number", min: 0, admin: { width: "50%", description: "Selling price in ₹ (incl. GST)." } },
              { name: "mrp", type: "number", min: 0, admin: { width: "50%", description: "Optional MRP in ₹, shown struck through." } },
            ] },
          ],
        },
        {
          label: "FAQ & downloads",
          fields: [
            {
              name: "faqs",
              type: "array",
              labels: { singular: "Question", plural: "FAQs" },
              fields: [
                { name: "question", type: "text", required: true },
                { name: "answer", type: "textarea", required: true },
              ],
            },
            {
              name: "downloads",
              type: "array",
              labels: { singular: "Download", plural: "Downloads" },
              fields: [
                { name: "label", type: "text", required: true },
                { name: "file", type: "upload", relationTo: "media", required: true },
              ],
            },
            { name: "related", type: "relationship", relationTo: "products", hasMany: true, admin: { description: "Optional. Leave empty to show others from the same category." } },
          ],
        },
        { label: "Google & sharing", fields: [seoField] },
      ],
    },
  ],
};
