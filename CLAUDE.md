@AGENTS.md

# LACASA website: notes for Claude

- Brand: **LACASA** is a registered trademark. Never change, restyle or recolour the name or the logo (`public/brand/lacasa-logo.png`).
- This is a catalog with enquiries, not a shop: no cart or checkout. Buttons lead to WhatsApp (pre-filled message), call, or the quote list / enquiry forms.
- Content lives in Payload (MongoDB). Prefer telling the owner where to change something in `/admin` over hard-coding content. Default copy for globals is in `globals/*.ts`; the starting catalog is `lib/seed/data.ts`.
- Design system: tokens in `app/(frontend)/globals.css` (`@theme`: ink, graphite, stone, sand, paper, bronze). Headlines use `display` (Instrument Serif); body is Inter. Utilities: `container-lux`, `eyebrow`, `btn-*`, `card-lux`, `input-lux`.
- Hosting: Hostinger Node.js app with Git auto-deploy from `main` (see README). Keep `lib/chunkNames.ts` wiring in `next.config.ts`: Hostinger's CDN can fail on bracketed chunk names.
- Before a PR: `npx tsc --noEmit`, `npx eslint .`, `npm run build`.
