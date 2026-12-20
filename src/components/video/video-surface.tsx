"use client";

import { useEffect, useState, type RefObject } from "react";
import { registerVideo } from "./registry";

/**
 * The picture for a video: designed fallback art, then the poster, then the
 * <video> on top, which only becomes visible once real frames are playing.
 * If anything fails, the poster or the art stays on screen. Never a black box.
 */
export function VideoSurface({
  videoRef,
  id,
  title,
  tone,
  src,
  sources,
  poster,
  captions,
  showVideo,
  preload = "none",
  loop = false,
  fit = "cover",
  priority = false,
  className = "",
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Unique per element, for the ?debug=media overlay. */
  id: string;
  title: string;
  tone: string;
  src: string | null;
  sources?: { src: string; type: string }[];
  poster: string | null;
  captions?: string;
  showVideo: boolean;
  preload?: "none" | "metadata" | "auto";
  loop?: boolean;
  fit?: "cover" | "contain";
  priority?: boolean;
  className?: string;
}) {
  const [posterFailed, setPosterFailed] = useState(false);
  const posterOk = Boolean(poster) && !posterFailed;

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !src) return;
    return registerVideo(id, title, element);
  }, [id, src, title, videoRef]);

  return (
    <div className={`absolute inset-0 overflow-hidden bg-lift ${className}`}>
      {!posterOk ? <FallbackArt title={title} tone={tone} /> : null}
      {posterOk ? (
        // Plain <img>: no image optimiser in the path, so posters can't fail
        // because of it (e.g. behind preview-deployment protection).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster!}
          alt=""
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setPosterFailed(true)}
          className={`absolute inset-0 size-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
        />
      ) : null}
      {src ? (
        <video
          ref={videoRef}
          src={sources?.length ? undefined : src}
          className={`absolute inset-0 size-full transition-opacity duration-500 ease-out ${
            fit === "contain" ? "object-contain" : "object-cover"
          } ${showVideo ? "opacity-100" : "opacity-0"}`}
          playsInline
          muted
          loop={loop}
          preload={preload}
          tabIndex={-1}
          aria-hidden="true"
          disablePictureInPicture
          x-webkit-airplay="allow"
        >
          {sources?.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
          {sources?.length ? <source src={src} type="video/mp4" /> : null}
          {captions ? (
            <track kind="captions" src={captions} srcLang="en" label="English" default />
          ) : null}
        </video>
      ) : null}
    </div>
  );
}

/** Shown until a poster exists: the project's light and its name, set large. */
export function FallbackArt({ title, tone }: { title: string; tone: string }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-end p-5"
      style={{
        background: `radial-gradient(120% 70% at 30% 20%, color-mix(in oklab, ${tone} 55%, transparent), transparent 70%), radial-gradient(90% 60% at 80% 90%, color-mix(in oklab, ${tone} 30%, transparent), transparent 70%), #0d0d10`,
      }}
    >
      <span className="type-poster text-ivory/85">{title}</span>
    </div>
  );
}
