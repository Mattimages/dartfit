/**
 * Pure measurement maths shared by the phone (live scan) and the tests.
 * Landmark indices follow MediaPipe Hand Landmarker: 0 wrist, 1–4 thumb, 5–8 index,
 * 9–12 middle, 13–16 ring, 17–20 little finger.
 */
import type { Measurements } from './types.js';

export interface Pt {
  x: number;
  y: number;
}
export interface Landmark extends Pt {
  z: number;
}

/** ISO/IEC 7810 ID-1: every bank, debit and ID card. */
export const CARD_MM = { long: 85.6, short: 53.98 } as const;
export const CARD_ASPECT = CARD_MM.long / CARD_MM.short;

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const chain = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i] as Pt, p), 0);

export type DimKey = 'handLength' | 'palmWidth' | 'indexLength' | 'middleLength' | 'thumbIndexSpan';
export type Dims = Record<DimKey, number>;

function px(lm: Landmark[], i: number, w: number, h: number): Pt {
  const p = lm[i];
  if (!p) throw new Error(`missing landmark ${i}`);
  return { x: p.x * w, y: p.y * h };
}

/** Hand dimensions in pixels from normalised landmarks on a w×h image. */
export function handDimensionsPx(lm: Landmark[], w: number, h: number): Dims {
  const P = (i: number) => px(lm, i, w, h);
  return {
    handLength: dist(P(0), P(12)),
    palmWidth: dist(P(5), P(17)),
    indexLength: chain([P(5), P(6), P(7), P(8)]),
    middleLength: chain([P(9), P(10), P(11), P(12)]),
    thumbIndexSpan: dist(P(4), P(8)),
  };
}

export type Gate = 'no_hand' | 'out_of_frame' | 'fingers_closed' | 'fingers_bent' | 'hand_tilted';

/**
 * How flat, straight and spread a hand has to be: `strict` first, `eased` for someone whose scan isn't
 * getting anywhere.
 *
 * Where the numbers come from (22 Dec 2026, scripts/scan-bench): the site's own hand model run on 400
 * rendered hands at known angles, in every direction, side, light and skin tone. Up to a depth of 0.3
 * the finger-to-palm proportion is off by 3–4% (median), at 0.4–0.5 by 7%, past 0.5 by 16% and more.
 * How far the fingers are spread makes no difference to it, so that gate only asks for a hand whose
 * fingers can be told apart, and lets go after a while.
 */
const GATES = {
  strict: { depth: 0.35, straight: 0.88, spreadDeg: 5 },
  eased: { depth: 0.5, straight: 0.8, spreadDeg: 0 },
} as const;

/**
 * A hand held up without a card has no table to keep it flat, so it also has to face the camera: `roll` is
 * how much deeper one side of the palm lies than the other, for its width. A hand turned sideways looks
 * narrow, and so its fingers long (owner, 22 Dec 2026: 5% one scan, 24% the next).
 *
 * On 226 rendered hands turned up to 50° (`scripts/scan-bench`, `turned`) the finger-to-palm proportion was
 * off by 24% in one accepted hand out of ten, always too long. With this limit and the depth counted in
 * (`freeDimensions`) that is 9%, and 3% in the middle. A stricter limit gains little and refuses hands held
 * the way people hold them.
 */
const ROLL = { strict: 0.4, eased: 0.5 } as const;

/** The share of the model's depth that is counted: all of it overshoots on hands turned sideways. */
const DEPTH_SHARE = 0.8;

/**
 * Hand dimensions without a card, in pixels, with the depth counted in: a finger or palm that points partly
 * at the camera looks shorter than it is. Only the proportions between them mean anything.
 */
export function freeDimensions(lm: Landmark[], w: number, h: number): Dims {
  // The model gives depth in units of the picture's width.
  const at = lm.map((p) => ({ x: p.x * w, y: p.y * h, z: p.z * w * DEPTH_SHARE }));
  const d = (...path: number[]) =>
    path.slice(1).reduce((sum, j, i) => {
      const [a, b] = [at[path[i]!]!, at[j]!];
      return sum + Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    }, 0);
  return {
    handLength: d(0, 12),
    palmWidth: d(5, 17),
    indexLength: d(5, 6, 7, 8),
    middleLength: d(9, 10, 11, 12),
    thumbIndexSpan: d(4, 8),
  };
}

/**
 * Quality gates for one frame. Returns the first failing gate, or null when the frame is usable.
 * `aspect` is the picture's width ÷ height: landmarks are fractions of both, so without it every angle
 * on an upright phone is off by a factor 1.8. `ease` runs from 0 (strict) to 1 (eased). `free`: a hand
 * without a card, which also has to face the camera.
 */
export function checkHandFrame(
  lm: Landmark[] | undefined,
  { aspect = 1, ease = 0, free = false }: { aspect?: number; ease?: number; free?: boolean } = {},
): Gate | null {
  if (!lm || lm.length < 21) return 'no_hand';
  if (lm.some((p) => p.x < 0.02 || p.x > 0.98 || p.y < 0.02 || p.y > 0.98)) return 'out_of_frame';
  const between = (strict: number, eased: number) =>
    strict + (eased - strict) * Math.max(0, Math.min(1, ease));
  const limit = (k: keyof typeof GATES.strict) => between(GATES.strict[k], GATES.eased[k]);
  // In units of the picture's height, both ways; the model gives depth in units of the width.
  const at = lm.map((p) => ({ x: p.x * aspect, y: p.y, z: p.z * aspect }));
  const P = (i: number) => at[i] as Landmark;
  const v = (a: number, b: number) => ({ x: P(b).x - P(a).x, y: P(b).y - P(a).y });
  const angle = (a: Pt, b: Pt) =>
    (Math.acos(
      Math.max(-1, Math.min(1, (a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y)))),
    ) *
      180) /
    Math.PI;
  if (angle(v(5, 8), v(17, 20)) < limit('spreadDeg')) return 'fingers_closed';
  const straight = (i: number) => dist(P(i), P(i + 3)) / chain([P(i), P(i + 1), P(i + 2), P(i + 3)]);
  if (straight(5) < limit('straight') || straight(9) < limit('straight')) return 'fingers_bent';
  // Relative depth: on a flat hand the fingertips sit at roughly the wrist's depth. The middle one of
  // the four, and never the thumb: that hangs below the palm even when the hand lies flat.
  const span = dist(P(0), P(12));
  const depth = Math.abs(median([8, 12, 16, 20].map((i) => P(i).z)) - P(0).z);
  if (span > 0 && depth / span > limit('depth')) return 'hand_tilted';
  const roll = Math.abs(P(5).z - P(17).z) / dist(P(5), P(17));
  if (free && roll > between(ROLL.strict, ROLL.eased)) return 'hand_tilted';
  return null;
}

export type HandSide = 'back' | 'palm';

/**
 * Which side of the hand the camera sees. The hand model names the hand as if the picture were a mirror
 * image; together with the way round the knuckles go that gives the side. Null when the model isn't sure.
 *
 * It matters (22 Dec 2026, `scripts/scan-bench`, one hand in 45 poses from both sides, left and right):
 * from the palm the fingers read 3% longer for their width than from the back (median), and in one pose
 * out of ten 15% or more. All 180 pictures were told apart, with a score of 0.86 or more in 95%.
 */
export function handSide(
  lm: Landmark[],
  which: { label: string; score: number } | undefined,
  aspect = 1,
): HandSide | null {
  if (!which || which.score < 0.8 || lm.length < 21) return null;
  const [wrist, index, little] = [lm[0]!, lm[5]!, lm[17]!];
  const turn =
    (index.x - wrist.x) * aspect * (little.y - wrist.y) - (index.y - wrist.y) * (little.x - wrist.x) * aspect;
  if (which.label !== 'Left' && which.label !== 'Right') return null;
  return turn > 0 === (which.label === 'Left') ? 'back' : 'palm';
}

export interface LinearCal {
  a: number;
  b: number;
}
export interface Calibration {
  calibrated: boolean;
  dims: Record<DimKey, LinearCal>;
  /** How many tape-measured hands the fit used. */
  n: number;
}

export const IDENTITY_CALIBRATION: Calibration = {
  calibrated: false,
  n: 0,
  dims: {
    handLength: { a: 1, b: 0 },
    palmWidth: { a: 1, b: 0 },
    indexLength: { a: 1, b: 0 },
    middleLength: { a: 1, b: 0 },
    thumbIndexSpan: { a: 1, b: 0 },
  },
};

export function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? (s[mid] as number) : ((s[mid - 1] as number) + (s[mid] as number)) / 2;
}

/** Robust sigma estimate: 1.4826 × median absolute deviation. */
export function robustSigma(xs: number[]): number {
  const m = median(xs);
  return 1.4826 * median(xs.map((x) => Math.abs(x - m)));
}

/**
 * Aggregate per-frame measurements (mm) into one Measurements object:
 * median per dimension after dropping frames whose hand length is > 3 robust sigmas away.
 */
export function aggregate(frames: Dims[], calibrated: boolean): Measurements | null {
  if (frames.length < 3) return null;
  const hl = frames.map((f) => f.handLength);
  const m = median(hl);
  // The card or the hand was somewhere else in a good part of the frames: no median can tell which is right.
  if (hl.filter((x) => Math.abs(x - m) <= 0.06 * m).length < (2 / 3) * hl.length) return null;
  const s = Math.max(robustSigma(hl), 0.25);
  const kept = frames.filter((f) => Math.abs(f.handLength - m) <= 3 * s);
  if (kept.length < 3) return null;
  const med = (k: DimKey) => median(kept.map((f) => f[k]));
  return {
    handLengthMm: Number(med('handLength').toFixed(1)),
    palmWidthMm: Number(med('palmWidth').toFixed(1)),
    indexLengthMm: Number(med('indexLength').toFixed(1)),
    middleLengthMm: Number(med('middleLength').toFixed(1)),
    thumbIndexSpanMm: Number(med('thumbIndexSpan').toFixed(1)),
    spreadMm: Number(robustSigma(kept.map((f) => f.handLength)).toFixed(2)),
    samples: kept.length,
    calibrated,
  };
}

/**
 * Several scans of one hand as one: each is a bit off in its own way, so together they are nearer to the hand
 * and a next one changes less. Scans with a card know the size too, so when there is one the others don't count.
 */
export function mergeScans(scans: Measurements[]): Measurements | undefined {
  const withCard = scans.filter((m) => !m.unscaled);
  const use = withCard.length ? withCard : scans;
  const last = use.at(-1);
  if (!last || use.length === 1) return last;
  const mid = (of: (m: Measurements) => number | undefined) => {
    const v = use.map(of).filter((x): x is number => x !== undefined);
    return v.length ? Number(median(v).toFixed(1)) : undefined;
  };
  const fingers = (['index', 'middle', 'ring'] as const).flatMap((f) => {
    const mm = mid((m) => m.fingerMm?.[f]);
    return mm === undefined ? [] : [[f, mm] as const];
  });
  return {
    ...last,
    handLengthMm: mid((m) => m.handLengthMm)!,
    palmWidthMm: mid((m) => m.palmWidthMm)!,
    indexLengthMm: mid((m) => m.indexLengthMm)!,
    middleLengthMm: mid((m) => m.middleLengthMm)!,
    thumbIndexSpanMm: mid((m) => m.thumbIndexSpanMm)!,
    ...(fingers.length
      ? { fingerMm: Object.fromEntries(fingers), fingerScans: use.filter((m) => m.fingerMm).length }
      : {}),
    samples: use.reduce((n, m) => n + m.samples, 0),
    scans: use.length,
  };
}

/**
 * Least-squares line through (measured, true) pairs; used by scripts/calibrate.ts after
 * tape-measuring a group of hands.
 */
export function fitLine(pairs: Array<[number, number]>): LinearCal & { r2: number } {
  const n = pairs.length;
  if (n < 2) return { a: 1, b: 0, r2: 0 };
  const mx = pairs.reduce((s, p) => s + p[0], 0) / n;
  const my = pairs.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of pairs) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  const a = sxx === 0 ? 1 : sxy / sxx;
  const b = my - a * mx;
  const r2 = sxx === 0 || syy === 0 ? 0 : (sxy * sxy) / (sxx * syy);
  return { a, b, r2 };
}

/* ── Perspective correction ──────────────────────────────────────────
 * With the card's four corners we know a plane-to-plane mapping (homography) from image pixels
 * to millimetres on the table. Landmarks mapped through it are free of the perspective error a
 * single px→mm scale leaves when the phone is not held exactly parallel to the table.
 */
/** Four corners, from the top left, clockwise. */
export type Quad = [Pt, Pt, Pt, Pt];
export type Homography = [number, number, number, number, number, number, number, number, number];

function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r]![c]!) > Math.abs(M[p]![c]!)) p = r;
    if (Math.abs(M[p]![c]!) < 1e-12) throw new Error('degenerate corners');
    [M[c], M[p]] = [M[p]!, M[c]!];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r]![c]! / M[c]![c]!;
      for (let k = c; k <= n; k++) M[r]![k] = M[r]![k]! - f * M[c]![k]!;
    }
  }
  return M.map((row, i) => row[n]! / row[i]!);
}

/** Homography mapping the four `src` points onto the four `dst` points. */
export function homography(src: Quad, dst: Quad): Homography {
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i]!;
    const { x: u, y: v } = dst[i]!;
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const h = solve(A, b);
  return [h[0]!, h[1]!, h[2]!, h[3]!, h[4]!, h[5]!, h[6]!, h[7]!, 1];
}

export function applyH(H: Homography, p: Pt): Pt {
  const w = H[6] * p.x + H[7] * p.y + H[8];
  return { x: (H[0] * p.x + H[1] * p.y + H[2]) / w, y: (H[3] * p.x + H[4] * p.y + H[5]) / w };
}

/**
 * Four corners in the order top-left, top-right, bottom-right, bottom-left, whatever order they were
 * tapped in: sorted by their direction from the middle (image pixels, so y runs down).
 */
export function orderCorners(c: Quad): Quad {
  const cx = c.reduce((s, p) => s + p.x, 0) / 4;
  const cy = c.reduce((s, p) => s + p.y, 0) / 4;
  const turn = (p: Pt) => Math.atan2(p.y - cy, p.x - cx);
  return [...c].sort((a, b) => turn(a) - turn(b)) as Quad;
}

/**
 * Image → table-millimetre homography from the four card corners (pixels, in any order). The longer
 * pair of sides is taken as the card's 85.6 mm edge, whichever way the card lies.
 */
export function cardHomography(corners: Quad): Homography {
  const c = orderCorners(corners);
  const [tl, tr, br, bl] = c;
  const horiz = (dist(tl, tr) + dist(bl, br)) / 2;
  const vert = (dist(tl, bl) + dist(tr, br)) / 2;
  const [w, h] = horiz >= vert ? [CARD_MM.long, CARD_MM.short] : [CARD_MM.short, CARD_MM.long];
  return homography(c, [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ]);
}

/** Landmarks (normalised to a w×h image) mapped to table millimetres. */
export function landmarksToMm(lm: Landmark[], w: number, h: number, H: Homography): Pt[] {
  return lm.map((p) => applyH(H, { x: p.x * w, y: p.y * h }));
}

/** Hand dimensions in millimetres from landmarks already on the table plane. */
export function handDimensionsFromMm(P: Pt[]): Dims {
  const at = (i: number) => P[i] as Pt;
  return {
    handLength: dist(at(0), at(12)),
    palmWidth: dist(at(5), at(17)),
    indexLength: chain([at(5), at(6), at(7), at(8)]),
    middleLength: chain([at(9), at(10), at(11), at(12)]),
    thumbIndexSpan: dist(at(4), at(8)),
  };
}

/** Apply a calibration to dimensions that are already in millimetres. */
export function calibrate(d: Dims, cal: Calibration = IDENTITY_CALIBRATION): Dims {
  const out = {} as Dims;
  for (const k of Object.keys(d) as DimKey[]) out[k] = cal.dims[k].a * d[k] + cal.dims[k].b;
  return out;
}

/**
 * The measured hand, for drawing: each landmark's median across the frames, then turned with the fingers
 * up, whichever way the hand was held in front of the camera.
 */
export function handToDraw(frames: Pt[][]): Pt[] {
  const n = frames[0]?.length ?? 0;
  const hand = Array.from({ length: n }, (_, i) => ({
    x: median(frames.map((f) => f[i]!.x)),
    y: median(frames.map((f) => f[i]!.y)),
  }));
  if (n < 21) return hand;
  const [wrist, middle, ring] = [hand[0]!, hand[9]!, hand[13]!];
  // From the wrist to between the middle knuckles becomes straight up (y runs down).
  const x = (middle.x + ring.x) / 2 - wrist.x;
  const y = (middle.y + ring.y) / 2 - wrist.y;
  const len = Math.hypot(x, y) || 1;
  const [cos, sin] = [-y / len, -x / len];
  return hand.map((p) => {
    const [dx, dy] = [p.x - wrist.x, p.y - wrist.y];
    return { x: wrist.x + dx * cos - dy * sin, y: wrist.y + dx * sin + dy * cos };
  });
}

/** True when any hand landmark falls inside the card quadrilateral (hand lying on the card). */
export function handOnCard(lm: Landmark[], w: number, h: number, quad: Quad): boolean {
  const inside = (p: Pt) => {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = quad[i]!;
      const b = quad[(i + 1) % 4]!;
      const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
      const s = Math.sign(cross);
      if (s === 0) continue;
      if (sign === 0) sign = s;
      else if (s !== sign) return false;
    }
    return true;
  };
  return lm.some((p) => inside({ x: p.x * w, y: p.y * h }));
}
