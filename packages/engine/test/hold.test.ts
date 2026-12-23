import { describe, expect, it } from 'vitest';
import {
  config,
  dartBody,
  feltGrip,
  fingersOnVariant,
  fit,
  holdDartBody,
  holdMiddle,
  playerHold,
  scoreVariant,
  type Variant,
} from '../src/index.js';
import { baseAnswers, hand, photoOf } from './helpers.js';

const barrel = (lengthMm: number, cogFrac = 0.49, massG = 23) => ({ massG, lengthMm, cogFrac });
const held = (fingers: 2 | 3 | 4, place: 'front' | 'middle' | 'rear', b = barrel(48), size = 185) =>
  holdDartBody(playerHold(hand(size), fingers, place, 38), dartBody(b, 38), b.lengthMm);

describe('the whole dart', () => {
  it('balances a little behind the middle of its barrel, because of the shaft and the flight', () => {
    const d = dartBody(barrel(48, 0.5), 38);
    expect(d.balanceMm).toBeGreaterThan(24.5);
    expect(d.balanceMm).toBeLessThan(28);
    // Barrel with point, a shaft of about a gram and a flight.
    expect(d.massG).toBeCloseTo(23 + 38 * config.hold.parts.shaftGPerMm + config.hold.parts.flightG, 5);
  });
  it('is harder to turn when the barrel is longer', () => {
    expect(dartBody(barrel(54), 38).inertia).toBeGreaterThan(dartBody(barrel(42), 38).inertia * 1.15);
  });
});

describe('the dart in the hand', () => {
  it('lies on wider fingers further apart', () => {
    const [small, big] = [165, 208].map((s) => playerHold(hand(s), 4, 'middle', 38));
    expect(big!.halfMm / small!.halfMm).toBeCloseTo(208 / 165, 1);
    expect(small!.at).toHaveLength(3);
    // The middle of the outer edges, not of the fingertips, is the middle of the grip.
    expect(Math.abs(small!.at[0]! + small!.at[2]!)).toBeLessThan(1);
  });
  it('keeps every finger on the barrel wherever it is held', () => {
    for (const place of ['front', 'middle', 'rear'] as const)
      for (const half of [8, 14, 22]) {
        const mid = holdMiddle(place, half, 46);
        expect(mid - half).toBeGreaterThanOrEqual(0);
        expect(mid + half).toBeLessThanOrEqual(46);
      }
    // A hand wider than the barrel lies over its middle, and says so.
    expect(holdMiddle('front', 25, 40)).toBe(20);
    expect(held(4, 'middle', barrel(36), 205).overMm).toBeGreaterThan(5);
  });
  it('turns most at release when two fingers hold it far from its balance point', () => {
    expect(held(2, 'front').between).toBe(false);
    expect(held(2, 'front').offMm).toBeGreaterThan(8);
    expect(held(2, 'rear').offMm).toBeLessThan(-4);
    expect(held(2, 'middle').between).toBe(true);
    expect(held(2, 'front').wobble).toBeGreaterThan(held(2, 'middle').wobble * 3);
  });
  it('leaves room for the balance point with three or four fingers', () => {
    for (const fingers of [3, 4] as const)
      for (const place of ['front', 'middle', 'rear'] as const)
        expect(held(fingers, place).between).toBe(true);
  });
  it('doesn’t depend on which way round the dart is described: ahead and behind are mirror images', () => {
    const h = playerHold(hand(185), 2, 'middle', 38);
    const body = (offMm: number) => ({ massG: 24, balanceMm: 24 + offMm, inertia: 10000 });
    expect(holdDartBody(h, body(6), 48).wobble).toBe(holdDartBody(h, body(-6), 48).wobble);
  });
});

describe('the match', () => {
  const v = (o: Partial<Variant> = {}): Variant => ({
    id: 'x-23',
    modelId: 'x',
    brand: 'X',
    model: 'X',
    tip: 'steel',
    weightG: 23,
    lengthMm: 48,
    diameterMm: 6.8,
    shape: 'straight',
    balance: 'centre',
    gripIntensity: 3,
    tungstenPct: 90,
    priceUsd: 60,
    sourceUrl: 'https://example.com',
    ...o,
  });
  it('prefers the dart that balances nearer to the fingers, all else equal', () => {
    const f = fit(hand(185), { ...baseAnswers, fingers: 2, hold: 'front' });
    const [near, far] = [0.45, 0.55].map((cogFrac) => scoreVariant(f, v({ cogFrac })).cost);
    expect(near!).toBeLessThan(far!);
  });
  // The player's own ideal barrel, with a photo: what is different under the fingers is all that counts.
  const made = (f: ReturnType<typeof fit>, o: Partial<Variant> = {}) =>
    v({
      weightG: f.barrel.massG,
      lengthMm: f.barrel.lengthMm,
      diameterMm: f.barrel.diameterMm,
      gripIntensity: Math.round(f.grip.mu),
      shape: f.barrel.shape,
      photo: photoOf(f.barrel.profile),
      ...o,
    });
  const smoothNose = (t: number) => (t < 0.35 ? 0 : 1);
  it('minds a smooth nose when the fingers are there, and not when they are at the back', () => {
    const cost = (hold: 'front' | 'rear') => {
      const f = fit(hand(185), { ...baseAnswers, hold, gripFeel: 4 });
      const [cut, smooth] = [undefined, smoothNose].map(
        (g) => scoreVariant(f, made(f, { photo: photoOf(f.barrel.profile, g) })).cost,
      );
      return smooth! - cut!;
    };
    expect(cost('front')).toBeGreaterThan(1);
    expect(cost('rear')).toBeLessThan(0.05);
  });
  it('feels the thickness where the fingers are, not at the thickest place', () => {
    const f = fit(hand(185), baseAnswers);
    const dip = made(f);
    // As thick as the ideal at both ends, 15% thinner in the middle: the shop lists the same size.
    const waist = { ...dip, photo: { ...dip.photo!, o: '/'.repeat(12) + 'w'.repeat(16) + '/'.repeat(12) } };
    const term = (x: Variant) => scoreVariant(f, x).checks.find((c) => c.dim === 'diameter')!.term;
    expect(term(waist)).toBeGreaterThan(term(dip) + 0.5);
  });
  it('lets the size of the hand decide which part of the barrel is felt', () => {
    const cutBack = v({ photo: { o: '/'.repeat(40), g: 'A'.repeat(9) + '/'.repeat(31) } });
    const cut = (size: number) =>
      fingersOnVariant(playerHold(hand(size), 4, 'middle', 38), cutBack).map((x) => x.cut!);
    // The ring finger of a big hand reaches the smooth nose; that of a small hand is only half on it.
    expect(Math.min(...cut(210))).toBeLessThan(Math.min(...cut(160)) - 0.1);
  });
  it('calls smooth metal smooth, however sharp the shop says the dart is', () => {
    expect(feltGrip(5, 0)).toBe(1);
    expect(feltGrip(5, 1)).toBe(5);
    expect(feltGrip(1, 0.3)).toBe(1);
  });
  it('doesn’t reward a dart for having no photo', () => {
    const f = fit(hand(185), baseAnswers);
    expect(scoreVariant(f, made(f, { photo: null })).cost).toBeGreaterThan(
      scoreVariant(f, made(f)).cost + 0.5,
    );
  });
  it('still scores against a fit from before it knew the grip', () => {
    const { hold: _hold, ...old } = fit(hand(185), baseAnswers);
    expect(Number.isFinite(scoreVariant(old, v()).cost)).toBe(true);
  });
});
