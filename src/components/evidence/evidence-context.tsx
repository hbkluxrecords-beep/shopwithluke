"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronIcon, CloseIcon, ReceiptIcon } from "@/components/icons";

/** An analytics screenshot, already checked for redaction and approval. */
export interface EvidenceShot {
  id: string;
  title: string;
  caption: string;
  /** Null until the screenshot is added, redacted and approved. */
  src: string | null;
  width?: number;
  height?: number;
  placeholderReason: string;
}

interface EvidenceContextValue {
  shots: EvidenceShot[];
  open: (id: string) => void;
  find: (id?: string) => EvidenceShot | undefined;
}

const EvidenceContext = createContext<EvidenceContextValue | null>(null);

export function useEvidence(): EvidenceContextValue {
  const context = use(EvidenceContext);
  if (!context) throw new Error("useEvidence must be used inside <EvidenceProvider>.");
  return context;
}

/** One full-size screenshot viewer for the page. Any section can open it. */
export function EvidenceProvider({
  shots,
  note,
  children,
}: {
  shots: EvidenceShot[];
  note: string;
  children: ReactNode;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const open = useCallback(
    (id: string) => {
      const index = shots.findIndex((shot) => shot.id === id);
      if (index === -1) return;
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpenIndex(index);
    },
    [shots],
  );

  const find = useCallback((id?: string) => shots.find((shot) => shot.id === id), [shots]);

  const close = useCallback(() => {
    setOpenIndex(null);
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }, []);

  const value = useMemo(() => ({ shots, open, find }), [shots, open, find]);

  return (
    <EvidenceContext value={value}>
      {children}
      <EvidenceViewer
        shots={shots}
        note={note}
        index={openIndex}
        onClose={close}
        onNavigate={(step) =>
          setOpenIndex((current) =>
            current === null ? current : (current + step + shots.length) % shots.length,
          )
        }
      />
    </EvidenceContext>
  );
}

function EvidenceViewer({
  shots,
  note,
  index,
  onClose,
  onNavigate,
}: {
  shots: EvidenceShot[];
  note: string;
  index: number | null;
  onClose: () => void;
  onNavigate: (step: 1 | -1) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shot = index === null ? null : shots[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="evidence-title"
      className="fixed inset-0 m-0 h-dvh w-screen overflow-y-auto bg-set/95 p-0 text-ivory backdrop:bg-black/90"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") onNavigate(1);
        if (event.key === "ArrowLeft") onNavigate(-1);
      }}
    >
      {shot ? (
        <div className="mx-auto grid min-h-full max-w-5xl content-center gap-6 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12 md:px-10">
          <div className="flex items-center justify-between md:col-span-2">
            <p className="flex items-center gap-2 text-label text-ash tabular-nums">
              <ReceiptIcon width={16} height={16} className="text-signal" /> Receipt {index! + 1} of{" "}
              {shots.length}
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="glass flex size-11 items-center justify-center rounded-full"
              aria-label="Close screenshot viewer"
              autoFocus
            >
              <CloseIcon />
            </button>
          </div>
          <div className="relative mx-auto w-full max-w-[20rem] md:max-w-[24rem]">
            {shot.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shot.src}
                alt={`${shot.title}. ${shot.caption}`}
                width={shot.width}
                height={shot.height}
                className="h-auto max-h-[72svh] w-full object-contain ring-1 ring-ivory/10"
                style={{ touchAction: "pinch-zoom" }}
              />
            ) : (
              <div className="flex aspect-[9/19.5] w-full flex-col items-center justify-center gap-2 border border-dashed border-ivory/20 bg-lift p-6 text-center">
                <ReceiptIcon width={28} height={28} className="text-ash" />
                <p className="text-ui text-ivory">Screenshot coming soon</p>
                <p className="text-label text-ash">{shot.placeholderReason}</p>
              </div>
            )}
          </div>
          <div className="flex flex-col md:justify-center">
            <h2 id="evidence-title" className="type-poster text-[2.25rem]">
              {shot.title}
            </h2>
            <p className="mt-3 font-serif text-read text-ivory/85">{shot.caption}</p>
            <p className="mt-4 font-serif text-label italic text-ash">{note}</p>
            {shots.length > 1 ? (
              <div className="mt-8 flex gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  className="glass flex h-12 flex-1 items-center justify-center gap-2 text-ui md:flex-none md:px-5"
                >
                  <ChevronIcon className="rotate-180" width={16} height={16} /> Previous
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  className="glass flex h-12 flex-1 items-center justify-center gap-2 text-ui md:flex-none md:px-5"
                >
                  Next <ChevronIcon width={16} height={16} />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
