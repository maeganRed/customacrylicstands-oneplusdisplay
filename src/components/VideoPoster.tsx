import { useEffect, useRef } from "react";
import { Play } from "lucide-react";
import "glightbox/dist/css/glightbox.css";

interface VideoPosterProps {
  /** Cover image shown before the video is opened */
  poster: string;
  /** Accessible name of the play button, e.g. "Play the factory tour video" */
  label: string;
  /** YouTube id, e.g. "WsguGfLwVA8" */
  videoId: string;
  /** Video title: the poster alt text and the lightbox caption */
  title: string;
}

interface Viewer {
  open(): void;
  destroy(): void;
}

/**
 * Poster-first video embed. Nothing from YouTube is requested until the
 * play button is pressed: the GLightbox iframe is built on click and loads
 * the embed with autoplay then.
 */
export default function VideoPoster({
  poster,
  label,
  videoId,
  title,
}: VideoPosterProps) {
  const viewer = useRef<Viewer | null>(null);

  useEffect(
    () => () => {
      viewer.current?.destroy();
      viewer.current = null;
    },
    [],
  );

  const openVideo = () => {
    if (viewer.current) {
      viewer.current.open();
      return;
    }

    /* GLightbox reads `window` at import time, so it stays out of the SSR
       bundle and is fetched only on this click. */
    void import("glightbox").then(({ default: GLightbox }) => {
      const lightbox = GLightbox({ selector: "" });
      lightbox.setElements([
        {
          href: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&autoplay=1`,
          /* Plain iframe slide — no Plyr, so no extra CDN assets load */
          type: "external",
          title,
        },
      ]);
      viewer.current = lightbox;
      lightbox.open();
    });
  };

  return (
    <div className="relative aspect-video overflow-hidden rounded-xs bg-white/5">
      <img
        src={poster}
        alt={title}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={openVideo}
        aria-label={label}
        className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/60 backdrop-blur-sm transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 md:h-[72px] md:w-[72px]"
      >
        <Play
          className="ml-0.5 h-6 w-6 md:h-8 md:w-8"
          fill="currentColor"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
