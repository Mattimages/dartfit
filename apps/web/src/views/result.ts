import {
  silhouetteOverlap,
  variantBarrel,
  type Fit,
  type Pick as RecPick,
  type Variant,
} from '@dartfit/engine';
import { popNumber, replay, softSwap } from '../motion';
import { h } from '../h';
import { getLang, num, t, type Key } from '../i18n';
import { HOW_LINK } from '../guide-links';
import { session } from '../store';
import { bestDart, createFit, DEMO, shopLabel, type FitResult, type Offer } from '../api';
import { loadFit } from './load-fit';
import { dartDrawing } from '../draw/dart';
import { lookOf } from '../draw/barrel-look';
import { dartName } from './words';
import { bandLabel, classOf, priceBand } from '../money';
import { matchPct } from '../score';
import { dartMedia } from '../media';
import { alertSignup } from './alert-signup';
import { fitNotes } from './fit-notes';
import { inHandButton } from './in-hand';
import { partnerBanner } from './partner';
import { proPortrait } from '../draw/pro-photo';
import { resultShare, shareBox } from './share';

const k = (s: string) => s as Key;
type FullPick = RecPick & { offers: Offer[] };

function offerLink(o: Offer, fitId: string | null, primary: boolean): HTMLElement {
  const href = DEMO || !fitId ? o.goUrl : `${o.goUrl}?fit=${encodeURIComponent(fitId)}`;
  return h(
    'a',
    { class: primary ? 'btn' : 'btn ghost', href, target: '_blank', rel: 'noopener sponsored' },
    h('span', null, shopLabel({ name: o.retailerName, kind: o.kind })),
    // A chevron that opens into an arrow on hover: "this takes you to the shop".
    h('i', { class: 'go-arrow', 'aria-hidden': 'true' }),
  );
}

/** One of the three sizes; `pop` > 0 makes its digits pop in after that many characters. */
const spec = (value: string, unit: string, label: string, pop = 0) =>
  h(
    'div',
    null,
    h('b', null, pop ? popNumber(value, pop) : value, h('small', null, unit)),
    h('span', null, label),
  );

function altCard(r: FitResult, p: FullPick): HTMLElement {
  const v = p.variant;
  const o = p.offers[0];
  return h(
    'article',
    { class: 'card' },
    h(
      'div',
      { class: 'meta' },
      // The section is already called "Ook goed": name the price class instead.
      h(
        'span',
        { class: 'small' },
        p.role === 'alternative' && classOf(v.priceUsd)
          ? t(k(`r.tier.${classOf(v.priceUsd)}`))
          : t(k(`r.role.${p.role}`)),
      ),
      h('b', { class: `q-${p.quality}` }, `${matchPct(p.cost)}%`),
    ),
    dartMedia(v),
    h('h3', null, dartName(v)),
    h(
      'p',
      { class: 'specline' },
      h('span', null, `${num(v.weightG)} g`),
      v.priceUsd ? h('span', { class: 'eur' }, priceBand(v.priceUsd)) : null,
    ),
    o ? offerLink(o, r.id, false) : null,
  );
}

/**
 * Back from the shop without having decided: put it in the basket. That saves the player a second
 * search, and Amazon counts a basket for weeks where a visit counts for a day.
 */
function basketTip(buttons: HTMLElement[]): HTMLElement {
  const tip = h('p', { class: 'small basket-tip', role: 'status' });
  const back = () => {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', back);
    if (tip.isConnected) tip.textContent = t('r.basket');
  };
  for (const b of buttons)
    b.addEventListener('click', () => document.addEventListener('visibilitychange', back), { once: true });
  return tip;
}

type TierKey = 'budget' | 'standard' | 'premium';
const TIERS: TierKey[] = ['budget', 'standard', 'premium'];

/**
 * "Model match": this dart's outline drawn over the player's mathematically ideal barrel, with how
 * much of the two silhouettes coincide.
 */
function matchView(f: Fit, v: Variant): HTMLElement {
  const g = variantBarrel(v);
  const overlap = Math.round(100 * silhouetteOverlap(f.barrel, g));
  return h(
    'div',
    { class: 'match-view' },
    h('p', { class: 'overlap' }, h('b', null, `${overlap}%`), h('span', null, t('r.overlap'))),
    dartDrawing(f.barrel, g, lookOf(v, g.profile)),
    h(
      'div',
      { class: 'legend', 'aria-hidden': 'true' },
      h('span', null, h('i', { class: 'l-ideal' }), t('r.legend.zone')),
      h('span', null, h('i', { class: 'l-match' }), t('r.legend.this')),
    ),
  );
}

/** The big product view: photo or model match, with the switch. */
const productMedia = (f: Fit, v: Variant, offer?: HTMLElement) =>
  dartMedia(v, {
    width: 800,
    toggle: true,
    model: matchView(f, v),
    modelLabel: t('media.match'),
    // People tap the picture of a thing they want: it goes where the button goes.
    href: offer?.getAttribute('href') ?? undefined,
  });

/**
 * The answer, in three price classes: a tab per class, each showing the best-fitting dart in it
 * (only darts we can link to through an affiliate shop).
 */
function tierHero(r: FitResult, start: TierKey | null): HTMLElement | null {
  const tiers = r.tiers;
  if (!tiers) return null;
  const available = TIERS.filter((x) => tiers[x]);
  if (!available.length) return null;
  let cur: TierKey = start && tiers[start] ? start : available[0]!;
  const panel = h('div', { class: 'tier-body', role: 'tabpanel', id: 'tier-panel', tabindex: 0 });
  const tabs = h(
    'div',
    { class: 'tabs', role: 'tablist', 'aria-label': t('r.tiers') },
    ...TIERS.map((x) => {
      const sv = tiers[x];
      const b = h(
        'button',
        {
          class: 'tab',
          type: 'button',
          role: 'tab',
          id: `tab-${x}`,
          'aria-controls': 'tier-panel',
          disabled: !sv,
        },
        h('span', { class: 'tab-name' }, t(k(`r.tier.${x}`))),
        h('span', { class: 'tab-sub' }, sv ? bandLabel(x) : t('r.tier.none')),
      );
      b.addEventListener('click', () => {
        if (cur === x) return;
        cur = x;
        show();
        replay(panel, 'soft-in');
      });
      return b;
    }),
  );
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = available.indexOf(cur);
    cur = available[(i + (e.key === 'ArrowRight' ? 1 : available.length - 1)) % available.length]!;
    show();
    replay(panel, 'soft-in');
    tabs.querySelector<HTMLElement>(`#tab-${cur}`)?.focus();
  });
  const show = () => {
    // One selected chip that slides between the price classes (the same object moves).
    tabs.style.setProperty('--tab', String(TIERS.indexOf(cur)));
    tabs.querySelectorAll('button').forEach((b) => {
      const on = b.id === `tab-${cur}`;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `tab-${cur}`);
    const sv = tiers[cur]!;
    const v = sv.variant;
    const buttons = sv.offers.slice(0, 2).map((o, i) => offerLink(o, r.id, i === 0));
    const kids: Array<HTMLElement | null> = [
      h('h2', { class: 'dart-name' }, dartName(v)),
      productMedia(r.fit, v, buttons[0]),
      // Shop first, then the sizes, then why it fits (owner, 19 Nov). What it costs is the shop's to say.
      h('div', { class: 'offers' }, ...buttons),
      basketTip(buttons),
      inHandButton(
        r.fit,
        v,
        r.measurements ?? session().measurements,
        r.answers ?? session().answers,
        buttons[0],
      ),
      h(
        'div',
        { class: 'specs3' },
        // The digits pop in one after another, after the button.
        spec(num(v.weightG), 'g', t('fit.r.weight'), 4),
        spec(num(v.lengthMm), 'mm', t('fit.r.length'), 7),
        spec(num(v.diameterMm, 1), 'mm', t('fit.r.diameter'), 10),
      ),
      fitNotes(sv, r.fit.barrel, !!session().gift),
    ];
    panel.replaceChildren(...kids.filter((x): x is HTMLElement => x !== null));
  };
  show();
  return h('section', { class: 'r-hero' }, h('h1', { class: 'visually-hidden' }, t('r.title')), tabs, panel);
}

/** The server couldn't be reached when this fit was made: save it now there is an address to keep it for. */
async function saveAgain(): Promise<string | undefined> {
  const { measurements, answers } = session();
  if (!answers) return undefined;
  const { id } = await createFit(measurements, answers);
  return id && id !== 'local' ? id : undefined;
}

export async function resultView(root: HTMLElement, params: Record<string, string>, query?: URLSearchParams) {
  const r = await loadFit(root, params.id ?? '');
  if (!r) return;
  const f = r.fit;
  const picks = r.recommendation.picks as FullPick[];
  const best = picks[0];

  const pc = session().priceClass;
  const hero = tierHero(r, pc && pc !== 'any' ? pc : classOf(bestDart(r)?.variant.priceUsd ?? null));

  const su = f.setup;
  const s0 = session();
  const setup = h(
    'p',
    null,
    t(s0.gift ? 'r.setup.line.gift' : 'r.setup.line', {
      shaft: t(k(`r.setup.${su.shaft}`)),
      flight: t(k(`r.setup.${su.flight}`)),
    }),
  );
  const twin = r.proTwin;
  const share = resultShare(r);
  const v = best?.variant;
  const copyBtn = h('button', { class: 'btn ghost block', type: 'button' }, t('r.share'));
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      softSwap(copyBtn, t('r.copied'));
    } catch {
      /* clipboard blocked: the address bar still has the link */
    }
  });

  // Scanned without a card, or not scanned at all (this visit, for yourself): say so first, with
  // the way to a precise result.
  const code = (c: string) => f.reasons.some((x) => x.code === c);
  const noScan = !r.measurements && !s0.gift && !!s0.answers;
  const unscaled =
    noScan || code('hand_unscaled') || code('hand_unscaled_height')
      ? h(
          'p',
          { class: 'unscaled-hint', role: 'note' },
          t(code('hand_unscaled_height') || code('hand_from_height') ? 'r.unscaled' : 'r.unscaled.avg'),
          ' ',
          noScan
            ? h('a', { href: '#/scan' }, t('r.noscan.again'))
            : h('a', { href: '#/scan?card=1' }, t('r.unscaled.again')),
        )
      : null;
  const parts: Array<HTMLElement | null> = [
    unscaled,
    hero ??
      (v && best
        ? h(
            'section',
            { class: 'r-hero' },
            h('h1', null, dartName(v)),
            productMedia(f, v),
            fitNotes(best, f.barrel, !!s0.gift),
            h(
              'div',
              { class: 'specs3' },
              spec(num(v.weightG), 'g', t('fit.r.weight')),
              spec(num(v.lengthMm), 'mm', t('fit.r.length')),
              spec(num(v.diameterMm, 1), 'mm', t('fit.r.diameter')),
            ),
            h(
              'div',
              { class: 'offers' },
              ...best.offers.slice(0, 2).map((o, i) => offerLink(o, r.id, i === 0)),
            ),
          )
        : h(
            'section',
            { class: 'r-hero' },
            h('h1', null, t('r.title')),
            h('p', { class: 'callout' }, t('r.none', { tip: t(k(`q.tip.${f.tip}`)) })),
          )),
    // Share first, then the pro (owner, 18 Nov); for a gift request it is the send-back box.
    share ? shareBox(share) : null,
    twin
      ? h(
          'a',
          {
            class: 'twin twin-link has-art',
            href: `#/fit/${r.id ?? 'local'}/pro`,
            'aria-labelledby': 'twin-name',
          },
          proPortrait(twin.pro, { credit: 'text' }),
          h('p', { class: 'kicker' }, t('r.twin')),
          h('h2', { id: 'twin-name' }, twin.pro.name),
          h('p', null, `${dartName(twin.scored.variant)} ${num(twin.scored.variant.weightG)} g`),
          h('span', { class: 'twin-more' }, t('pm.open')),
        )
      : null,
    picks.length > 1
      ? h(
          'section',
          { class: 'stack' },
          h('h2', null, t('r.alts.title')),
          h('div', { class: 'rail' }, ...picks.slice(1).map((p) => altCard(r, p))),
        )
      : null,
    // Shaft and flight: one tip in plain words (owner, 21 Nov: no expanders; 22 Dec: no spec tiles).
    h('section', { class: 'stack r-setup' }, h('h2', null, t('r.setup.title')), setup),
    partnerBanner(),
    // Keep me posted: at the end of the result.
    alertSignup(r.id === 'local' ? saveAgain : (r.id ?? undefined), {
      saved: !!r.saved,
      justConfirmed: query?.get('alerts') === '1',
    }),
    h(
      'section',
      { class: 'r-actions' },
      DEMO ? null : copyBtn,
      h('a', { class: 'btn ghost block', href: '#/' }, t('r.again')),
      // The commission line is in the footer; here only how we rank.
      h('p', { class: 'disclosure' }, h('a', { href: HOW_LINK[getLang()] }, t('r.method'))),
    ),
  ];
  root.append(...parts.filter((x): x is HTMLElement => x !== null));
}
