/**
 * How thick the fingers are, read from the camera picture (on the phone; only the millimetres leave it).
 *
 * The hand model gives the joints but not the skin around them, and the width of a palm says little about the
 * fingers on it: in a survey of 2,300 people it explained 15 to 20% of how much their finger joints differ
 * (Greiner 1991). So each finger is looked at: around its last joint the picture is laid out straight, and on
 * both sides the line is found where skin turns into something else over the whole height of that piece.
 */
import { config as defaultConfig } from './config.js';
import type { Landmark, Pt } from './measure.js';
import type { Rect, View } from './vision.js';

/** The part of the picture that is needed: the fingers from their middle joints on, with room beside them. */
export function fingerArea(lm: Landmark[], w: number, h: number): Rect {
  const at = SEEN_FINGERS.flatMap((f) => JOINTS[f].map((i) => ({ x: lm[i]!.x * w, y: lm[i]!.y * h })));
  const pad = (FAR + 0.03) * Math.hypot((lm[0]!.x - lm[12]!.x) * w, (lm[0]!.y - lm[12]!.y) * h);
  const [x, y] = [Math.min(...at.map((p) => p.x)) - pad, Math.min(...at.map((p) => p.y)) - pad];
  return {
    x,
    y,
    w: Math.max(...at.map((p) => p.x)) + pad - x,
    h: Math.max(...at.map((p) => p.y)) + pad - y,
  };
}

/** Finger → its middle joint, last joint and tip in the hand model. */
const JOINTS = { index: [6, 7, 8], middle: [10, 11, 12], ring: [14, 15, 16] } as const;
export type SeenFinger = keyof typeof JOINTS;
export const SEEN_FINGERS = Object.keys(JOINTS) as SeenFinger[];

/** Rows along the finger, and how far from the last joint they lie, as shares of the bones on either side. */
const ROWS = 18;
const FROM = -0.45;
const TO = 0.35;
/** Where an edge can be, from the line through the joints, as shares of the hand's length. */
const NEAR = 0.018;
const FAR = 0.088;
/** Columns on either side: one is 0.1% of a hand, about 0.2 mm. */
const COLS = 110;
const STEP = 0.001;

/** For one finger in one picture: how well each width fits what is seen there. */
export interface FingerSeen {
  /** Score per width; the first is `LEAST`, each next one is `FINE` wider (shares of the hand's length). */
  score: Float32Array;
  /** What one share of the hand's length is at the finger's last joint, in the unit it is measured in. */
  unit: number;
}
/** Widths looked at: 5% to 17% of a hand, 9 to 31 mm. */
const LEAST = 0.05;
const FINE = 0.001;
const WIDTHS = 121;

/** Bilinear colour at a point of the picture; null outside the part we have. */
function colourAt({ data, area }: View, x: number, y: number): [number, number, number] | null {
  const u = x - area.x;
  const v = y - area.y;
  if (u < 0 || v < 0 || u >= area.w - 1 || v >= area.h - 1) return null;
  const [x0, y0] = [Math.floor(u), Math.floor(v)];
  const [fx, fy] = [u - x0, v - y0];
  const i = 4 * (y0 * area.w + x0);
  const j = i + 4 * area.w;
  const c = (k: number) =>
    (data[i + k]! * (1 - fx) + data[i + 4 + k]! * fx) * (1 - fy) +
    (data[j + k]! * (1 - fx) + data[j + 4 + k]! * fx) * fy;
  return [c(0), c(1), c(2)];
}

/**
 * Light, and colour whatever the light is: where a finger rounds off into shade it gets darker, but it stays
 * the colour of skin. The weights, like the others here, come from 240 rendered hands (scripts/scan-bench,
 * `fingers`): with light counted in full, shade passed for the edge in one finger out of four.
 */
const split = ([r, g, b]: [number, number, number]) => {
  const all = r + g + b + 12;
  return [0.35 * (0.3 * r + 0.59 * g + 0.11 * b), (240 * (r - g)) / all, (240 * (g - b)) / all];
};
/** How many columns on both sides of an edge are compared, and from which difference on it is a sharp one. */
const BESIDE = 4;
const SHARP = 22;
/** What counts against an edge: unlike skin inside of it, and a finger much thinner or thicker than most. */
const ALIEN = 0.015;
const UNUSUAL = 0.1;
/** The usual place of an edge, as a share of the hand's length, and the spread that is still nothing odd. */
const USUAL_AT = 0.049;
const USUAL_CV = 0.25;

/**
 * Looks at one finger. `far` measures between two places in the picture: pixels, or millimetres on the table.
 */
export function seeFinger(
  view: View,
  lm: Landmark[],
  finger: SeenFinger,
  far: (a: Pt, b: Pt) => number,
): FingerSeen | null {
  const { w, h } = view.frame;
  const P = (i: number): Pt => ({ x: lm[i]!.x * w, y: lm[i]!.y * h });
  const [mid, last, tip] = JOINTS[finger].map(P) as [Pt, Pt, Pt];
  const hand = Math.hypot(P(0).x - P(12).x, P(0).y - P(12).y);
  if (!(hand > 60)) return null;
  const long = Math.hypot(tip.x - mid.x, tip.y - mid.y);
  const along = { x: (tip.x - mid.x) / long, y: (tip.y - mid.y) / long };
  const side = { x: -along.y, y: along.x };
  const n = 2 * COLS + 1;
  const px = STEP * hand;

  // The piece around the joint, laid out straight: a row across the finger for each place along it.
  const strip = new Float32Array(ROWS * n * 3);
  for (let r = 0; r < ROWS; r++) {
    const t = FROM + ((TO - FROM) * r) / (ROWS - 1);
    // Along the bones as they lie, so a bent joint stays in the middle.
    const to = t < 0 ? mid : tip;
    const share = Math.abs(t);
    const cx = last.x + (to.x - last.x) * share;
    const cy = last.y + (to.y - last.y) * share;
    for (let c = 0; c < n; c++) {
      const s = (c - COLS) * px;
      const got = colourAt(view, cx + side.x * s, cy + side.y * s);
      if (!got) return null;
      strip.set(split(got), 3 * (r * n + c));
    }
  }
  // Running sums per row, so the mean over any stretch of it is two look-ups.
  const sums = new Float64Array(ROWS * (n + 1) * 3);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < n; c++)
      for (let k = 0; k < 3; k++) {
        const at = 3 * (r * (n + 1) + c) + k;
        sums[at + 3] = sums[at]! + strip[3 * (r * n + c) + k]!;
      }
  const mean = (r: number, c0: number, c1: number): [number, number, number] => {
    const [a, b] = [3 * (r * (n + 1) + c0), 3 * (r * (n + 1) + c1 + 1)];
    const w = 1 / (c1 - c0 + 1);
    return [(sums[b]! - sums[a]!) * w, (sums[b + 1]! - sums[a + 1]!) * w, (sums[b + 2]! - sums[a + 2]!) * w];
  };
  const unlike = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
  // The colour of this finger: the middle third of a thin one.
  const skin = Array.from({ length: ROWS }, (_, r) => mean(r, COLS - 14, COLS + 14));

  /** Best line on one side: `off` columns from the middle at the joint, `lean` columns per row. */
  const edge = (dir: 1 | -1) => {
    // Per row and column: how much changes here, and how unlike the finger what lies inside of it is.
    const jump = new Float32Array(ROWS * (COLS + 1));
    const alien = new Float32Array(ROWS * (COLS + 1));
    const lo = Math.round(NEAR / STEP);
    const hi = Math.min(COLS - BESIDE, Math.round(FAR / STEP));
    for (let r = 0; r < ROWS; r++) {
      let sum = 0;
      for (let c = lo - 8; c <= hi; c++) {
        const at = COLS + dir * c;
        const inside = dir > 0 ? mean(r, at - BESIDE, at - 1) : mean(r, at + 1, at + BESIDE);
        const outside = dir > 0 ? mean(r, at + 1, at + BESIDE) : mean(r, at - BESIDE, at - 1);
        // Only a change away from the finger's own colour is its edge.
        jump[r * (COLS + 1) + c] = Math.max(0, Math.min(60, unlike(inside, outside)));
        const d = unlike(mean(r, at, at), skin[r]!);
        sum += Math.min(1, d / 45) ** 2;
        alien[r * (COLS + 1) + c] = sum;
      }
    }
    /** The best score of an edge at each distance, however it leans. */
    const best = new Float32Array(hi + 1).fill(-Infinity);
    const joint = ((0 - FROM) / (TO - FROM)) * (ROWS - 1);
    for (let off = lo; off <= hi; off += 1)
      for (let lean = -1.2; lean <= 1.21; lean += 0.2) {
        let j = 0;
        let a = 0;
        let seen = 0;
        for (let r = 0; r < ROWS; r++) {
          const c = Math.round(off + lean * (r - joint));
          if (c < lo || c > hi) continue;
          j += Math.min(SHARP, jump[r * (COLS + 1) + c]!);
          a += alien[r * (COLS + 1) + c]!;
          seen++;
        }
        if (seen < ROWS * 0.7) continue;
        const odd = Math.log((off * STEP) / USUAL_AT) / USUAL_CV;
        const score = j / seen / SHARP - ALIEN * (a / seen) - UNUSUAL * odd ** 2;
        if (score > best[off]!) best[off] = score;
      }
    return best;
  };
  const [L, R] = [edge(-1), edge(1)];
  const score = new Float32Array(WIDTHS).fill(-1);
  for (let l = 0; l < L.length; l++)
    for (let r = 0; r < R.length; r++) {
      const n = Math.round(((l + r) * STEP - LEAST) / FINE);
      if (n < 0 || n >= WIDTHS) continue;
      // The joints lie about in the middle of a finger. The weaker edge says how good the pair is.
      const both =
        Math.min(L[l]!, R[r]!) * 0.7 + Math.max(L[l]!, R[r]!) * 0.3 - ASKEW * ((l - r) * STEP) ** 2;
      if (both > score[n]!) score[n] = both;
    }
  const half = 0.05 * hand;
  const at = (k: number): Pt => ({ x: last.x + side.x * k * half, y: last.y + side.y * k * half });
  return { score, unit: far(at(-1), at(1)) / 0.1 };
}

/** Beyond this, in shares of the hand's length squared, an edge pair lies too far off the joints. */
const ASKEW = 250;

export type FingerWidths = Partial<Record<SeenFinger, number>>;
export type FingersSeen = Partial<Record<SeenFinger, FingerSeen>>;

/** All three fingers in one picture. */
export function seeFingers(view: View, lm: Landmark[], far: (a: Pt, b: Pt) => number): FingersSeen {
  const out: FingersSeen = {};
  for (const f of SEEN_FINGERS) {
    const seen = seeFinger(view, lm, f, far);
    if (seen) out[f] = seen;
  }
  return out;
}

/** Below this the pictures don't show where the fingers end. */
const CLEAR = 0.3;
/** How far one finger may be from what the others say, as a share, before it counts against it. */
const ALIKE = 0.07;
const DIFFERS = 0.12;
/** The fingers' usual widths, next to each other (`config.fingers`). */
const USUAL = defaultConfig.fingers.breadthMm;

/**
 * How wide the fingers are, from all pictures and all fingers together: the thickness of hand that explains
 * most of what was seen. One finger in one picture can take a shadow for its edge; eighteen pictures of three
 * fingers that belong to one hand don't.
 */
export function widthsOf(pictures: FingersSeen[]): FingerWidths | undefined {
  const step = 0.1;
  const from = 8;
  const grid = 251;
  const total: Partial<Record<SeenFinger, Float32Array>> = {};
  for (const f of SEEN_FINGERS) {
    const seen = pictures.flatMap((p) => p[f] ?? []);
    if (!seen.length) continue;
    const sum = new Float32Array(grid);
    for (const { score, unit } of seen)
      for (let g = 0; g < grid; g++) {
        const at = ((from + g * step) / unit - LEAST) / FINE;
        const n = Math.floor(at);
        sum[g]! += n < 0 || n >= WIDTHS - 1 ? -1 : score[n]! + (score[n + 1]! - score[n]!) * (at - n);
      }
    total[f] = sum.map((x) => x / seen.length);
  }
  const fingers = SEEN_FINGERS.filter((f) => total[f]);
  if (!fingers.length) return undefined;
  /** The best width of one finger on a hand this thick. */
  const pick = (f: SeenFinger, thick: number) => {
    let best = { score: -Infinity, seen: 0, mm: 0 };
    const usual = USUAL[f] * thick;
    const lo = Math.max(0, Math.floor((usual * 0.8 - from) / step));
    const hi = Math.min(grid - 1, Math.ceil((usual * 1.25 - from) / step));
    for (let g = lo; g <= hi; g++) {
      const mm = from + g * step;
      const score = total[f]![g]! - DIFFERS * (Math.log(mm / usual) / ALIKE) ** 2;
      if (score > best.score) best = { score, seen: total[f]![g]!, mm };
    }
    return best;
  };
  let hand = { score: -Infinity, thick: 1 };
  for (let thick = 0.6; thick <= 1.6; thick += 0.01) {
    const score = fingers.reduce((sum, f) => sum + pick(f, thick).score, 0);
    if (score > hand.score) hand = { score, thick };
  }
  const out: FingerWidths = {};
  for (const f of fingers) {
    const { seen, mm } = pick(f, hand.thick);
    if (seen >= CLEAR) out[f] = Number(mm.toFixed(1));
  }
  return Object.keys(out).length ? out : undefined;
}
