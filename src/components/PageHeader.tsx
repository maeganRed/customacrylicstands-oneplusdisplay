import Breadcrumbs, { type Crumb } from "./Breadcrumbs";

/** Content width: default 1280px; narrow 1152px for pages whose body is narrower */
type PageHeaderWidth = "default" | "narrow";

type PageHeaderProps =
  | {
      variant?: "banner";
      width?: PageHeaderWidth;
      title: string;
      subtitle?: string;
      breadcrumbs?: Crumb[];
      /** When set, the banner becomes a dark photo band with this background */
      image?: string;
    }
  | {
      /** Only the full-width breadcrumb strip; the page renders its own heading */
      variant: "breadcrumb";
      width?: PageHeaderWidth;
      breadcrumbs: Crumb[];
    };

/**
 * Shared inner-page banner.
 * `banner` (default) renders breadcrumbs + h1 + subtitle in a grey band;
 * `breadcrumb` renders the strip alone for pages that place the heading
 * inside their content grid.
 *
 * When `image` is set the banner becomes the photo hero used by /contact/,
 * measured off the CN site (58/56px padding, 13px crumbs, 41px h1, 17px lead).
 */
export default function PageHeader(props: PageHeaderProps) {
  const crumbs: Crumb[] = [
    { label: "Home", href: "/" },
    ...(props.breadcrumbs ?? []),
  ];
  /* Utilities win over the .container-page max-width, so this only narrows
     the pages that ask for it; every other page keeps the 1280px shell. */
  const shell = props.width === "narrow" ? "container-page max-w-6xl" : "container-page";

  if (props.variant === "breadcrumb") {
    /* Transparent on purpose: the catalogue pages paint the full area grey */
    return (
      <section>
        <div className={`${shell} pt-5 pb-1`}>
          <Breadcrumbs items={crumbs} />
        </div>
      </section>
    );
  }

  if (props.image) {
    return (
      <section className="relative overflow-hidden bg-navy-900">
        <img
          src={props.image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
        />
        <div
          className="absolute inset-0 bg-linear-to-b from-[rgb(40_13_54/0.44)] via-[rgb(6_10_61/0.72)] to-[rgb(0_12_28/0.74)]"
          aria-hidden="true"
        />
        {/* Same 1200px shell as the contact content below, so the h1 lines up */}
        <div className="container-page relative max-w-[1200px] px-6 pt-[58px] pb-[56px]">
          {props.breadcrumbs && props.breadcrumbs.length > 0 && (
            <Breadcrumbs className="mb-4" items={crumbs} tone="photo" />
          )}

          <h1 className="mb-3.5 text-[29px] leading-tight font-bold text-white md:text-[41px]">
            {props.title}
          </h1>
          {props.subtitle && (
            <p className="max-w-[720px] text-[17px] leading-[1.8] text-[#C3D0E5]">
              {props.subtitle}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="border-b border-gray-100 bg-gray-50">
      <div className={`${shell} py-12 md:py-16`}>
        {props.breadcrumbs && props.breadcrumbs.length > 0 && (
          <Breadcrumbs className="mb-4" items={crumbs} />
        )}

        <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">
          {props.title}
        </h1>
        {/* Industrial accent: brand-blue tick echoing the home page rhythm */}
        <span className="mt-4 block h-1 w-12 bg-primary-600" aria-hidden="true" />
        {props.subtitle && (
          <p className="mt-4 max-w-3xl text-lg text-gray-600">{props.subtitle}</p>
        )}
      </div>
    </section>
  );
}
