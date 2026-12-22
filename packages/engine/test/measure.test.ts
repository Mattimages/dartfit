import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  aggregate,
  CARD_MM,
  cardScaleFromBox,
  cardScaleFromCorners,
  checkHandFrame,
  config,
  detectCard,
  fit,
  fitLine,
  handDimensionsPx,
  median,
  robustSigma,
  scaleProblem,
  storedHand,
  toMm,
  trustedProportions,
  type Dims,
  type Landmark,
  type Measurements,
} from '../src/index.js';
import { baseAnswers } from './helpers.js';
import handFixtures from './fixtures/hands.json' with { type: 'json' };

interface Hand {
  name: string;
  /** Width ÷ height of the picture. */
  aspect: number;
  flat: boolean;
  lm: [number, number, number][];
}
const hands = handFixtures as unknown as Hand[];

/** A synthetic flat open hand (normalised coords on a 1000×1000 image), fingers spread. */
function syntheticHand(scale = 1, cx = 0.5, cy = 0.75): Landmark[] {
  const lm: Landmark[] = [{ x: cx, y: cy, z: 0 }];
  // thumb: 1–4 out to the left
  for (let i = 1; i <= 4; i++) lm.push({ x: cx - 0.06 * i * scale, y: cy - 0.04 * i * scale, z: 0 });
  // fingers: index, middle, ring, little; base row then 3 segments upward and fanned
  const bases = [-0.06, -0.02, 0.02, 0.06];
  const angles = [-14, -4, 6, 16];
  bases.forEach((bx, f) => {
    const base = { x: cx + bx * scale, y: cy - 0.2 * scale };
    const a = ((angles[f] as number) * Math.PI) / 180;
    lm.push({ ...base, z: 0 });
    for (let s = 1; s <= 3; s++) {
      lm.push({
        x: base.x + Math.sin(a) * 0.035 * s * scale,
        y: base.y - Math.cos(a) * 0.035 * s * scale,
        z: 0,
      });
    }
  });
  return lm;
}

describe('hand geometry', () => {
  it('measures a synthetic hand in pixels', () => {
    const d = handDimensionsPx(syntheticHand(), 1000, 1000);
    expect(d.palmWidth).toBeCloseTo(120, 0); // index base −0.06 to little base +0.06
    expect(d.middleLength).toBeCloseTo(105, 0); // 3 × 35 px
  });

  it('accepts a flat spread hand', () => {
    expect(checkHandFrame(syntheticHand())).toBeNull();
  });

  it('rejects missing, cropped, closed and tilted hands', () => {
    expect(checkHandFrame(undefined)).toBe('no_hand');
    expect(checkHandFrame(syntheticHand(1, 0.99))).toBe('out_of_frame');
    const closed = syntheticHand().map((p, i) => (i >= 5 ? { ...p, x: 0.5 + (p.x - 0.5) * 0.05 } : p));
    expect(checkHandFrame(closed)).toBe('fingers_closed');
    const tilted = syntheticHand().map((p, i) => ([4, 8, 12, 16, 20].includes(i) ? { ...p, z: -0.2 } : p));
    expect(checkHandFrame(tilted)).toBe('hand_tilted');
  });

  it('allows a little more after a while, but not a turned hand', () => {
    const base = syntheticHand();
    const a = base[0] as Landmark;
    const b = base[12] as Landmark;
    const span = Math.hypot(a.x - b.x, a.y - b.y);
    const tip = (zr: number, fingers = [8, 12, 16, 20]) =>
      base.map((p, i) => (fingers.includes(i) ? { ...p, z: -zr * span } : p));
    expect(checkHandFrame(tip(0.4))).toBe('hand_tilted');
    expect(checkHandFrame(tip(0.4), { ease: 1 })).toBeNull();
    expect(checkHandFrame(tip(0.6), { ease: 1 })).toBe('hand_tilted');
    // Never eases past its limits, however long it takes.
    expect(checkHandFrame(tip(0.6), { ease: 50 })).toBe('hand_tilted');
    expect(checkHandFrame(tip(0.4), { ease: -3 })).toBe('hand_tilted');
    // The thumb hangs below the palm of a hand that lies flat.
    expect(checkHandFrame(tip(0.6, [4]))).toBeNull();
  });

  // What the site's hand model reads from rendered hands at known angles (scripts/scan-bench). Before
  // 22 Dec 2026 an upright phone refused most of the flat ones, and every hand held sideways.
  describe('hands as the model sees them', () => {
    const at = (h: Hand) => h.lm.map(([x, y, z]) => ({ x, y, z }) as Landmark);
    for (const h of hands.filter((x) => x.flat))
      it(`takes a hand that is ${h.name}`, () => {
        expect(
          checkHandFrame(at(h), { aspect: h.aspect, ease: h.name.includes('together') ? 0.5 : 0 }),
        ).toBeNull();
      });
    for (const h of hands.filter((x) => !x.flat))
      it(`refuses a hand that is ${h.name}`, () => {
        expect(checkHandFrame(at(h), { aspect: h.aspect, ease: 1 })).toBe('hand_tilted');
      });
  });

  it('rejects bent fingers', () => {
    const lm = syntheticHand();
    lm[11] = { ...(lm[11] as Landmark), x: (lm[11] as Landmark).x + 0.05 };
    expect(checkHandFrame(lm)).toBe('fingers_bent');
  });
});

describe('card scale', () => {
  it('converts a perfect card box to mm per pixel', () => {
    const s = cardScaleFromBox(856, 539.8);
    expect(s.mmPerPx).toBeCloseTo(0.1, 4);
    expect(Math.abs(s.aspectError)).toBeLessThan(1e-3);
    expect(scaleProblem(s)).toBeNull();
  });

  it('flags a card that is not card-shaped', () => {
    expect(scaleProblem(cardScaleFromBox(800, 600))).toBe('card_aspect');
  });

  it('flags perspective from tapped corners', () => {
    const s = cardScaleFromCorners([
      { x: 0, y: 0 },
      { x: 900, y: 0 },
      { x: 856, y: 540 },
      { x: 44, y: 540 },
    ]);
    expect(scaleProblem(s)).toBe('card_skew');
  });

  it('corner scale is invariant to rotation', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: Math.PI * 2, noNaN: true }), (t) => {
        const rot = (x: number, y: number) => ({
          x: x * Math.cos(t) - y * Math.sin(t),
          y: x * Math.sin(t) + y * Math.cos(t),
        });
        const s = cardScaleFromCorners([rot(0, 0), rot(428, 0), rot(428, 269.9), rot(0, 269.9)]);
        return Math.abs(s.mmPerPx - 0.2) < 1e-6 && s.skew < 1e-9;
      }),
    );
  });
});

describe('robust aggregation', () => {
  const frame = (hl: number): Dims => ({
    handLength: hl,
    palmWidth: 80,
    indexLength: 75,
    middleLength: 85,
    thumbIndexSpan: 120,
  });

  it('median and robust sigma', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(robustSigma([10, 10, 10, 10])).toBe(0);
  });

  it('drops outlier frames and reports spread', () => {
    const frames = [185, 186, 184, 185.5, 184.5, 185, 230].map(frame);
    const m = aggregate(frames, false)!;
    expect(m.handLengthMm).toBeCloseTo(185, 0);
    expect(m.samples).toBe(6);
    expect(m.spreadMm).toBeLessThan(1.5);
  });

  it('needs at least three usable frames', () => {
    expect(aggregate([frame(185), frame(186)], false)).toBeNull();
  });

  it('applies calibration linearly', () => {
    const cal = {
      calibrated: true,
      n: 10,
      dims: {
        handLength: { a: 1, b: 0 },
        palmWidth: { a: 1.1, b: 2 },
        indexLength: { a: 1, b: 0 },
        middleLength: { a: 1, b: 0 },
        thumbIndexSpan: { a: 1, b: 0 },
      },
    };
    const mm = toMm(
      { handLength: 1000, palmWidth: 700, indexLength: 0, middleLength: 0, thumbIndexSpan: 0 },
      0.1,
      cal,
    );
    expect(mm.palmWidth).toBeCloseTo(79);
  });

  it('fitLine recovers a known line', () => {
    const l = fitLine([
      [70, 79],
      [80, 90],
      [90, 101],
    ]);
    expect(l.a).toBeCloseTo(1.1);
    expect(l.b).toBeCloseTo(2);
    expect(l.r2).toBeCloseTo(1);
  });
});

describe('detectCard (synthetic image)', () => {
  function image(w: number, h: number, card: { x: number; y: number; w: number; h: number }, seed = 7) {
    let s = seed;
    const rnd = () => (s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    const g = new Uint8ClampedArray(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const inCard = x >= card.x && x < card.x + card.w && y >= card.y && y < card.y + card.h;
        // Card with some printed text-like stripes inside, noisy wood-ish background outside.
        const stripe =
          inCard && y > card.y + 20 && y < card.y + 26 && x > card.x + 15 && x < card.x + 90 ? -60 : 0;
        g[y * w + x] = (inCard ? 205 + stripe : 95 + 25 * Math.sin(x / 9)) + rnd() * 18;
      }
    return g;
  }

  it('finds a card inside the guide to within 2 px and gives the right scale', () => {
    const card = { x: 60, y: 50, w: 254, h: 160 }; // 254/160 ≈ 1.5875
    const g = image(400, 300, card);
    const d = detectCard(g, 400, { x: 20, y: 15, w: 340, h: 240 })!;
    expect(d).not.toBeNull();
    expect(Math.abs(d.box.x - card.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(d.box.y - card.y)).toBeLessThanOrEqual(2);
    expect(Math.abs(d.box.w - card.w)).toBeLessThanOrEqual(3);
    expect(Math.abs(d.box.h - card.h)).toBeLessThanOrEqual(3);
    expect(d.scale.mmPerPx).toBeCloseTo(CARD_MM.long / card.w, 2);
  });

  it('returns null when there is no card', () => {
    const g = new Uint8ClampedArray(400 * 300).fill(120);
    expect(detectCard(g, 400, { x: 20, y: 15, w: 340, h: 240 })).toBeNull();
  });

  it('rejects a square object', () => {
    const g = image(400, 300, { x: 80, y: 40, w: 200, h: 200 });
    expect(detectCard(g, 400, { x: 20, y: 15, w: 340, h: 270 })).toBeNull();
  });
});

import {
  applyH,
  cardHomography,
  handDimensionsFromMm,
  homography,
  landmarksToMm,
  handOnCard,
  CARD_MM as CARD,
} from '../src/index.js';

describe('perspective correction', () => {
  it('maps the four source corners exactly', () => {
    const src = [
      { x: 10, y: 20 },
      { x: 300, y: 35 },
      { x: 280, y: 210 },
      { x: 25, y: 190 },
    ] as const;
    const dst = [
      { x: 0, y: 0 },
      { x: 85.6, y: 0 },
      { x: 85.6, y: 53.98 },
      { x: 0, y: 53.98 },
    ] as const;
    const H = homography([...src] as never, [...dst] as never);
    src.forEach((p, i) => {
      const q = applyH(H, p);
      expect(q.x).toBeCloseTo(dst[i]!.x, 6);
      expect(q.y).toBeCloseTo(dst[i]!.y, 6);
    });
  });

  it('recovers true distances from a tilted view where a single scale would not', () => {
    // A synthetic camera: the table plane seen with perspective (a known homography).
    const view = homography(
      [
        { x: 0, y: 0 },
        { x: 200, y: 0 },
        { x: 200, y: 200 },
        { x: 0, y: 200 },
      ],
      [
        { x: 120, y: 80 },
        { x: 900, y: 110 },
        { x: 860, y: 1000 },
        { x: 90, y: 940 },
      ],
    );
    const toImg = (p: { x: number; y: number }) => applyH(view, p);
    // Card at table position (10,10)–(95.6,63.98); a "hand" segment of exactly 185 mm.
    const corners = [
      { x: 10, y: 10 },
      { x: 10 + CARD.long, y: 10 },
      { x: 10 + CARD.long, y: 10 + CARD.short },
      { x: 10, y: 10 + CARD.short },
    ].map(toImg) as never;
    const H = cardHomography(corners);
    const a = applyH(H, toImg({ x: 20, y: 80 }));
    const b = applyH(H, toImg({ x: 20, y: 265 }));
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(185, 3);
  });

  it('takes the card corners in whatever order they are tapped', () => {
    const quad = [
      { x: 70, y: 40 },
      { x: 410, y: 75 },
      { x: 395, y: 290 },
      { x: 52, y: 262 },
    ];
    const point = { x: 240, y: 700 };
    const right = applyH(cardHomography(quad as never), point);
    for (const order of [
      [2, 0, 3, 1],
      [3, 2, 1, 0],
      [1, 3, 0, 2],
    ]) {
      const p = applyH(cardHomography(order.map((i) => quad[i]!) as never), point);
      expect(p.x).toBeCloseTo(right.x, 6);
      expect(p.y).toBeCloseTo(right.y, 6);
    }
  });

  it('computes hand dimensions from table-plane landmarks', () => {
    const W = 1000;
    const Hh = 1000;
    const pts = Array.from({ length: 21 }, (_, i) => ({
      x: (100 + i * 10) / W,
      y: (100 + (i % 4) * 30) / Hh,
      z: 0,
    }));
    pts[0] = { x: 0.5, y: 0.9, z: 0 };
    pts[12] = { x: 0.5, y: 0.2, z: 0 };
    const H = homography(
      [
        { x: 0, y: 0 },
        { x: 1000, y: 0 },
        { x: 1000, y: 1000 },
        { x: 0, y: 1000 },
      ],
      [
        { x: 0, y: 0 },
        { x: 250, y: 0 },
        { x: 250, y: 250 },
        { x: 0, y: 250 },
      ],
    );
    const d = handDimensionsFromMm(landmarksToMm(pts, W, Hh, H));
    expect(d.handLength).toBeCloseTo(175, 6);
  });

  it('notices a hand lying on the card', () => {
    const quad = [
      { x: 100, y: 100 },
      { x: 300, y: 100 },
      { x: 300, y: 220 },
      { x: 100, y: 220 },
    ] as never;
    const off = Array.from({ length: 21 }, () => ({ x: 0.8, y: 0.8, z: 0 }));
    const on = [...off.slice(0, 20), { x: 0.2, y: 0.15, z: 0 }];
    expect(handOnCard(off, 1000, 1000, quad)).toBe(false);
    expect(handOnCard(on, 1000, 1000, quad)).toBe(true);
  });
});

describe('v3.5: from the hand model’s joints to ruler sizes', () => {
  /** A scan as the medians of real visitors' scans have it (Dec 2026), on a 185 mm hand. */
  const typical = (over: Partial<Measurements> = {}): Measurements => ({
    handLengthMm: 185,
    palmWidthMm: 185 * 0.373,
    indexLengthMm: 185 * 0.475,
    middleLengthMm: 185 * 0.514,
    thumbIndexSpanMm: 120,
    spreadMm: 1,
    samples: 18,
    calibrated: false,
    ...over,
  });

  it('brings a typical scan to the reference hand', () => {
    const h = storedHand(typical(), '3.4.0')!;
    expect(h.handLengthMm).toBe(185);
    expect(Math.abs(h.palmWidthMm - config.reference.palmWidth.mu)).toBeLessThan(1);
    expect(Math.abs(h.indexLengthMm - config.reference.indexLength.mu)).toBeLessThan(1);
    expect(Math.abs(h.middleLengthMm - config.reference.middleLength.mu)).toBeLessThan(1);
    // So a typical hand gets the barrel for its size and hold. Read as before, it got a thinner one.
    const answers = { ...baseAnswers, heightCm: 172 };
    const thickness = (m?: Measurements) => fit(m, answers).diameter.mu;
    expect(Math.abs(thickness(h) - thickness())).toBeLessThan(0.05);
    expect(thickness() - thickness(typical())).toBeGreaterThan(0.1);
  });

  it('corrects only scans stored by older engines', () => {
    expect(storedHand(null, '3.4.0')).toBeUndefined();
    const scan = typical();
    expect(storedHand(scan, '3.5.0')).toBe(scan);
    expect(storedHand(scan, '4.0.0')).toBe(scan);
    expect(storedHand(scan, '3.10.1')).toBe(scan);
    expect(storedHand(scan, '2.9.9')!.palmWidthMm).toBeGreaterThan(scan.palmWidthMm);
    // Typed in from a ruler, so already right.
    const typed = typical({ samples: 0 });
    expect(storedHand(typed, '3.2.0')).toBe(typed);
  });

  it('believes half of an unusual proportion when there was no card', () => {
    const hand = typical({ palmWidthMm: 78, indexLengthMm: 78, middleLengthMm: 85 * 1.21 });
    const free = trustedProportions({ ...hand, unscaled: true });
    expect(free.middleLengthMm).toBeCloseTo(85 * 1.1, 0);
    expect(free.palmWidthMm).toBe(78);
    expect(trustedProportions(hand)).toBe(hand);
    // The same at another hand length: proportions, not sizes.
    const big = {
      ...hand,
      handLengthMm: 370,
      palmWidthMm: 156,
      indexLengthMm: 156,
      middleLengthMm: 170 * 1.21,
    };
    expect(trustedProportions({ ...big, unscaled: true }).middleLengthMm).toBeCloseTo(170 * 1.1, 0);
  });
});
