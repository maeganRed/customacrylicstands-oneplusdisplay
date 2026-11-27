import { Check } from "lucide-react";
import { quoteDialog } from "../data/inquiry";
import { jackLi } from "../data/jackLi";
import { site } from "../data/site";

interface QuotePanelProps {
  /**
   * "dialog" stacks the copy, portrait and points in one rail; "contact"
   * splits the copy and portrait into two columns inside the form card.
   */
  layout?: "dialog" | "contact";
  /** Dialog-only selling points; the contact page already lists them nearby */
  showPoints?: boolean;
  /** Id for aria-labelledby when the panel inside the dialog */
  titleId?: string;
}

/**
 * Dark quote panel shared by the inquiry dialog and the /contact/ form card.
 * The copy, the portrait and the gradient come from one place, so changing
 * the offer updates both surfaces at once.
 */
export default function QuotePanel({
  layout = "dialog",
  showPoints = false,
  titleId,
}: QuotePanelProps) {
  /** `nameGap` tightens the gap under the portrait on the contact page only */
  const portrait = (nameGap: string) => (
    <>
      <img
        src={jackLi.hero.image}
        alt={jackLi.hero.imageAlt}
        className="aspect-square w-full rounded-card object-cover shadow-lg ring-1 ring-white/20"
      />
      <p className={`${nameGap} text-center text-sm font-semibold text-white`}>
        {site.persona.name}
      </p>
      <p className="text-center text-xs text-primary-200">{site.persona.title}</p>
    </>
  );

  return (
    <aside
      className={`relative overflow-hidden bg-linear-to-br from-primary-700 via-navy-900 to-navy-950 text-white ${
        layout === "contact"
          ? "px-5 py-4 sm:px-8 sm:py-7"
          : "px-6 py-7 sm:px-8"
      }`}
    >
      <div className="texture-grid" aria-hidden="true" />

      {layout === "contact" ? (
        <div className="relative z-10 flex flex-col items-center text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
          <div className="sm:min-w-0 sm:flex-1">
            <p className="eyebrow text-primary-200">{quoteDialog.eyebrow}</p>
            <h2
              id={titleId}
              className="mt-2 text-xl leading-tight font-bold sm:mt-3 sm:text-2xl"
            >
              {quoteDialog.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-primary-100 sm:mt-3">
              {quoteDialog.subtitle}
            </p>
          </div>

          <div className="mt-2 w-[140px] shrink-0 sm:mt-0 sm:w-[9.5rem]">
            {portrait("mt-2 sm:mt-3")}
          </div>
        </div>
      ) : (
        <div className="relative z-10">
          <p className="eyebrow text-primary-200">{quoteDialog.eyebrow}</p>
          <h2
            id={titleId}
            className="mt-3 text-xl leading-tight font-bold sm:text-2xl"
          >
            {quoteDialog.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-primary-100">
            {quoteDialog.subtitle}
          </p>

          {/* Portrait: the person who signs the sample and the batch record,
              so the form has a face behind it */}
          <div className="mx-auto mt-6 w-full max-w-[15rem]">{portrait("mt-3")}</div>

          {showPoints && (
            <ul className="mt-6 hidden space-y-3 border-t border-white/15 pt-6 text-sm text-primary-100 lg:block">
              {quoteDialog.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary-300"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  );
}
