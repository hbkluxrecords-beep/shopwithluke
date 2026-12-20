import type { InquiryTypeId } from "@/content/types";
import type { InquiryFieldErrors, InquiryPayload } from "./types";

/** Shared by the form (instant feedback) and the API route (the real check). */

export const INQUIRY_LIMITS = {
  name: 120,
  email: 254,
  url: 2048,
  descriptionMin: 20,
  descriptionMax: 3000,
} as const;

const INQUIRY_TYPES: readonly InquiryTypeId[] = [
  "affiliate",
  "paid-ugc",
  "gifted",
  "creative",
  "other",
];

// Deliberately simple: a real address check happens when someone replies.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Adds https:// when someone types "brand.com/product". */
export function normalizeUrl(input: string): string {
  const value = input.trim();
  if (!value) return value;
  return /^[a-z][a-z\d+\-.]*:\/\//i.test(value) ? value : `https://${value}`;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Validates and normalises unknown input.
 * Returns either a clean payload or field-level errors written for the user.
 */
export function validateInquiry(
  input: Record<string, unknown>,
  allowedBudgets: readonly string[],
): { ok: true; data: InquiryPayload } | { ok: false; errors: InquiryFieldErrors } {
  const errors: InquiryFieldErrors = {};

  const brandName = text(input.brandName);
  const contactName = text(input.contactName);
  const email = text(input.email).toLowerCase();
  const productUrl = normalizeUrl(text(input.productUrl));
  const collaborationType = text(input.collaborationType) as InquiryTypeId;
  const budget = text(input.budget);
  const description = text(input.description);

  if (!brandName) errors.brandName = "Enter your brand name.";
  else if (brandName.length > INQUIRY_LIMITS.name)
    errors.brandName = `Keep the brand name under ${INQUIRY_LIMITS.name} characters.`;

  if (!contactName) errors.contactName = "Enter your name.";
  else if (contactName.length > INQUIRY_LIMITS.name)
    errors.contactName = `Keep your name under ${INQUIRY_LIMITS.name} characters.`;

  if (!email) errors.email = "Enter your business email.";
  else if (email.length > INQUIRY_LIMITS.email || !EMAIL_PATTERN.test(email))
    errors.email = "Enter an email address like name@brand.com.";

  if (!productUrl) errors.productUrl = "Add a link to the product.";
  else if (productUrl.length > INQUIRY_LIMITS.url || !isHttpUrl(productUrl))
    errors.productUrl = "Enter a full link, like https://brand.com/product.";

  if (!INQUIRY_TYPES.includes(collaborationType))
    errors.collaborationType = "Choose a collaboration type.";

  if (budget && !allowedBudgets.includes(budget)) errors.budget = "Choose a budget from the list.";

  if (description.length < INQUIRY_LIMITS.descriptionMin)
    errors.description = `Describe the project in at least ${INQUIRY_LIMITS.descriptionMin} characters.`;
  else if (description.length > INQUIRY_LIMITS.descriptionMax)
    errors.description = `Keep the description under ${INQUIRY_LIMITS.descriptionMax.toLocaleString("en-US")} characters.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: { brandName, contactName, email, productUrl, collaborationType, budget, description },
  };
}
