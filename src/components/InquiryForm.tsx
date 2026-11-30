import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  allowedAttachmentTypes,
  fileTypeError,
  formHints,
  inquiryForm,
} from "../data/inquiry";
import { site } from "../data/site";
import { initTelInput } from "../scripts/tel-input";

/** Last extension and declared MIME must both be on the whitelist. */
const isAllowedAttachment = (file: File): boolean => {
  const name = file.name.toLowerCase();
  const dot = name.lastIndexOf(".");
  const extension = dot < 0 ? "" : name.slice(dot);
  const allowed = allowedAttachmentTypes[extension];
  if (!allowed) return false;
  const mime = file.type.toLowerCase().split(";")[0].trim();
  return allowed.includes(mime);
};

interface InquiryFormProps {
  /** Prefix for every DOM id, so two instances never collide on one page. */
  idPrefix: string;
  /** Product named by the card that opened the dialog, shown above the fields. */
  productLabel?: string;
  /** Label sent as `source` so the email says which form was used. */
  source?: string;
}

/**
 * The shared quote form, used by the pop-up dialog and /contact/. It posts
 * straight to /api/inquiry (the server sends the mail via SMTP) and redirects
 * to /thank-you/ on success. Placeholders come from the single `formHints`
 * set so both instances cannot drift. The product-page inline form is a
 * separate implementation with the same submit contract.
 */
export default function InquiryForm({
  idPrefix,
  productLabel = "",
  source = "Website inquiry",
}: InquiryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  /* Flag + dial-code selector on the phone field. initTelInput overwrites the
     value with the full international number at submit, so the FormData below
     already carries the dial code. Rebuilt whenever this form mounts. */
  useEffect(() => {
    const phoneInput = formRef.current?.querySelector<HTMLInputElement>(
      'input[name="phone"]',
    );
    if (!phoneInput) return;
    return initTelInput(phoneInput);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    setError("");
    setSubmitting(true);

    /* FormData keeps the selected drawing as a real file, so the endpoint can
       attach it. Nothing is reset here: a failed send keeps every typed value. */
    const body = new FormData(form);
    body.set("source", source);
    body.set("message", String(body.get("requirements") ?? "").trim());
    body.set("pageUrl", window.location.href);
    if (productLabel) body.set("product", productLabel);

    /* Re-check at submit time: the picker check below is only a convenience,
       a crafted request must still be blocked before it reaches the server. */
    const chosen = body.get("files");
    if (chosen instanceof File && chosen.size > 0 && !isAllowedAttachment(chosen)) {
      setError(fileTypeError);
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/inquiry/", {
        method: "POST",
        body,
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok || !result?.ok) {
        throw new Error(
          result?.error ||
            `${inquiryForm.sendErrorBefore}${site.contact.email}.`,
        );
      }

      const query = new URLSearchParams({ from: source });
      if (productLabel) query.set("product", productLabel);
      window.location.href = `/thank-you/?${query.toString()}`;
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message
          ? cause.message
          : `${inquiryForm.sendErrorBefore}${site.contact.email}.`,
      );
      setSubmitting(false);
    }
  };

  const fieldId = (field: string) => `${idPrefix}-${field}`;

  return (
    <form
      ref={formRef}
      className="space-y-3.5 opd-form-compact"
      onSubmit={handleSubmit}
    >
      {/* Off-screen honeypot: humans never see it, bots fill it. */}
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label htmlFor={fieldId("website")}>Website</label>
        <input
          id={fieldId("website")}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {error && (
        <p role="alert" className="text-[13px] leading-snug text-[#D0342C]">
          {error}
        </p>
      )}

      {productLabel && (
        <p className="border-l-2 border-primary-600 bg-primary-50 px-3 py-2 text-sm leading-snug text-gray-700">
          {inquiryForm.productLabel}{" "}
          <span className="font-semibold text-gray-900">{productLabel}</span>
        </p>
      )}
      <div className="grid gap-x-[18px] gap-y-3.5 sm:grid-cols-2">
        <div>
          <label className="form-label" htmlFor={fieldId("name")}>
            Name <span className="text-[#D0342C]">*</span>
          </label>
          <input
            className="form-input"
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            placeholder={formHints.nameHint}
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("company")}>
            Company
          </label>
          <input
            className="form-input"
            id={fieldId("company")}
            name="company"
            type="text"
            autoComplete="organization"
            placeholder={formHints.companyHint}
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("email")}>
            Email <span className="text-[#D0342C]">*</span>
          </label>
          <input
            className="form-input"
            id={fieldId("email")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={formHints.emailHint}
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("phone")}>
            Phone &amp; WhatsApp
          </label>
          <input
            className="form-input"
            id={fieldId("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder={formHints.phoneHint}
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("quantity")}>
            Estimated Quantity
          </label>
          <input
            className="form-input"
            id={fieldId("quantity")}
            name="quantity"
            type="text"
            placeholder={formHints.quantityHint}
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("country")}>
            Destination <span className="text-[#D0342C]">*</span>
          </label>
          <input
            className="form-input"
            id={fieldId("country")}
            name="country"
            type="text"
            placeholder={formHints.countryHint}
            required
          />
        </div>
      </div>

      <div>
        <label className="form-label" htmlFor={fieldId("requirements")}>
          Requirements <span className="text-[#D0342C]">*</span>
        </label>
        <textarea
          className="form-textarea"
          id={fieldId("requirements")}
          name="requirements"
          rows={4}
          placeholder={formHints.requirementsHint}
          required
        ></textarea>
      </div>

      <div>
        <label className="form-label" htmlFor={fieldId("files")}>
          {inquiryForm.uploadLabel}{" "}
          <span className="font-normal text-gray-400">
            ({inquiryForm.uploadNote})
          </span>
        </label>
        <input
          className="form-file"
          id={fieldId("files")}
          name="files"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,.heic,.heif,.avif,.pdf"
          onChange={(event) => {
            const chosen = event.currentTarget.files?.[0];
            if (chosen && !isAllowedAttachment(chosen)) {
              setError(fileTypeError);
              event.currentTarget.value = "";
            } else if (error) {
              setError("");
            }
          }}
        />
      </div>

      <p className="flex items-start gap-1.5 text-left text-[12.5px] leading-[1.7] text-[#667085]">
        <svg
          className="mt-[2px] h-3 w-3 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          stroke="#245DAB"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3 8.5l3.2 3.2L13 5" />
        </svg>
        <span>
          {inquiryForm.detailPrivacy.beforeLink}
          <a
            className="font-medium text-primary-600"
            href={inquiryForm.detailPrivacy.href}
          >
            {inquiryForm.detailPrivacy.linkLabel}
          </a>
          {inquiryForm.detailPrivacy.afterLink}
        </span>
      </p>

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary mb-2.5 h-[52px] w-full disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? inquiryForm.sending : inquiryForm.submit}
      </button>

      <p className="text-left text-[12.5px] leading-[1.7] text-[#667085]">
        {inquiryForm.directLabel}{" "}
        <a
          className="font-medium text-[#245DAB]"
          href={`mailto:${site.contact.email}`}
        >
          {site.contact.email}
        </a>
        {" · "}
        <a
          className="font-medium text-[#245DAB]"
          href={site.contact.whatsappHref}
          target="_blank"
          rel="noopener"
        >
          WhatsApp
        </a>
      </p>
    </form>
  );
}
