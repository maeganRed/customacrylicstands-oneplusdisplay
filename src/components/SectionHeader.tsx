import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  /** "center" for full-width sections, "left" when a "view all" link sits on the right */
  align?: "center" | "left";
  /** `dialog: true` opens the site-wide quote dialog (InquiryDialog) on click */
  action?: { label: string; href: string; dialog?: boolean };
  /**
   * `h2` for a page section (default). `h3` for a pillar inside a section that
   * already carries an h2 — the home page "Why One Plus Display" block.
   * `h1` for a listing page whose section heading is the page heading (/news/).
   */
  headingLevel?: "h1" | "h2" | "h3";
  /** `dark` for dark section grounds: white title, gold highlight, light subtitle/link. Defaults to `light`. */
  tone?: "light" | "dark";
}

/**
 * Shared section heading. Keeps h2 typography, subtitle and the
 * "View all →" link identical across every home page section.
 */

/**
 * Splits a title on `**...**` markers and renders the marked phrase in brand
 * blue. Titles without markers render as plain text, so existing copy is
 * unaffected. Keep the highlight to one key phrase per heading; never use the
 * markers in body copy, alt text or FAQ strings, where they would show
 * literally.
 */
export function renderTitle(title: string, tone: "light" | "dark"): ReactNode {
  const parts = title.split(/\*\*(.+?)\*\*/g);
  if (parts.length === 1) return title;
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <span
        key={`highlight-${index}`}
        className={tone === "dark" ? "text-gold-300" : "text-primary-600"}
      >
        {part}
      </span>
    ) : (
      part
    )
  );
}

/** Industrial accent: the gold tick under every section title.
 *  It is a block, so it needs `mx-auto` to follow a centred heading. */
const accentBar = (align: "center" | "left") => (
  <span
    className={`mt-4 block h-1 w-10 bg-gold-300 ${
      align === "center" ? "mx-auto" : ""
    }`}
    aria-hidden="true"
  />
);

/** "View all →" link: sliding underline on the label, arrow nudges right.
 *  `dialog: true` hands the click to the global quote dialog instead of
 *  navigating; the href stays for crawlers and no-JS visitors. */
function actionLink(
  action: { label: string; href: string; dialog?: boolean },
  tone: "light" | "dark"
) {
  const dark = tone === "dark";
  return (
    <a
      href={action.href}
      data-inquiry-open={action.dialog ? "" : undefined}
      className={`group/action inline-flex items-center gap-1 font-medium ${
        dark ? "text-white hover:text-gold-300" : "text-primary-600"
      }`}
    >
      <span
        className={`nav-link${
          dark ? " text-white group-hover/action:text-gold-300" : ""
        }`}
      >
        {action.label}
      </span>
      <ArrowRight
        className="h-4 w-4 transition-transform duration-200 group-hover/action:translate-x-1 motion-reduce:transition-none motion-reduce:transform-none"
        aria-hidden="true"
      />
    </a>
  );
}

export default function SectionHeader({
  title,
  subtitle,
  eyebrow,
  align = "center",
  action,
  headingLevel = "h2",
  tone = "light",
}: SectionHeaderProps) {
  const Heading = headingLevel;
  const dark = tone === "dark";
  /** Pillar headings step down a size, so three h3s do not shout like h2s */
  const titleClass =
    headingLevel === "h3"
      ? `mb-4 text-2xl font-bold ${dark ? "text-white" : "text-gray-900"}`
      : `section-title mb-4${dark ? " text-white" : ""}`;
  /** Utilities win over the component-layer .section-subtitle text colour */
  const subtitleClass = `section-subtitle${dark ? " text-white/70" : ""}`;

  if (align === "center") {
    return (
      <div className="mb-12 text-center">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <Heading className={titleClass}>{renderTitle(title, tone)}</Heading>
        {accentBar("center")}
        {subtitle && (
          <p className={`${subtitleClass} mx-auto mt-4 max-w-2xl`}>{subtitle}</p>
        )}
        {action && <div className="mt-6">{actionLink(action, tone)}</div>}
      </div>
    );
  }

  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
      <div>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <Heading className={titleClass}>{renderTitle(title, tone)}</Heading>
        {accentBar("left")}
        {subtitle && <p className={`${subtitleClass} mt-4`}>{subtitle}</p>}
      </div>
      {action && actionLink(action, tone)}
    </div>
  );
}
