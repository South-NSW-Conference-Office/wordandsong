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
```

There is no test suite. Verify changes by running the dev server and looking at the page.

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
  `articles.ts`). This is the CMS. Adding a video or event means appending to an array here, not
  touching a page.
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

Home has a mobile/desktop split hero: `HeroCarousel` under `md:hidden`, static `PageHero` under
`hidden md:block`.

YouTube embeds go through `VideoFacade` (thumbnail + our own play button, iframe loaded on click).
It exists because YouTube's embed chrome breaks below ~200px wide and because the home page should
not load three players on arrival. Don't drop a raw `<iframe>` into a page.

## Applying for the Sabbatical

The live application is an **embedded Google Form**, inside `components/blocks/ApplySection.tsx`.
That block also carries the Koivikko rooms video and the invitation copy, and it keeps `id="apply"`
so the `#apply` anchors resolve on whichever page renders it. Do not re-inline it into a page.

It is rendered on **`/sabbatical` only**. That page is the single destination for the whole funnel —
it holds `#details`, `#handbook` and `#apply`, and the home hero's Apply / View Details / View
Handbook links all point into it. The home page deliberately does **not** carry its own copy of the
form, so the application exists in exactly one place and cannot drift out of sync.

### The in-repo registration pipeline is dormant

`ApplicationForm.tsx` → `POST /api/register` → `lib/store.ts` → `/dashboard` is a complete,
still-compiling path that **nothing currently imports**. `ApplicationForm` has no callers; the
Google Form replaced it. Treat the dashboard as showing nothing in production, and don't "fix" the
form by wiring it back up unless that's the actual ask.

If it is ever revived, the constraints that made it fragile still apply: `store.ts` writes to
`data/registrations.json` locally (gitignored — it's PII) and `/tmp/registrations.json` on Vercel,
and **`/tmp` is ephemeral and per-instance**, so the JSON file was never a durable record — the
email from `mailer.ts` was. It would need a real database.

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
