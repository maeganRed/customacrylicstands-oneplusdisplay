/**
 * Verify every `/images/...` path referenced in src/ is served by the dev
 * server. Run with the site up:
 *
 *   node scripts/check-images.mjs
 *   SITE_BASE=http://localhost:4321 node scripts/check-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.env.SITE_BASE ?? 'http://localhost:4321').replace(/\/$/, '');

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|astro)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const refs = new Set();
for (const file of walk(path.join(root, 'src'))) {
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(/["'`](\/images\/[^"'`]+)["'`]/g)) {
    refs.add(match[1]);
  }
}

let failed = 0;
for (const ref of [...refs].sort()) {
  const url = new URL(base + encodeURI(decodeURIComponent(ref)));
  try {
    const response = await fetch(url);
    if (response.status !== 200) {
      console.log(`FAIL ${response.status} ${ref}`);
      failed += 1;
    }
    await response.arrayBuffer();
  } catch (error) {
    console.log(`FAIL ${error.message} ${ref}`);
    failed += 1;
  }
}

console.log(`Checked ${refs.size} image references: ${failed} failed, ${refs.size - failed} OK`);
process.exitCode = failed ? 1 : 0;
