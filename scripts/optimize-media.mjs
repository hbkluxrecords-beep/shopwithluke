#!/usr/bin/env node
/**
 * Prepares videos for the site with ffmpeg (free; install from https://ffmpeg.org).
 *
 * For each source video it writes:
 *   public/media/videos/<id>.mp4            web MP4: H.264 + AAC, max 720x1280, fast start
 *   public/media/videos/previews/<id>.mp4   silent 5-second loop for the hero showreel
 *   public/media/thumbnails/<id>.jpg        poster frame
 *
 * Usage
 *   npm run media                          every file in media/originals/
 *   npm run media -- path/to/video.mov     one file
 *
 * Options
 *   --id <project-id>       output name (defaults to the file name, slugified)
 *   --strip-audio           remove the audio track (use for music you don't have rights to)
 *   --poster-at <seconds>   when to grab the poster frame (default 1)
 *   --preview-start <s>     where the showreel preview starts (default 0)
 *   --preview-length <s>    preview length (default 5)
 *   --quality best          slower, slightly smaller files
 *
 * Originals in media/originals/ are git-ignored and never served.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const ORIGINALS = join(root, "media/originals");
const OUT_VIDEOS = join(root, "public/media/videos");
const OUT_PREVIEWS = join(root, "public/media/videos/previews");
const OUT_POSTERS = join(root, "public/media/thumbnails");
const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".m4v", ".webm", ".mkv"]);

function parseArgs(argv) {
  const options = {
    files: [],
    posterAt: 1,
    previewStart: 0,
    previewLength: 5,
    stripAudio: false,
    quality: "fast",
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--id") options.id = argv[++i];
    else if (arg === "--strip-audio") options.stripAudio = true;
    else if (arg === "--poster-at") options.posterAt = Number(argv[++i]);
    else if (arg === "--preview-start") options.previewStart = Number(argv[++i]);
    else if (arg === "--preview-length") options.previewLength = Number(argv[++i]);
    else if (arg === "--quality") options.quality = argv[++i];
    else if (arg.startsWith("--")) fail(`Unknown option ${arg}`);
    else options.files.push(resolve(arg));
  }
  return options;
}

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function ffmpeg(args) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: "inherit",
  });
  if (result.status !== 0) fail("ffmpeg failed (see the message above).");
}

const options = parseArgs(process.argv.slice(2));

if (spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status !== 0) {
  fail("ffmpeg isn't installed. Install it from https://ffmpeg.org (free), then run this again.");
}

let files = options.files;
if (!files.length) {
  if (!existsSync(ORIGINALS)) fail("media/originals/ doesn't exist.");
  files = readdirSync(ORIGINALS)
    .filter((name) => VIDEO_EXTENSIONS.has(extname(name).toLowerCase()))
    .map((name) => join(ORIGINALS, name));
  if (!files.length) fail("No videos found in media/originals/.");
}
if (options.id && files.length > 1) fail("--id only works with a single file.");

for (const dir of [OUT_VIDEOS, OUT_PREVIEWS, OUT_POSTERS]) mkdirSync(dir, { recursive: true });

const preset = options.quality === "best" ? "slow" : "veryfast";
const scale =
  "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2";

for (const file of files) {
  if (!existsSync(file) || !statSync(file).isFile()) fail(`Can't find ${file}`);
  const id = options.id ?? slugify(basename(file));
  const video = join(OUT_VIDEOS, `${id}.mp4`);
  const preview = join(OUT_PREVIEWS, `${id}.mp4`);
  const poster = join(OUT_POSTERS, `${id}.jpg`);

  console.log(`\n→ ${basename(file)}  →  ${id}`);

  ffmpeg([
    "-i",
    file,
    "-vf",
    scale,
    "-c:v",
    "libx264",
    "-preset",
    preset,
    "-crf",
    "23",
    "-profile:v",
    "high",
    "-pix_fmt",
    "yuv420p",
    ...(options.stripAudio ? ["-an"] : ["-c:a", "aac", "-b:a", "128k", "-ac", "2"]),
    "-movflags",
    "+faststart",
    video,
  ]);

  ffmpeg([
    "-ss",
    String(options.previewStart),
    "-t",
    String(options.previewLength),
    "-i",
    file,
    "-vf",
    "scale='min(540,iw)':-2",
    "-c:v",
    "libx264",
    "-preset",
    preset,
    "-crf",
    "27",
    "-pix_fmt",
    "yuv420p",
    "-an",
    "-movflags",
    "+faststart",
    preview,
  ]);

  ffmpeg([
    "-ss",
    String(options.posterAt),
    "-i",
    file,
    "-frames:v",
    "1",
    "-vf",
    "scale='min(720,iw)':-2",
    "-q:v",
    "3",
    poster,
  ]);

  const sizeMb = (path) => (statSync(path).size / 1024 / 1024).toFixed(1);
  console.log(`  video    public/media/videos/${id}.mp4 (${sizeMb(video)} MB)`);
  console.log(`  preview  public/media/videos/previews/${id}.mp4 (${sizeMb(preview)} MB)`);
  console.log(`  poster   public/media/thumbnails/${id}.jpg`);
  console.log(`\n  Paste into the project's video entry in src/content/site.config.ts:`);
  console.log(
    `  video: { src: "/media/videos/${id}.mp4", previewSrc: "/media/videos/previews/${id}.mp4", poster: "/media/thumbnails/${id}.jpg", approved: true${
      options.stripAudio ? ", audioCleared: false" : ""
    } },`,
  );
}

console.log("\nDone. Watch each video on the site before setting approved: true.\n");
