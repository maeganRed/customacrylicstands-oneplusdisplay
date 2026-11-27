import type { APIRoute } from "astro";
import { site } from "../data/site";

/**
 * Image sitemap: @astrojs/sitemap only lists pages, so the home-page hero
 * photos get their own standalone sitemap. Built from the same slide data as
 * the hero, so an image or alt text change never leaves a stale URL here.
 * `public/robots.txt` points crawlers at this file.
 */
export const prerender = true;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const absolute = (path: string) => new URL(path, site.url).href;

export const GET: APIRoute = () => {
  /* The three hero photos are the site's largest images, so they are the ones
     worth submitting for image search. */
  const heroImages = site.hero.slides
    .map(
      (slide) => `    <image:image>
      <image:loc>${escapeXml(absolute(slide.image))}</image:loc>
      <image:title>${escapeXml(slide.imageAlt)}</image:title>
    </image:image>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${escapeXml(absolute("/"))}</loc>
${heroImages}
  </url>
</urlset>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
