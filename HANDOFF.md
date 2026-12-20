# Handoff: frontend → infrastructure

**From:** Claude (frontend build) · **To:** Astra / ChatGPT (infrastructure, database, deployment, security) · **For:** Luciano, Shop With Luke

The frontend is finished and pushed to `main`. It builds cleanly, lints clean and type-checks. Nothing has been deployed, and no external service has been configured.

---

## 1. What was built

One-page creator portfolio and media kit, in the brief's order:

1. **Hero:** the headline "I turn products into content worth watching." is split around a 9:16 showreel ("I turn products | reel | into content worth watching."). The reel autoplays muted, dissolves between clips, has optional sound and clip-jump controls, and pauses off-screen. Includes name, @hbk_lux, intro, and the *Watch my work* and *Work with me* buttons.
2. **Results on the record:** animated counters for every documented figure in the brief. The current account size (20,000+ followers) is separated from past results. Every figure carries a provenance note, and each historical one links to its analytics screenshot. There's also an expandable screenshot gallery with a viewer.
3. **Selected work:** a filterable 9:16 gallery with custom controls (play/pause, scrub, time, sound, fullscreen). It has hover previews on desktop, plays with sound when the visitor presses play, and only one video plays at a time (starting one pauses the other). The visitor's mute choice carries over between videos. GameSir, the smartphone tutorial and the pet feeder are featured large. The candy videos sit last.
4. **Case study:** Sour Slaps. Shows $1,357.97 GMV and 199 items sold as product-level totals, explicitly not attributed to one video, plus the four-step comment → reply → demo → entertainment loop.
5. **Services:** the brief's ten services in three groups, no pricing, *Request a quote*. Clicking a service preselects the matching collaboration type in the form.
6. **About:** first-person copy with no personal or private details, a fact list and a portrait slot.
7. **Contact:** the full inquiry form, direct TikTok and email links, and an honest failure state.

Signature design idea: **the only colour on the page comes from the videos.** The playing video is sampled into a CSS variable (`--ambient`) that lights its surroundings. Everything else is near-black, warm white, hairlines and square corners.

## 2. Constraints honoured

- New repo `shopwithluke`. No other repo or project touched (Plinks untouched).
- **No Supabase, no Vercel deployment, no domain, no external services configured.**
- No paid dependencies. Runtime deps are `next`, `react`, `react-dom` and `motion` only. Fonts are self-hosted (OFL).
- **No invented numbers, testimonials, brand endorsements, conversion rates or averages.** Only the brief's figures, each with its context.
- The contact form **never fakes success**.
- No private analytics or unlicensed media published. Every media slot is a labelled placeholder until Luciano adds and approves a file. Raw files live in git-ignored `media/`.
- Neuro Mints audio is withheld (`audioCleared: false`) until rights are confirmed.
- Search engines are blocked (`noindex` + `robots.txt` disallow) until `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## 3. Your integration points

### Contact form → backend (main task)

`POST /api/inquiry` (`src/app/api/inquiry/route.ts`) validates input and hands it to a transport. **Right now there is no transport, so it returns `503 { code: "not_configured" }`** and the UI offers email/copy/TikTok fallbacks.

Two ways to connect it (full contract in README, "Contact form integration"):

- **Webhook, no code:** set `INQUIRY_WEBHOOK_URL` (+ optional `INQUIRY_WEBHOOK_SECRET`, sent as `Authorization: Bearer …`). Payload: `{ type: "collaboration_inquiry", version: 1, receivedAt, referer, inquiry: {...} }`. Any 2xx = delivered.
- **Custom transport:** implement `InquiryTransport` (`src/lib/inquiry/types.ts`) and return it from `getInquiryTransport()` (`src/lib/inquiry/transport.ts`). Return `{ ok: true }` only after a durable write or delivery.

A suggested Supabase table is in the README. If you use it, insert server-side with the service role only, enable RLS and allow no public inserts.

Please also add:
- **Rate limiting** on `/api/inquiry`. The route doesn't do it (serverless memory isn't reliable). If you return 429 with `{ ok: false, code: "rate_limited" }`, the form already explains it.
- **A notification to Luciano** for each inquiry (email or similar).
- **A short privacy note** near the form once you know where data is stored (copy goes in `src/components/sections/inquiry-form.tsx` or the config).

### Environment variables

`.env.example` documents all four: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ALLOW_INDEXING` (keep `false` until Luciano approves), `INQUIRY_WEBHOOK_URL`, `INQUIRY_WEBHOOK_SECRET`.

### Deployment notes

- Standard Next.js on Vercel (framework preset Next.js, `npm run build`). Node ≥ 20.11.
- `next.config.ts` has `cacheComponents` and `partialPrefetching` on (create-next-app 16.5 defaults). The home page, OG image, robots and sitemap are fully static. Only `/api/inquiry` is dynamic.
- Images use `next/image` (AVIF/WebP), within Vercel's free image optimisation limits.
- Videos are plain files in `public/media/videos`. If the total gets large, move them to object storage or a CDN. Remote video files need CORS headers for the ambient-light sampling to work (otherwise it falls back to each project's static colour, so nothing breaks), and remote posters need `images.remotePatterns`.
- **Deploy a preview for Luciano's approval first. Don't make it public until he approves** (his instruction).
- Suggested security headers: CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. The page has one inline script (first-visit intro) and one JSON-LD block, so a strict CSP needs a nonce or hash for those.

## 4. Content still needed from Luciano

All edits go in `src/content/site.config.ts` (see the README for the media workflow and `npm run media`):

- [ ] Project videos, run through `npm run media`, then `approved: true`
- [ ] Four redacted analytics screenshots, then `redacted: true` and `approved: true`
- [ ] Business email (`contact.email`). Until then the site shows an email placeholder and hides "Send by email".
- [ ] TikTok Shop reporting-period dates (optional)
- [ ] Portrait (optional)
- [ ] Review the drafted project descriptions and About copy. They're written from the brief and make no claims beyond it, but he should confirm they match how he actually made each video.
- [ ] Neuro Mints music rights (until then, publish an audio-stripped file with `--strip-audio`)
- [ ] TONOR TC310 footage (then set `hidden: false`)

## 5. What was verified

- `npm run build`, `npm run lint` and `npm run typecheck` pass.
- Tested in headless Chrome at **1440×900** and **390×844** (iPhone size, touch emulation), both with the placeholders and with temporary test clips that were then removed:
  - Showreel: autoplays, dissolves between clips, preloads the next clip, clip-jump buttons work (also mid-preload), sound toggle works, pauses off-screen, ambient light follows each clip's colour.
  - Gallery: hover preview (muted loop), press play → sound on, starting a second video pauses the first, the mute choice carries over, the Neuro Mints sound button is disabled and the video stays muted, filters animate and reflow.
  - Screenshot viewer: opens from any figure, arrow keys move between screenshots, Escape closes it and focus returns to the button.
  - Form: field errors with focus on the first one, the "Paid UGC" preselect from Services, and the `not_configured` fallback (mailto prefilled correctly).
  - Reduced motion: no intro, no count-up, the showreel waits for a tap. No horizontal overflow on mobile.
- **Not tested on a physical iPhone in Safari** (no device available). The code follows iOS rules (`playsInline`, muted autoplay, `webkitEnterFullscreen`, `svh` units, the Low Power Mode glyph is hidden). Please check on a real iPhone with the preview deployment, especially the hero showreel and fullscreen.

## 6. Where things live

| Need to… | File |
| --- | --- |
| Change any text, number or media | `src/content/site.config.ts` |
| Connect the form backend | `src/lib/inquiry/transport.ts` |
| Change validation rules | `src/lib/inquiry/validate.ts` (shared by the browser and the server) |
| Adjust colours, type, hero grid | `src/app/globals.css` |
| SEO metadata / indexing | `src/app/layout.tsx`, `src/app/robots.ts`, `src/lib/site-url.ts` |
| Video player behaviour | `src/components/media/vertical-player.tsx` |
| Showreel behaviour | `src/components/media/showreel.tsx` |
