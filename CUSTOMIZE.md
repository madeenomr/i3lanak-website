# Customize this portfolio

This site is a job-seeking portfolio for one designer: a hero with an open-to-work status, a filterable work list, project case studies, a one-page PDF CV and a 15-minute call request. Everything below is the sample person "Mateo Ruiz", who is fictional.

## 1. Quick swap table

| What to change | File | Field |
| --- | --- | --- |
| Name, short name, role | `shared/brand.config.ts` | `name`, `shortName`, `role` |
| Hero headline (one entry per line) | `shared/brand.config.ts` | `heroHeadline` |
| Tagline, about text | `shared/brand.config.ts` | `tagline`, `about` |
| City and work mode | `shared/brand.config.ts` | `city`, `workMode` |
| Portrait photo | `client/public/brand/portrait.webp` + `shared/brand.config.ts` | `portrait.src`, `portrait.alt` |
| Email, phone, WhatsApp, LinkedIn, address, map | `shared/brand.config.ts` | `contact.*` |
| Social links in the footer | `shared/brand.config.ts` | `socials` |
| Time zone, locale, currency | `shared/brand.config.ts` | `timeZone`, `timeZoneLabel`, `locale`, `currency` |
| Call length, bookable days and times | `shared/brand.config.ts` | `call.minutes`, `call.weekdays`, `call.times`, `call.daysAhead`, `hours` |
| Work categories (filter chips) | `shared/brand.config.ts` | `categories`, `heroCategory` |
| CV content (skills, tools, experience, education) | `shared/brand.config.ts` | `skills`, `tools`, `languages`, `experience`, `education`, `cvFileName` |
| Colors and fonts | `shared/brand.config.ts` | `theme.colors`, `theme.fonts` |
| Page title and search description | `shared/brand.config.ts` | `seo.title`, `seo.description` |
| Logo files | `client/public/brand/` | `logo.svg`, `logo-white.svg`, `mark.svg` |
| Open-to-work switch and availability line | `/admin` → Status | stored in the database |
| Projects (text, images, results, order) | `/admin` → Projects | stored in the database; samples in `server/seedData.ts` |

Components never contain the name, contact details or colors; they all read `shared/brand.config.ts`.

## 2. Replace the logo

The logo is three SVG files in `client/public/brand/`:

- `logo.svg` — wordmark on light backgrounds
- `logo-white.svg` — wordmark on the blue background (used in the navigation)
- `mark.svg` — the square mark; the favicon (`client/public/favicon.ico`, `brand/favicon-48.png`) and `brand/apple-touch-icon.png` are made from it

Either drop in your own SVGs with the same file names, or edit `NAME`, `INITIAL` and the colors at the top of `scripts/make-logo.py` and run `python3 scripts/make-logo.py` to redraw all of them in the display font.

The small logo Manus shows for the project is `logoUrl` in `app.config.ts`. It must be a public HTTPS link to a PNG of the mark (ask Manus to upload `client/public/brand/mark-512.png` and paste the link).

## 3. Change colors and fonts

Edit `theme.colors` in `shared/brand.config.ts`. Each key becomes a CSS variable at build time (for example `cobaltMid` → `--c-cobalt-mid`), and `client/src/index.css` maps them to Tailwind colors (`bg-cobalt`, `text-navy`, `bg-mustard`…). The `…Edge` colors are the darker bottom edge of the thick paper cards and buttons; keep them a shade darker than their main color.

Fonts: set `theme.fonts.display` and `theme.fonts.body` to Google Fonts family names and update `theme.fonts.googleFontsQuery` to load them. The CV PDF uses the font files in `server/assets/fonts/`; replace those too if you change the display font.

## 4. Edit business info

Contact details, city, time zone, call hours and the CV text are all in `shared/brand.config.ts`. The call form only offers the start times in `call.times` on the weekdays in `call.weekdays`, in `timeZone`. Visitors see the times in their own time zone, with your time next to it.

Projects are edited in `/admin` → Projects: title, client, category, year, summary, background, your role, up to 8 process steps with images and captions, up to 4 result numbers, the cover image, the card color and drawing, and whether it is published. The up and down arrows set the order on the home page. The CV PDF (`/api/cv.pdf`) is generated on request from the config and the published projects, so it is always current.

## 5. Edit or clear the sample data

The sample content lives in `server/seedData.ts`: 6 projects, 4 call requests from fictional recruiters (marked "(sample)") and the open-to-work setting. On start, `server/seed.ts` applies the migrations in `drizzle/` and inserts the samples once, only into empty tables. It records `SEED_VERSION` in the settings, so edits or deletions made in `/admin` are never undone by a restart.

- To replace the samples, edit or delete the projects and calls in `/admin`.
- To start a fresh copy with different samples, edit `server/seedData.ts` before the first start.
- Sample images are in `client/public/work/`. Images you upload in `/admin` go to project storage.

## 6. Owner dashboard and login

`/admin` is the owner dashboard. It sits behind Manus login, and only an account with the `admin` role can use it. The project owner (the Manus account that owns this project) gets the `admin` role automatically when they sign in. Signing in as anyone else shows "This dashboard belongs to the site owner" — being the first visitor to sign in gives no access.

If the owner account somehow has no admin role (for example after copying the project to another account), the owner can open `/admin`, tap "Send owner code", and enter the 6-digit code that arrives as a Manus owner notification. Only the project owner receives these notifications, the code expires after 15 minutes, and the button disappears once an admin exists.

The dashboard has three tabs:

- **Calls** — confirm the requested time or pick another, add a short message, mark done, decline. The recruiter sees each change on their private status page (`/r/<token>`).
- **Projects** — add, edit, publish or hide, move up or down, and delete projects; upload images.
- **Status** — the open-to-work switch and the availability line shown in the hero.

Every new call request, reschedule and cancellation sends you a Manus owner notification.

## 7. Optional integrations (ask Manus)

The site needs no API keys. Contact uses plain links (`mailto:`, WhatsApp `wa.me`, `sms:`, LinkedIn). If you want more, ask Manus, for example:

- **Email or SMS confirmations** — "Send the recruiter an email when I confirm a call, using <your email provider>." You will add that provider's key as a secret.
- **Calendar invites** — "Attach an .ics calendar file to the status page for confirmed calls."
- **Stripe or Shopify** — not used by a portfolio; ask Manus only if you start selling something (for example paid portfolio reviews).
- **Custom domain** — "Connect my domain mateoruiz.com to this site" in the project's domain settings.

## 8. File map

```
shared/brand.config.ts        all brand, contact, CV, call and theme settings
shared/slots.ts               bookable call times and time-zone math
drizzle/schema.ts             tables: users, projects, site_settings, call_requests
drizzle/0001_portfolio.sql    migration for the portfolio tables
server/seedData.ts            sample projects, calls and settings
server/seed.ts                runs migrations and the one-time seed at start
server/routers.ts             site, projects, calls and owner API
server/db.ts                  database queries
server/cv.ts                  one-page PDF CV at /api/cv.pdf
client/src/pages/Home.tsx           hero, work list, about, contact
client/src/pages/ProjectPage.tsx    /work/:slug case study
client/src/pages/RequestStatus.tsx  /r/:token private call status
client/src/pages/admin/             /admin dashboard (calls, projects, status)
client/src/components/              hero card fan, call form, slot picker, nav, footer
client/src/index.css                theme mapping, paper cards, buttons, chips
client/public/brand/                logo, mark, favicon, portrait
client/public/work/                 sample project images
scripts/make-logo.py                redraws the logo SVGs from the display font
app.config.ts                       project logo URL used by Manus
```
