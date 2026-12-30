// Refreshes src/data/our-father.json from the Pater Noster globe app, the one
// checked source of prayer texts. Never edit the JSON by hand.
//   npm run sync:our-father                      (uses ../Pater-noster-app if present)
//   PATERNOSTER_URL=https://... npm run sync:our-father   (downloads the published copy)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, 'src/data/our-father.json');
const sibling = resolve(root, '../Pater-noster-app/public/data/our-father.json');

let text;
let from;
if (process.env.PATERNOSTER_URL) {
  from = `${process.env.PATERNOSTER_URL.replace(/\/+$/, '')}/data/our-father.json`;
  const res = await fetch(from);
  if (!res.ok) throw new Error(`Download failed (${res.status}) from ${from}`);
  text = await res.text();
} else if (existsSync(sibling)) {
  from = sibling;
  text = readFileSync(sibling, 'utf8');
} else {
  throw new Error('No source found. Set PATERNOSTER_URL or clone Pater-noster-app next to this repo.');
}

const data = JSON.parse(text);
if (data.schema !== 1 || !Array.isArray(data.prayers) || !data.prayers.some((p) => p.id === 'en')) {
  throw new Error('Unexpected our-father.json format; refusing to overwrite.');
}
writeFileSync(target, JSON.stringify(data) + '\n');
console.log(`Synced ${data.prayers.length} prayer texts and ${data.countries.length} countries from ${from}`);
