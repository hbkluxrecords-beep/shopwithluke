"use client";

import { animate } from "motion/react";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  ChevronIcon,
  CloseIcon,
  ExpandIcon,
  PauseIcon,
  PlayIcon,
  ReplayIcon,
  SoundOffIcon,
  SoundOnIcon,
  SwipeIcon,
} from "@/components/icons";
import { usePlayback } from "@/components/media/playback";
import { FootageLight } from "@/components/video/footage-light";
import { errorMessage, useVideo } from "@/components/video/use-video";
import { VideoSurface } from "@/components/video/video-surface";

export interface TheaterFilm {
  id: string;
  title: string;
  tagline: string;
  roles: string;
  approach: string;
  categoryLabel: string;
  status?: string;
  src: string | null;
  sources?: { src: string; type: string }[];
  poster: string | null;
  captions?: string;
  tone: string;
  audioLocked: boolean;
}

interface TheaterContextValue {
  open: (id: string, origin?: DOMRect) => void;
  isOpen: boolean;
}

const TheaterContext = createContext<TheaterContextValue | null>(null);

export function useTheater(): TheaterContextValue {
  const context = use(TheaterContext);
  if (!context) throw new Error("useTheater must be used inside <TheaterProvider>.");
  return context;
}

const PLAYER_ID = "theater";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * The full-screen film viewer. One persistent <video> lives inside a native
 * <dialog>, so opening a film can call play() inside the tap itself, which is
 * what lets iPhone play it with sound. Swipe (or arrow keys) moves between films.
 */
export function TheaterProvider({
  films,
  children,
}: {
  films: TheaterFilm[];
  children: ReactNode;
}) {
  const { claim, release } = usePlayback();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const drag = useRef<{ x: number; y: number; t: number; axis: "x" | "y" | null } | null>(null);

  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [nativeMode, setNativeMode] = useState(false);
  const [volume, setVolume] = useState(1);
  const [hintSeen, setHintSeen] = useState(false);

  const film = films[index];
  const audioLocked = film?.audioLocked ?? false;
  const video = useVideo(videoRef, { forceMuted: audioLocked });
  const { play, pause, retry, seekTo, setMuted, reset } = video;
  const getVideo = useCallback(() => videoRef.current, []);

  const startFilm = useCallback(
    (nextIndex: number) => {
      const next = films[nextIndex];
      if (!next) return;
      flushSync(() => {
        setIndex(nextIndex);
        setDetails(false);
        setNativeMode(false);
      });
      reset();
      // Still inside the user's tap or swipe: sound is allowed.
      void play({ sound: !next.audioLocked });
    },
    [films, play, reset],
  );

  const open = useCallback(
    (id: string, origin?: DOMRect) => {
      const nextIndex = films.findIndex((item) => item.id === id);
      const dialog = dialogRef.current;
      if (nextIndex === -1 || !dialog) return;
      returnFocus.current = document.activeElement as HTMLElement | null;
      claim(PLAYER_ID);
      flushSync(() => setIsOpen(true));
      if (!dialog.open) dialog.showModal();
      startFilm(nextIndex);

      const stage = stageRef.current;
      if (stage && origin && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const from = `inset(${Math.max(0, origin.top)}px ${Math.max(0, vw - origin.right)}px ${Math.max(
          0,
          vh - origin.bottom,
        )}px ${Math.max(0, origin.left)}px)`;
        animate(
          stage,
          { clipPath: [from, "inset(0px 0px 0px 0px)"] },
          { duration: 0.6, ease: [0.7, 0, 0.2, 1] },
        );
      }
    },
    [claim, films, startFilm],
  );

  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const onDialogClose = useCallback(() => {
    pause();
    setIsOpen(false);
    release(PLAYER_ID);
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }, [pause, release]);

  const go = useCallback(
    (step: 1 | -1) => {
      if (films.length < 2) return;
      setHintSeen(true);
      startFilm((index + step + films.length) % films.length);
    },
    [films.length, index, startFilm],
  );

  const togglePlay = useCallback(() => {
    const element = videoRef.current;
    if (!element) return;
    if (element.paused || element.ended) void play({ sound: !element.muted || !audioLocked });
    else pause();
  }, [audioLocked, pause, play]);

  const toggleMute = useCallback(() => {
    const element = videoRef.current;
    if (!element || audioLocked) return;
    setMuted(!element.muted);
    if (element.paused) void play({ sound: true });
  }, [audioLocked, play, setMuted]);

  const nativeFullscreen = useCallback(() => {
    const element = videoRef.current as WebkitVideo | null;
    const stage = stageRef.current;
    if (!element) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    if (document.fullscreenEnabled && stage?.requestFullscreen) {
      void stage.requestFullscreen().catch(() => undefined);
      return;
    }
    if (element.webkitEnterFullscreen && element.readyState >= 1) {
      try {
        element.webkitEnterFullscreen();
      } catch {
        // Stay inline.
      }
    }
  }, []);

  // Progress, painted without re-rendering.
  useEffect(() => {
    if (!isOpen) return;
    let frame = 0;
    const tick = () => {
      const element = videoRef.current;
      if (element) {
        const duration = Number.isFinite(element.duration) ? element.duration : 0;
        const ratio = duration ? element.currentTime / duration : 0;
        const scrub = scrubRef.current;
        if (scrub && document.activeElement !== scrub) {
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
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  // Keyboard: arrows move between films, space plays, M mutes, F fullscreen.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (
      target.tagName === "INPUT" &&
      event.key.startsWith("Arrow") &&
      target.getAttribute("type") === "range"
    )
      return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === " " && target.tagName !== "BUTTON") {
      event.preventDefault();
      togglePlay();
    } else if (event.key.toLowerCase() === "m") {
      toggleMute();
    } else if (event.key.toLowerCase() === "f") {
      nativeFullscreen();
    }
  };

  // Swipe: vertical on phones (like TikTok), horizontal works too.
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" || nativeMode) return;
    drag.current = { x: event.clientX, y: event.clientY, t: performance.now(), axis: null };
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const stage = stageRef.current;
    if (!state || !stage) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.axis && Math.hypot(dx, dy) > 10)
      state.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
    if (state.axis === "y") stage.style.transform = `translateY(${dy * 0.5}px)`;
    if (state.axis === "x") stage.style.transform = `translateX(${dx * 0.5}px)`;
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const stage = stageRef.current;
    drag.current = null;
    if (!state || !stage || !state.axis) return;
    const delta = state.axis === "y" ? event.clientY - state.y : event.clientX - state.x;
    const velocity = Math.abs(delta) / Math.max(1, performance.now() - state.t);
    const passed = Math.abs(delta) > 70 || velocity > 0.6;
    const axis = state.axis;
    if (passed) {
      const step: 1 | -1 = delta < 0 ? 1 : -1;
      go(step);
      const enter = axis === "y" ? { y: [step * 80, 0] } : { x: [step * 80, 0] };
      stage.style.transform = "";
      animate(
        stage,
        { ...enter, opacity: [0.4, 1] },
        { type: "spring", stiffness: 260, damping: 30 },
      );
    } else {
      animate(stage, axis === "y" ? { y: 0 } : { x: 0 }, {
        type: "spring",
        stiffness: 400,
        damping: 32,
      }).then(() => {
        stage.style.transform = "";
      });
    }
  };

  const value = useMemo(() => ({ open, isOpen }), [open, isOpen]);
  const showVideo = video.hasFrame && video.status !== "error";
  const failed = video.status === "error" || video.status === "stalled";
  const loading = !failed && (video.status === "loading" || video.buffering) && !nativeMode;
  const playing = video.status === "playing";

  return (
    <TheaterContext value={value}>
      {children}
      <dialog
        ref={dialogRef}
        aria-label={film ? `Film viewer: ${film.title}` : "Film viewer"}
        onClose={onDialogClose}
        onKeyDown={onKeyDown}
        className="fixed inset-0 m-0 h-dvh w-screen overflow-hidden bg-set p-0 text-ivory backdrop:bg-black"
      >
        {film ? (
          <div className="relative h-full w-full">
            {/* Footage light fills the room */}
            <FootageLight
              getVideo={getVideo}
              active={isOpen && playing}
              tone={film.tone}
              className="footage-light absolute inset-0 size-full scale-110 opacity-70"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,transparent,rgb(7_7_8/0.85))]"
            />

            <div className="relative flex h-full w-full items-center justify-center lg:gap-10 lg:px-10">
              {/* The film */}
              <div
                ref={stageRef}
                className="relative h-full w-full touch-pan-x lg:aspect-[9/16] lg:h-[min(92svh,60rem)] lg:w-auto lg:touch-auto lg:shadow-[0_40px_120px_rgb(0_0_0/0.6)]"
                style={{ touchAction: "none" }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                <div className="absolute inset-0 overflow-hidden bg-lift">
                  <VideoSurface
                    videoRef={videoRef}
                    id="theater"
                    title={film.title}
                    tone={film.tone}
                    src={film.src}
                    sources={film.sources}
                    poster={film.poster}
                    captions={film.captions}
                    showVideo={showVideo || nativeMode}
                    preload="auto"
                    fit="cover"
                  />
                  {nativeMode ? <NativeControls videoRef={videoRef} /> : null}
                </div>

                {!nativeMode ? (
                  <button
                    type="button"
                    aria-label={playing ? "Pause" : "Play"}
                    onClick={togglePlay}
                    className="absolute inset-0 z-[1]"
                  />
                ) : null}

                {/* Top bar */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] flex items-start justify-between bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] lg:hidden">
                  <p className="pointer-events-auto mt-2 text-label text-ivory/80 tabular-nums">
                    {index + 1} / {films.length}{" "}
                    <span className="text-ash">{film.categoryLabel}</span>
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="glass pointer-events-auto flex size-11 items-center justify-center rounded-full"
                    aria-label="Close film viewer"
                  >
                    <CloseIcon />
                  </button>
                </div>

                {/* State overlays */}
                {loading ? (
                  <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
                    <span className="spin block size-12 rounded-full border-2 border-ivory/15 border-t-signal" />
                    <span className="sr-only">Loading video</span>
                  </div>
                ) : null}
                {video.status === "blocked" ? (
                  <button
                    type="button"
                    onClick={() => void play({ sound: !audioLocked })}
                    className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-3 bg-black/40"
                  >
                    <span className="flex size-18 items-center justify-center rounded-full bg-signal text-set">
                      <PlayIcon width={28} height={28} />
                    </span>
                    <span className="text-ui">Tap to play</span>
                  </button>
                ) : null}
                {failed && !nativeMode ? (
                  <div className="absolute inset-0 z-[3] flex items-center justify-center bg-black/70 p-6">
                    <div className="max-w-xs text-center">
                      <p className="text-lede font-semibold">{errorMessage(video.error)}</p>
                      <p className="mt-2 text-label text-ash">
                        Try again, or use your phone&apos;s own player.
                      </p>
                      <div className="mt-5 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => void retry({ sound: !audioLocked })}
                          className="h-12 bg-signal px-4 text-ui font-semibold text-set"
                        >
                          Try again
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNativeMode(true);
                            void retry({ sound: !audioLocked });
                          }}
                          className="glass h-12 px-4 text-ui"
                        >
                          Use the built-in player
                        </button>
                        {film.src ? (
                          <a
                            href={film.src}
                            target="_blank"
                            rel="noopener"
                            className="h-12 px-4 py-3 text-ui underline"
                          >
                            Open the video file
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : null}
                {!film.src ? (
                  <div className="absolute inset-x-0 top-1/3 z-[2] text-center text-ui text-ivory/80">
                    Video coming soon
                  </div>
                ) : null}

                {/* Right rail (phone) */}
                {!nativeMode ? (
                  <div className="absolute bottom-[calc(9.5rem+env(safe-area-inset-bottom))] right-3 z-[2] flex flex-col gap-2.5 lg:hidden">
                    <RailButton
                      label={
                        audioLocked ? "Audio withheld" : video.muted ? "Turn sound on" : "Mute"
                      }
                      onClick={toggleMute}
                      disabled={audioLocked}
                    >
                      {video.muted || audioLocked ? <SoundOffIcon /> : <SoundOnIcon />}
                    </RailButton>
                    <RailButton label={playing ? "Pause" : "Play"} onClick={togglePlay}>
                      {playing ? (
                        <PauseIcon />
                      ) : video.status === "ended" ? (
                        <ReplayIcon />
                      ) : (
                        <PlayIcon />
                      )}
                    </RailButton>
                    <RailButton label="Full screen" onClick={nativeFullscreen}>
                      <ExpandIcon />
                    </RailButton>
                  </div>
                ) : null}

                {/* Bottom info (phone) */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-24 lg:hidden">
                  <h2 className="type-poster max-w-[85%] text-[2rem]">{film.title}</h2>
                  <p className="mt-1 max-w-[85%] font-serif text-read italic text-ivory/85">
                    {film.tagline}
                  </p>
                  {details ? (
                    <div className="pointer-events-auto mt-3 max-h-[30svh] overflow-y-auto pr-12">
                      <p className="text-label text-ash">{film.roles}</p>
                      <p className="mt-2 font-serif text-read text-ivory/90">{film.approach}</p>
                    </div>
                  ) : null}
                  <div className="pointer-events-auto mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDetails((value) => !value)}
                      aria-expanded={details}
                      className="glass h-9 px-3 text-label"
                    >
                      {details ? "Hide details" : "How I made it"}
                    </button>
                    <span
                      ref={timeRef}
                      className="ml-auto text-micro tabular-nums text-ash"
                      aria-hidden="true"
                    />
                  </div>
                  <input
                    ref={scrubRef}
                    type="range"
                    min={0}
                    max={1000}
                    defaultValue={0}
                    onInput={(event) => seekTo(Number(event.currentTarget.value) / 1000)}
                    className="scrubber pointer-events-auto mt-1"
                    aria-label={`Seek in ${film.title}`}
                  />
                  {!hintSeen && films.length > 1 ? (
                    <p className="mt-1 flex items-center gap-1.5 text-micro text-ash">
                      <SwipeIcon width={14} height={14} /> Swipe for the next film
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Side panel (desktop) */}
              <aside className="glass relative z-[2] hidden w-[23rem] shrink-0 flex-col self-center p-7 lg:flex">
                <div className="flex items-center justify-between">
                  <p className="text-label tabular-nums text-ash">
                    {index + 1} / {films.length} <span className="ml-2">{film.categoryLabel}</span>
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="-mr-2 flex size-10 items-center justify-center hover:text-signal"
                    aria-label="Close film viewer"
                    autoFocus
                  >
                    <CloseIcon />
                  </button>
                </div>
                <h2 className="type-poster mt-5 text-[2.6rem]">{film.title}</h2>
                <p className="mt-2 font-serif text-lede italic text-ivory/85">{film.tagline}</p>
                {film.status ? <p className="mt-3 text-label text-signal">{film.status}</p> : null}
                <p className="mt-5 text-label text-ash">{film.roles}</p>
                <p className="mt-2 font-serif text-read text-ivory/90">{film.approach}</p>

                <div className="mt-7 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex size-11 items-center justify-center hover:text-signal"
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? (
                      <PauseIcon />
                    ) : video.status === "ended" ? (
                      <ReplayIcon />
                    ) : (
                      <PlayIcon />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    disabled={audioLocked}
                    className="flex size-11 items-center justify-center hover:text-signal disabled:text-ash"
                    aria-label={
                      audioLocked
                        ? "Audio withheld until music rights are confirmed"
                        : video.muted
                          ? "Turn sound on"
                          : "Mute"
                    }
                  >
                    {video.muted || audioLocked ? <SoundOffIcon /> : <SoundOnIcon />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(event) => {
                      const next = Number(event.currentTarget.value);
                      setVolume(next);
                      if (videoRef.current) videoRef.current.volume = next;
                    }}
                    className="scrubber w-24"
                    style={{ "--progress": `${volume * 100}%` } as React.CSSProperties}
                    aria-label="Volume"
                    disabled={audioLocked}
                  />
                  <button
                    type="button"
                    onClick={nativeFullscreen}
                    className="ml-auto flex size-11 items-center justify-center hover:text-signal"
                    aria-label="Full screen"
                  >
                    <ExpandIcon />
                  </button>
                </div>
                <DesktopScrubber videoRef={videoRef} title={film.title} onSeek={seekTo} />

                <div className="mt-6 flex gap-2">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    className="glass flex h-11 flex-1 items-center justify-center gap-2 text-ui hover:text-signal"
                  >
                    <ChevronIcon className="rotate-180" width={16} height={16} /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    className="glass flex h-11 flex-1 items-center justify-center gap-2 text-ui hover:text-signal"
                  >
                    Next <ChevronIcon width={16} height={16} />
                  </button>
                </div>
                <p className="mt-4 text-micro text-ash">
                  Arrow keys switch films. Space plays, M mutes, F goes full screen.
                </p>
              </aside>
            </div>
          </div>
        ) : null}
      </dialog>
    </TheaterContext>
  );
}

function RailButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="glass flex size-12 items-center justify-center rounded-full text-ivory transition-transform active:scale-90 disabled:text-ash"
    >
      {children}
    </button>
  );
}

/** Turns on the browser's own controls for the theatre video (fallback mode). */
function NativeControls({ videoRef }: { videoRef: React.RefObject<HTMLVideoElement | null> }) {
  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    element.controls = true;
    element.style.zIndex = "4";
    return () => {
      element.controls = false;
      element.style.zIndex = "";
    };
  }, [videoRef]);
  return null;
}

function DesktopScrubber({
  videoRef,
  title,
  onSeek,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  title: string;
  onSeek: (ratio: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const element = videoRef.current;
      const input = inputRef.current;
      if (element && input) {
        const duration = Number.isFinite(element.duration) ? element.duration : 0;
        const ratio = duration ? element.currentTime / duration : 0;
        if (document.activeElement !== input) {
          input.value = String(Math.round(ratio * 1000));
          input.style.setProperty("--progress", `${(ratio * 100).toFixed(2)}%`);
        }
        if (timeRef.current)
          timeRef.current.textContent = `${formatTime(element.currentTime)} / ${formatTime(duration)}`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [videoRef]);
  return (
    <div className="mt-2">
      <input
        ref={inputRef}
        type="range"
        min={0}
        max={1000}
        defaultValue={0}
        onInput={(event) => onSeek(Number(event.currentTarget.value) / 1000)}
        className="scrubber"
        aria-label={`Seek in ${title}`}
      />
      <span ref={timeRef} className="text-micro tabular-nums text-ash" aria-hidden="true" />
    </div>
  );
}
