import { useId } from "react";
import { Plus } from "lucide-react";
import type { FaqItem } from "../types";
import SectionHeader from "./SectionHeader";

interface FaqAccordionProps {
  items: FaqItem[];
  /** Only rendered by the section variants; `list` is used inside grouped pages */
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  /** Closing entry under the list, e.g. "Have a different question?" */
  action?: { label: string; href: string };
  /** `compact` is the product-detail layout: plain left-aligned h2, no eyebrow, gold bar or subtitle.
   *  `list` renders just the cards so a page can group them under its own headings. */
  variant?: "default" | "compact" | "list";
}

/**
 * Question and answer list built on native `<details>`: the answers ship in
 * the static HTML and the open/close needs no JavaScript, which keeps every
 * line of copy readable to crawlers and answer engines. Zero client JS —
 * render it without a `client:*` directive.
 */
export default function FaqAccordion({
  items,
  title = "",
  subtitle,
  eyebrow,
  action,
  variant = "default",
}: FaqAccordionProps) {
  const compact = variant === "compact";
  const uid = useId();

  const list = (
    <div
      className={
        compact
          ? "mx-auto mt-8 grid max-w-[840px] gap-3.5 md:mt-10"
          : "mx-auto max-w-3xl space-y-3"
      }
    >
      {items.map((item, index) => {
        const answerId = `${uid}-faq-answer-${index}`;
        return (
          <details
            key={item.question}
            className={
              compact
                ? "faq-item group overflow-hidden rounded-xs border border-gray-200 bg-white"
                : "faq-item card group"
            }
          >
            <summary
              aria-controls={answerId}
              className={`flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden ${
                compact ? "px-5 py-[18px] text-[17px] md:text-[19px]" : "px-5 py-4"
              }`}
            >
              {item.question}
              {compact ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gray-300 text-primary-600 transition-transform duration-200 group-open:rotate-45">
                  <Plus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                </span>
              ) : (
                <Plus
                  className="h-5 w-5 shrink-0 text-primary-600 transition-transform duration-200 ease-[ease] group-open:rotate-45"
                  aria-hidden="true"
                />
              )}
            </summary>
            <div className="faq-answer" id={answerId}>
              <div className="faq-answer-inner">
                <p
                  className={
                    compact
                      ? "px-5 pb-5 text-base leading-relaxed text-gray-600 md:text-[17px]"
                      : "px-5 pb-5 text-base leading-[1.7] text-gray-600"
                  }
                >
                  {item.answer}
                  {item.link && (
                    <>
                      {" "}
                      <a
                        href={item.link.href}
                        className="font-medium text-primary-600 underline hover:text-primary-700"
                      >
                        {item.link.label}
                      </a>
                    </>
                  )}
                </p>
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );

  if (variant === "list") return list;

  return (
    <section
      className={compact ? "scroll-mt-36 bg-gray-100 py-12 md:py-24" : "section scroll-mt-36"}
      id="faq"
    >
      <div className={compact ? "container-detail" : "container-page"}>
        {compact ? (
          <h2 className="section-title text-center uppercase">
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

        {list}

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
