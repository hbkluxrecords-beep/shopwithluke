"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { Project } from "@/content/types";
import {
  CollapseIcon,
  ExpandIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  SoundOffIcon,
  SoundOnIcon,
} from "@/components/icons";
import {
  expectedVideoPath,
  isAudioLocked,
  playableSrc,
  posterSrc,
  videoPlaceholderReason,
} from "@/lib/media";
import { useFullscreenSupport } from "./environment";
import { PlaceholderFrame } from "./placeholder-frame";
import { usePlayback } from "./playback";
import { useAmbientLight } from "./use-ambient-light";

type Status = "idle" | "playing" | "paused" | "ended" | "error";

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const HIDE_CONTROLS_AFTER_MS = 2400;
const HOVER_PREVIEW_DELAY_MS = 220;

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

/**
 * A 9:16 player with custom controls.
 * - Press play: plays with sound (unless the visitor muted earlier, or the audio isn't cleared).
 * - Mouse hover: a muted preview while the pointer stays on the frame.
 * - Starting any video pauses the one that was playing.
 * - Fullscreen uses the Fullscreen API, or the iPhone's native player.
 * - Nothing downloads until the visitor plays or hovers (posters are lazy).
 */
export function VerticalPlayer({
  project,
  size = "feature",
  sizes,
  instance = "work",
}: {
  project: Pick<Project, "id" | "title" | "tone" | "video">;
  size?: "feature" | "compact";
  /** `sizes` attribute for the poster image. */
  sizes: string;
  /** Distinguishes two players showing the same video on one page. */
  instance?: string;
}) {
  const { id, title, tone, video } = project;
  const src = playableSrc(video);
  const poster = posterSrc(video);
  const audioLocked = isAudioLocked(video);
  const playerId = `${instance}:${id}`;
  const compact = size === "compact";

  const { activeId, claim, release, preferMuted, setPreferMuted } = usePlayback();
  const fullscreenSupported = useFullscreenSupport();

  const lightRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);
  const previewingRef = useRef(false);
  const ignoreNextPause = useRef(false);

  const [status, setStatus] = useState<Status>("idle");
  const [previewing, setPreviewing] = useState(false);
  const [muted, setMuted] = useState(true);
  const [buffering, setBuffering] = useState(false);
  const [hasMetadata, setHasMetadata] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsAwake, setControlsAwake] = useState(true);
  const [focusWithin, setFocusWithin] = useState(false);

  const getVideo = useCallback(() => videoRef.current, []);
  const lit = status === "playing" || previewing;
  useAmbientLight({ getVideo, target: lightRef, active: lit, fallback: tone });

  // Another video started: step aside.
  useEffect(() => {
    if (activeId && activeId !== playerId && status === "playing" && !previewingRef.current) {
      videoRef.current?.pause();
    }
  }, [activeId, playerId, status]);

  const paintProgress = useCallback(() => {
    const element = videoRef.current;
    if (!element) return;
    const duration = Number.isFinite(element.duration) ? element.duration : 0;
    const ratio = duration ? element.currentTime / duration : 0;
    const scrub = scrubRef.current;
    if (scrub) {
      scrub.value = String(Math.round(ratio * 1000));
      scrub.style.setProperty("--progress", `${(ratio * 100).toFixed(2)}%`);
      scrub.setAttribute(
        "aria-valuetext",
        `${formatTime(element.currentTime)} of ${formatTime(duration)}`,
      );
    }
    if (timeRef.current) {
      timeRef.current.textContent = `${formatTime(element.currentTime)} / ${formatTime(duration)}`;
    }
  }, []);

  // Smooth progress while playing.
  useEffect(() => {
    if (status !== "playing" || previewing) return;
    let frame = 0;
    const tick = () => {
      paintProgress();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, previewing, paintProgress]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === shellRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(hideTimer.current);
    },
    [],
  );

  const wakeControls = useCallback(() => {
    setControlsAwake(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) setControlsAwake(false);
    }, HIDE_CONTROLS_AFTER_MS);
  }, []);

  const stopPreview = useCallback(() => {
    const element = videoRef.current;
    previewingRef.current = false;
    setPreviewing(false);
    if (!element) return;
    element.loop = false;
    if (!element.paused) {
      ignoreNextPause.current = true;
      element.pause();
    }
  }, []);

  const play = useCallback(() => {
    const element = videoRef.current;
    if (!element || !src) return;
    window.clearTimeout(hoverTimer.current);
    const fromPreview = previewingRef.current;
    if (fromPreview) {
      // Keep the element playing; just turn the preview into the real thing.
      previewingRef.current = false;
      setPreviewing(false);
      element.loop = false;
    }
    element.muted = audioLocked || preferMuted;
    setMuted(element.muted);
    if (fromPreview || element.ended) element.currentTime = 0;
    claim(playerId);
    wakeControls();
    if (!element.paused) {
      setStatus("playing");
      return;
    }
    element.play().catch((error: unknown) => {
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" && !element.muted) {
        // The browser refused sound without a fresh gesture. Play muted instead.
        element.muted = true;
        setMuted(true);
        element.play().catch(() => setStatus("paused"));
      } else if (name !== "AbortError") {
        setStatus("error");
        release(playerId);
      }
    });
  }, [audioLocked, claim, playerId, preferMuted, release, src, wakeControls]);

  const togglePlay = useCallback(() => {
    const element = videoRef.current;
    if (!element) return;
    if (status === "playing" && !previewingRef.current) element.pause();
    else play();
  }, [play, status]);

  const toggleMute = useCallback(() => {
    const element = videoRef.current;
    if (!element || audioLocked) return;
    element.muted = !element.muted;
    setMuted(element.muted);
    setPreferMuted(element.muted);
    wakeControls();
  }, [audioLocked, setPreferMuted, wakeControls]);

  const toggleFullscreen = useCallback(() => {
    const shell = shellRef.current;
    const element = videoRef.current as WebkitVideo | null;
    if (!shell || !element) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    if (document.fullscreenEnabled && shell.requestFullscreen) {
      shell.requestFullscreen().catch(() => undefined);
      if (status !== "playing") play();
      return;
    }
    // iPhone: only the native video player can go fullscreen.
    if (element.readyState >= 1 && element.webkitEnterFullscreen) {
      try {
        element.webkitEnterFullscreen();
      } catch {
        // Ignore: the visitor can still watch inline.
      }
      if (element.paused) play();
      return;
    }
    // Not loaded yet: playing without playsinline opens the native fullscreen player.
    element.playsInline = false;
    element.addEventListener(
      "webkitendfullscreen",
      () => {
        element.playsInline = true;
      },
      { once: true },
    );
    play();
  }, [play, status]);

  const onScrub = useCallback(
    (event: FormEvent<HTMLInputElement>) => {
      const element = videoRef.current;
      if (!element || !Number.isFinite(element.duration)) return;
      element.currentTime = (Number(event.currentTarget.value) / 1000) * element.duration;
      paintProgress();
      wakeControls();
    },
    [paintProgress, wakeControls],
  );

  const onPointerEnter = useCallback(
    (event: ReactPointerEvent) => {
      if (event.pointerType !== "mouse" || !src) return;
      if (status !== "idle" && status !== "ended") return;
      if (activeId) return;
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = window.setTimeout(() => {
        const element = videoRef.current;
        if (!element) return;
        previewingRef.current = true;
        setPreviewing(true);
        element.muted = true;
        element.loop = true;
        if (element.ended) element.currentTime = 0;
        element.play().catch(() => {
          previewingRef.current = false;
          setPreviewing(false);
        });
      }, HOVER_PREVIEW_DELAY_MS);
    },
    [activeId, src, status],
  );

  const onPointerLeave = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    if (!previewingRef.current) return;
    stopPreview();
    const element = videoRef.current;
    if (element) {
      try {
        element.currentTime = 0;
      } catch {
        // Not seekable yet. Fine.
      }
    }
    setStatus("idle");
  }, [stopPreview]);

  if (!src) {
    return (
      <div
        ref={lightRef}
        data-ambient
        className="relative isolate"
        style={{ "--ambient": tone } as CSSProperties}
      >
        <div aria-hidden="true" className="ambient-glow absolute -inset-[18%] -z-10 opacity-25" />
        <div className="frame-shell aspect-[9/16] w-full">
          <PlaceholderFrame
            kind={`Video: ${title}`}
            reason={videoPlaceholderReason(video)}
            path={expectedVideoPath(id)}
            compact={compact}
          />
        </div>
      </div>
    );
  }

  const needsFirstFrame = !poster;
  const videoVisible = needsFirstFrame || status !== "idle" || previewing;
  const showBar = status !== "idle" && !previewing;
  const showControls =
    status === "paused" || status === "ended" || status === "error" || controlsAwake || focusWithin;
  const showCenterButton = status === "idle" || status === "ended" || previewing;
  const buttonSize = compact ? "size-10" : "size-11";

  return (
    <div
      ref={lightRef}
      data-ambient
      className="relative isolate"
      style={{ "--ambient": tone } as CSSProperties}
    >
      <div
        aria-hidden="true"
        className={`ambient-glow absolute -inset-[18%] -z-10 transition-opacity duration-700 ease-out ${
          lit ? "opacity-90" : "opacity-25"
        }`}
      />
      <div
        ref={shellRef}
        className={`frame-shell group/player aspect-[9/16] w-full select-none ${
          isFullscreen ? "flex items-center justify-center bg-black" : ""
        } ${status === "playing" && !showControls ? "cursor-none" : ""}`}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerMove={status === "playing" ? wakeControls : undefined}
        onFocus={() => setFocusWithin(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setFocusWithin(false);
        }}
      >
        {poster ? <Image src={poster} alt="" fill sizes={sizes} className="object-cover" /> : null}

        <video
          ref={videoRef}
          className={`absolute inset-0 size-full transition-opacity duration-300 ${
            isFullscreen ? "object-contain" : "object-cover"
          } ${videoVisible ? "opacity-100" : "opacity-0"}`}
          src={needsFirstFrame ? `${src}#t=0.1` : src}
          preload={needsFirstFrame ? "metadata" : "none"}
          playsInline
          muted
          tabIndex={-1}
          aria-label={`Video: ${title}`}
          onPlaying={() => {
            setBuffering(false);
            if (!previewingRef.current) setStatus("playing");
          }}
          onPause={() => {
            if (ignoreNextPause.current) {
              ignoreNextPause.current = false;
              return;
            }
            if (previewingRef.current) return;
            const element = videoRef.current;
            setStatus(element?.ended ? "ended" : "paused");
            setControlsAwake(true);
            release(playerId);
          }}
          onEnded={() => {
            if (previewingRef.current) return;
            setStatus("ended");
            setControlsAwake(true);
            release(playerId);
          }}
          onWaiting={() => setBuffering(true)}
          onCanPlay={() => setBuffering(false)}
          onLoadedMetadata={() => {
            setHasMetadata(true);
            paintProgress();
          }}
          onSeeked={paintProgress}
          onTimeUpdate={status === "playing" ? undefined : paintProgress}
          onVolumeChange={() => setMuted(videoRef.current?.muted ?? true)}
          onError={() => {
            setStatus("error");
            setBuffering(false);
            release(playerId);
          }}
        >
          {video.captions ? (
            <track kind="captions" src={video.captions} srcLang="en" label="English" default />
          ) : null}
        </video>

        {/* Click or tap the picture to play or pause. Keyboard users have the buttons. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          onClick={() => {
            if (status === "error") return;
            togglePlay();
          }}
        />

        {buffering && status === "playing" ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-0.5 animate-pulse bg-bounce/70"
          />
        ) : null}

        {showCenterButton && status !== "error" ? (
          <button
            type="button"
            onClick={play}
            className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-duvetyne/80 text-bounce transition-[transform,background-color] duration-200 ease-out hover:scale-105 hover:bg-duvetyne ${
              compact ? "size-14" : "size-16"
            }`}
            aria-label={`${status === "ended" ? "Replay" : "Play"} ${title}`}
          >
            {status === "ended" ? (
              <ReplayIcon width={compact ? 22 : 26} height={compact ? 22 : 26} />
            ) : (
              <PlayIcon width={compact ? 22 : 26} height={compact ? 22 : 26} />
            )}
          </button>
        ) : null}

        {status === "error" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-duvetyne/85 p-4 text-center">
            <p className="text-ui text-bounce">This video didn&apos;t load.</p>
            <button
              type="button"
              className="border border-bounce/40 px-4 py-2 text-label text-bounce hover:border-bounce"
              onClick={() => {
                const element = videoRef.current;
                if (!element) return;
                setStatus("idle");
                element.load();
                play();
              }}
            >
              Try again
            </button>
          </div>
        ) : null}

        {audioLocked && !showBar ? (
          <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-duvetyne/80 to-transparent px-3 pb-3 pt-8 text-label text-scrim">
            Audio withheld until music rights are confirmed
          </p>
        ) : null}

        {showBar ? (
          <div
            className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-duvetyne/85 via-duvetyne/40 to-transparent pt-10 transition-opacity duration-300 ${
              showControls ? "opacity-100" : "pointer-events-none opacity-0"
            } ${compact ? "px-1.5 pb-1.5" : "px-2 pb-2"}`}
          >
            <div className="flex items-center gap-0.5 text-bounce">
              <button
                type="button"
                onClick={togglePlay}
                className={`flex shrink-0 items-center justify-center hover:text-white ${buttonSize}`}
                aria-label={status === "playing" ? `Pause ${title}` : `Play ${title}`}
              >
                {status === "playing" ? (
                  <PauseIcon />
                ) : status === "ended" ? (
                  <ReplayIcon />
                ) : (
                  <PlayIcon />
                )}
              </button>
              <input
                ref={scrubRef}
                type="range"
                min={0}
                max={1000}
                step={1}
                defaultValue={0}
                onInput={onScrub}
                disabled={!hasMetadata}
                className="scrubber mx-1 min-w-0 flex-1"
                aria-label={`Seek in ${title}`}
              />
              {!compact ? (
                <span
                  ref={timeRef}
                  className="shrink-0 px-1 text-label tabular-nums text-scrim"
                  aria-hidden="true"
                >
                  0:00 / 0:00
                </span>
              ) : null}
              <button
                type="button"
                onClick={toggleMute}
                disabled={audioLocked}
                className={`flex shrink-0 items-center justify-center hover:text-white disabled:cursor-not-allowed disabled:text-smoke ${buttonSize}`}
                aria-label={
                  audioLocked
                    ? "Audio withheld until music rights are confirmed"
                    : muted
                      ? `Turn sound on for ${title}`
                      : `Mute ${title}`
                }
                title={audioLocked ? "Audio withheld until music rights are confirmed" : undefined}
              >
                {muted || audioLocked ? <SoundOffIcon /> : <SoundOnIcon />}
              </button>
              {fullscreenSupported ? (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className={`flex shrink-0 items-center justify-center hover:text-white ${buttonSize}`}
                  aria-label={isFullscreen ? "Exit full screen" : `Watch ${title} full screen`}
                >
                  {isFullscreen ? <CollapseIcon /> : <ExpandIcon />}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
