"use client";

import { useEffect, type RefObject } from "react";

/**
 * Samples the playing video a couple of times a second and writes its
 * dominant light colour to --ambient on `target`. CSS turns that into the
 * glow around the frame. When the video isn't playing, or its pixels can't
 * be read (cross-origin files without CORS), the fallback tone is used.
 */
export function useAmbientLight({
  getVideo,
  target,
  active,
  fallback,
}: {
  getVideo: () => HTMLVideoElement | null;
  target: RefObject<HTMLElement | null>;
  active: boolean;
  fallback: string;
}) {
  useEffect(() => {
    const element = target.current;
    if (!element) return;
    if (!active) {
      element.style.setProperty("--ambient", fallback);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 12;
    canvas.height = 20;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    let blocked = false;
    const sample = () => {
      const video = getVideo();
      if (blocked || !video || video.readyState < 2 || video.videoWidth === 0) return;
      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const color = dominantLight(context.getImageData(0, 0, canvas.width, canvas.height).data);
        if (color) element.style.setProperty("--ambient", color);
      } catch {
        blocked = true;
        element.style.setProperty("--ambient", fallback);
      }
    };

    sample();
    const timer = window.setInterval(sample, 650);
    return () => window.clearInterval(timer);
  }, [active, fallback, getVideo, target]);
}

/** Average colour weighted toward bright, saturated pixels, lifted so it reads as light. */
function dominantLight(data: Uint8ClampedArray): string | null {
  let r = 0;
  let g = 0;
  let b = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const saturation = max === 0 ? 0 : (max - min) / max;
    const weight = 0.2 + saturation * 2 + (max / 255) * 0.6;
    r += red * weight;
    g += green * weight;
    b += blue * weight;
    total += weight;
  }
  if (!total) return null;
  r /= total;
  g /= total;
  b /= total;

  const peak = Math.max(r, g, b);
  if (peak < 10) return "rgb(52 47 42)";
  const lift = Math.min(3, 205 / peak);
  const channel = (value: number) => Math.round(Math.min(255, value * lift));
  return `rgb(${channel(r)} ${channel(g)} ${channel(b)})`;
}
