import { loadCatalogue, pageOf, pageUrl, searchUrl, shopLinks, type Retailer } from '@dartfit/catalogue';
import { physicsOutliers, type Pro, type Variant } from '@dartfit/engine';
import { sha256 } from './crypto.js';
import type { Db } from './db.js';
import type { Env } from './env.js';

const HASH_KEY = 'catalogue_hash';
/** Bump when `syncCatalogue` writes something new, so every database gets it once. */
const SYNC_VERSION = 5;

/**
 * Copy the bundled, source-verified catalogue into the database, when it changed since the last
 * time. Darts that left the catalogue are switched off (saved fits still refer to them); darts an
 * admin added are kept. `onNew` hears which darts are new to a database that already had a catalogue.
 */
export async function syncCatalogue(
  db: Db,
  onNew?: (variantIds: string[]) => Promise<void>,
): Promise<number> {
  const { variants } = loadCatalogue();
  const rows = variants
    .map((v) => ({
      id: v.id,
      model_id: v.modelId,
      brand: v.brand,
      name: v.model,
      tip: v.tip,
      shape: v.shape,
      balance: v.balance,
      weight_g: v.weightG,
      length_mm: v.lengthMm,
      diameter_mm: v.diameterMm,
      grip: v.gripIntensity,
      tungsten_pct: v.tungstenPct,
      price_usd: v.priceUsd,
      source_url: v.sourceUrl,
      verified_at: v.verifiedAt ?? '2026-10-19',
      spec_check: v.specCheck ?? null,
    }))
    // A fixed order, so two servers that start at the same time never wait on each other.
    .sort((x, y) => (x.id < y.id ? -1 : 1));
  const json = JSON.stringify(rows);
  const hash = sha256(`${SYNC_VERSION}:${json}`);
  const known = (await db.query<{ value: string }>('SELECT value FROM meta WHERE key=$1', [HASH_KEY]))[0];
  if (known?.value === hash) return 0;

  await db.query(
    `INSERT INTO dart_models(id, brand, name, tip, shape, balance)
     SELECT DISTINCT ON (model_id) model_id, brand, name, tip, shape, balance
     FROM jsonb_to_recordset($1::jsonb)
       AS x(model_id text, brand text, name text, tip text, shape text, balance text)
     ORDER BY model_id
     ON CONFLICT (id) DO UPDATE SET brand=EXCLUDED.brand, name=EXCLUDED.name, tip=EXCLUDED.tip,
       shape=EXCLUDED.shape, balance=EXCLUDED.balance`,
    [json],
  );
  const written = await db.query<{ id: string; fresh: boolean; checked: boolean }>(
    `INSERT INTO dart_variants(id, model_id, weight_g, length_mm, diameter_mm, grip, tungsten_pct, price_usd,
       source_url, verified_at, origin, active, spec_check)
     SELECT id, model_id, weight_g, length_mm, diameter_mm, grip, tungsten_pct, price_usd, source_url,
       verified_at, 'catalogue', true, NULLIF(spec_check, 'null'::jsonb)
     FROM jsonb_to_recordset($1::jsonb)
       AS x(id text, model_id text, weight_g numeric, length_mm numeric, diameter_mm numeric, grip numeric,
            tungsten_pct numeric, price_usd numeric, source_url text, verified_at date, spec_check jsonb)
     ORDER BY id
     ON CONFLICT (id) DO UPDATE SET weight_g=EXCLUDED.weight_g, length_mm=EXCLUDED.length_mm,
       diameter_mm=EXCLUDED.diameter_mm, grip=EXCLUDED.grip, tungsten_pct=EXCLUDED.tungsten_pct,
       price_usd=EXCLUDED.price_usd, source_url=EXCLUDED.source_url, verified_at=EXCLUDED.verified_at,
       active=true, spec_check=EXCLUDED.spec_check
     RETURNING id, (xmax = 0) AS fresh, (spec_check IS NULL) AS checked`,
    [json],
  );
  // A listing the physics model cannot reconcile is never alerted until it is re-checked.
  const fresh = written.filter((r) => r.fresh && r.checked).map((r) => r.id);
  if (known && fresh.length) await onNew?.(fresh);
  await db.query(
    `UPDATE dart_variants SET active=false WHERE origin='catalogue' AND active AND NOT (id = ANY($1::text[]))`,
    [rows.map((r) => r.id)],
  );
  // The source page is also a real product offer (A-Z Darts ships internationally from the US).
  await db.query(
    `INSERT INTO offers(id, variant_id, retailer, country, url, price, currency)
     SELECT 'azdarts:' || id, id, 'azdarts', '*', source_url, price_usd, 'USD'
     FROM jsonb_to_recordset($1::jsonb) AS x(id text, source_url text, price_usd numeric)
     WHERE source_url LIKE 'https://a-zdarts.com/%'
     ORDER BY id
     ON CONFLICT (id) DO UPDATE SET url=EXCLUDED.url, price=EXCLUDED.price`,
    [json],
  );
  await db.query(
    `INSERT INTO meta(key, value) VALUES ($1,$2)
     ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()`,
    [HASH_KEY, hash],
  );
  return rows.length;
}

interface VariantRow {
  id: string;
  model_id: string;
  brand: string;
  name: string;
  tip: 'steel' | 'soft';
  shape: Variant['shape'];
  balance: Variant['balance'];
  weight_g: number;
  length_mm: number;
  diameter_mm: number;
  grip: number | null;
  tungsten_pct: number;
  price_usd: number | null;
  source_url: string;
  verified_at: string | Date;
  spec_check: { listedG: number; modelG: number } | null;
}

/** What the photo shows; nothing for a dart that isn't in the code yet. */
const photoOf = (v?: Variant): Partial<Variant> =>
  v ? { photo: v.photo, ...(v.cogFrac === undefined ? {} : { cogFrac: v.cogFrac }) } : {};

export async function activeVariants(db: Db): Promise<Variant[]> {
  const rows = await db.query<VariantRow>(
    `SELECT v.*, m.brand, m.name, m.tip, m.shape, m.balance
     FROM dart_variants v JOIN dart_models m ON m.id = v.model_id WHERE v.active ORDER BY v.id`,
  );
  // What the photos show comes with the code, not from the database.
  const seen = new Map(loadCatalogue().variants.map((v) => [v.id, v]));
  return rows.map((r) => ({
    id: r.id,
    modelId: r.model_id,
    brand: r.brand,
    model: r.name,
    tip: r.tip,
    // Coerce at the boundary: drivers may return NUMERIC columns as strings.
    weightG: Number(r.weight_g),
    lengthMm: Number(r.length_mm),
    diameterMm: Number(r.diameter_mm),
    shape: r.shape,
    balance: r.balance,
    gripIntensity: r.grip === null ? null : Number(r.grip),
    tungstenPct: Number(r.tungsten_pct),
    priceUsd: r.price_usd === null ? null : Number(r.price_usd),
    sourceUrl: r.source_url,
    verifiedAt:
      typeof r.verified_at === 'string'
        ? r.verified_at.slice(0, 10)
        : r.verified_at.toISOString().slice(0, 10),
    ...photoOf(seen.get(r.id)),
    ...(r.spec_check ? { specCheck: r.spec_check } : {}),
  }));
}

/** How long a server goes on with the list of darts it has read. */
const KEEP_MS = 60_000;
const kept = new WeakMap<Db, { at: number; list: Promise<Variant[]> }>();

/**
 * The same list for visitors: read once a minute per server instead of all of it for every fitting. Requests
 * that come in together wait for one read; a failed read isn't kept.
 */
export function shelf(db: Db): Promise<Variant[]> {
  const known = kept.get(db);
  if (known && Date.now() - known.at < KEEP_MS) return known.list;
  const list = activeVariants(db);
  const entry = { at: Date.now(), list };
  kept.set(db, entry);
  list.catch(() => {
    if (kept.get(db) === entry) kept.delete(db);
  });
  return list;
}

/** A dart was added: this server reads the list again, the others within a minute. */
export const restock = (db: Db) => void kept.delete(db);

/** Physics check for a single new listing (admin form). */
export function specCheckFor(v: Variant): { listedG: number; modelG: number } | null {
  const o = physicsOutliers([v])[0];
  return o ? { listedG: o.listedG, modelG: o.modelG } : null;
}

export function pros(): Pro[] {
  return loadCatalogue().pros;
}

export interface Offer {
  id: string;
  retailer: string;
  retailerName: string;
  kind: 'product' | 'search';
  country: string;
  price: number | null;
  currency: string | null;
  /** Where the user lands; always reached via /go/:id so the click is logged. */
  goUrl: string;
}

const retailerName = (id: string, list: Retailer[]) => list.find((r) => r.id === id)?.name ?? id;

/** At most this many shop buttons per dart: specialists first, then marketplaces. */
export const MAX_SHOPS = 3;

/**
 * Only shops we earn from are linked: a retailer needs an affiliate programme (affiliateEnv), and in
 * production its affiliate ID must be configured. Anything else is never shown as a shop link.
 */
export function affiliateReady(env: Env, r: Retailer): boolean {
  if (!r.affiliateEnv) return false;
  if (env.NODE_ENV !== 'production') return true;
  // Until the owner's affiliate accounts exist, ALLOW_UNTAGGED_LINKS shows these shops with plain
  // links; each switches to a tagged link as soon as its ID is set. Spec-only sources stay out.
  return (
    Boolean((env as unknown as Record<string, string | undefined>)[r.affiliateEnv]) ||
    env.ALLOW_UNTAGGED_LINKS
  );
}

/** The shops that get buy buttons (retailers.json) and that we earn from. */
const shopsWithButtons = (env: Env) => {
  const { retailers, buyButtons } = loadCatalogue();
  return retailers
    .filter((r) => affiliateReady(env, r))
    .filter((r) => !buyButtons || buyButtons.includes(r.affiliateType ?? ''));
};

const linksIn = (env: Env, v: Variant, country: string) => {
  const { pages, pageFallback } = loadCatalogue();
  const shops = shopsWithButtons(env).filter((r) => r.kind === 'search');
  return shopLinks(v, country, shops, pages, pageFallback);
};

/** Whether a shop for this country really has a page for the dart, not just a search. */
export const inShop = (env: Env, country: string) => (v: Variant) =>
  linksIn(env, v, country)[0]?.kind === 'product';

/** Offers per dart in a country, a real product page before a search. Affiliate shops only. */
export async function offersFor(
  db: Db,
  env: Env,
  variants: Variant[],
  country: string,
): Promise<Map<string, Offer[]>> {
  const { retailers } = loadCatalogue();
  const shops = shopsWithButtons(env);
  const ids = [...new Set(variants.map((v) => v.id))];
  const out = new Map<string, Offer[]>(
    variants.map((v) => [
      v.id,
      linksIn(env, v, country)
        .slice(0, MAX_SHOPS)
        .map(({ shop, kind, id }) => ({
          id,
          retailer: shop.id,
          retailerName: shop.name,
          kind,
          country,
          price: null,
          currency: null,
          goUrl: `/go/${encodeURIComponent(id)}`,
        })),
    ]),
  );
  if (!ids.length || !shops.length) return out;
  const rows = await db.query<{
    id: string;
    variant_id: string;
    retailer: string;
    country: string;
    price: number | null;
    currency: string | null;
  }>(
    `SELECT id, variant_id, retailer, country, price, currency FROM offers
     WHERE variant_id = ANY($1::text[]) AND retailer = ANY($2::text[]) AND live AND (country=$3 OR country='*')
     ORDER BY (country=$3) DESC, price NULLS LAST`,
    [ids, shops.map((r) => r.id), country],
  );
  for (const o of rows)
    out.get(o.variant_id)!.push({
      id: o.id,
      retailer: o.retailer,
      retailerName: retailerName(o.retailer, retailers),
      kind: 'product',
      country: o.country,
      price: o.price === null ? null : Number(o.price),
      currency: o.currency,
      goUrl: `/go/${encodeURIComponent(o.id)}`,
    });
  return out;
}

/** Banner links by id; AFFBanId tells Darting.com which banner the click came from. */
export const PARTNER_BANNERS: Record<string, { retailer: string; url: string }> = {
  'partner:darting': { retailer: 'darting_us', url: 'https://www.darting.com/?AFFBanId=10025' },
};

/** Resolve an offer id to its outbound URL, with affiliate tagging when configured. */
export async function resolveOffer(
  db: Db,
  env: Env,
  offerId: string,
  country = 'US',
): Promise<{ url: string; variantId: string; retailer: string } | null> {
  const { retailers } = loadCatalogue();
  // Partner banners (shown to one country only): a fixed landing page, tagged like any offer.
  const banner = PARTNER_BANNERS[offerId];
  if (banner) {
    const r = retailers.find((x) => x.id === banner.retailer);
    if (!r || !affiliateReady(env, r)) return null;
    return { url: affiliate(env, r.id, banner.url), variantId: 'banner', retailer: r.id };
  }
  const [kind, ...rest] = offerId.split(':');
  // From a static page, which doesn't know where its reader is: the shop for their country, or the
  // American one where we have none.
  if (kind === 'auto') {
    const v = loadCatalogue().variants.find((x) => x.id === rest[0]);
    const link = v && (linksIn(env, v, country)[0] ?? linksIn(env, v, 'US')[0]);
    return link ? resolveOffer(db, env, link.id, country) : null;
  }
  if (kind === 'search' || kind === 'page') {
    const [retailerId, variantId] = rest;
    const r = retailers.find((x) => x.id === retailerId && x.kind === 'search');
    if (!r?.searchTemplate || !variantId || !affiliateReady(env, r)) return null;
    // From the bundled catalogue, so a tap on a shop button never waits for (or fails on) the
    // database; darts an admin added later are looked up there.
    const v =
      loadCatalogue().variants.find((x) => x.id === variantId) ??
      (await activeVariants(db)).find((x) => x.id === variantId);
    if (!v) return null;
    // A page that has left the list since still ends in the shop, at its search.
    const asin = kind === 'page' ? pageOf(loadCatalogue().pages, v, r.store) : null;
    const url = asin ? pageUrl(r, asin) : searchUrl(r, v);
    return { url: affiliate(env, r.id, url), variantId, retailer: r.id };
  }
  const o = (
    await db.query<{ url: string; variant_id: string; retailer: string }>(
      'SELECT url, variant_id, retailer FROM offers WHERE id=$1',
      [offerId],
    )
  )[0];
  const r = retailers.find((x) => x.id === o?.retailer);
  if (!o || !r || !affiliateReady(env, r)) return null;
  return { url: affiliate(env, o.retailer, o.url), variantId: o.variant_id, retailer: o.retailer };
}

/**
 * Affiliate wrapping. Untagged until the IDs are in the environment.
 * Check the bol.com format against the partner dashboard's own link builder before launch.
 */
export function affiliate(env: Env, retailer: string, url: string): string {
  const r = loadCatalogue().retailers.find((x) => x.id === retailer);
  const id = r?.affiliateEnv
    ? (env as unknown as Record<string, string | undefined>)[r.affiliateEnv]
    : undefined;
  if (!r || !id) return url;
  switch (r.affiliateType) {
    case 'bol':
      return `https://partner.bol.com/click/click?p=2&t=url&s=${encodeURIComponent(id)}&f=TXL&url=${encodeURIComponent(url)}&name=dartfit`;
    case 'amazon': {
      const x = new URL(url);
      x.searchParams.set('tag', id);
      return x.toString();
    }
    case 'ebay': {
      // eBay Partner Network link parameters; the rotation ID identifies the eBay site.
      const x = new URL(url);
      x.searchParams.set('mkcid', '1');
      x.searchParams.set('mkrid', r.ebayRotation ?? '');
      x.searchParams.set('campid', id);
      x.searchParams.set('toolid', '10001');
      x.searchParams.set('customid', 'dartfit');
      x.searchParams.set('mkevt', '1');
      return x.toString();
    }
    case 'affid': {
      // Darting.com's in-house programme: the affiliate ID rides on any link into the shop.
      const x = new URL(url);
      x.searchParams.set('AffId', id);
      return x.toString();
    }
    case 'deeplink':
      // A network deeplink template from the partner dashboard, with {url} where the target goes.
      return id.includes('{url}') ? id.replace('{url}', encodeURIComponent(url)) : url;
    default:
      return url;
  }
}
