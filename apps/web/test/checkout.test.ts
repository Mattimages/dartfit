import { describe, expect, it } from 'vitest';
import { checkout, hitLabel, hitValue } from '../src/draw/checkout';

/** Fewest darts that can finish `n` on a double, by trying everything. */
function fewest(n: number): number | null {
  const doubles = [...Array.from({ length: 20 }, (_, i) => 2 * (i + 1)), 50];
  const any = [
    ...new Set([1, 2, 3].flatMap((m) => Array.from({ length: 20 }, (_, i) => m * (i + 1)))),
  ].concat(25, 50);
  if (doubles.includes(n)) return 1;
  if (doubles.some((d) => any.includes(n - d))) return 2;
  if (doubles.some((d) => any.some((a) => any.includes(n - d - a)))) return 3;
  return null;
}

describe('checkout chart', () => {
  it('gives a route that adds up, ends on a double and takes the fewest darts, for every score', () => {
    for (let n = 2; n <= 170; n++) {
      const hits = checkout(n);
      expect(hits?.length ?? null, `darts for ${n}`).toBe(fewest(n));
      if (!hits) continue;
      expect(
        hits.reduce((sum, h) => sum + hitValue(h), 0),
        `sum of ${n}`,
      ).toBe(n);
      expect(hits.at(-1)!.m, `last dart of ${n}`).toBe(2);
    }
    expect([1, 159, 162, 163, 165, 166, 168, 169, 171].map(checkout)).toEqual(Array(9).fill(null));
  });

  it('goes the way players go', () => {
    const route = (n: number) => checkout(n)!.map(hitLabel).join(' ');
    expect([170, 150, 144, 120, 110, 98, 60, 52, 50, 40, 32, 3].map(route)).toEqual([
      'T20 T20 Bull',
      'T20 T18 D18',
      'T20 T20 D12',
      'T20 20 D20',
      'T20 Bull',
      'T20 D19',
      '20 D20',
      '12 D20',
      'Bull',
      'D20',
      'D16',
      '1 D1',
    ]);
    // Never a treble where a single scores the same.
    for (let n = 2; n <= 170; n++)
      for (const h of checkout(n) ?? []) expect(h.m === 3 && h.n <= 6).toBe(false);
  });
});
