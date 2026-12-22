/**
 * Finds a bank card in a picture, without any library. The card lies roughly where the on-screen guide
 * asks for it: a little turned, on any table, seen by a phone that is rarely held quite level.
 *
 * From coarse to fine:
 *  1. on a small copy, every card-shaped outline from −12° to 12° and in every likely size, scored by how
 *     much of an edge runs along its four sides;
 *  2. the best of those pulled onto the straightest edges nearby. A side that fell on something else is
 *     put where the card's proportions say it must be, and tried again;
 *  3. the winners once more in the sharp picture, to a fraction of a pixel.
 * An outline only counts when a phone's camera could see a flat card like that, and when what lies along its
 * sides stops at its corners: on a checked cloth the lines run on, on a card they don't.
 *
 * Measured on rendered tables (scripts/scan-bench, 22 Dec 2026: plain, checked, tiled and ruled surfaces, six
 * cards, noise, blur and a tilted phone): 97% of cards found on plain tables and 89% on patterned ones, none of
 * 299 in the wrong place, one card "seen" on 160 tables without one. Corners within 0.3% of the card's length
 * and the hand beside it within 0.3% (medians). Corners tapped by hand leave the hand 8% off when not snapped.
 */
import {
  CARD_ASPECT,
  CARD_MM,
  cardHomography,
  dist,
  homography,
  orderCorners,
  type Homography,
  type Pt,
  type Quad,
} from './measure.js';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Part of a picture: RGBA pixels of `area`, which lies inside a frame of `frame` pixels. */
export interface View {
  data: Uint8ClampedArray;
  area: Rect;
  frame: { w: number; h: number };
}
export interface CardFind {
  /** In frame pixels. */
  quad: Quad;
  /** How much of an edge runs along the sides, 0–4 (1 per side). */
  score: number;
}

/** The guide's width as a share of the search area's: the area is the guide with 30% of its width around it. */
export const GUIDE_SHARE = 1 / 1.6;
/** An outline is a card from this much evidence on: all sides together, and on the weakest one. */
const ENOUGH = { score: 2.6, side: 0.45 };
/** Widths (pixels) the search area is brought back to, from coarse to fine. */
const COARSE = 104;
const RAD = Math.PI / 180;

interface Plane {
  a: Float32Array;
  w: number;
  h: number;
}
/** Brightness, and warm against cool: an orange card on a grey table is only visible in the second. */
type Planes = [Plane, Plane];

function shrink(v: View, f: number): Planes {
  const w = Math.floor(v.area.w / f);
  const h = Math.floor(v.area.h / f);
  const light = new Float32Array(w * h);
  const warm = new Float32Array(w * h);
  const n = f * f;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let j = 0; j < f; j++) {
        let i = ((y * f + j) * v.area.w + x * f) * 4;
        for (let k = 0; k < f; k++, i += 4) {
          r += v.data[i]!;
          g += v.data[i + 1]!;
          b += v.data[i + 2]!;
        }
      }
      light[y * w + x] = (0.3 * r + 0.59 * g + 0.11 * b) / n;
      warm[y * w + x] = (0.5 * (r - b)) / n;
    }
  return [
    { a: light, w, h },
    { a: warm, w, h },
  ];
}

/** A pixel between pixels; outside the plane its border carries on. */
function at(p: Plane, x: number, y: number): number {
  const cx = Math.max(0, Math.min(p.w - 1.001, x));
  const cy = Math.max(0, Math.min(p.h - 1.001, y));
  const x0 = cx | 0;
  const y0 = cy | 0;
  const fx = cx - x0;
  const fy = cy - y0;
  const i = y0 * p.w + x0;
  const j = i + p.w;
  return (p.a[i]! * (1 - fx) + p.a[i + 1]! * fx) * (1 - fy) + (p.a[j]! * (1 - fx) + p.a[j + 1]! * fx) * fy;
}

/** What a step of `s` grey levels is worth as evidence: at most 1, so no bit of print can outweigh the rest. */
const HALF = 3;

/** Prefers outlines about as large as the guide: the player fits the card to it. */
const sizePenalty = (share: number) => 0.2 * (Math.log(share / GUIDE_SHARE) / 0.25) ** 2;

/* ── 1. Every outline on a small copy ───────────────────────────────── */

const MAX_TURN = 12;
const TURN_STEP = 3;
const MIN_SHARE = 0.48;
const MAX_SHARE = 0.8;
const KEEP = 10;
/** Stretches a side is cut into; corners are round, so its ends are left out. */
const LONG_CUTS = 6;
const SHORT_CUTS = 4;
const INSET = 0.07;

interface Candidate {
  cx: number;
  cy: number;
  width: number;
  turn: number;
  score: number;
}

/** Running sums of the step across vertical lines (down each column) and across horizontal ones (along each row). */
function steps(p: Plane, turn: number): { down: Float32Array; along: Float32Array } {
  const { w, h } = p;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const mx = (w - 1) / 2;
  const my = (h - 1) / 2;
  const R = new Float32Array(w * h);
  for (let v = 0; v < h; v++)
    for (let u = 0; u < w; u++)
      R[v * w + u] = at(p, mx + (u - mx) * c - (v - my) * s, my + (u - mx) * s + (v - my) * c);
  const down = new Float32Array(w * (h + 1));
  const along = new Float32Array((w + 1) * h);
  for (let u = 2; u < w - 2; u++) {
    let sum = 0;
    for (let v = 0; v < h; v++) {
      const i = v * w + u;
      sum += (R[i + 1]! + R[i + 2]! - R[i - 1]! - R[i - 2]!) / 3;
      down[u * (h + 1) + v + 1] = sum;
    }
  }
  for (let v = 2; v < h - 2; v++) {
    let sum = 0;
    for (let u = 0; u < w; u++) {
      const i = v * w + u;
      sum += (R[i + w]! + R[i + 2 * w]! - R[i - w]! - R[i - 2 * w]!) / 3;
      along[v * (w + 1) + u + 1] = sum;
    }
  }
  return { down, along };
}

const cuts = (len: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => Math.round(INSET * len + ((1 - 2 * INSET) * len * i) / n));

/**
 * Evidence for a side of length `len` on every line, from every start: the mean over its stretches.
 * `lines` lines of `size` pixels each, `starts` possible starts per line.
 */
function sideEvidence(
  sums: [Float32Array, Float32Array],
  lines: number,
  size: number,
  len: number,
  n: number,
  starts: number,
): Float32Array {
  const out = new Float32Array(lines * starts);
  const c = cuts(len, n);
  const [S, T] = sums;
  for (let k = 0; k < n; k++) {
    const a = c[k]!;
    const b = c[k + 1]!;
    const half = HALF * (b - a);
    for (let line = 2; line < lines - 2; line++) {
      const p = line * (size + 1) + 2;
      const o = line * starts;
      for (let i = 0; i < starts; i++) {
        const s = Math.abs(S[p + i + b]! - S[p + i + a]!) + Math.abs(T[p + i + b]! - T[p + i + a]!);
        out[o + i] = out[o + i]! + s / (s + half) / n;
      }
    }
  }
  return out;
}

function outlines(planes: Planes): Candidate[] {
  const { w, h } = planes[0];
  const all: Candidate[] = [];
  for (let deg = -MAX_TURN; deg <= MAX_TURN; deg += TURN_STEP) {
    const turn = deg * RAD;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const [light, warm] = [steps(planes[0], turn), steps(planes[1], turn)];
    for (let cw = Math.round(MIN_SHARE * w); cw <= MAX_SHARE * w; cw += 2) {
      const ch = Math.round(cw / CARD_ASPECT);
      const nu = w - cw - 4;
      const nv = h - ch - 4;
      if (nu < 1 || nv < 1) break;
      const penalty = sizePenalty(cw / w);
      const hor = sideEvidence([light.along, warm.along], h, w, cw, LONG_CUTS, nu);
      const ver = sideEvidence([light.down, warm.down], w, h, ch, SHORT_CUTS, nv);
      // The best three places for this size and turn.
      const best: Array<[score: number, i: number, j: number]> = [];
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const score =
            hor[(j + 2) * nu + i]! +
            hor[(j + 2 + ch) * nu + i]! +
            ver[(i + 2) * nv + j]! +
            ver[(i + 2 + cw) * nv + j]! -
            penalty;
          if (best.length === 3 && score <= best[2]![0]) continue;
          const near = best.findIndex((x) => Math.abs(x[1] - i) < 4 && Math.abs(x[2] - j) < 4);
          if (near < 0) best.push([score, i, j]);
          else if (score > best[near]![0]) best[near] = [score, i, j];
          best.sort((x, y) => y[0] - x[0]);
          if (best.length > 3) best.pop();
        }
      for (const [score, i, j] of best) {
        const u = i + 2 + cw / 2 - (w - 1) / 2;
        const v = j + 2 + ch / 2 - (h - 1) / 2;
        all.push({
          cx: (w - 1) / 2 + u * c - v * s,
          cy: (h - 1) / 2 + u * s + v * c,
          width: cw,
          turn,
          score,
        });
      }
    }
  }
  all.sort((a, b) => b.score - a.score);
  const kept: Candidate[] = [];
  for (const a of all) {
    const same = kept.some(
      (k) =>
        Math.hypot(k.cx - a.cx, k.cy - a.cy) < 4 &&
        Math.abs(k.width - a.width) < 5 &&
        Math.abs(k.turn - a.turn) < 4 * RAD,
    );
    if (!same) kept.push(a);
    if (kept.length >= KEEP) break;
  }
  return kept;
}

/* ── 2 and 3. Pulling an outline onto the real edges ────────────────── */

interface Outline {
  quad: Quad;
  /** Evidence per side: top, right, bottom, left. */
  sides: number[];
  score: number;
}

/**
 * Evidence along one line, from the mean step on each of its stretches. The strongest third is left out:
 * the edge of a card runs along the whole side, print that happens to line up does not.
 */
function support(v: Float64Array): number {
  let sum = 0;
  let a = 0;
  let b = 0;
  let c = 0;
  for (const s of v) {
    const x = s / (s + HALF);
    sum += x;
    if (x > a) [a, b, c] = [x, a, b];
    else if (x > b) [b, c] = [x, b];
    else if (x > c) c = x;
  }
  return v.length > 6 ? (sum - a - b - c) / (v.length - 3) : (sum - a - b) / (v.length - 2);
}

interface Edge {
  A: Pt;
  B: Pt;
  /** Evidence, 0–1; less what `carriesOn` says against it. */
  s: number;
}

/** Edges tried per side, and how good they must be next to the best one there. */
const WANT = 4;
const KEEP_SHARE = 0.7;
/** How far from a side to compare, as shares of the long side: clear of the edge itself, before any print. */
const ACROSS = [0.025, 0.04, 0.055];

/**
 * Whether the surroundings carry on across a line, 0–1. A card covers what it lies on: the lines of a
 * checked cloth, of tiles or of wood grain stop at its sides. They cross the sides of an outline that is
 * itself made of them. So: how alike are the changes along the line, just outside and just inside? On 480
 * rendered tables that is 0.02 for a real card (never above 0.14) and mostly 0.6–0.9 for a pattern.
 */
function carriesOn(planes: Planes, A: Pt, B: Pt, long: number): number {
  const len = dist(A, B);
  const tx = (B.x - A.x) / len;
  const ty = (B.y - A.y) / len;
  const n = Math.round(len * 0.9);
  let both = 0;
  let inner = 0;
  let outer = 0;
  for (const p of planes)
    for (const share of ACROSS)
      for (let k = 0; k < n; k += 2) {
        const x = A.x + tx * (0.05 * len + k);
        const y = A.y + ty * (0.05 * len + k);
        // Corners run clockwise with y down, so inside is to the right of the line.
        const change = (d: number) =>
          at(p, x - ty * d + 1.5 * tx, y + tx * d + 1.5 * ty) -
          at(p, x - ty * d - 1.5 * tx, y + tx * d - 1.5 * ty);
        const inside = change(share * long);
        const outside = change(-share * long);
        both += inside * outside;
        inner += inside * inside;
        outer += outside * outside;
      }
  // A calm table has only noise, which is alike nowhere.
  const calm = n * planes.length * ACROSS.length;
  return Math.max(0, both) / Math.sqrt((inner + calm) * (outer + calm));
}

/**
 * The mean step across the line A–B, between two shares of its length, at every distance up to `reach`
 * from it: one row per plane, with its sign (from outside to inside).
 */
function stepAcross(planes: Planes, A: Pt, B: Pt, from: number, to: number, reach: number): Float64Array[] {
  const len = dist(A, B);
  const tx = (B.x - A.x) / len;
  const ty = (B.y - A.y) / len;
  const per = Math.max(6, Math.round(((to - from) * len) / 1.5));
  const size = 2 * reach + 1;
  const profile = new Float64Array(size + 4);
  return planes.map((p) => {
    const step = new Float64Array(size);
    for (let j = 0; j < per; j++) {
      const t = (from + ((to - from) * (j + 0.5)) / per) * len;
      const x = A.x + tx * t;
      const y = A.y + ty * t;
      for (let o = 0; o < size + 4; o++)
        profile[o] = at(p, x - ty * (o - reach - 2), y + tx * (o - reach - 2));
      for (let o = 0; o < size; o++)
        step[o] = step[o]! + (profile[o + 3]! + profile[o + 4]! - profile[o + 1]! - profile[o]!) / 3 / per;
    }
    return step;
  });
}

/**
 * Whether an outline stops halfway across something bigger: two opposite sides run on past the same
 * corners as the very same edge, with the same step in brightness and colour. A line of the tablecloth
 * that happens to lie there steps otherwise.
 */
function cutShort(planes: Planes, q: Quad): boolean {
  const runsOn = (from: Pt, to: Pt) => {
    const [side, past] = [
      stepAcross(planes, from, to, 0.65, 0.93, 1),
      stepAcross(planes, from, to, 1.07, 1.3, 1),
    ];
    const strongest = (s: Float64Array[]) =>
      [0, 1, 2]
        .map((o) => [s[0]![o]!, s[1]![o]!] as const)
        .reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a));
    const [a, b] = [strongest(side), strongest(past)];
    return Math.hypot(...a) > HALF && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.35 * Math.hypot(...a);
  };
  return [0, 1, 2, 3].some((i) => {
    const [a, b, c, d] = [0, 1, 2, 3].map((k) => q[(i + k) % 4]!) as Quad;
    return runsOn(d, a) && runsOn(c, b);
  });
}

/**
 * The best straight edges within `reach` pixels of the line A–B, best first: at most `want`, each
 * clearly another line. On a checked cloth or a printed card the strongest one is often not the card's.
 */
function edgesNear(
  planes: Planes,
  A: Pt,
  B: Pt,
  long: number,
  reach: number,
  n: number,
  want: number,
): Edge[] {
  const len = dist(A, B);
  const tx = (B.x - A.x) / len;
  const ty = (B.y - A.y) / len;
  const size = 2 * reach + 1;
  // Per stretch: the mean step across the line, at every distance from it.
  const step: Float64Array[] = [];
  const where: number[] = [];
  const share = (1 - 2 * INSET) / n;
  for (let i = 0; i < n; i++) {
    where.push(INSET + share * (i + 0.5));
    const [light, warm] = stepAcross(planes, A, B, INSET + share * i, INSET + share * (i + 1), reach);
    step.push(light!.map((x, o) => Math.abs(x) + Math.abs(warm![o]!)));
  }
  const value = (i: number, o: number) => {
    const x = o + reach;
    if (x < 0 || x > size - 1) return 0;
    const f = Math.floor(x);
    return step[i]![f]! * (1 - x + f) + step[i]![Math.min(size - 1, f + 1)]! * (x - f);
  };
  // Every line that starts and ends within reach, but doesn't turn too far.
  const turn = Math.max(3, reach * 0.8);
  const v = new Float64Array(n);
  const table = new Float64Array(size * size).fill(-1);
  for (let a = -reach; a <= reach; a++)
    for (let b = Math.ceil(Math.max(-reach, a - turn)); b <= Math.min(reach, a + turn); b++) {
      for (let i = 0; i < n; i++) v[i] = value(i, a + (b - a) * where[i]!);
      table[(a + reach) * size + b + reach] = support(v);
    }
  const found: Edge[] = [];
  let first = 0;
  while (found.length < want) {
    let k = 0;
    for (let i = 1; i < table.length; i++) if (table[i]! > table[k]!) k = i;
    const s = table[k]!;
    first = Math.max(first, s);
    if (s < 0.3 * first) break;
    const a0 = Math.floor(k / size) - reach;
    const b0 = (k % size) - reach;
    // Lines next to it are the same edge.
    for (let a = Math.max(-reach, a0 - 3); a <= Math.min(reach, a0 + 3); a++)
      for (let b = Math.max(-reach, b0 - 3); b <= Math.min(reach, b0 + 3); b++)
        if (Math.abs(a - a0) + Math.abs(b - b0) < 5) table[(a + reach) * size + b + reach] = -1;
    const [a, b] = exact(a0, b0);
    const line = { A: { x: A.x - ty * a, y: A.y + tx * a }, B: { x: B.x - ty * b, y: B.y + tx * b } };
    found.push({ ...line, s: s - carriesOn(planes, line.A, line.B, long) });
  }
  found.sort((p, q) => q.s - p.s);
  return found.filter((e) => e.s >= KEEP_SHARE * found[0]!.s);

  /** To a fraction of a pixel: the top of each stretch's peak, and a weighted line through those. */
  function exact(a0: number, b0: number): [number, number] {
    let sw = 0;
    let st = 0;
    let so = 0;
    let stt = 0;
    let sto = 0;
    for (let i = 0; i < n; i++) {
      const t = where[i]!;
      const near = Math.round(a0 + (b0 - a0) * t);
      let top = near;
      for (const o of [near - 1, near + 1]) if (value(i, o) > value(i, top)) top = o;
      const [l, m, r] = [value(i, top - 1), value(i, top), value(i, top + 1)];
      const bend = l - 2 * m + r;
      const o = top + (bend < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (l - r)) / bend)) : 0);
      const w = m + 1e-6;
      sw += w;
      st += w * t;
      so += w * o;
      stt += w * t * t;
      sto += w * t * o;
    }
    const det = sw * stt - st * st;
    const slope = det > 1e-9 ? (sw * sto - st * so) / det : 0;
    const base = (so - slope * st) / sw;
    return [Math.abs(base - a0) < 2 ? base : a0, Math.abs(base + slope - b0) < 2 ? base + slope : b0];
  }
}

function crossing(p: Edge, q: Edge): Pt {
  const d = (p.A.x - p.B.x) * (q.A.y - q.B.y) - (p.A.y - p.B.y) * (q.A.x - q.B.x);
  const m = p.A.x * p.B.y - p.A.y * p.B.x;
  const n = q.A.x * q.B.y - q.A.y * q.B.x;
  return {
    x: (m * (q.A.x - q.B.x) - (p.A.x - p.B.x) * n) / d,
    y: (m * (q.A.y - q.B.y) - (p.A.y - p.B.y) * n) / d,
  };
}

const longSide = (q: Quad) => (dist(q[0], q[1]) + dist(q[3], q[2])) / 2;

/**
 * Pulls the four sides of an outline onto edges within `reach` (a share of its length). Not each side onto
 * its own best one, but together: the most evidence among all combinations that `could` be a card.
 */
function pull(
  planes: Planes,
  q: Quad,
  reach: number,
  could: (q: Quad) => boolean,
  want = WANT,
): Outline | null {
  const long = longSide(q);
  const r = Math.max(2, Math.round(reach * long));
  const side = (i: number) => edgesNear(planes, q[i]!, q[(i + 1) % 4]!, long, r, i % 2 ? 6 : 8, want);
  const [top, right, bottom, left] = [side(0), side(1), side(2), side(3)];
  let best: Outline | null = null;
  for (const a of top)
    for (const b of right)
      for (const c of bottom)
        for (const d of left) {
          const score = a.s + b.s + c.s + d.s;
          if (best && score <= best.score) continue;
          const quad: Quad = [crossing(d, a), crossing(a, b), crossing(b, c), crossing(c, d)];
          if (could(quad)) best = { quad, sides: [a.s, b.s, c.s, d.s], score };
        }
  return best;
}

/** Three sides found and one not: the outline with that side where the card's proportions put it. */
function repaired({ quad, sides }: Outline): Quad | null {
  const weak = sides.indexOf(Math.min(...sides));
  const rest = (sides.reduce((a, b) => a + b, 0) - sides[weak]!) / 3;
  if (sides[weak]! > 0.7 * rest) return null;
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => quad[(weak + i) % 4]!) as Quad;
  // The side opposite (c–d) stays; the two beside it get the length that goes with it.
  const len = weak % 2 ? dist(c, d) * CARD_ASPECT : dist(c, d) / CARD_ASPECT;
  const towards = (from: Pt, to: Pt): Pt => {
    const k = len / dist(from, to);
    return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
  };
  const out = [...quad] as Quad;
  out[weak] = towards(d, a);
  out[(weak + 1) % 4] = towards(c, b);
  return out;
}

/** A phone films with a lens of about 0.77 × the picture's long side; the checks hardly depend on it. */
const FOCAL = 0.77;
/** How far off a rectangle, a card's proportions and straight above (degrees) an outline may be. */
const FOUND = { square: 0.045, stretch: 0.04, tilt: 24 };
/** The same when someone pointed the card out: it is one, so only a real mistake is refused. */
const POINTED_OUT = { square: 0.08, stretch: 0.08, tilt: 40 };

/** The outline as a card (1.586 × 1) seen through the lens: where its two directions point. */
function throughLens(
  q: Quad,
  frame: { w: number; h: number },
): { square: number; stretch: number; tilt: number } {
  const f = FOCAL * Math.max(frame.w, frame.h);
  const seen = q.map((p) => ({ x: (p.x - frame.w / 2) / f, y: (p.y - frame.h / 2) / f })) as Quad;
  let H: Homography;
  try {
    H = homography(
      [
        { x: 0, y: 0 },
        { x: CARD_ASPECT, y: 0 },
        { x: CARD_ASPECT, y: 1 },
        { x: 0, y: 1 },
      ],
      seen,
    );
  } catch {
    return { square: 1, stretch: 1, tilt: 90 };
  }
  const [ax, ay, az, bx, by, bz] = [H[0], H[3], H[6], H[1], H[4], H[7]];
  const la = Math.hypot(ax, ay, az);
  const lb = Math.hypot(bx, by, bz);
  const facing = (ax * by - ay * bx) / (la * lb);
  return {
    // 0 when its sides are at right angles, 0 when it has a card's proportions.
    square: Math.abs(ax * bx + ay * by + az * bz) / (la * lb),
    stretch: Math.abs(Math.log(la / lb)),
    tilt: Math.acos(Math.max(-1, Math.min(1, facing))) / RAD,
  };
}
/** Could a phone's camera see a flat card like this, from not too far aside? */
function couldBeCard(q: Quad, frame: { w: number; h: number }, limit = FOUND): boolean {
  if (!q.every((p) => Number.isFinite(p.x + p.y))) return false;
  const { square, stretch, tilt } = throughLens(q, frame);
  return square < limit.square && stretch < limit.stretch && tilt < limit.tilt;
}

/** Between planes of different sizes: pixel centres stay where they are. */
const scaled = (q: Quad, k: number): Quad =>
  q.map((p) => ({ x: (p.x + 0.5) * k - 0.5, y: (p.y + 0.5) * k - 0.5 })) as Quad;
const inFrame = (v: View, q: Quad, k: number): Quad =>
  scaled(q, k).map((p) => ({ x: p.x + v.area.x, y: p.y + v.area.y })) as Quad;
const enough = (o: Outline) => o.score >= ENOUGH.score && Math.min(...o.sides) >= ENOUGH.side;

/** How far each step shrinks the picture. */
function levels(width: number): [coarse: number, mid: number, sharp: number] {
  const coarse = Math.max(1, Math.round(width / COARSE));
  return [coarse, Math.max(1, Math.round(coarse / 2)), Math.max(1, Math.round(coarse / 4))];
}

/** Looks for a card in `area`, which is the on-screen guide with 30% of its width around it. */
export function findCard(v: View): CardFind | null {
  const [f0, f1, f2] = levels(v.area.w);
  const small = shrink(v, f0);
  if (small[0].w < 40 || small[0].h < 30) return null;
  const mid = f1 === f0 ? small : shrink(v, f1);
  const size = (q: Quad, plane: Plane) => sizePenalty(longSide(q) / plane.w);
  const round: Outline[] = [];
  for (const c of outlines(small)) {
    const a = c.width / 2;
    const b = a / CARD_ASPECT;
    const cos = Math.cos(c.turn);
    const sin = Math.sin(c.turn);
    const start = [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(([x, y]) => ({ x: c.cx + x! * cos - y! * sin, y: c.cy + x! * sin + y! * cos })) as Quad;
    const from = scaled(start, f0 / f1);
    const could = (q: Quad) => couldBeCard(inFrame(v, q, f1), v.frame);
    let o = pull(mid, from, 0.06, could);
    if (!o) {
      // One side was out of reach: where the other three say it must be.
      const three = pull(mid, from, 0.06, () => true, 1);
      const again = three && repaired(three);
      o = again && pull(mid, again, 0.06, could);
    }
    if (o) round.push(o);
  }
  round.sort((x, y) => y.score - size(y.quad, mid[0]) - x.score + size(x.quad, mid[0]));
  const sharp = f2 === f1 ? mid : shrink(v, f2);
  let best: Outline | null = null;
  for (const r of round.slice(0, 3)) {
    const o = pull(sharp, scaled(r.quad, f1 / f2), 0.02, (q) => couldBeCard(inFrame(v, q, f2), v.frame), 1);
    if (!o || cutShort(sharp, o.quad)) continue;
    if (!best || o.score - size(o.quad, sharp[0]) > best.score - size(best.quad, sharp[0])) best = o;
  }
  return best && enough(best) ? { quad: inFrame(v, best.quad, f2), score: best.score } : null;
}

/** Pulls roughly known corners onto the card's edges; null when there is no card there. */
function settle(v: View, corners: Quad, reach: number, limit: typeof FOUND): CardFind | null {
  const local = corners.map((p) => ({ x: p.x - v.area.x, y: p.y - v.area.y })) as Quad;
  // As sharp as a full search would look at a card of this size.
  const [, f1, f2] = levels(longSide(local) / GUIDE_SHARE);
  const could = (f: number) => (q: Quad) => couldBeCard(inFrame(v, q, f), v.frame, limit);
  const first = pull(shrink(v, f1), scaled(local, 1 / f1), reach, could(f1));
  const o = first && pull(shrink(v, f2), scaled(first.quad, f1 / f2), 0.02, could(f2), 1);
  return o && enough(o) ? { quad: inFrame(v, o.quad, f2), score: o.score } : null;
}

/** The card again, near where it was a moment ago; `reach` is how far it may have moved (share of its length). */
export const followCard = (v: View, last: Quad, reach = 0.05): CardFind | null =>
  settle(v, last, reach, FOUND);

/** Corners as someone tapped them, in any order: from the top left, clockwise, with a long side first. */
function asCard(taps: Quad): Quad {
  const [a, b, c, d] = orderCorners(taps);
  return dist(a, b) + dist(c, d) >= dist(b, c) + dist(d, a) ? [a, b, c, d] : [d, a, b, c];
}

/** The part of a picture to look at for a card with these corners. */
export function around(taps: Quad): Rect {
  const xs = taps.map((p) => p.x);
  const ys = taps.map((p) => p.y);
  const pad = 0.2 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}

/**
 * Picture → table (millimetres) from four corners someone tapped. A finger is easily a few pixels off, and
 * correcting for the phone's angle magnifies that: corners 1.5% off put the hand 8% off (median), one in
 * ten by 20%. So the corners first snap to the card's own edges. When those can't be found, one scale for
 * the whole picture is the better guess (3%). Null when the four corners can't be a card's.
 */
export function mappingFromTaps(taps: Quad, v: View | null): Homography | null {
  const q = asCard(taps);
  const [top, right, bottom, left] = q.map((p, i) => dist(p, q[(i + 1) % 4]!)) as [
    number,
    number,
    number,
    number,
  ];
  const shape = (top + bottom) / (left + right) / CARD_ASPECT;
  const uneven = Math.max(top / bottom, bottom / top, left / right, right / left);
  // Said this way round, so corners tapped on one spot (0 ÷ 0) are refused too.
  if (!(shape > 0.68 && shape < 1.45 && uneven < 1.6)) return null;
  // A finger's width further or nearer catches other lines; an outline straight from above wins.
  const reaches = [0.09, 0.05, 0.13];
  for (const limit of [FOUND, POINTED_OUT]) {
    const fits = reaches.map((r) => v && settle(v, q, r, limit)).filter((x) => x !== null);
    if (fits.length) return cardHomography(fits.reduce((a, b) => (b.score > a.score ? b : a)).quad);
  }
  const k = CARD_MM.long / (top + bottom) + CARD_MM.short / (left + right);
  return [k, 0, 0, 0, k, 0, 0, 0, 1];
}
