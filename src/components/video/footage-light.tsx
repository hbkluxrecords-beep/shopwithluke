"use client";

import { useEffect, useRef } from "react";

/**
 * Paints the playing video into a tiny canvas (about 15 times a second) that
 * CSS stretches across the background: soft, moving light that comes from the
 * footage itself, like a screen lighting a dark room.
 *
 * Drawing (without reading pixels back) works for cross-origin video too, so
 * this never breaks. When nothing plays, it holds the project's tone colour.
 */
export function FootageLight({
  getVideo,
  active,
  tone,
  className = "",
}: {
  getVideo: () => HTMLVideoElement | null;
  active: boolean;
  tone: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;

    const paintTone = () => {
      const gradient = context.createRadialGradient(
        canvas.width / 2,
        canvas.height * 0.4,
        0,
        canvas.width / 2,
        canvas.height * 0.4,
        canvas.height * 0.7,
      );
      gradient.addColorStop(0, tone);
      gradient.addColorStop(1, "#070708");
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);
    };

    paintTone();
    if (!active) return;

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 66) return;
      last = now;
      const video = getVideo();
      if (!video || video.readyState < 2 || video.videoWidth === 0 || video.paused) return;
      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
      } catch {
        // Ignore: keep the last painted light.
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, getVideo, tone]);

  return (
    <canvas
      ref={canvasRef}
      width={18}
      height={32}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
