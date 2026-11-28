/**
 * Wording of the inquiry form, shared by every form on the site: inline on
 * each product page (ProductDetail.astro), inside the pop-up quote dialog
 * (InquiryDialog.tsx), and on the full page /contact/. One field set,
 * declared once, so the forms cannot drift.
 */

/** Fields and small print of the inquiry form */
export const inquiryForm = {
  /**
   * Example placeholders, shared by all three inquiry forms (pop-up dialog,
   * product-page inline form and /contact/). The labels themselves live in
   * the markup; these hints only show inside the fields until typing starts.
   */
  nameHint: "Sarah Mitchell",
  companyHint: "Bluepeak Foods",
  emailHint: "you@company.com",
  phoneHint: "415 555 0132",
  quantityHint: "e.g. 500 sets",
  countryHint: "Los Angeles, US",
  requirementsHint: "e.g. 150 sets, printed header, DDP to Los Angeles",
  uploadLabel: "Upload drawings / reference images",
  uploadNote: "Optional, up to 20 MB",
  submit: "Send Inquiry",
  /** Shown above the fields when a product card opened the dialog */
  productLabel: "Quoting:",
  /** Small print above the submit button on every inquiry form.
      Rendered as text + linked label + trailing period, in one line. */
  detailPrivacy: {
    beforeLink:
      "We value your privacy and will only use your contact details to reach you in accordance with our ",
    linkLabel: "Privacy Policy",
    href: "/privacy-policy/",
    afterLink: ".",
  },
  directLabel: "Prefer to write directly?",
};

/**
 * Placeholders for the full RFQ form on /contact/, worded like the CN site.
 * The pop-up dialog and the product-page form keep the compact examples in
 * `inquiryForm` above; only the /contact/ instance switches to these.
 */
export const contactFormHints = {
  nameHint: "Your name",
  companyHint: "Company / brand name",
  emailHint: "name@company.com",
  countryHint: "e.g. USA / Port of Los Angeles",
  requirementsHint:
    "Dimensions, quantity, material and printing requirements — the more detail you give, the faster we can quote.",
};

/**
 * Chrome copy of the pop-up dialog. The fields themselves come from
 * `inquiryForm` above; this is the panel around them and the confirmation
 * that replaces the form once it is handed to the email app.
 */
export const quoteDialog = {
  eyebrow: "Request a quote",
  title: "Contact Our Team For A Free Custom POP Display Plan",
  subtitle:
    "Send the details below and Jack's team replies within one business day with a free 3D render, pricing and lead time.",
  points: [
    "Free 3D render in 24 hours",
    "Sample built in 2 days, fee refunded at 100 sets",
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
