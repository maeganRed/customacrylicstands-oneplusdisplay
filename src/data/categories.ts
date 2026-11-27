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
 *
 * SEO/GEO copy: `seoTitle`, `seoDescription`, `h1`, `intro`, `specs`, `faqs`,
 * `relatedSlugs` and `ctaLabel` feed the shared <CategoryIntro /> block and
 * the page head. All sixteen categories are edited here — never per page.
 * The five categories without a product build carry an `emptyCard` instead.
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
    seoTitle:
      "Custom Floor-Standing Display Stands | Acrylic & PVC Floor Displays | One Plus Display",
    seoDescription:
      "Factory-direct custom floor-standing acrylic and PVC foam board display stands for retail aisles and promotions. MOQ 100 sets, flat-pack export, 2-day sample.",
    h1: "Custom Floor-Standing Display Stands",
    intro:
      "Custom floor-standing display stands put your full product line directly into high-traffic supermarket aisles, end caps, and specialty store floors. One Plus Display engineers freestanding acrylic and PVC foam board floor units to match your exact shelf load, brand artwork, and store footprint—with MOQ 100 sets and flat-pack shipping for a 90%+ container load rate.",
    specs: [
      "Materials: Rigid PVC foam board (Sintra / Foamex) for lightweight full-color promotions, thick acrylic for premium launches, or hybrid PVC bodies with clear acrylic trays.",
      "Structural options: Multi-tier shelves, shaped die-cut header cards, internal load ribs, kick-plate bases against floor mopping, and lockable castors for mobile restocking.",
      "Packing & rollout: Ships flat-packed with tool-free assembly sheets, or pre-filled with your merchandise at our Dongguan plant.",
    ],
    faqs: [
      {
        question: "How fast can store staff assemble a flat-packed floor display?",
        answer:
          "Most flat-packed PVC and acrylic floor stands assemble in under 3 minutes without tools using our slot-and-tab joints and printed instruction sheet.",
      },
      {
        question: "Are floor displays protected against wet store floors?",
        answer:
          "Yes. Both acrylic and PVC foam board resist moisture better than corrugated cardboard, and we can add raised plinths or castors for chilled or frequently mopped aisles.",
      },
    ],
    relatedSlugs: [
      "retail-pop-displays",
      "food-bakery-displays",
      "pvc-foam-board-displays",
    ],
    ctaLabel: "Get a Free 3D Floor Display Render in 24 Hours",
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
    seoTitle:
      "Custom Countertop Display Stands | Acrylic & PVC Counter Displays | One Plus Display",
    seoDescription:
      "Custom acrylic and PVC countertop display stands for checkout lanes, tester bars, and retail counters. Built to your product size, MOQ 100 sets, 2-day sampling.",
    h1: "Custom Countertop Display Stands",
    intro:
      "Custom countertop display stands capture impulse purchases at checkout counters, beauty bars, and reception desks without wasting valuable counter space. One Plus Display builds compact acrylic and PVC foam board counter units sized to the exact millimeter of your packaging, starting at 100 sets per design.",
    emptyCard: {
      title: "Built From Scratch Around Your Product",
      body: "Every countertop display we manufacture is custom-drawn for a specific SKU—never pulled from a stock catalog. Send your product size, unit count, and counter depth limit. We will return a free 3D render and line-item quote within 24 hours.",
    },
    specs: [
      "Common builds: Multi-step cosmetic risers, gravity-fed impulse bins, slotted tester trays, brochure and card caddies, and compact lockable counter cases.",
      "Finishes: Crystal-clear diamond-polished acrylic, frosted or color-matched panels, and edge-to-edge UV flatbed printing on headers and risers.",
      "Delivery: Lightweight counter displays ship flat-packed or pre-assembled in master export cartons to maximize freight efficiency.",
    ],
    faqs: [
      {
        question: "Can you cut custom slots to hold small bottles or tubes upright?",
        answer:
          "Yes. Our laser and CNC lines cut custom-shaped holes and dividers to ±1 mm tolerance so lipsticks, e-liquids, or vials stay neatly aligned.",
      },
      {
        question: "What is the minimum order for custom counter displays?",
        answer:
          "Our MOQ is 100 sets per design, with a 2-day physical sample built before mass production.",
      },
    ],
    relatedSlugs: [
      "cosmetic-displays",
      "vape-cbd-displays",
      "food-bakery-displays",
    ],
    ctaLabel: "Request Your Free Countertop Display 3D Render",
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
    seoTitle:
      "Custom Pegboard & Hook Display Stands | Retail Hanging Displays | One Plus Display",
    seoDescription:
      "Custom acrylic and PVC pegboard hook display stands for blister packs, phone accessories, and sachets. Cut to your exact hook pitch and weight load. MOQ 100 sets.",
    h1: "Custom Pegboard & Hook Display Stands",
    intro:
      "Custom pegboard and hook display stands organize hanging blister packs, bagged snacks, cables, and retail accessories in a clean, shoppable grid. One Plus Display cuts acrylic and rigid PVC backboards to your exact hook spacing and product weight, supporting countertop, freestanding, and rotating multi-sided formats.",
    emptyCard: {
      title: "Engineered to Your Exact Packaging & Hook Pitch",
      body: "Hanging packs vary in card width, euro-slot size, and depth. Share your blister card dimensions and how many packs hang per hook—our Dongguan engineers will design a balanced hook layout and send a free 3D render in 24 hours.",
    },
    specs: [
      "Backboard materials: Rigid PVC foam board for full-color printed graphics or thick acrylic back panels for sleek tech and accessory counters.",
      "Hook options: Metal wire hooks, plastic peg hooks, or custom acrylic prongs matched to your packaging hang-hole and load requirements.",
      "Configurations: Single-sided counter pegboards, double-sided floor units, and 4-sided rotating hook towers.",
    ],
    faqs: [
      {
        question: "How do you prevent tall hook displays from tipping forward?",
        answer:
          "We calculate center-of-gravity during Stage 2 structural design and add weighted bases, extended feet, or double-sided layouts for stability.",
      },
      {
        question: "Can you supply the metal hooks along with the custom stand?",
        answer:
          "Yes. We source and pack matching metal or plastic hooks with your displays so your stores receive a complete, ready-to-hang kit.",
      },
    ],
    relatedSlugs: [
      "phone-tech-displays",
      "retail-pop-displays",
      "spinner-rotating-displays",
    ],
    ctaLabel: "Send Your Blister Pack Size for a Hook Layout",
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
    seoTitle:
      "Custom Collectible & Toy Acrylic Display Cases | Wholesale | One Plus Display",
    seoDescription:
      "Wholesale custom acrylic display cases for blind boxes, figurines, model kits, and trading cards. Dust-free, diamond-polished, lockable options. MOQ 100 sets.",
    h1: "Custom Collectible & Toy Display Cases",
    intro:
      "Custom collectible and toy display cases protect high-margin figurines, blind boxes, model kits, and graded trading cards from dust and handling while keeping 360-degree visibility. One Plus Display fabricates clear, diamond-polished acrylic cases with hinged doors, cam locks, and rear-restocking access for retail chains and collectible brands.",
    emptyCard: {
      title: "Precision Fit for Figurines, Blind Boxes & Graded Cards",
      body: "Every collectible line has unique box dimensions and riser heights. Send your figure or card slab sizes and target shelf count—we deliver a free 3D case render in 24 hours and a physical sample in 2 days.",
    },
    specs: [
      "Optical clarity: High-transparency cast acrylic panels with flame- or diamond-polished edges and clean solvent-bonded seams.",
      "Security & access: Front or rear hinged doors, cam locks, magnetic latches, and removable stepped risers for quick store restocking.",
      "Branding: UV-printed back panels, interchangeable header graphics, and optional LED strip lighting to highlight hero pieces.",
    ],
    faqs: [
      {
        question: "Can you build dust-free cases with built-in stepped risers?",
        answer:
          "Yes. We design integrated or removable multi-tier acrylic risers inside enclosed cases so rear figures remain fully visible.",
      },
      {
        question: "Do you make single custom cases for personal collections?",
        answer:
          "No. We are a B2B wholesale factory with a minimum order of 100 sets per design.",
      },
    ],
    relatedSlugs: [
      "collectibles-toy-displays",
      "led-lighted-displays",
      "custom-acrylic-displays",
    ],
    ctaLabel: "Quote Your Custom Collectible Display Case",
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
    seoTitle:
      "Custom LED & Lighted Acrylic Display Stands | Wholesale | One Plus Display",
    seoDescription:
      "Factory-direct custom LED-lit acrylic display stands with backlit headers and edge-lit shelves. UL-recognized electrical components, MOQ 100 sets, 12–15 day bulk.",
    h1: "Custom LED & Lighted Display Stands",
    intro:
      "Custom LED and lighted display stands draw shopper attention from across the aisle and elevate premium packaging in beauty halls, liquor stores, tech shops, and vape counters. One Plus Display integrates edge-lit acrylic panels, under-shelf LED strips, and backlit header boxes directly on our Dongguan assembly line using compliant electrical components.",
    emptyCard: {
      title: "Engineered Lighting Built Into Your Custom Stand",
      body: "Tell us which zones need illumination—header logo, shelf edges, or full product backlighting—and your destination country voltage. Our engineers will prepare a free 3D lighted concept and quote within 24 hours.",
    },
    specs: [
      "Lighting styles: Backlit UV-printed graphic headers, laser-engraved edge-lit acrylic logos, and hidden warm or cool white under-shelf LED strips.",
      "Power & compliance: Matched power adapters for US, EU, or AU markets, with CE and UL-recognized electrical components available for retail store audits.",
      "Clean wire management: Concealed wire channels built directly into acrylic spines or PVC back panels.",
    ],
    faqs: [
      {
        question: "Do your LED displays meet US and European retail electrical rules?",
        answer:
          "Yes. We assemble sourced electrical components carrying UL recognition or CE conformity as required by your destination market and include documentation with your shipment.",
      },
      {
        question: "How long does an LED display sample take?",
        answer:
          "Simple lighted units take slightly longer than our standard 2-day non-lit sample. We confirm the exact sample date before you pay.",
      },
    ],
    relatedSlugs: [
      "cosmetic-displays",
      "vape-cbd-displays",
      "jewelry-eyewear-displays",
    ],
    ctaLabel: "Get a Free 3D Concept for Your LED Display",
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
    seoTitle:
      "Custom Spinner & Rotating Display Stands | Wholesale | One Plus Display",
    seoDescription:
      "Custom rotating acrylic and PVC spinner display racks for eyewear, jewelry, greeting cards, and accessories. Manual turntables or motorized bases. MOQ 100 sets.",
    h1: "Custom Spinner & Rotating Display Stands",
    intro:
      "Custom spinner and rotating display stands showcase multiple product facings within a single compact footprint. One Plus Display engineers smooth-turning countertop carousels, 4-sided pegboard floor spinners, and motorized acrylic turntables—built to your exact product load and MOQ 100 sets.",
    emptyCard: {
      title: "360-Degree Merchandising in a Minimal Footprint",
      body: "Share your SKU count, packaging weight, and whether you need a manual bearing turntable or a motorized base. Our team will send a free 3D rotating stand render within 24 hours.",
    },
    specs: [
      "Rotation hardware: Heavy-duty steel ball-bearing swivel bases for manual countertop or floor spinners, plus quiet motorized turntables for showcase units.",
      "Multi-sided layouts: 2-, 3-, or 4-sided acrylic or PVC towers combining hooks, shelves, pockets, or mirrors.",
      "Stability engineering: Wide weighted bases designed to turn smoothly even when only one side is fully loaded.",
    ],
    faqs: [
      {
        question: "Can a rotating stand hold hooks on two sides and shelves on the other two?",
        answer:
          "Yes. Because every spinner is built from scratch, we can mix hooks, pockets, mirrors, and clear acrylic shelves on different sides of the same tower.",
      },
      {
        question: "How are rotating displays packed for export?",
        answer:
          "Most counter spinners ship pre-assembled with foam protection, while tall floor spinners pack flat with the bearing base bolted on site in minutes.",
      },
    ],
    relatedSlugs: [
      "jewelry-eyewear-displays",
      "pegboard-hook-displays",
      "countertop-displays",
    ],
    ctaLabel: "Design Your Custom Rotating Display Stand",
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
    seoTitle:
      "Custom Acrylic Display Stands Manufacturer | Laser-Cut & Polished | One Plus Display",
    seoDescription:
      "Direct factory for custom acrylic display stands in Dongguan, China. Laser cutting, CNC, heat bending, diamond polishing, UV printing. MOQ 100 sets, 2-day sample.",
    h1: "Custom Acrylic Display Stands",
    intro:
      "One Plus Display manufactures custom acrylic display stands in-house at our 23,000 m² Dongguan factory using laser cutting, CNC machining, heat bending, diamond polishing, solvent bonding, and direct UV flatbed printing. Choose crystal-clear, frosted, black, white, or color-matched acrylic—engineered to ±1 mm tolerance from 100 sets per design.",
    specs: [
      "In-house acrylic shop: Every cut, bend, polish, and glue seam happens on our own floor for consistent optical clarity across bulk runs.",
      "Custom branding: Direct UV flatbed printing, silk-screen printing, or raised laser-cut acrylic logos aligned to your die-line template.",
      "Applications: Lockable smoke-shop cabinets, cosmetic tester risers, jewelry showcases, eyewear racks, and illuminated brand glorifiers.",
    ],
    faqs: [
      {
        question: "What is the largest single acrylic panel you can cut and print?",
        answer:
          "Our flatbed UV printers and cutting tables handle single sheets up to 1.2 × 2.4 m, and larger displays are built as modular assemblies.",
      },
      {
        question: "How do you keep acrylic edges clear instead of cloudy?",
        answer:
          "We finish visible edges with diamond polishing after laser or CNC cutting so every unit matches your approved sample.",
      },
    ],
    relatedSlugs: [
      "cosmetic-displays",
      "vape-cbd-displays",
      "led-lighted-displays",
    ],
    ctaLabel: "Get a Factory-Direct Acrylic Display Quote",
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
    seoTitle:
      "Custom PVC Foam Board Displays (Sintra / Foamex) | Factory Direct | One Plus Display",
    seoDescription:
      "Custom UV-printed PVC foam board (Sintra / Foamex) retail display stands. Rigid, moisture-resistant, flat-packed for 90%+ container load. MOQ 100 sets, 2-day sample.",
    h1: "Custom PVC Foam Board Displays (Sintra / Foamex)",
    intro:
      "Custom PVC foam board displays—also known as Sintra, Foamex, or Forex—deliver rigid, moisture-resistant retail merchandising with vibrant full-color UV printing at a lower unit cost than solid acrylic. One Plus Display cuts, prints, and flat-packs PVC floor and counter stands in Dongguan for a 90%+ container load rate, starting at 100 sets.",
    specs: [
      "Built to outlast cardboard: Rigid closed-cell PVC foam board resists humidity, floor mopping, and weekly restocking for multi-month store campaigns.",
      "Full-color impact: Direct-to-substrate UV flatbed printing covers headers, side walls, shelves, and shaped die-cut standees cleanly edge to edge.",
      "Hybrid builds: Easily combined with clear acrylic front lips, product pushers, or header pockets under one factory quote.",
    ],
    faqs: [
      {
        question: "When should I choose PVC foam board over corrugated cardboard or acrylic?",
        answer:
          "Choose PVC foam board when your display needs full-color graphics and must last 6 to 18 months in busy or humid aisles where cardboard softens and solid acrylic exceeds budget.",
      },
      {
        question: "Do PVC foam board displays ship flat?",
        answer:
          "Yes. Flat-pack slot-and-tab construction is our default for PVC stands, cutting ocean freight costs while keeping store assembly under 3 minutes.",
      },
    ],
    relatedSlugs: [
      "floor-standing-displays",
      "retail-pop-displays",
      "food-bakery-displays",
    ],
    ctaLabel: "Request Your Custom PVC Display Render & Quote",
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
    seoTitle:
      "Custom Cosmetic & Beauty Display Stands | Acrylic Makeup Displays | One Plus Display",
    seoDescription:
      "Custom acrylic makeup risers, skincare tester bars, and PVC beauty floor displays for cosmetic brands and department stores. MOQ 100 sets, free 24h 3D render.",
    h1: "Custom Display Stands for Cosmetics & Beauty Brands",
    intro:
      "Custom cosmetic and beauty display stands require optical clarity, precision SKU cutouts, and brand-accurate color matching to win shelf space in beauty halls and department stores. One Plus Display engineers diamond-polished acrylic tester bars, stepped lipstick risers, and UV-printed PVC beauty floor stands around your exact packaging from 100 sets per design.",
    specs: [
      "Precision laser-cut slots sized to ±1 mm for lipsticks, serums, compacts, and fragrance bottles.",
      "Easy-wipe acrylic surfaces that stay clean around daily product testing and swatching.",
      "Optional backlit logo headers, mirrors, and interchangeable graphic strips for seasonal shade launches.",
    ],
    faqs: [
      {
        question: "Can you match our exact brand Pantone colors on acrylic panels?",
        answer:
          "Yes. We color-match UV prints and source or laminate colored acrylic sheets against your Pantone references, verified on your 2-day sample.",
      },
      {
        question: "Can one tester stand hold different bottle sizes?",
        answer:
          "Yes. We design removable stepped inserts so the same outer unit adapts to multiple skincare or makeup SKUs.",
      },
    ],
    relatedSlugs: [
      "countertop-displays",
      "custom-acrylic-displays",
      "led-lighted-displays",
    ],
    ctaLabel: "Get a Free 3D Cosmetic Display Render",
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
    seoTitle:
      "Custom Vape, CBD & Smoke Shop Display Cases | Lockable Acrylic | One Plus Display",
    seoDescription:
      "Factory-direct lockable acrylic vape display cases, LED e-liquid racks, and lighter cabinets for smoke shops and convenience stores. MOQ 100 sets, 2-day sample.",
    h1: "Custom Display Stands for Vape, CBD & Smoke Shops",
    intro:
      "Custom vape, CBD, and smoke shop display stands balance high-visibility product presentation with strict theft prevention for age-restricted retail counters. One Plus Display manufactures lockable acrylic cabinets, LED-lit multi-tier e-liquid racks, and compact counter pushers engineered to your exact device or cartridge pack size.",
    specs: [
      "Rear-access hinged doors with metal cam locks to keep high-value devices secure while allowing fast clerk restocking.",
      "Integrated under-shelf LED strips and backlit brand headers to stand out in low-light smoke shop counters.",
      "Custom acrylic dividers and spring-pusher compatibility for disposable vapes, lighters, and CBD tincture boxes.",
    ],
    faqs: [
      {
        question: "Are keys keyed-alike across a bulk order of lockable cases?",
        answer:
          "We can supply keyed-alike or keyed-different cam locks depending on your retail store security policy.",
      },
      {
        question: "Can you add LED lighting to a lockable vape cabinet?",
        answer:
          "Yes. We route concealed LED wiring inside the cabinet frame and supply adapters matched to US, EU, or AU outlets.",
      },
    ],
    relatedSlugs: [
      "countertop-displays",
      "led-lighted-displays",
      "custom-acrylic-displays",
    ],
    ctaLabel: "Quote Your Lockable Vape or Smoke Shop Display",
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
    seoTitle:
      "Custom Food, Snack & Bakery Display Stands | Acrylic & PVC | One Plus Display",
    seoDescription:
      "Custom acrylic bakery cases, cafe organizers, and moisture-resistant PVC snack and beverage floor display stands. MOQ 100 sets, flat-pack export, 2-day sample.",
    h1: "Custom Display Stands for Food, Bakery & Cafe Brands",
    intro:
      "Custom food, bakery, and cafe display stands must handle heavy bottled or bagged loads, resist chilled-aisle moisture, and clean easily in daily food-service environments. One Plus Display builds clear dust-proof acrylic pastry cases, cafe condiment organizers, and rigid PVC foam board floor stands for snack and beverage promotions.",
    specs: [
      "Load-engineered PVC and acrylic shelves reinforced for glass sauce bottles, canned drinks, and multi-pack snacks.",
      "Moisture-resistant closed-cell PVC foam board that will not sag near refrigerated sections or damp supermarket floors.",
      "Dust-proof hinged acrylic covers and smooth wipe-clean surfaces for bakeries and coffee counters.",
    ],
    faqs: [
      {
        question: "Can PVC floor stands hold heavy glass bottles or canned beverages?",
        answer:
          "Yes. We calculate total shelf weight during structural design and add thicker boards, center spines, or reinforced shelf lips before building your 2-day sample.",
      },
      {
        question: "Can you pre-fill snack displays before shipping?",
        answer:
          "Yes. Send your packaged snacks to our Dongguan plant and we will assemble, load, and pack floor-ready displays for direct rollout.",
      },
    ],
    relatedSlugs: [
      "floor-standing-displays",
      "pvc-foam-board-displays",
      "countertop-displays",
    ],
    ctaLabel: "Get a Free 3D Food or Snack Display Plan",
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
    seoTitle:
      "Custom Jewelry, Watch & Eyewear Display Stands | Acrylic | One Plus Display",
    seoDescription:
      "Wholesale custom acrylic eyewear racks, lockable watch showcases, and rotating jewelry display stands with mirrors and LED options. MOQ 100 sets, 2-day sample.",
    h1: "Custom Display Stands for Jewelry, Watch & Eyewear Brands",
    intro:
      "Custom jewelry, watch, and eyewear display stands combine scratch-free finishes, secure locking options, and space-saving rotation to highlight fine details at retail. One Plus Display produces diamond-polished acrylic sunglasses towers, C-ring watch holders, and T-bar jewelry stands tailored to optical shops, boutiques, and department stores.",
    specs: [
      "Nose-bridge pegs, temple slots, and integrated mirrors engineered for sunglasses and optical frames.",
      "Smooth-turning manual or motorized rotating displays to show 20 to 60+ frames in a compact footprint.",
      "Optional velvet or suede-lined trays, hinged security rods, cam locks, and warm LED accent lighting.",
    ],
    faqs: [
      {
        question: "Can you add a mirror and lockable security bar to an eyewear stand?",
        answer:
          "Yes. We integrate acrylic mirrors and locking bars or enclosed doors directly into countertop and floor eyewear towers.",
      },
      {
        question: "How do you prevent scratches on black or clear acrylic jewelry stands during shipping?",
        answer:
          "Each component is wrapped in protective film and separated with soft foam inserts inside export cartons.",
      },
    ],
    relatedSlugs: [
      "spinner-rotating-displays",
      "countertop-displays",
      "led-lighted-displays",
    ],
    ctaLabel: "Request a Custom Eyewear or Jewelry Display Quote",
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
    seoTitle:
      "Custom Phone & Tech Accessory Display Stands | Retail POP | One Plus Display",
    seoDescription:
      "Custom acrylic phone holders, PVC cable hook displays, and backlit tech retail stands with security cable routing. MOQ 100 sets, free 24h 3D render.",
    h1: "Custom Display Stands for Mobile Phone & Tech Accessories",
    intro:
      "Custom mobile phone and tech accessory display stands present hanging cables, cases, earbuds, and live demo devices with clean cable management and strong brand presence. One Plus Display manufactures rigid PVC hook displays, sloped acrylic device cradles, and backlit tech counters built to your exact packaging specs.",
    specs: [
      "Precision-cut security tether holes and hidden rear channels for charging and anti-theft cables.",
      "Custom-spaced metal or plastic peg hooks matched to heavy phone case boxes and blister packs.",
      "Interchangeable spec-card pockets and backlit acrylic headers for fast model-year updates.",
    ],
    faqs: [
      {
        question: "Can we update product spec cards without replacing the whole stand?",
        answer:
          "Yes. We build slide-in clear acrylic pockets or magnetic header plates so store teams swap graphic inserts in seconds.",
      },
      {
        question: "Can one stand display both live demo phones and boxed accessories below?",
        answer:
          "Yes. We regularly build hybrid floor or counter units combining sloped acrylic demo cradles on top with hook or shelf storage below.",
      },
    ],
    relatedSlugs: [
      "pegboard-hook-displays",
      "floor-standing-displays",
      "led-lighted-displays",
    ],
    ctaLabel: "Send Your Tech SKU List for a Free 3D Render",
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
    seoTitle:
      "Custom Collectible, TCG & Toy Display Stands | Acrylic Cases | One Plus Display",
    seoDescription:
      "Wholesale custom acrylic blind-box display cases, TCG card stands, and shaped PVC toy promo displays. Dust-free, lockable, MOQ 100 sets, 2-day sample.",
    h1: "Custom Display Stands for Collectibles, TCG & Toy Brands",
    intro:
      "Custom collectible, trading card, and toy display stands protect high-demand blind boxes, graded card slabs, and action figures while creating bold aisle impact. One Plus Display builds dust-free acrylic display cases, multi-tier risers, and shaped UV-printed PVC character standees from 100 sets per design.",
    specs: [
      "High-clarity enclosed acrylic cases with stepped internal risers and rear-loading doors for boutique and hobby shops.",
      "Precision-slotted acrylic racks sized for booster packs, graded card slabs, or boxed blind-box sets.",
      "Die-cut PVC foam board promo headers and floor units printed in vibrant full-color UV ink.",
    ],
    faqs: [
      {
        question: "Can you print custom character shapes on top headers?",
        answer:
          "Yes. Our vibration-knife and CNC cutters contour-cut custom character silhouettes directly onto UV-printed PVC or acrylic headers.",
      },
      {
        question: "Are your acrylic cases strong enough for stacked blind-box retail counters?",
        answer:
          "Yes. We engineer wall thickness and bonded corner joints for daily retail restocking and verify strength before shipment.",
      },
    ],
    relatedSlugs: [
      "collectible-toy-display-cases",
      "custom-acrylic-displays",
      "pvc-foam-board-displays",
    ],
    ctaLabel: "Quote Your Custom Toy or Collectible Display",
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
    seoTitle:
      "Custom Retail Store & POP Display Stands | Wholesale FMCG | One Plus Display",
    seoDescription:
      "Factory-direct custom POP display stands for supermarkets, drugstores, and convenience chains. PVC floor units, acrylic dump bins, MOQ 100 sets, 12–15 day bulk.",
    h1: "Custom POP Display Stands for Retail Stores & FMCG Chains",
    intro:
      "Custom retail store and POP display stands help FMCG brands launch promotions across supermarkets, drugstores, and convenience chains with uniform execution. One Plus Display manufactures flat-pack PVC multi-tier floor stands, shaped standees, acrylic checkout bins, and sign holders under one roof—backed by BSCI, FSC, and Sedex audit documentation.",
    specs: [
      "Engineered to fit standard chain-store aisle widths, end-cap footprints, and pallet-base planograms.",
      "High-volume 350,000+ monthly capacity supporting phased production and split shipments to regional distribution centers.",
      "Audit-ready compliance pack (BSCI, CE, FSC, RoHS, Sedex, UL copies) sent directly with your quote.",
    ],
    faqs: [
      {
        question: "Can you handle phased rollouts for multi-region retail chains?",
        answer:
          "Yes. We schedule batch production and split container deliveries under FOB, CIF, or DDP terms to match your store rollout dates.",
      },
      {
        question: "Do you offer pre-filled displays for supermarket chains?",
        answer:
          "Yes. Ship your retail stock to our Dongguan factory for co-packing into assembled, floor-ready displays.",
      },
    ],
    relatedSlugs: [
      "floor-standing-displays",
      "pvc-foam-board-displays",
      "custom-acrylic-displays",
    ],
    ctaLabel: "Request a Chain-Wide POP Display Quote",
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
    seoTitle:
      "Custom Trade Show, Event & Office Display Stands | One Plus Display",
    seoDescription:
      "Custom flat-pack PVC standees, acrylic brochure holders, award stands, and branded event displays for trade shows and offices. MOQ 100 sets, 2-day sample.",
    h1: "Custom Display Stands for Trade Shows, Events & Offices",
    intro:
      "Custom trade show, event, and office display stands deliver crisp branding with lightweight, reusable flat-pack structures that travel easily between venues. One Plus Display manufactures contour-cut PVC standees, acrylic brochure and business-card holders, desk plates, and product pedestals from 100 sets per design.",
    specs: [
      "Tool-free flat-pack PVC boards and modular acrylic pedestals designed for fast booth setup and teardown.",
      "Edge-to-edge matte UV printing that reduces glare under bright exhibition hall lighting.",
      "Durable diamond-polished acrylic signage, literature holders, and branded reception displays.",
    ],
    faqs: [
      {
        question: "Can event displays be packed flat and reused across multiple shows?",
        answer:
          "Yes. Rigid PVC foam board and thick acrylic panels knock down cleanly for repeat transport without tearing like paperboard.",
      },
      {
        question: "What is the lead time for an upcoming trade show rollout?",
        answer:
          "Standard samples take 2 days and bulk runs finish in 12–15 days. Share your event date early so we can align air or ocean freight.",
      },
    ],
    relatedSlugs: [
      "pvc-foam-board-displays",
      "countertop-displays",
      "floor-standing-displays",
    ],
    ctaLabel: "Plan Your Custom Event Display Order",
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
