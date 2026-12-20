"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useInquiryIntent } from "@/components/inquiry-context";
import type { InquiryTypeId } from "@/content/types";
import { inquiryAsText, inquiryMailto } from "@/lib/inquiry/compose";
import type {
  InquiryField,
  InquiryFieldErrors,
  InquiryPayload,
  InquiryResponse,
} from "@/lib/inquiry/types";
import { INQUIRY_LIMITS, validateInquiry } from "@/lib/inquiry/validate";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; email: string }
  | { kind: "not_configured"; inquiry: InquiryPayload }
  | { kind: "error"; inquiry: InquiryPayload; message: string };

type Values = Omit<InquiryPayload, "collaborationType">;

const EMPTY: Values = {
  brandName: "",
  contactName: "",
  email: "",
  productUrl: "",
  budget: "",
  description: "",
};

const FIELD_ORDER: InquiryField[] = [
  "brandName",
  "contactName",
  "email",
  "productUrl",
  "collaborationType",
  "budget",
  "description",
];

const inputClass =
  "block h-12 w-full border-0 border-b border-grip bg-transparent px-0 text-read text-bounce placeholder:text-smoke transition-[box-shadow,border-color] focus:border-bounce focus:shadow-[inset_0_-1px_0_var(--color-bounce)] focus:outline-none aria-[invalid=true]:border-bounce/70";

function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-ui font-medium text-bounce">
        {label}
        {optional ? <span className="font-normal text-scrim"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-label text-scrim">
          {hint}
        </p>
      ) : null}
      <div className="mt-1">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-label text-bounce">
          <span aria-hidden="true">⚠ </span>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function InquiryForm({
  email,
  tiktokUrl,
  handle,
  types,
  budgets,
}: {
  email: string;
  tiktokUrl: string;
  handle: string;
  types: { id: InquiryTypeId; label: string }[];
  budgets: string[];
}) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const { collaborationType, setCollaborationType } = useInquiryIntent();
  const [values, setValues] = useState<Values>(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<InquiryFieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  const fieldId = (name: InquiryField) => `${uid}-${name}`;
  const typeLabel = (id: string) => types.find((type) => type.id === id)?.label ?? id;

  const set = (name: keyof Values) => (value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const describedBy = (name: InquiryField, hasHint = false) =>
    [hasHint ? `${fieldId(name)}-hint` : null, errors[name] ? `${fieldId(name)}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const focusFirstError = (fieldErrors: InquiryFieldErrors) => {
    const first = FIELD_ORDER.find((name) => fieldErrors[name]);
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  const showStatus = (next: Status) => {
    setStatus(next);
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending") return;

    const input = { ...values, collaborationType };
    const checked = validateInquiry(input, budgets);
    if (!checked.ok) {
      setErrors(checked.errors);
      focusFirstError(checked.errors);
      return;
    }

    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...checked.data, website: honeypot }),
      });
      const result = (await response.json().catch(() => null)) as InquiryResponse | null;

      if (result?.ok) {
        showStatus({ kind: "sent", email: checked.data.email });
        setValues(EMPTY);
        setCollaborationType("");
        return;
      }
      if (result && result.code === "invalid" && result.fieldErrors) {
        setStatus({ kind: "idle" });
        setErrors(result.fieldErrors);
        focusFirstError(result.fieldErrors);
        return;
      }
      if (result?.code === "not_configured") {
        showStatus({ kind: "not_configured", inquiry: checked.data });
        return;
      }
      showStatus({
        kind: "error",
        inquiry: checked.data,
        message:
          result?.code === "rate_limited"
            ? "Too many inquiries were sent from this connection. Wait a few minutes and try again."
            : "Your inquiry didn't go through, so nothing was sent.",
      });
    } catch {
      showStatus({
        kind: "error",
        inquiry: checked.data,
        message: "Your inquiry couldn't be sent. Check your connection and try again.",
      });
    }
  }

  async function copyInquiry(inquiry: InquiryPayload) {
    try {
      await navigator.clipboard.writeText(
        inquiryAsText(inquiry, typeLabel(inquiry.collaborationType)),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  if (status.kind === "sent") {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="border-t border-bounce/40 pt-8 focus:outline-none"
      >
        <p className="condensed text-title font-[720] text-bounce">Inquiry sent</p>
        <p className="mt-3 max-w-[48ch] font-serif text-read text-bounce/85">
          Thanks. I&apos;ll reply to {status.email}.
        </p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="mt-6 inline-flex h-12 items-center border border-bounce/35 px-5 text-ui font-medium text-bounce hover:border-bounce"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  const fallback =
    status.kind === "not_configured" || status.kind === "error" ? status.inquiry : null;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} aria-describedby={`${uid}-required`}>
      <p id={`${uid}-required`} className="sr-only">
        All fields are required except budget.
      </p>
      <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
        <Field id={fieldId("brandName")} label="Brand name" error={errors.brandName}>
          <input
            id={fieldId("brandName")}
            name="brandName"
            className={inputClass}
            autoComplete="organization"
            maxLength={INQUIRY_LIMITS.name}
            required
            value={values.brandName}
            onChange={(event) => set("brandName")(event.target.value)}
            aria-invalid={errors.brandName ? true : undefined}
            aria-describedby={describedBy("brandName")}
          />
        </Field>
        <Field id={fieldId("contactName")} label="Your name" error={errors.contactName}>
          <input
            id={fieldId("contactName")}
            name="contactName"
            className={inputClass}
            autoComplete="name"
            maxLength={INQUIRY_LIMITS.name}
            required
            value={values.contactName}
            onChange={(event) => set("contactName")(event.target.value)}
            aria-invalid={errors.contactName ? true : undefined}
            aria-describedby={describedBy("contactName")}
          />
        </Field>
        <Field id={fieldId("email")} label="Business email" error={errors.email}>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            inputMode="email"
            className={inputClass}
            autoComplete="email"
            maxLength={INQUIRY_LIMITS.email}
            required
            value={values.email}
            onChange={(event) => set("email")(event.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email")}
          />
        </Field>
        <Field id={fieldId("productUrl")} label="Product link" error={errors.productUrl}>
          <input
            id={fieldId("productUrl")}
            name="productUrl"
            type="url"
            inputMode="url"
            className={inputClass}
            placeholder="https://"
            autoComplete="url"
            maxLength={INQUIRY_LIMITS.url}
            required
            value={values.productUrl}
            onChange={(event) => set("productUrl")(event.target.value)}
            aria-invalid={errors.productUrl ? true : undefined}
            aria-describedby={describedBy("productUrl")}
          />
        </Field>
        <Field
          id={fieldId("collaborationType")}
          label="Collaboration type"
          error={errors.collaborationType}
        >
          <select
            id={fieldId("collaborationType")}
            name="collaborationType"
            className={`${inputClass} appearance-none bg-[length:16px] bg-[right_center] bg-no-repeat pr-6 ${
              collaborationType ? "" : "text-scrim"
            }`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a39c91' stroke-width='1.6'%3E%3Cpath d='M5 9l7 7 7-7'/%3E%3C/svg%3E\")",
            }}
            required
            value={collaborationType}
            onChange={(event) => {
              setCollaborationType(event.target.value as InquiryTypeId | "");
              if (errors.collaborationType)
                setErrors((current) => ({ ...current, collaborationType: undefined }));
            }}
            aria-invalid={errors.collaborationType ? true : undefined}
            aria-describedby={describedBy("collaborationType")}
          >
            <option value="" disabled>
              Choose one
            </option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={fieldId("budget")} label="Budget" optional error={errors.budget}>
          <select
            id={fieldId("budget")}
            name="budget"
            className={`${inputClass} appearance-none bg-[length:16px] bg-[right_center] bg-no-repeat pr-6 ${
              values.budget ? "" : "text-scrim"
            }`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a39c91' stroke-width='1.6'%3E%3Cpath d='M5 9l7 7 7-7'/%3E%3C/svg%3E\")",
            }}
            value={values.budget}
            onChange={(event) => set("budget")(event.target.value)}
            aria-invalid={errors.budget ? true : undefined}
            aria-describedby={describedBy("budget")}
          >
            <option value="">Prefer not to say</option>
            {budgets.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </select>
        </Field>
        <Field
          id={fieldId("description")}
          label="Project description"
          hint="What's the product, what would you like made, and when do you need it?"
          error={errors.description}
          className="sm:col-span-2"
        >
          <textarea
            id={fieldId("description")}
            name="description"
            rows={6}
            maxLength={INQUIRY_LIMITS.descriptionMax}
            required
            className="mt-1 block w-full resize-y border border-grip bg-flag/60 p-4 font-serif text-read text-bounce placeholder:text-smoke focus:border-bounce focus:outline-none aria-[invalid=true]:border-bounce/70"
            value={values.description}
            onChange={(event) => set("description")(event.target.value)}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={describedBy("description", true)}
          />
        </Field>
      </div>

      {/* Hidden from people; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="inline-flex h-12 items-center bg-bounce px-6 text-ui font-medium text-duvetyne transition-colors hover:bg-white disabled:cursor-progress disabled:bg-bounce/60"
        >
          {status.kind === "sending" ? "Sending inquiry…" : "Send inquiry"}
        </button>
        {Object.values(errors).some(Boolean) ? (
          <p className="text-label text-bounce" role="alert">
            Check the highlighted fields.
          </p>
        ) : null}
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="focus:outline-none">
        {fallback ? (
          <div className="mt-8 border-l-2 border-bounce/60 pl-5">
            <p className="text-lede font-medium text-bounce">
              {status.kind === "not_configured"
                ? "This form isn't connected yet"
                : "Inquiry not sent"}
            </p>
            <p className="mt-2 max-w-[52ch] font-serif text-read text-bounce/85">
              {status.kind === "not_configured"
                ? "Your inquiry hasn't been sent. You can send the same details another way:"
                : `${status.kind === "error" ? status.message : ""} You can try again or send it another way:`}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {status.kind === "error" ? (
                <button
                  type="button"
                  onClick={() => formRef.current?.requestSubmit()}
                  className="inline-flex h-11 items-center border border-bounce/35 px-4 text-ui text-bounce hover:border-bounce"
                >
                  Try again
                </button>
              ) : null}
              {email ? (
                <a
                  href={inquiryMailto(email, fallback, typeLabel(fallback.collaborationType))}
                  className="inline-flex h-11 items-center bg-bounce px-4 text-ui font-medium text-duvetyne hover:bg-white"
                >
                  Send by email
                </a>
              ) : null}
              <button
                type="button"
                onClick={() => copyInquiry(fallback)}
                className="inline-flex h-11 items-center border border-bounce/35 px-4 text-ui text-bounce hover:border-bounce"
              >
                {copied ? "Inquiry copied" : "Copy inquiry"}
              </button>
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center border border-bounce/35 px-4 text-ui text-bounce hover:border-bounce"
              >
                Message {handle} on TikTok
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}
