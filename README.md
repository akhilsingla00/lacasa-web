# LACASA website

The lacasaautomation.com web app: a premium product catalog with enquiries (WhatsApp, call, quote list and forms), and a **WordPress-style admin at `/admin`** where every product, price, photo and page is edited without code.

**Stack:** Next.js 16, Payload CMS 3 (the admin), MongoDB Atlas, Cloudinary (images), Tailwind CSS v4, Motion, Brevo (email). The same stack and hosting setup as pandoratemplates.com.

---

## Editing the site (for the owner)

Log in at **lacasaautomation.com/admin**. Changes go live a few seconds after **Save / Publish**.

| I want to… | Go to |
|---|---|
| Add or edit a product | **Catalog → Products**. Tabs: Overview, Images & video, Specifications, Price, FAQ & downloads, Google & sharing. **Publish** shows it, **Save draft** hides it. |
| Change a price, or hide prices | Product → **Price** tab. To hide prices everywhere: **Settings → Site settings → Prices**. A product can override with “Always show” or “Price on request”. |
| Add a category | **Catalog → Categories** (the order number sets the menu order). |
| See enquiries | **Inbox → Enquiries**. Every quote request, contact form and partner application lands here and is emailed to you. Set the status (New → Contacted → Quoted → Won/Lost) and add notes. |
| Change phone, WhatsApp, address, socials | **Settings → Site settings**. |
| Change the home page headline, hero photo, flagship product | **Content → Home page**. |
| Add installation photos | **Content → Projects**. |
| Show Google reviews | **Content → Reviews**: copy real reviews from your Google Business Profile and tick **Show on website**. |
| See home visit bookings and warranty registrations | **Inbox → Enquiries**: filter by **Kind** (“Home visit / demo booking”, “Warranty registration”). The preferred date, time, address, model and invoice number are in the details section. |
| Change what the lock finder or smart home planner suggests | They read the catalog: a lock's **Unlock methods**, **Door types**, **Connectivity** and **Price** decide its match; the planner uses each category's products. Keep those fields filled in. |
| Add the catalog PDF download | **Settings → Site settings → Company → Catalog**. |
| Add Google Analytics / Meta Pixel | **Settings → Site settings → Company**. |
| Add another admin | **Settings → Admin users**. |

**Tools for visitors:** `/lock-finder` (4-question lock quiz), `/planner` (room-by-room smart home estimate), `/compare` (up to 4 products side by side, shareable link), `/book-visit` (home visit booking) and warranty registration on `/support`. Visitors' compare picks and recently viewed products are kept in their own browser.

Old WordPress links (`/product/...`, `/product-category/...`, `/shop`, `/cart`) redirect to the new pages. Add more in `lib/redirects.ts`.

---

## Hosting on Hostinger (one-time setup)

You need a Hostinger plan that runs **Node.js apps** (Business, Cloud or VPS).

1. **MongoDB Atlas** (free): create a project and an M0 cluster. *Database Access*: add a user with a strong password. *Network Access*: allow `0.0.0.0/0`. Copy the connection string and add the database name, e.g. `mongodb+srv://USER:PASS@cluster0.xxxx.mongodb.net/lacasa?retryWrites=true&w=majority`.
2. **Cloudinary** (free): sign up, then copy the **API environment variable** (`cloudinary://KEY:SECRET@CLOUD`) from the dashboard.
3. **Brevo** (free, for enquiry emails): sign up, verify the sender `lacasaautomation@gmail.com`, and create an **API key** (SMTP & API → API keys).
4. **Hostinger hPanel → Websites → Add website → Node.js app**: Node **22**, build command `npm run build`, start command `npm start`. Deploys run from this repo's GitHub Action (`.github/workflows/deploy-hostinger.yml`), not from Hostinger's GitHub link, which stays on the other GitHub account. Create an API key in hPanel (the API page) and add it to this repo as the Actions secret `HOSTINGER_API_TOKEN`. Every push to `main` then deploys automatically; a run can also be started by hand from the Actions tab.
5. **Environment variables** (in the same Node.js app settings), see `.env.example`:
   - `DATABASE_URI` – from step 1
   - `PAYLOAD_SECRET` – any long random string (e.g. 64 random letters/numbers)
   - `NEXT_PUBLIC_SITE_URL` – `https://lacasaautomation.com`
   - `CLOUDINARY_URL` – from step 2
   - `BREVO_API_KEY` – from step 3
6. **Domain**: point `lacasaautomation.com` (and `www`) to the Node.js app in hPanel and turn on SSL.
7. **First start**: open `https://lacasaautomation.com/admin` and create your admin login. On a brand-new database the starting catalog (categories, 20 products with photos, solutions pages) loads automatically within a minute (from `seed-assets/`). Set `AUTO_SEED=0` to turn that off.
8. **Google**: add the site to Google Search Console and submit `https://lacasaautomation.com/sitemap.xml`. Link the website on your Google Business Profile.

---

## For developers

```bash
cp .env.example .env    # DATABASE_URI can be a local MongoDB: mongodb://127.0.0.1:27017/lacasa
npm install
npm run dev             # http://localhost:3000, admin at /admin
npm run seed            # load the starting catalog by hand (also runs automatically on an empty database)
npm run generate        # after changing collections: regenerate payload-types.ts and the admin import map
```

- Collections: `collections/` (Products, Categories, Solutions, Projects, Reviews, Media, Enquiries, Users). Globals: `globals/` (Site settings, Home page).
- Pages: `app/(frontend)/`. Shared UI: `components/`. Design tokens: `app/(frontend)/globals.css` (`@theme`).
- Enquiries: server action `app/(frontend)/actions.ts` (validated with zod, rate-limited, saved via the Local API, emailed via Brevo).
- Quote list: `components/QuoteProvider.tsx` (kept in the visitor's browser).
- Starting catalog: `lib/seed/data.ts` + photos in `seed-assets/` (taken from the LACASA 2026 catalogs, backgrounds removed).
- Any admin save refreshes all cached pages (`lib/cms/revalidate.ts`); pages also refresh every 5 minutes.
