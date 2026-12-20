"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { EvidenceProvider, type EvidenceShot } from "@/components/evidence/evidence-context";
import { InquiryIntentProvider } from "@/components/inquiry-context";
import { PlaybackProvider } from "@/components/media/playback";
import { TheaterProvider, type TheaterFilm } from "@/components/theater/theater";

export function Providers({
  shots,
  evidenceNote,
  films,
  children,
}: {
  shots: EvidenceShot[];
  evidenceNote: string;
  films: TheaterFilm[];
  children: ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <PlaybackProvider>
        <InquiryIntentProvider>
          <EvidenceProvider shots={shots} note={evidenceNote}>
            <TheaterProvider films={films}>{children}</TheaterProvider>
          </EvidenceProvider>
        </InquiryIntentProvider>
      </PlaybackProvider>
    </MotionConfig>
  );
}
