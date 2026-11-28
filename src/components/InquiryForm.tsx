import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { formHints, inquiryForm, quoteDialog } from "../data/inquiry";
import { site } from "../data/site";
import { initTelInput } from "../scripts/tel-input";

interface InquiryFormProps {
  /** Prefix for every DOM id, so two instances never collide on one page. */
  idPrefix: string;
  /** Product named by the card that opened the dialog, shown above the fields. */
  productLabel?: string;
  /** Called after a valid submit; the dialog uses it to show its confirmation. */
  onSubmitted?: () => void;
}

/**
 * The shared quote form. Static site, no backend: on submit it hands the
 * visitor's email app a ready-made draft with every field written out, then
 * lets the host decide what to show next. Placeholders come from the single
 * `formHints` set so this form, the /contact/ instance and the product-page
 * inline form cannot drift. The product-page inline form is a separate,
 * deliberately untouched implementation.
 */
export default function InquiryForm({
  idPrefix,
  productLabel = "",
  onSubmitted,
}: InquiryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const value = (field: string): string => String(form.get(field) ?? "").trim();

    /** Drawing names are listed in the email; the files themselves are attached later */
    const filesInput = event.currentTarget.elements.namedItem("files");
    const files =
      filesInput instanceof HTMLInputElement && filesInput.files
        ? Array.from(filesInput.files)
            .map((file) => file.name)
            .join(", ")
        : "";

    const body = [
      `Name: ${value("name")}`,
      value("company") && `Company: ${value("company")}`,
      `Email: ${value("email")}`,
      value("phone") && `Phone & WhatsApp: ${value("phone")}`,
      value("quantity") && `QTY (sets): ${value("quantity")}`,
      `Destination country / port: ${value("country")}`,
      ...(productLabel ? [`Product: ${productLabel}`] : []),
      files && `Drawings / references to follow: ${files}`,
      "",
      "Requirements:",
      value("requirements"),
    ]
      .filter(Boolean)
      .join("\r\n");

    const subject = quoteDialog.mailSubject;
    window.location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    onSubmitted?.();
  };

  const fieldId = (field: string) => `${idPrefix}-${field}`;

  return (
    <form
      ref={formRef}
      className="space-y-3.5 opd-form-compact"
      onSubmit={handleSubmit}
    >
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
          accept=".pdf,.png,.jpg,.jpeg,.webp,.ai,.psd,.dwg,.dxf,.step,.stp"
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

      <button type="submit" className="btn-primary mb-2.5 h-[52px] w-full">
        {inquiryForm.submit}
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
