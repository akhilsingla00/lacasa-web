import type { CollectionConfig } from "payload";
import { authenticated, nobody } from "@/lib/cms/access";
import { CUSTOMER_TYPES, ENQUIRY_STATUSES } from "@/lib/catalog";

/** Every enquiry from the website: quote requests, contact forms, partner sign-ups and WhatsApp/call taps. */
export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  labels: { singular: "Enquiry", plural: "Enquiries" },
  admin: {
    useAsTitle: "name",
    group: "Inbox",
    defaultColumns: ["name", "phone", "kind", "status", "createdAt"],
    description: "New enquiries are also emailed to you. Update the status as you follow up.",
    listSearchableFields: ["name", "phone", "email", "city"],
  },
  defaultSort: "-createdAt",
  // Created only by the website's own server code (which skips access control), never through the open API.
  access: { read: authenticated, create: nobody, update: authenticated, delete: authenticated },
  fields: [
    { type: "row", fields: [
      { name: "status", type: "select", defaultValue: "new", options: ENQUIRY_STATUSES.map((s) => ({ ...s })), admin: { width: "50%" } },
      { name: "kind", type: "select", defaultValue: "quote", admin: { width: "50%" }, options: [
        { label: "Quote request", value: "quote" },
        { label: "Contact form", value: "contact" },
        { label: "Dealer / installer application", value: "partner" },
        { label: "Home visit / demo booking", value: "visit" },
        { label: "Warranty registration", value: "warranty" },
        { label: "WhatsApp tap", value: "whatsapp" },
        { label: "Call tap", value: "call" },
      ] },
    ] },
    { type: "row", fields: [
      { name: "name", type: "text", admin: { width: "50%" } },
      { name: "phone", type: "text", admin: { width: "50%" } },
    ] },
    { type: "row", fields: [
      { name: "email", type: "email", admin: { width: "50%" } },
      { name: "city", type: "text", admin: { width: "50%" } },
    ] },
    { type: "row", fields: [
      { name: "customerType", type: "select", options: CUSTOMER_TYPES.map((s) => ({ ...s })), admin: { width: "50%" } },
      { name: "company", type: "text", admin: { width: "50%" } },
    ] },
    { name: "message", type: "textarea" },
    {
      type: "collapsible",
      label: "Visit or warranty details",
      admin: { initCollapsed: false, condition: (data) => data?.kind === "visit" || data?.kind === "warranty" },
      fields: [
        { type: "row", fields: [
          { name: "preferredDate", type: "text", admin: { width: "50%", description: "Visit: preferred date. Warranty: purchase date." } },
          { name: "timeSlot", type: "text", admin: { width: "50%", description: "Visit: preferred time." } },
        ] },
        { name: "address", type: "textarea", admin: { description: "Visit address / area." } },
        { type: "row", fields: [
          { name: "productModel", type: "text", admin: { width: "50%", description: "Warranty: model bought." } },
          { name: "invoiceNo", type: "text", admin: { width: "50%", description: "Warranty: invoice or order number." } },
        ] },
      ],
    },
    {
      name: "items",
      type: "array",
      labels: { singular: "Product", plural: "Products" },
      fields: [
        { type: "row", fields: [
          { name: "product", type: "relationship", relationTo: "products", admin: { width: "50%" } },
          { name: "name", type: "text", admin: { width: "35%" } },
          { name: "qty", type: "number", defaultValue: 1, admin: { width: "15%" } },
        ] },
      ],
    },
    { name: "notes", type: "textarea", admin: { description: "Your private follow-up notes." } },
    { name: "sourcePage", type: "text", admin: { position: "sidebar", readOnly: true } },
    { name: "utm", type: "text", admin: { position: "sidebar", readOnly: true, description: "Ad campaign, if any." } },
  ],
};
