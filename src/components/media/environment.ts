"use client";

import { useSyncExternalStore } from "react";

/** Browser capability hooks, safe for server rendering. */

const mediaSubscribers = new Map<string, (callback: () => void) => () => void>();

function subscribeToQuery(query: string) {
  let subscribe = mediaSubscribers.get(query);
  if (!subscribe) {
    subscribe = (callback: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", callback);
      return () => list.removeEventListener("change", callback);
    };
    mediaSubscribers.set(query, subscribe);
  }
  return subscribe;
}

export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    subscribeToQuery(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)", false);
}

type NetworkInformationLike = EventTarget & { saveData?: boolean };

function getConnection(): NetworkInformationLike | undefined {
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

function subscribeToConnection(callback: () => void) {
  const connection = getConnection();
  connection?.addEventListener("change", callback);
  return () => connection?.removeEventListener("change", callback);
}

/** True when the visitor has asked the browser to reduce data use. */
export function useSaveData(): boolean {
  return useSyncExternalStore(
    subscribeToConnection,
    () => Boolean(getConnection()?.saveData),
    () => false,
  );
}

const noopSubscribe = () => () => {};

/** Element fullscreen (desktop, Android, iPad) or the iPhone's native video fullscreen. */
export function useFullscreenSupport(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () =>
      Boolean(document.fullscreenEnabled) || "webkitEnterFullscreen" in HTMLVideoElement.prototype,
    () => true,
  );
}
