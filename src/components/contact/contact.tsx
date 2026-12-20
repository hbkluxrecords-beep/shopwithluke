"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { useInquiryIntent } from "@/components/inquiry-context";
import { Magnetic } from "@/components/motion/magnetic";
import { RevealTitle } from "@/components/motion/reveal-title";
import type { InquiryTypeId, SiteConfig } from "@/content/types";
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
const ORDER: InquiryField[] = [
  "collaborationType",
  "brandName",
  "contactName",
  "email",
  "productUrl",
  "budget",
  "description",
];

const inputClass =
  "block h-14 w-full border-0 border-b border-ivory/20 bg-transparent px-0 text-lede text-ivory placeholder:text-ash/60 transition-colors focus:border-signal focus:outline-none aria-[invalid=true]:border-signal";

function Field({
  id,
  label,
  hint,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-label font-semibold text-ash">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-micro text-ash/80">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-label font-medium text-signal">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ChipGroup({
  name,
  legend,
  optional,
  options,
  value,
  onChange,
  error,
}: {
  name: string;
  legend: string;
  optional?: boolean;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="text-label font-semibold text-ash">
        {legend}
        {optional ? <span className="font-normal"> (optional)</span> : null}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`relative inline-flex h-11 cursor-pointer items-center rounded-full px-4 text-ui font-medium transition-[background-color,color,box-shadow] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal ${
                checked
                  ? "bg-signal text-set"
                  : "text-ivory/85 shadow-[inset_0_0_0_1px_rgb(244_237_225/0.2)] hover:shadow-[inset_0_0_0_1px_rgb(244_237_225/0.5)]"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
                id={`${name}-${option.value}`}
              />
              {option.label}
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-label font-medium text-signal">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function Contact({
  section,
  creator,
  email,
  inquiry,
}: {
  section: SiteConfig["contactSection"];
  creator: SiteConfig["creator"];
  email: string;
  inquiry: SiteConfig["inquiry"];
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
  const typeLabel = (id: string) => inquiry.types.find((type) => type.id === id)?.label ?? id;
  const set = (name: keyof Values) => (value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };
  const describedBy = (name: InquiryField, hint = false) =>
    [hint ? `${fieldId(name)}-hint` : null, errors[name] ? `${fieldId(name)}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const focusFirstError = (fieldErrors: InquiryFieldErrors) => {
    const first = ORDER.find((name) => fieldErrors[name]);
    if (!first) return;
    const target =
      first === "collaborationType" || first === "budget"
        ? document.querySelector<HTMLInputElement>(`input[name="${first}"]`)
        : document.getElementById(fieldId(first));
    target?.focus();
  };

  const showStatus = (next: Status) => {
    setStatus(next);
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending") return;
    const checked = validateInquiry({ ...values, collaborationType }, inquiry.budgets);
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
            ? "Too many inquiries came from this connection. Wait a few minutes and try again."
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

  async function copyInquiry(payload: InquiryPayload) {
    try {
      await navigator.clipboard.writeText(
        inquiryAsText(payload, typeLabel(payload.collaborationType)),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const fallback =
    status.kind === "not_configured" || status.kind === "error" ? status.inquiry : null;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden py-16 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-0 size-[44rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_74_28/0.14),transparent)]"
      />
      <div className="relative mx-auto max-w-[90rem] safe-x lg:px-14">
        <RevealTitle
          id="contact-title"
          text={section.title}
          className="type-title max-w-[16ch] lg:text-[clamp(4rem,7vw,7.5rem)]"
        />
        <div className="mt-10 grid gap-14 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="max-w-[36ch] font-serif text-lede text-ivory/85">{section.lede}</p>
            <div className="mt-8 flex flex-col gap-2">
              <a
                href={creator.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-14 items-center justify-between border border-ivory/15 px-5 transition-colors hover:border-signal"
              >
                <span className="text-label text-ash">DM on TikTok</span>
                <span className="flex items-center gap-2 text-ui font-semibold">
                  {creator.handle}
                  <ArrowUpRightIcon
                    width={16}
                    height={16}
                    className="text-signal transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </a>
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="group flex h-14 items-center justify-between border border-ivory/15 px-5 transition-colors hover:border-signal"
                >
                  <span className="text-label text-ash">Email</span>
                  <span className="truncate text-ui font-semibold">{email}</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            {status.kind === "sent" ? (
              <div
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className="border-l-4 border-signal pl-6 focus:outline-none"
              >
                <p className="type-poster text-[2.5rem]">Inquiry sent</p>
                <p className="mt-3 font-serif text-lede text-ivory/85">
                  Thanks. I&apos;ll reply to {status.email}.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus({ kind: "idle" })}
                  className="mt-6 inline-flex h-12 items-center border border-ivory/25 px-5 text-ui font-semibold hover:border-signal"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-9">
                <ChipGroup
                  name="collaborationType"
                  legend="What do you have in mind?"
                  options={inquiry.types.map((type) => ({ value: type.id, label: type.label }))}
                  value={collaborationType}
                  onChange={(value) => {
                    setCollaborationType(value as InquiryTypeId);
                    if (errors.collaborationType)
                      setErrors((current) => ({ ...current, collaborationType: undefined }));
                  }}
                  error={errors.collaborationType}
                />
                <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
                  <Field id={fieldId("brandName")} label="Brand name" error={errors.brandName}>
                    <input
                      id={fieldId("brandName")}
                      name="brandName"
                      className={inputClass}
                      autoComplete="organization"
                      maxLength={INQUIRY_LIMITS.name}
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
                      placeholder="brand.com/product"
                      className={inputClass}
                      autoComplete="url"
                      maxLength={INQUIRY_LIMITS.url}
                      value={values.productUrl}
                      onChange={(event) => set("productUrl")(event.target.value)}
                      aria-invalid={errors.productUrl ? true : undefined}
                      aria-describedby={describedBy("productUrl")}
                    />
                  </Field>
                </div>
                <ChipGroup
                  name="budget"
                  legend="Budget"
                  optional
                  options={[
                    { value: "", label: "Prefer not to say" },
                    ...inquiry.budgets.map((budget) => ({ value: budget, label: budget })),
                  ]}
                  value={values.budget}
                  onChange={set("budget")}
                  error={errors.budget}
                />
                <Field
                  id={fieldId("description")}
                  label="Tell me about it"
                  hint="What's the product, what would you like made, and when do you need it?"
                  error={errors.description}
                >
                  <textarea
                    id={fieldId("description")}
                    name="description"
                    rows={5}
                    maxLength={INQUIRY_LIMITS.descriptionMax}
                    className="mt-3 block w-full resize-y border border-ivory/15 bg-lift/70 p-4 font-serif text-lede text-ivory transition-colors focus:border-signal focus:outline-none aria-[invalid=true]:border-signal"
                    value={values.description}
                    onChange={(event) => set("description")(event.target.value)}
                    aria-invalid={errors.description ? true : undefined}
                    aria-describedby={describedBy("description", true)}
                  />
                </Field>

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

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Magnetic className="block w-full sm:w-auto">
                    <button
                      type="submit"
                      disabled={status.kind === "sending"}
                      className="flex h-16 w-full items-center justify-center gap-3 bg-signal px-10 text-lede font-bold text-set shadow-[0_16px_50px_-14px_rgb(255_74_28/0.9)] transition-transform active:scale-[0.98] disabled:cursor-progress disabled:opacity-70 sm:w-auto"
                    >
                      {status.kind === "sending" ? (
                        <>
                          <span
                            className="spin block size-5 rounded-full border-2 border-set/30 border-t-set"
                            aria-hidden="true"
                          />
                          Sending inquiry…
                        </>
                      ) : (
                        "Send inquiry"
                      )}
                    </button>
                  </Magnetic>
                  {Object.values(errors).some(Boolean) ? (
                    <p className="text-label font-medium text-signal" role="alert">
                      A few details need fixing.
                    </p>
                  ) : null}
                </div>

                <div
                  ref={statusRef}
                  tabIndex={-1}
                  aria-live="polite"
                  className="focus:outline-none"
                >
                  {fallback ? (
                    <div className="border-l-4 border-signal pl-5">
                      <p className="text-lede font-semibold">
                        {status.kind === "not_configured"
                          ? "This form isn't connected yet"
                          : "Inquiry not sent"}
                      </p>
                      <p className="mt-2 max-w-[50ch] font-serif text-read text-ivory/85">
                        {status.kind === "not_configured"
                          ? "Your inquiry hasn't been sent. Send the same details another way:"
                          : `${status.kind === "error" ? status.message : ""} Try again, or send it another way:`}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {status.kind === "error" ? (
                          <button
                            type="button"
                            onClick={() => formRef.current?.requestSubmit()}
                            className="h-11 border border-ivory/25 px-4 text-ui"
                          >
                            Try again
                          </button>
                        ) : null}
                        {email ? (
                          <a
                            href={inquiryMailto(
                              email,
                              fallback,
                              typeLabel(fallback.collaborationType),
                            )}
                            className="inline-flex h-11 items-center bg-ivory px-4 text-ui font-semibold text-set"
                          >
                            Send by email
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => copyInquiry(fallback)}
                          className="h-11 border border-ivory/25 px-4 text-ui"
                        >
                          {copied ? "Inquiry copied" : "Copy inquiry"}
                        </button>
                        <a
                          href={creator.tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-11 items-center border border-ivory/25 px-4 text-ui"
                        >
                          DM {creator.handle}
                        </a>
                      </div>
                    </div>
                  ) : null}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
