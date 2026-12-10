import type { GlobalConfig } from "payload";
import { anyone, authenticated } from "@/lib/cms/access";
import { refreshGlobal } from "@/lib/cms/revalidate";

export const HomePage: GlobalConfig = {
  slug: "home-page",
  label: "Home page",
  admin: { group: "Content" },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [refreshGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          fields: [
            { name: "heroEyebrow", type: "text", defaultValue: "Smart home automation · Made for India" },
            { name: "heroTitle", type: "text", defaultValue: "Quiet luxury for the intelligent home." },
            { name: "heroText", type: "textarea", defaultValue: "Smart locks, glass touch panels, motorised curtains and sensors, designed to disappear into beautiful spaces and work the moment you arrive." },
            { name: "heroImage", type: "upload", relationTo: "media", admin: { description: "Wide image. A video (below) plays instead when set." } },
            { name: "heroVideo", type: "upload", relationTo: "media", admin: { description: "Optional short, silent MP4 loop." } },
          ],
        },
        {
          label: "Spotlight",
          fields: [
            { name: "spotlight", type: "relationship", relationTo: "products", admin: { description: "Flagship product with the scroll animation (e.g. LC820)." } },
            { name: "spotlightTitle", type: "text", defaultValue: "It knows your face." },
            { name: "spotlightText", type: "textarea", defaultValue: "3D structured-light face recognition, a built-in camera and two-way video calling. The LC820 opens for family in a glance and lets you answer the door from anywhere." },
          ],
        },
        {
          label: "Featured",
          fields: [
            { name: "featuredProducts", type: "relationship", relationTo: "products", hasMany: true, admin: { description: "Products in the “Signature collection” row. Empty = products ticked Featured." } },
          ],
        },
      ],
    },
  ],
};
