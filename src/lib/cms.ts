import type {
  CaseResult,
  CaseStudy,
  Category,
  ContentSection,
  NewsPost,
  Product,
  SpecRow,
  Video,
} from "../types";
import { products as localProducts } from "../data/products";
import { categories as localCategories } from "../data/categories";
import { caseStudies as localCases } from "../data/cases";
import { news as localNews } from "../data/news";
import { fallbackVideos } from "../data/home";
import { images } from "../data/images";

/**
 * WordPress REST data layer.
 *
 * All site content is fetched at request time and mapped onto the shapes the
 * existing components already use. If WordPress is unavailable we log one
 * warning and return the bundled src/data content so development never
 * white-screens. A short in-memory TTL keeps repeated requests off WP.
 */

const WP_API_BASE =
  (import.meta.env.WP_API_BASE as string | undefined) ??
  "http://localhost:8080/wp-json";

const CACHE_TTL_MS = 45_000;
type CacheEntry = { value: unknown; expires: number };
type CmsGlobal = typeof globalThis & { __opdCmsCache?: Map<string, CacheEntry> };
const globalScope = globalThis as CmsGlobal;
/* A single shared instance: in dev the API route and page routes can end up
   with separate module graphs, which would otherwise make revalidation a no-op. */
const cache =
  globalScope.__opdCmsCache ?? (globalScope.__opdCmsCache = new Map<string, CacheEntry>());
let warned = false;

/** Drop cached REST responses. `match` filters by URL fragment (slug/path). */
export function clearCmsCache(match?: string): number {
  let removed = 0;
  for (const key of [...cache.keys()]) {
    /* `per_page` keys are list endpoints: a single slug change can affect a
       card, a breadcrumb or a filter there, so they always have to be dropped. */
    if (!match || key.includes(match) || key.includes("per_page=")) {
      cache.delete(key);
      removed += 1;
    }
  }
  return removed;
}

function warnFallback(error: unknown): void {
  if (warned) return;
  warned = true;
  const detail = error instanceof Error ? error.message : String(error);
  console.warn(
    `[cms] WordPress at ${WP_API_BASE} is unavailable (${detail}); falling back to bundled src/data content.`,
  );
}

async function fetchJson<T>(path: string): Promise<T> {
  const key = `${WP_API_BASE}${path}`;
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expires > now) return hit.value as T;

  const response = await fetch(`${WP_API_BASE}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  const value = (await response.json()) as T;
  cache.set(key, { value, expires: now + CACHE_TTL_MS });
  return value;
}

/** Returns null after warning once, so callers can use their local fallback. */
async function fetchRows(path: string): Promise<WpEntity[] | null> {
  try {
    return await fetchJson<WpEntity[]>(path);
  } catch (error) {
    warnFallback(error);
    return null;
  }
}

/* ------------------------------------------------------------------------- *
 * Minimal REST shapes and coercion helpers (no `any`).
 * ------------------------------------------------------------------------- */

interface WpRendered {
  rendered: string;
}

type WpMeta = Record<string, unknown>;

interface WpImageSize {
  source_url: string;
}

interface WpEntity {
  id: number;
  slug: string;
  title?: WpRendered;
  excerpt?: WpRendered;
  content?: WpRendered;
  date?: string;
  modified?: string;
  meta?: WpMeta;
  categories?: number[];
  product_category_slugs?: string[];
  industry_slugs?: string[];
  name?: string;
  description?: string;
  featured_media?: number;
  source_url?: string;
  media_details?: {
    source_url?: string;
    sizes?: Record<string, WpImageSize>;
  };
}

/** Attachment ID => image URL/alt, resolved from one /media request. */
type MediaMap = Map<number, { src: string; alt: string }>;

const str = (value: unknown): string =>
  typeof value === "string" ? value : "";

const strArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];

const objectArray = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.filter((v): v is Record<string, unknown> => typeof v === "object" && v !== null)
    : [];

const intArray = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((v): v is number => typeof v === "number").map(Math.round)
    : [];

/** Fetch attachment URLs once for a batch of posts. */
async function getMediaMap(ids: number[]): Promise<MediaMap> {
  const unique = [...new Set(ids.filter((id) => id > 0))];
  const map: MediaMap = new Map();
  if (unique.length === 0) return map;

  const rows = await fetchRows(`/wp/v2/media?per_page=100&include=${unique.join(",")}`);
  if (!rows) return map;

  for (const row of rows) {
    const sizes = row.media_details?.sizes;
    const src =
      sizes?.large?.source_url ??
      sizes?.medium_large?.source_url ??
      row.media_details?.source_url ??
      row.source_url ??
      "";
    map.set(row.id, { src, alt: rendered(row.title) || decodeHtml(str(row.description)) });
  }
  return map;
}

/** Prefer WP attachments, fall back to the bundled photos by position. */
function resolveImages(ids: number[], media: MediaMap, fallback: Product["images"]) {
  const resolved = ids
    .map((id) => media.get(id))
    .filter((image): image is { src: string; alt: string } => Boolean(image && image.src));
  if (resolved.length === 0) return fallback;
  return resolved.map((image, index) => ({
    src: image.src,
    alt: image.alt || fallback[index]?.alt || "",
  }));
}

const metaStr = (meta: WpMeta | undefined, key: string): string => str(meta?.[key]);

const rendered = (value: WpRendered | undefined): string =>
  decodeHtml(stripTags(str(value?.rendered)));

function stripTags(value: string): string {
  return value.replace(/<[^>]*>/g, "").trim();
}

/** Decode the numeric/named entities WordPress puts into REST rendered fields. */
export function decodeHtml(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'");
}

/* ------------------------------------------------------------------------- *
 * Local image lookups - the WP media library is empty in this environment,
 * so photos stay the ones already published on the site.
 * ------------------------------------------------------------------------- */

function localProduct(slug: string): Product | undefined {
  return localProducts.find((p) => p.slug === slug);
}

function localCategory(slug: string): Category | undefined {
  return localCategories.find((c) => c.slug === slug);
}

function localCase(slug: string): CaseStudy | undefined {
  return localCases.find((c) => c.slug === slug);
}

function localPost(slug: string): NewsPost | undefined {
  return localNews.find((n) => n.slug === slug);
}

/* ------------------------------------------------------------------------- *
 * Mappers
 * ------------------------------------------------------------------------- */

function mapProduct(row: WpEntity, categories: Category[], media: MediaMap): Product {
  const meta = row.meta;
  const categorySlug = strArray(row.product_category_slugs)[0] ?? "";
  const category = categories.find((c) => c.slug === categorySlug);

  const specs: SpecRow[] = objectArray(meta?.opd_specs).map((item) => ({
    label: str(item.label),
    value: str(item.value),
  }));

  return {
    name: rendered(row.title),
    slug: row.slug,
    title: metaStr(meta, "opd_h1") || rendered(row.title),
    meta: {
      title: metaStr(meta, "opd_meta_title") || rendered(row.title),
      description: metaStr(meta, "opd_meta_description") || rendered(row.excerpt),
    },
    categorySlug,
    categoryName:
      category?.name ?? localCategory(categorySlug)?.name ?? "",
    industrySlugs: strArray(row.industry_slugs),
    description: metaStr(meta, "opd_description") || rendered(row.excerpt),
    overview: metaStr(meta, "opd_look"),
    specs: specs.map((spec) => `${spec.label}: ${spec.value}`),
    specNote: metaStr(meta, "opd_spec_note") || undefined,
    images: resolveImages(
      intArray(row.meta?.opd_gallery).length
        ? intArray(row.meta?.opd_gallery)
        : [row.featured_media ?? 0],
      media,
      localProduct(row.slug)?.images ?? [{ src: images.styleFloorStanding, alt: "" }],
    ),
    featured: localProduct(row.slug)?.featured ?? false,
    highlights: strArray(meta?.opd_highlights).map((title) => ({ title })),
    features: objectArray(meta?.opd_features).map((item) => ({
      title: str(item.title),
      description: str(item.description),
    })),
    faqs: objectArray(meta?.opd_faqs).map((item) => ({
      question: str(item.question),
      answer: str(item.answer),
    })),
  };
}

function mapCategory(row: WpEntity, group: Category["group"]): Category {
  const slug = row.slug;
  const local = localCategory(slug);
  return {
    slug,
    name: decodeHtml(row.name ?? slug),
    shortName: local?.shortName ?? decodeHtml(row.name ?? slug),
    group,
    description: decodeHtml(row.description ?? ""),
    image: local?.image ?? images.styleFloorStanding,
    alt: local?.alt ?? "",
    /* SEO/GEO copy lives only in categories.ts; WP owns the taxonomy itself */
    seoTitle: local?.seoTitle,
    seoDescription: local?.seoDescription,
    h1: local?.h1,
    intro: local?.intro,
    specs: local?.specs,
    faqs: local?.faqs,
    relatedSlugs: local?.relatedSlugs,
    ctaLabel: local?.ctaLabel,
    emptyCard: local?.emptyCard,
  };
}

function textToSections(text: string): ContentSection[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0)
    .map((lines) => {
      const bullets = lines.filter((line) => line.startsWith("- ")).map((line) => line.slice(2));
      const paragraphs = lines.filter((line) => !line.startsWith("- ") && line !== lines[0]);
      return {
        heading: lines[0],
        paragraphs,
        bullets: bullets.length ? bullets : undefined,
      };
    });
}

function mapCase(row: WpEntity, media: MediaMap): CaseStudy {
  const meta = row.meta;
  const local = localCase(row.slug);
  const mediaIds = intArray(meta?.opd_case_gallery);
  const resolved = resolveImages(
    mediaIds.length ? mediaIds : [row.featured_media ?? 0],
    media,
    local ? [{ src: local.image, alt: local.alt }] : [{ src: images.caseRetailGermany, alt: "" }],
  );
  const sections = [
    ...textToSections(metaStr(meta, "opd_case_challenge")),
    ...textToSections(metaStr(meta, "opd_case_work")),
    ...textToSections(metaStr(meta, "opd_case_result")),
  ];
  const results: CaseResult[] = objectArray(meta?.opd_case_metrics).map((item) => ({
    label: str(item.label),
    value: str(item.value),
  }));

  return {
    slug: row.slug,
    title: rendered(row.title),
    metaTitle: metaStr(meta, "opd_meta_title") || undefined,
    description: metaStr(meta, "opd_case_description") || rendered(row.excerpt),
    country: metaStr(meta, "opd_case_country") || local?.country || "",
    company: metaStr(meta, "opd_case_client") || local?.company || "",
    industry: metaStr(meta, "opd_case_industry") || local?.industry || "",
    year: metaStr(meta, "opd_case_year") || local?.year || "",
    volume: metaStr(meta, "opd_case_volume") || local?.volume || "",
    quote: metaStr(meta, "opd_case_quote") || local?.quote || "",
    quoteBy: metaStr(meta, "opd_case_quote_by") || local?.quoteBy,
    image: resolved[0]?.src ?? local?.image ?? images.caseRetailGermany,
    alt: resolved[0]?.alt ?? local?.alt ?? "",
    featured: metaStr(meta, "opd_case_featured") === "1" || (local?.featured ?? false),
    results,
    body: sections,
  };
}

function htmlToSections(html: string): ContentSection[] {
  const sections: ContentSection[] = [];
  const pattern = /<(h2|p|li)[^>]*>([\s\S]*?)<\/\1>/g;
  let current: ContentSection | undefined;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const text = decodeHtml(stripTags(match[2]));
    if (!text) continue;
    if (match[1] === "h2") {
      current = { heading: text, paragraphs: [], bullets: [] };
      sections.push(current);
    } else if (current) {
      if (match[1] === "li") current.bullets?.push(text);
      else current.paragraphs.push(text);
    }
  }
  return sections.map((section) => ({
    heading: section.heading,
    paragraphs: section.paragraphs,
    bullets: section.bullets?.length ? section.bullets : undefined,
  }));
}

function mapPost(
  row: WpEntity,
  categoryNames: Map<number, string>,
  media: MediaMap,
): NewsPost {
  const meta = row.meta;
  const local = localPost(row.slug);
  const categoryId = row.categories?.[0] ?? 0;
  const readMinutes = metaStr(meta, "opd_news_read_minutes");
  const cover = resolveImages(
    [row.featured_media ?? 0],
    media,
    local ? [{ src: local.image, alt: local.alt }] : [{ src: images.newsMaterial, alt: "" }],
  )[0];
  return {
    slug: row.slug,
    title: rendered(row.title),
    metaTitle: metaStr(meta, "opd_meta_title") || undefined,
    excerpt: rendered(row.excerpt),
    date: (row.date ?? "").slice(0, 10) || (local?.date ?? ""),
    updated: (row.modified ?? "").slice(0, 10) || local?.updated,
    category: categoryNames.get(categoryId) ?? local?.category ?? "News",
    image: cover?.src ?? local?.image ?? images.newsMaterial,
    alt: cover?.alt ?? local?.alt ?? "",
    author: metaStr(meta, "opd_news_author") || local?.author,
    readMinutes: readMinutes ? Number(readMinutes) : local?.readMinutes,
    body: htmlToSections(str(row.content?.rendered)),
  };
}

function mapVideo(row: WpEntity): Video {
  return {
    youtubeId: metaStr(row.meta, "opd_video_id"),
    title: rendered(row.title),
    date: metaStr(row.meta, "opd_video_date") || (row.date ?? "").slice(0, 10),
  };
}

/* ------------------------------------------------------------------------- *
 * Public getters
 * ------------------------------------------------------------------------- */

function taxonomyPath(taxonomy: "product_category" | "industry"): string {
  return `/wp/v2/${taxonomy}?per_page=100&orderby=slug&order=asc`;
}

export async function getCategories(): Promise<Category[]> {
  const [styles, industries] = await Promise.all([
    fetchRows(taxonomyPath("product_category")),
    fetchRows(taxonomyPath("industry")),
  ]);
  if (!styles || !industries) return localCategories;
  return [
    ...styles.map((row) => mapCategory(row, "style")),
    ...industries.map((row) => mapCategory(row, "industry")),
  ];
}

export async function getCategory(slug: string): Promise<Category | undefined> {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug);
}

function productMediaIds(rows: WpEntity[]): number[] {
  return rows.flatMap((row) => [...intArray(row.meta?.opd_gallery), row.featured_media ?? 0]);
}

function caseMediaIds(rows: WpEntity[]): number[] {
  return rows.flatMap((row) => [...intArray(row.meta?.opd_case_gallery), row.featured_media ?? 0]);
}

export async function getProducts(): Promise<Product[]> {
  const [rows, categories] = await Promise.all([
    fetchRows("/wp/v2/product?per_page=100&orderby=slug&order=asc"),
    getCategories(),
  ]);
  if (!rows) return localProducts;
  const media = await getMediaMap(productMediaIds(rows));
  return rows.map((row) => mapProduct(row, categories, media));
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const rows = await fetchRows(`/wp/v2/product?slug=${encodeURIComponent(slug)}`);
  if (!rows) return localProduct(slug);
  if (rows.length === 0) return undefined;
  const [categories, media] = await Promise.all([
    getCategories(),
    getMediaMap(productMediaIds(rows)),
  ]);
  return mapProduct(rows[0], categories, media);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return (await getProducts()).filter((product) => product.featured);
}

export async function getCaseStudies(): Promise<CaseStudy[]> {
  const rows = await fetchRows("/wp/v2/case_study?per_page=100&orderby=slug&order=asc");
  if (!rows) return localCases;
  const media = await getMediaMap(caseMediaIds(rows));
  return rows.map((row) => mapCase(row, media));
}

export async function getFeaturedCases(): Promise<CaseStudy[]> {
  return (await getCaseStudies()).filter((item) => item.featured);
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | undefined> {
  const rows = await fetchRows(`/wp/v2/case_study?slug=${encodeURIComponent(slug)}`);
  if (!rows) return localCase(slug);
  if (rows.length === 0) return undefined;
  const media = await getMediaMap(caseMediaIds(rows));
  return mapCase(rows[0], media);
}

export async function getPosts(): Promise<NewsPost[]> {
  const [rows, categories] = await Promise.all([
    fetchRows("/wp/v2/posts?per_page=100&orderby=date&order=desc"),
    fetchRows("/wp/v2/categories?per_page=100"),
  ]);
  if (!rows) return localNews;
  const names = new Map<number, string>();
  for (const category of categories ?? []) {
    names.set(category.id, decodeHtml(category.name ?? ""));
  }
  const media = await getMediaMap(rows.map((row) => row.featured_media ?? 0));
  return rows.map((row) => mapPost(row, names, media));
}

/** Published videos, newest first. Entries without a parsed ID are skipped. */
export async function getVideos(): Promise<Video[]> {
  const rows = await fetchRows("/wp/v2/video?per_page=100&orderby=date&order=desc");
  if (!rows) return fallbackVideos;
  return rows
    .map(mapVideo)
    .filter((video) => video.youtubeId !== "")
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string): Promise<NewsPost | undefined> {
  const rows = await fetchRows(`/wp/v2/posts?slug=${encodeURIComponent(slug)}`);
  if (!rows) return localPost(slug);
  if (rows.length === 0) return undefined;
  const categories = await fetchRows("/wp/v2/categories?per_page=100");
  const names = new Map<number, string>();
  for (const category of categories ?? []) {
    names.set(category.id, decodeHtml(category.name ?? ""));
  }
  const media = await getMediaMap(rows.map((row) => row.featured_media ?? 0));
  return mapPost(rows[0], names, media);
}
