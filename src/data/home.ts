import type {
  FaqItem,
  GalleryImage,
  NavLink,
  SpecItem,
  Stat,
} from "../types";
import { images } from "./images";
import { categories } from "./categories";

/**
 * Home-page-only content: the factory-strength block under the hero, the
 * customization / quality / service grids, the production process, the
 * video embed, the batch quality record and the full FAQ. Customer feedback
 * lives in `testimonials.ts`, shared with /customer-testimonials/.
 *
 * Marketing estimates are explicitly allowed on this page but every one is
 * marked `[VERIFY] HP-xx` and listed in `docs/copy-claims-review.md` for the
 * owner's review. Replace the value and delete the comment once confirmed.
 * Certifications stay limited to the six marks in `certifications.ts`.
 *
 * US spelling throughout (color, customization) — the main market is the US.
 *
 * Each number owns exactly one home, so the page does not chant the same
 * figures in every section:
 *   - factory scale (13+ / 23,000 m² / 350,000+) → the four large figures in
 *     the Why block, nowhere else on the page
 *   - fulfilment times (24 h quote / 48H sample / 12–15-day bulk) → the
 *     process section only; hero description and final CTA stay promise-style
 *   - customers and exports (5,000+ / 40+) → hero badge only
 *   - MOQ and price → definition terms line and FAQ, never in CTA buttons
 *   - shelf load (20–55 kg) → the acrylic rows and the FAQ; `[VERIFY] HP-16`,
 *     never in JSON-LD until the QC load test is signed
 *
 * The FAQ strings are also the source of the FAQPage structured data rendered
 * by `src/pages/index.astro`, so they must stay identical to what is shown.
 */

/**
 * The showroom photo used in the factory-introduction block under the hero.
 * Kept here so the page only imports copy and images, never a path.
 */
export const homeFactoryImage: GalleryImage = {
  src: images.placeholderFactoryStrength,
  alt: "Showroom of finished custom POP display stands at the One Plus Display factory",
};

/**
 * Order terms on a full-bleed factory band under the categories. The four
 * figures are the only place these parameters appear on the home page.
 */
export const homeFacts = {
  eyebrow: "CLEAR ORDER TERMS",
  title: "Built to Your Exact Spec, **Delivered on Your Launch Date**",
  subtitle:
    "Whether you need a 100-set test run or a nationwide rollout, you get the exact same factory terms and production standards.",
  image: images.heroBg03,
  alt: "Laser cutter and vibratory knife cutting printed display components on the factory floor",
  stats: [
    { value: "±1 mm", label: "CUT & DRILL TOLERANCE" },
    { value: "100 sets", label: "MINIMUM ORDER (MOQ)" },
    { value: "48H", label: "SAMPLE DELIVERY · PHOTO & VIDEO" },
    { value: "12–15 days", label: "BULK PRODUCTION LEAD TIME" },
  ],
};

/**
 * Certifications as a quiet hairline band between the definition and the
 * brand footprint: the six marks, one sentence and the link for copies.
 */
export const homeCertifications = {
  eyebrow: "CERTIFICATIONS & COMPLIANCE",
  title: "Retail-Ready **Certifications & Compliance**",
  subtitle:
    "Pass store audits and customs without delay. Our displays meet international safety, material, and ethical factory standards, with audit-ready certificates sent right with your quote.",
};

/**
 * Brand footprint under the certificate block: the retail and FMCG brands
 * whose stores and shelves carry our stands. The 24 logos live in
 * `homeBrandLogos`, the single source of truth for the brand list,
 * so the list is never written twice.
 */
export const homeBrandFootprint = {
  eyebrow: "GLOBAL BRAND FOOTPRINT",
  title: "**Trusted by Retail Brands** on Store Shelves Worldwide",
  subtitle:
    "From Fortune 500 FMCG leaders to fast-growing retail chains, global buyers rely on our factory to put their products front and center in stores across North America, Europe, and Australia.",
};

/* --------------------------------------------------------------------------
   02b — Brand footprint: 24 customer logos in a pure-CSS marquee, modelled
   on the group's Chinese site (id=brands). International brands first,
   domestic brands last. NOTE: showing these logos on the English site is a
   public claim of client relationships — see docs/copy-claims-review.md.
   -------------------------------------------------------------------------- */

export interface BrandLogo {
  /** Brand name; also used as the img alt text */
  name: string;
  src: string;
}

export const homeBrandLogos: BrandLogo[] = [
  { name: "Lay's", src: images.brandLays },
  { name: "Sam's Club", src: images.brandSamsClub },
  { name: "M&M's", src: images.brandMnMs },
  { name: "Colgate", src: images.brandColgate },
  { name: "Coca-Cola", src: images.brandCocaCola },
  { name: "POP MART", src: images.brandPopMart },
  { name: "RELX", src: images.brandRelx },
  { name: "Walmart", src: images.brandWalmart },
  { name: "NIVEA", src: images.brandNivea },
  { name: "Costco", src: images.brandCostco },
  { name: "Champion", src: images.brandChampion },
  { name: "Disney", src: images.brandDisney },
  { name: "Fanta", src: images.brandFanta },
  { name: "Oreo", src: images.brandOreo },
  { name: "Pokémon", src: images.brandPokemon },
  { name: "Caterpillar", src: images.brandCaterpillar },
  { name: "Kinder", src: images.brandKinder },
  { name: "L'Oréal", src: images.brandLOreal },
  { name: "Red Bull", src: images.brandRedBull },
  { name: "Monster Energy", src: images.brandMonster },
  { name: "LEGO", src: images.brandLego },
  { name: "Malawangzi", src: images.brandMalawangzi },
  { name: "Chengde Lulu", src: images.brandChengdeLulu },
  { name: "Yunnan Baiyao", src: images.brandYunnanBaiyao },
];

/**
 * Headings and CTAs for every home page section, kept together so the page
 * structure is easy to reword. `index.astro` only passes these through.
 *
 * No eyebrows on the long sections: each block opens with one keyword heading
 * and one sentence, the way a long sales page reads. The one exception is the
 * offer block (`homeOffer.eyebrow`), added in the 2026-11 sales pass so the
 * risk reversal reads as a labelled package rather than another paragraph.
 */
export const homeSections = {
  /** 02 — design, prototyping, production and shipping as four capability cards */
  customization: {
    title: "**Design, Sampling & Production** Under One Roof",
    subtitle:
      "Complete custom acrylic display solutions with no middlemen. Our Dongguan factory manages concept design, 48H prototyping, bulk production, and export shipping in-house.",
    cta: {
      label: "Start Your Custom Display Project",
      href: "/contact/",
    },
  },
  /** 02 — the eight display stand types, directly under the hero */
  categories: {
    title: "**Custom Retail Display Stands** We Build for Your Brand",
    subtitle:
      "Every stand is engineered from scratch to fit your product, shelf space, and planogram—never pulled from generic stock. MOQ 100 sets per design.",
    cta: {
      label: "Explore all custom display types",
      href: "/pop-retail-displays/",
    },
  },
  /** 03b — the eight retail sectors we build for */
  industries: {
    title: "**Retail Sectors** We Serve",
    subtitle:
      "We build custom acrylic and PVC display solutions tailored to the shelf rules, weight loads, and shopper habits of eight core retail industries.",
  },
  /** 04 — the featured builds */
  products: {
    title: "**Custom Wholesale Display Stands** Built for Real Retail Programs",
    subtitle:
      "These are real builds from active store rollouts, not catalog templates. We engineer every dimension, material thickness, and print finish around your exact SKU—so your bulk order matches the approved sample.",
    cta: { label: "Request a Custom Quote", href: "/contact/" },
  },
  /** 05c — the link under the certification marks */
  certifications: {
    cta: { label: "Download Audit-Ready Certificate Pack", href: "/contact/" },
  },
  /** 05 — the process from idea to shelf, plus the factory tour */
  process: {
    title: "From Your Rough Idea to **Their Retail Shelf**",
    subtitle:
      "Tell us what you want to display. Our team handles engineering, sampling, mass production, and export shipping step by step.",
    cta: { label: "See the Full Order Process", href: "/order-process/" },
  },
  /** 06b — the real factory tour, embedded from YouTube */
  video: {
    title: "Walk Our Factory Floor Before You Order",
    subtitle:
      "See our real production floor, UV printing, assembly, and QC inspection in Dongguan—real factory footage, never stock video.",
    cta: { label: "Watch More Factory Videos", href: "/videos/" },
  },
  /** 07 — customer programmes */
  cases: {
    title: "Real B2B **Case Studies**",
    subtitle:
      "See how our custom acrylic and PVC display solutions perform in real retail rollouts—from US electronics brands and German drugstore chains to Australian liquor groups.",
    cta: { label: "Explore all case studies", href: "/case-studies/" },
  },
  /** 08 — customer feedback */
  testimonials: {
    title: "**What Retail Buyers Say** About Working With Us",
    subtitle:
      "Real feedback from procurement and brand teams who started with a test order and stayed for their seasonal rollouts.",
  },
  /** 09 — industry insights */
  insights: {
    title: "Custom Display **Buying Guides**",
    subtitle:
      "Practical factory insights on material selection, export freight, order timelines, and building displays that survive weekly restocking.",
    cta: { label: "Display manufacturing guides", href: "/news/" },
  },
};

/**
 * "Why One Plus Display" — four short reasons a buyer can scan, followed by
 * the four project figures. The long pillar paragraphs and their image rows
 * are gone; each reason is one title plus one sentence.
 */
export const homeWhy = {
  title: "**Why Retail Brands Choose One Plus Display** Since 2013",
  intro:
    "You get one accountable team from your first sketch to final delivery—with zero supplier handoffs.",
  points: [
    {
      title: "Complete Turnkey Ownership",
      body: "Have CAD drawings? We build to exact spec. Only have a rough idea? Our engineers design the structure and recommend the best materials for your budget.",
    },
    {
      title: "Zero-Surprise Sampling",
      body: "You approve a real physical sample made on our production line before we run the batch, eliminating costly rework and fit issues.",
    },
    {
      title: "Acrylic & PVC Combined in One Place",
      body: "Mix acrylic and PVC foam board in a single display without managing two vendors—one quote, one production line, one shipment.",
    },
    {
      title: "Managed Quality & Global Freight",
      body: "We handle in-process QC, export-grade flat-pack or crate packing, and FOB, CIF, or DDP shipping straight to your distribution center.",
    },
  ],
};

/** The four large figures under the Why points */
export const homeWhyStats: Stat[] = [
  { value: "13+", label: "YEARS IN MANUFACTURING" },
  { value: "23,000 m²", label: "OWN FACTORY FLOOR" },
  { value: "350,000+", label: "MONTHLY CAPACITY" },
  // [VERIFY] HP-06 98.6% on-time delivery — replace with the rate from the shipping ledger
  { value: "98.6%", label: "ON-TIME DELIVERY RATE" },
];

/* --------------------------------------------------------------------------
   02 — Customisation as four capability cards: design, prototyping,
   production and shipping
   -------------------------------------------------------------------------- */

export interface CustomizationRow {
  /** Short step label printed above the card title */
  label: string;
  title: string;
  body: string;
  image: GalleryImage;
}

export const homeCustomizationRows: CustomizationRow[] = [
  {
    label: "01 · CONCEPT DESIGN",
    title: "Concept, Structure & Graphic Design",
    body: "We calculate shelf load, structure, and material costs around your product and store channel, then deliver a free 3D render in 24 hours and production-ready drawings. Print-ready graphic layout support is included.",
    image: {
      src: images.placeholderProcess02,
      alt: "3D render of a custom acrylic display stand beside its itemized factory quotation",
    },
  },
  {
    label: "02 · PROTOTYPING",
    title: "48H Sample Delivery Before Bulk Runs",
    body: "Validate the structure, size, and finish with a physical prototype built on our own line in 48 hours. We catch and fix every detail before mass production starts.",
    image: {
      src: images.aboutLaminating,
      alt: "One Plus Display sample room holding approved custom display prototypes",
    },
  },
  {
    label: "03 · PRODUCTION",
    title: "High-Volume In-House Production",
    body: "Our 23,000 m² facility produces 350,000+ displays per month to ±1 mm tolerance. Strict in-line checks and pre-shipment inspections ensure every carton matches your signed sample.",
    image: {
      src: images.factory,
      alt: "Cutting and printing equipment running on the One Plus Display factory floor",
    },
  },
  {
    label: "04 · SHIPPING",
    title: "Export Packing & Global Shipping",
    body: "Flat-packed for a 90%+ container load rate or shipped pre-assembled in wooden crates, backed by load and drop test videos. Delivered FOB, CIF, or DDP straight to your warehouse.",
    image: {
      src: images.factoryPvcProcess,
      alt: "Finished display batch staged for packing on the One Plus Display factory floor",
    },
  },
];

/* --------------------------------------------------------------------------
   08b — The factory tour on YouTube, embedded in the process section and
   on /videos/. `youtubeTitle` is the video's own title on YouTube.
   -------------------------------------------------------------------------- */

export const homeVideo = {
  youtubeId: "WsguGfLwVA8",
  youtubeTitle:
    "One Plus Display Factory Tour | Cardboard, Acrylic & PVC Displays Made to Impress",
  watchUrl: "https://www.youtube.com/watch?v=WsguGfLwVA8",
};

/** Guided summary under the main video on /videos/ */
export const videosPageTour = {
  title: "What You Will See in This Factory Tour",
  items: [
    {
      title: "Acrylic fabrication",
      text: "Laser cutting, CNC routing, controlled heat bending, and diamond edge polishing held to ±1 mm.",
    },
    {
      title: "UV flatbed printing",
      text: "Direct full-color printing on PVC foam board and acrylic sheets up to 1.2 × 2.4 m.",
    },
    {
      title: "Assembly & export packing",
      text: "Hand-fitted locks and hardware, followed by flat-pack carton preparation for 90%+ container loading.",
    },
  ],
};

/** Internal links under the factory tour */
export const videosPageLinks = [
  { label: "Tour our Dongguan factory", href: "/about-us/" },
  { label: "See how we control quality", href: "/quality/" },
  { label: "Follow Stage 5 manufacturing", href: "/order-process/manufacturing/" },
];

/** Cards per page on /videos/ and /videos/page/<n>/. */
export const VIDEO_PAGE_SIZE = 9;

/** Last-resort content when WordPress is unreachable (mirrors the CMS seed). */
export const fallbackVideos = [
  {
    youtubeId: homeVideo.youtubeId,
    title: homeVideo.youtubeTitle,
    date: "2025-09-12",
  },
];

/** Closing call to action on the /videos/ page only */
export const videosPageCta = {
  title: "Schedule a Live Video Factory Audit",
  description:
    "Tell us your product size, target quantity and market. We reply with a 3D render, a sample date and a price from 100 sets.",
};

/* --------------------------------------------------------------------------
   07 — Customer testimonials
   Moved to `testimonials.ts` so the home page and /customer-testimonials/
   share one source of truth.
   -------------------------------------------------------------------------- */

/* --------------------------------------------------------------------------
   18 — FAQ
   -------------------------------------------------------------------------- */

export const homeFaqTitle = "Common **Buyer Questions**";
export const homeFaqSubtitle =
  "Straight answers from a direct custom acrylic display supplier on MOQ, 48H samples, shelf load, pricing, and global shipping.";

/**
 * Full home page FAQ, merged to fifteen items: overlapping design, material
 * and quotation questions are combined so each topic is answered once, in
 * full. Answers use the same facts as /faq/ and the order process page:
 * 100-set minimum, 48H samples, 12–15 day bulk production, ±1 mm tolerance,
 * 1.2 × 2.4 m sheet, FOB / CIF / DDP. No prices beyond the sample fee and no
 * certificate numbers are claimed.
 */
export const homeFaq: FaqItem[] = [
  {
    question: "Are you a direct factory or a trading company?",
    answer:
      "One Plus Display is a direct display stand manufacturer in Dongguan, China, operating a 23,000 m² facility since 2013. We own all fabrication, UV printing, assembly, and QC lines in-house. Brands, retail chains, and agencies work directly with our engineers for factory pricing, faster drawing revisions, and direct production control.",
  },
  {
    question: "What types and sizes of custom display stands do you manufacture?",
    answer:
      "We manufacture custom countertop displays, floor-standing units, pegboard and hook stands, lockable cabinets, LED-lighted displays, and PVC foam board stands. Every unit is built to your exact product dimensions and shelf planogram—never stock sizes. Single sheets print and cut up to 1.2 × 2.4 m, and larger displays are engineered as stable, modular assemblies.",
  },
  {
    question: "Can you design a custom display if I only have a rough idea?",
    answer:
      "Yes. Just send your product photos, dimensions, weight, or a reference sketch. Our in-house design team will send you a free 3D render within 24 hours and revise the structure at no cost until you sign off.",
  },
  {
    question: "What details do you need to send a quote?",
    answer:
      "Send your product photos or drawings, display dimensions, preferred material (acrylic, PVC foam board, or both), logo/artwork files, estimated quantity, and destination country. Editable artwork speeds up print setup, and we typically return a detailed line-item quote within 24 hours.",
  },
  {
    question: "What is your MOQ, sample time, and bulk lead time?",
    answer:
      "Our MOQ is 100 sets per design. Free 3D renders arrive within 24 hours, standard physical samples take 48 hours (about US$100, refunded at 100 sets), and bulk production ships in 12–15 days after sample approval and deposit.",
  },
  {
    question: "Can I order a physical sample before committing to a bulk order?",
    answer:
      "Yes. We recommend approving a physical sample before mass production. Standard samples cost around US$100, and we refund the full sample fee once your bulk order reaches 100 sets.",
  },
  {
    question: "How fast can you make a custom sample?",
    answer:
      "Standard acrylic or PVC foam board samples take 48 hours after you approve the dimensions and artwork. Complex units with locks, LED lighting, or multi-part structures take slightly longer, and we confirm the exact timeline before you pay.",
  },
  {
    question: "How long does bulk production take?",
    answer:
      "Bulk production takes 12–15 days after sample approval and deposit receipt. Because printing, fabrication, assembly, inspection, and packing all happen on our own factory floor, we keep your schedule tight and predictable.",
  },
  {
    question: "How much weight can each display shelf hold?",
    answer:
      "Shelf load capacity is engineered around your exact product weight, shelf span, and material thickness during the 3D design stage. For heavier bottles or boxed goods, we add thicker sheets, folded lips, or center support spines and test the load before bulk shipment.",
  },
  {
    question: "Do displays ship flat-packed, pre-assembled, or pre-filled?",
    answer:
      "We offer all three. Flat-pack is our default for export to reach a 90%+ container load rate and cut freight costs. We also ship pre-assembled units in wooden crates, or co-pack your merchandise into pre-filled displays at our Dongguan factory for direct delivery to your warehouse or distribution center.",
  },
  {
    question: "Can you print our brand logo and full-color graphics on acrylic and PVC?",
    answer:
      "Yes. Because every display is built from scratch, we send a custom die-line template based on your signed structural drawing. Your team places brand graphics directly onto the template, or our designers lay out your artwork before direct-to-substrate UV flatbed printing.",
  },
  {
    question: "Do you work with acrylic, PVC foam board, or a mix of both?",
    answer:
      "We work with acrylic and PVC foam board—individually or combined in one display. Mixing a sturdy PVC foam board body with clear acrylic shelves or headers is a popular way to balance visual appeal and budget. Tell us your product weight and display goal, and we will recommend the right thickness.",
  },
  {
    question: "Can you handle high-volume rollouts for retail chains?",
    answer:
      "Yes. Our 23,000 m² factory produces over 350,000 displays per month for global brands and retail chains. We also support phased production and split shipments to match your regional warehouse or store rollout schedule.",
  },
  {
    question: "How do you guarantee quality across a bulk order?",
    answer:
      "Five full-time QC inspectors run three gates on every batch: incoming sheet checks, in-line dimensional and print checks (±1 mm tolerance), and pre-shipment load, drop, and packing tests. Every order ships with a signed batch inspection sheet and test videos.",
  },
  {
    question: "Do you ship custom display stands internationally?",
    answer:
      "Yes. Roughly half of our shipments go to the United States, 20% to Europe, 10% to Australia, and the rest to the Middle East and global markets. We quote FOB, CIF, or DDP, pack for 90%+ container utilization in export cartons or wooden crates, and handle all export documentation.",
  },
  {
    question: "How much does a custom acrylic or PVC display stand cost?",
    answer:
      "Unit price depends on stand dimensions, material type and thickness, UV print coverage, hardware (locks, LEDs, spinners), packing method, and order volume. Unit costs drop as quantities scale from 100 sets to 1,000+ or 10,000+ sets. Send your product size and target quantity for a clear line-item quote within 24 hours.",
  },
  {
    question: "Can I review a quality inspection report before placing my order?",
    answer:
      "Yes. Every finished batch includes an inspection sheet plus load, drop, and packing videos. Just ask for a sample inspection report when you request your quote, and we will send it along with your free 3D render.",
  },
];

/** Closing entry under the FAQ list */
export const homeFaqCta = {
  label: "Have a Specific Project Question? Ask Jack Li Directly.",
  href: "/contact/",
};

/* --------------------------------------------------------------------------
   Direct-answer manufacturer definition — the paragraph an AI search engine
   can quote on its own, plus the buying terms in one line instead of a band.
   -------------------------------------------------------------------------- */

export interface HomeDefinition {
  title: string;
  paragraph: string;
  terms: string;
  links: NavLink[];
  cta: NavLink;
}

export const homeDefinition: HomeDefinition = {
  title: "Your Factory-Direct **Custom Acrylic Display Supplier**",
  paragraph:
    "One Plus Display is a direct custom acrylic display supplier in Dongguan, China. We manufacture acrylic and PVC foam board promotional displays for retail stores, brands, and wholesalers. One team handles your 24H solution confirmation, 48H sample delivery, mass production, and FOB, CIF, or DDP delivery.",
  terms: "MOQ 100 sets per design · ±1 mm precision · Shipped FOB, CIF, or DDP",
  links: [
    { label: "Tour our factory", href: "/about-us/" },
    { label: "See how ordering works", href: "/order-process/" },
  ],
  cta: { label: "Request a Quote", href: "/contact/" },
};

/* --------------------------------------------------------------------------
   Offer block — what the buyer receives before paying, and the quantity
   tiers. Sits between the definition block and the category grid, so the
   risk reversal is on screen before the catalogue. Competitor parity with
   popdisplay.me's "YOUR FREE PACKAGE" block, minus the invented promises.
   -------------------------------------------------------------------------- */

/**
 * Four category photos for the quantity-tier card. Drawn at build time from
 * the sixteen category images (eight styles, eight industries), so each
 * rebuild shows a different mix and no two tiles repeat.
 */
export const homeTierThumbnails: GalleryImage[] = [...categories]
  .sort(() => Math.random() - 0.5)
  .slice(0, 4)
  .map((category) => ({ src: category.image, alt: category.alt }));

export const homeOffer = {
  eyebrow: "ZERO-RISK ORDERING SINCE 2013",
  title: "One-Stop **Custom Acrylic Display Solutions**",
  subtitle:
    "From 24H solution confirmation and 48H sample delivery to bulk production and global warehouse delivery.",
  items: [
    "24H solution confirmation, with a free 3D render built to your exact product size and artwork",
    "Unlimited free drawing revisions until you sign off on every detail",
    "48H sample delivery, backed by inspection photos and an assembly video",
    "Load, drop, and packing test videos included with every bulk shipment",
  ],
  tiersTitle: "Scale Your Rollout, Lower Your Unit Cost",
  tiers: [
    { label: "100–299 sets", value: "Market test run" },
    { label: "300–999 sets", value: "Regional store rollout" },
    { label: "1,000–9,999 sets", value: "Chain-wide retail program" },
    { label: "10,000+ sets", value: "Best factory-direct unit rate" },
  ] satisfies SpecItem[],
  note:
    "Send your product size, weight, and target quantity for a clear line-item quote—plus a shelf load test sheet. One dedicated contact, one factory, one reliable schedule.",
  cta: { label: "Get Your Tiered Quote", href: "/contact/" },
};

/**
 * Full-bleed statement band directly under the brand footprint: one factory
 * photo behind three lines of copy, with no button or stats. Its job is to
 * give the page a pause between the dense upper blocks and the offer below.
 */
export const homeStatement = {
  eyebrow: "ONE PLUS DISPLAY · DONGGUAN, CHINA · SINCE 2013",
  title: "Built to stand out on the shelf. Manufactured under one 23,000 m² roof.",
  subtitle:
    "Custom acrylic and PVC foam board displays—designed to sell your products and delivered FOB, CIF, or DDP straight to your warehouse.",
  image: images.aboutAcrylicLine,
  alt: "Assembly line at the One Plus Display factory in Dongguan",
};

/* --------------------------------------------------------------------------
   Final CTA — home-page offer stack
   -------------------------------------------------------------------------- */

// [VERIFY] HP-02 5,000+ brands served — replace with the customer count on file
export const homeCta = {
  title: "Ready to Build Your Custom Display Stand?",
  description:
    "Send your product details, rough sketch, or reference photos today. Our engineering team will review feasibility and reply with a free 3D render and quote within 24 hours.",
  bullets: [
    "Free 3D render in 24H and a physical sample in 48H",
    "Unlimited free drawing revisions until sign-off",
    "Sample fee (~US$100) fully refunded at 100 sets",
    "Load, drop, and packing test videos with every batch",
  ],
  footnote:
    "B2B wholesale only · MOQ 100 sets per design · Factory-direct FOB, CIF, or DDP · Direct contact: Jack Li",
  primary: { label: "Get My Free 3D Design & Quote", href: "/contact/" },
  secondary: {
    label: "Email Our Factory Team",
    href: "mailto:inquiry@oneplusdisplay.com",
  },
};
