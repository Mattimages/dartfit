import { describe, expect, it } from 'vitest';
import type { Dims, Landmark } from '@dartfit/engine';
import { GuidedScan, LOOKS_TOTAL, pointing, turnOf, type Look } from '../src/scan/turn';
import sweeps from './sweeps.json' with { type: 'json' };

// The hand model's own answers to one rendered hand, turned from left to right (scripts/scan-bench, `sweeps`).
const [W, H] = [540, 960];
const scans = sweeps.map((s) => ({
  mirror: s.mirror,
  frames: s.frames.map((f) => ({
    // In a mirror the hand turns the other way.
    turn: s.mirror ? -f.turn : f.turn,
    lm: f.lm.map(([x, y, z]) => ({ x: x!, y: y!, z: z! })) as Landmark[],
  })),
}));
const same = (d: Dims) => d;
const ratio = (g: GuidedScan) => {
  const m = g.result(same);
  return m.middleLengthMm / m.palmWidthMm;
};
/** The same frame again and again, as long as the scan asks for this look. */
function hold(g: GuidedScan, look: Look, lm: Landmark[]) {
  for (let i = 0; i < 30 && g.ask === look; i++) g.add(lm, W, H);
}
/** Feeds frames until the scan wants nothing more. */
function run(frames: Landmark[][], g = new GuidedScan()) {
  for (let i = 0; i < 40 && g.ask; i++) for (const lm of frames) if (g.ask) g.add(lm, W, H);
  return g;
}

describe('the guided turn', () => {
  it('sees which way a hand is turned', () => {
    for (const { frames } of scans)
      for (const { turn, lm } of frames)
        if (Math.abs(turn) > 18) expect(Math.sign(turnOf(lm, W, H))).toBe(Math.sign(turn));
  });

  it('knows on which side the thumb is', () => {
    const thumbs = scans.map((s) => pointing(s.frames[3]!.lm, W, H).thumbLeft);
    scans.forEach((s, i) => {
      const { lm } = s.frames[3]!;
      expect(thumbs[i]).toBe(lm[4]!.x < lm[17]!.x);
    });
  });

  it('asks for a straight hand and one side, and is done', () => {
    for (const { frames } of scans)
      for (const [deg, side] of [
        [28, 'right'],
        [-28, 'left'],
      ] as const) {
        const at = (to: number) =>
          [...frames].sort((a, b) => Math.abs(a.turn - to) - Math.abs(b.turn - to))[0]!.lm;
        const g = new GuidedScan();
        expect(g.ask).toBe('straight');
        hold(g, 'straight', at(0));
        expect(g.ask).toBe('right');
        expect(g.add(at(0), W, H)).toBe(false);
        // Whichever way it is turned, that side is taken from then on.
        g.add(at(deg), W, H);
        expect(g.ask).toBe(side);
        hold(g, side, at(deg));
        expect(g.ask).toBeNull();
        expect(g.progress).toBe(1);
        expect(g.taken).toBe(LOOKS_TOTAL);
      }
  });

  it('is done in one movement: the back comes round, and is held straight', () => {
    for (const { frames } of scans) {
      const g = new GuidedScan();
      const turned = frames.filter((f) => f.turn > 14).sort((a, b) => b.turn - a.turn);
      // Only later does it show that these were turned: this hand reads a little to one side when straight.
      for (let i = 0; i < 5; i++) g.add(turned[0]!.lm, W, H);
      expect(g.ask).toBe('straight');
      const straight = [...frames].sort((a, b) => Math.abs(a.turn) - Math.abs(b.turn))[0]!.lm;
      hold(g, 'straight', straight);
      expect(g.ask).toBeNull();
    }
  });

  it('reads the proportion where the hand is straight on', () => {
    for (const { frames } of scans) {
      const straight = run(
        [[...frames].sort((a, b) => Math.abs(a.turn) - Math.abs(b.turn))[0]!.lm],
        new GuidedScan(),
      );
      const whole = run(frames.map((f) => f.lm));
      expect(Math.abs(Math.log(ratio(whole) / ratio(straight)))).toBeLessThan(0.08);
    }
  });

  it('is not stuck on a hand that stays turned', () => {
    const g = new GuidedScan();
    const { lm } = [...scans[0]!.frames].sort((a, b) => a.turn - b.turn)[0]!;
    for (let i = 0; i < 30; i++) g.add(lm, W, H);
    expect(g.ask).toBe('straight');
    expect(g.waive()).toBe(true);
    expect(g.ask).toBeNull();
    expect(g.result(same).samples).toBe(10);
  });

  it('goes on without a side that does not come, but never without a hand', () => {
    const g = new GuidedScan();
    expect(g.waive()).toBe(false);
    const lm = scans[0]!.frames[3]!.lm;
    hold(g, 'straight', lm);
    expect(g.waive()).toBe(true);
    expect(g.ask).toBeNull();
    expect(g.result(same).middleLengthMm).toBeGreaterThan(0);
  });
});
