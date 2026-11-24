import { Plus } from "lucide-react";
import type { FaqItem } from "../types";
import SectionHeader from "./SectionHeader";

interface FaqAccordionProps {
  items: FaqItem[];
  title: string;
  subtitle?: string;
  eyebrow?: string;
  /** Closing entry under the list, e.g. "Have a different question?" */
  action?: { label: string; href: string };
  /** `compact` is the product-detail layout: plain left-aligned h2, no eyebrow, gold bar or subtitle */
  variant?: "default" | "compact";
}

/**
 * Question and answer list built on native `<details>`: the answers ship in
 * the static HTML and the open/close needs no JavaScript, which keeps every
 * line of copy readable to crawlers and answer engines. Zero client JS —
 * render it without a `client:*` directive.
 */
export default function FaqAccordion({
  items,
  title,
  subtitle,
  eyebrow,
  action,
  variant = "default",
}: FaqAccordionProps) {
  const compact = variant === "compact";

  return (
    <section
      className={compact ? "scroll-mt-36 py-12 md:py-16" : "section scroll-mt-36"}
      id="faq"
    >
      <div className="container-page">
        {compact ? (
          <h2 className="mb-5 text-2xl font-bold tracking-tight text-gray-900 md:text-[28px]">
            {title}
          </h2>
        ) : (
          <SectionHeader
            title={title}
            subtitle={subtitle}
            eyebrow={eyebrow}
            align="center"
          />
        )}

        <div
          className={compact ? "max-w-3xl space-y-2" : "mx-auto max-w-3xl space-y-3"}
        >
          {items.map((item) => (
            <details key={item.question} className="card group">
              <summary
                className={`flex cursor-pointer list-none items-center justify-between gap-4 px-5 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden ${
                  compact ? "py-3 text-[15px]" : "py-4"
                }`}
              >
                {item.question}
                <Plus
                  className="h-5 w-5 shrink-0 text-primary-600 transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p
                className={
                  compact
                    ? "px-5 pb-4 text-sm md:text-[15px] leading-relaxed text-gray-600"
                    : "px-5 pb-5 text-base leading-[1.7] text-gray-600"
                }
              >
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        {action && (
          <div className="mt-10 flex justify-center">
            <a href={action.href} className="btn-outline">
              {action.label}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
