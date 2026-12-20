# Handoff: redesign branch → Astra

**From:** Claude (frontend) · **To:** Astra (infrastructure, media integration, security, deployment) · **For:** Luciano, Shop With Luke

Branch: **`redesign`** (from `main`). Nothing deployed, no Supabase, production untouched. Lint, typecheck and production build pass.

---

## 1. iPhone video failures: diagnosis

I couldn't see your deployment (it's behind Vercel login) or test on a real iPhone. Here's what Luke's screenshots show, and how to confirm the cause in minutes.

**Evidence from the screenshots**
- The **poster images fail too**, not just the videos. The frames are black, and Safari's broken-image "?" icon shows behind "This video didn't load".
- The hero reel had skipped from clip 1 to "Kids smartphone MP3 tutorial". The old reel skipped a clip when it errored.

When the JPG posters fail as well as the MP4s, the files most likely **aren't reaching the phone at all**. That points to hosting or paths, not codecs.

**Most likely causes, in order**
1. **The files aren't really in the deployment.** They were added to a git-ignored folder (`media/originals/`, or `public/media/**/_test/`), committed as **Git LFS pointers** (Vercel serves the 130-byte pointer unless Git LFS is enabled under Project → Settings → Git), or the path's letter case differs from the file name (macOS doesn't care, Vercel does).
2. **Vercel Deployment Protection on the preview URL.** Safari shows the page (it has the login cookie), but media requests and the old `/_next/image` poster optimiser can get 401s or login redirects. Test on a URL without protection: the production domain, protection disabled for previews, or a bypass token.
3. **Encoding.** iPhone exports are often HEVC 10-bit HDR. Converted to **H.264 High 10**, or kept as **HEVC tagged `hev1`**, they won't play in Safari.

**How to confirm (about 5 minutes)**
```bash
npm run media:check                                   # local files: codec, 10-bit, hev1, fast start, LFS, letter case
VERCEL_AUTOMATION_BYPASS_SECRET=… npm run media:check -- --url https://<deployment>   # live files: expects 206, video/mp4, matching size, no redirect
```
Then on the iPhone, open the deployment with **`?debug=media`**. For each video, tap **Test file** and **Try play**, then **Copy report** and send it over. The error code tells you which cause it is: `NETWORK`/401/404 means hosting or path, `SRC_NOT_SUPPORTED`/`DECODE` means encoding.

**Hosting requirements**
- MP4, **H.264 High (level ≤ 4.2), 8-bit yuv420p, AAC, fast start**. `npm run media` produces exactly this. HEVC only as an extra `sources` entry, tagged `hvc1`.
- Answers `Range` requests with **206**, `Accept-Ranges: bytes`, `Content-Type: video/mp4`, and **no login redirect** for media URLs.
- If videos move to external storage (Vercel Blob, Supabase Storage, R2): public read, Range support, CORS allowing `GET` + `Range` and exposing `Content-Range`, `Accept-Ranges`, `Content-Length`. Then add `crossOrigin` only if you also send CORS headers, and the footage light keeps working either way.
- Lowercase hyphenated file names. Keep each file under about 20 MB. Silent previews (made by `npm run media`) for the hero and gallery keep cellular use low.

**What changed in the player (all tested in headless Chrome, not yet on a real iPhone)**
- Poster-first rendering: designed art, then the poster (plain `<img>`, no optimiser), then the video, which only shows once frames are actually playing. No black boxes.
- `playsinline` + `webkit-playsinline`, `defaultMuted`, and the Low Power Mode play glyph is hidden behind the site's own tap-to-play.
- Every `play()` promise is handled: sound refused leads to a muted retry, autoplay refused shows tap-to-play, and errors are classified with a readable message.
- Start timeout and frozen-frame watchdogs, with **Try again**, **Use the built-in player** (native controls) and **Open the video file**.
- The film viewer uses one persistent `<video>` in a `<dialog>` and calls `play()` inside the tap (iPhone's rule for sound). Only one audible video at a time.

**Don't call it fixed until it's tested on Luke's iPhone 15 with real files** (his instruction, and mine).

## 2. Merging your media config into this branch

Content ids are unchanged, so your media drops straight in. In `src/content/site.config.ts` on `redesign`:

1. For each of the six featured projects (`gamesir-g7-pro-vs-supernova`, `kids-smartphone-mp3-tutorial`, `automatic-pet-feeder`, `long-distance-touch-bracelets`, `standing-mirror`, `bella-vita`), copy your `video: { src, poster, previewSrc?, approved }` object over the empty one.
2. For each `analytics` entry, copy `src`, `width`, `height`, `redacted`, `approved`.
3. Copy `contact.email`.
4. If you changed the contact transport, re-apply it in `src/lib/inquiry/transport.ts`. The API contract hasn't changed.

Don't copy the rest of the old config over this one. The redesign adds `hero.headlineLines`, `hero.statement`, per-project `tagline`, new categories (`tech`, `pets`, `home`, `style`), service `exampleProjectId`, and `about.modes`. Then run `npm run media:check` and `npm run build`.

## 3. Still to do on your side
- [ ] Media merge (above), then the iPhone test with `?debug=media`
- [ ] Rate limiting on `/api/inquiry` (return 429 `{ok:false, code:"rate_limited"}`), a notification to Luke per inquiry, and a short privacy note once storage is known
- [ ] Preview deployment for Luke's approval. Keep `NEXT_PUBLIC_ALLOW_INDEXING=false` until he approves
- [ ] Security headers / CSP (one JSON-LD inline script on the page)

## 4. Verified here
- `npm run lint`, `npm run typecheck`, `npm run build`: clean.
- Headless Chrome at **393×852 (iPhone 15, touch)** and **1440×900**, with stand-in clips (removed before commit). Tested:
  - **Hero:** autoplay, chip jumps, swipe, sound, progress ring, pause while the film viewer is open.
  - **Film viewer:** opens with sound (not muted), swipe up to next, arrow keys, details, Esc.
  - **Gallery:** only one preview plays, filters work.
  - **Receipts:** flip to screenshot and open full size.
  - **Forms and controls:** service → form preselect, mode tabs, form validation and the not-configured fallback, menu.
  - **Accessibility:** reduced motion, no horizontal overflow.
- `npm run media:check` was tested against deliberately broken files. It caught H.264 High 10, HEVC tagged `hev1`, a Git LFS pointer and a letter-case mismatch, and confirmed 206 range responses over HTTP.
- **Not tested:** real iOS Safari / installed web app (no device or WebKit available in my environment).
