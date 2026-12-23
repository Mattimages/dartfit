import { describe, expect, it } from 'vitest';
import {
  mergeScans,
  aggregate,
  calibrate,
  checkHandFrame,
  config,
  fit,
  fitLine,
  freeDimensions,
  handDimensionsPx,
  handSide,
  handToDraw,
  median,
  robustSigma,
  storedHand,
  trustedProportions,
  type Dims,
  type Landmark,
  type Measurements,
} from '../src/index.js';
import { baseAnswers } from './helpers.js';
import handFixtures from './fixtures/hands.json' with { type: 'json' };
import turnedFixtures from './fixtures/turned.json' with { type: 'json' };
import sideFixtures from './fixtures/sides.json' with { type: 'json' };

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

describe('several scans of one hand', () => {
  const scan = (ratio: number, k = 1, o = {}) => ({
    handLengthMm: 185,
    palmWidthMm: 78,
    indexLengthMm: 78 * ratio,
    middleLengthMm: 85 * ratio,
    thumbIndexSpanMm: 120,
    fingerMm: { index: 18 * k, ring: 16 * k },
    spreadMm: 1,
    samples: 20,
    calibrated: false,
    unscaled: true,
    ...o,
  });
  it('count together, and are believed more than one', () => {
    const one = scan(1.2, 1.1);
    const two = mergeScans([one, scan(1.1, 1)])!;
    expect(two).toMatchObject({ scans: 2, samples: 40, fingerMm: { index: 18.9, ring: 16.8 } });
    expect(two.middleLengthMm).toBeCloseTo(97.8, 0);
    expect(trustedProportions({ ...one, scans: 4 }).middleLengthMm).toBeGreaterThan(
      trustedProportions(one).middleLengthMm + 2,
    );
  });
  it('leave out the odd one, and those without a card once there is one with', () => {
    expect(mergeScans([scan(1), scan(1.02), scan(1.6)])!.middleLengthMm).toBeCloseTo(86.7, 0);
    const card = scan(1, 1, { unscaled: undefined, handLengthMm: 201 });
    expect(mergeScans([scan(1.3), card])).toEqual(card);
    expect(mergeScans([])).toBeUndefined();
    // Fingers seen in one scan out of three count as seen once.
    const blind = scan(1, 1, { fingerMm: undefined });
    expect(mergeScans([blind, scan(1), blind])).toMatchObject({ scans: 3, fingerScans: 1 });
  });
});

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

describe('the hand that is drawn', () => {
  it('has its fingers up whichever way it was held, at its own size', () => {
    const hand = syntheticHand().map((p) => ({ x: p.x * 1000, y: p.y * 1000 }));
    const flat = handDimensionsFromMm(handToDraw([hand]));
    for (const deg of [0, 45, 90, 180, -120]) {
      const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
      const held = hand.map((p) => ({ x: p.x * c - p.y * s, y: p.x * s + p.y * c }));
      const drawn = handToDraw([held, held, held]);
      const knuckles = { x: (drawn[9]!.x + drawn[13]!.x) / 2, y: (drawn[9]!.y + drawn[13]!.y) / 2 };
      expect(knuckles.x).toBeCloseTo(drawn[0]!.x, 6);
      expect(knuckles.y).toBeLessThan(drawn[0]!.y);
      const d = handDimensionsFromMm(drawn);
      expect(d.handLength).toBeCloseTo(flat.handLength, 6);
      expect(d.palmWidth).toBeCloseTo(flat.palmWidth, 6);
      // Turned, never mirrored: the thumb stays on its own side.
      expect(drawn[4]!.x).toBeLessThan(drawn[0]!.x);
    }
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

  it('measures again when the frames disagree about the size', () => {
    // The card was read in two places: half of the frames say 160 mm, half 195 mm.
    const two = Array.from({ length: 24 }, (_, i) => frame(i % 2 ? 160 + (i % 3) : 195 + (i % 3)));
    expect(aggregate(two, false)).toBeNull();
    // A normal unsteady hand is fine.
    const one = Array.from({ length: 24 }, (_, i) => frame(185 + ((i * 7) % 9) - 4));
    expect(aggregate(one, false)!.handLengthMm).toBeCloseTo(185, 0);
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
    const mm = calibrate(
      { handLength: 100, palmWidth: 70, indexLength: 0, middleLength: 0, thumbIndexSpan: 0 },
      cal,
    );
    expect(mm.palmWidth).toBeCloseTo(79);
    expect(mm.handLength).toBeCloseTo(100);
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

describe('which side of the hand', () => {
  // Answers of the site's hand model to rendered hands (scripts/scan-bench, `sides`).
  for (const f of sideFixtures) {
    it(`sees the ${f.side} of a ${f.hand} hand, fingers at ${f.dir}°`, () => {
      const lm = f.lm.map(([x, y, z]) => ({ x: x!, y: y!, z: z! }));
      expect(handSide(lm, f.which, f.aspect)).toBe(f.side);
      expect(handSide(lm, { ...f.which, score: 0.5 }, f.aspect)).toBeNull();
      expect(handSide(lm, undefined, f.aspect)).toBeNull();
    });
  }
});

describe('a hand turned sideways, without a card', () => {
  // One rendered hand, facing the camera and turned (scripts/scan-bench, `turned`).
  const seen = turnedFixtures.map((f) => ({
    ...f,
    lm: f.lm.map(([x, y, z]) => ({ x: x!, y: y!, z: z! })),
    aspect: f.w / f.h,
  }));
  const facing = seen.filter((f) => f.turn === 0);
  const turned = seen.filter((f) => f.turn !== 0);
  const ratio = (d: Dims) => d.middleLength / d.palmWidth;
  const truth = median(facing.map((f) => ratio(handDimensionsPx(f.lm, f.w, f.h))));

  it('is asked to face the camera, and a straight one is not', () => {
    for (const f of facing) expect(checkHandFrame(f.lm, { aspect: f.aspect, free: true })).toBeNull();
    for (const f of turned)
      expect(checkHandFrame(f.lm, { aspect: f.aspect, free: true })).toBe('hand_tilted');
  });

  it('is measured closer to the truth with the depth counted in', () => {
    const off = (r: number) => Math.abs(Math.log(r / truth));
    for (const f of facing) expect(off(ratio(freeDimensions(f.lm, f.w, f.h)))).toBeLessThan(0.05);
    for (const f of turned)
      expect(off(ratio(freeDimensions(f.lm, f.w, f.h)))).toBeLessThan(
        off(ratio(handDimensionsPx(f.lm, f.w, f.h))),
      );
  });
});
