import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { contactFormHints, inquiryForm, quoteDialog } from "../data/inquiry";
import { site } from "../data/site";
import { initTelInput } from "../scripts/tel-input";

interface InquiryFormProps {
  /** Prefix for every DOM id, so two instances never collide on one page. */
  idPrefix: string;
  /** Product named by the card that opened the dialog, shown above the fields. */
  productLabel?: string;
  /** Called after a valid submit; the dialog uses it to show its confirmation. */
  onSubmitted?: () => void;
  /**
   * "contact" is the full-page RFQ form: RFQ placeholders and no
   * "write directly" line under the button. "dialog" (default) is the pop-up
   * and keeps the compact examples plus that line.
   */
  variant?: "dialog" | "contact";
}

/**
 * The shared quote form. Static site, no backend: on submit it hands the
 * visitor's email app a ready-made draft with every field written out, then
 * lets the host decide what to show next. The product-page inline form is a
 * separate, deliberately untouched implementation.
 */
export default function InquiryForm({
  idPrefix,
  productLabel = "",
  onSubmitted,
  variant = "dialog",
}: InquiryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const hints = variant === "contact" ? contactFormHints : inquiryForm;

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
            Name <span className="text-primary-600">*</span>
          </label>
          <input
            className="form-input"
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            placeholder={hints.nameHint}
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
            placeholder={hints.companyHint}
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("email")}>
            Email <span className="text-primary-600">*</span>
          </label>
          <input
            className="form-input"
            id={fieldId("email")}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={hints.emailHint}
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
            placeholder={inquiryForm.phoneHint}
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
            placeholder={inquiryForm.quantityHint}
          />
        </div>
        <div>
          <label className="form-label" htmlFor={fieldId("country")}>
            Destination country / port{" "}
            <span className="text-primary-600">*</span>
          </label>
          <input
            className="form-input"
            id={fieldId("country")}
            name="country"
            type="text"
            placeholder={hints.countryHint}
            required
          />
        </div>
      </div>

      <div>
        <label className="form-label" htmlFor={fieldId("requirements")}>
          Requirements <span className="text-primary-600">*</span>
        </label>
        <textarea
          className="form-textarea"
          id={fieldId("requirements")}
          name="requirements"
          rows={4}
          placeholder={hints.requirementsHint}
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

      <p className="text-left text-sm leading-relaxed text-gray-500">
        {inquiryForm.detailPrivacy.beforeLink}
        <a className="nav-link" href={inquiryForm.detailPrivacy.href}>
          {inquiryForm.detailPrivacy.linkLabel}
        </a>
        {inquiryForm.detailPrivacy.afterLink}
      </p>

      <button type="submit" className="btn-primary h-[52px] w-full">
        {inquiryForm.submit}
      </button>

      {variant !== "contact" && (
        <p className="text-[11px] leading-snug text-gray-500">
          {inquiryForm.directLabel}{" "}
          <a
            className="font-medium underline hover:text-primary-600"
            href={`mailto:${site.contact.email}`}
          >
            {site.contact.email}
          </a>
          {" · "}
          <a
            className="font-medium underline hover:text-primary-600"
            href={site.contact.whatsappHref}
            target="_blank"
            rel="noopener"
          >
            WhatsApp
          </a>
        </p>
      )}
    </form>
  );
}
