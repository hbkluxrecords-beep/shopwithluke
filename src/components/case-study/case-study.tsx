"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { Counter } from "@/components/counter";
import { useEvidence } from "@/components/evidence/evidence-context";
import { ReceiptIcon } from "@/components/icons";
import { usePrefersReducedMotion } from "@/components/media/environment";
import { RevealTitle } from "@/components/motion/reveal-title";
import type { CaseStudy as CaseStudyContent } from "@/content/types";

const RADIUS = 118;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** The comment → reply → demo → entertainment loop, drawn as you scroll. */
function Loop({ steps, loopNote }: { steps: CaseStudyContent["steps"]; loopNote: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  const [complete, setComplete] = useState(false);
  const dashOffset = useTransform(scrollYProgress, [0.02, 0.92], [CIRCUMFERENCE, 0]);
  const rotate = useTransform(scrollYProgress, [0.02, 0.92], [0, 360]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(
      steps.length - 1,
      Math.max(0, Math.floor(((value - 0.02) / 0.9) * steps.length)),
    );
    setActive((current) => (current === next ? current : next));
    setComplete(value > 0.9);
  });

  if (reducedMotion) {
    return (
      <ol className="grid gap-8 sm:grid-cols-2">
        {steps.map((step, i) => (
          <li key={step.title} className="border-t border-signal/50 pt-4">
            <span className="type-score text-[2.5rem] text-signal">{i + 1}</span>
            <p className="mt-2 text-lede font-semibold">{step.title}</p>
            <p className="mt-2 font-serif text-read text-ivory/80">{step.body}</p>
          </li>
        ))}
        <li className="font-serif text-read italic text-ash sm:col-span-2">
          {loopNote}, back to step one.
        </li>
      </ol>
    );
  }

  const nodes = steps.map((_, i) => {
    const angle = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 150 + Math.cos(angle) * RADIUS, y: 150 + Math.sin(angle) * RADIUS };
  });

  return (
    <div ref={ref} className="relative" style={{ height: `${steps.length * 75 + 40}svh` }}>
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] flex h-[calc(100svh-3.5rem-env(safe-area-inset-top))] flex-col items-center justify-center gap-6 lg:flex-row lg:gap-16">
        <div className="relative w-[min(78vw,22rem)] shrink-0 lg:w-[26rem]">
          <svg viewBox="0 0 300 300" className="w-full" aria-hidden="true">
            <circle
              cx="150"
              cy="150"
              r={RADIUS}
              fill="none"
              stroke="rgb(244 237 225 / 0.12)"
              strokeWidth="2"
            />
            <motion.circle
              cx="150"
              cy="150"
              r={RADIUS}
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth="3"
              strokeDasharray={CIRCUMFERENCE}
              style={{ strokeDashoffset: dashOffset, rotate: -90, transformOrigin: "150px 150px" }}
            />
            {nodes.map((node, i) => (
              <g key={i}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={i <= active ? 15 : 11}
                  fill={i <= active ? "var(--color-signal)" : "var(--color-set)"}
                  stroke={i <= active ? "var(--color-signal)" : "rgb(244 237 225 / 0.35)"}
                  strokeWidth="2"
                  style={{ transition: "r 0.4s cubic-bezier(0.22,1,0.36,1), fill 0.3s" }}
                />
                <text
                  x={node.x}
                  y={node.y + 4.5}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill={i <= active ? "var(--color-set)" : "rgb(244 237 225 / 0.6)"}
                >
                  {i + 1}
                </text>
              </g>
            ))}
            <motion.g style={{ rotate, transformOrigin: "150px 150px" }}>
              <circle cx="150" cy={150 - RADIUS} r="5" fill="var(--color-ivory)" />
            </motion.g>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="type-score text-[4.5rem] text-ivory lg:text-[5.5rem]">
              {active + 1}
              <span className="text-[0.4em] text-ash">/{steps.length}</span>
            </p>
          </div>
        </div>

        <div className="relative min-h-[11rem] w-full max-w-md lg:min-h-[14rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="type-poster text-[clamp(2rem,8vw,3rem)]">{steps[active].title}</p>
              <p className="mt-3 font-serif text-lede text-ivory/80">{steps[active].body}</p>
            </motion.div>
          </AnimatePresence>
          <p
            className={`mt-5 flex items-center gap-2 font-serif text-read italic transition-opacity duration-500 ${
              complete ? "text-signal opacity-100" : "opacity-0"
            }`}
          >
            ↻ {loopNote}
          </p>
        </div>
      </div>
      {/* Full text for screen readers, independent of scroll position */}
      <ol className="sr-only">
        {steps.map((step) => (
          <li key={step.title}>
            {step.title}. {step.body}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CaseStudy({ caseStudy }: { caseStudy: CaseStudyContent }) {
  const { open, find } = useEvidence();
  const shot = find(caseStudy.evidenceId);

  return (
    <section
      id="case-study"
      aria-labelledby="case-study-title"
      className="relative bg-lift/40 pt-16 lg:pt-36"
    >
      <div className="mx-auto max-w-[90rem] safe-x lg:px-14">
        <p className="text-label font-semibold text-signal">{caseStudy.kicker}</p>
        <div className="mt-4 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <RevealTitle
              id="case-study-title"
              text={caseStudy.title}
              className="type-title max-w-[14ch]"
            />
            <p className="mt-6 max-w-[48ch] font-serif text-lede text-ivory/80">{caseStudy.lede}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="text-label text-ash">{caseStudy.resultsLabel}</p>
            <dl className="mt-3 border-t border-ivory/10">
              {caseStudy.results.map((figure) => (
                <div
                  key={figure.label}
                  className="flex items-baseline justify-between gap-4 border-b border-ivory/10 py-4"
                >
                  <dt className="order-2 font-serif text-read italic text-ivory/80">
                    {figure.label}
                  </dt>
                  <dd className="type-score order-1 text-[min(12.5vw,4rem)]">
                    <Counter figure={figure} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-label text-ash">{caseStudy.attribution}</p>
            {shot ? (
              <button
                type="button"
                onClick={() => open(shot.id)}
                className="mt-5 inline-flex h-11 items-center gap-2 border border-ivory/20 px-4 text-ui font-medium hover:border-signal hover:text-signal"
              >
                <ReceiptIcon width={18} height={18} /> See the receipt
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="mx-auto mt-6 max-w-[90rem] safe-x pb-16 lg:px-14">
        <Loop steps={caseStudy.steps} loopNote={caseStudy.loopNote} />
      </div>
    </section>
  );
}
