# Deploying Word & Song to Vercel

How to stand this site up on a fresh Vercel project. Written for the case where the
existing project is unreachable and the site needs a new home under an account the
ministry controls.

## Prerequisites

1. **A Vercel account owned by the organisation, with at least two admins.** Not a
   personal login. The reason this document exists is that access sat with one account
   and became unavailable — a new project on the same footing will fail the same way.

2. **The Vercel GitHub App authorised for the `South-NSW-Conference-Office` org.** A
   GitHub org owner has to grant this; a repo admin cannot. Without it the repository
   will not appear in Vercel's import list.

3. **The SMTP credentials** (see below). These are *not* in the repository — they exist
   only in the old Vercel project's environment variables. If nobody can open that
   project, they have to be recovered from the mail provider or reissued.

## Environment variables

Set all seven in **Project → Settings → Environment Variables**, for Production,
Preview and Development, **before the first deploy** (see the build-time note).

| Variable | Purpose | Notes |
|---|---|---|
| `SMTP_HOST` | Mail server hostname | |
| `SMTP_PORT` | Mail server port | Defaults to `587` if unset |
| `SMTP_USER` | Mailbox username | |
| `SMTP_PASS` | Mailbox password | Use an app password if the provider offers one |
| `SMTP_FROM` | From address | Falls back to `SMTP_USER` if unset |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, e.g. `https://wordandsong.org` | **Build-time — see below** |
| `DASHBOARD_PASSWORD` | Admin dashboard password | **Must be set — see below** |
| `DATABASE_URL` | Postgres connection string | Venue bookings — see below |

### `DATABASE_URL` powers venue bookings

The booking request system (`/book`, `/api/bookings`, `/dashboard/bookings`)
stores bookings in Postgres. Use Neon's **pooled** connection string — serverless
functions open a connection per invocation and the unpooled endpoint runs out
under real traffic. Without this variable the rest of the site works, `/book`
degrades to an email prompt, and the bookings dashboard shows a notice.

After provisioning the database, apply the schema once from a machine with the
variable set:

```bash
npm run db:migrate
```

#### Provisioning Neon (one-time, ~10 minutes, no card required)

1. Sign up at https://console.neon.tech with a **ministry-controlled email** —
   not a personal account. The free tier is sufficient.
2. Create a project named `wordandsong`. Pick the region nearest the site's
   visitors (Sydney / `ap-southeast-2` for an Australian audience).
3. On the project dashboard, copy the **pooled** connection string (the one
   whose host contains `-pooler`). That value is `DATABASE_URL`.
4. Put it in Vercel (Settings → Environment Variables) and, on whichever
   machine runs the migration, in `.env.local` — never commit it.
5. Run `npm run db:migrate` once. It creates the `bookings` table, its
   indexes, and the no-double-booking constraint.
6. **Settings → People: invite a second ministry admin.** A database only one
   person can open is the same failure as the Vercel account, one layer down.

### `DASHBOARD_PASSWORD` is not optional

`src/lib/auth.ts` falls back to a hardcoded literal when this is unset, and that literal
is public in this repository. The dashboard exposes newsletter subscribers and (if the
registration pipeline is ever revived) applicants' names, emails and phone numbers,
with export and delete controls. Leaving this unset publishes that to anyone who reads
the source. Set it to something long and random.

### `NEXT_PUBLIC_SITE_URL` is baked in at build time

Anything prefixed `NEXT_PUBLIC_` is inlined into the bundle during `next build`, not
read at runtime. Setting it after a deploy has no effect until the next build. It is
used for the "View Dashboard" link in notification emails — if it is wrong, that link
points at `localhost`.

## Import steps

1. Vercel dashboard → **Add New → Project → Import Git Repository**.
2. Select `South-NSW-Conference-Office/wordandsong`.
3. Framework preset: **Next.js**. Root directory: **`./`**. Build command and output
   directory: leave as detected. The app lives in `src/` but the project root is the
   repo root — do not point Vercel at `src/`.
4. Add all seven environment variables **before clicking Deploy**.
5. Deploy.
6. **Settings → Git → Production Branch**: confirm it is `main`.

## After deploying

- Load the site and check the home page, `/sabbatical`, `/watch` and `/worship`.
- Confirm images render. `next.config.mjs` allowlists exactly two remote image hosts —
  `s3.ap-southeast-2.wasabisys.com` (the logo) and `i.ytimg.com` (YouTube thumbnails).
  A broken logo usually means that Wasabi object moved; `next/image` throws on any host
  not in that list.
- Submit the contact form once and confirm the notification arrives. That is the only
  end-to-end test of the SMTP configuration.
- Visit `/dashboard` and confirm your `DASHBOARD_PASSWORD` is what gets you in — not the
  fallback.

## Notes

- **Node version** is unpinned: there is no `engines` field and no `.nvmrc`, so Vercel
  uses its current default. Next 14.2.35 is fine on Node 18, 20 and 22. Add an `engines`
  field if a specific version is ever needed.
- **Applications are handled by an embedded Google Form** (`components/blocks/ApplySection.tsx`),
  so responses are stored by Google, not by this app. The in-repo registration pipeline
  (`ApplicationForm` → `/api/register` → `lib/store.ts` → `/dashboard`) still compiles but
  nothing imports it. It writes to `/tmp` on Vercel, which is ephemeral and per-instance,
  so it must not be revived without a real database first. See CLAUDE.md.
- **Get a custom domain.** While the site lives on a `*.vercel.app` subdomain, the URL is
  tied to one Vercel project and every published link breaks if the project becomes
  unreachable. With an owned domain, moving hosts is a DNS change.
