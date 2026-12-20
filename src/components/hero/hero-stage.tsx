"use client";

import { animate, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";
import { EqIcon, ExpandIcon, PauseIcon, PlayIcon, SoundOffIcon } from "@/components/icons";
import { Magnetic } from "@/components/motion/magnetic";
import { usePlayback } from "@/components/media/playback";
import { usePrefersReducedMotion, useSaveData } from "@/components/media/environment";
import { useTheater } from "@/components/theater/theater";
import { FootageLight } from "@/components/video/footage-light";
import { useVideo } from "@/components/video/use-video";
import { VideoSurface, FallbackArt } from "@/components/video/video-surface";

export interface HeroClip {
  id: string;
  title: string;
  tagline: string;
  categoryId: string;
  categoryLabel: string;
  src: string | null;
  poster: string | null;
  tone: string;
  audioLocked: boolean;
}

const PLAYER_ID = "hero";
/** Longest a clip stays on screen before the reel moves on. */
const CLIP_SECONDS = 6.5;
const PREPARE_AHEAD = 2.5;
/** Without a playable file, posters advance on this timer. */
const POSTER_SECONDS = 4.5;

export function HeroStage({
  headline,
  headlineLines,
  handle,
  tiktokUrl,
  clips,
}: {
  headline: string;
  headlineLines: string[];
  handle: string;
  tiktokUrl: string;
  clips: HeroClip[];
}) {
  const reducedMotion = usePrefersReducedMotion();
  const saveData = useSaveData();
  const { activeId, claim, release } = usePlayback();
  const theater = useTheater();

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const slotA = useRef<HTMLDivElement>(null);
  const slotB = useRef<HTMLDivElement>(null);
  const videoA = useRef<HTMLVideoElement>(null);
  const videoB = useRef<HTMLVideoElement>(null);
  const ctlA = useVideo(videoA);
  const ctlB = useVideo(videoB);

  const count = clips.length;
  const [slots, setSlots] = useState<[number, number]>([0, Math.min(1, Math.max(0, count - 1))]);
  const [front, setFront] = useState<0 | 1>(0);
  const [index, setIndex] = useState(0);
  const [prepared, setPrepared] = useState(false);
  const [muted, setMutedState] = useState(true);
  const frontRef = useRef<0 | 1>(0);
  const indexRef = useRef(0);
  const busyRef = useRef(false);
  const mutedRef = useRef(true);
  const pausedRef = useRef(false);
  const visibleRef = useRef(true);
  const clipStartedAt = useRef(0);
  const drag = useRef<{ x: number; y: number; axis: "x" | "y" | null } | null>(null);
  // True while another player (the film viewer) owns playback: the reel must not restart itself.
  const yieldRef = useRef(false);

  const ctl = useCallback((slot: 0 | 1) => (slot === 0 ? ctlA : ctlB), [ctlA, ctlB]);
  const videoEl = useCallback((slot: 0 | 1) => (slot === 0 ? videoA.current : videoB.current), []);
  const slotEl = useCallback((slot: 0 | 1) => (slot === 0 ? slotA.current : slotB.current), []);
  const getFrontVideo = useCallback(() => videoEl(frontRef.current), [videoEl]);

  const clip = clips[index];
  const frontCtl = front === 0 ? ctlA : ctlB;
  const autoplayAllowed = !reducedMotion && !saveData;
  const needsTap =
    count > 0 &&
    (!autoplayAllowed || frontCtl.status === "blocked") &&
    frontCtl.status !== "playing";
  const isPlaying = frontCtl.status === "playing";

  const categories = useMemo(() => {
    const seen = new Map<string, { id: string; label: string; first: number }>();
    clips.forEach((item, i) => {
      if (!seen.has(item.categoryId))
        seen.set(item.categoryId, { id: item.categoryId, label: item.categoryLabel, first: i });
    });
    return [...seen.values()];
  }, [clips]);

  const playFront = useCallback(
    (sound = !mutedRef.current) => {
      const slot = frontRef.current;
      const item = clips[indexRef.current];
      if (!item?.src || yieldRef.current) return;
      pausedRef.current = false;
      clipStartedAt.current = performance.now();
      void ctl(slot).play({ sound: sound && !item.audioLocked });
    },
    [clips, ctl],
  );

  /** Move to another clip. Slide for swipes and taps, dissolve for the automatic advance. */
  const goTo = useCallback(
    (target: number, direction: 1 | -1, kind: "slide" | "dissolve") => {
      if (count < 2 || busyRef.current || target === indexRef.current) return;
      busyRef.current = true;
      const from = frontRef.current;
      const to: 0 | 1 = from === 0 ? 1 : 0;
      flushSync(() => {
        setSlots((current) => {
          const next: [number, number] = [current[0], current[1]];
          next[to] = target;
          return next;
        });
      });
      const incoming = slotEl(to);
      const outgoing = slotEl(from);
      const item = clips[target];
      if (incoming) incoming.style.zIndex = "2";
      if (outgoing) outgoing.style.zIndex = "1";
      const element = videoEl(to);
      if (
        element &&
        item?.src &&
        !pausedRef.current &&
        visibleRef.current &&
        autoplayAllowed &&
        !yieldRef.current
      ) {
        try {
          if (element.readyState > 0) element.currentTime = 0;
        } catch {
          // fine
        }
        void ctl(to).play({ sound: !mutedRef.current && !item.audioLocked });
      }
      clipStartedAt.current = performance.now();

      const finish = () => {
        videoEl(from)?.pause();
        if (outgoing) {
          outgoing.style.transform = "";
          outgoing.style.opacity = "";
        }
        frontRef.current = to;
        indexRef.current = target;
        flushSync(() => {
          setFront(to);
          setIndex(target);
          setPrepared(false);
        });
        busyRef.current = false;
      };

      if (reducedMotion || !incoming || !outgoing) {
        finish();
        return;
      }
      if (kind === "slide") {
        void Promise.all([
          animate(
            incoming,
            { x: [`${direction * 100}%`, "0%"], opacity: [1, 1] },
            { type: "spring", stiffness: 210, damping: 30 },
          ),
          animate(
            outgoing,
            { x: ["0%", `${-direction * 32}%`], opacity: [1, 0.35] },
            { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          ),
        ]).then(finish);
      } else {
        void animate(
          incoming,
          { opacity: [0, 1], scale: [1.06, 1], x: ["0%", "0%"] },
          { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
        ).then(finish);
      }
    },
    [autoplayAllowed, clips, count, ctl, reducedMotion, slotEl, videoEl],
  );

  const step = useCallback(
    (direction: 1 | -1, kind: "slide" | "dissolve" = "slide") => {
      if (count < 2) return;
      goTo((indexRef.current + direction + count) % count, direction, kind);
    },
    [count, goTo],
  );

  // Start the reel (or wait for a tap when motion/data should be saved).
  useEffect(() => {
    if (!count || !autoplayAllowed) return;
    const timer = window.setTimeout(() => playFront(false), 0);
    return () => window.clearTimeout(timer);
    // Run once on mount and when the preference changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, autoplayAllowed]);

  // Clock: progress ring, preparing the next clip, advancing.
  useEffect(() => {
    if (!count) return;
    let frame = 0;
    const circumference = 2 * Math.PI * 21;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const element = videoEl(frontRef.current);
      const item = clips[indexRef.current];
      const hasVideo = Boolean(item?.src) && element && !element.error;
      let progress = 0;
      if (hasVideo && element && Number.isFinite(element.duration) && element.duration > 0) {
        const limit = Math.min(element.duration - 0.35, CLIP_SECONDS);
        progress = Math.min(1, element.currentTime / limit);
        if (!busyRef.current && !element.paused) {
          if (element.currentTime > limit - PREPARE_AHEAD && !prepared) setPrepared(true);
          if (element.currentTime >= limit) step(1, "dissolve");
        }
      } else if (
        !pausedRef.current &&
        visibleRef.current &&
        autoplayAllowed &&
        count > 1 &&
        !yieldRef.current
      ) {
        // No playable file (yet): posters advance on a timer, so the stage never sits still or black.
        const elapsed = (performance.now() - clipStartedAt.current) / 1000;
        progress = Math.min(1, elapsed / POSTER_SECONDS);
        if (elapsed >= POSTER_SECONDS && !busyRef.current) step(1, "dissolve");
      }
      if (ringRef.current)
        ringRef.current.style.strokeDashoffset = String(circumference * (1 - progress));
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoplayAllowed, clips, count, prepared, step, videoEl]);

  // If the front clip fails, skip it after a beat (its poster stays up meanwhile).
  useEffect(() => {
    if (frontCtl.status !== "error" && frontCtl.status !== "stalled") return;
    if (count < 2) return;
    const timer = window.setTimeout(() => step(1, "dissolve"), 1200);
    return () => window.clearTimeout(timer);
  }, [count, frontCtl.status, step]);

  // Pause off-screen; resume on return.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !count) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        const element = videoEl(frontRef.current);
        if (!element) return;
        if (!entry.isIntersecting) element.pause();
        else if (
          !pausedRef.current &&
          autoplayAllowed &&
          element.paused &&
          clips[indexRef.current]?.src
        )
          playFront();
      },
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [autoplayAllowed, clips, count, playFront, videoEl]);

  useEffect(() => {
    yieldRef.current = Boolean(activeId && activeId !== PLAYER_ID) || theater.isOpen;
  }, [activeId, theater.isOpen]);

  // Someone else started a video with sound (the film viewer): step aside.
  useEffect(() => {
    if (!activeId || activeId === PLAYER_ID) return;
    yieldRef.current = true;
    const element = videoEl(frontRef.current);
    if (!element) return;
    element.muted = true;
    element.pause();
    const timer = window.setTimeout(() => {
      mutedRef.current = true;
      setMutedState(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeId, videoEl]);

  // Resume when the film viewer closes.
  useEffect(() => {
    if (activeId || theater.isOpen) return;
    const element = videoEl(frontRef.current);
    if (
      element &&
      element.paused &&
      visibleRef.current &&
      !pausedRef.current &&
      autoplayAllowed &&
      clips[indexRef.current]?.src
    ) {
      const timer = window.setTimeout(() => playFront(false), 300);
      return () => window.clearTimeout(timer);
    }
  }, [activeId, autoplayAllowed, clips, playFront, theater.isOpen, videoEl]);

  const toggleSound = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMutedState(next);
    const element = videoEl(frontRef.current);
    const item = clips[indexRef.current];
    if (!element || !item) return;
    element.muted = next || item.audioLocked;
    if (!next) {
      claim(PLAYER_ID);
      if (element.paused) playFront(true);
    } else {
      release(PLAYER_ID);
    }
  };

  const togglePause = () => {
    const element = videoEl(frontRef.current);
    if (!element) return;
    if (element.paused || needsTap) {
      playFront();
    } else {
      pausedRef.current = true;
      element.pause();
    }
  };

  const openCurrent = () => {
    const item = clips[indexRef.current];
    if (!item) return;
    theater.open(item.id, frameRef.current?.getBoundingClientRect());
  };

  // Swipe sideways to change clips. Vertical drags scroll the page as normal.
  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.pointerType === "mouse") return;
    drag.current = { x: event.clientX, y: event.clientY, axis: null };
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.axis && Math.hypot(dx, dy) > 12)
      state.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    const current = slotEl(frontRef.current);
    if (state.axis === "x" && current && !busyRef.current)
      current.style.transform = `translateX(${dx * 0.35}px)`;
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    const state = drag.current;
    drag.current = null;
    const current = slotEl(frontRef.current);
    if (!state || state.axis !== "x") return;
    const dx = event.clientX - state.x;
    if (current) current.style.transform = "";
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1, "slide");
  };

  // Depth: the stage drifts and dims as you scroll away; on desktop it tilts toward the pointer.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const stageY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const dim = useTransform(scrollYProgress, [0, 0.8], [0, 0.7]);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateY = useSpring(tiltX, { stiffness: 120, damping: 20 });
  const rotateX = useSpring(tiltY, { stiffness: 120, damping: 20 });
  const lightX = useMotionValue(70);
  const lightY = useMotionValue(30);

  const onStagePointer = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    tiltX.set((px - 0.5) * 10);
    tiltY.set((0.5 - py) * 6);
    lightX.set(px * 100);
    lightY.set(py * 100);
  };
  const lightBackground = useTransform(
    [lightX, lightY],
    ([x, y]) =>
      `radial-gradient(38rem 28rem at ${x}% ${y}%, rgb(255 74 28 / 0.13), transparent 70%)`,
  );

  const prevIndex = count ? (index - 1 + count) % count : 0;
  const nextIndex = count ? (index + 1) % count : 0;

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate h-svh min-h-[38rem] overflow-hidden bg-set lg:min-h-[44rem]"
      onPointerMove={onStagePointer}
    >
      {/* Footage-lit room */}
      <FootageLight
        getVideo={getFrontVideo}
        active={isPlaying}
        tone={clip?.tone ?? "#3a2a24"}
        className="footage-light absolute inset-0 hidden size-full scale-125 opacity-80 lg:block"
      />
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 hidden lg:block"
        style={{ background: lightBackground }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-[radial-gradient(60%_70%_at_62%_50%,transparent,rgb(7_7_8/0.92))] lg:block"
      />

      {/* The reel. Phones: full-bleed. Desktop: a framed stage with neighbouring clips stacked behind. */}
      <motion.div
        className="absolute inset-0 lg:left-auto lg:right-[6vw] lg:top-1/2 lg:h-[min(80svh,52rem)] lg:w-auto lg:-translate-y-1/2 lg:[aspect-ratio:9/16] xl:right-[9vw]"
        style={reducedMotion ? undefined : { scale: stageScale, y: stageY }}
      >
        <motion.div
          className="relative h-full w-full lg:[transform-style:preserve-3d]"
          style={reducedMotion ? undefined : { rotateY, rotateX, transformPerspective: 1400 }}
        >
          {/* Neighbouring clips, layered behind (desktop) */}
          {count > 1 ? (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={`Previous clip: ${clips[prevIndex]?.title}`}
                className="absolute inset-0 hidden origin-right overflow-hidden opacity-45 transition-opacity duration-500 [transform:translateX(-58%)_scale(0.8)_rotateY(16deg)] hover:opacity-70 lg:block"
              >
                <DeckFace item={clips[prevIndex]} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={`Next clip: ${clips[nextIndex]?.title}`}
                className="absolute inset-0 hidden origin-left overflow-hidden opacity-45 transition-opacity duration-500 [transform:translateX(58%)_scale(0.8)_rotateY(-16deg)] hover:opacity-70 lg:block"
              >
                <DeckFace item={clips[nextIndex]} />
              </button>
            </>
          ) : null}

          <div
            ref={frameRef}
            className="gate-open absolute inset-0 overflow-hidden bg-lift lg:shadow-[0_50px_140px_-20px_rgb(0_0_0/0.85)] lg:ring-1 lg:ring-ivory/10"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{ touchAction: "pan-y" }}
          >
            {count ? (
              ([0, 1] as const).map((slot) => {
                const item = clips[slots[slot]];
                const control = slot === 0 ? ctlA : ctlB;
                if (!item || (slot === 1 && count < 2)) return null;
                return (
                  <div
                    key={slot}
                    ref={slot === 0 ? slotA : slotB}
                    className="absolute inset-0"
                    style={{ zIndex: slot === front ? 2 : 1 }}
                  >
                    <VideoSurface
                      videoRef={slot === 0 ? videoA : videoB}
                      id={`hero-${slot}`}
                      title={item.title}
                      tone={item.tone}
                      src={item.src}
                      poster={item.poster}
                      showVideo={control.hasFrame && control.status !== "error"}
                      preload={slot === front ? "auto" : prepared ? "auto" : "none"}
                      priority={slot === 0}
                    />
                  </div>
                );
              })
            ) : (
              <FallbackArt title="Shop With Luke" tone="#ff4a1c" />
            )}
            {/* Phone scrims for legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-40 bg-gradient-to-b from-black/70 to-transparent lg:hidden"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[62%] bg-gradient-to-t from-black via-black/65 to-transparent lg:hidden"
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[3] bg-black"
              style={{ opacity: reducedMotion ? 0 : dim }}
            />

            {needsTap ? (
              <button
                type="button"
                onClick={() => playFront(false)}
                className="absolute inset-0 z-[4] flex items-center justify-center"
                aria-label="Play the showreel"
              >
                <span className="flex size-20 items-center justify-center rounded-full bg-signal text-set shadow-[0_0_0_10px_rgb(255_74_28/0.18)]">
                  <PlayIcon width={30} height={30} />
                </span>
              </button>
            ) : null}
          </div>
        </motion.div>

        {/* Control rail */}
        <div className="absolute bottom-[calc(19.5rem+env(safe-area-inset-bottom))] right-[max(0.9rem,env(safe-area-inset-right))] z-[5] flex flex-col items-center gap-2.5 lg:-right-[4.75rem] lg:bottom-6">
          <RailButton
            label={
              clip?.audioLocked ? "Audio withheld for this clip" : muted ? "Turn sound on" : "Mute"
            }
            pressed={!muted}
            onClick={toggleSound}
            disabled={!clip?.src}
          >
            {muted || clip?.audioLocked ? <SoundOffIcon /> : <EqIcon live={isPlaying} />}
          </RailButton>
          <RailButton
            label={isPlaying ? "Pause the showreel" : "Play the showreel"}
            onClick={togglePause}
            disabled={!count}
          >
            <svg
              viewBox="0 0 48 48"
              className="absolute inset-0 size-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="21"
                fill="none"
                stroke="rgb(244 237 225 / 0.18)"
                strokeWidth="2"
              />
              <circle
                ref={ringRef}
                cx="24"
                cy="24"
                r="21"
                fill="none"
                stroke="var(--color-signal)"
                strokeWidth="2.5"
                strokeDasharray={2 * Math.PI * 21}
                strokeDashoffset={2 * Math.PI * 21}
              />
            </svg>
            {isPlaying ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
          </RailButton>
          <RailButton
            label={`Watch ${clip?.title ?? "this video"} full screen`}
            onClick={openCurrent}
            disabled={!count}
          >
            <ExpandIcon width={18} height={18} />
          </RailButton>
        </div>
      </motion.div>

      {/* Copy */}
      <motion.div
        className="pointer-events-none relative z-[6] flex h-full flex-col justify-end safe-x pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:max-w-[52vw] lg:justify-center lg:pb-0 lg:pl-[max(3.5rem,env(safe-area-inset-left))] lg:pr-0"
        style={reducedMotion ? undefined : { y: copyY }}
      >
        {/* Category chips: tap to jump the reel */}
        <div className="pointer-events-auto absolute inset-x-0 top-[calc(4.25rem+env(safe-area-inset-top))] flex gap-1.5 overflow-x-auto safe-x no-scrollbar lg:static lg:order-first lg:mb-8 lg:px-0">
          {categories.map((category) => {
            const active = clip?.categoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  if (active) return;
                  const target = category.first;
                  goTo(target, target > indexRef.current ? 1 : -1, "slide");
                }}
                aria-pressed={active}
                className={`relative h-9 shrink-0 rounded-full px-4 text-label font-medium transition-colors ${
                  active ? "text-set" : "glass text-ivory/85 hover:text-ivory"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="hero-chip"
                    className="absolute inset-0 rounded-full bg-ivory"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span className="relative">{category.label}</span>
              </button>
            );
          })}
        </div>

        {clip ? (
          <p
            className="mb-4 flex items-center gap-2 text-label text-ivory/85 lg:mb-6"
            aria-live="polite"
          >
            <span className="rec-dot shrink-0" aria-hidden="true" />
            <span className="font-medium">{clip.title}</span>
            <span className="hidden font-serif italic text-ash sm:inline">{clip.tagline}</span>
          </p>
        ) : null}

        <h1
          id="hero-title"
          className="type-mega text-[min(calc((100vw_-_2.5rem)/5.95),4.75rem)] lg:text-[min(calc(42vw/5.95),8rem)]"
        >
          <span className="sr-only">{headline}</span>
          <span aria-hidden="true">
            {headlineLines.map((line, lineIndex) => {
              const offset = headlineLines
                .slice(0, lineIndex)
                .reduce((total, previous) => total + previous.split(" ").length, 0);
              return (
                <span key={line} className="word-line whitespace-nowrap">
                  {line.split(" ").map((word, i) => (
                    <span
                      key={`${word}-${i}`}
                      className="word mr-[0.22em]"
                      style={{ "--i": offset + i } as CSSProperties}
                    >
                      {word}
                    </span>
                  ))}
                </span>
              );
            })}
          </span>
        </h1>

        <div className="fade-in-late pointer-events-auto mt-6 flex gap-2.5 lg:mt-10">
          <Magnetic className="block flex-1 lg:flex-none">
            <a
              href="#work"
              className="glass flex h-[3.25rem] items-center justify-center px-6 text-ui font-semibold text-ivory transition-colors hover:text-white"
            >
              Watch my work
            </a>
          </Magnetic>
          <Magnetic className="block flex-1 lg:flex-none">
            <a
              href="#contact"
              className="flex h-[3.25rem] items-center justify-center bg-signal px-6 text-ui font-semibold text-set shadow-[0_10px_40px_-10px_rgb(255_74_28/0.8)] transition-transform active:scale-[0.97]"
            >
              Work with me
            </a>
          </Magnetic>
        </div>
        <p className="fade-in-late pointer-events-auto mt-4 hidden text-label text-ash lg:block">
          Luciano, on TikTok as{" "}
          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ivory underline decoration-signal/60 underline-offset-4 hover:decoration-signal"
          >
            {handle}
          </a>
        </p>
      </motion.div>
    </section>
  );
}

function DeckFace({ item }: { item?: HeroClip }) {
  if (!item) return null;
  return item.poster ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.poster}
      alt=""
      loading="lazy"
      decoding="async"
      className="size-full object-cover"
    />
  ) : (
    <FallbackArt title={item.title} tone={item.tone} />
  );
}

function RailButton({
  label,
  onClick,
  disabled,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      className="glass relative flex size-12 items-center justify-center rounded-full text-ivory transition-transform duration-200 hover:scale-105 active:scale-90 disabled:opacity-40"
    >
      {children}
    </button>
  );
}
