"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

/**
 * Coordinates every video on the page:
 * - only one video plays at a time (starting one pauses the others);
 * - the visitor's sound choice carries over from one video to the next.
 */
interface PlaybackContextValue {
  activeId: string | null;
  claim: (id: string) => void;
  release: (id: string) => void;
  /** Whether visitor-started videos begin muted. Starts false: pressing play means "watch with sound". */
  preferMuted: boolean;
  setPreferMuted: (muted: boolean) => void;
}

const PlaybackContext = createContext<PlaybackContextValue | null>(null);

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [preferMuted, setPreferMuted] = useState(false);

  const claim = useCallback((id: string) => setActiveId(id), []);
  const release = useCallback(
    (id: string) => setActiveId((current) => (current === id ? null : current)),
    [],
  );

  const value = useMemo(
    () => ({ activeId, claim, release, preferMuted, setPreferMuted }),
    [activeId, claim, release, preferMuted],
  );

  return <PlaybackContext value={value}>{children}</PlaybackContext>;
}

export function usePlayback(): PlaybackContextValue {
  const context = use(PlaybackContext);
  if (!context) throw new Error("usePlayback must be used inside <PlaybackProvider>.");
  return context;
}
