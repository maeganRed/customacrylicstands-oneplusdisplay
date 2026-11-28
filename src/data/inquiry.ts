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

/** Fields and small print of the inquiry form */
export const inquiryForm = {
  uploadLabel: "Drawings or references",
  uploadNote: "≤ 20MB",
  submit: "Send Inquiry",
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
 * `inquiryForm` above; this is the panel around them and the confirmation
 * that replaces the form once it is handed to the email app.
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
  mailSubject: "Quote request from the website",
  sentTitle: "Your Request Is Ready to Send",
  sentBody:
    "Your email app should have opened with the details filled in. If it did not, message us on WhatsApp or email the factory directly: the team answers within one business day.",
  sentWhatsapp: "Message us on WhatsApp",
  sentAgain: "Send another request",
};
