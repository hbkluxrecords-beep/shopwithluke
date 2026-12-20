"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PlayIcon } from "@/components/icons";
import { usePrefersReducedMotion, useSaveData } from "@/components/media/environment";
import { Letterbox } from "@/components/motion/letterbox";
import { Magnetic } from "@/components/motion/magnetic";
import { RevealTitle } from "@/components/motion/reveal-title";
import { useTheater } from "@/components/theater/theater";
import { useVideo } from "@/components/video/use-video";
import { VideoSurface } from "@/components/video/video-surface";

export interface GalleryFilm {
  id: string;
  title: string;
  tagline: string;
  roles: string;
  approach: string;
  categoryIds: string[];
  categoryLabel: string;
  previewSrc: string | null;
  poster: string | null;
  tone: string;
}

type Composition = "full" | "offset-right" | "offset-left" | "pair" | "quote";
const SEQUENCE: Composition[] = ["full", "offset-right", "offset-left", "pair", "quote"];

type Row = { kind: Composition; films: GalleryFilm[] };

/** Lays films out in a repeating editorial rhythm, so no two neighbours look alike. */
function compose(films: GalleryFilm[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  let step = 0;
  while (i < films.length) {
    const kind = SEQUENCE[step % SEQUENCE.length];
    if (kind === "pair") {
      if (i + 1 < films.length) {
        rows.push({ kind, films: [films[i], films[i + 1]] });
        i += 2;
      } else {
        rows.push({ kind: "offset-right", films: [films[i]] });
        i += 1;
      }
    } else {
      rows.push({ kind, films: [films[i]] });
      i += 1;
    }
    step += 1;
  }
  return rows;
}

/** A film frame: poster first, a silent preview while it's the one in view, tap to open the viewer. */
function FilmFrame({
  film,
  active,
  onHover,
  onVisibility,
  className = "",
  aspect = "aspect-[9/16]",
  priority = false,
}: {
  film: GalleryFilm;
  active: boolean;
  onHover: (id: string | null) => void;
  onVisibility: (id: string, ratio: number) => void;
  className?: string;
  aspect?: string;
  priority?: boolean;
}) {
  const theater = useTheater();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const control = useVideo(videoRef);
  const { play, pause } = control;

  useEffect(() => {
    const element = buttonRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => onVisibility(film.id, entry.intersectionRatio),
      {
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      onVisibility(film.id, 0);
    };
  }, [film.id, onVisibility]);

  useEffect(() => {
    if (!film.previewSrc) return;
    const element = videoRef.current;
    if (!element) return;
    if (active && !theater.isOpen) {
      if (element.paused) void play({ sound: false });
    } else if (!element.paused) {
      pause();
    }
  }, [active, film.previewSrc, pause, play, theater.isOpen]);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => theater.open(film.id, buttonRef.current?.getBoundingClientRect())}
      onPointerEnter={(event) => event.pointerType === "mouse" && onHover(film.id)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onHover(null)}
      className={`group relative block w-full overflow-hidden bg-lift text-left ${aspect} ${className}`}
      aria-label={`Watch ${film.title}`}
    >
      <VideoSurface
        videoRef={videoRef}
        id={`tile-${film.id}`}
        title={film.title}
        tone={film.tone}
        src={film.previewSrc}
        poster={film.poster}
        showVideo={control.hasFrame && control.status !== "error"}
        loop
        priority={priority}
        className="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent"
      />
      <span className="absolute bottom-4 right-4 flex items-center gap-2">
        <span className="hidden text-label font-medium text-ivory/90 sm:inline">Watch</span>
        <Magnetic strength={0.4}>
          <span className="flex size-14 items-center justify-center rounded-full bg-signal text-set shadow-[0_8px_30px_-6px_rgb(255_74_28/0.8)] transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
            <PlayIcon width={22} height={22} />
          </span>
        </Magnetic>
      </span>
      {active && control.status === "playing" ? (
        <span className="absolute left-4 top-4 flex items-center gap-2 text-micro font-medium text-ivory/90">
          <span className="rec-dot" aria-hidden="true" /> Preview
        </span>
      ) : null}
    </button>
  );
}

function Meta({
  film,
  large = false,
  className = "",
}: {
  film: GalleryFilm;
  large?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-label text-signal">{film.categoryLabel}</p>
      <h3
        className={`type-poster mt-2 ${large ? "text-[clamp(2.4rem,9vw,4.75rem)]" : "text-[clamp(1.9rem,7vw,2.75rem)]"}`}
      >
        {film.title}
      </h3>
      <p className={`mt-2 font-serif italic text-ivory/85 ${large ? "text-lede" : "text-read"}`}>
        {film.tagline}
      </p>
      <p className="mt-3 text-label text-ash">{film.roles}</p>
      {large ? (
        <p className="mt-3 max-w-[46ch] font-serif text-read text-ivory/75">{film.approach}</p>
      ) : null}
    </div>
  );
}

export function NowShowing({
  title,
  standfirst,
  films,
  categories,
}: {
  title: string;
  standfirst: string;
  films: GalleryFilm[];
  categories: { id: string; label: string }[];
}) {
  const reducedMotion = usePrefersReducedMotion();
  const saveData = useSaveData();
  const [filter, setFilter] = useState<string>("all");
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [hovered, setHovered] = useState<string | null>(null);

  const onVisibility = useCallback((id: string, ratio: number) => {
    setRatios((current) => (current[id] === ratio ? current : { ...current, [id]: ratio }));
  }, []);

  const tabs = useMemo(
    () => [
      { id: "all", label: "All", count: films.length },
      ...categories
        .map((category) => ({
          ...category,
          count: films.filter((film) => film.categoryIds.includes(category.id)).length,
        }))
        .filter((category) => category.count > 0),
    ],
    [categories, films],
  );

  const visible = films.filter((film) => filter === "all" || film.categoryIds.includes(filter));
  const rows = compose(visible);

  // Only one silent preview at a time: the hovered film, else the most visible one.
  const autoPreview = !reducedMotion && !saveData;
  let activeId: string | null = hovered;
  if (!activeId && autoPreview) {
    let best = 0.55;
    for (const film of visible) {
      const ratio = ratios[film.id] ?? 0;
      if (ratio > best) {
        best = ratio;
        activeId = film.id;
      }
    }
  }

  const frameProps = (film: GalleryFilm) => ({
    film,
    active: activeId === film.id,
    onHover: setHovered,
    onVisibility,
  });

  return (
    <section id="work" aria-labelledby="work-title" className="relative py-16 lg:py-36">
      <div className="mx-auto max-w-[90rem] safe-x lg:px-14">
        <RevealTitle
          id="work-title"
          text={title}
          className="type-title text-[clamp(3.4rem,17vw,6.5rem)] lg:text-[clamp(7rem,13vw,13rem)] lg:leading-[0.8]"
        />
        <p className="mt-5 max-w-[40ch] font-serif text-lede text-ivory/80 lg:mt-8">{standfirst}</p>

        <div
          role="group"
          aria-label="Filter by category"
          className="sticky top-[calc(3.75rem+env(safe-area-inset-top))] z-20 -mx-5 mt-10 flex gap-1 overflow-x-auto bg-set/85 px-5 py-3 backdrop-blur-md no-scrollbar lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none"
        >
          {tabs.map((tab) => {
            const active = tab.id === filter;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`relative flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-ui font-medium transition-colors ${
                  active ? "text-set" : "text-ivory/75 hover:text-ivory"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="work-filter"
                    className="absolute inset-0 rounded-full bg-signal"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span className="relative">{tab.label}</span>
                <span
                  className={`relative text-micro tabular-nums ${active ? "text-set/70" : "text-ash"}`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <LayoutGroup>
          <motion.div layout className="mt-10 flex flex-col gap-20 lg:mt-16 lg:gap-32">
            <AnimatePresence mode="popLayout" initial={false}>
              {rows.map((row) => {
                const key = row.films.map((film) => film.id).join("+");
                return (
                  <motion.div
                    key={key}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {row.kind === "full" ? (
                      <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
                        <Letterbox className="-mx-5 lg:col-span-4 lg:col-start-2 lg:mx-0">
                          <FilmFrame
                            {...frameProps(row.films[0])}
                            priority
                            className="max-h-[88svh] lg:max-h-none"
                          />
                        </Letterbox>
                        <Meta
                          film={row.films[0]}
                          large
                          className="lg:col-span-6 lg:col-start-7 lg:pb-16"
                        />
                      </div>
                    ) : null}

                    {row.kind === "offset-right" ? (
                      <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
                        <Letterbox className="ml-auto w-[76%] lg:order-2 lg:col-span-4 lg:col-start-8 lg:w-auto">
                          <FilmFrame {...frameProps(row.films[0])} />
                        </Letterbox>
                        <Meta
                          film={row.films[0]}
                          className="lg:order-1 lg:col-span-5 lg:col-start-2 lg:pb-16"
                        />
                      </div>
                    ) : null}

                    {row.kind === "offset-left" ? (
                      <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
                        <Letterbox className="w-[76%] lg:col-span-4 lg:col-start-2 lg:w-auto">
                          <FilmFrame {...frameProps(row.films[0])} />
                        </Letterbox>
                        <Meta
                          film={row.films[0]}
                          className="lg:col-span-5 lg:col-start-7 lg:pb-16"
                        />
                      </div>
                    ) : null}

                    {row.kind === "pair" ? (
                      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-12 lg:gap-10">
                        {row.films.map((film, i) => (
                          <div
                            key={film.id}
                            className={
                              i === 0
                                ? "lg:col-span-4 lg:col-start-2"
                                : "mt-16 lg:col-span-4 lg:col-start-7 lg:mt-40"
                            }
                          >
                            <Letterbox>
                              <FilmFrame {...frameProps(film)} />
                            </Letterbox>
                            <Meta film={film} className="mt-4" />
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {row.kind === "quote" ? (
                      <div className="relative grid lg:grid-cols-12 lg:items-center">
                        <Letterbox className="-mx-5 lg:order-2 lg:col-span-5 lg:col-start-8 lg:mx-0">
                          <FilmFrame
                            {...frameProps(row.films[0])}
                            aspect="aspect-[4/5] lg:aspect-[9/16]"
                          />
                        </Letterbox>
                        <div className="relative z-10 -mt-24 lg:order-1 lg:col-span-7 lg:col-start-1 lg:mt-0 lg:pr-10">
                          <p className="font-serif text-[clamp(2.1rem,8.5vw,4.6rem)] italic leading-[1.02] text-ivory [text-shadow:0_2px_30px_rgb(0_0_0/0.6)]">
                            {row.films[0].approach.split(". ")[0]}.
                          </p>
                          <Meta film={row.films[0]} className="mt-6" />
                        </div>
                      </div>
                    ) : null}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      </div>
    </section>
  );
}
