/**
 * The landing hero, as one short film: a hand is scanned, measurement lines are drawn on it, the
 * measurements become the ideal barrel, three real barrels slide over it (each pausing to show how
 * well it fits), the last is the best match, and it ends on the shop cards: the best match, then
 * the other price classes pushing up beneath it.
 *
 * Every number is real: the engine fits the hand, the barrels are catalogue darts and the
 * percentages are the engine's own match split (shape, style, total), as on the result page.
 */
import { boardSvg, checkout, hitPoint } from '../draw/checkout';
import {
  fit,
  matchBreakdown,
  radiusAt,
  scoreVariant,
  priceTiers,
  proTwin,
  recommend,
  tierBoundsUsd,
  type Silhouette,
  type Answers,
  type Fit,
  type ScoredVariant,
  type Variant,
} from '@dartfit/engine';
import { handArt, templateHand, type MmPoint } from '../draw/art';
import { realBarrel } from '../draw/real-barrel';
import { SKIN_TONES } from '../draw/skin-tones';
import { h } from '../h';
import { pros, variants } from '../api';
import { num, t } from '../i18n';
import { priceBand } from '../money';
import { photoUrl } from '../media';
import { variantArt } from '../score';
import { dartName } from './words';
import { quizDart } from './quiz-dart';
import { proPortrait } from '../draw/pro-photo';
import type { GripShot } from './grip-shot';

const SVG = 'http://www.w3.org/2000/svg';
const s = (tag: string, attrs: Record<string, string | number> = {}, text?: string) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text) el.textContent = text;
  return el;
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Cast {
  hand: {
    lengthMm: number;
    length: number;
    knuckles: number;
    index: number;
    points: MmPoint[];
    tone: number;
  };
  ideal: Silhouette & { massG: number };
  barrels: Array<{ v: Variant; shape: Silhouette; m: Split }>;
  /** The price classes for the closing shot: the best match first, then the others. */
  options: Array<{ tier: Tier; v: Variant; m: Split; best: boolean }>;
  /** The answers the film fills in (hold, grip) and the live dart shows (fingers, throw). */
  who: Who;
  /** The pro whose dart is closest to this fit ("throws the same type"). */
  twin: { id: string; name: string; country: string } | null;
}
/** The answers the film shows. */
export type Who = Pick<Answers, 'hold' | 'fingers' | 'throwStyle' | 'gripFeel'>;
export type Tier = 'budget' | 'standard' | 'premium';
/** The engine's match split for one dart, in %: shape (weight, length, thickness), style, total. */
type Split = { shape: number; style: number; total: number };

/** Shape | style | total, the same three columns as the result page. */
function splitRow(m: Split, cls = 'hs-split') {
  const col = (label: string, v: number, key: keyof Split) =>
    h('span', { class: `hs-s hs-s-${key}` }, h('small', null, label), h('b', { 'data-k': key }, `${v}%`));
  return h(
    'span',
    { class: `${cls} hs-split` },
    col(t('r.split.shape'), m.shape, 'shape'),
    col(t('r.split.style'), m.style, 'style'),
    col(t('r.split.total'), m.total, 'total'),
  );
}
const TIERS: Tier[] = ['budget', 'standard', 'premium'];

/** A thrower for one round of the hero film: a plausible hand and how they hold and throw. */
interface Thrower extends Who {
  lengthMm: number;
  hold: 'front' | 'middle' | 'rear';
  fingers: 3 | 4;
  throwStyle: 'flat' | 'arc' | 'unsure';
  gripFeel: 2 | 3 | 4;
  /** Skin tone of the drawn hand, an index into SKIN_TONES. */
  tone: number;
  /** Finger length relative to the palm: below 1 is stubby, above 1 is slender. */
  fingerScale: number;
}
const FIRST: Thrower = {
  lengthMm: 186,
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  gripFeel: 3,
  tone: 1,
  fingerScale: 1,
};
const pickOne = <T>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]!;
/** Adult hand lengths cluster around 188 mm (about ±9 mm); clipped to 168–206. */
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
function randomThrower(): Thrower {
  const g = gauss();
  return {
    lengthMm: Math.round(Math.min(206, Math.max(168, 188 + 9 * g))),
    hold: pickOne(['front', 'middle', 'middle', 'rear'] as const),
    fingers: pickOne([3, 3, 4] as const),
    throwStyle: pickOne(['flat', 'arc', 'unsure'] as const),
    gripFeel: pickOne([2, 3, 3, 4] as const),
    tone: Math.floor(Math.random() * SKIN_TONES.length),
    // Finger-to-palm proportion varies about ±7.5% between adults (handShape.ratioCv); this scale moves it
    // by fk^1.5, so ±4% here; clipped to ±8%.
    fingerScale: Math.min(1.08, Math.max(0.92, 1 + 0.04 * gauss())),
  };
}

/** Stretch or shorten each finger from its knuckle (the thumb from its base) by k. */
function fingersScaled(p: MmPoint[], k: number): MmPoint[] {
  const out = p.map((q) => ({ ...q }));
  for (const chain of [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16],
    [17, 18, 19, 20],
  ]) {
    const base = p[chain[0]!]!;
    for (const i of chain.slice(1))
      out[i] = { x: base.x + (p[i]!.x - base.x) * k, y: base.y + (p[i]!.y - base.y) * k };
  }
  return out;
}

/** The hand, the ideal and three darts in rising order of fit; the last is the engine's pick. */
function cast(pool: Variant[], who: Thrower = FIRST): Cast | null {
  // The engine gets real-scale measurements (reference proportions, as a scan would measure them);
  // the drawing gets the same finger proportion, so a stubby hand looks stubby.
  const fk = who.fingerScale;
  const size = who.lengthMm / 185;
  const ref = { palm: 78, middle: 85, index: 78, span: 120 };
  const m = {
    handLengthMm: Math.round(who.lengthMm * (0.55 + 0.45 * fk)),
    palmWidthMm: Number((ref.palm * size * Math.sqrt(1 / fk)).toFixed(1)),
    indexLengthMm: Number((ref.index * size * fk).toFixed(1)),
    middleLengthMm: Number((ref.middle * size * fk).toFixed(1)),
    thumbIndexSpanMm: Number((ref.span * size * fk).toFixed(1)),
    spreadMm: 1,
    samples: 18,
    calibrated: false,
  };
  const points = fingersScaled(templateHand(who.lengthMm), fk);
  const hand = {
    lengthMm: who.lengthMm,
    length: m.handLengthMm,
    knuckles: m.palmWidthMm,
    index: m.indexLengthMm,
    points,
    tone: who.tone,
  };
  const f = fit(m, {
    tip: 'steel',
    hold: who.hold,
    fingers: who.fingers,
    throwStyle: who.throwStyle,
    moisture: 'normal',
    gripFeel: who.gripFeel,
    thickness: 'auto',
  });
  return castFor(f, pool, hand, who);
}

/**
 * The story for one fit: three barrels in rising order of total (two near misses from other brands,
 * then the best match) and the price-class cards. `pinned` takes the best match and price classes
 * from a real result, so the film ends on exactly what the result page shows.
 */
export function castFor(
  f: Fit,
  pool: Variant[],
  hand: Cast['hand'],
  who: Who,
  pinned?: { best: ScoredVariant; tiers: Partial<Record<Tier, ScoredVariant | null>> },
  /** How many darts come before the best match in the carousel. */
  misses = 2,
): Cast | null {
  const split = (sv: ScoredVariant): Split => {
    const b = matchBreakdown(sv);
    return { shape: b.shape.pct, style: b.style.pct, total: b.total };
  };
  const scored = pool.map((v) => ({ v, shape: realBarrel(v), m: split(scoreVariant(f, v)) }));
  const byId = new Map(scored.map((x) => [x.v.id, x]));
  const bounds = tierBoundsUsd();
  const tierOf = (v: Variant): Tier =>
    (v.priceUsd ?? 0) <= bounds.budgetMaxUsd
      ? 'budget'
      : (v.priceUsd ?? 0) <= bounds.standardMaxUsd
        ? 'standard'
        : 'premium';
  let best: (typeof scored)[number] | undefined;
  let tierPicks: Array<(typeof scored)[number]>;
  if (pinned) {
    const v = pinned.best.variant;
    best = { v, shape: realBarrel(v), m: split(pinned.best) };
    tierPicks = TIERS.map((k) => pinned.tiers[k])
      .filter((x): x is ScoredVariant => !!x)
      .map((x) => ({ v: x.variant, shape: realBarrel(x.variant), m: split(x) }));
  } else {
    // One dart per price class, plus the engine's overall pick.
    const tiers = priceTiers(f, pool, bounds);
    const topId = recommend(f, pool).picks[0]?.variant.id;
    tierPicks = TIERS.map((k) => tiers[k] && byId.get(tiers[k]!.variant.id)).filter(
      (x): x is (typeof scored)[number] => !!x,
    );
    const candidates = [...(topId && byId.get(topId) ? [byId.get(topId)!] : []), ...tierPicks];
    // The film ranks by the % it shows, so the numbers only ever go down as the cards push up.
    best = [...candidates, ...(candidates.length ? [] : scored)].sort((a, b) => b.m.total - a.m.total)[0];
  }
  if (!best) return null;
  const top = best;
  // Near misses from other brands, rising towards the best: a clear miss first, a close one last.
  const used = new Set([top.v.id]);
  const brands = [top.v.brand];
  const ladder: Array<(typeof scored)[number]> = [];
  for (let i = 0; i < misses; i++) {
    const target = top.m.total - 24 + (18 * i) / Math.max(1, misses - 1);
    const pickFrom = (avoidBrands: boolean) =>
      scored
        .filter(
          (x) =>
            !used.has(x.v.id) &&
            x.m.total < top.m.total - 3 &&
            (!avoidBrands || !brands.includes(x.v.brand)) &&
            (ladder.length === 0 || x.m.total >= ladder[ladder.length - 1]!.m.total),
        )
        .sort((a, b) => Math.abs(a.m.total - target) - Math.abs(b.m.total - target))[0];
    const next = pickFrom(true) ?? pickFrom(false);
    if (!next) break;
    ladder.push(next);
    used.add(next.v.id);
    brands.push(next.v.brand);
  }
  if (ladder.length < Math.min(2, misses)) return null;
  const bestTier = tierOf(top.v);
  const others = tierPicks
    .filter((x) => tierOf(x.v) !== bestTier && x.v.id !== top.v.id)
    .map((x) => ({ tier: tierOf(x.v), v: x.v, m: x.m, best: false }))
    .sort((a, b) => b.m.total - a.m.total);
  return {
    hand,
    ideal: { ...f.barrel },
    barrels: [...ladder, top],
    options: [{ tier: bestTier, v: top.v, m: top.m, best: true }, ...others],
    who,
    twin: ((p) => (p ? { id: p.id, name: p.name, country: p.country } : null))(
      proTwin(f, pros(), variants())?.pro,
    ),
  };
}

// Model drawing: 1 mm = K units, point on the left, barrel from X0.
const K = 4.4;
const X0 = 54;
const CY = 52;
/** Your ideal dart as SVG path data in the film's model coordinates (viewBox 0 0 320 112, the
 *  barrel on y 34…70): point, barrel and shaft. The share picture draws it the same way. */
export function idealDartPaths(b: Silhouette): { point: string; barrel: string; shaft: string } {
  const end = X0 + b.lengthMm * K;
  return {
    point: `M14,${CY}L${X0},${CY - 2.6}L${X0},${CY + 2.6}Z`,
    barrel: outline(b),
    shaft: `M${end},${CY - 4}H300V${CY + 4}H${end}Z`,
  };
}

function outline(b: Silhouette) {
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const u = i / 64;
    const r = (b.diameterMm / 2) * K * radiusAt(b.profile, u);
    const x = (X0 + u * b.lengthMm * K).toFixed(1);
    top.push(`${x},${(CY - r).toFixed(1)}`);
    bottom.push(`${x},${(CY + r).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bottom.reverse().join('L')}Z`;
}

function handLayer(c: Cast) {
  const art = handArt({ points: c.hand.points, lengthMm: c.hand.lengthMm, dots: true, className: 'scan' });
  // A different person each round, so a different skin tone too.
  const [skin, hi, shade, nail] = SKIN_TONES[c.hand.tone % SKIN_TONES.length]!;
  (art as unknown as HTMLElement).style.cssText =
    `--skin:${skin};--skin-hi:${hi};--skin-shade:${shade};--nail:${nail}`;
  const vb = art.getAttribute('viewBox')!;
  const p = c.hand.points;
  const over = s('svg', { viewBox: vb, class: 'hs-measure', 'aria-hidden': 'true' });
  const xs = p.map((q) => q.x);
  const rx = Math.max(...xs) + 12;
  const line = (d: string, cls = 'hs-line') => s('path', { d, class: cls, pathLength: 1 });
  const label = (x: number, y: number, text: string, anchor = 'start') =>
    s('text', { x, y, class: 'hs-label', 'text-anchor': anchor }, text);
  const mm = (v: number) => `${num(v, 0)} mm`;
  const groups = [
    // Hand length: a ruler beside the hand, wrist to middle fingertip.
    s('g', { class: 'hs-m' }),
    // Knuckle width.
    s('g', { class: 'hs-m' }),
    // Index finger.
    s('g', { class: 'hs-m' }),
  ];
  groups[0]!.append(
    line(
      `M${rx},${p[0]!.y}L${rx},${p[12]!.y}M${rx - 4},${p[0]!.y}L${rx + 4},${p[0]!.y}M${rx - 4},${p[12]!.y}L${rx + 4},${p[12]!.y}`,
    ),
    (() => {
      // Written along the ruler so it never runs off the edge.
      const y = (p[0]!.y + p[12]!.y) / 2;
      const el = label(rx + 10, y, mm(c.hand.length), 'middle');
      el.setAttribute('transform', `rotate(90 ${rx + 10} ${y})`);
      return el;
    })(),
  );
  groups[1]!.append(
    line(`M${p[5]!.x},${p[5]!.y}L${p[17]!.x},${p[17]!.y}`),
    label((p[5]!.x + p[17]!.x) / 2, Math.max(p[5]!.y, p[17]!.y) + 14, mm(c.hand.knuckles), 'middle'),
  );
  groups[2]!.append(
    // The index finger is traced but not labelled: two numbers on the hand are enough.
    line(`M${p[5]!.x},${p[5]!.y}L${p[6]!.x},${p[6]!.y}L${p[7]!.x},${p[7]!.y}L${p[8]!.x},${p[8]!.y}`),
  );
  over.append(...groups);
  const layer = h('div', { class: 'hs-hand' }, art, over, h('div', { class: 'hs-beam' }));
  return { layer, groups };
}

function modelLayer(c: Cast) {
  const svg = s('svg', {
    viewBox: '0 0 320 112',
    class: 'hs-model',
    role: 'img',
    'aria-label': t('hs.aria'),
  });
  const idealEnd = X0 + c.ideal.lengthMm * K;
  const point = s('path', { d: `M14,${CY}L${X0},${CY - 2.6}L${X0},${CY + 2.6}Z`, class: 'hs-point' });
  const shaft = s('rect', {
    x: idealEnd,
    y: CY - 4,
    width: 300 - idealEnd,
    height: 8,
    rx: 2,
    class: 'hs-shaft',
  });
  const ideal = s('path', { d: outline(c.ideal), class: 'hs-ideal', pathLength: 1 });
  const idealLabel = s(
    'text',
    { x: X0, y: 16, class: 'hs-ideal-label' },
    `${t('hs.ideal')} · ${num(c.ideal.lengthMm, 0)} mm · ${num(c.ideal.massG, 0)} g`,
  );
  const cands = c.barrels.map((b) => {
    const g = s('g', { class: 'hs-cand' });
    g.append(s('path', { d: outline(b.shape) }));
    return g;
  });
  svg.append(point, shaft, ideal, ...cands, idealLabel);
  return { svg, ideal, idealLabel, cands, shaft, point };
}

/**
 * The two questions, as the questionnaire asks them, with the same live dart: the film taps the
 * thrower's hold (the red spot moves) and slides the grip up to their answer (the knurling deepens).
 */
function askPanel(who: Who) {
  const live = quizDart();
  const now: Answers = {
    tip: 'steel',
    hold: 'middle',
    fingers: who.fingers,
    throwStyle: who.throwStyle,
    moisture: 'normal',
    gripFeel: 1,
    thickness: 'auto',
  };
  live.update(now, 'hold');
  const holds = (['front', 'middle', 'rear'] as const).map((k) =>
    h('span', { class: 'hs-opt' }, t(`q.hold.${k}`)),
  );
  const holdRow = h(
    'div',
    { class: 'hs-q' },
    h('span', { class: 'hs-q-title' }, t('q.hold')),
    h('span', { class: 'hs-q-opts' }, ...holds),
  );
  const fill = h('span', { class: 'hs-slider-fill' });
  const knob = h('span', { class: 'hs-slider-knob' }, '1');
  const gripRow = h(
    'div',
    { class: 'hs-q' },
    h('span', { class: 'hs-q-title' }, t('q.grip')),
    h('span', { class: 'hs-slider' }, fill, knob),
    h('span', { class: 'hs-q-ends' }, h('span', null, t('q.grip.1')), h('span', null, t('q.grip.5'))),
  );
  const setGrip = (g: number) => {
    const pct = ((g - 1) / 4) * 100;
    fill.style.cssText = `width:${pct}%`;
    knob.style.cssText = `left:${pct}%`;
    knob.textContent = String(g);
  };
  setGrip(1);

  async function run(wait: (ms: number) => Promise<unknown>, alive: () => boolean) {
    holdRow.classList.add('in');
    await wait(750);
    if (!alive()) return false;
    holds[['front', 'middle', 'rear'].indexOf(who.hold)]!.classList.add('on');
    now.hold = who.hold;
    live.update({ ...now }, 'hold');
    await wait(1050);
    if (!alive()) return false;
    gripRow.classList.add('in');
    live.update({ ...now }, 'gripFeel');
    await wait(650);
    for (let g = 2; g <= who.gripFeel; g++) {
      setGrip(g);
      now.gripFeel = g as Answers['gripFeel'];
      live.update({ ...now }, 'gripFeel');
      await wait(520);
      if (!alive()) return false;
    }
    gripRow.classList.add('done');
    await wait(1100);
    return alive();
  }

  return {
    box: h('div', { class: 'hs-askbox', 'aria-hidden': 'true' }, live.el, holdRow, gripRow),
    run,
  };
}

/**
 * The closing shot: the best match's card, then the other price classes pushing up beneath it.
 * In the player's own film a card is a button to that dart (`onCard`). On the home page the whole
 * film is one link to the scan, so there the cards are only pictures.
 */
function shopCards(c: Cast, onCard?: (tier: Tier) => void) {
  const cards = c.options.map((o) => {
    const src = photoUrl(o.v.modelId, 400);
    const eur = priceBand(o.v.priceUsd);
    // The drawing stands in when the shop photo doesn't load, never a broken-image icon.
    const img = src ? h('img', { src, alt: '', decoding: 'async' }) : null;
    img?.addEventListener('error', () => img.replaceWith(variantArt(o.v, 'hs-card-art')), { once: true });
    return h(
      onCard ? 'button' : 'div',
      {
        class: `hs-card${o.best ? ' best' : ' later'}`,
        // The film is hidden from screen readers (its result is announced, and a button follows it),
        // so its cards stay out of the tab order too.
        ...(onCard ? { type: 'button', tabindex: -1, onclick: () => onCard(o.tier) } : {}),
      },
      img ?? variantArt(o.v, 'hs-card-art'),
      h(
        'div',
        null,
        h(
          'span',
          { class: 'hs-card-top' },
          h('span', { class: `hs-tier tier-${o.tier}` }, t(`land.tier.${o.tier}`)),
        ),
        h('b', null, dartName(o.v)),
        h('span', { class: 'hs-card-meta' }, `${num(o.v.weightG)} g${eur ? ` · ${eur}` : ''}`),
        splitRow(o.m),
      ),
    );
  });
  return {
    box: h('div', { class: 'hs-cards' }, ...cards),
    later: cards.filter((x) => x.classList.contains('later')),
  };
}

/**
 * Build the hero and keep it running: the first round is an average hand, every round after that a
 * new plausible hand, grip and throw. Stops when the hero leaves the page. Null when the catalogue
 * cannot cast the story.
 */
export function heroScan(pool: Variant[]): HTMLElement | null {
  const first = cast(pool);
  if (!first) return null;
  const root = h('div', { class: 'hs', 'aria-label': t('hs.aria'), role: 'img' });
  void (async () => {
    let c: Cast = first;
    for (;;) {
      // The film opens on the ask too (owner, 22 Nov), then plays; every round still ends on it.
      const finished = await play(root, c, 'hero', c === first && !root.dataset.opened);
      root.dataset.opened = '1';
      if (!finished) return;
      await wait(2400);
      if (!root.isConnected) return;
      // The round ends on the ask: the film is a link to the scan (play() clears it next round).
      const tap = h('div', { class: 'hs-tap' }, h('span', { class: 'hs-tap-pill' }, t('hs.tap')));
      root.append(tap);
      requestAnimationFrame(() => tap.classList.add('on'));
      await wait(3400);
      if (!root.isConnected) return;
      root.classList.add('hs-out');
      await wait(450);
      let next: Cast | null = null;
      for (let i = 0; i < 6 && !next; i++) next = cast(pool, randomThrower());
      c = next ?? first;
      root.classList.remove('hs-out');
    }
  })();
  return root;
}

/**
 * The fitting screen's film: the same story as the hero, told once with the player's own hand,
 * answers and result. Resolves when the price cards have stacked. `onCard` hears a tap on a dart. `grip`: their
 * hand around their best dart, being worked out while the film starts; without it the film leaves that out.
 */
export function fitFilm(
  c: Cast,
  onCard?: (tier: Tier) => void,
  grip?: Promise<GripShot | null>,
): { el: HTMLElement; done: Promise<void> } {
  const root = h('div', { class: 'hs hs-fit', 'aria-hidden': 'true' });
  const done = (async () => {
    await new Promise((r) => requestAnimationFrame(r));
    await play(root, c, 'fit', false, onCard, grip);
  })();
  return { el: root, done };
}

/** A dartboard pops up, a dart lands in the bull, confetti. Total % on the board. */
function bullseye(total: number): HTMLElement {
  const board = s('svg', { viewBox: '-50 -50 100 100', class: 'bw-board' });
  // Rings out to in: double, outer single, treble, inner single, outer bull, bull.
  [
    [48, 'bw-black'],
    [46, 'bw-red'],
    [43, 'bw-cream'],
    [30, 'bw-green'],
    [27.5, 'bw-cream'],
    [8, 'bw-green'],
    [3.6, 'bw-red'],
  ].forEach(([r, cls]) => board.append(s('circle', { r: r!, class: String(cls) })));
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    board.append(
      s('line', {
        x1: 8 * Math.cos(a),
        y1: 8 * Math.sin(a),
        x2: 46 * Math.cos(a),
        y2: 46 * Math.sin(a),
        class: 'bw-wire',
      }),
    );
  }
  const dart = s('g', { class: 'bw-dart' });
  dart.append(
    s('path', { d: 'M0,0L10,-3L10,3Z', class: 'bw-tip' }),
    s('rect', { x: 10, y: -4, width: 22, height: 8, rx: 3, class: 'bw-barrel' }),
    s('rect', { x: 32, y: -1.6, width: 14, height: 3.2, class: 'bw-shaft' }),
    s('path', { d: 'M40,0L56,-13L62,-13L56,0L62,13L56,13Z', class: 'bw-flight' }),
  );
  board.append(dart);
  const confetti = h('div', { class: 'bw-confetti' });
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + Math.random() * 0.3;
    const d = 90 + Math.random() * 70;
    confetti.append(
      h('i', {
        style: `--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 30).toFixed(0)}px;--r:${Math.round(Math.random() * 540 - 270)}deg;--d:${(Math.random() * 0.25).toFixed(2)}s;--c:${['#e3122c', '#0a8f5a', '#ffffff', '#ffd23f'][i % 4]}`,
      }),
    );
  }
  return h(
    'div',
    { class: 'bw' },
    h('div', { class: 'bw-hit' }, board, confetti),
    h('b', { class: 'bw-word' }, t('fit.win')),
    h('span', { class: 'bw-total' }, t('fit.win.total', { n: total })),
  );
}

/**
 * The ending of your own film: darts land on a real board (on segments that add up to your match %,
 * a small nod for players who notice), then just the score: "95% match".
 */
function checkoutWin(total: number): { el: HTMLElement; ms: number } {
  const hits = checkout(total);
  if (!hits) return { el: bullseye(total), ms: 2300 };
  const board = boardSvg('bw-board bc-board');
  const tilt = hits.length === 1 ? [-8] : hits.length === 2 ? [-22, 6] : [-28, -8, 14];
  const step = 0.5;
  hits.forEach((hit, i) => {
    const [x, y] = hitPoint(hit);
    const d = 0.45 + i * step;
    const g = s('g', { class: 'bc-dart' });
    g.style.cssText = `--x:${x.toFixed(2)}px;--y:${y.toFixed(2)}px;--r:${tilt[i]}deg;animation-delay:${d}s,${(d + 0.4).toFixed(2)}s`;
    g.append(
      s('path', { d: 'M0,0L10,-2.6L10,2.6Z', class: 'bw-tip' }),
      s('rect', { x: 10, y: -3.4, width: 20, height: 6.8, rx: 2.6, class: 'bw-barrel' }),
      s('rect', { x: 30, y: -1.4, width: 12, height: 2.8, class: 'bw-shaft' }),
      s('path', { d: 'M37,0L51,-11L56,-11L51,0L56,11L51,11Z', class: 'bw-flight' }),
    );
    board.append(g);
  });
  const end = 0.45 + (hits.length - 1) * step + 0.5;
  const word = h('b', { class: 'bw-word' }, t('fit.win.total', { n: total }));
  word.style.cssText = `animation-delay:${end.toFixed(2)}s`;
  return {
    el: h('div', { class: 'bw bc' }, h('div', { class: 'bw-hit' }, board), word),
    ms: Math.round((end + 1.5) * 1000),
  };
}

/**
 * Lays out the film's ending once, from the cards' final place (layout positions, so nothing
 * jitters while things animate): the pro as large as fits, the ideal dart under them, and equal
 * gaps between the top of the frame, the pro, the dart and the cards.
 */
function layoutEnd(root: HTMLElement, box: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.hs-stage');
  const mbox = root.querySelector<HTMLElement>('.hs-modelbox');
  const svg = mbox?.querySelector<SVGSVGElement>('.hs-model');
  if (!stage || !mbox || !svg) return;
  const SCALE = 0.75;
  const GAP = 14;
  const OVERLAP = 22; // the name pill sits over the photo's lower edge
  const cardsTop = box.offsetTop;
  // The barrel's visible band in the model's viewBox (0 0 320 112) is about y 34…70.
  const k = (svg.clientWidth / 320) * SCALE;
  const dartH = 36 * k;
  const pill = root.querySelector<HTMLElement>('.hs-twin p')?.offsetHeight ?? 0;
  const size = Math.max(
    96,
    Math.min(stage.clientWidth * 0.62, cardsTop - 3 * GAP - dartH - (pill - OVERLAP)),
  );
  const proH = size + pill - OVERLAP;
  const gap = (cardsTop - proH - dartH) / 3;
  root.style.setProperty('--hs-pro-size', `${Math.round(size)}px`);
  root.style.setProperty('--hs-twin-top', `${Math.round(gap)}px`);
  root.style.setProperty('--hs-dart-shift', `${Math.round(2 * gap + proH - 34 * k - mbox.offsetTop)}px`);
}

/** How long the film waits for the hand, on top of the seconds it has been playing. */
const GRIP_PATIENCE_MS = 1200;

/** One round of the film. Resolves true when it reached the shop card, false when it should stop. */
async function play(
  root: HTMLElement,
  c: Cast,
  mode: 'hero' | 'fit' = 'hero',
  /** Open on "Tik hier om je eigen hand te meten" over the first frame before the round runs. */
  intro = false,
  onCard?: (tier: Tier) => void,
  grip?: Promise<GripShot | null>,
): Promise<boolean> {
  // The fitting screen tells the same story about you: "your hand", "your answers", "your best match".
  const label = (k: 'scan' | 'measure' | 'ask' | 'model' | 'best') =>
    mode === 'fit' ? t(`fit.s.${k}`) : t(`hs.step.${k}`);
  const { layer: hand, groups } = handLayer(c);
  const model = modelLayer(c);
  const step = h('span', { class: 'hs-step' });
  // The fit % sits right above the barrels, big enough to read while each one pauses.
  const chip = splitRow({ shape: 0, style: 0, total: 0 }, 'hs-chip');
  // The name of the dart on screen, big, under the barrels.
  const nameEl = h('p', { class: 'hs-name' });
  const setName = (i: number) => {
    const v = c.barrels[i]!.v;
    nameEl.replaceChildren(h('span', null, dartName(v)));
    nameEl.classList.remove('in');
    void nameEl.offsetWidth;
    nameEl.classList.add('in');
  };
  // The pro who throws the same type, shown with your best match.
  // Their player card drops in above the name (country colours and initials, not a likeness).
  const twinEl = c.twin
    ? h(
        'div',
        { class: 'hs-twin' },
        proPortrait(c.twin, { eager: true }),
        h('p', null, t('hs.twin', { name: c.twin.name })),
      )
    : null;
  const modelBox = h('div', { class: 'hs-modelbox' }, chip, model.svg, nameEl);
  const cards = shopCards(c, onCard);
  const ask = askPanel(c.who);
  root.replaceChildren(h('div', { class: 'hs-stage' }, hand, ask.box, modelBox, step, twinEl, cards.box));

  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alive = () => root.isConnected || !root.dataset.started;
  if (intro) {
    const tap = h('div', { class: 'hs-tap on' }, h('span', { class: 'hs-tap-pill' }, t('hs.tap')));
    root.append(tap);
    await wait(2800);
    if (!alive()) return false;
    tap.classList.remove('on');
    await wait(380);
    tap.remove();
  }
  const setStep = (text: string) => (step.textContent = text);
  const last = model.cands.length - 1;
  const cell = (key: keyof Split) => chip.querySelector<HTMLElement>(`[data-k="${key}"]`)!;
  const keys: Array<keyof Split> = ['shape', 'style', 'total'];
  const setSplit = (m: Split) => keys.forEach((key) => (cell(key).textContent = `${m[key]}%`));
  // All three numbers count up together.
  const count = async (to: Split, ms: number) => {
    const t0 = performance.now();
    for (;;) {
      const p = Math.min(1, (performance.now() - t0) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      keys.forEach((key) => (cell(key).textContent = `${Math.round(to[key] * e)}%`));
      if (p >= 1) break;
      await new Promise((r) => requestAnimationFrame(r));
    }
  };
  root.classList.remove('hs-build', 'hs-end', 'hs-stack', 'hs-twin-on', 'hs-gripped');

  if (still) {
    // Reduced motion: the end state, no film.
    root.classList.add('hs-build', 'hs-end', 'hs-stack');
    cards.later.forEach((x) => x.classList.add('in'));
    groups.forEach((g) => g.classList.add('on'));
    chip.classList.add('on');
    model.cands.forEach((g, i) => g.classList.toggle('on', i === last));
    setName(last);
    setSplit(c.barrels[last]!.m);
    chip.classList.add('best');
    if (twinEl) {
      root.classList.add('hs-twin-on');
      layoutEnd(root, cards.box);
    }
    setStep(label('best'));
    return false;
  }
  root.dataset.started = '1';

  // The hero tells the whole story; after the questionnaire the player has just done all that,
  // so their film starts at their ideal dart and spends its time on the score carousel.
  if (mode === 'hero') {
    // 1. Scan the hand.
    setStep(label('scan'));
    hand.classList.add('scanning');
    await wait(1500);
    if (!alive()) return false;
    // 2. Draw the measurements one by one.
    setStep(label('measure'));
    for (const g of groups) {
      g.classList.add('on');
      await wait(520);
      if (!alive()) return false;
    }
    await wait(400);
    // 3. Two questions get answered: where you hold it, and how much grip (knurling).
    setStep(label('ask'));
    root.classList.add('hs-ask');
    if (!(await ask.run(wait, alive))) return false;
    await wait(200);
    root.classList.remove('hs-ask');
  }
  // 4. The measurements and answers become the ideal barrel.
  setStep(label('model'));
  root.classList.add('hs-build');
  await wait(mode === 'fit' ? 900 : 1300);
  if (!alive()) return false;
  // 5. Real barrels over the ideal, each pausing to show the fit.
  const fast = mode === 'fit';
  chip.classList.add('on');
  for (let i = 0; i <= last; i++) {
    setStep(t('hs.step.compare'));
    const g = model.cands[i]!;
    g.classList.add('on');
    setName(i);
    // How well your own best dart fits, the darts on the board will say.
    const secret = fast && i === last;
    if (secret) chip.classList.remove('on');
    await g.animate([{ transform: 'translateX(320px)' }, { transform: 'translateX(0)' }], {
      duration: fast ? 420 : 520,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    }).finished;
    if (!alive()) return false;
    if (!secret) await count(c.barrels[i]!.m, fast ? 420 : 520);
    await wait(i === last ? 500 : fast ? 650 : 900);
    if (!alive()) return false;
    if (i < last) {
      await g.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-320px)' }], {
        duration: fast ? 320 : 380,
        easing: 'cubic-bezier(0.6, 0, 0.8, 0.2)',
      }).finished;
      g.classList.remove('on');
    }
  }
  chip.classList.add('best');
  setStep(label('best'));
  await wait(900);
  if (!alive()) return false;
  // Your own fit gets a moment: your hand closes around the dart and throws it, and the darts on the board say
  // how well it fits.
  if (mode === 'fit') {
    const stage = root.querySelector<HTMLElement>('.hs-stage')!;
    // On a slow phone the hand isn't ready yet: a moment's patience, then on without it.
    const shot = grip ? await Promise.race([grip, wait(GRIP_PATIENCE_MS).then(() => null)]) : null;
    if (!alive()) return false;
    const thrown = shot?.build(stage) ?? false;
    if (thrown) {
      setStep(t('fit.s.grip'));
      root.classList.add('hs-gripped');
      await shot!.play(alive);
      if (!alive()) return (shot!.end(), false);
    }
    const { el: win, ms } = checkoutWin(c.barrels[last]!.m.total);
    stage.append(win);
    if (thrown) shot!.end();
    setStep(label('best'));
    await wait(ms);
    win.classList.add('out');
    await wait(350);
    win.remove();
    if (!alive()) return false;
  }
  // 5. Into the shop card, then the other price classes push up beneath it.
  // The final layout from the start, so nothing travels: your dart's card where it stays (the
  // other price classes keep their room below it), the ideal dart above it.
  root.classList.remove('hs-gripped');
  root.classList.add('hs-end', 'hs-stack');
  layoutEnd(root, cards.box);
  await wait(1000);
  if (!alive()) return false;
  // Then the pro who throws the same type, right where they stay.
  if (twinEl) {
    root.classList.add('hs-twin-on');
    await wait(1700);
    if (!alive()) return false;
  }
  for (const x of cards.later) {
    x.classList.add('in');
    await wait(700);
    if (!alive()) return false;
  }
  return true;
}
