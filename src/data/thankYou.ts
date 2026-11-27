/**
 * Copy for /thank-you/, reused from the company's other site
 * (oneplusdisplay.com/thank-you/). The process block reuses the six steps in
 * `orderProcess.ts` through <ProcessSteps />, so this page can never drift
 * back to a different step count.
 */

export const thankYouCopy = {
  heading: "Inquiry Sent Successfully!",
  introBefore: "Thank you for contacting ",
  brand: "One Plus Display",
  introAfter: ".",
  receivedBefore: "We have received your request regarding ",
  /** Shown until a form submission supplies ?product=<name> in the URL */
  defaultProduct: "your display project",
  receivedAfter: ".",
  followUp:
    "Our sales team will review your requirements and reply within 24 hours.",
  factoryProfileLabel: "Factory Profile",
  returnHomeLabel: "Return Home",
  processTitle: "Our 6-Step Order Process",
} as const;
