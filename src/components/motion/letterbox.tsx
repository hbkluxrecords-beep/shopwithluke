"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/media/environment";

/**
 * A film-gate reveal: the frame opens from a letterbox slit as it scrolls in.
 */
export function Letterbox({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 100%", "start 45%"] });
  const inset = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const clipPath = useTransform(inset, (value) => `inset(${value}% 0% ${value}% 0%)`);
  return (
    <motion.div ref={ref} className={className} style={reducedMotion ? undefined : { clipPath }}>
      {children}
    </motion.div>
  );
}
