"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getRegisteredVideos,
  getServerVideos,
  subscribeToRegistry,
  type RegisteredVideo,
} from "./registry";

/**
 * On-device media diagnostics. Open the site with ?debug=media (on the iPhone
 * itself) to see, for every video: what the browser loaded, its error code,
 * and an HTTP range test of the file. "Copy report" puts it all on the clipboard.
 */

const READY = [
  "HAVE_NOTHING",
  "HAVE_METADATA",
  "HAVE_CURRENT_DATA",
  "HAVE_FUTURE_DATA",
  "HAVE_ENOUGH_DATA",
];
const NETWORK = ["EMPTY", "IDLE", "LOADING", "NO_SOURCE"];
const ERRORS = ["", "ABORTED", "NETWORK", "DECODE", "SRC_NOT_SUPPORTED"];
const CODECS: [string, string][] = [
  ["H.264 Baseline", 'video/mp4; codecs="avc1.42E01E"'],
  ["H.264 High 4.0", 'video/mp4; codecs="avc1.640028"'],
  ["H.264 High 5.1", 'video/mp4; codecs="avc1.640033"'],
  ["HEVC (hvc1)", 'video/mp4; codecs="hvc1.1.6.L93.B0"'],
  ["HEVC (hev1)", 'video/mp4; codecs="hev1.1.6.L93.B0"'],
  ["WebM VP9", 'video/webm; codecs="vp9"'],
];

function readEnabled() {
  return new URLSearchParams(window.location.search).get("debug") === "media";
}

const noop = () => () => {};

interface RangeResult {
  status: number | string;
  type: string | null;
  range: string | null;
  acceptRanges: string | null;
  length: string | null;
  url: string;
  ms: number;
}

function snapshot(video: RegisteredVideo) {
  const element = video.element;
  const buffered = element.buffered.length ? element.buffered.end(element.buffered.length - 1) : 0;
  return {
    id: video.id,
    label: video.label,
    src: element.currentSrc || element.getAttribute("src") || "(none)",
    readyState: READY[element.readyState] ?? element.readyState,
    networkState: NETWORK[element.networkState] ?? element.networkState,
    error: element.error
      ? `${ERRORS[element.error.code] ?? element.error.code} ${element.error.message || ""}`.trim()
      : null,
    paused: element.paused,
    muted: element.muted,
    time: `${element.currentTime.toFixed(1)} / ${Number.isFinite(element.duration) ? element.duration.toFixed(1) : "?"}`,
    buffered: buffered.toFixed(1),
    size: `${element.videoWidth}x${element.videoHeight}`,
  };
}

export function MediaDebug() {
  const enabled = useSyncExternalStore(noop, readEnabled, () => false);
  const videos = useSyncExternalStore(subscribeToRegistry, getRegisteredVideos, getServerVideos);
  const [, setTick] = useState(0);
  const [ranges, setRanges] = useState<Record<string, RangeResult>>({});
  const [plays, setPlays] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => setTick((tick) => tick + 1), 1000);
    return () => window.clearInterval(timer);
  }, [enabled]);

  if (!enabled) return null;

  const environment = {
    userAgent: navigator.userAgent,
    standalone:
      (navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia("(display-mode: standalone)").matches,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    ),
    codecs: Object.fromEntries(
      CODECS.map(([name, type]) => [
        name,
        document.createElement("video").canPlayType(type) || "no",
      ]),
    ),
  };

  async function testRange(video: RegisteredVideo) {
    const src = video.element.currentSrc || video.element.getAttribute("src");
    if (!src) return;
    const started = performance.now();
    try {
      const response = await fetch(src, { headers: { Range: "bytes=0-1" }, cache: "no-store" });
      setRanges((current) => ({
        ...current,
        [video.id]: {
          status: response.status,
          type: response.headers.get("content-type"),
          range: response.headers.get("content-range"),
          acceptRanges: response.headers.get("accept-ranges"),
          length: response.headers.get("content-length"),
          url: response.url,
          ms: Math.round(performance.now() - started),
        },
      }));
    } catch (error) {
      setRanges((current) => ({
        ...current,
        [video.id]: {
          status: `failed: ${error instanceof Error ? error.message : "unknown"}`,
          type: null,
          range: null,
          acceptRanges: null,
          length: null,
          url: src,
          ms: Math.round(performance.now() - started),
        },
      }));
    }
  }

  async function tryPlay(video: RegisteredVideo) {
    try {
      video.element.muted = true;
      await video.element.play();
      setPlays((current) => ({ ...current, [video.id]: "play() resolved" }));
    } catch (error) {
      setPlays((current) => ({
        ...current,
        [video.id]: `play() rejected: ${error instanceof DOMException ? error.name : String(error)}`,
      }));
    }
  }

  async function copyReport() {
    const report = {
      page: window.location.href,
      time: new Date().toISOString(),
      environment,
      videos: videos.map((video) => ({
        ...snapshot(video),
        rangeTest: ranges[video.id] ?? null,
        playTest: plays[video.id] ?? null,
      })),
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="fixed inset-x-2 bottom-2 z-[95] max-h-[70svh] overflow-auto border border-signal/60 bg-black/95 p-3 text-[12px] leading-snug text-ivory shadow-2xl">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-signal">Media debug ({videos.length} videos)</strong>
        <div className="flex gap-2">
          <button type="button" onClick={copyReport} className="border border-ivory/30 px-2 py-1">
            {copied ? "Copied" : "Copy report"}
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="border border-ivory/30 px-2 py-1"
          >
            {open ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      {open ? (
        <>
          <p className="mt-2 break-all text-ash">{environment.userAgent}</p>
          <p className="mt-1 text-ash">
            Standalone: {String(environment.standalone)}. Reduced motion:{" "}
            {String(environment.reducedMotion)}. Data saver: {String(environment.saveData)}.
          </p>
          <p className="mt-1">
            {Object.entries(environment.codecs).map(([name, answer]) => (
              <span key={name} className="mr-3 inline-block">
                {name}: <b className={answer === "no" ? "text-signal" : ""}>{answer}</b>
              </span>
            ))}
          </p>
          <ul className="mt-2 space-y-3">
            {videos.map((video) => {
              const info = snapshot(video);
              const range = ranges[video.id];
              return (
                <li key={video.id} className="border-t border-ivory/15 pt-2">
                  <p>
                    <b>{info.label}</b> <span className="text-ash">({info.id})</span>
                  </p>
                  <p className="break-all text-ash">{info.src}</p>
                  <p>
                    ready {info.readyState}, network {info.networkState},{" "}
                    {info.paused ? "paused" : "playing"}, {info.muted ? "muted" : "sound"}, t{" "}
                    {info.time}, buffered {info.buffered}s, {info.size}
                  </p>
                  {info.error ? <p className="text-signal">Error: {info.error}</p> : null}
                  {range ? (
                    <p className={range.status === 206 ? "text-good" : "text-signal"}>
                      Range test: {range.status}, type {range.type ?? "?"}, content-range{" "}
                      {range.range ?? "?"}, accept-ranges {range.acceptRanges ?? "?"}, length{" "}
                      {range.length ?? "?"}, {range.ms}ms
                      {range.url && !range.url.endsWith(info.src.split("/").pop() ?? "")
                        ? ` (redirected to ${range.url})`
                        : ""}
                    </p>
                  ) : null}
                  {plays[video.id] ? <p>{plays[video.id]}</p> : null}
                  <div className="mt-1 flex gap-2">
                    <button
                      type="button"
                      onClick={() => testRange(video)}
                      className="border border-ivory/30 px-2 py-1"
                    >
                      Test file
                    </button>
                    <button
                      type="button"
                      onClick={() => tryPlay(video)}
                      className="border border-ivory/30 px-2 py-1"
                    >
                      Try play
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </div>
  );
}
