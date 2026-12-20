import type { SVGProps } from "react";

/**
 * Custom icon set: square caps, 1.6px strokes, drawn for this site.
 * Decorative: label the button, not the icon.
 */
type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.5 4.8v14.4L19 12z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function ReplayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 4v4h4" />
    </Icon>
  );
}

export function SoundOffIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
      <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
    </Icon>
  );
}

export function SoundOnIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </Icon>
  );
}

/** Live EQ bars: animate when sound is playing. */
export function EqIcon({ live, ...props }: IconProps & { live: boolean }) {
  return (
    <Icon {...props} strokeWidth={0}>
      {[4, 9, 14, 19].map((x, i) => (
        <rect
          key={x}
          x={x - 1.3}
          y={5}
          width={2.6}
          height={14}
          fill="currentColor"
          className={live ? "eq-bar" : undefined}
          style={
            live
              ? undefined
              : { transform: `scaleY(${[0.35, 0.6, 0.45, 0.3][i]})`, transformOrigin: "bottom" }
          }
        />
      ))}
    </Icon>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
    </Icon>
  );
}

export function CollapseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  );
}

export function ChevronIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 5l7 7-7 7" />
    </Icon>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 8h16M4 16h10" />
    </Icon>
  );
}

/** Folded receipt with a tick: "see the proof". */
export function ReceiptIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
      <path d="M9 11.5l2 2 4-4.5" />
    </Icon>
  );
}

export function FlipIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 9a8 8 0 0 1 14.5-3.5M20 15a8 8 0 0 1-14.5 3.5" />
      <path d="M18.5 2.5v3h-3M5.5 21.5v-3h3" />
    </Icon>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 17L17 7M9 7h8v8" />
    </Icon>
  );
}

export function SwipeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4" />
    </Icon>
  );
}

/* ---- Four sides of Luke ------------------------------------------------- */

export function CreatorIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="6" y="3" width="12" height="18" />
      <path d="M10.5 9.5v5l4-2.5z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function MusicianIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0" />
    </Icon>
  );
}

export function GamerIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.5 8h11a3.5 3.5 0 0 1 3.4 4.3l-1 4.2a2 2 0 0 1-3.4.9L14.5 15h-5l-2 2.4a2 2 0 0 1-3.4-.9l-1-4.2A3.5 3.5 0 0 1 6.5 8z" />
      <path d="M8 10.5v3M6.5 12h3" />
      <path d="M15.5 11.2h0M17.5 12.8h0" strokeWidth="2.4" />
    </Icon>
  );
}

export function DemonstratorIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 8L12 4l8.5 4v8.5L12 20.5l-8.5-4z" />
      <path d="M3.5 8L12 12l8.5-4M12 12v8.5" />
    </Icon>
  );
}
