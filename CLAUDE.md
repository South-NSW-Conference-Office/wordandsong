# CLAUDE.md

## What this is

The Word & Song ministry website — a Next.js 15 App Router site (React 19, TypeScript, Tailwind),
rebuilt as a **single-page booking site** for the Finland Sabbatical retreat. Home (`/`) carries the
whole funnel; applications go out to a Google Form. There is also a password-protected admin page
that lists newsletter subscribers (see Contact & mail).

`docs/user-flow-map.md` predates the single-page rebuild and describes the older multi-page
structure. Treat it as history, not as the source of truth.

## Commands

```bash
npm run dev      # defaults to :3000; ../.claude/launch.json runs it on :3006
npm run build    # production build (also the typecheck — there is no separate tsc script)
npm run lint     # next lint, including the project's own rules in eslint/plugin
npx tsc --noEmit # typecheck WITHOUT building — use this while a dev server is running
npm run check    # repo checks in scripts/checks/
npm run smoke    # smoke tests against BASE_URL, a running `next start` (see below)
```

**Never run `npm run build` while the dev server is running** — it writes the same `.next`
directory and corrupts it. Use `npx tsc --noEmit` for a typecheck instead.

There is no unit test suite. `.github/workflows/ci.yml` runs lint, the typecheck, `npm run check`,
the build and `npm run smoke` on every pull request. To run the smoke tests locally, start a
production server the way CI does:

```bash
npm run build && DASHBOARD_PASSWORD=smoke-test-password npx next start -p 3210
BASE_URL=http://localhost:3210 npm run smoke
```

Every finding from the December 2026 audit is listed in `docs/audit-2026-12.md` with the check that
fails if it comes back. A new check goes in `scripts/checks/`, `scripts/smoke/` or
`eslint/plugin/rules/`, and its row in that file names it. Still verify UI changes by looking at
the page.

## Layout

- `src/app/(site)/` — the public site. Every page here gets the `Header`/`Footer` from
  `(site)/layout.tsx`.
- `src/app/dashboard/` and `src/app/api/dashboard/` — the admin area, outside the `(site)` group so
  it gets no site chrome. Gated by `src/middleware.ts`.
- `src/components/blocks/` — the page-composition vocabulary (`PageHero`, `ImageWithText`,
  `VideoGrid`, `ScriptureQuote`, …). Pages are assembled almost entirely
  from these; prefer composing existing blocks over writing bespoke markup in a page file.
- `src/components/ui/` — smaller primitives (`Section`, `SectionDivider`, `FormField`).
- `src/content/` — all site copy and data as typed TS modules (`site.ts`, `videos.ts`). This is
  the CMS. Adding a video means appending to an array here, not touching a page.
- `src/lib/` — `newsletter.ts` (subscribers), `mailer.ts` (nodemailer), `auth.ts`.

Import via the `@/*` alias, which maps to `src/*`.

## Content rules (these have bitten us before)

**Only ship the ministry's own content.** Third-party videos (BibleProject, Reawaken Hymns, etc.)
were once used as visual filler and had to be removed, because the Watch hub presented whatever was
in `videos.ts` as Word & Song's own work. The rule stands for `/sabbatical`, which renders
`videos.ts` now, and for anything else that does. The same applies to social links.
`site.social.youtube` is the ministry's confirmed channel, `@SandraEntermann`. The guessed
`@wordandsong` handles belong to other people. `site.social.facebook` stays `null`, which hides
every Facebook button, until its URL is confirmed the same way. Do not "fill in" a plausible-looking
URL or video ID.

Sections driven by content that may be empty (the Worship and Teaching tabs on `/sabbatical`) are
written to hide themselves rather than render an empty shell. Keep that pattern.

## Design system

Tailwind theme extends four colours — `forest` (#2D3B2D), `cream` (#F5F0E8), `charcoal` (#1A1A1A),
`gold` (#C8974A) — and three font variables: `font-script` (Great Vibes), `font-serif` (Cormorant
Garamond, the body/display face), `font-sans` (Montserrat, used almost exclusively for small
uppercase letter-spaced labels). Stick to these; there are no other colours in the palette.

Body copy is serif; eyebrows/labels/buttons are `font-sans text-[11px] tracking-[0.2em] uppercase`.
Sections come from `<Section>`, which owns the vertical rhythm and max-widths — `band` renders the
forest-green inverted variant.

Home's hero is a single static `PageHero` with `BatchChooser` inside it.

YouTube embeds go through `VideoFacade` (thumbnail + our own play button, iframe loaded on click).
It exists because YouTube's embed chrome breaks below ~200px wide and because the home page should
not load three players on arrival. Don't drop a raw `<iframe>` into a page.

## Applying for the Sabbatical

The application is a **Google Form, opened in a new tab** — not embedded. The URL lives in
`content/site.ts` as `applyFormUrl`; the intake buttons are in `components/blocks/ApplySection.tsx`,
which also carries the Koivikko rooms video and the invitation copy. It keeps `id="apply"` so the
`#apply` anchors resolve on whichever page renders it.

`?hl=en` on that URL is **load-bearing**: the form's own locale is Filipino, so without it
applicants get English questions wrapped in Tagalog controls ("I-clear ang pinili", "Iba pa:").
Drop the parameter only once the locale is fixed in the form's own settings.

Not an iframe: Google's frame headers make Forms unreliable embedded. New tab rather than same-tab
so the visitor keeps their place in the page.

Both intake buttons point at the **same** URL — which season you want is a question inside the form.
If they ever need to arrive pre-selected, Google's "Get pre-filled link" gives a per-intake URL.

### Intakes: the form is the authority

`sabbaticalBatches` in `content/site.ts` takes its labels and dates from the Google Form's own
intake question — `Winter / January 18 – 28, 2027` and `Spring / June 7 – 17, 2027`. An applicant
reads them on the site and then picks from those same options in the form, so the two must not
drift. If the form's wording changes, change `site.ts` to match.

**The `key` fields are legacy and no longer match the labels**: `key: "fall"` is the January/Winter
intake and `key: "winter"` is the June/Spring one. Nothing renders them. They serve only as React keys
and as the handbook toggle's id, so they can be renamed as long as `sabbaticalBatches` and
`handbooks` change together. Until then, read them as "first intake" and "second intake".

### The site takes no applications itself

The site once had its own pipeline: an application form posting to an API route that stored to a
JSON file and listed applicants on the dashboard. It was replaced by the Google Form after
applications were lost to a failed disk write, and deleted in #5 because the unused route could
still be reached and mailed staff unescaped input. It is in git history before that deletion if
anyone needs it. Bringing it back needs a real
database first. A JSON file in the container was never a durable record.

## Contact & mail

`/api/contact` **is** live: `ContactForm` at the foot of `/` posts to it, and `mailer.ts` mails the
message (HTML-escaped via `escapeHtml`) to `site.email` in `content/site.ts`, which is
**Sabbatical@koivikko.org**, the Sabbatical team's inbox. The same constant is the address the page
lists under the form and in the footer, so what visitors see and where messages go cannot drift.

`/api/newsletter` is live too: the footer signup posts to it, it appends to `data/subscribers.json`
and notifies the ministry's own inboxes (`NEWSLETTER_NOTIFY_TO` in `mailer.ts`).

Smoke tests mail a local sink, `scripts/smoke/smtp-sink.mjs`, and read who was mailed from its log
(`SMOKE_SMTP_LOG`). CI starts it before the server. Locally, start it yourself and give the server
`SMTP_HOST=127.0.0.1 SMTP_PORT=<sink port>`, or the contact-email smoke test fails. `/dashboard` lists those subscribers with a CSV export, and that is
all it does.

The dashboard is protected by a single shared password. Login sets a random session cookie that
expires after 12 hours and records it in `data/sessions.json` (`src/lib/auth.ts`). `middleware.ts`
runs on the Node.js runtime so it can check every request against that file, which is how signing
out ends a session for every copy of its cookie. Changing `DASHBOARD_PASSWORD` ends every session.
Five wrong passwords lock that client out for 15 minutes.
`DASHBOARD_PASSWORD` has **no production fallback**. If it is unset, every request is refused and
login answers 503. `npm run dev` falls back to `dev-only-not-a-secret`. It's
deliberately minimal, so treat it as low-assurance and don't put anything more sensitive behind it.

The POST routes read their bodies through `readJson()` in `src/lib/request.ts`, which refuses
cross-site and non-JSON requests. The contact and newsletter routes take five requests per client
per ten minutes, the client being `X-Real-IP` as nginx-proxy sets it.

Env vars: `DASHBOARD_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`,
`NEXT_PUBLIC_SITE_URL`.

## Notes

- Remote images are allowlisted in `next.config.mjs` (the ministry's Wasabi folder for the logo,
  YouTube's video thumbnails). A new remote image must be added there or `next/image` will throw.
- `next.config.mjs` also sends the Content-Security-Policy, which names every outside host a page
  loads from. A new embed, script or media host must be added there or the browser blocks it.
- Google Analytics is wired in `src/app/layout.tsx` via `@next/third-parties`.
- `npm run check` includes `npm audit` and fails on any high or critical advisory in any
  dependency, development ones included, so a newly published advisory can turn it red with no
  change to the code. It needs the npm registry, and fails rather than passes without it.
- `package.json` overrides the postcss inside Next with the project's own: Next 15.5 pins 8.4.31,
  which has high advisories. Next 16 ships a fixed postcss, so the override goes with that upgrade,
  which must also replace `next lint`: Next 15.5 deprecates it and Next 16 removes it. ESLint is 9,
  which `next lint` runs on `.eslintrc.json` in its legacy-config mode; ESLint 10 drops that mode,
  so moving to ESLint 10 means moving to a flat config first.
- `/about`, `/contact` and `/worship` were deleted with the single-page rebuild. `next.config.mjs`
  redirects them permanently to `/#sabbatical`, `/#contact` and `/sabbatical#worship`.

## Deployment

**Not Vercel** (that's stale — `lib/newsletter.ts` still carries a `process.env.VERCEL` branch from it).
A Vercel integration is still attached to the repository; `vercel.json` turns off its git
deployments, so it builds no branch. Removing the integration itself is done in Vercel's dashboard.

`.github/workflows/deploy.yml` builds a linux/amd64 image on a GitHub runner and pushes it to GHCR
as `latest` and the short commit SHA. That is all CI does; it has no access to the server.

Deploy is pull-based. On **snswserver**, a root-owned `site-pull` timer checks GHCR every 2 minutes
and restarts the site when `latest` changes. The live compose file and env are root-owned on the
server in `/etc/site-pull/wordandsong/`; `deploy/docker-compose.snswserver.yml` is a reference copy.
To pin or roll back, put `IMAGE_TAG=<sha>` in that folder's `.env`. TLS and routing come from the
shared nginx-proxy + acme-companion stack via `VIRTUAL_HOST` / `LETSENCRYPT_HOST`. Live at
**sabbatical.wordandsong.org**.

The image builds on **every push to `main`** and goes live within minutes. There is no preview step,
so a push to main *is* a production release.

Note there may be a second working copy of this same repo on disk (`../wordandsong`) sharing the
same `origin`. If a push is rejected as "fetch first" while `git status` claims everything is up to
date, check which folder you are in — a stale copy caches an old `origin/main` and reports clean
while the real remote has moved on.
