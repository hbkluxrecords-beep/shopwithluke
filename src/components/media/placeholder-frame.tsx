/**
 * Stands in for media that hasn't been added or approved yet.
 * Clearly labelled so nobody mistakes it for finished work.
 */
export function PlaceholderFrame({
  kind,
  reason,
  path,
  compact = false,
}: {
  /** What belongs here, e.g. "Video" or "Analytics screenshot". */
  kind: string;
  /** Why it's a placeholder, e.g. "Video not added yet". */
  reason: string;
  /** Optional file path to add. */
  path?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`absolute inset-0 flex flex-col justify-between ${compact ? "p-3" : "p-4 sm:p-5"}`}
      role="img"
      aria-label={`${kind} placeholder. ${reason}.`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-dashed border-bounce/20"
      />
      <span aria-hidden="true" className="relative text-label text-scrim">
        Placeholder
      </span>
      <div aria-hidden="true" className="relative">
        <p className={`${compact ? "text-label" : "text-ui"} font-medium text-bounce`}>{kind}</p>
        <p className="text-label text-scrim">{reason}</p>
        {path && !compact ? (
          <p className="mt-2 text-label text-smoke [overflow-wrap:anywhere]">{path}</p>
        ) : null}
      </div>
    </div>
  );
}
