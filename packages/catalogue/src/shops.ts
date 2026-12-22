/**
 * Which shop page a dart gets in a country. Pure (no files), so the server and the browser agree.
 * A page is a real product page we have seen for that dart (amazon.csv); without one the shop gets a search.
 */
export interface ShopPage {
  store: string;
  asin: string;
  /** The weights its title names; none when the title doesn't say. */
  weights: number[];
}
export type ShopPages = Record<string, ShopPage[]>;

export interface ShopLike {
  id: string;
  name: string;
  countries: string[];
  searchTemplate?: string;
  priority?: number;
  /** Which store of amazon.csv this shop is. */
  store?: string;
}

export interface ShopLink {
  shop: ShopLike;
  kind: 'product' | 'search';
  id: string;
}

interface Dart {
  id: string;
  modelId: string;
  brand: string;
  model: string;
  weightG: number;
}

/**
 * The page for this dart in a store: one for exactly this weight, else one that sells it among others,
 * else one with a choice of weights. A page for another weight only is no page for this dart.
 */
export function pageOf(
  pages: ShopPages,
  v: Pick<Dart, 'modelId' | 'weightG'>,
  store?: string,
): string | null {
  if (!store) return null;
  const here = (pages[v.modelId] ?? []).filter((p) => p.store === store);
  const has = here.filter((p) => p.weights.includes(v.weightG));
  const pick =
    has.sort((a, b) => a.weights.length - b.weights.length)[0] ??
    here.find((p) => p.weights.length === 0) ??
    here.find((p) => p.weights.length > 2);
  return pick?.asin ?? null;
}

/**
 * Shops for a dart in a country, a real product page first. When the country's own store doesn't have the
 * dart, a neighbouring one that ships there and does have it goes first (`fallback`, retailers.json).
 */
export function shopLinks(
  v: Dart,
  country: string,
  shops: ShopLike[],
  pages: ShopPages,
  fallback: Record<string, string[]> = {},
): ShopLink[] {
  const byPriority = (a: ShopLike, b: ShopLike) => (a.priority ?? 9) - (b.priority ?? 9);
  const local = shops.filter((s) => s.countries.includes(country)).sort(byPriority);
  const near = (fallback[country] ?? []).flatMap((id) => shops.find((s) => s.id === id) ?? []);
  const product = (s: ShopLike): ShopLink[] =>
    pageOf(pages, v, s.store) ? [{ shop: s, kind: 'product', id: `page:${s.id}:${v.id}` }] : [];
  const found = [
    ...local.flatMap(product),
    ...(local.some((s) => pageOf(pages, v, s.store)) ? [] : near.flatMap(product)),
  ];
  const taken = new Set(found.map((l) => l.shop.id));
  return [
    ...found,
    // One clean page is enough: a search next to it only distracts.
    ...(found.length ? local.filter((s) => !taken.has(s.id) && !s.store) : local).map((s): ShopLink => ({
      shop: s,
      kind: 'search',
      id: `search:${s.id}:${v.id}`,
    })),
  ];
}

export const searchUrl = (s: ShopLike, v: Dart) =>
  (s.searchTemplate ?? '').replace('{q}', encodeURIComponent(`${v.brand} ${v.model} ${v.weightG}g`));

/** "https://www.amazon.nl/dp/B0…" on the shop's own address. */
export const pageUrl = (s: ShopLike, asin: string) => `${new URL(s.searchTemplate!).origin}/dp/${asin}`;
