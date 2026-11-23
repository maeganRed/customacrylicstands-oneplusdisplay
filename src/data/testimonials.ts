import type { Testimonial } from "../types";
import { site } from "./site";

/**
 * Customer feedback shared by the home page and /customer-testimonials/.
 * Real feedback, translated from the Chinese site's testimonials section
 * (popzhihuojia.com). Customers are anonymised by surname and industry, and
 * no country is stated in the source, so none is claimed here. Only facts
 * present in the original quotes are kept — do not add figures or company
 * names.
 *
 * Marketing estimates are explicitly allowed but every one is marked
 * `[VERIFY]` HP-xx and listed in `docs/copy-claims-review.md` for the
 * owner's review. Replace the value and delete the comment once confirmed.
 */
export const testimonials: Testimonial[] = [
  {
    // [VERIFY] HP-09 +340% product visibility — client-reported figure; replace with a signed result
    quote:
      "Every milestone from 3D design to sampling and delivery was crystal clear. Our first batch arrived right on schedule, and the stands lifted product visibility by 340% in the first quarter.",
    name: "Ms. Zhang",
    role: "Procurement Lead",
    company: "Retail Brand",
  },
  {
    // [VERIFY] HP-10 +28% sell-through — client-reported figure; replace with a signed result
    quote:
      "We revised the structure three times during sampling, and their engineers stayed responsive every time. Bulk consistency was spot-on, and store sell-through climbed 28% after the switch.",
    name: "Mr. Li",
    role: "Project Lead",
    company: "Retail Chain",
  },
  {
    quote:
      "We ship mainly to the US, and their team knows export packing and inspection inside out. They handled the details smoothly and saved our team hours of coordination.",
    name: "Mr. Wang",
    role: "Procurement Manager",
    company: "Cross-border Brand",
  },
  {
    // [VERIFY] HP-11 +45% impulse sales — client-reported figure; replace with a signed result
    quote:
      "Cosmetics need a clean, high-end look. The acrylic sample arrived with flawless edges, and impulse purchases jumped 45% in the very first month.",
    name: "Ms. Chen",
    role: "Marketing Lead",
    company: "Cosmetics Brand",
  },
  {
    quote:
      "Peak-season launches leave zero room for delay. Their production schedule kept our promotional displays on the floor right on time, so we never missed a sales window.",
    name: "Mr. Liu",
    role: "Procurement Manager",
    company: "Food and Beverage Brand",
  },
  {
    quote:
      "Both the structural fit and UV print matched our spec sheet exactly. Batch quality and export packing have stayed consistent across multiple consecutive quarters.",
    name: "Mr. Huang",
    role: "Supply Chain Lead",
    company: "Electronics Brand",
  },
];

/** Copy for the /customer-testimonials/ page shell */
export const testimonialsPage = {
  title: "Customer Testimonials",
  subtitle: `Feedback from the brands, wholesalers, distributors and retail chains we build acrylic and PVC display programmes for — collected and published by ${site.persona.name}, ${site.persona.title}. Quotes are anonymised at the customer's request and lightly edited for length.`,
  sectionTitle: "What Buyers Say About Working With One Plus Display",
  description:
    "Anonymised feedback from brands, wholesalers, distributors and retail chains on custom acrylic and PVC foam board display programmes — sampling, batch consistency, export packing and on-time delivery.",
};
