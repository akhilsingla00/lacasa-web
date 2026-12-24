@AGENTS.md

# LACASA website: notes for Claude

- Brand: **LACASA** is a registered trademark. Never change, restyle or recolour the name or the logo (`public/brand/lacasa-logo.png`).
- This is a catalog with enquiries, not a shop: no cart or checkout. Buttons lead to WhatsApp (pre-filled message), call, or the quote list / enquiry forms.
- Content lives in Payload (MongoDB). Prefer telling the owner where to change something in `/admin` over hard-coding content. Default copy for globals is in `globals/*.ts`; the starting catalog is `lib/seed/data.ts`.
- Design system ("Blue hour"): tokens in `app/(frontend)/globals.css` (`@theme`): deep evening-blue ink, cool plaster page, one warm `lamp` colour for light, `accent` blue. Headlines use `display` (Ysabeau Office); body is Instrument Sans. Utilities: `container-lux`, `btn-*`, `subhead`, `input-lux`.
- The home page opens with `components/walk/HouseWalk.tsx`: scrolling plays frames in `public/home/walk` (`dNN` wide, `mNN` upright phones), then hands over to a live room that `roomRenderer.ts` relights from the `room-*` pictures. The house is a 3D model, so these pictures are rendered, not photographed; the scene scripts are in the project files under `redesign-v4/scene`.
- Hosting: Hostinger Node.js app with Git auto-deploy from `main` (see README). Keep `lib/chunkNames.ts` wiring in `next.config.ts`: Hostinger's CDN can fail on bracketed chunk names.
- Before a PR: `npx tsc --noEmit`, `npx eslint .`, `npm run build`.
