import { describe, expect, it } from 'vitest';
import {
  config,
  dartBody,
  fit,
  holdDartBody,
  holdMiddle,
  playerHold,
  scoreVariant,
  type Variant,
} from '../src/index.js';
import { baseAnswers, hand } from './helpers.js';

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
    const f = fit(hand(185), { ...baseAnswers, fingers: 3, hold: 'front' });
    const far = scoreVariant(f, v({ cogFrac: 0.6 })).cost;
    expect(scoreVariant(f, v({ cogFrac: 0.45 })).cost).toBeLessThan(far);
  });
  it('never sends two fingers to the front or the back of the barrel (owner, 23 Dec)', () => {
    const middle = fit(hand(185), { ...baseAnswers, fingers: 2, hold: 'middle' });
    expect(middle.hold!.asked).toBeUndefined();
    for (const place of ['front', 'rear'] as const) {
      const f = fit(hand(185), { ...baseAnswers, fingers: 2, hold: place });
      expect(f.hold).toEqual({ ...middle.hold, asked: place });
      expect(f.barrel).toEqual(middle.barrel);
      expect(f.preferredBalance).toBe('centre');
      expect(fit(hand(185), { ...baseAnswers, fingers: 3, hold: place }).hold!.place).toBe(place);
    }
  });
  it('still scores against a fit from before it knew the grip', () => {
    const { hold: _hold, ...old } = fit(hand(185), baseAnswers);
    expect(Number.isFinite(scoreVariant(old, v()).cost)).toBe(true);
  });
});
