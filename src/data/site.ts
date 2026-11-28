import type { ContactInfo, HeroSlide, SocialLink } from "../types";
import { images } from "./images";

/**
 * Global site settings: brand, contact details, hero copy and CTA copy.
 * Every fact here is checked against the company profile — do not invent
 * numbers, prices or certificates that are not on file.
 */
export const site = {
  name: "One Plus Display",
  legalName: "One Plus Display Co., Ltd.",
  tagline: "Custom Acrylic & PVC Foam Board Display Stands",
  description:
    "Factory-direct custom acrylic and PVC foam board display manufacturer for brands, retailers and distributors worldwide — MOQ 100 sets, free 3D render in 24 hours, sample built in 48 hours.",
  /** Used for canonical URLs, sitemap and Open Graph. Keep in sync with astro.config.mjs */
  url: "https://www.customacrylicstands.com",
  locale: "en",

  logo: {
    /** Single-colour wordmark; used as-is in the header and inverted in the footer */
    src: images.logo,
    alt: "One Plus Display",
  },

  /** Brand color used by ThemeScript / meta tags (Tailwind tokens live in global.css) */
  themeColor: "#245dab",

  contact: {
    email: "inquiry@oneplusdisplay.com",
    phone: "+86 136 3160 1255",
    phoneHref: "+8613631601255",
    whatsapp: "+86 136 3160 1255",
    whatsappHref: "https://wa.me/8613631601255",
    website: "www.oneplusdisplay.com",
    websiteHref: "https://www.oneplusdisplay.com",
    address: "No.6, Santang East Rd., Gaobu Town, Dongguan, Guangdong, CN 523287",
    /** Factory pin on the contact-page map — same coordinates as popzhihuojia.com/contact */
    mapLat: 23.115,
    mapLng: 113.759,
  } satisfies ContactInfo,

  /**
   * Named person carrying the site's E-E-A-T signal, the way popdisplay.me
   * signs its copy with a founder. Same person as the Jack Li entry in
   * `aboutTeam` (about.ts), so only one Jack appears site-wide. Placeholder
   * details — adjust title and channels once confirmed.
   */
  persona: {
    name: "Jack Li",
    title: "Production & Quality Director",
    email: "inquiry@oneplusdisplay.com",
    whatsapp: "+86 136 3160 1255",
  },

  /** Replace the URLs below with the live company accounts once they are verified */
  social: [
    { label: "Facebook", href: "https://facebook.com/oneplusdisplay", icon: "facebook" },
    { label: "Instagram", href: "https://instagram.com/oneplusdisplay", icon: "instagram" },
    { label: "LinkedIn", href: "https://linkedin.com/company/one-plus-display", icon: "linkedin" },
    { label: "YouTube", href: "https://youtube.com/@oneplusdisplay", icon: "youtube" },
  ] satisfies SocialLink[],

  /**
   * Home page hero carousel: three full-screen photo themes. The copy sits in
   * one centred column over the photo — no second image beside it, so the
   * headline and the single CTA are the only things asking for attention.
   * Every slide gets its own full-bleed background (slow Ken Burns drift, 0.7s
   * cross-fade). The factory-floor video slide is out of the rotation for now
   * — see `images.heroFactoryVideo` to restore it.
   *
   * `ctaNote` sits at hero level, not per slide: the risk-reversal line is
   * the same on all three, and repeating it per slide would only invite it to
   * drift apart. Each slide carries exactly one `primaryCta`; a second link
   * split the enquiry.
   */
  hero: {
    ctaNote:
      "Solution in 24 Hours · Samples in 48 Hours · Bulk in 12–15 Days · MOQ 100 Sets",
    slides: [
      {
        badge: "One Plus Display · Direct Acrylic Display Factory Since 2013",
        titleLine1: "Custom Acrylic Display Stands",
        titleLine2: "Factory-Direct One-Stop Service · MOQ 100 Sets",
        qualifiers: [],
        highlights: [],
        description:
          "Turn crowded retail aisles into your brand's spotlight. Send your product dimensions and launch date—we handle 3D design, 48H sampling, bulk production, and global shipping from our Dongguan factory.",
        primaryCta: {
          label: "Get Your Free 3D Design & Quote",
          href: "/contact/",
        },
        image: images.heroBg01,
        imageAlt:
          "Custom acrylic display cases being assembled by hand on the One Plus Display factory floor in Dongguan",
      },
      {
        badge: "One Plus Display · PVC Foam Board (Sintra / Foamex / Forex)",
        titleLine1: "Custom PVC Foam Board Displays",
        titleLine2: "Full-Color UV Print · Rigid, Lightweight & Ships Flat",
        qualifiers: [],
        highlights: [],
        description:
          "Built from durable PVC foam board (Sintra / Foamex) for retail promotions and trade shows. Crisp edge-to-edge printing on a rigid, smooth surface—flat-packed for a 90%+ container load rate to lower your freight cost.",
        primaryCta: {
          label: "Get My Free 3D Design",
          href: "/contact/",
        },
        image: images.heroBg02,
        imageAlt:
          "Showroom of custom PVC foam board floor displays and counter stands printed in full colour for retail brands",
      },
      {
        badge: "One Plus Display · Co-Packing & Pre-Filled Display Service",
        titleLine1: "Pre-Filled, Retail‑Ready Displays",
        titleLine2: "We Load Your Products · Unbox and Sell",
        qualifiers: [],
        highlights: [],
        description:
          "Save your stores hours of setup. Ship your merchandise to our Dongguan factory—we assemble your custom stands, load your products, and pack them securely for direct floor-ready delivery.",
        primaryCta: {
          label: "Get a Pre-Filled Display Quote",
          href: "/contact/",
        },
        image: images.factoryPvcProcess,
        imageAlt:
          "Custom floor display stands pre-loaded with products and packed retail-ready on the factory floor",
      },
    ] satisfies HeroSlide[],
  },

  cta: {
    title: "Contact Our Team For A Free Custom POP Display Plan",
    description:
      "Tell us your product size, target quantity and market. We reply with a 3D render, a sample date and a price from 100 sets.",
    primary: { label: "Request a Quote", href: "/contact/" },
    secondary: { label: "Email the Factory", href: "mailto:inquiry@oneplusdisplay.com" },
  },

  // [VERIFY] HP-02 5,000+ brands served — replace with the customer count on file
  footerBlurb:
    "Custom acrylic and PVC foam board display stands, made by One Plus Display in our own 23,000 m² plant since 2013. MOQ 100 sets · free 3D render in 24 hours · sample built in 48 hours · 5,000+ brands served.",

  seo: {
    defaultTitle:
      "Custom Acrylic Display Stands Manufacturer | One Plus Display",
    /** Set to "" to skip the suffix, e.g. "About Us | One Plus Display" */
    titleSuffix: "One Plus Display",
    defaultDescription:
      "Factory-direct custom acrylic and PVC foam board display stands: MOQ 100 sets, free 3D render in 24 hours, sample built in 48 hours, bulk runs in 12–15 days.",
    ogImage: images.ogImage,
  },
};

export type Site = typeof site;
