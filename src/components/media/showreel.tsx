"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { PauseIcon, PlayIcon, SoundOffIcon, SoundOnIcon } from "@/components/icons";
import { usePrefersReducedMotion, useSaveData } from "./environment";
import { PlaceholderFrame } from "./placeholder-frame";
import { usePlayback } from "./playback";
import { useAmbientLight } from "./use-ambient-light";

export interface ShowreelClip {
  id: string;
  title: string;
  src: string;
  poster: string | null;
  tone: string;
  audioLocked: boolean;
}

const PLAYER_ID = "showreel";
const CROSSFADE_MS = 700;
const PREPARE_NEXT_AT_S = 4;

/**
 * The hero showreel: approved clips play in sequence with a dissolve between
 * them. Starts muted (as browsers require), with optional sound. Pauses when
 * scrolled away, and waits for a tap when the visitor prefers reduced motion,
 * has Data Saver on, or the browser blocks autoplay (e.g. iPhone Low Power Mode).
 */
export function Showreel({
  clips,
  lightRef,
  placeholderTone,
}: {
  clips: ShowreelClip[];
  /** Element whose --ambient the reel lights up. */
  lightRef: RefObject<HTMLElement | null>;
  placeholderTone: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const saveData = useSaveData();
  const { activeId, claim, release } = usePlayback();

  const frameRef = useRef<HTMLDivElement>(null);
  const videoA = useRef<HTMLVideoElement>(null);
  const videoB = useRef<HTMLVideoElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const preparedRef = useRef(false);
  const fadingRef = useRef(false);
  const inViewRef = useRef(true);
  const wantsPlayRef = useRef(false);

  const count = clips.length;
  const [index, setIndex] = useState(0);
  const [front, setFront] = useState<0 | 1>(0);
  // Mirrors of index/front for media event handlers, which can fire before React re-renders.
  const indexRef = useRef(0);
  const frontRef = useRef<0 | 1>(0);
  const [incoming, setIncoming] = useState<0 | 1 | null>(null);
  // Which clip each <video> slot holds. Managed directly on the elements so
  // React never resets a src mid-load.
  const slotClipRef = useRef<[number, number]>([-1, -1]);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);

  const elementAt = useCallback(
    (slot: 0 | 1) => (slot === 0 ? videoA.current : videoB.current),
    [],
  );
  const getFrontVideo = useCallback(() => elementAt(front), [elementAt, front]);

  /** Points a slot at a clip (no-op if it already holds it). */
  const loadSlot = useCallback(
    (slot: 0 | 1, clipIndex: number, preload: "auto" | "metadata" | "none") => {
      const element = elementAt(slot);
      const target = clips[clipIndex];
      if (!element || !target) return;
      element.preload = preload;
      if (slotClipRef.current[slot] !== clipIndex) {
        slotClipRef.current[slot] = clipIndex;
        element.src = target.src;
        element.load();
      } else if (preload === "auto" && element.paused && element.readyState < 2) {
        element.load();
      }
    },
    [clips, elementAt],
  );
  const clip = clips[index];

  useAmbientLight({
    getVideo: getFrontVideo,
    target: lightRef,
    active: playing,
    fallback: clip?.tone ?? placeholderTone,
  });

  const soundFor = useCallback(
    (clipIndex: number, wantMuted: boolean) => wantMuted || Boolean(clips[clipIndex]?.audioLocked),
    [clips],
  );

  const startFront = useCallback(() => {
    const element = elementAt(front);
    if (!element) return;
    wantsPlayRef.current = true;
    element.muted = soundFor(index, muted);
    element.play().then(
      () => setNeedsTap(false),
      () => {
        wantsPlayRef.current = false;
        setPlaying(false);
        setNeedsTap(true);
      },
    );
  }, [elementAt, front, index, muted, soundFor]);

  const pauseAll = useCallback(() => {
    videoA.current?.pause();
    videoB.current?.pause();
  }, []);

  // Autoplay, unless the visitor asked for less motion or less data.
  useEffect(() => {
    if (!count) return;
    loadSlot(front, index, reducedMotion || saveData ? "none" : "metadata");
    if (reducedMotion || saveData) {
      pauseAll();
      wantsPlayRef.current = false;
      const timer = window.setTimeout(() => setNeedsTap(true), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(startFront, 0);
    return () => window.clearTimeout(timer);
    // Only re-run when the preference changes, not on every clip change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, reducedMotion, saveData]);

  // Pause off-screen, resume on return.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !count) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        const element = elementAt(front);
        if (!element) return;
        if (!entry.isIntersecting) element.pause();
        else if (wantsPlayRef.current && element.paused)
          element.play().catch(() => setNeedsTap(true));
      },
      { threshold: 0.15 },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [count, elementAt, front]);

  // Another video took over with sound: mute the reel and let it carry on.
  useEffect(() => {
    if (activeId && activeId !== PLAYER_ID && !muted) {
      const timer = window.setTimeout(() => {
        setMuted(true);
        if (videoA.current) videoA.current.muted = true;
        if (videoB.current) videoB.current.muted = true;
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [activeId, muted]);

  // Segment progress.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const element = elementAt(front);
      const fill = fillRefs.current[index];
      if (element && fill && element.duration) {
        fill.style.transform = `scaleX(${Math.min(1, element.currentTime / element.duration)})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [elementAt, front, index, playing]);

  const finishCrossfade = useCallback(
    (nextIndex: number, nextSlot: 0 | 1) => {
      const outgoing = elementAt(frontRef.current);
      frontRef.current = nextSlot;
      indexRef.current = nextIndex;
      preparedRef.current = false;
      outgoing?.pause();
      setFront(nextSlot);
      setIncoming(null);
      setIndex(nextIndex);
      fadingRef.current = false;
      fillRefs.current.forEach((fill, i) => {
        if (fill) fill.style.transform = i < nextIndex ? "scaleX(1)" : "scaleX(0)";
      });
    },
    [elementAt],
  );

  const advance = useCallback(
    (target?: number) => {
      if (count < 2 || fadingRef.current) return;
      const nextIndex = target ?? (indexRef.current + 1) % count;
      const backSlot: 0 | 1 = frontRef.current === 0 ? 1 : 0;
      const back = elementAt(backSlot);
      if (!back) return;
      fadingRef.current = true;
      loadSlot(backSlot, nextIndex, "auto");
      back.muted = soundFor(nextIndex, muted);
      try {
        back.currentTime = 0;
      } catch {
        // Not loaded yet; it starts at 0 anyway.
      }
      setIncoming(backSlot);
      back.play().catch(() => undefined);
      window.setTimeout(() => finishCrossfade(nextIndex, backSlot), CROSSFADE_MS);
    },
    [count, elementAt, finishCrossfade, loadSlot, muted, soundFor],
  );

  const onTimeUpdate = useCallback(
    (slot: 0 | 1) => {
      if (slot !== frontRef.current || count < 2 || fadingRef.current) return;
      const element = elementAt(slot);
      if (!element || element.paused || !element.duration) return;
      const remaining = element.duration - element.currentTime;
      if (remaining < PREPARE_NEXT_AT_S && !preparedRef.current) {
        preparedRef.current = true;
        loadSlot(slot === 0 ? 1 : 0, (indexRef.current + 1) % count, "auto");
      }
      if (remaining < CROSSFADE_MS / 1000 + 0.1) advance();
    },
    [advance, count, elementAt, loadSlot],
  );

  const togglePlay = () => {
    const element = elementAt(front);
    if (!element) return;
    if (playing) {
      wantsPlayRef.current = false;
      pauseAll();
    } else {
      startFront();
    }
  };

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    const element = elementAt(front);
    if (element) element.muted = soundFor(index, next);
    if (!next) {
      claim(PLAYER_ID);
      if (element?.paused) startFront();
    } else {
      release(PLAYER_ID);
    }
  };

  const jumpTo = (target: number) => {
    if (target === indexRef.current) {
      const element = elementAt(frontRef.current);
      if (element) element.currentTime = 0;
      if (!playing) startFront();
      return;
    }
    wantsPlayRef.current = true;
    advance(target);
  };

  if (!count) {
    return (
      <div className="w-full">
        <div className="frame-shell aspect-[9/16] w-full">
          <PlaceholderFrame
            kind="Showreel"
            reason="Approved clips play here"
            path="src/content/site.config.ts, hero.showreel"
          />
        </div>
        <div aria-hidden="true" className="mt-2 flex gap-1">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="relative h-6 flex-1">
              <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-bounce/15" />
            </span>
          ))}
        </div>
        <p className="mt-1 text-label font-medium text-scrim sm:text-ui">Showreel placeholder</p>
        <p className="text-label text-smoke">Clips appear once approved</p>
      </div>
    );
  }

  const opacityFor = (slot: 0 | 1) => (slot === front || slot === incoming ? 1 : 0);
  const zFor = (slot: 0 | 1) => (slot === incoming ? 2 : 1);
  const clipLocked = clip?.audioLocked;

  return (
    <div className="w-full">
      <div ref={frameRef} className="frame-shell aspect-[9/16] w-full">
        {clip?.poster ? (
          <Image
            src={clip.poster}
            alt=""
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 26rem, 48vw"
            className="object-cover"
          />
        ) : null}
        {([0, 1] as const).map((slot) => {
          if (count < 2 && slot === 1) return null;
          return (
            <video
              key={slot}
              ref={slot === 0 ? videoA : videoB}
              className="absolute inset-0 size-full object-cover transition-opacity ease-out"
              style={{
                opacity: opacityFor(slot),
                zIndex: zFor(slot),
                transitionDuration: `${CROSSFADE_MS}ms`,
              }}
              muted
              playsInline
              loop={count < 2}
              preload="none"
              tabIndex={-1}
              aria-hidden="true"
              onPlaying={() => {
                if (slot === front || slot === incoming) setPlaying(true);
              }}
              onPause={() => {
                if (slot === front && incoming === null) setPlaying(false);
              }}
              onTimeUpdate={() => onTimeUpdate(slot)}
              onEnded={() => {
                if (slot === frontRef.current) advance();
              }}
              onError={() => {
                if (slot === frontRef.current && count > 1) advance();
              }}
            />
          );
        })}

        {needsTap && !playing ? (
          <button
            type="button"
            onClick={() => {
              setNeedsTap(false);
              startFront();
            }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-duvetyne/30"
            aria-label="Play the showreel"
          >
            <span className="flex size-14 items-center justify-center bg-duvetyne/85 text-bounce sm:size-16">
              <PlayIcon width={24} height={24} />
            </span>
          </button>
        ) : (
          <div className="absolute bottom-1.5 right-1.5 z-10 flex gap-1 text-bounce sm:bottom-2 sm:right-2">
            <button
              type="button"
              onClick={togglePlay}
              className="flex size-9 items-center justify-center bg-duvetyne/70 hover:bg-duvetyne sm:size-10"
              aria-label={playing ? "Pause the showreel" : "Play the showreel"}
            >
              {playing ? <PauseIcon width={18} height={18} /> : <PlayIcon width={18} height={18} />}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              disabled={clipLocked}
              className="flex size-9 items-center justify-center bg-duvetyne/70 hover:bg-duvetyne disabled:text-smoke sm:size-10"
              aria-label={
                clipLocked
                  ? "Audio withheld for this clip"
                  : muted
                    ? "Turn showreel sound on"
                    : "Mute the showreel"
              }
              aria-pressed={!muted && !clipLocked}
            >
              {muted || clipLocked ? (
                <SoundOffIcon width={18} height={18} />
              ) : (
                <SoundOnIcon width={18} height={18} />
              )}
            </button>
          </div>
        )}
      </div>

      <div className="mt-2 flex gap-1" role="group" aria-label="Showreel clips">
        {clips.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => jumpTo(i)}
            className="group relative h-6 flex-1"
            aria-label={`Play clip ${i + 1} of ${count}: ${item.title}`}
            aria-current={i === index ? "true" : undefined}
          >
            <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-bounce/25 transition-colors group-hover:bg-bounce/50" />
            <span
              ref={(node) => {
                fillRefs.current[i] = node;
              }}
              className="absolute inset-x-0 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-bounce"
              style={{ transform: i < index ? "scaleX(1)" : "scaleX(0)" }}
            />
          </button>
        ))}
      </div>

      <p
        className="mt-1 line-clamp-2 text-label font-medium text-bounce sm:text-ui"
        aria-live="polite"
      >
        {clip.title}
      </p>
      <a
        href={`#work-${clip.id}`}
        className="text-label text-scrim underline decoration-bounce/30 underline-offset-4 hover:text-bounce hover:decoration-bounce"
      >
        Watch the full video
      </a>
    </div>
  );
}
