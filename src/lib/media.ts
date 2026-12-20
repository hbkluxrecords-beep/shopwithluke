import type { AnalyticsScreenshot, ImageAsset, VideoAsset } from "@/content/types";

/**
 * Publishing guards. Media only reaches the page when it is approved
 * (and, for analytics, redacted). Everything else renders as a placeholder.
 */

export function playableSrc(video: VideoAsset): string | null {
  return video.approved && video.src ? video.src : null;
}

export function showreelSrc(video: VideoAsset): string | null {
  if (!video.approved) return null;
  return video.previewSrc || video.src || null;
}

export function posterSrc(video: VideoAsset): string | null {
  return video.approved && video.poster ? video.poster : null;
}

export function isAudioLocked(video: VideoAsset): boolean {
  return video.audioCleared === false;
}

/** Why a video is showing a placeholder, in plain words. */
export function videoPlaceholderReason(video: VideoAsset): string {
  if (!video.src) return "Video not added yet";
  return "Waiting for approval";
}

export function screenshotSrc(shot: AnalyticsScreenshot): string | null {
  return shot.src && shot.redacted && shot.approved ? shot.src : null;
}

export function screenshotPlaceholderReason(shot: AnalyticsScreenshot): string {
  if (!shot.src) return "Redacted screenshot not added yet";
  if (!shot.redacted) return "Waiting for redaction";
  return "Waiting for approval";
}

export function imageSrc(image: ImageAsset): string | null {
  return image.approved && image.src ? image.src : null;
}

/** Suggested file path shown on placeholders, so it's obvious what to add. */
export function expectedVideoPath(projectId: string) {
  return `public/media/videos/${projectId}.mp4`;
}
