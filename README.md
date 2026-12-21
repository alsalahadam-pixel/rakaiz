# ركائز · Raka'iz

The website and admin dashboard of **ركائز الإنجاز المتقدمة العقارية** (Raka'iz Al Injaz Al Mutaqaddima Real Estate), a Saudi real estate company known by its short brand name ركائز. Visitors can search properties, explore projects and services, estimate rental returns and home-financing costs, compare bank rates, and request a consultation. Every request lands in the admin dashboard.

Arabic (RTL) is the main language and is served at `/`. English is served at `/en`. Amounts are shown in Saudi riyals.

## Brand

| Colour | Hex | Used for |
| --- | --- | --- |
| Burgundy | `#58111A` | Headers, footer, primary buttons, prices |
| Gold | `#C5A059` | Accents, rules, highlighted actions |
| Cream | `#FBF9F5` | Page background |
| Charcoal | `#333A42` | Body text |

- **Logo:** the square-kufic ركائز mark sits beside "الإنجاز المتقدمة / العقارية" (English: "Al Injaz Al Mutaqaddima / Real Estate"). It is drawn as SVG in `src/components/site/logo.tsx` and `logo-paths.ts`, so it stays sharp at any size and can be shown in colour, reversed on burgundy, or in one colour.
- **Icons and share images:** `public/icon.svg`, `public/favicon.ico`, `public/apple-icon.png`, and `public/images/brand/og-ar.jpg` / `og-en.jpg` (the preview shown when a link is shared on WhatsApp or social media).
- **Tokens:** every colour, shadow and easing curve is defined once in `src/app/globals.css`.

## Contents

- [Brand](#brand)
- [Features](#features)
- [Architecture](#architecture)
- [Database schema](#database-schema)
- [Environment variables](#environment-variables)
- [Run it on your computer](#run-it-on-your-computer)
- [Put it online (Vercel + Supabase)](#put-it-online-vercel--supabase)
- [Before launch](#before-launch)
- [What needs outside accounts or keys](#what-needs-outside-accounts-or-keys)

## Features

**Public site**

- **Home:** hero with a property search (city, type, residential or investment, cash or financing, budget), featured projects, featured properties, services, calculators, about, a consultation request, and the footer.
- **Property search (`/properties`):** filters can be combined:
  - city and neighbourhood;
  - type;
  - price range;
  - minimum bedrooms and minimum area;
  - cash or financing;
  - residential or investment;
  - availability.

  Results can be sorted by newest, featured, or price in either direction. The page shows a result count, filter chips, a clear-all link and pagination. Filters live in the URL, so a search can be shared.
- **Property page:** gallery, video, specifications, features, payment options, map, and related properties. It has two forms, "Request information" and "Schedule a consultation".
- **Projects (`/projects`) and project page:** gallery, video tour, brochures, features, the project's available units, map, and an inquiry form.
- **Services (`/services`) and service page:** each service page has a "Request this service" form.
- **ROI calculator (`/roi-calculator`):**
  - Returns: gross and net rental yield, net operating income, operating expenses, total acquisition cost, and payback period.
  - Optional financing adds the monthly installment, cash flow after installments and cash-on-cash return.
  - Results update as you type, and the page explains how each figure is calculated.
- **Financing calculator (`/mortgage-calculator`):** five steps:
  1. The customer's details.
  2. Bank comparison, or a custom rate.
  3. Property and loan.
  4. Results.
  5. A financing consultation request.

  The results step shows the monthly installment, total paid to the bank, total profit, purchase costs and total ownership cost. It also shows the equivalent reducing-balance rate for flat-rate offers, a debt-burden and age check, and a yearly repayment schedule.
- **About, contact, privacy and terms pages.**
- **Floating WhatsApp button:** the number is set in the admin.
- **SEO:** each page has its own metadata, plus a `sitemap.xml`, `robots.txt`, OpenGraph data, Arabic/English `hreflang` links, and real 404s for unknown pages.

**Admin dashboard (`/admin`)**

- **Overview:** counts of properties, active listings, projects, inquiries, new leads and financing requests, plus recent activity.
- **Properties, projects and services:** create, edit, delete, publish and unpublish. You can also:
  - upload several images and reorder them;
  - add brochures to projects;
  - mark items as featured;
  - link units to a project.
- **Banks:** name, logo, annual rate, rate type (reducing/APR or flat), the date the rate was checked, source link, and active or inactive.
- **Leads:** filter by type and status, view the full details, change status (new → contacted → in progress → completed / closed), add internal notes, and set a follow-up date.
- **Locations:** cities and neighbourhoods.
- **Settings:** company details, contact details, WhatsApp number, social links, homepage text and images, and the calculator assumptions. The assumptions are purchase tax, brokerage, VAT, the minimum down payment for each case, the maximum debt-burden ratio, and the maximum age at the end of the loan.
- **Users and account:** admin and editor roles, and password change.

**Protection for customer requests**

- Every form is checked on the server.
- A hidden trap field and a minimum time to fill the form stop most bots.
- Each IP address is limited to 5 requests per 10 minutes and 25 per day; addresses are stored only as salted hashes.
- Customer data is never readable from the public site.

## Architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, Server Components, Server Actions, Cache Components) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 with the brand's tokens in `src/app/globals.css` |
| Database | PostgreSQL 16, accessed directly with `postgres` (no ORM) |
| Auth | Admin accounts in the database, bcrypt passwords, signed HTTP-only session cookie (`jose`) |
| Files | Supabase Storage when it is configured, otherwise local disk (override with `STORAGE_DRIVER`); images are resized with `sharp` |
| Tests | Vitest for the finance formulas (`npm test`) |

```
src/
  app/
    [locale]/            public pages (Arabic at /, English at /en)
    admin/(auth)/        admin sign-in
    admin/(panel)/       admin dashboard pages
    media/[...path]/     serves locally stored uploads
    sitemap.ts, robots.ts
  components/
    site/                header, footer, cards, search, forms, gallery, map…
    calculators/         ROI and financing calculators
    admin/               dashboard forms and tables
    ui/                  shared inputs and buttons
  lib/
    actions/             server actions (lead forms, admin create/update/delete)
    data/                cached database reads for the public site
    admin/               database reads for the dashboard
    auth/                sessions and access checks
    finance/             ROI and financing formulas (tested)
    i18n/                Arabic and English text
    db/                  database client
  proxy.ts               language routing and admin route protection
db/migrations/           SQL schema, applied in order by `npm run db:migrate`
scripts/                 migrate, seed, create-admin, generate-demo-media
public/                  brand icon, demo illustrations, photos of Projects 609, 608 and 580, and the 609 video tour
```

**How it fits together**

- Public pages read through cached functions. When an admin saves a change, the related cache is cleared, so the site updates immediately without a redeploy.
- Every admin action re-checks the session on the server, not only in the page.
- Lead forms post to a server action, which saves the lead to the database. If `LEAD_WEBHOOK_URL` is set, the server action also sends the lead to that address.

## Database schema

Defined in `db/migrations/0001_init.sql` and `0002_media_links.sql`.

| Table | Purpose |
| --- | --- |
| `admin_users` | Admin accounts: email, name, bcrypt hash, role (`admin` / `editor`), active flag, last sign-in |
| `cities`, `neighborhoods` | Locations, in Arabic and English |
| `projects` | Developments: names, descriptions, location, map link, coordinates, starting price, completion status, features, unit count, cover, video, published, featured |
| `project_images`, `project_documents` | Project gallery and brochures, ordered |
| `properties` | Listings: names, descriptions, `project_id`, city and neighbourhood, type, purpose, price, area, bedrooms, bathrooms, features, payment options, availability, published, featured, video, map |
| `property_images` | Listing gallery, ordered |
| `services` | Services with names, descriptions, icon or image, published flag, order |
| `banks` | Name, logo, annual rate, rate type, `rate_status` (`demo` / `indicative`), date checked, source URL, active |
| `leads` | Every request: type (general, property, project, financing, investment, service), contact details, the page it came from and its target, form data (JSON), consent, status (new, contacted, in progress, completed, closed), next follow-up, hashed IP |
| `lead_notes` | Internal notes on a lead, with author and date |
| `site_settings` | Editable site content and calculator assumptions (JSON per key) |
| `activity_log` | Admin changes and new leads, for the dashboard feed |
| `rate_limit_events` | Short-lived records used to limit form submissions |

**Security:** row level security is turned on for every table. The app connects with a server-only database role. On Supabase, the public `anon` and signed-in `authenticated` API roles can read only published catalogue content and active banks. They cannot read leads, notes, admin users, activity or rate-limit data.

## Environment variables

Copy `.env.example` to `.env.local` and fill it in. Never commit `.env.local`.

| Variable | Required | What it is |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. `POSTGRES_URL`, set by Vercel's database integrations, is used when `DATABASE_URL` is absent |
| `AUTH_SECRET` | Yes | Random string of 32 or more characters for admin sessions. Generate with `openssl rand -base64 48` |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | The site's public address, for example `https://rakaiz.sa` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | For the first setup | The first admin account, created by `npm run db:seed`. The password needs 12 or more characters |
| `STORAGE_DRIVER` | No | `local` or `supabase`. When unset, Supabase is used if `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set, otherwise local disk |
| `UPLOAD_DIR` | No | Folder for local uploads. Default `.data/uploads` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` | On Vercel | Supabase project URL, secret key (`service_role` or `sb_secret_…`, server only) and bucket name (default `media`, created automatically). `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` are also accepted |
| `DATABASE_SSL` | No | Set to `false` for a remote database without TLS |
| `DATABASE_PREPARE` | No | Set to `true` only with a direct connection; leave it unset for a Supabase pooler |
| `DATABASE_POOL_MAX` | No | Maximum database connections (default 10) |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` | No | Google Maps Embed API key. Without it, maps use Google's keyless embed |
| `LEAD_WEBHOOK_URL` | No | Every new lead is also sent here as JSON, for a CRM, Zapier, Make or Slack |

## Run it on your computer

You need Node.js 22 or newer and Docker (for the database).

1. Download the code and install the packages:

   ```bash
   git clone https://github.com/YOUR-ACCOUNT/rakaiz.git
   ```

   ```bash
   cd rakaiz && npm install
   ```

2. Start the database:

   ```bash
   docker compose up -d
   ```

3. Create your settings file, then open `.env.local` and fill in `AUTH_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`:

   ```bash
   cp .env.example .env.local
   ```

4. Create the tables and load the starting content and the admin account:

   ```bash
   npm run db:setup
   ```

5. Start the site:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000 for the site and http://localhost:3000/admin for the dashboard.

To test the faster production build, run `npm run build` and then `npm start`.

Other useful commands:

- `npm run admin:create -- --email you@company.sa --name "Name"` adds an admin or resets their password. Without `--password`, it prints a new random password.
- `npm run db:seed -- --force` reloads the starting catalogue (Projects 609, 608 and 580, services and banks). Leads and admin accounts are kept.
- `npm run db:deploy` prepares a hosted database (see below); it is safe to run on every deploy.
- `npm test` runs the finance formula tests; `npm run typecheck` checks types.

## Put it online (Vercel + Supabase)

Both have free plans that are enough to start. You do not need to run anything on your computer: each Vercel build runs `npm run vercel-build`, which prepares the database before building the site (`npm run db:deploy`):

- it creates or updates the tables;
- on the first deploy only, it loads the starting content (no demo customer requests) and the site settings;
- it creates the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if that account does not exist yet;
- it creates the public `media` storage bucket for uploaded images.

Later deploys leave your content alone, so anything you delete in the dashboard stays deleted.

**Quickest route: create the database from Vercel**

1. In your Vercel project, open **Storage → Create Database**, choose **Supabase**, and create it on the free plan.
2. When asked, connect it to this project for all environments, and leave any variable prefix empty. Vercel then adds the database address (`POSTGRES_URL`) and the Supabase settings (`SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`, plus the secret key) to the project. The site accepts those names.
3. In **Settings → Environment Variables**, add the three settings Vercel cannot create for you:

   | Name | Value |
   | --- | --- |
   | `AUTH_SECRET` | A random string of 32 or more characters: use a password manager's generator, or run `openssl rand -base64 48` |
   | `ADMIN_EMAIL` | The email you will use to sign in to `/admin` |
   | `ADMIN_PASSWORD` | Your admin password, 12 or more characters |

4. Open **Deployments**, then **⋯ → Redeploy** on the latest one. The build log should show `vercel-build`, then "Migrations up to date" and "Starting content seeded". If it shows only `next build`, open **Settings → Build and Deployment**, set **Build Command** to `npm run vercel-build`, and redeploy.
5. Open the site, then sign in at `/admin` with your admin email and password.

**Alternative: a Supabase project you create yourself**

1. Create a project at supabase.com. Choose a database password with only letters and numbers, and keep it.
2. Click **Connect** at the top of the project, open **Connection string**, and copy the **Transaction pooler** URI (port 6543). Replace `[YOUR-PASSWORD]` in it with your database password. This is `DATABASE_URL`.
3. In **Project Settings → API Keys**, copy the secret key: either `service_role` (under Legacy API keys) or a secret key starting with `sb_secret_`. This is `SUPABASE_SERVICE_ROLE_KEY`. Keep it private; it gives full access to your project.
4. In **Project Settings → Data API** (or **General**), copy the project URL, `https://<project-id>.supabase.co`. This is `SUPABASE_URL`.
5. In Vercel, add `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` under **Settings → Environment Variables**, then redeploy as in step 4 above.

**Optional settings:** `ADMIN_NAME`, `NEXT_PUBLIC_SITE_URL` (your own domain; without it the Vercel address is used), `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`, `LEAD_WEBHOOK_URL`.

Each later push to GitHub redeploys the site. To use your own domain, add it in **Settings → Domains**, set `NEXT_PUBLIC_SITE_URL` to it, and redeploy. If you change environment variables later, redeploy for them to take effect.

**Upload size on Vercel:** Vercel accepts at most 4.5 MB per request. A save in the dashboard sends the new images and files together, so keep them under that size: add photos a few at a time, or compress large ones first. Videos and large brochures will not upload on Vercel. Instead, upload them in Supabase (**Storage → media → Upload file**), copy the file's public URL, and paste it into the video link field of the project or property.

**Other hosts:** any Node.js host works with `npm run db:deploy`, `npm run build`, then `npm start`. On a server with a lasting disk you can set `STORAGE_DRIVER=local`; mount `UPLOAD_DIR` on that disk and back it up.

## Before launch

- **Bank rates.** The rates loaded by the seed are demo values. The site marks them "معدل تجريبي" (demo rate) and shows a warning. Rates are entered by hand and are not live. Before launch, open **Admin → Banks**. For each bank, enter the rate from the bank's official page, set its source link and check date, and change its status to «استرشادي موثّق» (checked indicative rate). Turn off any bank you have not checked.
- **Listings.** The site ships with the company's own listings only: Project 609 and its four unit models, Project 608 (Al Ajwad villas) and Project 580 (An Nuzhah apartments). Each deploy adds company listings the database has not received yet, once: `seeded_company_listings` (migration 0004) remembers them, so one deleted in the admin does not come back. Earlier sample projects and listings are removed by migration `0003_remove_demo_listings.sql`. Add new projects and properties in the admin. The About-page figures (years, units sold and so on) are empty until you enter real ones under **Admin → Settings → Homepage**.
- **Project 609.** Real data from the company: حي الصفا, Jeddah, with photos, video and the Google Maps link. Some assumptions need checking in **Admin → Projects / Properties**:
  - the number of units;
  - completion status (set to ready);
  - payment options (cash and bank financing);
  - roof units, listed as penthouses;
  - "غرف" counted as bedrooms.

  The pages show an "Open in Google Maps" button using the link you sent. An embedded map appears once the project's latitude and longitude are entered.
- **Company details.** Phone, WhatsApp, email and working hours are placeholders, and the office address and map pin are empty; enter the real ones in **Admin → Settings**. Review the privacy and terms pages with your legal adviser.
- **Admin account.** Change the first admin's password after signing in (**Admin → Account**), then delete `ADMIN_PASSWORD` from the host's settings. Later deploys never reset an existing admin's password.
- **Calculator assumptions.** Check purchase tax (5%), brokerage (2.5%), VAT on brokerage (15%), down-payment minimums and the debt-burden limit in **Admin → Settings**.

## What needs outside accounts or keys

| Feature | Needs | Without it |
| --- | --- | --- |
| Public hosting | A host such as Vercel, plus a PostgreSQL database such as Supabase | Runs only on your computer |
| Image uploads on serverless hosts | Supabase Storage (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) | Local disk only, which does not persist on Vercel |
| Uploads larger than 4.5 MB on Vercel | Direct-to-storage uploads (not built yet) | Upload a few photos at a time; link large videos |
| Keyed Google Maps embed | `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` from Google Cloud | Google's keyless embed is used |
| Sending leads to a CRM, email or Slack | `LEAD_WEBHOOK_URL`, for example a Zapier or Make webhook | Leads are stored in the dashboard only |
| Live bank rates | A bank or aggregator API; none is public today | Rates are entered by hand in **Admin → Banks** |
| Email or SMS notifications | Not built in; use the webhook above | — |
