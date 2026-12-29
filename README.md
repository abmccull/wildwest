# Wild West Construction

Marketing and lead-generation site for Wild West Construction. The public pages cover flooring, demolition, and junk removal across Salt Lake County, Utah.

This is a Next.js 14 App Router app with TypeScript, Tailwind CSS, and optional Supabase, Twilio, Resend, Slack, and OpenAI integrations.

The December 2026 repository health findings are in [`docs/AUDIT-2026-12.md`](docs/AUDIT-2026-12.md).

## What lives where

| Path | Role |
| --- | --- |
| `app/` | Pages and API routes |
| `app/[city-ut]/` | City pages |
| `app/[city-ut]/[service]/` | City + service SEO pages |
| `app/api/` | Leads, bookings, chat, SMS, WhatsApp, uploads, catalog |
| `components/` | Layout, forms, SEO, and page sections |
| `lib/` | Parsers, validation, Supabase clients, URL maps |
| `lib/data-parser.ts` | Loads the CSV catalogs |
| `wildwest_master_seo_matrix.csv` | 2,691 city/service SEO rows |
| `data/cities.csv` | City catalog |
| `data/services.csv` | Service catalog |
| `middleware.ts` | Host, HTTPS, and legacy URL redirects |
| `scripts/generate-sitemap.ts` | Post-build sitemap writer |
| `supabase/migrations/` | Schema, RLS, seed data, storage bucket |
| `__tests__/` | Jest tests |

Documented production host: `https://wildwestslc.com`.

## Prerequisites

- Node.js 20
- npm
- A Supabase project if you need leads, bookings, or uploads to persist

CSV pages can render without a live database. Lead, booking, chat, SMS, and upload routes need the matching service keys.

## Setup

```bash
git clone https://github.com/abmccull/wildwest.git
cd wildwest
npm ci
cp .env.local.example .env.local
```

Fill `.env.local` with local values. Do not commit that file.

Minimum values for local page rendering:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_or_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

The server also accepts the legacy names `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.

Optional services:

| Variable | Used by |
| --- | --- |
| `SUPABASE_SECRET_KEY` | Server writes and storage |
| `RESEND_API_KEY`, `FROM_EMAIL`, `REPLY_TO_EMAIL` | Lead and booking email |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | SMS |
| `OPENAI_API_KEY` | `/api/chat` |
| `SLACK_WEBHOOK_URL` | Lead notifications |
| `UPLOAD_ADMIN_SECRET` | Upload GET and DELETE |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Analytics |

`POST /api/email/test` is available outside production. In production it stays off unless `EMAIL_TEST_ENABLED=true`.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Trailing slashes are required (`trailingSlash: true`).

Useful routes:

- `/` — homepage and lead form
- `/flooring/`, `/demolition/`, `/junk-removal/` — category pages
- `/service-areas/` — city index
- `/salt-lake-city-ut/` — example city page
- `/booking/` — booking form
- `/test/` — local smoke page, marked `noindex`

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build, then sitemap generation |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint via `next lint` |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Jest |
| `npm run generate-all-sitemaps` | Write `public/sitemap.xml` and the image sitemap |

`npm run build` runs `postbuild`, which regenerates sitemaps. If the database fetch fails or Supabase is not configured, sitemap generation falls back to the CSV matrix. City and service pages also fall back to CSV when the database is unavailable.

## How pages are built

1. `lib/data-parser.ts` reads the CSV files and caches them in memory.
2. City and service routes look up a slug such as `/salt-lake-city-ut/hardwood-floor-installation/`.
3. `lib/service-url-mapper.ts` and `lib/service-slug-mapper.ts` resolve alternate slugs.
4. `middleware.ts` applies host redirects and legacy URL maps from `lib/legacy-url-redirects.ts` and `lib/generated-redirects.ts`.

If you change the CSV files, restart the dev server so the in-memory cache reloads.

## Forms and APIs

Public lead forms post JSON to `POST /api/leads` with `name`, `mobile`, and optional `email`, `city`, `service_type`, and `details`.

The booking page:

1. Requires a preferred time slot
2. Creates a lead, then reuses that lead id if the booking request is retried
3. Posts `slot_date` and `slot_time` (`HH:MM`) to `POST /api/bookings`

Other routes:

- `POST /api/chat` — OpenAI chat; client messages may be `user` or `assistant` only
- `POST /api/sms` — Twilio send; requires consent
- `POST /api/whatsapp` — click tracking
- `POST /api/uploads` — public attachment upload
- `GET` / `DELETE /api/uploads` — require header `x-upload-admin-secret`

API helpers in `lib/api-middleware.ts` add validation, CORS, security headers, and an in-memory rate limit.

## Tests

```bash
npm test
```

Current coverage focuses on:

- Phone, email, file, and booking-time helpers in `lib/form-utils.ts`
- Request schemas and sanitizers in `lib/api-middleware.ts`
- CSV city, service, and SEO lookups
- Service URL and slug mapping
- Legacy URL redirects
- Page-data fallbacks when Supabase is not configured
- FAQ, WhatsApp, and SMS UI behavior

Jest config lives in `jest.config.js`. The default `npm test` script does not enforce the coverage thresholds in that file.

## Lint and typecheck

```bash
npm run lint
npm run type-check
```

Prettier is enforced through ESLint. `components/forms/FileUpload.tsx` currently emits a `no-img-element` warning.

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests to `main`:

1. `npm ci`
2. `npm run lint`
3. `npm run type-check`
4. `npm test`

Older workflows in `.github/workflows/` cover a broader CI/CD, deploy, and security path. Check the Actions tab before relying on them. The security workflow has been disabled for inactivity.

## Database

Migrations are in `supabase/migrations/`. Read `supabase/migrations/README.md` before applying anything.

Do not run production migrations from a local health pass. Use a non-production project for schema experiments.

## Deploy

See [`DEPLOYMENT.md`](DEPLOYMENT.md) and [`VERCEL_ENV_SETUP.md`](VERCEL_ENV_SETUP.md).

Set `NEXT_PUBLIC_SITE_URL=https://wildwestslc.com` in the host environment. Keep `SUPABASE_SECRET_KEY` on the server only.

This repository’s health-pass branch does not deploy.

## Known gaps

Read [`docs/AUDIT-2026-12.md`](docs/AUDIT-2026-12.md) before changing production settings. The highest-priority leftovers are dependency upgrades blocked by open lockfile PRs, public SMS and upload abuse controls, unverified review structured data, and split site-domain defaults.
