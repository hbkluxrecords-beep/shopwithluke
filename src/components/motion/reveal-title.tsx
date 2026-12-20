"use client";

import { motion } from "motion/react";
import type { ElementType } from "react";

/**
 * Section titles rise word by word out of a mask the first time they enter
 * the screen. The text is in the HTML from the start; only its position animates.
 */
export function RevealTitle({
  text,
  id,
  as = "h2",
  className = "",
}: {
  text: string;
  id?: string;
  as?: ElementType;
  className?: string;
}) {
  const Tag = as;
  const words = text.split(" ");
  return (
    <Tag id={id} className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={{ staggerChildren: 0.06 }}
      >
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="word-mask mr-[0.18em]">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "108%", rotate: 3 },
                shown: {
                  y: "0%",
                  rotate: 0,
                  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
