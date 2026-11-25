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
      className={compact ? "scroll-mt-36 bg-gray-100 py-12 md:py-24" : "section scroll-mt-36"}
      id="faq"
    >
      <div className={compact ? "container-detail" : "container-page"}>
        {compact ? (
          <h2 className="text-center text-xl font-semibold uppercase tracking-[0.14em] text-gray-500 md:text-[22px]">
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
          className={
            compact
              ? "mt-8 space-y-3 md:mt-10 md:space-y-4"
              : "mx-auto max-w-3xl space-y-3"
          }
        >
          {items.map((item, index) => (
            <details
              key={item.question}
              data-reveal
              className={compact ? "group rounded-xs bg-white p-6 shadow-sm md:p-8" : "card group"}
            >
              <summary
                aria-controls={`faq-answer-${index}`}
                className={`flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden ${
                  compact ? "text-[17px] md:text-[19px]" : "px-5 py-4"
                }`}
              >
                {item.question}
                <Plus
                  className="h-5 w-5 shrink-0 text-primary-600 transition-transform duration-200 ease-[ease] group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <div className="faq-answer" id={`faq-answer-${index}`}>
                <div className="faq-answer-inner">
                  <p
                    className={
                      compact
                        ? "pt-3 text-base md:text-[17px] leading-relaxed text-gray-600"
                        : "px-5 pb-5 text-base leading-[1.7] text-gray-600"
                    }
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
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
