import type { Product } from "../types";
import { images } from "./images";

/**
 * The catalogue. One object per product, and one object is all a product page
 * needs: photos, title, paragraph under the title, the Overview paragraph and
 * the specification lines. Adding a product means adding one entry here.
 *
 * Two fields are not written by hand:
 * - `slug` is derived from the title (`defineProduct`), so the URL normally
 *   matches the title and the card, menu, sitemap and canonical tag follow it.
 *   An entry may pin an explicit slug to keep an existing link after a title
 *   rewrite; the card, menu, sitemap and canonical tag still follow that slug.
 * - `faqs` is optional; without it the page generates five questions from the
 *   product title in `productPage.ts`.
 *
 * Specifications are one line each, written as "Label: Value". No markup, no
 * nested objects — the page splits on the first colon and renders a two-column
 * table. Keep additional colons out of the value, e.g.
 * "Trade terms: FOB / CIF / DDP", not "FOB: CIF / DDP".
 *
 * No price is listed: stands are quoted against structure, material, quantity
 * and packing, so a single range would be misleading. Quote validity is 7 days.
 */

/** Title to URL segment: lowercase, runs of anything else collapse to "-" */
const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Adds the derived (or pinned) slug and refuses an entry without a photo */
const defineProduct = (
  input: Omit<Product, "slug"> & { slug?: string },
): Product => {
  if (input.images.length === 0) {
    throw new Error(`Product "${input.name}" needs at least one image`);
  }
  const { slug, ...rest } = input;
  return { ...rest, slug: slug ?? slugify(input.name) };
};

export const products: Product[] = [
  defineProduct({
    name: "Custom Acrylic Lighter Display Cabinet for Smoke Shops and Convenience Stores",
    // Pinned: a short URL trimmed from the title, so links stay stable if the title is edited
    slug: "custom-acrylic-lighter-display-cabinet-smoke-shops-convenience-stores",
    // v3 copy: product-first wording for buyers searching for a lighter display cabinet
    title:
      "Custom Acrylic Lighter Display Cabinet for Smoke Shops and Convenience Stores",
    meta: {
      title: "Custom Acrylic Lighter Display Cabinet | Wholesale Supplier",
      description:
        "Custom acrylic lighter display cabinets for smoke shops and convenience stores. Your size, your print, MOQ 100 sets. Free 3D design, samples in 48 hours.",
    },
    categorySlug: "custom-acrylic-displays",
    categoryName: "Custom Acrylic Displays",
    industrySlugs: [
      "vape-cbd-displays",
      "retail-pop-displays",
      "jewelry-eyewear-displays",
    ],
    description:
      "This is a lockable acrylic lighter display cabinet for smoke shops, vape stores and convenience stores. Five clear trays hold lighters such as Zippo in rows. The front opens like a door and locks with a key. We make the cabinet to your size and print your artwork on the top and side panels. A sample is ready in 48 hours and bulk orders in 12 to 15 days.",
    overview:
      "A lockable counter cabinet for lighter ranges and other small, high-value impulse lines: black side panels, a clear front door on a piano hinge and five clear tray shelves on a 50 mm pitch. Lighters sell where the queue forms, but they are easy to lose, so the range has to stay readable from the aisle and locked when nobody is watching. Sides and back are 5 mm black cast acrylic, the door and shelves 4 mm clear, with diamond-polished edges and non-marking feet. Specified for tobacco and convenience counters, kiosks, gift shops and hobby stores; height, shelf count, lock type and print follow your pack dimensions and the counter space you have.",
    specs: [
      "Size: Custom — sample shown 380 W × 300 D × 620 H mm",
      "Material: 3 / 5 / 8 mm cast acrylic, PVC foam board or a mix",
      "Print: UV print or screen print on top, sides and header",
      "Options: LED strip lighting, tinted door, barrel lock, printed header",
      "Design: Free 3D concept, structure and graphics drawing, revised until signed",
      "MOQ: 100 sets per design",
      "Lead time: Sample 48 hours, bulk 12–15 days after drawing approval",
      "Packaging: Flat-pack, pre-assembled or pre-filled with your product",
      "Delivery: Your warehouse, single stores or mall docks; FOB, CIF or DDP",
    ],
    specGroups: [
      { title: "BUILD", labels: ["Size", "Material", "Print", "Options"] },
      {
        title: "ORDER DETAILS",
        labels: ["Design", "MOQ", "Lead time", "Packaging", "Delivery"],
      },
    ],
    images: [
      {
        src: images.productLighterCase1,
        alt: "Lockable acrylic lighter display cabinet, front view",
      },
      {
        src: images.productLighterCase2,
        alt: "Lighter display cabinet with the clear acrylic door open",
      },
      {
        src: images.productLighterCase3,
        alt: "Three-quarter view of the black acrylic side panels and clear door",
      },
      {
        src: images.productLighterCase4,
        alt: "Lighter display cabinet standing on a retail counter",
      },
    ],
    featured: true,
    // v3 per-product copy: plain, product-first sentences for machine translation
    highlights: [
      { title: "Lockable Acrylic Cabinet" },
      { title: "5 Clear Lighter Trays" },
      { title: "Custom Size And Print" },
      { title: "MOQ 100 Sets" },
    ],
    features: [
      {
        title: "Five Clear Trays",
        description:
          "Each tray is cut to hold one row of lighters. Slim Zippo models and wider refillable ones both fit. We set the space between trays on the drawing.",
      },
      {
        title: "Lockable Clear Door",
        description:
          "The front panel opens like a door. A keyed cam lock keeps the lighters visible but not reachable. Two keys come with each cabinet.",
      },
      {
        title: "Print On Top And Sides",
        description:
          "The black acrylic side and top panels carry your artwork and brand graphics. We print with UV ink and match Pantone colours on request.",
      },
      {
        title: "Made In Our Dongguan Factory",
        description:
          "Cutting, polishing, printing and assembly happen in one plant. A 100 set order is ready in 12 to 15 days.",
      },
    ],
    faqs: [
      {
        question: "What can this lighter display cabinet hold?",
        answer:
          "Most buyers use it for lighters such as Zippo. It also fits vapes, CBD cartridges and small gift items.",
      },
      {
        question: "How many lighters fit in one cabinet?",
        answer:
          "The count depends on tray depth and product size. We confirm the layout on the drawing before production.",
      },
      {
        question: "Can we print our own artwork on the cabinet?",
        answer:
          "Yes. We send die-line templates for each printed panel, so your art team can place brand graphics and your logo. If you have no artwork, send your logo files and we design the graphics here.",
      },
      {
        question: "What is the minimum order for this cabinet?",
        answer:
          "100 sets per design. Smaller runs are possible for a first test, but the unit price is higher.",
      },
      {
        question: "How do we confirm the size and print?",
        answer:
          "We send a 3D drawing and a physical sample. You check the size, the lock and the print colour before production.",
      },
      {
        question: "Can you ship to our stores or warehouse?",
        answer:
          "Yes. We ship to a warehouse, to single stores or to mall receiving docks. We quote FOB, CIF or DDP.",
      },
    ],
  }),
  defineProduct({
    name: "Custom Black PVC Hot Sauce Floor Display Stand with Flame Header",
    // Pinned: a short URL trimmed from the title, so links stay stable if the title is edited
    slug: "custom-3-tier-black-pvc-hot-sauce-floor-display-stand-flame-header",
    // v3 copy: product-first wording for buyers searching for a hot sauce display
    title: "Custom 3 Tier Black PVC Hot Sauce Floor Display Stand With Flame Header",
    meta: {
      title: "Black PVC Hot Sauce Display Stand | Wholesale Supplier",
      description:
        "Custom black PVC foam board hot sauce displays for condiment brands. Three deep shelves, flame header, side windows. Free 3D design, MOQ 100 sets.",
    },
    categorySlug: "floor-standing-displays",
    categoryName: "Floor-Standing Displays",
    industrySlugs: [
      "phone-tech-displays",
      "cosmetic-displays",
      "collectibles-toy-displays",
    ],
    description:
      "This is a black PVC foam board floor display for hot sauce and condiment brands. Three deep shelves hold sauce bottles, flavored oil and BBQ glaze. The top shelf is cut at an angle so labels face the shopper. A flame shaped header sits above it. Rectangular cut-outs on the side panels let light in and work as handles. The photos show a Day of the Dead campaign. A sample is ready in 48 hours.",
    overview:
      "A three-tier black PVC foam board floor display for hot sauce and condiment brands. The top shelf is cut at an angle so front labels face the shopper, and the two lower shelves are deep pockets that keep glass bottles upright. A flame-shaped header is die-cut from your artwork and sits above the top shelf, so the brand reads from the aisle. Rectangular cut-outs in both side panels let light reach the bottles and double as carry handles when staff move the stand. Full-colour UV print runs over the black board, edges and header, so dark artwork keeps its contrast. Shelf depth, the gap above each bottle and the header outline are set from your bottle sizes on the drawing. The photos show a Day of the Dead campaign, and any other theme can be printed on the same stand.",
    specs: [
      "Size: Custom — set from your bottle sizes and the shelf space in store",
      "Build: Three open shelves, flame die-cut header, tall base, side panels with rectangular cut-outs",
      "Material: Black PVC foam board, moisture resistant, sealed edges",
      "Header: Flame shape cut from your artwork, printed both sides",
      "Print: Full colour UV print on board, edges and header, matched to Pantone",
      "Design: Free 3D render from your bottle sizes, revised until signed",
      "MOQ: 100 sets per design",
      "Lead time: Sample 48 hours, bulk 12–15 days after approval",
      "Packing & delivery: Flat-packed cartons; warehouse, stores or mall docks; FOB, CIF or DDP",
    ],
    images: [
      {
        src: images.styleFloorStanding,
        alt: "Black PVC hot sauce floor display in a Day of the Dead theme, flame header and three shelves",
      },
      {
        src: images.styleLedLighted,
        alt: "Retail display cabinet with a framed front and internal shelves",
      },
      {
        src: images.stylePegboardHook,
        alt: "Floor stand with peg hooks, a die-cut header and a stepped base",
      },
      {
        src: images.heroMediaAcrylic,
        alt: "Lockable display case with clear shelves and a printed top panel",
      },
    ],
    featured: true,
    // v3 per-product copy: plain, product-first sentences for machine translation
    highlights: [
      { title: "3 Deep Bottle Shelves" },
      { title: "Flame Cut Header" },
      { title: "Side Carry Windows" },
      { title: "Black PVC Foam Board" },
    ],
    features: [
      {
        title: "Three Deep Shelves",
        description:
          "Each shelf is cut deep enough for tall sauce bottles. Glass bottles stay upright when a shopper lifts one out. We set the depth and the gap above from your bottle sizes.",
      },
      {
        title: "Die-Cut Flame Header",
        description:
          "The header is cut in a flame shape and printed with your campaign graphic. It sits above the top shelf, so the brand reads from the aisle. We cut the outline from your artwork.",
      },
      {
        title: "Side Windows And Handles",
        description:
          "Rectangular cut-outs in both side panels show the bottles from the side. The same openings work as carry handles when staff move the stand. We cut them where your artwork allows.",
      },
      {
        title: "Print On Black Board",
        description:
          "Full colour UV print goes straight onto the black board. Dark artwork keeps its contrast, and we match your Pantone colours. The board resists moisture, so shelf edges stay straight.",
      },
    ],
    faqs: [
      {
        question: "What bottles fit on this display?",
        answer:
          "Tall hot sauce bottles, flavored oil, BBQ sauce and glass drink bottles. We set each shelf depth from your bottle sizes.",
      },
      {
        question: "Do the side cut-outs work as handles?",
        answer:
          "Yes. They show the bottles from the side and work as carry handles. We cut them to the board thickness, so they stay rigid.",
      },
      {
        question: "Can we print our own artwork on the stand?",
        answer:
          "Yes. We send die-line templates for each printed panel, so your art team can place brand graphics and your logo. If you have no artwork, send your logo files and we design the graphics here.",
      },
      {
        question: "Will heavy glass bottles bend the shelves?",
        answer:
          "The shelves are deep and braced under the load on the drawing. Send your bottle weight and we set the bracing before production.",
      },
      {
        question: "What is the minimum order?",
        answer:
          "100 sets per design. Smaller runs are possible for a first test, but the unit price is higher.",
      },
      {
        question: "How long do sample and bulk take?",
        answer:
          "A sample is ready in 48 hours. Bulk runs 12 to 15 days after you sign the drawing.",
      },
    ],
  }),
  defineProduct({
    name: "Custom PVC Foam Board Snack Floor Display Stand with Castors",
    // Pinned: a short URL trimmed from the title, so links stay stable if the title is edited
    slug: "custom-5-tier-pvc-foam-board-snack-floor-display-stand-castors",
    // v3 copy: product-first wording for buyers searching for a PVC snack display
    title: "Custom 5 Tier PVC Foam Board Snack Floor Display Stand with Castors",
    meta: {
      title: "Custom PVC Snack Display Stand | Wholesale Supplier",
      description:
        "Custom PVC foam board snack floor displays for chocolate and candy brands. Five stepped trays, printed header, castors. Free 3D design, MOQ 100 sets.",
    },
    categorySlug: "pvc-foam-board-displays",
    categoryName: "PVC Foam Board Displays",
    industrySlugs: [
      "food-bakery-displays",
      "retail-pop-displays",
      "trade-show-office-displays",
    ],
    description:
      "This is a five tier PVC foam board snack display stand for chocolate and candy brands. Two columns of stepped trays hold boxed and bagged snacks. The printed header carries your artwork above the aisle. Castors let store staff move the stand for restocking. We print your artwork on the board and set the tray size from your pack sizes. A sample is ready in 48 hours.",
    overview:
      "A five tier PVC foam board floor display for chocolate and candy brands. Two columns of stepped trays step back as they rise, so every row stays visible from the aisle. A cut header carries the brand graphics above the shelf line, and four castors let staff pull the stand out to refill it. The top tray is wide and deep for gift boxes; the lower trays split into separate cells. Wavy side panels are cut to match the campaign. Tray sizes and the header shape follow your pack sizes and the drawing, and the board resists moisture in warm stores.",
    specs: [
      "Size: Custom — set from your pack sizes and the space in store",
      "Build: Five stepped trays in two columns, four castors on the base",
      "Material: PVC foam board, moisture resistant, sealed edges",
      "Header: Cut to any shape, printed with your artwork",
      "Print: UV print on the header, side panels and trays",
      "Design: Free 3D render from your pack sizes, revised until signed",
      "MOQ: 100 sets per design",
      "Lead time: Sample 48 hours, bulk 12–15 days after approval",
      "Packing & delivery: Flat-packed cartons; warehouse, stores or mall docks; FOB, CIF or DDP",
    ],
    images: [
      {
        src: images.stylePvcFoamBoard,
        alt: "Printed PVC foam board floor display, front view",
      },
      {
        src: images.heroMediaPvc,
        alt: "Full-color UV print on PVC foam board",
      },
      {
        src: images.caseRetailGermany,
        alt: "Printed shelf unit installed in a retail aisle",
      },
      {
        src: images.styleCountertop,
        alt: "Shelf and header detail on a printed display",
      },
    ],
    featured: true,
    // v3 per-product copy: plain, product-first sentences for machine translation
    highlights: [
      { title: "5 Stepped Trays" },
      { title: "Printed Brand Header" },
      { title: "Castors For Restocking" },
      { title: "PVC Foam Board" },
    ],
    features: [
      {
        title: "Stepped Double Columns",
        description:
          "Two columns of trays step back as they rise, so every row stays visible. Boxed and bagged snacks sit in separate trays. We size each tray from your pack sizes.",
      },
      {
        title: "Printed Brand Header",
        description:
          "A cut header sits on top and carries your brand graphics above the shelf line. We print it with your artwork, cut to any shape, in your Pantone colours. Wavy side panels can be cut to match the campaign.",
      },
      {
        title: "Castors For Restocking",
        description:
          "Four castors let staff pull the stand out to refill it, then push it back. That matters where the aisle is narrow. Locking castors are available on request.",
      },
      {
        title: "Built For Snack Weight",
        description:
          "PVC foam board holds its shape with boxed chocolate and bagged candy on every tray. The board resists moisture, which helps in warm stores. Edges are sealed, so the print stays neat.",
      },
    ],
    faqs: [
      {
        question: "What can this snack display stand hold?",
        answer:
          "Boxed chocolate, bagged candy, wafer packs and gift boxes. Each tray is sized from your pack sizes.",
      },
      {
        question: "Does it come with castors?",
        answer:
          "Yes, four castors come as standard. Locking castors are available if your stores ask for them.",
      },
      {
        question: "Can we print our own artwork on the stand?",
        answer:
          "Yes. We send die-line templates for each printed panel, so your art team can place brand graphics and your logo. If you have no artwork, send your logo files and we design the graphics here.",
      },
      {
        question: "How many trays does it have?",
        answer:
          "The sample shows five tiers in two columns. We can change the count and the tray size on the drawing.",
      },
      {
        question: "What is the minimum order?",
        answer:
          "100 sets per design. Smaller runs are possible for a first test, but the unit price is higher.",
      },
      {
        question: "How long do sample and bulk take?",
        answer:
          "A sample is ready in 48 hours. Bulk runs 12 to 15 days after you sign the drawing.",
      },
    ],
  }),
];

/* Two identical titles would silently share one URL and one page. Fail the
   build instead, so a copy-paste mistake during upload is caught immediately. */
const duplicateSlugs = products.filter(
  (product, index) =>
    products.findIndex((other) => other.slug === product.slug) !== index,
);

if (duplicateSlugs.length > 0) {
  throw new Error(
    `Two products resolve to the same URL: ${duplicateSlugs
      .map((product) => `${product.slug} (${product.name})`)
      .join(", ")}`,
  );
}

export const featuredProducts = products.filter((product) => product.featured);

/** Cards per page on the /pop-retail-displays catalogue listing */
export const CATALOGUE_PAGE_SIZE = 12;

/**
 * Lead line shared by the catalogue listing and its pages. Deliberately free
 * of counts and of shop language: styles and industries are added to
 * `categories.ts` as products are published, and every build is re-drawn for
 * the buyer, so the page is a reference library rather than stock.
 */
export const catalogueSubtitle =
  "One Plus Display manufactures 100% custom acrylic and PVC foam board POP retail displays in Dongguan, China, starting at 100 sets per design. None of the builds below are off-the-shelf stock. Every stand is re-engineered from scratch around your product dimensions, weight load, brand artwork, and store planogram—backed by a free 24-hour 3D render and a 48H physical sample.";

/** "How to Use This Catalog" block under the catalogue grid */
export const catalogueGuide = {
  title: "How to Use This Catalog",
  items: [
    {
      title: "Start by display style",
      text: "Choose from floor-standing units, countertop stands, pegboard hook racks, lockable cases, LED displays, or rotating spinners.",
    },
    {
      title: "Start by retail sector",
      text: "Filter builds engineered for cosmetics, vape and smoke shops, food and beverage, jewelry, tech accessories, toys, or trade shows.",
    },
    {
      title: "Combine materials freely",
      text: "Build in clear or colored acrylic, full-color UV-printed PVC foam board, or a hybrid structure—all produced under one 23,000 m² roof.",
    },
  ],
  cta: {
    label: "Send Your SKU Specs for a Free 3D Display Plan",
    href: "/contact/",
  },
};

export const productsByCategory = (slug: string): Product[] =>
  products.filter((product) => product.categorySlug === slug);

export const productsByIndustry = (slug: string): Product[] =>
  products.filter((product) => product.industrySlugs.includes(slug));

export const productBySlug = (slug: string): Product | undefined =>
  products.find((product) => product.slug === slug);

/** Products shown as "Related Products": same style first, then the rest of the catalogue */
export const relatedProducts = (slug: string, limit = 3): Product[] => {
  const current = productBySlug(slug);
  const others = products.filter((product) => product.slug !== slug);
  if (!current) return others.slice(0, limit);

  return [
    ...others.filter((product) => product.categorySlug === current.categorySlug),
    ...others.filter((product) => product.categorySlug !== current.categorySlug),
  ].slice(0, limit);
};
