/**
 * What the static pages need from the engine: guide prices per dart, and the listings whose stated weight
 * can't be right. Run at build time through tsx (the Vite config cannot import the engine directly), and
 * printed as JSON when run as a script.
 */
import { USD_PER_EUR, PRICE_CLASS_EUR } from '@dartfit/engine';
import { loadCatalogue } from '@dartfit/catalogue';

export type PriceClass = 'budget' | 'standard' | 'premium';
/** Guide price per catalogue dart: whole euros (rounded to 5 above €50, like the app) and its class. */
export function guidePrices(): Record<string, { eur: number; tier: PriceClass }> {
  const out: Record<string, { eur: number; tier: PriceClass }> = {};
  for (const v of loadCatalogue().variants) {
    if (v.priceUsd === null) continue;
    const e = v.priceUsd / USD_PER_EUR;
    const tier: PriceClass =
      e <= PRICE_CLASS_EUR.budgetMax ? 'budget' : e <= PRICE_CLASS_EUR.standardMax ? 'standard' : 'premium';
    out[v.id] = { eur: e >= 50 ? Math.round(e / 5) * 5 : Math.round(e), tier };
  }
  return out;
}

export interface EngineFacts {
  prices: Record<string, { eur: number; tier: PriceClass }>;
  /** Listings whose stated weight fails the barrel physics check (left out of fits). */
  flagged: string[];
}
export const engineFacts = (): EngineFacts => ({
  prices: guidePrices(),
  flagged: loadCatalogue()
    .variants.filter((v) => v.specCheck)
    .map((v) => v.id),
});

if (process.argv[1] && /samples\.ts$/.test(process.argv[1])) process.stdout.write(JSON.stringify(engineFacts()));
