# Word & Song Sabbatical

The booking site for the Word & Song Sabbatical, a 10-day retreat at Koivikko in Finland. Live at
<https://sabbatical.wordandsong.org>.

It is a Next.js App Router site (TypeScript, Tailwind). The home page carries the whole booking
funnel and sends applications to a Google Form. `/sabbatical` holds the ministry's videos.

```bash
npm ci
npm run dev        # http://localhost:3000
```

Every push to `main` is a production release. Read [CLAUDE.md](CLAUDE.md) before changing anything:
it covers the layout, the content rules, the design system and how deployment works.
