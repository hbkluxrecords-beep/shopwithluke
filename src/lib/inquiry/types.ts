import type { InquiryTypeId } from "@/content/types";

/**
 * The contract between the contact form, the /api/inquiry route and whatever
 * backend stores or forwards inquiries. See README, "Contact form integration".
 */

/** What the browser sends to POST /api/inquiry. */
export interface InquiryPayload {
  brandName: string;
  contactName: string;
  email: string;
  productUrl: string;
  collaborationType: InquiryTypeId;
  /** Optional budget bracket, one of site.inquiry.budgets, or "". */
  budget: string;
  description: string;
}

export type InquiryField = keyof InquiryPayload;

export type InquiryFieldErrors = Partial<Record<InquiryField, string>>;

/** Error codes the form knows how to explain. */
export type InquiryErrorCode =
  /** No backend is configured yet. The inquiry was NOT sent. */
  | "not_configured"
  /** The payload failed validation. See fieldErrors. */
  | "invalid"
  /** The backend was reached but refused or failed. The inquiry was NOT sent. */
  | "upstream_error"
  /** Too many requests from this client. */
  | "rate_limited";

/** What POST /api/inquiry responds with. `ok: true` only when a backend accepted it. */
export type InquiryResponse =
  | { ok: true; id?: string }
  | {
      ok: false;
      code: InquiryErrorCode;
      message: string;
      fieldErrors?: InquiryFieldErrors;
    };

/**
 * Implement this to connect a backend (Supabase, email API, CRM, webhook...).
 * `send` must resolve `{ ok: true }` only after the inquiry is durably stored
 * or delivered. Throwing, or returning ok: false, shows the user an honest
 * failure with an email fallback.
 */
export interface InquiryTransport {
  readonly name: string;
  send(
    inquiry: InquiryPayload,
    meta: InquiryMeta,
  ): Promise<{ ok: true; id?: string } | { ok: false; message: string }>;
}

export interface InquiryMeta {
  /** ISO timestamp set by the server. */
  receivedAt: string;
  /** Page the form was submitted from, if the browser sent it. */
  referer?: string;
}
