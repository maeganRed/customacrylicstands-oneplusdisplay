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
  nameHint: "e.g. Sarah Mitchell",
  companyHint: "e.g. Bluepeak Foods",
  emailHint: "e.g. sarah@bluepeakfoods.com",
  phoneHint: "e.g. +1 415 555 0132",
  qtyHint: "e.g. 100 sets",
  countryHint: "e.g. United States / Los Angeles",
  requirementsHint:
    "e.g. 5 oz glass bottles, three tiers, 24 per shelf. 150 sets, printed header, DDP to Los Angeles.",
  uploadLabel: "Upload drawings / reference images",
  uploadNote: "Optional, up to 20 MB",
  uploadHint:
    "The file itself is not attached to the email draft — add it in your email app after submitting, or send it via WhatsApp.",
  submit: "Send Inquiry",
  /** Shown above the fields when a product card opened the dialog */
  productLabel: "Quoting:",
  privacy:
    "By submitting you agree that we may process these details to answer your inquiry. We do not share contact data with third parties.",
  /** Small print above the submit button on the inline product-detail form.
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
 * Quantity picker of the pop-up dialog: a dropdown mirroring the home-page
 * quantity tiers, plus a custom option that has to clear the MOQ of 100 sets.
 */
export const quantitySelect = {
  placeholder: "Select a quantity tier",
  options: [
    "100–299 sets",
    "300–999 sets",
    "1,000–9,999 sets",
    "10,000+ sets",
  ],
  customLabel: "Custom quantity",
  customPlaceholder: "e.g. 250 sets",
  customMin: 100,
  customError:
    "Custom quantity starts at 100 sets — the MOQ per design.",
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
