# Shop With Luke

Portfolio and media kit for Luciano ([@hbk_lux](https://www.tiktok.com/@hbk_lux)), built to win TikTok Shop collaborations, gifted samples, paid UGC and brand partnerships.

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Motion. No paid services, no database, deploys to Vercel as is.

> **Status:** frontend complete. All media slots show labelled placeholders until real, approved files are added. Not deployed. Search engines are blocked until launch is approved.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Production build (run before every push) |
| `npm run start` | Serve the production build locally |
| `npm run check` | ESLint + TypeScript |
| `npm run media` | Turn videos in `media/originals/` into web-ready files (needs [ffmpeg](https://ffmpeg.org)) |

Requires Node 20.11 or newer.

---

## Editing content

**Everything a visitor reads comes from one file: [`src/content/site.config.ts`](src/content/site.config.ts).** Edit it, save and the site updates. Components never need changing for content.

It holds:

- creator details, follower count, contact email
- the hero intro and which clips play in the showreel
- historical metrics and the analytics screenshots that back them
- projects (title, category, roles, creative approach, video files)
- the Sour Slaps case study, services, About copy, form options

Types and field docs live in [`src/content/types.ts`](src/content/types.ts).

### Publishing guards

Nothing private reaches the page by accident:

- A video, poster or portrait renders only when its entry has `approved: true`.
- An analytics screenshot renders only with `redacted: true` **and** `approved: true`.
- Anything else shows a clearly labelled placeholder that says what's missing.
- `audioCleared: false` keeps a video muted, with a note that audio is withheld. Neuro Mints uses this until its music rights are confirmed. Also publish an audio-stripped file (`npm run media -- file.mov --strip-audio`), because a muted player can still be downloaded.
- `hidden: true` removes a project without deleting it. TONOR TC310 is hidden until footage exists.

### Adding a video

1. Put the original export in `media/originals/` (git-ignored, never served).
2. Run `npm run media`. For each file it writes:
   - `public/media/videos/<id>.mp4`: H.264/AAC, max 720×1280, fast start
   - `public/media/videos/previews/<id>.mp4`: silent 5-second loop for the showreel
   - `public/media/thumbnails/<id>.jpg`: poster frame

   It then prints the `video: { ... }` line to paste into the config.
3. Paste it into the matching project, check it on the site, then keep `approved: true`.

Use `--id <project-id>` to name outputs after a project (e.g. `--id gamesir-g7-pro-vs-supernova`).

### Adding an analytics screenshot

1. Keep the original in `media/analytics-raw/` (git-ignored).
2. Redact it: usernames you don't want shown, emails, order IDs, payout and bank details, other people's names and photos.
3. Save the redacted copy to `public/media/analytics/<id>.webp` (or .png/.jpg).
4. In `analytics`, set `src`, `width`, `height`, `redacted: true`, `approved: true`.

### Media folders

```
media/                       private, git-ignored contents
  originals/                 full-quality video exports
  analytics-raw/             unredacted screenshots
public/media/                served by the site
  videos/                    web MP4s
  videos/previews/           silent showreel loops
  thumbnails/                poster frames
  analytics/                 redacted screenshots only
  about/                     portrait
```

---

## Architecture

```
src/
  app/
    layout.tsx               fonts, metadata, first-visit intro, film grain
    page.tsx                 composes the sections and resolves media from config
    globals.css              design tokens, hero grid, loader, scrubber styles
    api/inquiry/route.ts     POST endpoint for the contact form
    opengraph-image.tsx      social share image (generated at build)
    robots.ts, sitemap.ts    indexing (blocked until NEXT_PUBLIC_ALLOW_INDEXING=true)
  content/
    site.config.ts           ALL content
    types.ts                 content types
  components/
    sections/                hero, results, work, case-study, services, about, contact, footer
    media/
      vertical-player.tsx    9:16 player: custom controls, hover preview, fullscreen, captions
      showreel.tsx           hero reel: dissolves between clips, optional sound
      playback.tsx           only one video plays at a time; remembers sound choice
      use-ambient-light.ts   samples the playing video's colour for the glow around it
      environment.ts         reduced motion, Data Saver, fullscreen support
      placeholder-frame.tsx  labelled placeholder
    evidence/                analytics screenshot viewer (native <dialog>) and gallery
    counter.tsx              count-up figures (server-rendered final value, no layout shift)
  lib/
    inquiry/                 form contract: types, validation, transport, email fallback
    media.ts                 publishing guards
    format.ts, site-url.ts
  fonts/                     self-hosted Archivo + Newsreader (OFL)
scripts/optimize-media.mjs   ffmpeg pipeline
```

### Design system

The page is a dark set and **the only colour comes from the videos**. Each player, and the hero, samples the playing footage a couple of times a second and lights its surroundings with that colour, the way a screen lights a dark room. When nothing plays, each project's `tone` colour is used.

| Token | Hex | Use |
| --- | --- | --- |
| Duvetyne | `#0c0b0a` | page |
| Flag | `#161412` | empty frames, inputs |
| Grip | `#2b2824` | hairlines |
| Smoke | `#827b71` | tertiary text |
| Scrim | `#a39c91` | secondary text |
| Bounce | `#f1eadf` | primary text, primary buttons |

- **Archivo** (variable, width axis): condensed for headlines and figures, normal width for interface text.
- **Newsreader** (variable, optical sizes): reading voice for longer copy and notes.
- Square corners, hairline rules, no cards or shadows. The hero splits its sentence around the showreel: "I turn products | reel | into content worth watching."

### Performance and compatibility

- Gallery videos use `preload="none"` with lazy posters, so nothing downloads until someone plays or hovers.
- The showreel uses the short silent previews and preloads the next clip only 4 s before it's needed. It pauses off-screen, and it waits for a tap when Data Saver or reduced motion is on, or when the browser blocks autoplay (e.g. iPhone Low Power Mode).
- iPhone: `playsInline`, muted autoplay, native fullscreen through `webkitEnterFullscreen`, and the Low Power Mode play glyph hidden in favour of the site's own button.
- No white flash: the background is dark before CSS loads. Fonts are self-hosted with metric-matched fallbacks.
- Reduced motion: no intro, no count-up, no layout animation, showreel waits for a tap.
- Accessibility: skip link, labelled controls, visible focus, keyboard-operable everything, a native `<dialog>` with focus return, form errors tied to fields.

---

## Contact form integration

The form **never shows a fake success**. Today no backend is configured, so `POST /api/inquiry` answers `503 not_configured`. The form then tells the visitor nothing was sent and offers **Send by email** (prefilled, once an email is in the config), **Copy inquiry** and **Message on TikTok**.

### Contract

`POST /api/inquiry` with JSON:

```ts
{
  brandName: string;          // required, ≤120
  contactName: string;        // required, ≤120
  email: string;              // required, valid address
  productUrl: string;         // required; "https://" added if missing
  collaborationType: "affiliate" | "paid-ugc" | "gifted" | "creative" | "other";
  budget: string;             // optional; "" or one of site.inquiry.budgets
  description: string;        // required, 20–3000 chars
  website?: string;           // honeypot, must be empty
}
```

Responses:

| Status | Body | Meaning |
| --- | --- | --- |
| 200 | `{ ok: true, id? }` | Backend accepted it |
| 400 | `{ ok: false, code: "invalid", fieldErrors }` | Validation failed |
| 413 | `{ ok: false, code: "invalid" }` | Body over 16 KB |
| 502 | `{ ok: false, code: "upstream_error" }` | Backend failed |
| 503 | `{ ok: false, code: "not_configured" }` | No backend yet |

The form also understands `code: "rate_limited"` if a rate limiter is added.

### Connecting a backend

**Option A, webhook (no code changes):** set `INQUIRY_WEBHOOK_URL` (and optionally `INQUIRY_WEBHOOK_SECRET`). Each valid inquiry is POSTed as:

```json
{
  "type": "collaboration_inquiry",
  "version": 1,
  "receivedAt": "2026-12-20T03:00:00.000Z",
  "referer": "https://…",
  "inquiry": { "brandName": "…", "contactName": "…", "email": "…", "productUrl": "…", "collaborationType": "paid-ugc", "budget": "", "description": "…" }
}
```

With `Authorization: Bearer <INQUIRY_WEBHOOK_SECRET>` when the secret is set. Any 2xx counts as delivered. That works with a Supabase Edge Function, Make/Zapier, a serverless function that sends email, and so on.

**Option B, custom transport:** implement `InquiryTransport` from [`src/lib/inquiry/types.ts`](src/lib/inquiry/types.ts) and return it from `getInquiryTransport()` in [`src/lib/inquiry/transport.ts`](src/lib/inquiry/transport.ts). Resolve `{ ok: true }` only once the inquiry is stored or delivered.

A table that fits the payload, if Supabase is chosen:

```sql
create table inquiries (
  id uuid primary key default gen_random_uuid(),
  received_at timestamptz not null default now(),
  brand_name text not null,
  contact_name text not null,
  email text not null,
  product_url text not null,
  collaboration_type text not null,
  budget text,
  description text not null,
  referer text
);
-- Enable RLS and allow inserts only from the server (service role), never from the browser.
```

---

## Environment variables

See [`.env.example`](.env.example). None are needed to run locally.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL, sitemap, social image URLs |
| `NEXT_PUBLIC_ALLOW_INDEXING` | public | `true` lets search engines in. Keep `false` until launch approval |
| `INQUIRY_WEBHOOK_URL` | server | Where inquiries are sent |
| `INQUIRY_WEBHOOK_SECRET` | server | Optional bearer token for the webhook |

---

## Remaining integration work

Handled by the infrastructure developer (see [HANDOFF.md](HANDOFF.md)):

- [ ] Inquiry backend (webhook or transport) and a notification to Luciano
- [ ] Rate limiting on `/api/inquiry` (e.g. Vercel Firewall rule or Upstash), spam protection beyond the honeypot if needed
- [ ] Vercel project, environment variables, domain, security headers/CSP
- [ ] A short privacy note near the form once it's known where inquiries are stored
- [ ] Preview deployment for Luciano's approval **before** any public launch

Content Luciano needs to supply:

- [ ] Videos for each project, then `approved: true`
- [ ] Redacted analytics screenshots (four slots)
- [ ] Business email (`contact.email`)
- [ ] TikTok Shop reporting period dates (optional, `period`)
- [ ] Portrait for About (optional)
- [ ] Confirm or edit the drafted project descriptions and About copy
- [ ] Neuro Mints: confirm music rights or keep audio withheld
- [ ] TONOR TC310 footage (then `hidden: false`)

## Licences

Code: all rights reserved by the site owner. Fonts: Archivo and Newsreader under the SIL Open Font License (see `src/fonts/` and `src/app/_og/`).
