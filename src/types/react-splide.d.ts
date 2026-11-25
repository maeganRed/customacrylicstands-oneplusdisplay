/**
 * @splidejs/react-splide 0.7.x ships types but its package.json "exports" map
 * has no "types" condition, so TypeScript (bundler resolution) cannot find
 * them. Declare just the surface ProductGallery uses; Vite still loads the
 * real package at runtime.
 */
declare module "@splidejs/react-splide" {
  import type { ComponentType, ReactNode } from "react";
  import type { Options, Splide as SplideCore } from "@splidejs/splide";

  export const Splide: ComponentType<{
    options?: Options;
    className?: string;
    "aria-label"?: string;
    children?: ReactNode;
    onMounted?: (splide: SplideCore) => void;
  }>;

  export const SplideSlide: ComponentType<{
    className?: string;
    children?: ReactNode;
  }>;
}
