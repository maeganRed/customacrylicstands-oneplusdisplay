import { ChevronRight } from "lucide-react";

export interface Crumb {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  /** Crumb trail from the home page to the current page; the last item is never linked */
  items: Crumb[];
  className?: string;
  /**
   * `dark` for the home hero, `photo` for the /contact/ photo banner
   * (13px, slash separators, CN-site colors); `light` everywhere else.
   */
  tone?: "light" | "dark" | "photo";
}

/** Breadcrumb trail shared by the inner-page banner and the detail pages */
export default function Breadcrumbs({
  items,
  className = "",
  tone = "light",
}: BreadcrumbsProps) {
  const dark = tone === "dark";
  const photo = tone === "photo";

  const listClass = photo
    ? "flex flex-wrap items-center text-[13px] text-[#8FA5C8]"
    : `flex flex-wrap items-center gap-1 text-sm ${
        dark ? "text-gray-400" : "text-gray-500"
      }`;

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={listClass}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={`${item.label}-${index}`}
              className={`flex items-center ${photo ? "" : "gap-1"}`}
            >
              {index > 0 &&
                (photo ? (
                  <span className="mx-2 opacity-60" aria-hidden="true">
                    /
                  </span>
                ) : (
                  <ChevronRight
                    className={`h-3.5 w-3.5 ${dark ? "text-gray-500" : "text-gray-400"}`}
                    aria-hidden="true"
                  />
                ))}
              {isLast || !item.href ? (
                <span
                  className={
                    photo ? undefined : dark ? "text-gray-200" : "text-gray-700"
                  }
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className={`transition-colors ${
                    photo
                      ? "text-[#AFC3E0] underline underline-offset-2 hover:text-white"
                      : dark
                        ? "hover:text-white"
                        : "hover:text-primary-600"
                  }`}
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
