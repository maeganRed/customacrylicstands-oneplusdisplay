import { useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Splide, SplideSlide } from "@splidejs/react-splide";
import type { Options, Splide as SplideCore } from "@splidejs/splide";
import "@splidejs/react-splide/css";
import type { HeroSlide } from "../types";
import { site } from "../data/site";

interface HeroProps {
  /** Carousel slides: one per photo theme, in rotation order */
  slides?: HeroSlide[];
  /** Risk-reversal line under the single CTA */
  ctaNote?: string;
}

/** Fade cross-slides, with a single autoplay timer owned by Splide. Fade does
 *  not support dragging, so phones get a short touch handler below instead. */
const options: Options = {
  type: "fade",
  autoplay: true,
  interval: 6000,
  speed: 700,
  pauseOnHover: true,
  pauseOnFocus: true,
  drag: false,
  arrows: false,
  pagination: true,
  /* The old carousel wrapped from the last slide back to the first */
  rewind: true,
};

/** Minimum horizontal finger travel that counts as a slide change */
const SWIPE_PX = 50;

/**
 * Home page hero carousel: three full-screen photo themes with one centred
 * column of copy each. Splide owns the fade, the autoplay and the progress
 * rate; this component only mirrors the index into the custom dots. The copy
 * ships in the static HTML and every CTA keeps its own focus while a slide is
 * active (Splide pauses on focus).
 */
export default function Hero({
  slides = site.hero.slides,
  ctaNote = site.hero.ctaNote,
}: HeroProps) {
  const splide = useRef<SplideCore | null>(null);
  const dots = useRef<HTMLDivElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [active, setActive] = useState(0);
  const total = slides.length;

  /* Splide's fade type cannot drag. A finger swipe still changes slides:
     vertical gestures are left to the browser (touch-pan-y), and a swipe
     swallows the click that would otherwise follow on the CTA underneath. */
  const onTouchStart = (event: ReactTouchEvent) => {
    const point = event.touches[0];
    if (point) touchStart.current = { x: point.clientX, y: point.clientY };
  };
  const onTouchEnd = (event: ReactTouchEvent) => {
    const start = touchStart.current;
    const point = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !point) return;
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    swiped.current = true;
    window.setTimeout(() => { swiped.current = false; }, 400);
    splide.current?.go(dx < 0 ? ">" : "<");
  };
  const onClickCapture = (event: ReactMouseEvent) => {
    if (!swiped.current) return;
    event.preventDefault();
    event.stopPropagation();
    swiped.current = false;
  };

  return (
    <section
      className="relative flex min-h-[calc(100svh-64px)] touch-pan-y flex-col overflow-hidden bg-navy-950 pb-16 md:min-h-[calc(100svh-100px)]"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onClickCapture={onClickCapture}
      aria-roledescription="carousel"
      aria-label="One Plus Display"
    >
      {/* Blueprint grid: the phone banner is scaled to the screen width, so it
          never reaches the bottom of the section. The grid carries the rest of
          the first screen and is redundant once the photo goes full-bleed. */}
      <div aria-hidden="true" className="texture-grid md:hidden" />

      {/* On phones the slide stacks — photo banner first, copy under it. From
          md up the root fills the section, the photo goes full-bleed behind the
          copy and lightens only the current slide through Splide's fade. */}
      <Splide
        options={options}
        aria-label="One Plus Display"
        className="hero-splide relative w-full"
        onMounted={(instance: SplideCore) => {
          splide.current = instance;
          instance.on("move", (index: number) => {
            setActive(index);
            dots.current?.style.setProperty("--hero-progress", "0");
          });
          /* Splide 4 emits `autoplay:playing` with a 0→1 rate on every frame.
             Writing one CSS variable avoids re-rendering the hero 60×/s. */
          instance.on("autoplay:playing", (rate: number) => {
            dots.current?.style.setProperty("--hero-progress", String(rate));
          });
        }}
      >
        {slides.map((slide, index) => (
          <SplideSlide
            key={slide.image}
            className="hero-slide flex flex-col md:justify-center md:py-12"
          >
            {/* Photo: on phones it is scaled to the screen width (1500:733)
                and sits directly under the header. From md up the same image
                becomes the full-bleed Ken Burns background. */}
            <div className="relative aspect-1500/733 w-full shrink-0 md:absolute md:inset-0 md:aspect-auto">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="hero-photo absolute inset-0 h-full w-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                decoding="async"
                width={1500}
                height={733}
              />
              {/* Desktop only: the original left-to-right wash that keeps copy
                  legible. On phones the photo stacks above the copy, so it
                  needs no scrim. */}
              <div className="absolute inset-0 hidden bg-gradient-to-r from-navy-950/45 via-navy-950/55 to-navy-950/80 md:block" />
            </div>

            {/* Content is transparent to the pointer so empty gaps do not
                swallow clicks; the copy block opts back in. */}
            <div className="container-page pointer-events-none relative z-20 pt-10 md:pt-0">
              <div className="hero-copy pointer-events-auto mx-auto max-w-[640px] text-center">
                <span className="mb-5 inline-flex items-center gap-2 rounded-xs border border-white/35 bg-navy-950/55 px-4 py-2 text-sm font-medium text-white backdrop-blur sm:mb-6">
                  <span className="h-2 w-2 bg-gold-300" aria-hidden="true" />
                  {slide.badge}
                </span>

                <h1 className="text-3xl leading-[1.05] font-bold uppercase tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                  {slide.titleLine1}
                  <span className="mt-2 block text-[18px] font-medium leading-[1.4] tracking-normal text-gold-300 normal-case md:mt-3 md:text-[26px]">
                    {slide.titleLine2}
                  </span>
                </h1>

                {slide.qualifiers && slide.qualifiers.length > 0 && (
                  <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm font-semibold text-white">
                    {slide.qualifiers.map((qualifier, qualifierIndex) => (
                      <span key={qualifier} className="inline-flex items-center gap-2">
                        {qualifierIndex > 0 && (
                          <span
                            className="h-1.5 w-1.5 bg-gold-300"
                            aria-hidden="true"
                          />
                        )}
                        {qualifier}
                      </span>
                    ))}
                  </p>
                )}

                {slide.highlights && slide.highlights.length > 0 && (
                  <ul className="mt-5 hidden flex-wrap justify-center gap-2 sm:flex">
                    {slide.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="rounded-xs border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium text-white backdrop-blur"
                      >
                        {highlight}
                      </li>
                    ))}
                  </ul>
                )}

                <p className="mt-5 text-lg leading-relaxed text-gray-200">
                  {slide.description}
                </p>

                <div className="mt-6 flex flex-col items-center gap-3 sm:mt-8">
                  <a
                    href={slide.primaryCta.href}
                    data-inquiry-open
                    className="btn-cta group w-full sm:w-auto"
                  >
                    {slide.primaryCta.label}
                    <ArrowRight
                      className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                  {ctaNote && (
                    <p className="text-sm text-primary-100">{ctaNote}</p>
                  )}
                </div>
              </div>
            </div>
          </SplideSlide>
        ))}
      </Splide>

      {/* Desktop-only arrows: Splide's own arrows are off so these keep their
          existing position and styling while driving the same instance. */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => splide.current?.go("<")}
            aria-label="Previous slide"
            className="absolute top-1/2 left-3 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xs border border-white/30 bg-navy-950/50 text-white backdrop-blur transition-colors hover:bg-navy-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:flex lg:left-6"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => splide.current?.go(">")}
            aria-label="Next slide"
            className="absolute top-1/2 right-3 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xs border border-white/30 bg-navy-950/50 text-white backdrop-blur transition-colors hover:bg-navy-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:flex lg:right-6"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Dots keep the original styling: the active one stretches and its gold
          fill follows Splide's autoplay rate instead of a second timer. */}
      {total > 1 && (
        <div
          ref={dots}
          className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2"
        >
          {slides.map((item, dotIndex) => (
            <button
              key={item.image}
              type="button"
              onClick={() => splide.current?.go(dotIndex)}
              aria-label={`Show ${item.titleLine1} ${item.titleLine2}`}
              aria-current={dotIndex === active}
              className={`relative block h-2 overflow-hidden rounded-full transition-all duration-300 ${
                dotIndex === active
                  ? "w-6 bg-white/30"
                  : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            >
              {dotIndex === active && (
                <span className="hero-dot-fill absolute inset-0 block rounded-full bg-gold-300" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
