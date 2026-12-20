"use client";

import { animate } from "motion/react";
import { useRef, useState } from "react";
import { Counter } from "@/components/counter";
import { useEvidence } from "@/components/evidence/evidence-context";
import { ArrowUpRightIcon, FlipIcon, ReceiptIcon } from "@/components/icons";
import { RevealTitle } from "@/components/motion/reveal-title";
import type { Figure, HistoricalResult, SiteConfig } from "@/content/types";

/** Ring that fills and ticks when its number locks in. */
function AchievementMark({ on }: { on: boolean }) {
  const circumference = 2 * Math.PI * 17;
  return (
    <span
      className="relative inline-flex size-11 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <svg viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90">
        <circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          stroke="rgb(244 237 225 / 0.14)"
          strokeWidth="2"
        />
        <circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={on ? 0 : circumference}
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <svg viewBox="0 0 24 24" className="relative size-5">
        <path
          d="M6 12.5l4 4 8-9"
          fill="none"
          stroke={on ? "var(--color-signal)" : "rgb(244 237 225 / 0.25)"}
          strokeWidth="2.2"
          strokeLinecap="square"
          strokeDasharray="20"
          strokeDashoffset={on ? 0 : 20}
          style={{
            transition: "stroke-dashoffset 0.5s 0.5s cubic-bezier(0.22,1,0.36,1), stroke 0.3s 0.5s",
          }}
        />
      </svg>
      <svg
        viewBox="0 0 44 44"
        className={`burst absolute -inset-3 size-[calc(100%+1.5rem)] ${on ? "is-on" : ""}`}
      >
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          const x1 = 22 + Math.cos(angle) * 15;
          const y1 = 22 + Math.sin(angle) * 15;
          const x2 = 22 + Math.cos(angle) * 21;
          const y2 = 22 + Math.sin(angle) * 21;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--color-signal)"
              strokeWidth="1.6"
              style={{ animationDelay: "0.85s" }}
            />
          );
        })}
      </svg>
    </span>
  );
}

function Supporting({ figures }: { figures: Figure[] }) {
  return (
    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3">
      {figures.map((figure) => (
        <div key={figure.label} className="border-l-2 border-signal/70 pl-3">
          <dt className="sr-only">{figure.label}</dt>
          <dd className="type-score text-[min(8cqi,2.75rem)] text-ivory">
            <Counter figure={figure} />
          </dd>
          <dd className="mt-1 text-label text-ash">{figure.label}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One achievement. The front shows the number; flip it for the screenshot behind it. */
function Plate({
  item,
  tag,
  size,
  className = "",
}: {
  item: HistoricalResult;
  tag: string;
  size: "hero" | "standard";
  className?: string;
}) {
  const { find, open } = useEvidence();
  const shot = find(item.evidenceId);
  const cardRef = useRef<HTMLDivElement>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const flip = (next: boolean) => {
    setFlipped(next);
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.style.transform = next ? "rotateY(180deg)" : "rotateY(0deg)";
      return;
    }
    void animate(
      card,
      { rotateY: next ? 180 : 0 },
      { type: "spring", stiffness: 140, damping: 18 },
    );
  };

  return (
    <article
      className={`flip-scene @container ${className}`}
      aria-label={`${item.kicker}: ${item.primary.label}`}
    >
      <div ref={cardRef} className="flip-card relative grid">
        {/* Front */}
        <div
          className={`flip-face relative col-start-1 row-start-1 overflow-hidden border border-ivory/10 bg-lift/80 p-5 sm:p-7 ${
            flipped ? "pointer-events-none" : ""
          }`}
          aria-hidden={flipped}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full transition-opacity duration-1000"
            style={{
              background: "radial-gradient(closest-side, rgb(255 74 28 / 0.22), transparent)",
              opacity: unlocked ? 1 : 0,
            }}
          />
          <div className="relative flex items-center gap-3">
            <AchievementMark on={unlocked} />
            <div>
              <p className="text-ui font-semibold text-ivory">{item.kicker}</p>
              <p className="text-micro text-ash">{tag}</p>
            </div>
          </div>
          <p
            className={`type-score relative mt-6 text-ivory ${
              size === "hero" ? "text-[min(15.5cqi,8.5rem)]" : "text-[min(15cqi,6.5rem)]"
            }`}
          >
            <Counter figure={item.primary} onDone={() => setUnlocked(true)} />
          </p>
          <p className="relative mt-2 font-serif text-lede italic text-ivory/90">
            {item.primary.label}
          </p>
          {item.period ? (
            <p className="relative mt-1 text-label text-ash">Reporting period: {item.period}</p>
          ) : null}
          {item.supporting?.length ? <Supporting figures={item.supporting} /> : null}
          <p className="relative mt-5 max-w-[44ch] text-label text-ash">{item.context}</p>
          {shot ? (
            <button
              type="button"
              onClick={() => flip(true)}
              className="relative mt-6 inline-flex h-11 items-center gap-2 border border-ivory/20 px-4 text-ui font-medium text-ivory transition-colors hover:border-signal hover:text-signal"
            >
              <FlipIcon width={18} height={18} /> Flip for the receipt
            </button>
          ) : null}
        </div>

        {/* Back */}
        <div
          className={`flip-face absolute inset-0 flex flex-col border border-signal/40 bg-raise p-5 [transform:rotateY(180deg)] sm:p-7 ${
            flipped ? "" : "pointer-events-none"
          }`}
          aria-hidden={!flipped}
        >
          <p className="flex items-center gap-2 text-ui font-semibold">
            <ReceiptIcon width={18} height={18} className="text-signal" /> The receipt
          </p>
          <div className="mt-4 flex min-h-0 flex-1 items-center gap-5">
            <button
              type="button"
              onClick={() => shot && open(shot.id)}
              className="relative aspect-[9/19.5] h-full max-h-full shrink-0 overflow-hidden bg-lift ring-1 ring-ivory/10"
              aria-label={`Open screenshot full size: ${shot?.title ?? ""}`}
              tabIndex={flipped ? 0 : -1}
            >
              {shot?.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={shot.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover object-top"
                />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-1 p-3 text-center text-micro text-ash">
                  <ReceiptIcon width={22} height={22} />
                  Screenshot coming soon
                </span>
              )}
            </button>
            <div className="min-w-0">
              <p className="type-poster text-[1.6rem]">{shot?.title}</p>
              <p className="mt-2 font-serif text-label text-ivory/80">{shot?.caption}</p>
              <div className="mt-5 flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => shot && open(shot.id)}
                  tabIndex={flipped ? 0 : -1}
                  className="inline-flex h-11 items-center gap-2 bg-signal px-4 text-ui font-semibold text-set"
                >
                  Open full size <ArrowUpRightIcon width={16} height={16} />
                </button>
                <button
                  type="button"
                  onClick={() => flip(false)}
                  tabIndex={flipped ? 0 : -1}
                  className="inline-flex h-11 items-center gap-2 px-1 text-ui text-ash hover:text-ivory"
                >
                  <FlipIcon width={16} height={16} /> Flip back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Receipts({
  results,
  followers,
}: {
  results: SiteConfig["results"];
  followers: SiteConfig["creator"]["followers"];
}) {
  const [first, second, third] = results.items;
  const [followersLocked, setFollowersLocked] = useState(false);

  return (
    <section
      id="results"
      aria-labelledby="results-title"
      className="relative overflow-hidden pb-20 pt-6 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_74_28/0.08),transparent)]"
      />
      <div className="relative mx-auto max-w-[90rem] safe-x lg:px-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <RevealTitle
            id="results-title"
            text={results.title}
            className="type-title lg:col-span-7"
          />
          <p className="max-w-[40ch] font-serif text-lede text-ivory/80 lg:col-span-5 lg:pb-3">
            {results.standfirst}
          </p>
        </div>

        {/* The account today */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-y border-ivory/10 py-6 lg:mt-16">
          <div className="flex items-center gap-3">
            <AchievementMark on={followersLocked} />
            <div>
              <p className="text-ui font-semibold">Audience</p>
              <p className="text-micro text-ash">
                {results.currentLabel}
                {followers.asOf ? `, as of ${followers.asOf}` : ""}
              </p>
            </div>
          </div>
          <p className="flex items-baseline gap-3">
            <span className="type-score text-[clamp(2.75rem,12vw,5.5rem)]">
              <Counter figure={followers} onDone={() => setFollowersLocked(true)} />
            </span>
            <span className="font-serif text-lede italic text-ivory/85">{followers.label}</span>
          </p>
        </div>

        {/* Past results, staggered */}
        <div className="mt-8 grid gap-5 lg:mt-12 lg:grid-cols-12 lg:gap-8">
          {first ? (
            <Plate
              item={first}
              tag={results.historicalLabel}
              size="hero"
              className="lg:col-span-7"
            />
          ) : null}
          {second ? (
            <Plate
              item={second}
              tag={results.historicalLabel}
              size="standard"
              className="lg:col-span-5 lg:mt-40"
            />
          ) : null}
          {third ? (
            <Plate
              item={third}
              tag={results.historicalLabel}
              size="standard"
              className="lg:col-span-7 lg:col-start-3 lg:-mt-20"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
