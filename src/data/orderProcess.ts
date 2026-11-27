import type { FaqItem, NavLink } from "../types";
import { images } from "./images";

/**
 * Order process copy for /order-process/: the steps from enquiry to container,
 * plus the terms a buyer needs before starting. All figures come from the
 * company fact sheet.
 */
export interface OrderStep {
  step: string;
  title: string;
  text: string;
  bullets: string[];
  /** 4:3 photo for the home-page card; the /order-process/ list ignores it */
  image?: string;
  alt?: string;
}

/** Head, meta and H1 for the order process overview page */
export const orderProcessSeo = {
  title:
    "Custom Display Stand Order Process | 3D Design to Export Shipping | One Plus Display",
  description:
    "See how One Plus Display manages custom acrylic and PVC display orders in 6 stages: free 24-hour 3D render, 2-day sample, 12–15 day bulk production, QC, and FOB/CIF/DDP shipping.",
  h1: "Custom Display Stand Order Process: From Brief to Export Container",
};

export const orderProcessIntro =
  "One Plus Display runs every custom acrylic and PVC foam board display order through six fixed stages in our Dongguan factory. The first three stages are free: concept review, structural 3D rendering in 24 hours, and drawing revisions until sign-off. A physical sample takes 2 days for about US$100, which we refund at 100 sets. Bulk production ships in 12–15 days on FOB, CIF, or DDP terms.";

export const orderSteps: OrderStep[] = [
  {
    step: "01",
    title: "Share Your Brief",
    text: "Send your product photos, dimensions, weight, shelf space, and target quantity. A quick sketch or reference photo is enough—no formal CAD needed.",
    bullets: [
      "No account or deposit to start",
      "Material advice included — acrylic or PVC foam board",
      "One contact from brief to delivery",
    ],
    image: images.placeholderProcess01,
    alt: "Placeholder for a photo of product dimensions, drawings and reference images at the brief",
  },
  {
    step: "02",
    title: "Get Your Free 3D Render & Quote",
    text: "Within 24 hours, our engineers calculate shelf load and materials, then send back a free 3D render and a clear, itemized quote.",
    bullets: [
      "Free 3D render in 24 hours",
      "MOQ 100 sets per design, quotation valid 7 days",
      "FOB, CIF or DDP quoted to your destination",
    ],
    image: images.placeholderProcess02,
    alt: "Placeholder for a photo of a 3D display render beside its quotation",
  },
  {
    step: "03",
    title: "Approve the Final Drawing",
    text: "We revise the dimensions, graphics, and finishes free of charge until you sign off. Your signed drawing locks in the exact production standard.",
    bullets: [
      "Render revised until you approve the structure",
      "Pantone references confirmed before printing",
      "Approved drawing becomes the production reference",
    ],
    image: images.placeholderProcess03,
    alt: "Placeholder for a photo of an approved display drawing and artwork proof",
  },
  {
    step: "04",
    title: "Test Your 2-Day Sample",
    text: "We build your physical sample on our main production line and ship it for hands-on approval. That approved unit becomes our QC benchmark.",
    bullets: [
      "Sample built in 2 days for standard structures",
      "Sample fee about US$100, refunded at 100 sets",
      "Sample becomes the inspection reference for the batch",
    ],
    image: images.placeholderProcess04,
    alt: "Placeholder for a photo of a pre-production display sample on the bench",
  },
  {
    step: "05",
    title: "Mass Production & QC",
    text: "Printing, fabrication, and assembly run to ±1 mm tolerance, with strict dimensional checks at every stage so every unit matches your approved sample.",
    bullets: [
      "12–15 days on our own factory floor",
      "Dimensional checks held to ±1 mm",
      "Scheduled drops for rollouts larger than one container",
    ],
    image: images.placeholderProcess05,
    alt: "Placeholder for a photo of acrylic cutting and assembly on the production line",
  },
  {
    step: "06",
    title: "Pack, Ship & Roll Out",
    text: "We load-test, photograph, and pack your order for 90%+ container efficiency, then ship FOB, CIF, or DDP—with split deliveries to match your rollout.",
    bullets: [
      "Cartons or wooden crates with corner protection",
      "Load, drop and transport checks filmed and shared",
      "Packed-unit photos sent before loading",
    ],
    image: images.placeholderProcess06,
    alt: "Placeholder for a photo of packed cartons and container loading",
  },
];

/* --------------------------------------------------------------------------
   Stage pages, one per step: /order-process/<slug>/
   -------------------------------------------------------------------------- */

/** One titled block inside a stage page: a paragraph, a list, or both */
export interface OrderStageSection {
  title: string;
  body?: string;
  bullets?: string[];
}

/**
 * One stage of the order process. `slug` and `label` are mirrored in
 * `navigation.ts` (data files only import `images.ts`), so changing a slug
 * means editing both.
 */
export interface OrderStage {
  /** URL segment, e.g. "concept-design" — must match the nav href */
  slug: string;
  /** Name used in the navigation, breadcrumbs and previous / next links */
  label: string;
  /** Banner subheading: what this stage covers */
  subtitle: string;
  /** Full <title> from the SEO plan; BaseLayout adds no second suffix */
  seoTitle: string;
  /** <meta name="description"> */
  seoDescription: string;
  /** Page heading, longer than the navigation label */
  h1: string;
  /** Opening paragraph, after the "Stage N of 6" marker */
  intro: string;
  /** Two or three titled blocks with the stage detail */
  sections: OrderStageSection[];
  /** Two questions answered at the end of the stage page */
  faqs: FaqItem[];
  /** Label of the closing call-to-action button */
  ctaLabel: string;
  /** In-body links to related pages */
  relatedLinks: NavLink[];
}

/**
 * The six stages, in the order they appear in the navigation and in the
 * previous / next links on each stage page.
 */
export const orderStages: OrderStage[] = [
  {
    slug: "concept-design",
    label: "Concept Design",
    subtitle:
      "The first stage: your product, your brief and your target market turned into a display concept worth quoting.",
    seoTitle:
      "Stage 1: Custom Display Concept Design | Free 24-Hour 3D Render | One Plus Display",
    seoDescription:
      "Start your custom acrylic or PVC display project with a free 3D concept render in 24 hours. Send product sizes, weight, and retail channel—no CAD files required.",
    h1: "Stage 1: Custom Retail Display Concept Design",
    intro:
      "Concept design turns your product dimensions, weight, and retail channel into a free 3D display render within 24 hours. At One Plus Display, you do not need finished CAD files to start. Our Shenzhen project team and Dongguan engineers review how your products sit on the shelf, then propose a custom acrylic or PVC foam board display built around your exact SKU.",
    sections: [
      {
        title: "What You Send Us",
        bullets: [
          "Product dimensions (width, depth, height in mm or inches) and weight per unit.",
          "How many units each shelf or stand must hold.",
          "Target retail channel, such as supermarket aisles, convenience store counters, or specialty shops.",
          "Reference photos, a hand sketch, or your brand guidelines if available.",
          "Estimated order quantity (MOQ 100 sets per design) and destination country.",
        ],
      },
      {
        title: "What Our Engineers Deliver in 24 Hours",
        bullets: [
          "A 3D visual render showing overall stand shape, tier layout, and branding zones.",
          "Material recommendations comparing clear or colored acrylic, PVC foam board (Sintra / Foamex), or a combined build.",
          "An itemized factory-direct quote valid for 7 days under FOB, CIF, or DDP terms.",
        ],
      },
      {
        title: "Why Concept Review Matters for Retail Rollouts",
        body: "Every display we make is engineered from scratch, never pulled from generic stock. Checking store footprint rules, eye-level placement, and restocking access during Stage 1 prevents costly redesigns later. You receive unlimited free revisions until the concept matches your brand planogram.",
      },
    ],
    faqs: [
      {
        question: "Do I need technical drawings to start concept design?",
        answer:
          "No. Send product photos, basic dimensions, unit weight, and your target quantity. Our engineers build the 3D concept for free within 24 hours.",
      },
      {
        question: "Can you combine acrylic and PVC foam board in one concept?",
        answer:
          "Yes. We often pair a rigid PVC foam board body with clear acrylic shelves or dividers to balance durability and unit cost.",
      },
    ],
    ctaLabel: "Send Your Product Sizes for a Free 24h 3D Render",
    relatedLinks: [
      {
        label: "Explore our custom POP display builds",
        href: "/pop-retail-displays/",
      },
      {
        label: "Compare acrylic and PVC foam board",
        href: "/news/acrylic-or-pvc-foam-board-display-stand/",
      },
    ],
  },
  {
    slug: "structural-design",
    label: "Structural Design",
    subtitle:
      "The second stage: the structure of the stand, the material it is built from and how it carries the load.",
    seoTitle:
      "Stage 2: Display Stand Structural Design & Load Engineering | One Plus Display",
    seoDescription:
      "Our engineers design custom acrylic and PVC display structures for shelf load, ±1 mm assembly fit, and 90%+ flat-pack container loading before sampling starts.",
    h1: "Stage 2: Structural Engineering for Acrylic & PVC Displays",
    intro:
      "Structural design converts your approved 3D concept into production-ready engineering drawings built for real store weight and international freight. One Plus Display engineers calculate sheet thickness, joint strength, and packing breakdown in-house at our Dongguan plant. Every panel is planned within our ±1 mm cutting tolerance and 1.2 × 2.4 m maximum sheet size.",
    sections: [
      {
        title: "What We Engineer in Stage 2",
        bullets: [
          "Material thickness and load path: Selecting the right acrylic or PVC foam board thickness, base reinforcement, and center support spines for your product weight.",
          "Fabrication methods: Specifying laser cutting, CNC routing, heat bending, solvent bonding, or slot-and-tab interlocking joints.",
          "Hardware integration: Planning cutouts and mounting points for sourced cam locks, hinges, LED light strips, spinners, or castors.",
          "Packing efficiency: Designing knock-down flat-pack joints so store staff assemble stands quickly without tools while maximizing container space above 90%.",
        ],
      },
      {
        title: "Free Revisions Until Sign-Off",
        body: "We share clear dimensional drawings showing overall size, shelf clearance, and assembly logic. Revisions remain 100% free until you sign off. Once approved, the structural drawing generates the exact die-line template for your graphic artwork in Stage 3.",
      },
    ],
    faqs: [
      {
        question: "How do you make sure shelves do not sag under heavy products?",
        answer:
          "Our engineers adjust sheet thickness, add folded lip edges, or build internal support ribs based on your exact unit weight and shelf span.",
      },
      {
        question: "Can we choose between flat-pack and pre-assembled structures?",
        answer:
          "Yes. We design for flat-pack export by default to cut freight costs, or engineer rigid glued units for wooden-crate delivery if your stores require zero assembly.",
      },
    ],
    ctaLabel: "Request Structural Review for Your Display Brief",
    relatedLinks: [
      {
        label: "Our load and drop testing standards",
        href: "/quality/",
      },
    ],
  },
  {
    slug: "graphic-design",
    label: "Graphic Design",
    subtitle:
      "The third stage: artwork, print layout and branding prepared for UV printing.",
    seoTitle:
      "Stage 3: Display Stand Graphic Layout & Die-Line Setup | One Plus Display",
    seoDescription:
      "Prepare print-ready artwork for custom UV-printed acrylic and PVC displays using our exact die-line templates, Pantone color matching, and pre-print proof approval.",
    h1: "Stage 3: Die-Line Artwork Setup & Print Preparation",
    intro:
      "Graphic design maps your brand artwork onto the exact panels of your custom display before a single sheet goes to the UV printer. Because One Plus Display builds 100% custom stands with zero stock templates, we generate a dedicated die-line template from your signed structural drawing. Your design team drops graphics directly into the template, or our designers lay out your brand assets for you.",
    sections: [
      {
        title: "How Artwork Preparation Works",
        bullets: [
          "Receive your die-line template: We send vector files marking cut lines, fold lines, bleed zones, and slot areas for every panel.",
          "Place brand graphics: Your team supplies high-resolution vector files (AI, PDF, or EPS) with Pantone color codes and outlined fonts.",
          "Pre-flight check: Our pre-press team verifies image resolution, bleed margins, and alignment across multi-panel joints.",
          "Digital proof sign-off: You review a panel-by-panel color layout showing exact logo placement, white ink under-layers on clear acrylic, and matte or gloss finish notes.",
        ],
      },
      {
        title: "Direct-to-Substrate UV Flatbed Printing",
        body: "We print directly onto acrylic and PVC foam board sheets up to 1.2 × 2.4 m on our in-house flatbed UV lines. Direct UV printing resists peeling in humid store aisles and delivers crisp edge-to-edge color across headers, side panels, and base skirts.",
      },
    ],
    faqs: [
      {
        question: "What file formats do you need for display printing?",
        answer:
          "Vector AI, PDF, or EPS files with Pantone color references work best. High-resolution CMYK files at 300 DPI are also accepted for photographic panels.",
      },
      {
        question: "What if we do not have an in-house graphic designer?",
        answer:
          "Send your logo files, product images, and brand colors. Our design team will prepare the print-ready panel layout on the die-line template for your approval.",
      },
    ],
    ctaLabel: "Ask for a Custom Die-Line Template & Quote",
    relatedLinks: [
      {
        label: "UV-printed PVC foam board displays",
        href: "/pop-retail-displays/pvc-foam-board-displays/",
      },
    ],
  },
  {
    slug: "prototyping",
    label: "Prototyping",
    subtitle:
      "The fourth stage: a physical sample built and checked before bulk production is released.",
    seoTitle:
      "Stage 4: 2-Day Custom Display Stand Prototyping | One Plus Display",
    seoDescription:
      "Approve a real physical acrylic or PVC display sample built on our Dongguan production line in 2 days. Sample fee (~US$100) is fully refunded at 100 sets.",
    h1: "Stage 4: 2-Day Physical Prototyping & Sample Sign-Off",
    intro:
      "Prototyping lets you test your custom acrylic or PVC display stand in person before bulk production starts. One Plus Display builds standard physical samples in 2 days directly on our main Dongguan production line, never in a separate sample room. That guarantees your mass-produced order matches the exact material, print quality, and fit of your approved sample.",
    sections: [
      {
        title: "Sample Terms & Timeline",
        bullets: [
          "Build time: 2 days for standard acrylic or PVC foam board structures after drawing and artwork sign-off. Units with LED strips, locks, or motorized spinners take slightly longer, confirmed before payment.",
          "Sample fee: About US$100 per standard unit, fully refunded when your bulk order reaches 100 sets.",
          "Remote verification: Before shipping the sample by courier, we send clear inspection photos and a full assembly video.",
        ],
      },
      {
        title: "What to Check When Your Sample Arrives",
        bullets: [
          "Load your actual retail products onto every tier to check spacing, balance, and visual angle.",
          "Inspect diamond-polished acrylic edges, solvent-bonded joints, and UV print color accuracy.",
          "Test flat-pack assembly speed and hardware operation (hinges, locks, hooks, or lighting).",
        ],
        body: "Your signed physical sample becomes the locked QC reference on our factory floor. Production & Quality Director Jack Li signs off any final adjustments before Stage 5 begins.",
      },
    ],
    faqs: [
      {
        question: "Is the sample fee really refunded?",
        answer:
          "Yes. The standard sample fee of about US$100 is credited back in full once your bulk order reaches our 100-set MOQ.",
      },
      {
        question: "Can we adjust dimensions after testing the prototype?",
        answer:
          "Yes. If your products fit too tight or too loose, we update the drawing and confirm the fix before cutting bulk materials.",
      },
    ],
    ctaLabel: "Start Your 2-Day Custom Sample",
    relatedLinks: [
      {
        label: "Production & Quality Director Jack Li",
        href: "/jack-li/",
      },
      {
        label: "Watch our factory line in action",
        href: "/videos/",
      },
    ],
  },
  {
    slug: "manufacturing",
    label: "Manufacturing",
    subtitle:
      "The fifth stage: bulk production on our own factory floor.",
    seoTitle:
      "Stage 5: Bulk Acrylic & PVC Display Manufacturing (12–15 Days) | One Plus Display",
    seoDescription:
      "High-volume custom display manufacturing in our 23,000 m² Dongguan factory. ±1 mm tolerance, 350,000+ monthly capacity, and 12–15 day bulk turnaround.",
    h1: "Stage 5: In-House Bulk Manufacturing & In-Line QC",
    intro:
      "Bulk manufacturing runs in 12–15 days after sample approval and deposit receipt inside our 23,000 m² Dongguan plant. One Plus Display keeps UV flatbed printing, laser cutting, CNC routing, heat bending, diamond polishing, solvent bonding, and assembly under one roof. Keeping every process in-house eliminates third-party handoffs and holds every unit to ±1 mm tolerance.",
    sections: [
      {
        title: "Our In-House Production Lines",
        bullets: [
          "Acrylic workshop: Precision laser cutting, CNC machining, controlled heat bending, diamond edge polishing, and bubble-free solvent bonding.",
          "PVC foam board line: Direct UV flatbed printing, protective lamination, vibration-knife cutting, and slot assembly.",
          "Hardware and electrical assembly: Fitting sourced LED strips (with UL-recognized electrical components where specified), cam locks, acrylic hinges, rotating bases, and castors.",
          "Capacity for chain rollouts: Our 150-person team produces 350,000+ display stands per month, supporting both 100-set test runs and multi-thousand-unit national programs.",
        ],
      },
      {
        title: "In-Line Quality Control",
        body: "Five full-time QC inspectors check incoming sheet thickness, monitor cut dimensions and color proofs during fabrication, and verify joint strength during assembly. Every batch is matched directly against your signed Stage 4 sample.",
      },
    ],
    faqs: [
      {
        question: "Can you split a large bulk run into phased deliveries?",
        answer:
          "Yes. We schedule phased production and staggered shipments to match your regional warehouse or store rollout calendar.",
      },
      {
        question: "How do I track production progress from overseas?",
        answer:
          "Your dedicated Shenzhen project manager sends milestone photos and line updates from raw sheet cutting through final assembly.",
      },
    ],
    ctaLabel: "Lock In Your 12–15 Day Production Slot",
    relatedLinks: [
      {
        label: "See our 3-gate quality control protocol",
        href: "/quality/",
      },
      {
        label: "Tour our 23,000 m² Dongguan facility",
        href: "/about-us/",
      },
    ],
  },
  {
    slug: "packout-logistics",
    label: "Packout & Logistics",
    subtitle:
      "The sixth stage: inspection, packing and shipment to your destination.",
    seoTitle:
      "Stage 6: Display Stand Export Packing & Global Shipping | One Plus Display",
    seoDescription:
      "Export-ready flat-pack, pre-assembled, or pre-filled display packing with 90%+ container load rate. Delivered FOB, CIF, or DDP to US, EU, and AU warehouses.",
    h1: "Stage 6: Final Inspection, Export Packout & Global Delivery",
    intro:
      "Packout and logistics protect your finished display stands across ocean or air freight and deliver them directly to your warehouse, distribution center, or retail receiving dock. One Plus Display engineers export packaging for a 90%+ container load rate and ships under FOB, CIF, or DDP terms. Roughly 50% of our shipments go to the United States, 20% to Europe, and 10% to Australia.",
    sections: [
      {
        title: "Three Packing Options for Your Retail Channel",
        bullets: [
          "Flat-pack export cartons (Default): Disassembled panels wrapped in protective film with foam corner guards and clear assembly sheets. Cuts shipping volume and lowers landed unit cost.",
          "Pre-assembled in wooden crates: Fully built displays packed in foam-lined export crates for stores without assembly labor.",
          "Pre-filled co-packing: Ship your retail products to our Dongguan plant. We assemble the stands, load your merchandise, and pack floor-ready displays for direct rollout.",
        ],
      },
      {
        title: "Pre-Shipment Verification & Documents",
        body: "Before the container seals, our QC team runs load, drop, and carton checks and films the results. You receive the batch inspection sheet, test videos, container loading photos, and compliance certificates (BSCI, CE, FSC, RoHS, Sedex, or UL copies as applicable) alongside your commercial shipping documents.",
      },
    ],
    faqs: [
      {
        question: "What trade terms do you offer for US and European buyers?",
        answer:
          "We quote FOB (Shenzhen/Guangzhou), CIF to your destination port, or DDP delivered directly to your designated warehouse or distribution center.",
      },
      {
        question: "How do you prevent acrylic scratches during sea freight?",
        answer:
          "Every acrylic panel keeps protective masking film or PE sleeve wrapping, separated by foam spacers inside reinforced export cartons.",
      },
    ],
    ctaLabel: "Get a Landed FOB, CIF, or DDP Freight Quote",
    relatedLinks: [
      {
        label: "How we reach a 90%+ container load rate",
        href: "/news/export-packing-container-load-rate/",
      },
      {
        label: "Review our pre-shipment inspection tests",
        href: "/quality/",
      },
    ],
  },
];

/**
 * "Read Stage N: <label>" links shown under the six step cards on the
 * overview page. Derived from `orderStages`, so the numbering can never drift.
 */
export const orderStageLinks: NavLink[] = orderStages.map((stage, index) => ({
  label: `Read Stage ${index + 1}: ${stage.label}`,
  href: `/order-process/${stage.slug}/`,
}));

/** Terms at a glance, shown beside the steps */
export const orderTerms: { label: string; value: string }[] = [
  { label: "Minimum order", value: "100 sets per design" },
  { label: "3D design", value: "Free, revised until approved" },
  { label: "Sample build time", value: "2 days" },
  { label: "Sample fee", value: "About US$100, refunded at 100 sets" },
  { label: "Bulk lead time", value: "12–15 days" },
  { label: "Quotation validity", value: "7 days" },
  { label: "Tolerance", value: "±1 mm" },
  { label: "Max sheet size", value: "1.2 × 2.4 m" },
  { label: "Container load rate", value: "Above 90%" },
  { label: "Trade terms", value: "FOB / CIF / DDP" },
];

/** Closing call to action on the process overview */
export const orderProcessCta = {
  title: "Contact Our Team For A Free Custom POP Display Plan",
  description:
    "Tell us your product size, target quantity and market. We reply with a 3D render, a sample date and a price from 100 sets.",
};

/** Closing call to action shared by the per-stage pages */
export const orderStageCta = {
  title: "Contact Our Team For A Free Custom POP Display Plan",
  description:
    "Tell us your product size, target quantity and market. We reply with a 3D render, a sample date and a price from 100 sets.",
};
