import type { FaqItem } from "../types";

/**
 * FAQ copy for /faq/. Answers are limited to terms we can hold to: minimum
 * order, sampling, lead times, tolerance, packing and trade terms. Certificate
 * numbers, price ranges and test standards are deliberately not claimed.
 */
export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export const faqGroups: FaqGroup[] = [
  {
    title: "Ordering & minimums",
    items: [
      {
        question: "What is your MOQ, sample time, and bulk lead time?",
        answer:
          "Our MOQ is 100 sets per design. Free 3D renders arrive within 24 hours, standard physical samples take 48 hours (about US$100, refunded at 100 sets), and bulk production ships in 12–15 days after sample approval and deposit.",
      },
      {
        question: "Can several designs share one order?",
        answer:
          "Yes. Color or artwork variants of the same structure can be produced in one run, as long as the split is agreed at quoting stage. A different structure counts as a separate design and needs its own 100 sets.",
      },
      {
        question: "Do you sell to individuals?",
        answer:
          "No. We work business to business with brands, retail chains, distributors and display companies. Every order starts from a project brief rather than a shopping cart.",
      },
      {
        question: "How much does a custom acrylic or PVC display stand cost?",
        answer:
          "Unit price depends on stand dimensions, material type and thickness, UV print coverage, hardware (locks, LEDs, spinners), packing method, and order volume. Unit costs drop as quantities scale from 100 sets to 1,000+ or 10,000+ sets. Send your product size and target quantity for a clear line-item quote within 24 hours.",
      },
      {
        question: "How long is a quotation valid?",
        answer:
          "Seven days from issue. Acrylic sheet and PVC foam board prices move with the market, so a longer price hold needs a material price adjustment clause — tell us if your budget cycle runs longer.",
      },
      {
        question: "What payment methods do you accept?",
        answer:
          "The mainstream international methods, with the deposit and balance split agreed per project and written into the proforma invoice. We do not publish a fixed split because it depends on order value and trade term.",
      },
    ],
  },
  {
    title: "Design & sampling",
    items: [
      {
        question: "Is the 3D design really free?",
        answer:
          "Yes. Send a drawing, a photo or a rough sketch with your inquiry and our design team returns a 3D render in 24 hours, then revises it until you approve the structure. There is no charge and no obligation to order.",
      },
      {
        question: "How long does a sample take?",
        answer:
          "48 hours for a standard acrylic or PVC foam board build, counted from approved artwork and dimensions. Structures with locks, lighting or multiple bonded parts take longer and we say so before you commit.",
      },
      {
        question: "What does a sample cost?",
        answer:
          "Around US$100 for mainstream acrylic and PVC builds, varying with the complexity of the project. The fee is refunded once your order reaches 100 sets.",
      },
      {
        question: "Can you match our brand color?",
        answer:
          "Yes. We print against Pantone references and check the result under color-calibrated lighting before sending a physical proof, because a screen render will not settle a color match.",
      },
      {
        question:
          "Can you print our brand logo and full-color graphics on acrylic and PVC?",
        answer:
          "Yes. Because every display is built from scratch, we send a custom die-line template based on your signed structural drawing. Your team places brand graphics directly onto the template, or our designers lay out your artwork before direct-to-substrate UV flatbed printing.",
      },
    ],
  },
  {
    title: "Materials & structure",
    items: [
      {
        question: "Acrylic or PVC foam board — which should we choose?",
        answer:
          "Acrylic when the product must be seen through the stand: beauty, electronics, spirits, collectibles. PVC foam board when the message is printed at scale and the unit has to survive a long campaign in a damp or chilled aisle. Mixed briefs use acrylic shelves or headers on a foam board body.",
      },
      {
        question: "What is the largest single piece you can make?",
        answer:
          "One sheet of material prints and cuts up to 1.2 × 2.4 m. Anything larger is a designed assembly of parts, so tell us the finished dimensions early and we will show you where the seams land.",
      },
      {
        question: "What tolerance do you hold?",
        answer:
          "±1 mm on cut and drilled dimensions, checked at final inspection. That matters for multi-unit rollouts: a shelf from one unit drops into any other in the run.",
      },
      {
        question: "Can you build irregular shapes, multi-tier or rotating stands?",
        answer:
          "Yes. Irregular and multi-tier structures are routine, usually screw-fixed. Rotating stands are built with turntable or castor fittings, and units can carry LED lighting or an LED screen. Hardware we do not produce ourselves is sourced and assembled in-house.",
      },
      {
        question: "How much weight can each display shelf hold?",
        answer:
          "Shelf load capacity is engineered around your exact product weight, shelf span, and material thickness during the 3D design stage. For heavier bottles or boxed goods, we add thicker sheets, folded lips, or center support spines and test the load before bulk shipment.",
      },
    ],
  },
  {
    title: "Production, quality & documents",
    items: [
      {
        question: "How long does bulk production take?",
        answer:
          "12–15 days after the sample is approved and the deposit is received. The window covers printing, cutting, edge finishing, bonding, assembly, inspection and packing, because every step runs on our own floor.",
      },
      {
        question: "How do you guarantee quality across a bulk order?",
        answer:
          "Five full-time QC inspectors run three gates on every batch: incoming sheet checks, in-line dimensional and print checks (±1 mm tolerance), and pre-shipment load, drop, and packing tests. Every order ships with a signed batch inspection sheet and test videos.",
      },
      {
        question:
          "What is the difference between a display manufacturer and a trading company?",
        answer:
          "A manufacturer runs the production steps in its own plant; a trading company sources them from several. One Plus Display runs every step in our 23,000 m² plant, and we work with both: brands and retail chains buy direct, while trading companies and agencies bring their client programs to the same floor on the same factory terms.",
      },
      {
        question: "Do you provide test reports?",
        answer:
          "We film load, drop and transport checks in-house and send the footage with the shipping documents. We do not claim accreditation against a published test standard, so we will not quote a standard number we cannot evidence.",
      },
      {
        question: "Which certificates can you provide?",
        answer:
          "We hold amfori BSCI and Sedex for social compliance, FSC chain of custody for certified board and paper, RoHS for material safety, CE conformity for the European market and UL-recognised components for lighted units. Copies and audit reports go out with your quote, and you are welcome to verify originals during a factory visit or a live video tour. We publish no certificate numbers on the website.",
      },
    ],
  },
  {
    title: "Packing & shipping",
    items: [
      {
        question: "How are the stands packed?",
        answer:
          "Cartons for flat-packed and knock-down units, wooden crates with foam blocking for assembled acrylic, paper corner protection on printed faces and edges, and pallets where the destination warehouse needs them. Container load rate is above 90%.",
      },
      {
        question: "Do displays ship flat-packed, pre-assembled, or pre-filled?",
        answer:
          "We offer all three. Flat-pack is our default for export to reach a 90%+ container load rate and cut freight costs. We also ship pre-assembled units in wooden crates, or co-pack your merchandise into pre-filled displays at our Dongguan factory for direct delivery to your warehouse or distribution center.",
      },
      {
        question: "Which trade terms do you quote?",
        answer:
          "FOB, CIF and DDP. FOB when you use your own forwarder, CIF when you want us to handle freight to your port, DDP when the goods need to arrive duty paid at your warehouse.",
      },
      {
        question: "Can a large rollout be shipped in stages?",
        answer:
          "Yes. Production and packing are split into scheduled drops so your warehouse is not buried, and a late artwork change then affects only the drops that have not yet run.",
      },
      {
        question:
          "Do you ship custom displays to the US, Europe and Australia?",
        answer:
          "Yes. Around half of our orders go to the United States, a fifth to Europe, a tenth to Australia and the rest to the Middle East and other markets. All four are routine destinations for us, quoted FOB, CIF or DDP with export documents on every shipment.",
      },
    ],
  },
];

/** Head copy for the /faq/ page */
export const faqPage = {
  title:
    "Custom Display Stand FAQ: MOQ, Samples, Materials & Shipping | One Plus Display",
  description:
    "Direct answers for B2B buyers ordering custom acrylic and PVC foam board display stands: 100-set MOQ, free 24h 3D renders, 48H samples, lead times, and FOB/CIF/DDP shipping.",
  h1: "Custom Display Stand Manufacturer FAQ",
  subtitle:
    "Minimum order, sampling, materials, lead times, packing and trade terms — the answers buyers ask for first.",
};

/** Closing call to action on the FAQ page */
export const faqCta = {
  title: "Contact Our Team For A Free Custom POP Display Plan",
  description:
    "Tell us your product size, target quantity and market. We reply with a 3D render, a sample date and a price from 100 sets.",
};
