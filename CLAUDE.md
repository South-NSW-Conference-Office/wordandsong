# CLAUDE.md

## What this is

The Word & Song ministry website — a Next.js 14 App Router site (TypeScript, Tailwind), rebuilt as
a **single-page booking site** for the Finland Sabbatical retreat. Home (`/`) carries the whole
funnel; applications go out to a Google Form. There is also a password-protected admin page that
lists newsletter subscribers (see Contact & mail).

`docs/user-flow-map.md` predates the single-page rebuild and describes the older multi-page
structure. Treat it as history, not as the source of truth.

## Commands

```bash
npm run dev      # defaults to :3000; ../.claude/launch.json runs it on :3006
npm run build    # production build (also the typecheck — there is no separate tsc script)
npm run lint     # next lint
npx tsc --noEmit # typecheck WITHOUT building — use this while a dev server is running
```

**Never run `npm run build` while the dev server is running** — it writes the same `.next`
directory and corrupts it. Use `npx tsc --noEmit` for a typecheck instead.

There is no test suite. Verify changes by running the dev server and looking at the page.

## Layout

- `src/app/(site)/` — the public site. Every page here gets the `Header`/`Footer` from
  `(site)/layout.tsx`.
- `src/app/dashboard/` and `src/app/api/dashboard/` — the admin area, outside the `(site)` group so
  it gets no site chrome. Gated by `src/middleware.ts`.
- `src/components/blocks/` — the page-composition vocabulary (`PageHero`, `Section` bands,
  `CardGrid`, `VideoGrid`, `ScriptureQuote`, …). Pages are assembled almost entirely
  from these; prefer composing existing blocks over writing bespoke markup in a page file.
- `src/components/ui/` — smaller primitives (`Section`, `SectionDivider`, `GhostButton`,
  `FormField`).
- `src/content/` — all site copy and data as typed TS modules (`site.ts`, `videos.ts`, `events.ts`,
  `articles.ts`). This is the CMS. Adding a video or event means appending to an array here, not
  touching a page. Note `events.ts` and `articles.ts` fed the `/events` and `/resources` routes,
  which the single-page rebuild deleted — they are currently orphaned.
- `src/lib/` — `newsletter.ts` (subscribers), `mailer.ts` (nodemailer), `auth.ts`.

Import via the `@/*` alias, which maps to `src/*`.

## Content rules (these have bitten us before)

**Only ship the ministry's own content.** Third-party videos (BibleProject, Reawaken Hymns, etc.)
were once used as visual filler and had to be removed, because the Watch hub presented whatever was
in `videos.ts` as Word & Song's own work. The rule stands for `/sabbatical`, which renders
`videos.ts` now, and for anything else that does. The same applies to social links: `site.social.youtube` and
`site.social.facebook` are `null` until the real ministry URLs are known, and every YouTube/Facebook
button is hidden while they are — the guessed `@wordandsong` handles belong to other people. Do not
"fill in" a plausible-looking URL or video ID.

Sections driven by content that may be empty (the Worship/Teaching/Sermons tabs on `/sabbatical`) are
written to hide themselves rather than render an empty shell. Keep that pattern.

`articles.ts` is still marked PLACEHOLDER CONTENT and is the one deliberate exception, pending the
ministry's real written teaching.

## Design system

Tailwind theme extends four colours — `forest` (#2D3B2D), `cream` (#F5F0E8), `charcoal` (#1A1A1A),
`gold` (#C8974A) — and three font variables: `font-script` (Great Vibes), `font-serif` (Cormorant
Garamond, the body/display face), `font-sans` (Montserrat, used almost exclusively for small
uppercase letter-spaced labels). Stick to these; there are no other colours in the palette.

Body copy is serif; eyebrows/labels/buttons are `font-sans text-[11px] tracking-[0.2em] uppercase`.
Sections come from `<Section>`, which owns the vertical rhythm and max-widths — `band` renders the
forest-green inverted variant.

Home's hero is a single static `PageHero` with `BatchChooser` inside it. (It once had a
mobile/desktop split with `HeroCarousel` under `md:hidden`; that went in the single-page rebuild and
`HeroCarousel.tsx` now has no callers.)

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

The site once had its own pipeline (`ApplicationForm.tsx` → `POST /api/register` → `lib/store.ts`
→ `/dashboard`). It was replaced by the Google Form after applications were lost to a failed disk
write, and later deleted because the unused route could still be reached and mailed staff unescaped
input. It is in git history before that deletion if anyone needs it. Bringing it back needs a real
database first. A JSON file in the container was never a durable record.

## Contact & mail

`/api/contact` **is** live: `ContactForm` at the foot of `/` posts to it, and `mailer.ts` sends the
notification (recipients hardcoded there, HTML-escaped via `escapeHtml`).

`/api/newsletter` is live too: the footer signup posts to it, it appends to `data/subscribers.json`
and emails the same recipients. `/dashboard` lists those subscribers with a CSV export, and that is
all it does.

The dashboard is protected by a single shared password compared against a plaintext cookie in
`middleware.ts`. `DASHBOARD_PASSWORD` has **no production fallback**. If it is unset, every request
is refused and login answers 503. `npm run dev` falls back to `dev-only-not-a-secret`. It's
deliberately minimal, so treat it as low-assurance and don't put anything more sensitive behind it.

Env vars: `DASHBOARD_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`,
`NEXT_PUBLIC_SITE_URL`.

## Notes

- Remote images are allowlisted in `next.config.mjs` (Wasabi S3 for the logo, `i.ytimg.com` for
  YouTube thumbnails). A new remote host must be added there or `next/image` will throw.
- Google Analytics is wired in `src/app/layout.tsx` via `@next/third-parties`.
- `/about`, `/contact` and `/worship` were deleted with the single-page rebuild. `next.config.mjs`
  redirects them permanently to `/#sabbatical`, `/#contact` and `/sabbatical#worship`.

## Deployment

**Not Vercel** (that's stale — `lib/newsletter.ts` still carries a `process.env.VERCEL` branch from it).

`.github/workflows/deploy.yml` builds a linux/amd64 image on a GitHub runner, pushes it to GHCR,
then deploys to **snswserver** over SSH. The server only pulls the prebuilt image; it does zero
building. TLS and routing come from the shared nginx-proxy + acme-companion stack via
`VIRTUAL_HOST` / `LETSENCRYPT_HOST` in `deploy/docker-compose.snswserver.yml`. Live at
**sabbatical.wordandsong.org**.

It runs on **every push to `main`** — there is no preview step, so a push to main *is* a production
release.

Note there may be a second working copy of this same repo on disk (`../wordandsong`) sharing the
same `origin`. If a push is rejected as "fetch first" while `git status` claims everything is up to
date, check which folder you are in — a stale copy caches an old `origin/main` and reports clean
while the real remote has moved on.
