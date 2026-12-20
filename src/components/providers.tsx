"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { EvidenceProvider, type EvidenceShot } from "@/components/evidence/evidence-context";
import { InquiryIntentProvider } from "@/components/inquiry-context";
import { PlaybackProvider } from "@/components/media/playback";

export function Providers({
  shots,
  evidenceNote,
  children,
}: {
  shots: EvidenceShot[];
  evidenceNote: string;
  children: ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <PlaybackProvider>
        <InquiryIntentProvider>
          <EvidenceProvider shots={shots} note={evidenceNote}>
            {children}
          </EvidenceProvider>
        </InquiryIntentProvider>
      </PlaybackProvider>
    </MotionConfig>
  );
}
