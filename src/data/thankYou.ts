import { images } from "./images";

/**
 * Copy for /thank-you/, reused from the company's other site
 * (oneplusdisplay.com/thank-you/). Data files only reference images.ts, so
 * the eight step photos have their paths in the shared image map.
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
  processTitle: "Customization Process",
} as const;

export interface CustomizationStep {
  number: string;
  title: string;
  text: string;
  image: string;
  alt: string;
}

export const customizationSteps: CustomizationStep[] = [
  {
    number: "01",
    title: "Inquiry & Requirement",
    text: "Share your display specifications and retail goals. We analyze your needs to propose the best solution.",
    image: images.thankYouInquiry,
    alt: "One Plus Display sales team at work in the office",
  },
  {
    number: "02",
    title: "Quotation",
    text: "We provide a detailed cost estimate within 24 hours, offering competitive factory-direct pricing.",
    image: images.thankYouQuotation,
    alt: "Display project quotation being prepared at One Plus Display",
  },
  {
    number: "03",
    title: "Structural & Graphic Design",
    text: "Our team creates professional 3D structural and graphic designs to bring your creative concept to life.",
    image: images.thankYouDesign,
    alt: "Structural and graphic design work for a custom display stand",
  },
  {
    number: "04",
    title: "Sample Making",
    text: "We produce a physical sample for you to test the structure, size, and printing quality before bulk order.",
    image: images.thankYouSampleMaking,
    alt: "A physical display sample being made for approval",
  },
  {
    number: "05",
    title: "Sample Confirmation",
    text: "You review the sample. We refine the details until it meets your exact standards and approval.",
    image: images.thankYouSampleConfirmation,
    alt: "A finished display sample ready for customer review",
  },
  {
    number: "06",
    title: "Mass Production",
    text: "Efficient mass production begins using advanced printing and automated die-cutting technology for high output.",
    image: images.thankYouMassProduction,
    alt: "One Plus Display worker operating production machinery on the factory floor",
  },
  {
    number: "07",
    title: "Quality Control",
    text: "Strict quality inspections are performed at every stage to ensure durability and color consistency.",
    image: images.thankYouQualityControl,
    alt: "Quality inspection of finished display stands",
  },
  {
    number: "08",
    title: "Delivery",
    text: "We arrange secure packaging and global logistics to ensure your custom displays arrive on time.",
    image: images.thankYouDelivery,
    alt: "Finished displays packed and prepared for delivery",
  },
];
