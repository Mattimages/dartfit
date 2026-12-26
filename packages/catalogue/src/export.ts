/** Prints the validated catalogue as JSON (used by the web build to bundle it). */
import { readFileSync } from 'node:fs';
import { loadCatalogue } from './index.js';

const { variants, pros, retailers, photos, buyButtons, pages, pageFallback } = loadCatalogue();
// Only what the browser needs to build shop links (no notes, no env names beyond what is public).
const shops = retailers
  .filter((r) => r.affiliateType && r.kind === 'search')
  .filter((r) => !buyButtons || buyButtons.includes(r.affiliateType ?? ''))
  .map(({ id, name, countries, searchTemplate, priority, store }) => ({
    id,
    name,
    countries,
    searchTemplate,
    priority,
    store,
  }));
// Photos by model. The site shows them through the API's /img proxy; the url is used directly only
// by the camera-free preview build.
const outlines = JSON.parse(
  readFileSync(new URL('../data/outlines.json', import.meta.url), 'utf8'),
) as Record<string, unknown>;
// The browser puts each dart's outline and grooves back on it from `outlines` (apps/web/vite.config.ts).
const slim = variants.map(({ photo: _photo, ...v }) => v);
const photoMap = Object.fromEntries(photos.map((p) => [p.modelId, { url: p.url, cleared: p.cleared }]));
process.stdout.write(
  JSON.stringify({ variants: slim, pros, shops, photos: photoMap, outlines, pages, pageFallback }),
);
