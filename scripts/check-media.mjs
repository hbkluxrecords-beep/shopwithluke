#!/usr/bin/env node
/**
 * Media health check: finds the problems that stop videos playing on iPhone.
 *
 *   npm run media:check                      check local files referenced by the site
 *   npm run media:check -- --url https://…   also test the deployed files over HTTP
 *
 * Local checks (needs ffprobe, which ships with ffmpeg):
 *   - every /media/... path in src/content/site.config.ts exists, with matching letter case
 *   - the file isn't a Git LFS pointer (a ~130-byte text file instead of the video)
 *   - container/codec iPhone can play: H.264 (High/Main/Baseline, 8-bit 4:2:0) or HEVC tagged hvc1
 *   - "fast start" (moov atom before the media data) so playback can begin before full download
 *   - audio is AAC (or absent), size and bitrate are mobile-friendly
 *
 * HTTP checks (--url): each file answers a Range request with 206, Accept-Ranges: bytes,
 * a video Content-Type, the real file size, and no login redirect.
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  openSync,
  readFileSync,
  readSync,
  closeSync,
  readdirSync,
  statSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const configIndex = args.indexOf("--config");
const configPath =
  configIndex >= 0 ? resolve(args[configIndex + 1]) : join(root, "src/content/site.config.ts");
const urlIndex = args.indexOf("--url");
const baseUrl = urlIndex >= 0 ? args[urlIndex + 1]?.replace(/\/$/, "") : null;
const bypass = process.env.VERCEL_PROTECTION_BYPASS || process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const GREEN = "\x1b[32m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";
let problems = 0;
let warnings = 0;
const bad = (message) => {
  problems += 1;
  console.log(`  ${RED}✖${RESET} ${message}`);
};
const warn = (message) => {
  warnings += 1;
  console.log(`  ${YELLOW}!${RESET} ${message}`);
};
const ok = (message) => console.log(`  ${GREEN}✓${RESET} ${message}`);

function referencedPaths() {
  const found = new Set();
  for (const line of readFileSync(configPath, "utf8").split("\n")) {
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) continue;
    // Drop trailing comments (example paths), but keep "https://" inside strings.
    const code = line.replace(/\s\/\/.*$/, "");
    for (const match of code.matchAll(/["'](\/media\/[^"']+)["']/g)) found.add(match[1]);
  }
  return [...found];
}

/** Exact-case existence check (Vercel's file system is case-sensitive; macOS usually isn't). */
function existsExactCase(publicPath) {
  const full = join(root, "public", publicPath);
  if (!existsSync(full)) return { exists: false };
  let dir = join(root, "public");
  for (const part of publicPath.split("/").filter(Boolean)) {
    const entries = readdirSync(dir);
    if (!entries.includes(part)) {
      const near = entries.find((entry) => entry.toLowerCase() === part.toLowerCase());
      return { exists: true, caseMismatch: near ?? part };
    }
    dir = join(dir, part);
  }
  return { exists: true };
}

function isLfsPointer(file) {
  const size = statSync(file).size;
  if (size > 1024) return false;
  const handle = openSync(file, "r");
  const buffer = Buffer.alloc(Math.min(size, 200));
  readSync(handle, buffer, 0, buffer.length, 0);
  closeSync(handle);
  return buffer.toString("utf8").startsWith("version https://git-lfs");
}

/** Finds the order of the top-level 'moov' and 'mdat' boxes. */
function moovFirst(file) {
  const handle = openSync(file, "r");
  const header = Buffer.alloc(16);
  let offset = 0;
  const size = statSync(file).size;
  try {
    while (offset < size) {
      if (readSync(handle, header, 0, 16, offset) < 8) break;
      let boxSize = header.readUInt32BE(0);
      const type = header.toString("latin1", 4, 8);
      if (boxSize === 1) boxSize = Number(header.readBigUInt64BE(8));
      if (type === "moov") return true;
      if (type === "mdat") return false;
      if (boxSize < 8) break;
      offset += boxSize;
    }
  } finally {
    closeSync(handle);
  }
  return null;
}

function probe(file) {
  const result = spawnSync(
    "ffprobe",
    ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file],
    { encoding: "utf8" },
  );
  if (result.error) return { error: "ffprobe isn't installed (it comes with ffmpeg)." };
  if (result.status !== 0)
    return { error: result.stderr.trim() || "ffprobe couldn't read the file." };
  return JSON.parse(result.stdout);
}

function checkVideo(file, publicPath) {
  const info = probe(file);
  if (info.error) {
    bad(info.error);
    return;
  }
  const video = info.streams.find((stream) => stream.codec_type === "video");
  const audio = info.streams.find((stream) => stream.codec_type === "audio");
  const sizeMb = Number(info.format.size) / 1024 / 1024;
  const bitrate = Number(info.format.bit_rate) / 1e6;
  if (!video) {
    bad("no video stream");
    return;
  }
  const {
    codec_name: codec,
    profile = "",
    pix_fmt: pix,
    codec_tag_string: tag,
    width,
    height,
    level,
  } = video;

  if (codec === "h264") {
    if (/10|4:2:2|4:4:4/.test(profile) || (pix && pix !== "yuv420p" && pix !== "yuvj420p")) {
      bad(
        `H.264 ${profile} ${pix}: iPhone and most browsers can't play 10-bit or 4:2:2. Re-encode with npm run media.`,
      );
    } else ok(`H.264 ${profile}, level ${(level / 10).toFixed(1)}, ${pix}`);
  } else if (codec === "hevc") {
    if (tag !== "hvc1")
      bad(
        `HEVC tagged '${tag}': Safari only plays HEVC tagged 'hvc1'. Re-encode (npm run media) or remux with -tag:v hvc1.`,
      );
    else
      warn(
        "HEVC (hvc1) plays on Apple devices but not in many other browsers. Prefer H.264 for src, or list HEVC in sources.",
      );
  } else {
    bad(
      `video codec '${codec}' isn't playable in Safari MP4. Re-encode to H.264 with npm run media.`,
    );
  }

  if (audio && !["aac", "mp3"].includes(audio.codec_name))
    bad(`audio codec '${audio.codec_name}': use AAC.`);
  const fast = moovFirst(file);
  if (fast === false)
    bad(
      "not fast-start (moov after mdat): playback waits for the whole file. Re-encode or run ffmpeg -movflags +faststart.",
    );
  else if (fast) ok("fast start");
  if (Math.max(width, height) > 1920)
    warn(`${width}x${height} is larger than needed for phones (720x1280 or 1080x1920 is plenty).`);
  if (sizeMb > 40) warn(`${sizeMb.toFixed(1)} MB is heavy on mobile data; aim for under ~20 MB.`);
  if (bitrate > 8) warn(`${bitrate.toFixed(1)} Mbps is high for phones; 2 to 5 Mbps is typical.`);
  console.log(
    `  ${DIM}${width}x${height}, ${Number(info.format.duration).toFixed(1)}s, ${sizeMb.toFixed(1)} MB, ${bitrate.toFixed(1)} Mbps${RESET}`,
  );
  return { sizeBytes: Number(info.format.size), publicPath };
}

async function checkHttp(publicPath, localSize) {
  const url = `${baseUrl}${publicPath}`;
  const headers = { Range: "bytes=0-1" };
  if (bypass) headers["x-vercel-protection-bypass"] = bypass;
  try {
    const response = await fetch(url, { headers, redirect: "manual" });
    const type = response.headers.get("content-type") ?? "";
    const range = response.headers.get("content-range") ?? "";
    const total = Number(range.split("/")[1]);
    if (response.status >= 300 && response.status < 400) {
      bad(
        `HTTP ${response.status} redirect to ${response.headers.get("location")}: probably deployment protection. iPhone's player won't follow a login.`,
      );
      return;
    }
    if (response.status === 401 || response.status === 403) {
      bad(
        `HTTP ${response.status}: the file is behind a login (e.g. Vercel Deployment Protection). Phones can't load it.`,
      );
      return;
    }
    if (response.status === 404) {
      bad(
        "HTTP 404: the file isn't in the deployment (gitignored, not uploaded, or wrong letter case).",
      );
      return;
    }
    if (response.status !== 206)
      bad(
        `HTTP ${response.status} instead of 206: Range requests aren't supported. iPhone needs them.`,
      );
    else ok("206 Partial Content");
    if (publicPath.match(/\.(mp4|m4v|mov)$/i) && !/video\//.test(type))
      bad(`Content-Type '${type}' isn't a video type.`);
    if (response.headers.get("accept-ranges") !== "bytes" && response.status !== 206)
      warn("no Accept-Ranges: bytes header.");
    if (localSize && total && Math.abs(total - localSize) > 0)
      bad(
        `deployed size ${total} bytes ≠ local ${localSize} bytes (Git LFS pointer or stale upload?).`,
      );
    else if (total) ok(`size matches (${(total / 1024 / 1024).toFixed(1)} MB)`);
  } catch (error) {
    bad(`request failed: ${error instanceof Error ? error.message : error}`);
  }
}

const paths = referencedPaths();
if (!paths.length) {
  console.log("No /media/... files are referenced in site.config.ts yet.");
  process.exit(0);
}
console.log(
  `Checking ${paths.length} media files referenced in site.config.ts${baseUrl ? ` (and ${baseUrl})` : ""}\n`,
);

for (const publicPath of paths) {
  console.log(publicPath);
  const file = join(root, "public", publicPath);
  const found = existsExactCase(publicPath);
  let localSize = null;
  if (!found.exists) {
    bad(`missing: public${publicPath}`);
  } else if (found.caseMismatch) {
    bad(
      `letter case differs from the file on disk ('${found.caseMismatch}'): works on a Mac, 404s on Vercel.`,
    );
  } else if (isLfsPointer(file)) {
    bad(
      "Git LFS pointer, not the real file. Enable Git LFS in Vercel (Settings → Git) or don't use LFS for public media.",
    );
  } else {
    localSize = statSync(file).size;
    if (/\.(mp4|m4v|mov|webm)$/i.test(publicPath)) checkVideo(file, publicPath);
    else ok(`${basename(publicPath)} (${(localSize / 1024).toFixed(0)} KB)`);
  }
  if (baseUrl) await checkHttp(publicPath, localSize);
  console.log("");
}

console.log(
  problems
    ? `${RED}${problems} problem(s)${RESET}, ${warnings} warning(s). Fix the problems before testing on iPhone.`
    : `${GREEN}No blocking problems.${RESET} ${warnings} warning(s).`,
);
process.exit(problems ? 1 : 0);
