import { site } from "./site";

/**
 * /contact/ page copy, laid out like the CN site (popzhihuojia.com/contact):
 * a hero line, the RFQ form, one note under the card, the factory map and
 * three side cards. Values that already live in `site.contact` (email,
 * mobile, factory address) are read from there so they cannot drift from the
 * header, footer and structured data.
 */

export type ContactRowIcon =
  | "email"
  | "phone"
  | "mobile"
  | "office"
  | "factory"
  | "hours";

export interface ContactRow {
  /** Picks the icon in the page template */
  key: ContactRowIcon;
  /** Small label above the value */
  label: string;
  /** Value shown in bold; addresses wrap over several lines */
  value: string;
  /** Link on the value text itself; omit for display-only rows */
  href?: string;
  /** Address rows sit at font-weight 500 so the wrapped lines stay readable */
  address?: boolean;
}

export interface ContactChecklist {
  title: string;
  items: string[];
  /** Small print under the list, used by the post-submit card */
  hint?: string;
}

export const contactPage = {
  hero: {
    title: "Request a Quote (RFQ)",
    lead: "Contact your direct custom acrylic display supplier for a free 24-hour 3D render, 48H sample delivery, and B2B wholesale quote starting at 100 sets.",
  },

  /** Note directly under the form card */
  formNote:
    "We reply within 24 business hours — usually within half an hour during working hours.",

  direct: {
    title: "Direct Contact",
    rows: [
      {
        key: "email",
        label: "Email",
        value: site.contact.email,
        href: `mailto:${site.contact.email}`,
      },
      {
        key: "phone",
        label: "Office phone",
        value: "+86 755 2321 6405",
        href: "tel:+8675523216405",
      },
      {
        key: "mobile",
        label: "Mobile / WhatsApp",
        value: site.contact.whatsapp,
        href: `tel:${site.contact.phoneHref}`,
      },
      {
        key: "office",
        label: "Office",
        value:
          "Room 702, Building 1, Jinhuayu Mansion, No. 56 Tiezi Road, Gongle Community, Xixiang Subdistrict, Bao'an District, Shenzhen",
        address: true,
      },
      {
        key: "factory",
        label: "Factory",
        value: site.contact.address,
        address: true,
      },
      {
        key: "hours",
        label: "Working hours",
        value: "Mon–Sat, 9:00–18:00 (China Standard Time)",
      },
    ] satisfies ContactRow[],
  } satisfies { title: string; rows: ContactRow[] },

  checklists: [
    {
      title: "What Happens After You Submit?",
      items: [
        "Our sales team confirms your requirements and project scope",
        "Engineering reviews structural and production feasibility",
        "You receive a quotation and production schedule",
        "Sample approved, then mass production (sample in 48 hours · bulk in 12–15 days)",
      ],
      hint: "We reply within 24 business hours; requests sent during working hours are usually answered within half an hour.",
    },
    {
      title: "What to Prepare for a Faster Quote",
      items: [
        "Product type and where it will be used",
        "Quantity and target market",
        "Size, material and branding elements",
        "Drawings or reference images",
      ],
    },
  ] satisfies ContactChecklist[],
};
