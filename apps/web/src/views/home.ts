import { giftRequestBanner } from './share';
import { giftEntry } from '../draw/doors';
import type { Variant } from '@dartfit/engine';
import { h } from '../h';
import { num, t, type Key } from '../i18n';
import { pros, shopFor, shopLabelShort, variants } from '../api';
import { clearSession, session, update } from '../store';
import { bandLabel, classOf, priceBand } from '../money';
import { dartMedia, photoUrl } from '../media';
import { dartName } from './words';
import { heroScan } from './hero-scan';
import { proAvatar } from '../draw/pro-photo';
import { partnerBanner } from './partner';
import { proGuideUrl } from './pro-match';

type Tier = 'budget' | 'standard' | 'premium';

/**
 * The title index.html paints before the app loads (LCP). Grabbed when this module loads, before the
 * app first mounts, and adopted by the first home render, so the largest paint is that early one and
 * not a new node drawn after the bundle.
 */
let preTitle: HTMLElement | null = document.getElementById('pre-h1');

/** Darts we can show with a real photo, one per model, steel tip, specs that check out. */
function showable(): Variant[] {
  const seen = new Set<string>();
  return variants().filter((v) => {
    if (v.tip !== 'steel' || v.specCheck || seen.has(v.modelId) || !photoUrl(v.modelId, 400)) return false;
    seen.add(v.modelId);
    return true;
  });
}

/** One good-looking example per price class: the best-known dart in it, or the priciest. */
function tierPicks(all: Variant[]): Record<Tier, Variant | undefined> {
  const prefer: Record<Tier, string[]> = {
    budget: ['target-buzz-03', 'target-buzz-01', 'one80-griptron-gt2'],
    standard: ['one80-jesus-noguera-signature', 'winmau-joe-cullen', 'winmau-noppert-sig2'],
    premium: ['target-littler-g1', 'rd-humphries-tx4', 'winmau-mvg-ts-pro'],
  };
  const out = {} as Record<Tier, Variant | undefined>;
  for (const tier of ['budget', 'standard', 'premium'] as Tier[]) {
    const inTier = all.filter((v) => classOf(v.priceUsd) === tier);
    out[tier] =
      prefer[tier].map((id) => inTier.find((v) => v.modelId === id)).find(Boolean) ??
      inTier.sort((a, b) => (b.priceUsd ?? 0) - (a.priceUsd ?? 0))[0];
  }
  return out;
}

/**
 * The shop shelf leads with everyday prices (owner's brief, 18 Nov): the middle class first, then
 * the cheap ones. The dearest come last.
 */
function everyday(list: Variant[]): Variant[] {
  const order: Tier[] = ['standard', 'budget', 'premium'];
  const rank = (v: Variant) => order.indexOf(classOf(v.priceUsd) ?? 'premium');
  // "In the shop" means in the shop: darts with a page there before darts we'd have to search for.
  const there = (v: Variant) => (shopFor(v)?.kind === 'product' ? 0 : 1);
  return [...list].sort(
    (a, b) => there(a) - there(b) || rank(a) - rank(b) || (a.priceUsd ?? 999) - (b.priceUsd ?? 999),
  );
}

/** "Lovely if you hold your dart in the middle. It has a nice medium grip." */
function shelfLine(v: Variant): string | null {
  if (!v.gripIntensity) return null;
  const hold = v.balance === 'front' ? 'front' : v.balance === 'rear' ? 'rear' : 'middle';
  return t('shelf.line', {
    grip: t(`shelf.grip.${Math.min(5, Math.max(1, Math.round(v.gripIntensity)))}` as Key),
    hold: t(`shelf.hold.${hold}` as Key),
  });
}

/** Three real darts fanned out from their points, like a set in your hand. */
function heroFan(picks: Variant[]) {
  const fan = h('div', { class: 'fan', 'aria-hidden': 'true' });
  picks.forEach((v, i) => {
    const src = photoUrl(v.modelId, 800);
    if (src) fan.append(h('img', { class: `fan-${i}`, src, alt: '', decoding: 'async' }));
  });
  fan.append(
    h('span', { class: 'fan-chip match' }, h('b', null, '96%'), t('land.chip.match')),
    h('span', { class: 'fan-chip spec' }, '22 g · 48,5 mm'),
  );
  return fan;
}

// A new fitting starts clean, except for a gift request (the player came from the buyer's link).
const start = () => {
  const giftRequest = session().giftRequest;
  clearSession();
  if (giftRequest) update({ giftRequest });
};

export function homeView(root: HTMLElement, _params?: Record<string, string>, query?: URLSearchParams) {
  const banner = giftRequestBanner(query);
  const all = showable();
  const picks = tierPicks(all);
  const fanDarts = [picks.budget, picks.premium, picks.standard].filter((v): v is Variant => !!v);

  const tierCard = (tier: Tier) => {
    const v = picks[tier];
    if (!v) return null;
    return h(
      'li',
      { class: `tier-card tier-${tier}` },
      h(
        'div',
        { class: 'tier-top' },
        h('b', null, t(`land.tier.${tier}` as Key)),
        h('span', null, bandLabel(tier)),
      ),
      dartMedia(v),
      h('p', { class: 'tier-name' }, dartName(v)),
      h('p', { class: 'tier-meta' }, `${num(v.weightG)} g`),
    );
  };

  // Pros whose dart we can show, best known first (the list is already in that order).
  const proCards = pros()
    .map((p) => ({ p, v: variants().find((v) => v.id === p.variantId) }))
    .filter((x): x is { p: (typeof x)['p']; v: Variant } => !!x.v && !!photoUrl(x.v.modelId, 400))
    .slice(0, 8);

  root.append(
    h(
      'section',
      { class: 'land-hero' },
      banner,
      // Title, the film, then the buttons; no intro text (owner's call 18 Nov). The film itself
      // starts the measurement when tapped, and each round ends on "Tik om je hand te scannen".
      ((el) => {
        preTitle = null;
        el.removeAttribute('id');
        el.textContent = t('land.title');
        return el;
      })(preTitle ?? h('h1', null, t('land.title'))),
      ((film) =>
        film
          ? h('a', { class: 'hs-link', href: '#/scan', onclick: start, 'aria-label': t('land.cta') }, film)
          : heroFan(fanDarts))(heroScan(all)),
      h(
        'div',
        { class: 'hero-cta' },
        h('a', { class: 'btn block', href: '#/scan', onclick: start }, t('land.cta')),
        giftEntry(t('home.gift.title'), t('home.gift.sub')),
      ),
      // No intro paragraph (owner, 18 Nov) and no reassurance line under the buttons (owner, 16 Dec).
    ),

    h(
      'section',
      { class: 'land-block' },
      h('h2', null, t('land.how.title')),
      h(
        'ol',
        { class: 'steps' },
        ...[1, 2, 3].map((n) =>
          h(
            'li',
            null,
            h(
              'div',
              null,
              h('b', null, t(`land.how${n}` as Key)),
              h('span', { class: 'small' }, t(`land.how${n}.s` as Key)),
            ),
          ),
        ),
      ),
    ),

    h(
      'section',
      { class: 'land-block' },
      h('h2', null, t('land.tiers.title')),
      h('p', { class: 'sub' }, t('land.tiers.sub')),
      // Slides sideways on a phone, so the keyboard must be able to get at it.
      h(
        'ul',
        { class: 'tier-cards', tabindex: 0 },
        tierCard('budget'),
        tierCard('standard'),
        tierCard('premium'),
      ),
    ),

    proCards.length
      ? h(
          'section',
          { class: 'land-block' },
          h('h2', null, t('land.pros.title')),
          h('p', { class: 'sub' }, t('land.pros.sub')),
          h(
            'div',
            { class: 'rail pro-rail' },
            ...proCards.map(({ p, v }) =>
              h(
                'div',
                { class: 'card pro-card' },
                dartMedia(v),
                // The whole card opens the page about this pro's darts.
                h('h3', null, proAvatar(p), h('a', { href: proGuideUrl(p.name) }, p.name)),
                h('p', { class: 'small' }, dartName(v)),
              ),
            ),
          ),
        )
      : '',

    h(
      'section',
      { class: 'land-block' },
      h(
        'div',
        { class: 'section-head' },
        h('h2', null, t('land.shelf.title')),
        h('a', { href: '#/darts' }, t('land.shelf.all', { n: variants().length })),
      ),
      h(
        'div',
        { class: 'rail' },
        ...everyday(all.filter((v) => !fanDarts.includes(v)))
          .slice(0, 10)
          .map((v) => {
            const shop = shopFor(v);
            return h(
              'a',
              shop
                ? { class: 'card', href: shop.url, target: '_blank', rel: 'noopener sponsored' }
                : { class: 'card', href: '#/darts' },
              dartMedia(v),
              h('h3', null, dartName(v)),
              h(
                'p',
                { class: 'specline' },
                h('span', null, `${num(v.weightG)} g`),
                v.priceUsd ? h('span', { class: 'eur' }, priceBand(v.priceUsd)) : null,
              ),
              shelfLine(v) ? h('p', { class: 'small shelf-line' }, shelfLine(v)) : null,
              shop ? h('span', { class: 'btn ghost buy-small' }, shopLabelShort(shop)) : null,
            );
          }),
      ),
    ),

    partnerBanner() ?? '',

    h(
      'section',
      { class: 'land-end' },
      h('h2', null, t('land.end.title')),
      h('p', null, t('land.end.sub')),
      h('a', { class: 'btn block', href: '#/scan', onclick: start }, t('land.cta')),
    ),
  );

  // Nudge to the scan (owner, 22 Nov: only a third of visitors scanned): once the hero's button has
  // scrolled away, a bar with the same button stays at the bottom, until the closing one shows.
  const bar = h(
    'div',
    { class: 'sticky-cta', inert: true },
    h(
      'a',
      { class: 'btn block', href: '#/scan', onclick: start },
      h('span', null, t('land.cta')),
      h('small', null, t('land.sticky.sub')),
    ),
  );
  root.append(bar);
  const watched = [...root.querySelectorAll('.hero-cta, .land-end')];
  if ('IntersectionObserver' in window && watched.length) {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      // Show only below the hero's button (scrolled past it), never while a real button is in view.
      const hero = watched[0]!;
      const past = hero.getBoundingClientRect().bottom < 0;
      const on = past && seen.size === 0;
      bar.classList.toggle('on', on);
      bar.inert = !on;
    });
    watched.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }
}
