import { useEffect, useMemo, useRef, useState } from "react";
import { Splide, SplideSlide } from "@splidejs/react-splide";
import type { Options, Splide as SplideCore } from "@splidejs/splide";
import { ZoomIn } from "lucide-react";
import "@splidejs/react-splide/css";
import "glightbox/dist/css/glightbox.css";
import type { GalleryImage } from "../types";

interface ProductGalleryProps {
  images: GalleryImage[];
  /** Product name, used as the accessible label of the thumbnail group */
  label: string;
  /** Short display title for the lightbox caption; defaults to the label */
  lightboxTitle?: string;
}

/** A photo whose caption has been resolved against the product title */
interface Shot {
  src: string;
  alt: string;
}

const mainOptions: Options = {
  type: "slide",
  perPage: 1,
  arrows: true,
  pagination: true,
  drag: true,
  keyboard: "focused",
  gap: 0,
  speed: 400,
  easing: "cubic-bezier(.25,.1,.25,1)",
};

const thumbOptions: Options = {
  isNavigation: true,
  perPage: 4,
  gap: "10px",
  pagination: false,
  arrows: false,
  cover: true,
  focus: "center",
  drag: true,
  breakpoints: {
    768: { perPage: 5 },
    /* Fixed-width thumbs let the next photo peek in on phones. */
    767: { fixedWidth: "84px", gap: "8px", focus: "center" },
  },
};

/**
 * Product photo carousel: a Splide main slider synced to a thumbnail
 * navigator, with GLightbox as the full-screen viewer. Hovering a thumbnail
 * (mouse/pen) swaps the main photo; click, tap and drag still work so touch
 * users keep full control. Clicking any photo opens the whole gallery.
 * The only client-side behaviour in the product hero, hydrated with client:visible.
 */
export default function ProductGallery({ images, label, lightboxTitle = label }: ProductGalleryProps) {
  const shots = useMemo<Shot[]>(
    () => images.map((image) => ({ ...image, alt: image.alt ?? label })),
    [images, label],
  );
  const total = shots.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const mainSplide = useRef<SplideCore | null>(null);
  const lightbox = useRef<{ openAt(index: number): void; destroy(): void } | null>(
    null,
  );

  useEffect(() => {
    if (total === 0) return;

    /* GLightbox reads `window` at import time, so it must never enter the
       SSR bundle — load it only once this island is on the client. */
    let viewer: { openAt(index: number): void; destroy(): void } | null = null;
    let cancelled = false;
    void import("glightbox").then(({ default: GLightbox }) => {
      if (cancelled) return;
      const instance = GLightbox({
        selector: "",
        loop: true,
        touchNavigation: true,
        keyboardNavigation: true,
        openEffect: "zoom",
        closeEffect: "zoom",
        slideEffect: "slide",
      });
      instance.setElements(
        shots.map((shot, index) => ({
          href: shot.src,
          type: "image",
          title: lightboxTitle,
          description: `${index + 1} / ${total}`,
          alt: shot.alt,
        })),
      );
      viewer = instance;
      lightbox.current = instance;
    });

    return () => {
      cancelled = true;
      viewer?.destroy();
      lightbox.current = null;
    };
  }, [shots, lightboxTitle, total]);

  /** Open the shared gallery on the photo the visitor is looking at. */
  const openViewer = (index: number) => lightbox.current?.openAt(index);

  if (total === 0) return null;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {/* No flex-1: the frame hugs the photo so the thumbnails sit right
          under it instead of being pushed to the bottom of the column */}
      {/* Splide's arrow/dot overrides live in global.css: its theme is
          unlayered, so layered Tailwind utilities cannot override it. */}
      <div className="product-gallery-controls relative min-w-0">
        <Splide
          options={mainOptions}
          aria-label={`${label} product photos`}
          className="overflow-hidden rounded-xs border border-gray-200 bg-gray-50"
          onMounted={(splide: SplideCore) => {
            mainSplide.current = splide;
            splide.on("move", (index: number) => setActiveIndex(index));
          }}
        >
          {shots.map((shot, index) => (
            <SplideSlide key={shot.src}>
              <button
                type="button"
                onClick={() => openViewer(index)}
                aria-label={`Open image viewer: ${shot.alt}`}
                className="group relative block w-full cursor-pointer"
              >
                <span className="block aspect-square w-full overflow-hidden">
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    width={1200}
                    height={1200}
                    loading="eager"
                    fetchPriority={index === 0 ? "high" : "auto"}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xs bg-white/80 text-gray-700 opacity-0 transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </SplideSlide>
          ))}
        </Splide>
        {total > 1 && (
          <p className="pointer-events-none absolute bottom-3 right-3 rounded-xs bg-navy-950/70 px-2 py-1 text-xs font-medium text-white">
            {activeIndex + 1} / {total}
          </p>
        )}
      </div>

      {total > 1 && (
        <Splide
          options={thumbOptions}
          aria-label={`${label} gallery thumbnails`}
          className="product-gallery-thumbs min-w-0"
          onMounted={(splide: SplideCore) => {
            mainSplide.current?.sync(splide);
          }}
        >
          {shots.map((shot, index) => (
            <SplideSlide key={shot.src}>
              <button
                type="button"
                onMouseEnter={() => mainSplide.current?.go(index)}
                onClick={() => openViewer(index)}
                aria-label={`Show image ${index + 1}: ${shot.alt}`}
                aria-pressed={index === activeIndex}
                className={`block h-full w-full cursor-pointer overflow-hidden rounded-xs border-2 transition-colors ${
                  index === activeIndex ? "border-primary-600" : "border-gray-200"
                }`}
              >
                <img
                  src={shot.src}
                  alt=""
                  width={300}
                  height={300}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            </SplideSlide>
          ))}
        </Splide>
      )}
    </div>
  );
}
