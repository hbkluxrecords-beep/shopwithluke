"use client";

/**
 * Keeps track of every <video> on the page so the ?debug=media overlay can
 * report on them. Costs nothing when the overlay isn't open.
 */
export interface RegisteredVideo {
  id: string;
  label: string;
  element: HTMLVideoElement;
}

const videos = new Map<string, RegisteredVideo>();
const listeners = new Set<() => void>();
// useSyncExternalStore needs the same array back until something changes.
let snapshot: RegisteredVideo[] = [];

function publish() {
  snapshot = [...videos.values()];
  listeners.forEach((listener) => listener());
}

export function registerVideo(id: string, label: string, element: HTMLVideoElement) {
  videos.set(id, { id, label, element });
  publish();
  return () => {
    if (videos.get(id)?.element === element) {
      videos.delete(id);
      publish();
    }
  };
}

export function getRegisteredVideos(): RegisteredVideo[] {
  return snapshot;
}

const empty: RegisteredVideo[] = [];
export function getServerVideos(): RegisteredVideo[] {
  return empty;
}

export function subscribeToRegistry(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
