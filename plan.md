# Mateo Ruiz — plan

Template T23-A. One-person job-seeking portfolio for a brand & packaging designer. English site.
The approved Blueprint and the approved cover are the plan of record; this file records how it is built.

## Journey

Recruiter opens the link → hero: name, what he does, city, "Open to work" → filter 3–6 projects
(Branding / Packaging / Web) shown as large stacked paper cards → open one: background, his role,
process images, result numbers → download a one-page PDF CV, or request a 15-minute call →
private status page `/r/:token` shows the live state of that request.

Owner: `/admin` behind Manus login, only the built-in owner/admin role. Add / edit / delete / reorder
projects, toggle open-to-work, answer call requests (confirm a time, mark done, decline).

## Implementation

- Stack: web-db-user starter (React 19 + Tailwind 4 + wouter, Express + tRPC, Drizzle MySQL).
- Tables
  - `projects`: slug, title, client, category (branding | packaging | web), year, summary, background,
    role, process (JSON list of {title, body}), results (JSON list of {value, label}), card art key,
    cover / process / final image URLs, position (sort), published flag.
  - `site_settings`: single row: openToWork boolean, availability note (e.g. "From January 2027"),
    seed version, owner-claim code hash / expiry / attempts.
  - `call_requests`: token, name, company, email, role being hired for, preferred slot, note, status
    (requested | confirmed | done | declined | cancelled), confirmedStart, ownerMessage, timestamps.
- Seed: `server/seed.ts` runs at server start, inserts 6 projects + settings + 4 call requests only when
  the tables are empty (and records the seed version in `profile_settings`), so copies open with the
  same examples and owner edits are never overwritten.
- Migrations: `drizzle/0001_portfolio.sql` (generated) + server start runs the migrator so a copied
  project creates its tables without a manual step.
- CV: `GET /api/cv.pdf` renders a one-page A4 PDF with pdfkit from `brand.config.ts` (experience,
  skills, education) + the live projects list. Fonts: Inter + Unbounded TTF in `server/assets/fonts`.
- Owner notification on every new call request, reschedule and cancellation (`notifyOwner`); failure
  does not block the request.
- Owner check: `adminProcedure` (role === "admin"). The platform owner identity (`OWNER_OPEN_ID`)
  becomes admin on sign-in — never "first sign-in". Fallback while no admin exists: a signed-in user
  taps "Send owner code"; a 6-digit code (hashed with the user id, 15 min, 5 tries, 1 per minute) goes
  only to the project owner through a Manus owner notification; entering it grants admin to that
  account. Admin page shows login button / claim panel / "belongs to the site owner" state.
- Contact: mailto, LinkedIn link, WhatsApp/SMS prefilled links on the status page. No email sending.
- Brand: everything in `shared/brand.config.ts`; theme colors written to CSS variables at boot.

## Project structure

- `shared/brand.config.ts` — brand, contact, hours/time zone, theme, SEO, CV content, call slots, FAQ-free.
- `drizzle/schema.ts` — tables above. `server/db.ts` — queries. `server/routers.ts` — tRPC.
- `server/seed.ts`, `server/seedData.ts` — sample data. `server/cv.ts` — PDF route.
- `client/src/pages/Home.tsx` — hero, work grid with filters, about/skills, contact + call request.
- `client/src/pages/ProjectPage.tsx` — `/work/:slug`.
- `client/src/pages/RequestStatus.tsx` — `/r/:token`.
- `client/src/pages/Admin.tsx` — `/admin` (tabs: Calls, Projects, Status).
- `client/src/components/` — `CardArt` (code-drawn project art), `ProjectCard`, `CallRequestForm`,
  `SiteNav`, `SiteFooter`, `BrandStyles`.

## Design

Style is fixed by the approved cover.

- **Design Movement**: Swiss-pop portfolio collage — bold geometric type on a saturated cobalt field
  with tactile paper objects (thick-edged cards, a folded tea box) layered on top.
- **Core Principles**: the work is the hero (cards are big and physical); one loud colour field per
  view; every interaction ends in a visible state change; no decoration that is not a project.
- **Color Philosophy**: cobalt #2046D8→#2D5BF0 is the confident stage; mustard #FFC23A is "act"
  (primary buttons, selected filter); tomato #FF4F3A is the packaging accent; mint #6FE3C1 means
  "done / available" (Open to work, Requested ✓); deep navy #0E1A4A for text on paper; cream white paper.
- **Layout Paradigm**: asymmetric split — large cut-out portrait on the left, stacked headline top-right,
  filters + fanned card stack below it; inner pages use a wide paper sheet floating on cobalt.
- **Signature Elements**: thick paper cards with coloured bottom edge (`0 7px 0 var(--edge)`) and faint
  diagonal paper grain; the fanned three-card stack; mint result underline under numbers.
- **Interaction Philosophy**: selecting a filter physically pulls its card forward and enlarges it; buttons
  change label on success ("Book a 15-min call" → "Requested ✓"); status pills change colour.
- **Animation**: hero person + headline rise 40px with expo-out (~1s, staggered .08s); cards enter after;
  filter change re-fans the stack in 0.5s ease-in-out; result numbers fade-up 0.3s; respect reduced motion.
- **Typography System**: Unbounded 700 for headlines and card titles on cobalt (tight −0.045em);
  Inter 500/600/700 for nav, body, numbers. Desktop body ≥18px, mobile ≥16px; buttons ≥56px.
- **Brand Essence**: a designer whose packaging moves product — bold, warm, precise.
- **Brand Voice**: short, first person, numbers first. "Three shelves, one red box, +38% sales." /
  "Pick a 15-minute slot. I reply within a day."
- **Wordmark & Logo**: "Mateo Ruiz" set in Unbounded Bold, outlined to paths; mark = a white paper card
  with a navy M stacked on a mustard card, tomato dot, on a cobalt rounded square.
- **Signature Brand Color**: Cobalt #2046D8.
