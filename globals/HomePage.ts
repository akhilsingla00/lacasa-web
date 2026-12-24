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
          label: "Walk-through",
          description: "Words shown over the opening walk through the front door.",
          fields: [
            { name: "walkTitle", type: "text", defaultValue: "Come on in.", admin: { description: "The first thing visitors read, outside the front door." } },
            { name: "walkText", type: "textarea", defaultValue: "This front door has a LACASA lock on it. Inside, the lights and curtains are yours to try." },
            { name: "roomTitle", type: "text", defaultValue: "Now run the room.", admin: { description: "Shown beside the touch panel once visitors are inside." } },
            { name: "roomText", type: "textarea", defaultValue: "One Elite touch panel, every light and both curtains. Try it." },
          ],
        },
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
            { name: "spotlight", type: "relationship", relationTo: "products", admin: { description: "Flagship lock, shown at the front door on the home page (e.g. LC820)." } },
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
