import type { InquiryPayload } from "./types";

/**
 * Fallbacks for when the form backend isn't available: the same inquiry as
 * plain text (to copy) or as a prefilled email.
 */

export function inquiryAsText(inquiry: InquiryPayload, typeLabel: string): string {
  return [
    `Brand: ${inquiry.brandName}`,
    `Contact: ${inquiry.contactName}`,
    `Email: ${inquiry.email}`,
    `Product: ${inquiry.productUrl}`,
    `Collaboration type: ${typeLabel}`,
    inquiry.budget ? `Budget: ${inquiry.budget}` : null,
    "",
    inquiry.description,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

// Some mail apps truncate long mailto links, so keep the body comfortably short.
const MAILTO_BODY_LIMIT = 1600;

export function inquiryMailto(to: string, inquiry: InquiryPayload, typeLabel: string): string {
  let body = inquiryAsText(inquiry, typeLabel);
  if (body.length > MAILTO_BODY_LIMIT) {
    body = `${body.slice(0, MAILTO_BODY_LIMIT)}…\n\n(Description shortened. Paste the full text if needed.)`;
  }
  const subject = `Collaboration inquiry: ${inquiry.brandName}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
