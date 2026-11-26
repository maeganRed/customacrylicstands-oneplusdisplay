/**
 * Refresh apps/cms/seed/data/*.json from src/data/*.ts.
 * Run with: node apps/cms/seed/generate-data.mjs
 *
 * The generated JSON is committed so the PHP seeds can be re-run on a server
 * without TypeScript or Node. Only run this after changing the site copy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const outDir = path.join(here, 'data');

function extract(file, constName, stopMarker) {
  let src = fs.readFileSync(path.join(root, 'src/data', file), 'utf8');
  const end = src.indexOf(stopMarker);
  if (end > 0) src = src.slice(0, end);
  src = src.replace(/^import .*;\s*$/gm, '');
  src = src.replace(new RegExp('export const ' + constName + '[^=]*='), 'return ');
  src = src.replace(/images\.[A-Za-z0-9_]+/g, "''");
  return new Function(src)();
}

/** Read the image path map without touching its `images.<key>` references. */
function loadImages() {
  let src = fs.readFileSync(path.join(root, 'src/data/images.ts'), 'utf8');
  const end = src.indexOf('} as const;');
  let body = src.slice(0, end) + '}';
  body = body.replace(/^export const images\s*=/m, 'return');
  return new Function(body)();
}

function extractWithImages(file, constName, stopMarker, images) {
  let src = fs.readFileSync(path.join(root, 'src/data', file), 'utf8');
  const end = src.indexOf(stopMarker);
  if (end > 0) src = src.slice(0, end);
  src = src.replace(/^import .*;\s*$/gm, '');
  src = src.replace(new RegExp('export const ' + constName + '[^=]*='), 'return ');
  return new Function('images', src)(images);
}

const normalise = (p) => decodeURIComponent(p).replace(/^\/images\//, '');

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, 'cases.json'),
  JSON.stringify(extract('cases.ts', 'caseStudies', '/** Programmes shown in the home page grid */'), null, 2) + '\n'
);
fs.writeFileSync(
  path.join(outDir, 'news.json'),
  JSON.stringify(extract('news.ts', 'news', '/** Format an ISO date for display'), null, 2) + '\n'
);

const images = loadImages();
/** products.ts uses typed helpers, so read its slugs/images with a text scan. */
function productRefs() {
  const src = fs.readFileSync(path.join(root, 'src/data/products.ts'), 'utf8');
  return src.split('defineProduct({').slice(1).map((block) => {
    const slug = block.match(/slug:\s*"([^"]+)"/)?.[1] ?? '';
    const imageBlock = block.match(/images:\s*\[([\s\S]*?)\]/)?.[1] ?? '';
    const paths = [...imageBlock.matchAll(/src:\s*images\.([A-Za-z0-9_]+)/g)]
      .map((m) => images[m[1]])
      .filter(Boolean)
      .map(normalise);
    return { slug, images: paths };
  }).filter((p) => p.slug);
}
const products = productRefs();
const cases = extractWithImages('cases.ts', 'caseStudies', '/** Programmes shown in the home page grid */', images);
const news = extractWithImages('news.ts', 'news', '/** Format an ISO date for display', images);

fs.writeFileSync(
  path.join(outDir, 'image-refs.json'),
  JSON.stringify(
    {
      products: products.map((p) => ({ slug: p.slug, images: p.images })),
      cases: cases.map((c) => ({ slug: c.slug, image: normalise(c.image) })),
      news: news.map((n) => ({ slug: n.slug, image: normalise(n.image) })),
    },
    null,
    2
  ) + '\n'
);
console.log('Wrote data/cases.json, data/news.json and data/image-refs.json');
