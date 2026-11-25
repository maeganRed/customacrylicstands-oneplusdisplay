/**
 * Content of the /privacy-policy/ page. Prose stays here in `src/data/` like
 * every other page's copy; the page template only arranges the sections.
 * Contact literals are deliberately omitted — the page renders them from
 * `site.contact` so the email, phone and factory address cannot drift.
 */

export interface PrivacySection {
  title: string;
  /** Paragraphs rendered above the bullet list */
  paragraphs: string[];
  /** Optional bullet list rendered below the paragraphs */
  bullets?: string[];
  /** Renders the shared contact details from `site.contact` */
  showContact?: boolean;
}

export const privacyPolicy = {
  lastUpdated: "25 November 2026",
  intro:
    "One Plus Display Co., Ltd. (\"One Plus Display\", \"we\", \"us\") manufactures custom acrylic and PVC foam board display stands for business customers. This policy explains what information we collect when you contact us through this website, by email or by phone, why we use it, and what choices you have. It covers this website and our business correspondence; it does not cover the websites or practices of our customers and partners.",
  sections: [
    {
      title: "Information we collect",
      paragraphs: [
        "We collect only the details you choose to send us. Most arrive through the inquiry and quote forms on this website; the rest comes from emails, phone calls and WhatsApp messages.",
      ],
      bullets: [
        "Contact details: your name, company or brand name, email address, phone number and WhatsApp number.",
        "Location: the country, city or destination port you give us, so we can quote freight and lead time.",
        "Project details: your requirements, dimensions, quantities, materials, printing, packaging, target retail channel and timeline.",
        "Files you upload or send: drawings, reference images, artwork and other files supplied for quoting or production.",
        "Technical information: limited data collected automatically by site analytics, such as pages viewed, browser type and approximate region (see below).",
      ],
    },
    {
      title: "How we use your information",
      paragraphs: [
        "We use your details to answer you and to deliver the order you ask for. In particular, we use them to:",
      ],
      bullets: [
        "reply to your inquiry and send a quotation, free 3D render and lead time;",
        "plan production, build samples and fulfil your order, including packing, shipping and customs documents;",
        "handle after-sales requests, warranty questions and future re-orders;",
        "keep internal records of inquiries and transactions for accounting and quality control;",
        "meet legal, tax and regulatory obligations, and respond to lawful requests from authorities.",
      ],
    },
    {
      title: "Cookies and site analytics",
      paragraphs: [
        "We use cookies only where they are needed for this website to work and, where required, a small amount of site analytics to understand which pages are visited and how the site performs. We do not use advertising cookies or cross-site tracking.",
        "You can disable cookies in your browser settings without losing access to our forms or contact details. Analytics are reported in aggregate and are not used to build individual profiles.",
      ],
    },
    {
      title: "Who we share your information with",
      paragraphs: [
        "We do not sell your information. We share it only with parties that need it to deliver your order, or where the law requires it:",
      ],
      bullets: [
        "freight forwarders, couriers, customs brokers and insurers handling your shipment;",
        "payment and banking providers needed to receive deposits or balances;",
        "our production, engineering and quality-inspection teams, and subcontractors bound by confidentiality;",
        "professional advisers and public authorities where legally required or necessary to protect our rights.",
      ],
    },
    {
      title: "International transfers",
      paragraphs: [
        "We are based in Dongguan, China, and serve customers worldwide. Your information may therefore be transferred to and processed in China and in the countries of the recipients listed above, which may have different data protection laws. Where we transfer information internationally we limit it to what your order requires and use appropriate safeguards, such as contractual confidentiality commitments, where available.",
      ],
    },
    {
      title: "How long we keep your information",
      paragraphs: [
        "We keep inquiry and quotation details for as long as needed to answer you and, if an order follows, for the period required by commercial, accounting and tax law — generally several years. Uploaded files and artwork are retained for production and future re-orders until you ask us to remove them. Analytics data is kept only in aggregated or short-lived form. Once information is no longer needed, we delete or anonymise it.",
      ],
    },
    {
      title: "How we protect your information",
      paragraphs: [
        "We use access controls, restricted staff access, secure transfer channels and regular backups to protect your details. Only the sales, engineering and finance staff who need your information can see it. No system is completely secure, so please tell us promptly if you believe your correspondence or account has been compromised.",
      ],
    },
    {
      title: "Your rights",
      paragraphs: [
        "Subject to applicable law, you can ask us to confirm whether we hold your information, provide a copy, correct inaccuracies, delete it where we no longer need it, or stop using it to contact you. You may also withdraw consent at any time where we rely on it.",
        "To make a request, use the contact details in the section below with the subject line \"Privacy request\". We will respond within a reasonable period and may need to verify your identity first. You will not be charged for a request, and we will not treat you differently for making one.",
      ],
    },
    {
      title: "Children's privacy",
      paragraphs: [
        "This website and our services are business-to-business and are not directed at children. We do not knowingly collect personal information from anyone under 16. If you believe a child has sent us information, please contact us and we will delete it.",
      ],
    },
    {
      title: "Changes to this policy",
      paragraphs: [
        "We may update this policy to reflect changes in our practices or legal requirements. The current version is always posted here with the \"Last updated\" date above. Material changes will be highlighted on this page and, where you have an open inquiry or order, we will also notify you directly.",
      ],
    },
    {
      title: "Contact us",
      paragraphs: [
        "If you have a question about this policy, or a request concerning your information, the export team can be reached at:",
      ],
      showContact: true,
    },
  ],
} satisfies {
  lastUpdated: string;
  intro: string;
  sections: PrivacySection[];
};
