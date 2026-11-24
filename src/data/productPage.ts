import type { FaqItem, Product, ProductValue, SpecRow } from "../types";

/**
 * Copy shared by every product page: the four highlights under the gallery,
 * the trust row below them, the four product features, the closing call to
 * action, the specification small print, and the generator that writes five
 * product questions from the product title. The inquiry form wording lives
 * in `inquiry.ts`, because the pop-up quote dialog uses the same fields.
 *
 * Per-product content (photos, title, description, specification lines) lives
 * in `products.ts`. Nothing here repeats it, and this file imports nothing but
 * types, so the two can never form a circular dependency.
 */

/** Small print under the specification table, shared by every product */
export const productSpecNote =
  "Product photos are for reference only. Every stand can be customized in size, material, color, print and branding before the first production run.";

/** Icon names are keys so this file stays free of component imports */
export interface ProductHighlight {
  icon: "truck" | "timer" | "eye" | "wrench";
  title: string;
}

/** Four short labels in the 2×2 strip under the product gallery */
export const productHighlights: ProductHighlight[] = [
  { icon: "truck", title: "Ships Flat" },
  { icon: "timer", title: "Fast Turnaround" },
  { icon: "eye", title: "Brand-Ready Print" },
  { icon: "wrench", title: "Tool-Free Assembly" },
];

/** Trust row under the highlights: review stars, referrals link, service points */
export const productTrust = {
  stars: 6,
  referrals: { label: "See Our Client Referrals", href: "/customer-testimonials/" },
  points: ["Free Design", "24h Response", "MOQ 100 Units (test run)"],
};

/** Four feature cards that fill the Features section on every product page */
export const productFeatures: ProductValue[] = [
  {
    title: "Flat-Pack Design, Lower Freight",
    description:
      "Every unit knocks down to panels and packs flat, so a 40HQ carries product instead of air — a container load rate above 90%, which is the difference between a display that ships profitably and one that does not.",
  },
  {
    title: "2-Day Samples, 12–15 Day Bulk Runs",
    description:
      "A free 3D render comes back within 24 hours and a physical sample is built and photographed in 2 days. Once you sign the drawing, bulk production runs in 12–15 days.",
  },
  {
    title: "Print That Sells From Across the Aisle",
    description:
      "Edge-to-edge UV or screen printing on a rigid, smooth board, colour-matched to your brand. Headers, shelves and side panels carry the campaign, not just a logo.",
  },
  {
    title: "Tool-Free Assembly for Store Staff",
    description:
      "Cam locks, dowels and tab-and-slot joints let a store team stand the unit up in minutes — no tools, no glue, no instruction sheet.",
  },
];

/**
 * The five questions on every product page are generated from that product's
 * own title, so a new upload gets keyword-relevant copy without anyone writing
 * FAQ text. The title is `Main product name - Custom subtitle`; the part before
 * the dash, with the wholesale prefix dropped, is the product phrase the
 * questions are built around, e.g. "lockable acrylic lighter display case".
 */
const productKeyword = (name: string): string => {
  const main = name.split(" - ")[0].trim();
  /* Lowercased so it reads mid-sentence; industry acronyms keep their case */
  return main
    .replace(/^wholesale\s+/i, "")
    .trim()
    .toLowerCase()
    .replace(/\bpvc\b/g, "PVC");
};

/**
 * Five questions derived from the product title, its description and the
 * customization service: contents, layout, materials, MOQ and lead times.
 * Every figure here is already published elsewhere on the site.
 */
export function productFaqsFor(
  product: Pick<Product, "name" | "description">,
): FaqItem[] {
  const keyword = productKeyword(product.name);

  return [
    {
      question: `What does this ${keyword} include?`,
      answer: `${product.description} The specification panel above lists the material, build detail, options and packing for this build, and anything on that list can be re-cut, re-printed or re-specified before production starts.`,
    },
    {
      question: "Can the size, shelf count and layout be customized?",
      answer: `Yes. Every ${keyword} is drawn from your pack sizes, shelf space and planogram: height, width, shelf pitch, lock or lighting, and the printed panels are all adjustable. A free 3D render comes back in 24 hours and is revised until you sign the drawing — the unit is built from sheet, not from a mold, so a change costs drawing time rather than tooling.`,
    },
    {
      question: "Which materials and finishes can you build it in?",
      answer:
        "High-clarity or colored cast acrylic and PVC foam board, cut, diamond-polished, printed and assembled in one plant. LED strips, castors and turntables are sourced and fitted in-house, so a mixed-material build still arrives as one finished stand.",
    },
    {
      question: `What is the minimum order for a custom ${keyword}?`,
      answer:
        "100 sets per design, for both acrylic and PVC builds. Artwork or color variants of the same structure can share one production run — agree the split at quoting stage. We supply wholesale and bulk orders only.",
    },
    {
      question: "How long do the sample and the bulk order take?",
      answer:
        "A standard sample is built in 2 days once dimensions and artwork are approved, and bulk production runs 12–15 days after sample approval. The sample is around US$100 depending on complexity and is refunded once your order reaches 100 sets.",
    },
  ];
}

/** Closing call to action, shared by every product page */
export const productCta = {
  title: "Need Jack's Team to Review Your Stand Specification?",
  description:
    "Share your product size, target quantity, artwork status and the retail channel the stand ships to. Jack's team returns a structure plan, a free 3D render, a sample date and a factory-direct price from 100 sets.",
};

/** Key terms repeated beside the six order steps */
export const productOrderTerms: SpecRow[] = [
  { label: "Minimum order", value: "100 sets per design" },
  { label: "3D render", value: "Free, in 24 hours" },
  { label: "Sample build time", value: "2 days" },
  { label: "Bulk lead time", value: "12–15 days after approval" },
  { label: "Trade terms", value: "FOB / CIF / DDP" },
];
