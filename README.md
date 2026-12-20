# Shop With Luke

Portfolio and media kit for Luciano ([@hbk_lux](https://www.tiktok.com/@hbk_lux)), built to win TikTok Shop collaborations, gifted samples, paid UGC and brand partnerships.

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Motion. No paid services, no database, deploys to Vercel as is.

> **Branch `redesign`:** the cinematic redesign. Media slots show designed fallback art until real, approved files are added. Not deployed. Search engines are blocked until launch is approved. See [HANDOFF.md](HANDOFF.md) for the iPhone video diagnosis and how to merge the deployed media config.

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
| `npm run media` | Turn videos in `media/originals/` into web-ready MP4s, silent previews and posters (needs [ffmpeg](https://ffmpeg.org)) |
| `npm run media:check` | Check every referenced media file for iPhone problems (codec, 10-bit, HEVC tag, fast start, Git LFS pointers, letter case). Add `-- --url https://your-deployment` to test HTTP range support on the live files |

Requires Node 20.11 or newer.

---

## What's on the page

1. **Hero:** full-screen showreel on phones (swipe sideways between clips, category chips, a control rail with sound, a play/pause progress ring and full screen). On desktop: a 3D stack of clips, with the background lit live by the footage. Headline words rise in on first paint. No loading screen.
2. **Statement:** who Luke is, in his own voice.
3. **The receipts:** documented numbers count up and "unlock" like achievements. Each card flips to show its analytics screenshot, which opens full size.
4. **Now showing:** the six featured videos in varied editorial layouts. Only the video most in view plays a silent preview. Tapping one opens the film viewer.
5. **Film viewer:** full screen, with sound, swipe or arrow keys between films, "How I made it" details, seek, mute, volume (desktop), full screen, and a built-in-player fallback.
6. **Case study:** the Sour Slaps comment → reply → demo → entertainment loop, drawn as you scroll.
7. **Pick your format:** services. Tap one to see the clip that proves it, then "Ask about this" preselects the form. On desktop the proof clip follows the cursor.
8. **Four sides of Luke:** Creator / Musician / Gamer / Product demonstrator tabs (swipeable), each with a line, a reason and a clip, plus a spec sheet.
9. **Contact:** chip-based inquiry form with an honest fallback until a backend is connected.
10. **Footer:** the wordmark stretches to full width as you arrive.

---

## Editing content

**Everything a visitor reads comes from one file: [`src/content/site.config.ts`](src/content/site.config.ts).** Types and field notes are in [`src/content/types.ts`](src/content/types.ts).

### Publishing guards

- A video, poster or portrait appears only when its entry has `approved: true`. Analytics screenshots also need `redacted: true`.
- Until then the site shows designed fallback art (the project's colour and title), never a broken or black box.
- `audioCleared: false` keeps a video muted (Neuro Mints). Also publish an audio-stripped file (`npm run media -- file.mov --strip-audio`).
- `hidden: true` removes a project without deleting it. Based Bodyworks, Neuro Mints, Sour Slaps (case study only) and TONOR are hidden until they have video.

### Adding a video

1. Put the original export in `media/originals/` (git-ignored, never served).
2. Run `npm run media -- media/originals/file.mov --id <project-id>`. It writes `public/media/videos/<id>.mp4` (H.264 High, 8-bit 4:2:0, AAC, fast start, max 720×1280), `public/media/videos/previews/<id>.mp4` (5 s silent loop for the hero and gallery) and `public/media/thumbnails/<id>.jpg`, then prints the `video: { ... }` line to paste.
3. Run `npm run media:check`. Fix anything red.
4. Watch it on the site, then keep `approved: true`.

### Media folders

```
media/originals/        private: full-quality exports (git-ignored)
media/analytics-raw/    private: unredacted screenshots (git-ignored)
public/media/videos/    web MP4s
public/media/videos/previews/  silent 5 s loops
public/media/thumbnails/       posters
public/media/analytics/        redacted screenshots only
public/media/about/            portrait
```

Use lowercase, hyphenated file names. Vercel is case-sensitive.

---

## Video reliability (iPhone)

Every player is built on [`useVideo`](src/components/video/use-video.ts) and [`VideoSurface`](src/components/video/video-surface.tsx):

- **Poster first.** Designed art, then the poster (a plain `<img>`, no image optimiser in the path), then the `<video>`, which only becomes visible once real frames are playing. If anything fails, the poster stays.
- `playsinline` and `webkit-playsinline` are set, autoplay is muted, `defaultMuted` is set, and the iOS Low Power Mode play glyph is hidden in favour of the site's own tap-to-play button.
- **Every `play()` promise is handled.** If sound is refused, playback retries muted. If autoplay is refused, the UI shows "blocked" with a play button. Errors are classified (network, decode, unsupported) with a readable message.
- **Watchdogs.** A start timeout (12 s) and a frozen-frame check (clock not moving for 7.5 s) turn silent hangs into a visible state with **Try again**, **Use the built-in player** (native controls) and **Open the video file**.
- **One audible video at a time.** The film viewer uses one persistent `<video>` inside a `<dialog>`, so play happens inside the tap (iPhone requires this for sound), and the hero and previews pause while it's open.
- **On-device diagnostics.** Open any page with **`?debug=media`** (on the iPhone itself). An overlay lists every video's ready/network state and error code, the device's codec support, a **Test file** HTTP range check and a **Try play** test, plus **Copy report**.

---

## Architecture

```
src/
  app/                      layout, page, globals.css, /api/inquiry, OG image, robots, sitemap
  content/                  site.config.ts (all content), types.ts
  components/
    hero/hero-stage.tsx     reel: A/B video slots, swipe, chips, rail, deck, parallax
    theater/theater.tsx     film viewer + provider (open(id, originRect))
    video/                  useVideo, VideoSurface, FootageLight, MediaDebug, registry
    receipts/               achievement cards with flip-to-screenshot
    work/now-showing.tsx    editorial gallery, preview coordination, filters
    case-study/             scroll-drawn loop
    services/               formats with proof clips
    about/four-sides.tsx    personality modes + spec sheet
    contact/contact.tsx     chip form, honest fallback
    nav/, footer/, statement.tsx, counter.tsx, motion/ (Magnetic, RevealTitle, Letterbox)
    evidence/               full-size screenshot viewer
    media/                  playback coordination, environment hooks
  lib/                      inquiry contract + validation + transport, media guards, formatting
scripts/                    optimize-media.mjs (ffmpeg), check-media.mjs (diagnostics)
```

### Design system

Deep black (`#070708`), warm ivory type (`#f4ede1`), and electric orange-red (`#ff4a1c`) used only for what's live or tappable: the record dot, progress rings, primary actions and active states. Every other colour comes from the footage. `FootageLight` paints the playing video into an 18×32 canvas that CSS stretches into soft, moving light.

- **Archivo** (variable width): condensed for headlines, extra-wide for the receipt numbers, and the footer wordmark animates across the width axis.
- **Newsreader** (variable optical size): italic voice lines and reading text.
- Glass only on controls that float over footage. Motion answers touch and scroll. The only autoplaying motion is footage and one-time reveals. Reduced motion turns off autoplay, counters, parallax and reveals.

---

## Contact form integration

Unchanged from `main`. `POST /api/inquiry` validates input and hands it to a transport. With no backend configured it answers `503 not_configured`, and the form offers **Send by email** (once an email is configured), **Copy inquiry** and **DM on TikTok**. It never fakes success.

Connect a backend with `INQUIRY_WEBHOOK_URL` (+ optional `INQUIRY_WEBHOOK_SECRET`), or implement `InquiryTransport` in [`src/lib/inquiry/transport.ts`](src/lib/inquiry/transport.ts). The payload contract is in [`src/lib/inquiry/types.ts`](src/lib/inquiry/types.ts). Responses: `200 {ok:true}`, `400 invalid` + `fieldErrors`, `413`, `502 upstream_error`, `503 not_configured`; the form also understands `429 rate_limited`.

## Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL, sitemap, social image |
| `NEXT_PUBLIC_ALLOW_INDEXING` | public | `true` lets search engines in. Keep `false` until launch approval |
| `INQUIRY_WEBHOOK_URL` | server | Where inquiries are sent |
| `INQUIRY_WEBHOOK_SECRET` | server | Optional bearer token |

## Licences

Code: all rights reserved by the site owner. Fonts: Archivo and Newsreader under the SIL Open Font License (`src/fonts/`, `src/app/_og/`).
