"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * A dependable wrapper around one <video> element.
 *
 * - play() handles rejected promises: if sound isn't allowed it retries muted;
 *   if autoplay is blocked (iPhone Low Power Mode) it reports "blocked".
 * - A start watchdog and a frozen-frame check turn silent hangs into "stalled".
 * - Media errors are classified so the UI can explain them and offer fallbacks.
 * - `hasFrame` only becomes true once real frames are playing, so callers can
 *   keep the poster visible until then. No black boxes.
 */
export type VideoStatus =
  "idle" | "loading" | "playing" | "paused" | "ended" | "blocked" | "stalled" | "error";

export type VideoErrorKind =
  "network" | "decode" | "unsupported" | "aborted" | "timeout" | "unknown";

const START_TIMEOUT_MS = 12000;
const FROZEN_CHECK_MS = 2500;
const FROZEN_LIMIT_MS = 7500;

export function classifyMediaError(element: HTMLVideoElement | null): VideoErrorKind {
  switch (element?.error?.code) {
    case 1:
      return "aborted";
    case 2:
      return "network";
    case 3:
      return "decode";
    case 4:
      return "unsupported";
    default:
      return element && element.networkState === 3 ? "unsupported" : "unknown";
  }
}

export function useVideo(
  ref: RefObject<HTMLVideoElement | null>,
  { forceMuted = false }: { forceMuted?: boolean } = {},
) {
  const [status, setStatus] = useState<VideoStatus>("idle");
  const [error, setError] = useState<VideoErrorKind | null>(null);
  const [buffering, setBuffering] = useState(false);
  const [muted, setMutedState] = useState(true);
  const [hasFrame, setHasFrame] = useState(false);
  const startTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // iOS needs these set as real properties/attributes before the first play.
    element.defaultMuted = true;
    element.setAttribute("webkit-playsinline", "");
    element.setAttribute("playsinline", "");

    const onPlaying = () => {
      window.clearTimeout(startTimer.current);
      setStatus("playing");
      setBuffering(false);
      setHasFrame(true);
      setError(null);
    };
    const onPause = () => {
      if (element.ended) return;
      setStatus((current) =>
        current === "error" || current === "blocked" || current === "stalled" ? current : "paused",
      );
    };
    const onEnded = () => setStatus("ended");
    const onWaiting = () => setBuffering(true);
    const onCanPlay = () => setBuffering(false);
    const onSeeked = () => {
      if (element.readyState >= 2 && element.currentTime > 0) setHasFrame(true);
    };
    const onError = () => {
      window.clearTimeout(startTimer.current);
      setError(classifyMediaError(element));
      setStatus("error");
      setBuffering(false);
      setHasFrame(false);
    };
    const onVolume = () => setMutedState(element.muted);
    const onEmptied = () => setHasFrame(false);

    element.addEventListener("playing", onPlaying);
    element.addEventListener("pause", onPause);
    element.addEventListener("ended", onEnded);
    element.addEventListener("waiting", onWaiting);
    element.addEventListener("canplay", onCanPlay);
    element.addEventListener("seeked", onSeeked);
    element.addEventListener("error", onError);
    element.addEventListener("volumechange", onVolume);
    element.addEventListener("emptied", onEmptied);
    return () => {
      window.clearTimeout(startTimer.current);
      element.removeEventListener("playing", onPlaying);
      element.removeEventListener("pause", onPause);
      element.removeEventListener("ended", onEnded);
      element.removeEventListener("waiting", onWaiting);
      element.removeEventListener("canplay", onCanPlay);
      element.removeEventListener("seeked", onSeeked);
      element.removeEventListener("error", onError);
      element.removeEventListener("volumechange", onVolume);
      element.removeEventListener("emptied", onEmptied);
    };
  }, [ref]);

  // A video that claims to play but whose clock doesn't move is frozen.
  useEffect(() => {
    if (status !== "playing") return;
    const element = ref.current;
    if (!element) return;
    let last = element.currentTime;
    let stuck = 0;
    const timer = window.setInterval(() => {
      if (element.paused || element.seeking || element.ended) {
        stuck = 0;
      } else if (Math.abs(element.currentTime - last) < 0.01) {
        stuck += FROZEN_CHECK_MS;
        if (stuck >= FROZEN_LIMIT_MS) {
          setError("timeout");
          setStatus("stalled");
        }
      } else {
        stuck = 0;
      }
      last = element.currentTime;
    }, FROZEN_CHECK_MS);
    return () => window.clearInterval(timer);
  }, [ref, status]);

  /**
   * Starts playback. Call it directly inside a tap/click handler when sound is
   * wanted: iPhone only allows audio from a user gesture.
   */
  const play = useCallback(
    async ({ sound = false }: { sound?: boolean } = {}) => {
      const element = ref.current;
      if (!element) return false;
      element.muted = !sound || forceMuted;
      setMutedState(element.muted);
      if (element.ended) element.currentTime = 0;
      setError(null);
      setStatus("loading");
      window.clearTimeout(startTimer.current);
      startTimer.current = window.setTimeout(() => {
        if (element.paused || element.readyState < 3) {
          setError("timeout");
          setStatus("stalled");
        }
      }, START_TIMEOUT_MS);

      try {
        await element.play();
        return true;
      } catch (reason) {
        const name = reason instanceof DOMException ? reason.name : "";
        if (name === "AbortError") return false; // a newer load replaced this one
        if (name === "NotAllowedError" && !element.muted) {
          // Sound refused: keep the picture, offer sound with the next tap.
          element.muted = true;
          setMutedState(true);
          try {
            await element.play();
            return true;
          } catch {
            // fall through
          }
        }
        window.clearTimeout(startTimer.current);
        if (name === "NotAllowedError") {
          setStatus("blocked");
          return false;
        }
        const kind = classifyMediaError(element);
        setError(kind === "unknown" ? "unsupported" : kind);
        setStatus("error");
        return false;
      }
    },
    [forceMuted, ref],
  );

  const pause = useCallback(() => {
    ref.current?.pause();
  }, [ref]);

  const retry = useCallback(
    async (options?: { sound?: boolean }) => {
      const element = ref.current;
      if (!element) return false;
      setError(null);
      setHasFrame(false);
      element.load();
      return play(options);
    },
    [play, ref],
  );

  const setMuted = useCallback(
    (next: boolean) => {
      const element = ref.current;
      if (!element) return;
      element.muted = next || forceMuted;
      setMutedState(element.muted);
    },
    [forceMuted, ref],
  );

  const seekTo = useCallback(
    (ratio: number) => {
      const element = ref.current;
      if (!element || !Number.isFinite(element.duration)) return;
      element.currentTime = Math.min(Math.max(ratio, 0), 0.999) * element.duration;
    },
    [ref],
  );

  /** Resets UI state when the element is pointed at a different file. */
  const reset = useCallback(() => {
    window.clearTimeout(startTimer.current);
    setStatus("idle");
    setError(null);
    setBuffering(false);
    setHasFrame(false);
  }, []);

  return {
    status,
    error,
    buffering,
    muted,
    hasFrame,
    play,
    pause,
    retry,
    setMuted,
    seekTo,
    reset,
  };
}

export function errorMessage(kind: VideoErrorKind | null): string {
  switch (kind) {
    case "network":
      return "The video file couldn't be downloaded.";
    case "decode":
    case "unsupported":
      return "This device can't play this video file.";
    case "timeout":
      return "The video is taking too long to load.";
    default:
      return "The video didn't play.";
  }
}
