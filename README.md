# ركائز · Raka'iz

The website and admin dashboard of ركائز (Raka'iz), a Saudi real estate company. Visitors can search properties, explore projects and services, estimate rental returns and home-financing costs, compare bank rates, and request a consultation. Every request lands in the admin dashboard.

Arabic (RTL) is the main language and is served at `/`. English is served at `/en`. Amounts are shown in Saudi riyals.

## Contents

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
| Files | Local disk or Supabase Storage, chosen by `STORAGE_DRIVER`; images are resized with `sharp` |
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
public/                  brand icon, demo illustrations, Project 609 photos and video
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
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | Random string of 32 or more characters for admin sessions. Generate with `openssl rand -base64 48` |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | The site's public address, for example `https://rakaiz.sa` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | For the first setup | The first admin account, created by `npm run db:seed`. The password needs 12 or more characters |
| `STORAGE_DRIVER` | No | `local` (default) or `supabase`. Use `supabase` on Vercel |
| `UPLOAD_DIR` | No | Folder for local uploads. Default `.data/uploads` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` | With `STORAGE_DRIVER=supabase` | Supabase project URL, service-role key (server only) and a public bucket name (default `media`) |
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

4. Create the tables and load the demo content and the admin account:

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
- `npm run db:seed -- --force` reloads the demo catalogue. Leads and admin accounts are kept.
- `npm test` runs the finance formula tests; `npm run typecheck` checks types.

## Put it online (Vercel + Supabase)

Both have free plans that are enough to start.

**1. Database and file storage on Supabase**

1. Create a project at supabase.com.
2. In **Project Settings → Database → Connection string**, copy:
   - the **Transaction pooler** URI (port 6543), for Vercel;
   - the **Session pooler** or direct URI, for the setup commands below.
3. In **Storage**, create a **public** bucket named `media`.
4. In **Project Settings → API**, copy the Project URL and the `service_role` key. Keep that key secret.
5. On your computer, put the session or direct URI in `.env.local` as `DATABASE_URL`, then run `npm run db:setup`. This creates the tables, the demo content and your admin account in Supabase.

**2. The site on Vercel**

1. At vercel.com, choose **Add New → Project** and import the GitHub repository.
2. Under **Environment Variables**, add:
   - `DATABASE_URL`: the Transaction pooler URI;
   - `AUTH_SECRET`;
   - `NEXT_PUBLIC_SITE_URL`: your Vercel address first, your own domain later;
   - `STORAGE_DRIVER=supabase`;
   - `SUPABASE_URL`;
   - `SUPABASE_SERVICE_ROLE_KEY`;
   - optionally `SUPABASE_STORAGE_BUCKET`, `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` and `LEAD_WEBHOOK_URL`.
3. Click **Deploy**. Each later push to GitHub redeploys the site.
4. To use your own domain, go to **Settings → Domains** in Vercel, then update `NEXT_PUBLIC_SITE_URL`.

**Other hosts:** any Node.js host works with `npm run build` then `npm start`. On a server with a lasting disk, `STORAGE_DRIVER=local` is fine. Mount `UPLOAD_DIR` on that disk and back it up.

## Before launch

- **Bank rates.** The rates loaded by the seed are demo values. The site marks them "معدل تجريبي" (demo rate) and shows a warning. Rates are entered by hand and are not live. Before launch, open **Admin → Banks**. For each bank, enter the rate from the bank's official page, set its source link and check date, and change its status to «استرشادي موثّق» (checked indicative rate). Turn off any bank you have not checked.
- **Demo content.** The demo listings and projects (everything except Project 609) are fictional. Their illustrations were generated by `scripts/generate-demo-media.ts`, and the sample brochures are marked "SAMPLE FILE". Replace or delete them in the admin.
- **Project 609.** Real data from the company: حي الصفا, Jeddah, with photos, video and the Google Maps link. Some assumptions need checking in **Admin → Projects / Properties**:
  - the number of units;
  - completion status (set to ready);
  - payment options (cash and bank financing);
  - roof units, listed as penthouses;
  - "غرف" counted as bedrooms.

  The pages show an "Open in Google Maps" button using the link you sent. An embedded map appears once the project's latitude and longitude are entered.
- **Company details.** Phone, WhatsApp, email, address, working hours and social links are placeholders; edit them in **Admin → Settings**. Review the privacy and terms pages with your legal adviser.
- **Admin account.** Change the first admin's password after signing in (**Admin → Account**) and remove `ADMIN_PASSWORD` from the host's settings.
- **Calculator assumptions.** Check purchase tax (5%), brokerage (2.5%), VAT on brokerage (15%), down-payment minimums and the debt-burden limit in **Admin → Settings**.

## What needs outside accounts or keys

| Feature | Needs | Without it |
| --- | --- | --- |
| Public hosting | A host such as Vercel, plus a PostgreSQL database such as Supabase | Runs only on your computer |
| Image uploads on serverless hosts | Supabase Storage (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) | Local disk only, which does not persist on Vercel |
| Keyed Google Maps embed | `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` from Google Cloud | Google's keyless embed is used |
| Sending leads to a CRM, email or Slack | `LEAD_WEBHOOK_URL`, for example a Zapier or Make webhook | Leads are stored in the dashboard only |
| Live bank rates | A bank or aggregator API; none is public today | Rates are entered by hand in **Admin → Banks** |
| Email or SMS notifications | Not built in; use the webhook above | — |
