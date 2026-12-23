/**
 * Which darts are on the "darts for …" pages (./lists.ts). Nobody writes these by hand: the engine that fits
 * a visitor's own hand picks them for the hand the page is about, so a new dart in the catalogue can take a
 * place by itself. Only darts with a photo that Amazon has a page for: the page is there to buy one.
 */
import { PRICE_CLASS_EUR, USD_PER_EUR, fit, scoreVariant, type Answers, type Variant } from '@dartfit/engine';
import { loadCatalogue, pageOf } from '@dartfit/catalogue';
import { carriesName } from './pro-names';
import type { ListKey } from './types';

type PriceClass = 'budget' | 'standard' | 'premium';
export const priceClassOf = (v: Pick<Variant, 'priceUsd'>): PriceClass | null => {
  if (v.priceUsd === null) return null;
  const eur = v.priceUsd / USD_PER_EUR;
  return eur <= PRICE_CLASS_EUR.budgetMax
    ? 'budget'
    : eur <= PRICE_CLASS_EUR.standardMax
      ? 'standard'
      : 'premium';
};

/** A hand of this length (mm) with the proportions of our reference hand. */
const hand = (lengthMm: number) => {
  const s = lengthMm / 185;
  return {
    handLengthMm: lengthMm,
    palmWidthMm: 78 * s,
    indexLengthMm: 78 * s,
    middleLengthMm: 85 * s,
    thumbIndexSpanMm: 120 * s,
    spreadMm: 1.2,
    samples: 20,
    calibrated: false,
  };
};
const USUAL: Answers = {
  tip: 'steel',
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  moisture: 'normal',
  gripFeel: 3,
  thickness: 'auto',
};

interface Want {
  handMm: number;
  answers?: Partial<Answers>;
  only?: (v: Variant) => boolean;
  /** How many per price class. */
  per: Partial<Record<PriceClass, number>>;
}

const pros = () => loadCatalogue().pros;

const WANTED: Record<ListKey, Want> = {
  cheap: { handMm: 185, only: (v) => priceClassOf(v) === 'budget', per: { budget: 8 } },
  cheapPros: {
    handMm: 185,
    only: (v) => pros().some((p) => carriesName(v.modelId, p)),
    per: { budget: 14 },
  },
  bigHands: { handMm: 207, per: { budget: 3, standard: 3, premium: 2 } },
  smallHands: { handMm: 167, per: { budget: 3, standard: 3, premium: 2 } },
  twoFingers: { handMm: 185, answers: { fingers: 2 }, per: { budget: 3, standard: 3, premium: 2 } },
  strongGrip: {
    handMm: 185,
    answers: { gripFeel: 5 },
    only: (v) => (v.gripIntensity ?? 0) >= 4,
    per: { budget: 3, standard: 3, premium: 2 },
  },
  heavy: { handMm: 200, only: (v) => v.weightG >= 26, per: { budget: 4, standard: 3, premium: 2 } },
  light: { handMm: 172, only: (v) => v.weightG <= 21, per: { budget: 4, standard: 3, premium: 2 } },
};

export function listPicks(): Record<ListKey, string[]> {
  const { variants, pages, photos } = loadCatalogue();
  const pictured = new Set(photos.map((p) => p.modelId));
  const stores = ['de', 'nl', 'uk'];
  const buyable = (v: Variant) => stores.some((s) => pageOf(pages, v, s));
  const out = {} as Record<ListKey, string[]>;
  for (const [key, w] of Object.entries(WANTED) as Array<[ListKey, Want]>) {
    const f = fit(hand(w.handMm), { ...USUAL, ...w.answers });
    const ranked = variants
      .filter(
        (v) =>
          v.tip === 'steel' && !v.specCheck && pictured.has(v.modelId) && buyable(v) && (w.only?.(v) ?? true),
      )
      .map((v) => ({ v, cost: scoreVariant(f, v).cost }))
      .sort((a, b) => a.cost - b.cost);
    const seen = new Set<string>();
    const left = { budget: 0, standard: 0, premium: 0, ...w.per };
    out[key] = ranked.flatMap(({ v }) => {
      const c = priceClassOf(v);
      if (!c || !left[c] || seen.has(v.modelId)) return [];
      seen.add(v.modelId);
      left[c]--;
      return [v.id];
    });
  }
  // Someone looking for a pro's darts looks for the name: the best-known players first.
  const known = (id: string) =>
    pros().findIndex((p) => carriesName(variants.find((v) => v.id === id)!.modelId, p));
  out.cheapPros.sort((a, b) => known(a) - known(b));
  return out;
}
