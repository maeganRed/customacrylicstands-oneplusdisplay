/**
 * Wording of the inquiry form, shared by every form on the site: inline on
 * each product page (ProductDetail.astro), inside the pop-up quote dialog
 * (InquiryDialog.tsx), and on the full page /contact/. One field set,
 * declared once, so the forms cannot drift.
 */

/**
 * Example placeholders, shared by all three inquiry forms (pop-up dialog,
 * product-page inline form and /contact/). Declared in one place so the forms
 * cannot drift; the labels live in the markup, these only show inside the
 * fields until typing starts.
 */
export const formHints = {
  nameHint: "Your name",
  companyHint: "Company / brand name",
  emailHint: "name@company.com",
  phoneHint: "415 555 0132",
  quantityHint: "e.g. 500 sets",
  countryHint: "e.g. USA / Port of Los Angeles",
  requirementsHint: "e.g. 150 sets, printed header, DDP to Los Angeles",
};

/**
 * Attachment whitelist shared by the client-side check and /api/inquiry.
 * Both the last extension of the filename and the declared MIME must match
 * one entry. HEIC/HEIF accept either MIME because browsers disagree on it.
 */
export const allowedAttachmentTypes: Record<string, string[]> = {
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
  ".webp": ["image/webp"],
  ".gif": ["image/gif"],
  ".heic": ["image/heic", "image/heif"],
  ".heif": ["image/heic", "image/heif"],
  ".avif": ["image/avif"],
  ".pdf": ["application/pdf"],
};

/** Shown when a selected attachment is not on the whitelist above. */
export const fileTypeError =
  "Only JPG, PNG, WebP, GIF, HEIC, AVIF images or PDF files are allowed.";

/** Fields and small print of the inquiry form */
export const inquiryForm = {
  uploadLabel: "Drawings or references",
  uploadNote: "≤ 20MB",
  submit: "Send Inquiry",
  sending: "Sending…",
  /** Prefix of the generic failure line; the direct address is appended at runtime. */
  sendErrorBefore: "Sending failed. Please try again later or email us directly at ",
  /** Shown above the fields when a product card opened the dialog */
  productLabel: "Quoting:",
  /** Small print above the submit button on every inquiry form.
      Rendered as text + linked label + trailing period, in one line. */
  detailPrivacy: {
    beforeLink: "We only use your details to answer this inquiry. ",
    linkLabel: "Privacy Policy",
    href: "/privacy-policy/",
    afterLink: ".",
  },
  directLabel: "Prefer to write directly?",
};

/**
 * Chrome copy of the pop-up dialog. The fields come from `formHints` and
 * `inquiryForm` above; this is the panel around them. A successful submit
 * now redirects to /thank-you/ instead of replacing the form in place.
 */
export const quoteDialog = {
  eyebrow: "Request a quote",
  title: "Contact Our Team For A Free Custom POP Display Plan",
  subtitle:
    "Send the details below and Jack's team replies within one business day with a free 3D render, pricing and lead time.",
  points: [
    "24H solution confirmation, free 3D render",
    "48H sample delivery, fee refunded at 100 sets",
    "Factory-direct price from 100 sets",
  ],
  closeLabel: "Close the quote form",
};
