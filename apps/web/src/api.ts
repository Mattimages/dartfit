/**
 * Talks to the DartFit API, or — in the demo build (`vite build --mode demo`) — runs the very same
 * engine in the browser against the bundled catalogue. Both return the same shapes.
 */
import { session } from './store';
import {
  fit as runFit,
  proTwin,
  recommend,
  shopTiers,
  tierBoundsUsd,
  type PriceTier,
  type ScoredVariant,
  type Answers,
  type Fit,
  type Measurements,
  type Pick,
  type ProTwin,
  type Recommendation,
  type Variant,
} from '@dartfit/engine';
import { pageOf, pageUrl, searchUrl, shopLinks } from '@dartfit/catalogue/shops';
import { catalogue } from 'virtual:dartfit-catalogue';
import { apiLang, getCountry, hasChosenCountry } from './region';
import { setServablePhotos } from './media';
import { t, type Lang } from './i18n';

export const DEMO = import.meta.env.MODE === 'demo';

export interface Offer {
  id: string;
  retailer: string;
  retailerName: string;
  kind: 'product' | 'search';
  country: string;
  price: number | null;
  currency: string | null;
  goUrl: string;
}

export interface FitResult {
  id: string | null;
  saved: boolean;
  fit: Fit;
  recommendation: Omit<Recommendation, 'picks'> & { picks: Array<Pick & { offers: Offer[] }> };
  /** Best fit per price class (budget ≤ €50, standard ≤ €80, premium above), affiliate offers attached. */
  tiers?: Record<PriceTier, (ScoredVariant & { offers: Offer[] }) | null>;
  proTwin: ProTwin | null;
  country: string;
  measurements?: Measurements | null;
  answers?: Answers;
  demo?: boolean;
}

const linksFor = (v: Variant) =>
  shopLinks(v, getCountry(), catalogue.shops, catalogue.pages, catalogue.pageFallback);

/** Best fit per price class: with a real photo, and one the shop really has when it fits as well. */
const tiersOf = (f: ReturnType<typeof runFit>) =>
  shopTiers(
    f,
    catalogue.variants,
    tierBoundsUsd(),
    (v) => !!catalogue.photos[v.modelId],
    (v) => linksFor(v)[0]?.kind === 'product',
  );

export const variants = (): Variant[] => catalogue.variants;
export const pros = () => catalogue.pros;

/** Give up on a request after this long; a phone on a bad line must not wait forever. */
const TIMEOUT_MS = 15_000;

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      credentials: 'same-origin',
      signal: stop.signal,
    });
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
    return (await r.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

// ── Demo: the engine in the browser ────────────────────────────────────
const LOCAL_KEY = 'df_local_result';

/** Demo: the affiliate shops for the chosen country, straight to the shop (no tag). */
function demoOffers(v: Variant): Offer[] {
  return linksFor(v)
    .slice(0, 3)
    .map(({ shop, kind, id }) => {
      const asin = kind === 'product' ? pageOf(catalogue.pages, v, shop.store) : null;
      return {
        id,
        retailer: shop.id,
        retailerName: shop.name,
        kind,
        country: getCountry(),
        price: null,
        currency: null,
        goUrl: asin ? pageUrl(shop, asin) : searchUrl(shop, v),
      };
    });
}

/**
 * The first shop for this country: link and name, for a buy button. On the live site the link goes
 * via /go (logged and tagged).
 */
export function shopFor(v: Variant): { url: string; name: string; kind: Offer['kind'] } | null {
  const first = demoOffers(v)[0];
  if (!first) return null;
  const url = DEMO ? first.goUrl : `/go/${encodeURIComponent(first.id)}`;
  return { url, name: first.retailerName, kind: first.kind };
}

/** The dart the film ends on, the result opens with and people share: the best of the three price classes. */
export function bestDart(r: FitResult) {
  const tiers = Object.values(r.tiers ?? {}).flatMap((s) => s ?? []);
  return tiers.sort((a, b) => a.cost - b.cost)[0] ?? r.recommendation.picks[0];
}

/** What a shop button says: straight to the dart, or to a search for it. */
export const shopLabel = (o: { name: string; kind: Offer['kind'] }) =>
  t(o.kind === 'product' ? 'r.buy' : 'r.search', { shop: o.name });
/** The same on a small card, where there's no room for the shop's name. */
export const shopLabelShort = (o: { name: string; kind: Offer['kind'] }) =>
  o.kind === 'product' ? t('r.buy.short') : shopLabel(o);

function resolveCurrent(answers: Answers): Answers {
  const cur = answers.current;
  if (!cur?.variantId) return answers;
  const v = catalogue.variants.find((x) => x.id === cur.variantId);
  if (!v) return answers;
  return {
    ...answers,
    current: {
      ...cur,
      weightG: v.weightG,
      lengthMm: v.lengthMm,
      diameterMm: v.diameterMm,
      ...(v.gripIntensity !== null ? { gripIntensity: v.gripIntensity } : {}),
      ...(v.balance ? { balance: v.balance } : {}),
    },
  };
}

/** Shop links for a fit worked out in the browser: through /go on the live site (tagged there). */
function localOffers(v: Variant): Offer[] {
  const offers = demoOffers(v);
  return DEMO ? offers : offers.map((o) => ({ ...o, goUrl: `/go/${encodeURIComponent(o.id)}` }));
}

/** The fit worked out in the browser: the same engine and catalogue as the server, in a few ms. */
export function previewFit(m: Measurements | undefined, answers: Answers): FitResult {
  const a = resolveCurrent(answers);
  const f = runFit(m, a);
  const rec = recommend(f, catalogue.variants, { budgetUsd: a.budgetUsd });
  return {
    id: 'local',
    saved: false,
    fit: f,
    recommendation: { ...rec, picks: rec.picks.map((p) => ({ ...p, offers: localOffers(p.variant) })) },
    tiers: Object.fromEntries(
      Object.entries(tiersOf(f)).map(([k, s]) => [k, s ? { ...s, offers: localOffers(s.variant) } : null]),
    ) as FitResult['tiers'],
    proTwin: proTwin(f, catalogue.pros, catalogue.variants),
    country: getCountry(),
    measurements: m ?? null,
    answers: a,
    demo: DEMO,
  };
}

/** A fit that only lives in this browser tab (demo, or the server could not be reached). */
function localFit(m: Measurements | undefined, answers: Answers): FitResult {
  const result = previewFit(m, answers);
  try {
    sessionStorage.setItem(LOCAL_KEY, JSON.stringify({ m: m ?? null, a: result.answers }));
  } catch {
    /* ignore */
  }
  return result;
}

/**
 * Fits this page has already loaded. The result opens at once after the film, and coming back to it
 * doesn't ask the server again. Another shop country needs other shop links, so that does.
 */
const seen = new Map<string, FitResult>();

// ── Public API ─────────────────────────────────────────────────────────
export async function createFit(m: Measurements | undefined, answers: Answers): Promise<FitResult> {
  if (DEMO) return localFit(m, answers);
  try {
    const r = await json<FitResult>('/api/fit', {
      method: 'POST',
      body: JSON.stringify({
        measurements: m,
        ...((m?.scans ?? 1) > 1 ? { lastScan: session().scans?.at(-1) } : {}),
        answers,
        lang: apiLang(),
        country: getCountry(),
      }),
    });
    const full = { ...r, measurements: m ?? null, answers };
    if (full.id) seen.set(full.id, full);
    return full;
  } catch {
    // Never leave a player on an error (owner, 18 Nov): the engine and the catalogue are in the page,
    // so the phone works the fit out itself. It just can't be saved to an account from here.
    return localFit(m, answers);
  }
}

export async function getFit(id: string): Promise<FitResult> {
  if (DEMO || id === 'local') {
    const raw = (() => {
      try {
        return sessionStorage.getItem(LOCAL_KEY);
      } catch {
        return null;
      }
    })();
    if (!raw) throw Object.assign(new Error('not found'), { status: 404 });
    const { m, a } = JSON.parse(raw) as { m: Measurements | null; a: Answers };
    return localFit(m ?? undefined, a);
  }
  const hit = seen.get(id);
  if (hit && (hit.country === getCountry() || !hasChosenCountry())) return hit;
  // The shops follow the country the visitor picked; without a pick, the one the fit was made for.
  const q = hasChosenCountry() ? `?country=${encodeURIComponent(getCountry())}` : '';
  const r = await json<FitResult>(`/api/fit/${encodeURIComponent(id)}${q}`);
  seen.set(id, r);
  return r;
}

export interface Me {
  /** False while the site has no mail server: then no sign-in link or confirmation can arrive. */
  mail?: boolean;
  user: null | {
    id: string;
    email: string;
    lang: Lang;
    alerts_email: boolean;
    alerts_push: boolean;
    feedback_email: boolean;
    admin?: boolean;
  };
  fits?: Array<{
    id: string;
    created_at: string;
    label?: string | null;
    brand: string | null;
    name: string | null;
    weight_g: number | null;
  }>;
}

export const me = (): Promise<Me> =>
  DEMO ? Promise.resolve({ user: null, mail: false }) : json<Me>('/api/me');

export const requestLogin = (body: {
  email: string;
  fitId?: string;
  purpose?: 'login' | 'alerts' | 'save';
  fitName?: string;
  remember?: boolean;
  alertsEmail: boolean;
  feedbackEmail: boolean;
  confirmsAge16: boolean;
}) =>
  // `mail`: whether a message is really on its way, so the page never sends anyone to an empty inbox.
  json<{ ok: true; mail?: boolean }>('/api/auth/request', {
    method: 'POST',
    body: JSON.stringify({ ...body, lang: apiLang() }),
  });

export const setOptins = (o: { alertsEmail?: boolean; feedbackEmail?: boolean; alertsPush?: boolean }) =>
  json('/api/me/optins', { method: 'POST', body: JSON.stringify(o) });

export const logout = () =>
  json('/api/auth/logout', { method: 'POST', body: '{}' }).finally(() => seen.clear());
export const deleteAccount = () => json('/api/me', { method: 'DELETE' }).finally(() => seen.clear());

/** Refresh the bundled catalogue from the API (admin-added darts), when one is running. */
export async function refreshCatalogue(): Promise<void> {
  if (DEMO) return;
  try {
    const r = await json<{ variants: Variant[]; photos?: string[] }>('/api/catalogue');
    if (Array.isArray(r.variants) && r.variants.length) catalogue.variants = r.variants;
    if (Array.isArray(r.photos)) setServablePhotos(r.photos);
  } catch {
    /* keep the bundled copy */
  }
}
