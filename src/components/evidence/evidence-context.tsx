"use client";

import Image from "next/image";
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
import { ChevronIcon, CloseIcon } from "@/components/icons";
import { PlaceholderFrame } from "@/components/media/placeholder-frame";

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
}

const EvidenceContext = createContext<EvidenceContextValue | null>(null);

export function useEvidence(): EvidenceContextValue {
  const context = use(EvidenceContext);
  if (!context) throw new Error("useEvidence must be used inside <EvidenceProvider>.");
  return context;
}

/** Holds the one screenshot viewer for the page. Any section can open it. */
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

  const close = useCallback(() => {
    setOpenIndex(null);
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target) requestAnimationFrame(() => target.focus());
  }, []);

  const value = useMemo(() => ({ shots, open }), [shots, open]);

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
      className="m-auto max-h-[94svh] w-[min(94vw,60rem)] overflow-y-auto border border-grip bg-duvetyne p-0 text-bounce"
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
        <div className="grid gap-6 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10 md:p-8">
          <div className="relative mx-auto w-full max-w-[22rem]">
            {shot.src ? (
              shot.width && shot.height ? (
                <Image
                  src={shot.src}
                  alt={`${shot.title}. ${shot.caption}`}
                  width={shot.width}
                  height={shot.height}
                  sizes="(min-width: 768px) 22rem, 90vw"
                  className="h-auto max-h-[78svh] w-full object-contain"
                />
              ) : (
                <div className="relative aspect-[9/19.5] w-full">
                  <Image
                    src={shot.src}
                    alt={`${shot.title}. ${shot.caption}`}
                    fill
                    sizes="(min-width: 768px) 22rem, 90vw"
                    className="object-contain"
                  />
                </div>
              )
            ) : (
              <div className="frame-shell aspect-[9/19.5] w-full">
                <PlaceholderFrame kind="Analytics screenshot" reason={shot.placeholderReason} />
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <p className="text-label text-scrim tabular-nums">
                Screenshot {index! + 1} of {shots.length}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="-mr-2 -mt-2 flex size-10 items-center justify-center text-bounce hover:text-white"
                aria-label="Close screenshot viewer"
                autoFocus
              >
                <CloseIcon />
              </button>
            </div>
            <h2 id="evidence-title" className="condensed mt-4 text-title font-[720] text-bounce">
              {shot.title}
            </h2>
            <p className="mt-3 font-serif text-read text-bounce/85">{shot.caption}</p>
            <p className="mt-4 font-serif text-ui italic text-scrim">{note}</p>
            {shots.length > 1 ? (
              <div className="mt-auto flex gap-2 pt-8">
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  className="flex h-11 items-center gap-2 border border-bounce/30 px-4 text-ui text-bounce hover:border-bounce"
                >
                  <ChevronIcon className="rotate-180" width={16} height={16} />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  className="flex h-11 items-center gap-2 border border-bounce/30 px-4 text-ui text-bounce hover:border-bounce"
                >
                  Next
                  <ChevronIcon width={16} height={16} />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

/** Opens the screenshot behind a figure. */
export function EvidenceButton({ id, children }: { id: string; children: ReactNode }) {
  const { open } = useEvidence();
  return (
    <button
      type="button"
      onClick={() => open(id)}
      className="text-ui text-bounce underline decoration-bounce/35 underline-offset-[5px] transition-colors hover:decoration-bounce"
    >
      {children}
    </button>
  );
}
