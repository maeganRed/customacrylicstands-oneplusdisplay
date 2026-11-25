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
    name: "Custom Lockable Acrylic Lighter Display Case Featuring 5 Clear Tray Shelves Black Acrylic Panels Printed Header and a Key Lock",
    // Pinned: the title was rewritten but the published URL must not change
    slug: "wholesale-lockable-acrylic-lighter-display-case-custom-black-clear-commercial-cabinet",
    // v2.2 copy: headline and page meta speak to brand owners and decision makers
    title:
      "Custom Acrylic Lighter Display Cabinet Built To Carry Your Brand In Store",
    meta: {
      title: "Custom Acrylic Lighter Display Cabinet | One Plus Display",
      description:
        "Acrylic lighter display cabinets for retail brands, designed around your brand book and built for chain stores. Free 3D design, samples in 2 days.",
    },
    categorySlug: "custom-acrylic-displays",
    categoryName: "Custom Acrylic Displays",
    industrySlugs: [
      "vape-cbd-displays",
      "retail-pop-displays",
      "jewelry-eyewear-displays",
    ],
    description:
      "A cabinet in a chain store either supports the brand or fights it. We build the lighter case around your brand book, from the acrylic mix and shelf layout to the printed panels, and confirm it as a physical sample before anything goes into production. One factory, one schedule, delivered to your warehouse or stores.",
    overview:
      "A lockable counter cabinet for lighter ranges and other small, high-value impulse lines: black side panels, a clear front door on a piano hinge and five clear tray shelves on a 50 mm pitch. Lighters sell where the queue forms, but they are easy to lose, so the range has to stay readable from the aisle and locked when nobody is watching. Sides and back are 5 mm black cast acrylic, the door and shelves 4 mm clear, with diamond-polished edges and non-marking feet. Specified for tobacco and convenience counters, kiosks, gift shops and hobby stores; height, shelf count, lock type and print follow your pack dimensions and the counter space you have.",
    specs: [
      "Size: Custom — sample shown 380 W × 300 D × 620 H mm",
      "Material: 3 / 5 / 8 mm cast acrylic, PVC foam board or a mix",
      "Shelves: Any count; five clear trays shown, spacing set on the drawing",
      "Print: UV print or screen print on top, sides and header",
      "Frame: Black, clear, white or any Pantone matched acrylic",
      "Lock: Keyed cam lock standard; barrel lock or padlock tab on request",
      "Load: 20–55 kg per shelf, set by span and material",
      "Design: Free 3D concept, structure and graphics drawing, revised until signed",
      "MOQ: 100 sets per design",
      "Lead time: Sample 2 days, bulk 12–15 days after drawing approval",
      "Packaging: Flat-pack, pre-assembled or pre-filled with your product",
      "Delivery: Your warehouse, individual stores or mall receiving docks; FOB, CIF or DDP",
    ],
    specNote:
      "Photos show one build; size, material, print and locking are set per order.",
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
    // v2.2 per-product copy: brand-owner priorities — brand in store, sample first, one supplier.
    highlights: [
      { title: "Brand-Led Design" },
      { title: "Sample First" },
      { title: "One Factory One Schedule" },
      { title: "Store-Ready Delivery" },
    ],
    features: [
      {
        title: "Designed With Your Team",
        description:
          "Your brand book sets the colours, type and logo placement. We turn it into a structure and a printed stand, then walk your team through the 3D drawing before a single sheet is cut.",
      },
      {
        title: "A Sample You Can Hold",
        description:
          "Two days after the drawing is approved, a full unit exists with your print on it. Your team checks the finish against the brand book, not against a rendering.",
      },
      {
        title: "One Factory One Schedule",
        description:
          "Cutting, printing and assembly stay in our Dongguan plant. That means one contact, one quality standard and a 12 to 15 day bulk lead time that does not depend on outside suppliers.",
      },
      {
        title: "Delivery Matched To The Rollout",
        description:
          "Flat-pack, pre-assembled or pre-filled and shipped to a warehouse, a group of stores or mall receiving docks. Packaging is chosen for how each site takes delivery.",
      },
    ],
    faqs: [
      {
        question: "How involved do we need to be in design?",
        answer:
          "Not much after the brief. Send the brand book, product photos and store shots; we handle structure and graphics, then ask for approval on the drawing and sample.",
      },
      {
        question: "What if our stores need different sizes?",
        answer:
          "One design can ship in two or three sizes. We keep a shared structure and let the width and shelf count change per store, so the brand look stays identical.",
      },
      {
        question: "What is the minimum order and price?",
        answer:
          "MOQ is 100 sets per design. Price depends on size, material, print coverage and lock type, and is quoted FOB, CIF or DDP.",
      },
      {
        question: "How long does a custom order take?",
        answer:
          "Sample in two days, bulk in 12 to 15 days after you sign the drawing. Printing and Pantone matching can add a few days, confirmed in the quote.",
      },
      {
        question: "Can you deliver to our stores directly?",
        answer:
          "Yes. We can send the full order to your warehouse, split it per store, or deliver to mall receiving docks, packed the way each site receives stock.",
      },
      {
        question: "Can you supply documents for our procurement team?",
        answer:
          "Yes. We send a quotation with FOB, CIF or DDP terms, a packing list per shipment and a material specification sheet, so your vendor onboarding can proceed while the sample is in review.",
      },
    ],
  }),
  defineProduct({
    name: "Wholesale 4-Tier Acrylic Floor Display Stand with Backlit Header - Custom Retail Merchandiser",
    categorySlug: "floor-standing-displays",
    categoryName: "Floor-Standing Displays",
    industrySlugs: [
      "phone-tech-displays",
      "cosmetic-displays",
      "collectibles-toy-displays",
    ],
    description:
      "A 1.8 m freestanding acrylic floor display with four adjustable shelves, black side panels and a backlit header, built to present a mixed retail range in the aisle — concealed cable routing, ±1 mm shelf fit and knock-down export packing.",
    overview:
      "A four-tier acrylic floor stand for retail aisles: clear shelves, black side panels and a backlit header that carries the brand from several meters away. Mixed ranges need one stand that holds boxed, bottle and accessory formats without looking improvised, so shelf pitch, header height and base footprint are set from your planogram rather than from a catalogue size. The carcass is 8 mm high-clarity cast acrylic, shelves are 5 mm clear on laser-cut brackets, and power for the header runs through a rear channel into the base, out of the product sightline. Specified for electronics, cosmetics and personal-care ranges in big-box, pharmacy and department-store formats.",
    specs: [
      "Size: Custom — sample shown 1,800 H × 600 W × 400 D mm",
      "Design: Free 3D render built from your planogram, revised until signed",
      "Material: 8 mm clear cast acrylic carcass with black side panels",
      "Print & finishing: UV print or applied graphics on the header and side panels; polished edges",
      "Build detail: Four shelves on laser-cut brackets at a 50 mm pitch, rear cable channel, knock-down fittings",
      "Options: Printed side panels, castors, locking castors, header toggles, spare print panels",
      // [VERIFY] HP-16 20–55 kg per shelf — competitor comparison figure, needs the QC load test
      "Load per shelf: 20–55 kg, set by shelf span and material",
      "MOQ: 100 sets per design",
      "Sample build: 2 days, bulk production 12–15 days after approval",
      "Packaging & shipping: Knock-down carton with corner protection, assembles in under 3 minutes without tools; pallet optional, FOB / CIF / DDP",
    ],
    images: [
      {
        src: images.styleFloorStanding,
        alt: "Four-tier acrylic floor display stand with a backlit header, front view",
      },
      {
        src: images.styleLedLighted,
        alt: "Backlit header detail on an acrylic floor display",
      },
      {
        src: images.stylePegboardHook,
        alt: "Shelf and accessory arrangement on a retail floor stand",
      },
      {
        src: images.heroMediaAcrylic,
        alt: "Clear acrylic shelves and polished edges",
      },
    ],
    featured: true,
  }),
  defineProduct({
    name: "Wholesale Printed PVC Foam Board Floor Display - Custom Seasonal Promotion Stand",
    categorySlug: "pvc-foam-board-displays",
    categoryName: "PVC Foam Board Displays",
    industrySlugs: [
      "food-bakery-displays",
      "retail-pop-displays",
      "trade-show-office-displays",
    ],
    description:
      "A printed PVC foam board floor display for seasonal promotions and retail rollouts — full-color UV print, a double-wall reinforced base, through-cut shelf slots and flat-packed cartons that cut freight cost.",
    overview:
      "A printed PVC foam board floor display for seasonal promotions, launches and retail rollouts where the graphic changes with the campaign. The structure is built around a folded double-wall base and slot-and-tab joints: it assembles without tools, stays rigid through weekly restocking, and nests flat so freight does not eat the promotion budget. Body and shelves are 15 mm PVC foam board with a UV top coat and sealed edges, printed direct to board with a matte laminate where hands and cleaning cloths land. Specified for food and beverage, household and beauty promotions in supermarkets, drugstores and club formats.",
    specs: [
      "Size: Custom — sample shown 1,200 H × 600 W × 350 D mm",
      "Design: Free 3D render and print layout, revised until signed",
      "Material: 15 mm PVC foam board with UV top coat and sealed edges",
      "Print & finishing: Full-color UV flatbed direct to board, matte laminate on shelf fronts and header",
      "Build detail: Folded double-wall base, slot-and-tab joints, three shelves on through-cut slots",
      "Options: Castors, printed header, shelf dividers, pallet display kit, spare print panels",
      // [VERIFY] HP-16 20–55 kg per shelf — competitor comparison figure, needs the QC load test
      "Load per shelf: 20–55 kg, set by shelf span and material",
      "MOQ: 100 sets per design",
      "Sample build: 2 days, bulk production 12–15 days after approval",
      "Packaging & shipping: Flat-packed carton, 10 units per carton with shelves nested in the base; pallet optional, FOB / CIF / DDP",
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
  "These are reference builds, not stock items. Every one is re-drawn to your product, shelf and brand — start from the closest and tell us what to change.";

export const productsByCategory = (slug: string): Product[] =>
  products.filter((product) => product.categorySlug === slug);

export const productsByIndustry = (slug: string): Product[] =>
  products.filter((product) => product.industrySlugs.includes(slug));

export const productBySlug = (slug: string): Product | undefined =>
  products.find((product) => product.slug === slug);

/** Models shown as "Related models": same style first, then the rest of the catalogue */
export const relatedProducts = (slug: string, limit = 3): Product[] => {
  const current = productBySlug(slug);
  const others = products.filter((product) => product.slug !== slug);
  if (!current) return others.slice(0, limit);

  return [
    ...others.filter((product) => product.categorySlug === current.categorySlug),
    ...others.filter((product) => product.categorySlug !== current.categorySlug),
  ].slice(0, limit);
};
