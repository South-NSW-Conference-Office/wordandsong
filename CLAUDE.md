# CLAUDE.md

## What this is

The Word & Song ministry website — a Next.js 14 App Router site (TypeScript, Tailwind) with a
public marketing/content site, a registration form for the 2026 Sabbatical retreat, and a
password-protected admin dashboard for the resulting registrations.

`docs/user-flow-map.md` is the source of truth for site structure: it maps the ministry's
"Website Blueprint" PDF into pages, sections, and the one primary action each page drives toward.
Read it before adding or restructuring a page.

## Commands

```bash
npm run dev      # dev server on :3000
npm run build    # production build (also the typecheck — there is no separate tsc script)
npm run lint     # next lint
npm test         # vitest, unit tests for src/lib
npm run db:migrate  # apply pending migrations (needs DATABASE_URL)
```

`npm test` covers the pure logic in `src/lib` — booking validation, date arithmetic, overlap, and
email normalisation. It deliberately does not cover routes, pages, or the database; those are
verified by running the dev server and driving the page, which is how every bug found so far
actually surfaced. Add a unit test when logic is subtle enough to reason about wrongly, and prove
it fails against the un-fixed code before trusting it.

## Layout

- `src/app/(site)/` — the public site. Every page here gets the `Header`/`Footer` from
  `(site)/layout.tsx`.
- `src/app/dashboard/` and `src/app/api/dashboard/` — the admin area, outside the `(site)` group so
  it gets no site chrome. Gated by `src/middleware.ts`.
- `src/components/blocks/` — the page-composition vocabulary (`PageHero`, `Section` bands,
  `CardGrid`, `VideoGrid`, `CtaBanner`, `ScriptureQuote`, …). Pages are assembled almost entirely
  from these; prefer composing existing blocks over writing bespoke markup in a page file.
- `src/components/ui/` — smaller primitives (`Section`, `SectionDivider`, `GhostButton`,
  `FormField`).
- `src/content/` — all site copy and data as typed TS modules (`site.ts`, `videos.ts`, `events.ts`,
  `articles.ts`, `venue.ts`). This is the CMS. Adding a video or event means appending to an array
  here, not touching a page.
- `src/lib/` — `store.ts` (registrations), `mailer.ts` (nodemailer), `auth.ts`, `types.ts`.

Import via the `@/*` alias, which maps to `src/*`.

## Content rules (these have bitten us before)

**Only ship the ministry's own content.** Third-party videos (BibleProject, Reawaken Hymns, etc.)
were once used as visual filler and had to be removed, because the Watch hub presents whatever is in
`videos.ts` as Word & Song's own work. The same applies to social links: `site.social.youtube` and
`site.social.facebook` are `null` until the real ministry URLs are known, and every YouTube/Facebook
button is hidden while they are — the guessed `@wordandsong` handles belong to other people. Do not
"fill in" a plausible-looking URL or video ID.

Sections driven by content that may be empty (`featuredPlaylist`, the Worship/Sermons tabs) are
written to hide themselves rather than render an empty shell. Keep that pattern.

`articles.ts` is still marked PLACEHOLDER CONTENT, pending the ministry's real written teaching.

`venue.ts` is the other deliberate placeholder. The venue for the multi-day function bookings is not
yet confirmed, so the module holds obviously-unreal values behind a `confirmed: false` flag. Anything
displaying venue content — or soliciting a booking request — must check `isVenueConfirmed()` and hide
itself while it is false. Do not fill in a plausible venue name, address, or photograph; that is the
same trap as the guessed social handles above.

## Design system

Tailwind theme extends four colours — `forest` (#2D3B2D), `cream` (#F5F0E8), `charcoal` (#1A1A1A),
`gold` (#C8974A) — and three font variables: `font-script` (Great Vibes), `font-serif` (Cormorant
Garamond, the body/display face), `font-sans` (Montserrat, used almost exclusively for small
uppercase letter-spaced labels). Stick to these; there are no other colours in the palette.

Body copy is serif; eyebrows/labels/buttons are `font-sans text-[11px] tracking-[0.2em] uppercase`.
Sections come from `<Section>`, which owns the vertical rhythm and max-widths — `band` renders the
forest-green inverted variant.

Home has a mobile/desktop split hero: `HeroCarousel` under `md:hidden`, static `PageHero` under
`hidden md:block`.

YouTube embeds go through `VideoFacade` (thumbnail + our own play button, iframe loaded on click).
It exists because YouTube's embed chrome breaks below ~200px wide and because the home page should
not load three players on arrival. Don't drop a raw `<iframe>` into a page.

## Applying for the Sabbatical

The live application is an **embedded Google Form**, inside `components/blocks/ApplySection.tsx`.
That block also carries the Koivikko rooms video and the invitation copy, and it keeps `id="apply"`
so the `#apply` anchors on the Sabbatical page resolve on whichever page renders it. It is currently
rendered at the bottom of the home page, `/sabbatical`, and `/be-restored` — so a change to the form
or the copy is a single edit in that one block. Do not re-inline it into a page.

### The in-repo registration pipeline is dormant

`ApplicationForm.tsx` → `POST /api/register` → `lib/store.ts` → `/dashboard` is a complete,
still-compiling path that **nothing currently imports**. `ApplicationForm` has no callers; the
Google Form replaced it. Treat the dashboard as showing nothing in production, and don't "fix" the
form by wiring it back up unless that's the actual ask.

If it is ever revived, the constraints that made it fragile still apply: `store.ts` writes to
`data/registrations.json` locally (gitignored — it's PII) and `/tmp/registrations.json` on Vercel,
and **`/tmp` is ephemeral and per-instance**, so the JSON file was never a durable record — the
email from `mailer.ts` was. It would need a real database.

## Venue bookings

The venue is hired out whole to groups for multi-day functions; that flow lives in:

- `src/lib/db/` — Drizzle + Postgres (`DATABASE_URL`; local dev instance on port 5433, Neon pooled
  in production). Migrations in `drizzle/`, applied with `npm run db:migrate`.
- `src/lib/bookings.ts` — validation (limits read from `content/venue.ts`) and storage.
- `src/lib/newsletter.ts` — subscribers, also in Postgres. Deduplication is a `UNIQUE` constraint on
  the address plus an `ON CONFLICT DO NOTHING ... RETURNING` upsert, so `created` (which decides
  whether staff are notified) is decided atomically. Normalise with `normaliseEmail` *before*
  validating — the pattern rejects surrounding whitespace.
- `/book` + `POST /api/bookings` — the public request form. Both are gated on `isVenueConfirmed()`;
  while the venue is a placeholder the form is not rendered and the endpoint 503s.
- `/dashboard/bookings` + `POST /api/dashboard/bookings` — staff review: six-month calendar,
  conflict advisories, confirm/decline/cancel. Confirm and decline email the requester.

Requests are provisional; staff hold the calendar. Any number of *pending* requests may overlap.
Double-booking of *confirmed* stays is prevented by a partial exclusion constraint in Postgres
(`bookings_no_overlapping_confirmed`), not by application code — an app-level check races. Spans are
half-open `[start, end)`: departure day and arrival day may coincide. Dates are `date` columns and
YYYY-MM-DD strings end to end; never convert them through local time.

Two hard-won driver facts: under truly simultaneous confirmations Postgres may report a *deadlock*
rather than an exclusion violation (`setBookingStatus` retries once, then maps both to
`BookingConflictError` → 409), and Drizzle wraps pg errors in `DrizzleQueryError` with the real
error at `.cause` — read codes via the cause chain, never the top-level error.

## Contact & mail

`/api/contact` **is** live: `ContactForm` on `/contact` posts to it, and `mailer.ts` sends the
notification (recipients hardcoded there, HTML-escaped via `escapeHtml`).

The dashboard is protected by a single shared password compared against a plaintext cookie in
`middleware.ts` (`DASHBOARD_PASSWORD`, with a hardcoded fallback). It's deliberately minimal; treat
it as low-assurance and don't put anything more sensitive behind it.

Env vars: `DASHBOARD_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`,
`NEXT_PUBLIC_SITE_URL`.

## Notes

- Remote images are allowlisted in `next.config.mjs` (Wasabi S3 for the logo, `i.ytimg.com` for
  YouTube thumbnails). A new remote host must be added there or `next/image` will throw.
- Google Analytics is wired in `src/app/layout.tsx` via `@next/third-parties`.
- Deployed on Vercel.
