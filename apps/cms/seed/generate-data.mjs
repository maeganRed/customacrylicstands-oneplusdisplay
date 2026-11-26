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

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, 'cases.json'),
  JSON.stringify(extract('cases.ts', 'caseStudies', '/** Programmes shown in the home page grid */'), null, 2) + '\n'
);
fs.writeFileSync(
  path.join(outDir, 'news.json'),
  JSON.stringify(extract('news.ts', 'news', '/** Format an ISO date for display'), null, 2) + '\n'
);
console.log('Wrote data/cases.json and data/news.json');
