"use client";

import { useRef, type CSSProperties } from "react";
import { Showreel, type ShowreelClip } from "@/components/media/showreel";

export function Hero({
  intro,
  name,
  handle,
  tiktokUrl,
  clips,
  placeholderTone,
}: {
  intro: string;
  name: string;
  handle: string;
  tiktokUrl: string;
  clips: ShowreelClip[];
  placeholderTone: string;
}) {
  const lightRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={lightRef}
      id="top"
      data-ambient
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
      style={{ "--ambient": clips[0]?.tone ?? placeholderTone } as CSSProperties}
    >
      {/* Light spilling from the reel onto the set */}
      <div
        aria-hidden="true"
        className="ambient-glow absolute left-[76%] top-[34%] -z-10 aspect-square w-[150vw] -translate-x-1/2 -translate-y-1/2 opacity-55 lg:left-1/2 lg:top-[44%] lg:w-[min(110vw,95rem)] lg:opacity-60"
      />

      <h1 id="hero-title" className="sr-only">
        I turn products into content worth watching.
      </h1>

      <div className="mx-auto max-w-[90rem] px-5 pb-16 pt-[5.25rem] sm:px-8 lg:px-14 lg:pb-14 lg:pt-24">
        <div className="hero-grid">
          <div className="hero-line hero-a" aria-hidden="true">
            <p className="type-hero">
              <span className="block">I turn</span>
              <span className="block">products</span>
            </p>
          </div>

          <div className="hero-reel">
            <Showreel clips={clips} lightRef={lightRef} placeholderTone={placeholderTone} />
          </div>

          <div className="hero-line hero-b" aria-hidden="true">
            <p className="type-hero">
              <span className="block">into</span>
              <span className="block">content</span>
              <span className="block">worth</span>
              <span className="block">watching.</span>
            </p>
          </div>

          <div className="hero-intro">
            <p className="max-w-[36ch] font-serif text-read text-bounce/90 sm:text-lede">{intro}</p>
            <p className="mt-3 text-label text-scrim">
              {name} on TikTok:{" "}
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-bounce underline decoration-bounce/30 underline-offset-4 hover:decoration-bounce"
              >
                {handle}
              </a>
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="#work"
                className="inline-flex h-12 items-center border border-bounce/35 px-5 text-ui font-medium text-bounce transition-colors hover:border-bounce"
              >
                Watch my work
              </a>
              <a
                href="#contact"
                className="inline-flex h-12 items-center bg-bounce px-5 text-ui font-medium text-duvetyne transition-colors hover:bg-white"
              >
                Work with me
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
