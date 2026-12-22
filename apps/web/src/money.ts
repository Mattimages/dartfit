import { PRICE_CLASS_EUR, USD_PER_EUR } from '@dartfit/engine';
import { getLang, t } from './i18n';
import { getCountry } from './region';

export { PRICE_CLASS_EUR } from '@dartfit/engine';

/**
 * Pounds per euro for the price classes on amazon.co.uk. A rough, rounded rate: it only has to put the
 * class's limit in the right neighbourhood.
 */
const GBP_PER_EUR = 0.85;

export type PriceClass = 'budget' | 'standard' | 'premium';

export function classOf(usd: number | null): PriceClass | null {
  if (usd === null) return null;
  const eur = usd / USD_PER_EUR;
  return eur <= PRICE_CLASS_EUR.budgetMax
    ? 'budget'
    : eur <= PRICE_CLASS_EUR.standardMax
      ? 'standard'
      : 'premium';
}

/** Whole units, rounded to 5 above 50, so a limit never looks more exact than it is. */
const round = (n: number) => (n >= 50 ? Math.round(n / 5) * 5 : Math.round(n));

/** A price-class limit given in euros, in the visitor's currency: "€50", and in German "50 €". */
function boundLabel(eur: number): string {
  const c = getCountry();
  if (c === 'US') return `$${round(eur * USD_PER_EUR)}`;
  if (c === 'GB') return `£${round(eur * GBP_PER_EUR)}`;
  return getLang() === 'de' ? `${eur}\u00a0€` : `€${eur}`;
}

/** "tot €50", "tot €80", "vanaf €80". */
export const bandLabel = (c: PriceClass): string =>
  c === 'premium'
    ? t('land.tier.top', { price: boundLabel(PRICE_CLASS_EUR.standardMax) })
    : t('land.tier.upto', {
        price: boundLabel(PRICE_CLASS_EUR[c === 'budget' ? 'budgetMax' : 'standardMax']),
      });

/**
 * What a dart costs, as its price class. Never a price: only the shop knows that, it changes by the
 * day, and Amazon doesn't allow a price next to its links that doesn't come from Amazon itself.
 */
export function priceBand(usd: number | null): string | null {
  const c = classOf(usd);
  return c && bandLabel(c);
}
