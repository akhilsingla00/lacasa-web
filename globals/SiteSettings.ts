import type { GlobalConfig } from "payload";
import { anyone, authenticated } from "@/lib/cms/access";
import { refreshGlobal } from "@/lib/cms/revalidate";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site settings",
  admin: { group: "Settings" },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [refreshGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Contact",
          fields: [
            { type: "row", fields: [
              { name: "whatsapp", type: "text", required: true, defaultValue: "917652972529", admin: { width: "50%", description: "WhatsApp number with country code, digits only (e.g. 917652972529)." } },
              { name: "phone", type: "text", required: true, defaultValue: "+91 76529 72529", admin: { width: "50%", description: "Main phone, shown on the site." } },
            ] },
            { type: "row", fields: [
              { name: "phone2", type: "text", defaultValue: "+91 76529 71529", admin: { width: "50%" } },
              { name: "email", type: "email", required: true, defaultValue: "lacasaautomation@gmail.com", admin: { width: "50%" } },
            ] },
            { name: "notifyEmail", type: "email", admin: { description: "Where new enquiries are emailed. Empty = the email above." } },
            { name: "address", type: "textarea", defaultValue: "Ekta Vihar, Sector 19, Zirakpur, Punjab 140604" },
            { name: "mapUrl", type: "text", admin: { description: "Google Maps link to your business." } },
            { name: "hours", type: "text", defaultValue: "Mon–Sat, 10 am – 7 pm" },
          ],
        },
        {
          label: "Social & Google",
          fields: [
            { name: "instagram", type: "text", defaultValue: "https://www.instagram.com/lacasaautomation/" },
            { name: "facebook", type: "text", defaultValue: "https://www.facebook.com/lacasaautomation" },
            { name: "youtube", type: "text", defaultValue: "https://www.youtube.com/@lacasaautomation" },
            { name: "linkedin", type: "text", defaultValue: "https://in.linkedin.com/company/lacasaautomation" },
            { type: "row", fields: [
              { name: "googleRating", type: "number", defaultValue: 5, admin: { width: "50%", description: "Your Google rating (copy it from your Business Profile)." } },
              { name: "googleReviewCount", type: "number", defaultValue: 48, admin: { width: "50%" } },
            ] },
            { name: "googleReviewsUrl", type: "text", admin: { description: "Link to your Google reviews." } },
          ],
        },
        {
          label: "Prices",
          fields: [
            { name: "showPrices", type: "checkbox", defaultValue: true, label: "Show prices on the website", admin: { description: "Each product can override this on its Price tab." } },
            { name: "priceNote", type: "text", defaultValue: "Inclusive of GST. Installation quoted separately.", admin: { description: "Small note shown under prices." } },
          ],
        },
        {
          label: "Company",
          fields: [
            { name: "legalName", type: "text", defaultValue: "Enigma Master Private Limited", admin: { description: "Shown in the footer as “A product of …”." } },
            { name: "gstin", type: "text" },
            { name: "announcement", type: "text", admin: { description: "Optional thin bar at the top of every page." } },
            { name: "catalog", type: "upload", relationTo: "media", admin: { description: "Catalog PDF for the “Download catalog” buttons." } },
            { name: "metaPixelId", type: "text", admin: { description: "Optional Meta (Facebook) Pixel ID." } },
            { name: "gaId", type: "text", admin: { description: "Optional Google Analytics ID (G-XXXX)." } },
          ],
        },
      ],
    },
  ],
};
