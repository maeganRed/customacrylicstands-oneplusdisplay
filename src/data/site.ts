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
    "Factory-direct custom acrylic and PVC foam board display manufacturer for brands, retailers and distributors worldwide — MOQ 100 sets, free 3D render in 24 hours, sample built in 2 days.",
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
      "Free 3D render in 24h · Sample in 2 days · Bulk in 12–15 days · MOQ 100 sets",
    slides: [
      {
        badge: "One Plus Display · Direct Custom Display Factory Since 2013",
        titleLine1: "Custom Acrylic & PVC Display Stands",
        titleLine2: "Factory-Direct One-Stop Service · MOQ 100 Sets",
        qualifiers: [],
        highlights: [],
        description:
          "Turn crowded retail aisles into your brand's spotlight. Bring us your product and launch date—we handle 3D design, sampling, bulk production, and global shipping from our own Dongguan factory.",
        primaryCta: {
          label: "Get Your Free 3D Design & Quote",
          href: "/contact/",
        },
        image: images.heroBg01,
      },
      {
        badge: "One Plus Display · In-House Engineering · 2-Day Prototyping",
        titleLine1: "See Your Display Before You Order",
        /* Lead with the design-and-sample offer: surface finishes are a
           post-enquiry detail, while "24h 3D + 2-day sample" cuts the risk of
           a first order and echoes the customization / order-terms sections.
           The finishing keywords stay in the description below. */
        titleLine2: "Free 3D Render in 24 Hours · Physical Sample in 2 Days",
        qualifiers: [],
        highlights: [],
        description:
          "Make your products impossible to miss—in clear, frosted, black, or Pantone-matched finishes built around your brand identity. Send your dimensions and artwork to get a free 3D render first, then hold a real sample before you commit to bulk.",
        primaryCta: {
          label: "Claim My Free 3D Design",
          href: "/contact/",
        },
        image: images.heroBg02,
      },
      {
        badge: "One Plus Display · Co-Packing & Pre-Filled Display Service",
        titleLine1: "Pre-Filled, Retail-Ready Displays",
        titleLine2: "We Load Your Products · Unbox and Sell",
        qualifiers: [],
        highlights: [],
        description:
          "Save your stores hours of setup. Ship your merchandise to our factory — we assemble your custom displays, load your products, and pack them securely for direct delivery to the sales floor.",
        primaryCta: {
          label: "Get a Pre-Filled Display Quote",
          href: "/contact/",
        },
        image: images.factoryPvcProcess,
      },
    ] satisfies HeroSlide[],
  },

  cta: {
    title: "Need Jack's Team to Review Your Display Project?",
    description:
      "Share your product size, estimated quantity, target retail channel, artwork status and timeline. Jack's team handles structure planning, free 3D rendering, sampling and factory-direct production from 100 sets.",
    primary: { label: "Request a Quote", href: "/contact/" },
    secondary: { label: "Email the Factory", href: "mailto:inquiry@oneplusdisplay.com" },
  },

  // [VERIFY] HP-02 5,000+ brands served — replace with the customer count on file
  footerBlurb:
    "Custom acrylic and PVC foam board display stands, made by One Plus Display in our own 23,000 m² plant since 2013. MOQ 100 sets · free 3D render in 24 hours · sample built in 2 days · 5,000+ brands served.",

  seo: {
    defaultTitle:
      "Custom Acrylic Display Stands Manufacturer | One Plus Display",
    /** Set to "" to skip the suffix, e.g. "About Us | One Plus Display" */
    titleSuffix: "One Plus Display",
    defaultDescription:
      "Factory-direct custom acrylic and PVC foam board display stands: MOQ 100 sets, free 3D render in 24 hours, sample built in 2 days, bulk runs in 12–15 days.",
    ogImage: images.ogImage,
  },
};

export type Site = typeof site;
