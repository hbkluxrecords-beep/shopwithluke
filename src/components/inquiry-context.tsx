"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import type { InquiryTypeId } from "@/content/types";

/**
 * Lets other sections preselect the contact form's collaboration type,
 * e.g. choosing "Paid UGC production" in Services.
 */
interface InquiryIntent {
  collaborationType: InquiryTypeId | "";
  setCollaborationType: (type: InquiryTypeId | "") => void;
}

const InquiryIntentContext = createContext<InquiryIntent | null>(null);

export function InquiryIntentProvider({ children }: { children: ReactNode }) {
  const [collaborationType, setCollaborationType] = useState<InquiryTypeId | "">("");
  const value = useMemo(() => ({ collaborationType, setCollaborationType }), [collaborationType]);
  return <InquiryIntentContext value={value}>{children}</InquiryIntentContext>;
}

export function useInquiryIntent(): InquiryIntent {
  const context = use(InquiryIntentContext);
  if (!context) throw new Error("useInquiryIntent must be used inside <InquiryIntentProvider>.");
  return context;
}
