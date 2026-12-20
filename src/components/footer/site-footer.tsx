"use client";

import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/components/media/environment";
import type { SiteConfig } from "@/content/types";

/** Sign-off: the wordmark stretches from condensed to full width as you reach the end. */
export function SiteFooter({ creator, email }: { creator: SiteConfig["creator"]; email: string }) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const width = useTransform(scrollYProgress, [0.1, 1], [62, 125]);
  const settings = useMotionTemplate`"wdth" ${width}`;

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden border-t border-ivory/10 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-14"
    >
      <div className="mx-auto grid max-w-[90rem] gap-8 safe-x sm:grid-cols-3 lg:px-14">
        <div>
          <p className="text-ui font-semibold">{creator.name}</p>
          <p className="mt-1 text-label text-ash">{creator.location}</p>
        </div>
        <p className="max-w-[38ch] font-serif text-label italic text-ash">
          Every number on this site is historical and documented, with its screenshot in the
          receipts.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ui sm:justify-end">
          <li>
            <a
              href={creator.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-signal"
            >
              TikTok
            </a>
          </li>
          {email ? (
            <li>
              <a href={`mailto:${email}`} className="hover:text-signal">
                Email
              </a>
            </li>
          ) : null}
          <li>
            <a href="#top" className="text-ash hover:text-ivory">
              Back to top
            </a>
          </li>
        </ul>
      </div>
      <motion.p
        aria-hidden="true"
        className="mt-14 select-none whitespace-nowrap text-center text-[9.4vw] font-[850] leading-[0.78] tracking-[-0.02em] text-ivory"
        style={{ fontVariationSettings: reducedMotion ? '"wdth" 125' : settings }}
      >
        {creator.brand}
      </motion.p>
    </footer>
  );
}
