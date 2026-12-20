"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { ChevronIcon } from "@/components/icons";
import { PlaceholderFrame } from "@/components/media/placeholder-frame";
import { useEvidence } from "./evidence-context";

/** The expandable strip of analytics screenshots under the results. */
export function EvidenceGallery({ note }: { note: string }) {
  const { shots, open } = useEvidence();
  const [expanded, setExpanded] = useState(false);
  const regionId = useId();

  return (
    <div className="border-t border-grip pt-6">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-controls={regionId}
        className="group flex w-full items-center justify-between gap-4 py-2 text-left"
      >
        <span className="condensed text-title font-[700] text-bounce">
          {expanded ? "Hide the analytics screenshots" : "Inspect the analytics screenshots"}
        </span>
        <span className="flex items-center gap-3 text-ui text-scrim">
          <span className="tabular-nums">{shots.length}</span>
          <ChevronIcon
            className={`transition-transform duration-300 ease-out ${expanded ? "-rotate-90" : "rotate-90"}`}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={regionId}
            key="gallery"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="mt-2 max-w-[60ch] font-serif text-ui italic text-scrim">{note}</p>
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 pb-2 md:grid-cols-4 md:gap-x-6">
              {shots.map((shot) => (
                <li key={shot.id}>
                  <button
                    type="button"
                    onClick={() => open(shot.id)}
                    className="group block w-full text-left"
                    aria-label={`Open screenshot: ${shot.title}`}
                  >
                    <span className="frame-shell block aspect-[9/16] w-full transition-shadow group-hover:shadow-[0_0_0_1px_rgb(241_234_223_/_0.35)]">
                      {shot.src ? (
                        <Image
                          src={shot.src}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 18rem, 45vw"
                          className="object-cover object-top"
                        />
                      ) : (
                        <PlaceholderFrame
                          kind="Analytics screenshot"
                          reason={shot.placeholderReason}
                          compact
                        />
                      )}
                    </span>
                    <span className="mt-3 block text-ui font-medium text-bounce">{shot.title}</span>
                    <span className="mt-1 block font-serif text-label text-scrim">
                      {shot.caption}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
