"use client";

import { useEffect, useRef } from "react";
import type { Figure } from "@/content/types";
import { formatFigure, formatNumber } from "@/lib/format";
import { usePrefersReducedMotion } from "@/components/media/environment";

const DURATION_MS = 1600;

/**
 * Counts up to a figure the first time it scrolls into view, then calls onDone.
 * The final value is rendered on the server (search engines and screen readers
 * always get the real number) and reserves its width, so nothing shifts.
 */
export function Counter({
  figure,
  className = "",
  onDone,
}: {
  figure: Pick<Figure, "value" | "format" | "suffix">;
  className?: string;
  onDone?: () => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(onDone);
  const reducedMotion = usePrefersReducedMotion();
  const final = formatFigure(figure);
  const { value, format, suffix = "" } = figure;

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const finish = () => {
      element.textContent = `${formatNumber(value, format)}${suffix}`;
      doneRef.current?.();
    };
    if (reducedMotion) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          finish();
        }
      });
      observer.observe(element);
      return () => observer.disconnect();
    }

    const render = (current: number) => {
      const rounded = format === "currency" ? Math.round(current * 100) / 100 : Math.round(current);
      element.textContent = `${formatNumber(rounded, format)}${suffix}`;
    };

    let frame = 0;
    let started = false;
    const run = () => {
      started = true;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION_MS);
        // Fast start, long settle: feels like a scoreboard locking in.
        const eased = 1 - Math.pow(1 - t, 5);
        render(value * eased);
        if (t < 1) frame = requestAnimationFrame(step);
        else finish();
      };
      frame = requestAnimationFrame(step);
    };

    render(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = `${formatNumber(value, format)}${suffix}`;
    };
  }, [format, reducedMotion, suffix, value]);

  return (
    <span className={`inline-grid ${className}`}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {final}
      </span>
      <span ref={ref} aria-hidden="true" className="col-start-1 row-start-1">
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
