"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronIcon, PlayIcon } from "@/components/icons";
import { useInquiryIntent } from "@/components/inquiry-context";
import { RevealTitle } from "@/components/motion/reveal-title";
import { useTheater } from "@/components/theater/theater";
import { useVideo } from "@/components/video/use-video";
import { VideoSurface } from "@/components/video/video-surface";
import type { InquiryTypeId } from "@/content/types";

export interface ServiceExample {
  id: string;
  title: string;
  previewSrc: string | null;
  poster: string | null;
  tone: string;
}

export interface ServiceItem {
  name: string;
  description: string;
  inquiryType: InquiryTypeId;
  example?: ServiceExample;
}

export interface ServiceGroupView {
  title: string;
  description: string;
  services: ServiceItem[];
}

function ExampleClip({
  example,
  active,
  className = "",
}: {
  example: ServiceExample;
  active: boolean;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const control = useVideo(videoRef);
  const { play, pause } = control;
  useEffect(() => {
    if (!example.previewSrc) return;
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      void play({ sound: false });
    else pause();
  }, [active, example.previewSrc, pause, play]);
  return (
    <div className={`relative aspect-[9/16] overflow-hidden bg-lift ${className}`}>
      <VideoSurface
        videoRef={videoRef}
        id={`service-${example.id}`}
        title={example.title}
        tone={example.tone}
        src={example.previewSrc}
        poster={example.poster}
        showVideo={control.hasFrame && control.status !== "error"}
        loop
      />
    </div>
  );
}

export function Services({
  title,
  standfirst,
  groups,
}: {
  title: string;
  standfirst: string;
  groups: ServiceGroupView[];
}) {
  const { setCollaborationType } = useInquiryIntent();
  const theater = useTheater();
  const [open, setOpen] = useState<string | null>(null);
  const [hovered, setHovered] = useState<ServiceItem | null>(null);

  // Desktop: a preview frame trails the pointer over the list.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const followX = useSpring(x, { stiffness: 180, damping: 22 });
  const followY = useSpring(y, { stiffness: 180, damping: 22 });
  const onListPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    x.set(event.clientX + 28);
    y.set(event.clientY - 120);
  };

  const ask = (type: InquiryTypeId) => {
    setCollaborationType(type);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="services" aria-labelledby="services-title" className="relative py-16 lg:py-36">
      <div className="mx-auto max-w-[90rem] safe-x lg:px-14">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <RevealTitle id="services-title" text={title} className="type-title" />
            <div className="mt-6">
              <p className="max-w-[40ch] font-serif text-lede text-ivory/80">{standfirst}</p>
              <a
                href="#contact"
                className="mt-6 inline-flex h-12 items-center bg-signal px-5 text-ui font-semibold text-set transition-transform active:scale-[0.97]"
              >
                Request a quote
              </a>
            </div>
          </div>

          <div
            className="grid gap-12 lg:col-span-7 lg:col-start-6 lg:gap-14"
            onPointerMove={onListPointer}
            onPointerLeave={() => setHovered(null)}
          >
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="text-ui font-semibold text-ivory">{group.title}</h3>
                <p className="mt-1 font-serif text-label italic text-ash">{group.description}</p>
                <ul className="mt-4 border-t border-ivory/10">
                  {group.services.map((service) => {
                    const key = `${group.title}:${service.name}`;
                    const expanded = open === key;
                    return (
                      <li key={key} className="border-b border-ivory/10">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setOpen(expanded ? null : key)}
                          onPointerEnter={(event) =>
                            event.pointerType === "mouse" && setHovered(service)
                          }
                          className="group flex w-full items-center justify-between gap-4 py-4 text-left"
                        >
                          <span className="text-[1.3rem] font-[650] leading-tight text-ivory [font-variation-settings:'wdth'_84] transition-[font-variation-settings,color] duration-300 group-hover:text-signal lg:group-hover:[font-variation-settings:'wdth'_96]">
                            {service.name}
                          </span>
                          <ChevronIcon
                            width={18}
                            height={18}
                            className={`shrink-0 text-ash transition-transform duration-300 ${expanded ? "rotate-90 text-signal" : ""}`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {expanded ? (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="flex gap-4 pb-5">
                                {service.example ? (
                                  <button
                                    type="button"
                                    onClick={(event) =>
                                      theater.open(
                                        service.example!.id,
                                        event.currentTarget.getBoundingClientRect(),
                                      )
                                    }
                                    className="group relative w-24 shrink-0"
                                    aria-label={`Watch ${service.example.title}`}
                                  >
                                    <ExampleClip example={service.example} active={expanded} />
                                    <span className="absolute bottom-2 right-2 flex size-8 items-center justify-center rounded-full bg-signal text-set">
                                      <PlayIcon width={14} height={14} />
                                    </span>
                                  </button>
                                ) : null}
                                <div className="min-w-0">
                                  <p className="font-serif text-read text-ivory/85">
                                    {service.description}
                                  </p>
                                  {service.example ? (
                                    <p className="mt-2 text-label text-ash">
                                      Example: {service.example.title}
                                    </p>
                                  ) : null}
                                  <button
                                    type="button"
                                    onClick={() => ask(service.inquiryType)}
                                    className="mt-4 inline-flex h-10 items-center border border-signal/70 px-4 text-label font-semibold text-signal hover:bg-signal hover:text-set"
                                  >
                                    Ask about this
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating proof clip (desktop pointer only) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden w-40 lg:block"
        style={{ x: followX, y: followY }}
      >
        <AnimatePresence>
          {hovered?.example ? (
            <motion.div
              key={hovered.example.id}
              initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="shadow-[0_30px_80px_rgb(0_0_0/0.6)] ring-1 ring-ivory/15"
            >
              <ExampleClip example={hovered.example} active />
              <p className="bg-set px-2 py-1.5 text-micro text-ivory/80">{hovered.example.title}</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
