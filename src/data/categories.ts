import type { Category } from "../types";
import { images } from "./images";

/**
 * Product categories in two dimensions:
 * `style` — how the stand is built (main category of every product),
 * `industry` — the retail sector it is merchandised for (many-to-many).
 * The `slug` is used by /pop-retail-displays/[slug] for both groups, so it must
 * be unique across the two groups and must not collide with a product slug.
 *
 * Photography: every `style` entry has its own stand photo from
 * `public/images/`. The `industry` entries use flat brand-tint placeholder
 * webp files in `public/images/placeholders/` until real industry photos are
 * shot — replace each file (same name, 800×800), no code change needed.
 */
export const categories: Category[] = [
  /* ------------------------------- Styles ------------------------------- */
  {
    slug: "floor-standing-displays",
    name: "Floor-Standing Displays",
    shortName: "Floor-Standing",
    group: "style",
    description:
      "Freestanding acrylic and PVC floor display stands for in-aisle promotions, product launches and full-range merchandising — built to your shelf load and store spec.",
    image: images.styleFloorStanding,
    alt: "Freestanding floor-standing display in a retail aisle",
  },
  {
    slug: "countertop-displays",
    name: "Countertop Displays",
    shortName: "Countertop",
    group: "style",
    description:
      "Compact acrylic countertop display stands for checkout impulse buys, testers and sample trays — sized to your counter depth and product pack.",
    image: images.styleCountertop,
    alt: "Countertop display on a shop checkout counter",
  },
  {
    slug: "pegboard-hook-displays",
    name: "Pegboard & Hook Displays",
    shortName: "Pegboard & Hook",
    group: "style",
    description:
      "Pegboard and hook display stands for sachets, accessories and blister packs — cut to your hook pitch and product weight.",
    image: images.stylePegboardHook,
    alt: "Pegboard and hook display loaded with hanging products",
  },
  {
    slug: "collectible-toy-display-cases",
    name: "Collectible & Toy Display Cases",
    shortName: "Collectibles",
    group: "style",
    description:
      "Lockable acrylic display cases for figurines, model kits, blind boxes and trading cards — clear fronts, dust-free shelves and rear restocking.",
    image: images.styleCollectibleToy,
    alt: "Collectible and toy display case holding boxed figurines",
  },
  {
    slug: "led-lighted-displays",
    name: "LED & Lighted Displays",
    shortName: "LED & Lighted",
    group: "style",
    description:
      "LED-lit acrylic display stands with edge-lit panels or backlit headers — for premium packaging that has to read from the aisle.",
    image: images.styleLedLighted,
    alt: "LED lighted display with a backlit header",
  },
  {
    slug: "spinner-rotating-displays",
    name: "Spinner & Rotating Displays",
    shortName: "Spinner & Rotating",
    group: "style",
    description:
      "Spinner racks, carousels and motorized turntables that show every side of a product from one spot.",
    image: images.styleSpinnerRotating,
    alt: "Spinner and rotating display turning products on a turntable",
  },
  {
    slug: "custom-acrylic-displays",
    name: "Custom Acrylic Displays",
    shortName: "Custom Acrylic",
    group: "style",
    description:
      "Custom acrylic display stands cut, bent and diamond-polished around your product — clear, frosted, black or color-matched, MOQ 100 sets.",
    image: images.styleCustomAcrylic,
    alt: "Custom clear acrylic display holding products",
  },
  {
    slug: "pvc-foam-board-displays",
    name: "PVC Foam Board Displays",
    shortName: "PVC Foam Board",
    group: "style",
    description:
      "Printed PVC foam board display stands for seasonal promotions and retail rollouts — full-color UV print, flat-packed to cut freight.",
    image: images.stylePvcFoamBoard,
    alt: "Printed PVC foam board display in a promotional end cap",
  },

  /* ----------------------------- Industries ----------------------------- */
  {
    slug: "cosmetic-displays",
    name: "Cosmetics & Beauty Displays",
    shortName: "Cosmetics & Beauty",
    group: "industry",
    description:
      "Acrylic lipstick and perfume step risers, back-panel skincare stands and tester stations, plus PVC foam board beauty promo floor stands — built for beauty halls, travel retail and department stores.",
    image: images.industryCosmetic,
    alt: "Cosmetics and skincare display stand with lipstick step risers and tester station",
  },
  {
    slug: "vape-cbd-displays",
    name: "Vape, CBD & Smoke Shop Displays",
    shortName: "Vape & CBD",
    group: "industry",
    description:
      "Lockable acrylic countertop cases, LED multi-tier vape juice racks and PVC counter pushers for age-restricted counters, vape shops and smoke shops.",
    image: images.industryVapeCbd,
    alt: "Lockable acrylic vape and e-cigarette display case on a shop counter",
  },
  {
    slug: "food-bakery-displays",
    name: "Food, Bakery & Cafe Displays",
    shortName: "Food & Bakery",
    group: "industry",
    description:
      "Dust-proof acrylic bakery and dessert cases, cafe sugar and straw organisers, acrylic table cards and menu holders, and PVC beverage and snack floor stands.",
    image: images.industryFoodBakery,
    alt: "Acrylic bakery and cafe display case with pastries on a counter",
  },
  {
    slug: "jewelry-eyewear-displays",
    name: "Jewelry, Watch & Eyewear Displays",
    shortName: "Jewelry & Eyewear",
    group: "industry",
    description:
      "Acrylic eyewear and sunglasses stands, lockable or rotating, T-bar jewelry stands, watch C-ring holders and PVC promo standees — velvet or suede liners, LED options and hinged locks.",
    image: images.industryJewelryEyewear,
    alt: "Jewelry, watch and eyewear display stand with lockable acrylic cabinet",
  },
  {
    slug: "phone-tech-displays",
    name: "Mobile Phone & Tech Accessories Displays",
    shortName: "Phone & Tech",
    group: "industry",
    description:
      "Acrylic phone and tablet holders with security cable holes or sloped rests, cable and earphone hook displays on PVC backboards, and backlit light boxes for tech stores.",
    image: images.industryPhoneTech,
    alt: "Mobile phone and tech accessories display stand with security cable holders",
  },
  {
    slug: "collectibles-toy-displays",
    name: "Collectibles, TCG & Toy Displays",
    shortName: "Collectibles & TCG",
    group: "industry",
    description:
      "Acrylic blind-box and figure dust cases, multi-tier risers, TCG and graded-card stands and PVC shaped toy-store promos — lockable fronts, dust-free shelves and rear restocking.",
    image: images.industryCollectiblesToy,
    alt: "Collectible and trading card display case holding boxed figures",
  },
  {
    slug: "retail-pop-displays",
    name: "Retail Store & POP Displays",
    shortName: "Retail & POP",
    group: "industry",
    description:
      "PVC multi-tier floor display stands, shaped standees, acrylic countertop dump bins and price or sign holders for FMCG promotions in supermarkets, convenience stores and drugstores.",
    image: images.industryRetailPop,
    alt: "PVC multi-tier point-of-purchase display stand in a supermarket aisle",
  },
  {
    slug: "trade-show-office-displays",
    name: "Trade Show, Event & Office Displays",
    shortName: "Trade Show & Office",
    group: "industry",
    description:
      "Acrylic brochure and business-card holders, desk name plates and award stands, plus PVC standees and poster boards for exhibitions, events and office reception areas.",
    image: images.industryTradeShowOffice,
    alt: "Acrylic brochure holder and literature display for a trade show stand",
  },
];

export const styleCategories = categories.filter(
  (category) => category.group === "style",
);

export const industryCategories = categories.filter(
  (category) => category.group === "industry",
);

/** Convenience lookup used on category pages */
export const categoryBySlug = (slug: string): Category | undefined =>
  categories.find((category) => category.slug === slug);
