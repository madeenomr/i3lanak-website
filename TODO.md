# TODO — Mateo Ruiz (T23-A)

- [x] **Hero** — one glance: name, title, city, open-to-work. Keep headline exactly "Mateo Ruiz designs brands and packaging."; show city and the "Open to work" mint pill (driven by the admin toggle, real data); approved cobalt gradient, cut-out designer photo on the left, fanned thick-paper work cards, Branding / Packaging / Web filter chips, "Book a 15-min call → Requested ✓" interaction.
- [x] **Work list** — 3–6 projects, filter by type (Branding / Packaging / Web), large images; selected filter pulls its card forward; order follows the admin order; only published projects.
- [x] **Project detail** `/work/:slug` — background, his role, process images, result numbers (Oda Tea shows "+38% sales"); next project link; CV + call buttons.
- [x] **CV download** — one-page PDF for HR filing, generated from brand.config and live projects.
- [x] **Contact and book a call** — email (mailto), LinkedIn, 15-min call request form; saves to DB, sends a Manus owner notification, lands on private status page `/r/:token` with live status (requested / confirmed with time / done / declined), cancel action, and prefilled email / WhatsApp / SMS links. Visitors never need an account.
- [x] **Content admin** `/admin` behind Manus login, owner/admin role only (never first-sign-in): add / delete / edit projects, change order, toggle open-to-work; handle call requests (confirm a slot, move it, mark done, decline).
- [x] **Re-branding** — all brand/business data in `shared/brand.config.ts`, theme colours → CSS variables; logo.svg + mark.svg drawn in code; favicon from mark; `logoUrl` in app.config.ts; CUSTOMIZE.md (8 sections) + README.md.
- [x] **Sample data** — fictional, seeded automatically when tables are empty (6 projects, settings, a few call requests); no real data, no secrets.
- [x] **Design / quality** — follows cover on every page; desktop text ≥18px, mobile ≥16px, tap targets ≥56px; responsive at 390 and 1440; fonts Unbounded + Inter; no fake stats, ratings or emoji; no copy describing the site.
- [x] **Drop** — no job application tracking, job search, online assessments, multilingual CV, password-protected projects, testimonials, blog, analytics.
- [ ] **Publish** — push to origin/main, publish, request public once, 1920×1080 cover screenshot, Notion draft file; Notion submission only after public.
