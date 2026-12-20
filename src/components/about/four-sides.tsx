"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  CreatorIcon,
  DemonstratorIcon,
  GamerIcon,
  MusicianIcon,
  PlayIcon,
} from "@/components/icons";
import { RevealTitle } from "@/components/motion/reveal-title";
import { useTheater } from "@/components/theater/theater";
import { useVideo } from "@/components/video/use-video";
import { VideoSurface } from "@/components/video/video-surface";
import type { ModeIcon } from "@/content/types";

export interface ModeView {
  id: ModeIcon;
  label: string;
  line: string;
  detail: string;
  example?: {
    id: string;
    title: string;
    previewSrc: string | null;
    poster: string | null;
    tone: string;
  };
}

const ICONS: Record<
  ModeIcon,
  (props: { className?: string; width?: number; height?: number }) => ReactNode
> = {
  creator: CreatorIcon,
  musician: MusicianIcon,
  gamer: GamerIcon,
  demonstrator: DemonstratorIcon,
};

function ModeClip({ example }: { example: NonNullable<ModeView["example"]> }) {
  const theater = useTheater();
  const videoRef = useRef<HTMLVideoElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const control = useVideo(videoRef);
  const { play } = control;
  useEffect(() => {
    if (!example.previewSrc || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const element = buttonRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void play({ sound: false });
      else videoRef.current?.pause();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [example.previewSrc, play]);
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => theater.open(example.id, buttonRef.current?.getBoundingClientRect())}
      className="group relative block aspect-[9/16] w-full overflow-hidden bg-lift"
      aria-label={`Watch ${example.title}`}
    >
      <VideoSurface
        videoRef={videoRef}
        id={`mode-${example.id}`}
        title={example.title}
        tone={example.tone}
        src={example.previewSrc}
        poster={example.poster}
        showVideo={control.hasFrame && control.status !== "error"}
        loop
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent"
      />
      <span className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-left text-micro text-ivory/90">
        <span className="line-clamp-2">{example.title}</span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-signal text-set transition-transform group-hover:scale-110">
          <PlayIcon width={15} height={15} />
        </span>
      </span>
    </button>
  );
}

export function FourSides({
  title,
  standfirst,
  modes,
  facts,
  portrait,
}: {
  title: string;
  standfirst: string;
  modes: ModeView[];
  facts: { term: string; detail: string }[];
  portrait: { src: string; alt: string } | null;
}) {
  const [active, setActive] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const mode = modes[active];
  const Icon = ICONS[mode.id];

  const select = (index: number) => setActive((index + modes.length) % modes.length);

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") swipe.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) select(active + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden py-16 lg:py-36"
    >
      <div className="mx-auto max-w-[90rem] safe-x lg:px-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <RevealTitle id="about-title" text={title} className="type-title lg:col-span-7" />
          <p className="max-w-[36ch] font-serif text-lede text-ivory/80 lg:col-span-5 lg:pb-3">
            {standfirst}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Sides of Luke"
          className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 no-scrollbar lg:mx-0 lg:mt-14 lg:px-0"
        >
          {modes.map((item, i) => {
            const TabIcon = ICONS[item.id];
            const selected = i === active;
            return (
              <button
                key={item.id}
                id={`mode-tab-${item.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls="mode-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") select(active + 1);
                  if (event.key === "ArrowLeft") select(active - 1);
                }}
                className={`relative flex h-12 shrink-0 items-center gap-2.5 rounded-full px-5 text-ui font-semibold transition-colors ${
                  selected
                    ? "text-set"
                    : "border border-ivory/15 text-ivory/80 hover:border-ivory/40 hover:text-ivory"
                }`}
              >
                {selected ? (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-full bg-ivory"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <TabIcon className="relative" width={18} height={18} />
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div
          id="mode-panel"
          role="tabpanel"
          aria-labelledby={`mode-tab-${mode.id}`}
          className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-center lg:gap-10"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          style={{ touchAction: "pan-y" }}
        >
          <div className="relative min-h-[17rem] lg:col-span-8 lg:min-h-[22rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode.id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
              >
                <motion.span
                  className="inline-flex size-16 items-center justify-center rounded-full bg-signal text-set"
                  initial={{ scale: 0.5, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 14 }}
                  aria-hidden="true"
                >
                  <Icon width={30} height={30} />
                </motion.span>
                <p className="type-mega mt-6 max-w-[14ch] text-[clamp(2.5rem,11vw,6rem)]">
                  {mode.line}
                </p>
                <p className="mt-5 max-w-[44ch] font-serif text-lede text-ivory/80">
                  {mode.detail}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-6 flex gap-1.5 lg:hidden" aria-hidden="true">
              {modes.map((item, i) => (
                <span
                  key={item.id}
                  className={`h-1 rounded-full transition-all duration-300 ${i === active ? "w-8 bg-signal" : "w-3 bg-ivory/25"}`}
                />
              ))}
            </div>
          </div>
          {mode.example ? (
            <div className="w-[52%] max-w-[15rem] lg:col-span-3 lg:col-start-10 lg:w-auto lg:max-w-none">
              <ModeClip key={mode.example.id} example={mode.example} />
            </div>
          ) : null}
        </div>

        {/* Spec sheet */}
        <div className="mt-20 grid gap-10 lg:grid-cols-12">
          {portrait ? (
            <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden bg-lift lg:col-span-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portrait.src}
                alt={portrait.alt}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </div>
          ) : null}
          <div className={portrait ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-12"}>
            <p className="text-label font-semibold text-signal">Spec sheet</p>
            <dl
              className={`mt-4 grid border-t border-ivory/10 ${portrait ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}
            >
              {facts.map((fact) => (
                <div key={fact.term} className="border-b border-ivory/10 py-4 sm:pr-6">
                  <dt className="text-label text-ash">{fact.term}</dt>
                  <dd className="mt-1 text-ui text-ivory">{fact.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
