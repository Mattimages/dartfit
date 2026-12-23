/**
 * What the static pages need from the engine: the price class per dart, the listings whose stated weight
 * can't be right, and the darts for the list pages. Run at build time through tsx (the Vite config cannot import the engine directly), and
 * printed as JSON when run as a script.
 */
import { loadCatalogue } from '@dartfit/catalogue';
import { listPicks, priceClassOf } from './picks';
import type { ListKey } from './types';

export type PriceClass = 'budget' | 'standard' | 'premium';
/** The price class per catalogue dart. Never a price: see apps/web/src/money.ts. */
export function priceClasses(): Record<string, PriceClass> {
  const out: Record<string, PriceClass> = {};
  for (const v of loadCatalogue().variants) {
    const c = priceClassOf(v);
    if (c) out[v.id] = c;
  }
  return out;
}

export interface EngineFacts {
  prices: Record<string, PriceClass>;
  /** Listings whose stated weight fails the barrel physics check (left out of fits). */
  flagged: string[];
  /** The darts on each "darts for …" page, best fit first. */
  lists: Record<ListKey, string[]>;
}
export const engineFacts = (): EngineFacts => ({
  prices: priceClasses(),
  flagged: loadCatalogue()
    .variants.filter((v) => v.specCheck)
    .map((v) => v.id),
  lists: listPicks(),
});

if (process.argv[1] && /samples\.ts$/.test(process.argv[1]))
  process.stdout.write(JSON.stringify(engineFacts()));
