"use client";

import { useEffect, useRef } from "react";
import type { Figure } from "@/content/types";
import { formatFigure, formatNumber } from "@/lib/format";
import { usePrefersReducedMotion } from "@/components/media/environment";

const DURATION_MS = 1500;

/**
 * Counts up to a figure the first time it scrolls into view.
 * The final value is rendered on the server (search engines and screen
 * readers always get the real number) and reserves its width, so the
 * animation never shifts the layout. Reduced motion shows the number as is.
 */
export function Counter({
  figure,
  className = "",
}: {
  figure: Pick<Figure, "value" | "format" | "suffix">;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const final = formatFigure(figure);
  const { value, format, suffix = "" } = figure;

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion) return;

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
        const eased = 1 - Math.pow(1 - t, 4);
        render(value * eased);
        if (t < 1) frame = requestAnimationFrame(step);
        else element.textContent = `${formatNumber(value, format)}${suffix}`;
      };
      frame = requestAnimationFrame(step);
    };

    // Only animate figures that haven't been seen yet.
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return;
    render(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.5 },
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
