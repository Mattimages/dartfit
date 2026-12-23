/**
 * How a hand holds a dart: the joints of the hand model (public/hand/hand.bin), given the player's own
 * proportions and closed around a barrel of the real size. Pure geometry, in millimetres.
 *
 * The hand's own axes: the wrist is the origin, x runs towards the little finger, y towards the
 * fingertips, z out of the back of the hand. The dart lies across the fingers, its point towards +x: the
 * way a dart is held, with the thumb on the near side when you look at the palm.
 */
export type V3 = [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
/** The part of `a` at right angles to the unit vector `n`, made one long. */
const across = (a: V3, n: V3) => unit(sub(a, mul(n, dot(a, n))));

export interface HandSize {
  handLengthMm: number;
  palmWidthMm: number;
  indexLengthMm: number;
  middleLengthMm: number;
  /** How wide the index finger is at its last joint, mm. */
  indexWidthMm: number;
}
export interface Held {
  /** Thickness of the barrel, mm. */
  diameterMm: number;
  /** Fingers on the dart, the thumb included. */
  fingers: 2 | 3 | 4;
  /** 0: held out on the fingertips, so you can see it. 1: folded into the hand, the way people throw. */
  fold?: number;
}

/** The ruler sizes of a usual hand (`config.reference` of the engine) and the model's own length. */
const USUAL = { handLengthMm: 185, palmWidthMm: 78, indexLengthMm: 78, middleLengthMm: 85 };
const MODEL_LENGTH = 190;
/** The model's own index finger there: thinner than most people's. */
const MODEL_FINGER = 15;

/** The model's joints per finger: knuckle, the two joints after it, and the tip. */
export const CHAINS = {
  thumb: [1, 2, 3, 4],
  index: [6, 7, 8, 9],
  middle: [11, 12, 13, 14],
  ring: [16, 17, 18, 19],
  little: [21, 22, 23, 24],
} as const;
export type Finger = keyof typeof CHAINS;
/** The bone in the palm that carries each finger. */
const ROOT: Record<Finger, number> = { thumb: 0, index: 5, middle: 10, ring: 15, little: 20 };
/** A fingertip is round at the end: how far from the last joint the middle of that roundness is, and how thick
 * the flesh is around it, mm, on the model once its skin is smoothed. */
export interface Tip {
  at: number;
  r: number;
  /** How far that middle lies from the bone, towards its back and sideways. */
  up?: number;
  side?: number;
}
export type Tips = Record<Finger, Tip>;
export const TIPS: Tips = {
  thumb: { at: 15.5, r: 6.95 },
  index: { at: 16, r: 4.55 },
  middle: { at: 17, r: 5 },
  ring: { at: 16.5, r: 4.85 },
  little: { at: 15, r: 4.1 },
};
/**
 * The room a fingertip takes up beside its neighbour, half of it, mm on the model: people's tips are narrower
 * than the joint before them (`config.fingers` of the engine, which counts on the same places).
 */
const HALF: Record<Finger, number> = { thumb: 7.9, index: 6.6, middle: 6.5, ring: 6.05, little: 5.5 };
/** How far a pad gives way under the barrel, mm: that is what makes it a patch of skin and not one point. */
export const PRESS_MM = 0.9;

/** What happens to the skin around one joint: moved from `from` to `to`, turned, and made longer or wider. */
export interface JointMove {
  from: V3;
  to: V3;
  /** Rows of the turn. */
  turn: [V3, V3, V3];
  /** The bone's direction in the model, and how much longer it is. */
  along: V3;
  long: number;
  wide: number;
}
export interface Pose {
  moves: JointMove[];
  /** The middle of the barrel's grip, on its axis, and which way the point goes. */
  grip: V3;
  axis: V3;
  /** How thick the barrel is where it is held, mm from the axis. */
  radiusMm: number;
  /** The fingers and the thumb as rounded sticks, for soft shadows. */
  sticks: Array<{ a: V3; b: V3; r: number }>;
  /** Where each finger touches, along the axis from `grip` (+ is towards the point). */
  touch: Partial<Record<Finger, number>>;
  /** Which way each finger pushes: from its pad to the middle of the barrel. */
  push: Partial<Record<Finger, V3>>;
  /** The last bone of each finger that holds: its directions, and what a millimetre of the model is on it. */
  tip: Partial<Record<Finger, Frame & { long: number; thick: number }>>;
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** The turn that brings the frame (a, n) onto (a2, n2). */
function turnFrom(a: V3, n: V3, a2: V3, n2: V3): [V3, V3, V3] {
  const s = cross(a, n);
  const s2 = cross(a2, n2);
  const row = (i: 0 | 1 | 2): V3 => add(add(mul(a, a2[i]), mul(n, n2[i])), mul(s, s2[i]));
  return [row(0), row(1), row(2)];
}

/** A bone's own directions: along it, out of the back of the finger, and sideways. */
export interface Frame {
  a: V3;
  up: V3;
}
/** Bent towards the pad by `x` radians. */
const bent = ({ a, up }: Frame, x: number): Frame => {
  const [c, s] = [Math.cos(x), Math.sin(x)];
  return { a: sub(mul(a, c), mul(up, s)), up: add(mul(up, c), mul(a, s)) };
};
/** `v` turned around the vector `w`, by its length in radians. */
function spun(v: V3, w: V3): V3 {
  const angle = len(w);
  if (angle < 1e-9) return v;
  const n = mul(w, 1 / angle);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return add(add(mul(v, c), mul(cross(n, v), s)), mul(n, dot(n, v) * (1 - c)));
}
const spin = (f: Frame, w: V3): Frame => ({ a: spun(f.a, w), up: spun(f.up, w) });

/** Three bones from `base`, each with its own frame. */
interface Chain {
  joints: [V3, V3, V3, V3];
  frames: [Frame, Frame, Frame];
}
function chain(base: V3, first: Frame, L: readonly number[], bend2: number, bend3: number): Chain {
  const f2 = bent(first, bend2);
  const f3 = bent(f2, bend3);
  const p1 = add(base, mul(first.a, L[0]!));
  const p2 = add(p1, mul(f2.a, L[1]!));
  return { joints: [base, p1, p2, add(p2, mul(f3.a, L[2]!))], frames: [first, f2, f3] };
}

/**
 * Least squares: moves `x` until the residuals are as small as they get (Levenberg–Marquardt, slopes by
 * small steps). About twenty joint angles, so this takes a few milliseconds.
 */
function settle(x: number[], residuals: (x: number[]) => number[], rounds = 60): number[] {
  const n = x.length;
  let r = residuals(x);
  const sum = (v: number[]) => v.reduce((t, e) => t + e * e, 0);
  let cost = sum(r);
  let damp = 1e-2;
  for (let round = 0; round < rounds; round++) {
    const J = x.map((v, i) => {
      const h = 1e-4;
      const y = [...x];
      y[i] = v + h;
      return residuals(y).map((e, k) => (e - r[k]!) / h);
    });
    let better = false;
    for (let attempt = 0; attempt < 8 && !better; attempt++) {
      // (JᵀJ + damping) step = −Jᵀr, by elimination.
      const A = J.map((ji, i) => [
        ...J.map((jj, j) => {
          let t = 0;
          for (let k = 0; k < ji.length; k++) t += ji[k]! * jj[k]!;
          return i === j ? t * (1 + damp) + 1e-9 : t;
        }),
        -ji.reduce((t, e, k) => t + e * r[k]!, 0),
      ]);
      for (let c = 0; c < n; c++) {
        let p = c;
        for (let i = c + 1; i < n; i++) if (Math.abs(A[i]![c]!) > Math.abs(A[p]![c]!)) p = i;
        [A[c], A[p]] = [A[p]!, A[c]!];
        for (let i = c + 1; i < n; i++) {
          const q = A[i]![c]! / A[c]![c]!;
          if (q) for (let k = c; k <= n; k++) A[i]![k]! -= q * A[c]![k]!;
        }
      }
      const step = new Array<number>(n).fill(0);
      for (let c = n - 1; c >= 0; c--) {
        let t = A[c]![n]!;
        for (let k = c + 1; k < n; k++) t -= A[c]![k]! * step[k]!;
        step[c] = t / A[c]![c]!;
      }
      const y = x.map((v, i) => v + step[i]!);
      const ry = residuals(y);
      const cy = sum(ry);
      if (cy < cost) {
        better = true;
        const gain = cost - cy;
        [x, r, cost] = [y, ry, cy];
        damp = Math.max(1e-7, damp * 0.3);
        if (gain < 1e-7 * cost) return x;
      } else damp *= 5;
    }
    if (!better) break;
  }
  return x;
}

/** The hand of this size with its joints in the model's own, open pose. */
function sized(bind: V3[], size: HandSize) {
  const k = size.handLengthMm / MODEL_LENGTH;
  const s = size.handLengthMm / USUAL.handLengthMm;
  const wide = clamp(size.palmWidthMm / (USUAL.palmWidthMm * s), 0.82, 1.22);
  const index = clamp(size.indexLengthMm / (USUAL.indexLengthMm * s), 0.8, 1.25);
  const middle = clamp(size.middleLengthMm / (USUAL.middleLengthMm * s), 0.8, 1.25);
  // Longer fingers on a hand of the same length means a shorter palm.
  const palm = clamp(
    (USUAL.handLengthMm - USUAL.middleLengthMm * middle) / (USUAL.handLengthMm - USUAL.middleLengthMm),
    0.75,
    1.25,
  );
  const factor: Record<Finger, number> = {
    thumb: (1 + middle) / 2,
    index,
    middle,
    ring: middle,
    little: middle,
  };
  const thick = size.indexWidthMm / MODEL_FINGER;
  const place = (p: V3): V3 => [p[0] * k * wide, p[1] * k * palm, p[2] * k];
  const joints = bind.map(place);
  for (const f of Object.keys(CHAINS) as Finger[]) {
    const c = CHAINS[f];
    for (let i = 1; i < 4; i++)
      joints[c[i]!] = add(joints[c[i - 1]!]!, mul(sub(bind[c[i]!]!, bind[c[i - 1]!]!), k * factor[f]));
  }
  return { k, wide, palm, factor, thick, joints };
}

/** How a relaxed hand bends when it picks up something thin, radians: knuckle, middle joint, last joint. */
const EASY = { finger: [0.82, 0.95, 0.35], thumb: [0.3, 0.35] } as const;
/** The same with the hand closed: the barrel nearer to the palm, mm on the model, and its point turned in. */
const FOLDED = {
  finger: [0.85, 1.6, 0.55],
  thumb: [0.45, 0.75],
  grip: [88, -52],
  axis: [0.02, -0.2],
  thumbIn: 0,
  front: 0.72,
} as const;
/** How far joints go, radians. */
const LIMIT = {
  sideways: [-0.4, 0.45],
  roll: [-0.5, 0.65],
  finger: [
    [0.1, 1.45],
    [0.25, 1.68],
    [-0.12, 0.95],
  ],
  thumb: [
    [-0.1, 0.8],
    [-0.2, 0.9],
  ],
} as const;
/** The first bone of a thumb brought across from the fingers: out of the palm, its pad towards theirs. */
const OPPOSED: { a: V3; up: V3 } = { a: unit([0.1, 0.5, -0.86]), up: [-0.5, -0.75, -0.3] };
/** You hold something thin between the front of the pads, not flat between them: the sine of that tilt. */
const FRONT = 0.35;
/** Beyond a limit it gets hard, quickly. */
const over = (x: number, [lo, hi]: readonly [number, number]) => 12 * (x < lo ? x - lo : x > hi ? x - hi : 0);
/** Shortest distance between two bones. */
function apart(a: V3, b: V3, c: V3, d: V3): number {
  let best = Infinity;
  for (let i = 0; i <= 4; i++) {
    const p = add(a, mul(sub(b, a), i / 4));
    const cd = sub(d, c);
    const t = clamp(dot(sub(p, c), cd) / dot(cd, cd), 0, 1);
    best = Math.min(best, len(sub(p, add(c, mul(cd, t)))));
  }
  return best;
}

/**
 * The hand closed around the dart. `bind`: the joints as the model file has them.
 *
 * A dart stays put when the pushes on it cancel out: every finger pushes through the middle of the barrel
 * with the middle of its pad, the thumb straight across from the fingers, and at the place along the barrel
 * where it neither tips up nor down. All joints together look for the grip that does that, with bends a hand
 * likes to make. `ahead`: how much further towards the point the thumb pushes than the middle of its tip.
 */
export function holdDart(bind: V3[], size: HandSize, held: Held, tips: Tips = TIPS, ahead = 0): Pose {
  const S = sized(bind, size);
  const fold = held.fold ?? 0;
  const r = held.diameterMm / 2;
  const holding: Finger[] =
    held.fingers === 2 ? ['index'] : held.fingers === 3 ? ['index', 'middle'] : ['index', 'middle', 'ring'];
  const bones = (f: Finger) =>
    [0, 1, 2].map((i) => len(sub(S.joints[CHAINS[f][i + 1]!]!, S.joints[CHAINS[f][i]!]!)));
  const L = Object.fromEntries((Object.keys(CHAINS) as Finger[]).map((f) => [f, bones(f)])) as Record<
    Finger,
    number[]
  >;
  const base = (f: Finger) => S.joints[CHAINS[f][0]]!;
  /** The first bone of a stretched finger, and of the open thumb. */
  const rest = (f: Finger): Frame => {
    const d = sub(S.joints[CHAINS[f][1]]!, base(f));
    if (f !== 'thumb') return { a: unit([d[0], d[1], 0]), up: [0, 0, 1] };
    const a = unit(d);
    return { a, up: across(THUMB_BACK, a) };
  };
  const rests = Object.fromEntries((Object.keys(CHAINS) as Finger[]).map((f) => [f, rest(f)])) as Record<
    Finger,
    Frame
  >;
  /** A finger from its angles: sideways, rolled, knuckle, middle joint, last joint. */
  const finger = (f: Finger, x: readonly number[]): Chain => {
    let first = spin(rests[f], [0, 0, x[0]!]);
    first = bent(first, x[2]!);
    first = spin(first, mul(first.a, x[1]!));
    return chain(base(f), first, L[f], x[3]!, x[4]!);
  };
  const opposed: Frame = { a: OPPOSED.a, up: across(OPPOSED.up, OPPOSED.a) };
  /** The thumb: the turn at its root (three), then its two joints. */
  const thumb = (x: readonly number[]): Chain =>
    chain(base('thumb'), spin(opposed, [x[0]!, x[1]!, x[2]!]), L.thumb, x[3]!, x[4]!);

  const long = (f: Finger) => S.k * S.factor[f];
  const x0 = base('index')[0] + 5 * S.k;
  const N = holding.length;
  /** The unknowns: where the barrel is and how it points; per finger its angles. */
  const read = (x: readonly number[]) => {
    const grip: V3 = [x0, x[0]! * 100 * S.k, x[1]! * 100 * S.k];
    const axis = unit([1, x[2]!, x[3]!]);
    const part = (n: number) => x.slice(4 + 5 * n, 9 + 5 * n);
    const hold = (f: Finger, c: Chain) => {
      const { a, up } = c.frames[2];
      const tip = tips[f];
      const off = add(mul(up, tip.up ?? 0), mul(cross(a, up), tip.side ?? 0));
      const p = add(c.joints[2], add(mul(a, tip.at * long(f)), mul(off, S.thick)));
      const at = dot(sub(p, grip), axis);
      const to = sub(add(grip, mul(axis, at)), p);
      const d = len(to);
      return { f, c, at, d, push: mul(to, 1 / d) };
    };
    const fingers = holding.map((f, n) => {
      const q = part(n);
      return { ...hold(f, finger(f, q)), q };
    });
    const q = part(N);
    return { grip, axis, fingers, thumb: { ...hold('thumb', thumb(q)), q } };
  };
  const residuals = (x: number[], fold: number) => {
    const mix = (a: readonly number[], b: readonly number[]) => a.map((v, i) => v + (b[i]! - v) * fold);
    const easy = { finger: mix(EASY.finger, FOLDED.finger), thumb: mix(EASY.thumb, FOLDED.thumb) };
    // Which way the point goes: a touch away from the palm when it is held out.
    const way = mix([0, -0.1], FOLDED.axis);
    const { axis, fingers, thumb: t } = read(x);
    const out: number[] = [];
    // Every pad rests on the barrel, with its middle, square on.
    for (const h of [...fingers, t]) {
      const { a, up } = h.c.frames[2];
      out.push(6 * (h.d - (r + tips[h.f].r * S.thick - PRESS_MM)));
      const lean = FRONT + (FOLDED.front - FRONT) * fold;
      out.push(3 * (dot(h.push, a) - lean), 6 * dot(h.push, cross(a, up)));
      out.push(5 * (dot(h.push, up) + Math.sqrt(1 - lean * lean)));
    }
    // The pushes cancel out: the thumb straight across from the fingers …
    const total = fingers.reduce<V3>((s, h) => add(s, mul(h.push, 1 / N)), t.push);
    out.push(...mul(total, 25));
    // … which all push the same way …
    for (const h of fingers) out.push(...mul(add(h.push, sub(t.push, total)), 3));
    // … and halfway along them, so nothing turns the dart.
    out.push(2 * (t.at + ahead - fingers.reduce((s, h) => s + h.at / N, 0)));
    // Fingers side by side.
    for (let n = 1; n < N; n++)
      out.push(fingers[n]!.at - fingers[n - 1]!.at - (HALF[holding[n]!] + HALF[holding[n - 1]!]) * S.thick);
    // Bends that feel easy.
    fingers.forEach(({ q }, n) => {
      out.push(
        (1.6 + 2 * fold) * q[0]!,
        (2.2 + 2 * fold) * q[1]!,
        over(q[0]!, LIMIT.sideways),
        over(q[1]!, LIMIT.roll),
      );
      easy.finger.forEach((e, i) => {
        out.push([0.9, 0.7, 1.1][i]! * (q[2 + i]! - e));
        out.push(over(q[2 + i]!, LIMIT.finger[i]!));
      });
      // Neighbours bend alike.
      const next = fingers[n + 1]?.q;
      if (next) for (const i of [2, 3, 4]) out.push(1.2 * (next[i]! - q[i]!));
    });
    for (const i of [0, 1, 2]) out.push(1.1 * t.q[i]!);
    easy.thumb.forEach((e, i) => {
      out.push(0.9 * (t.q[3 + i]! - e));
      out.push(over(t.q[3 + i]!, LIMIT.thumb[i]!));
    });
    // The dart about square to the arm.
    out.push(3 * (x[2]! - way[0]!), 3 * (x[3]! - way[1]!));
    // Folded in: near the palm.
    if (fold) FOLDED.grip.forEach((e, i) => out.push(fold * 0.12 * (x[i]! * 100 - e)));
    // … the thumb on the outside of the barrel, pushing it towards the hand.
    if (fold) out.push(2.5 * fold * Math.min(0, t.push[2] - FOLDED.thumbIn));
    // The thumb lies across the barrel, not along it.
    out.push(3 * Math.max(0, Math.abs(dot(t.c.frames[2].a, axis)) - 0.6));
    return out;
  };
  let x = [0.95, -0.75, 0, -0.1, ...holding.flatMap(() => [0, 0, ...EASY.finger]), 0, 0, 0, ...EASY.thumb];
  // From the open grip the hand closes bit by bit, so the barrel stays on the inside of every pad.
  for (let step = 0; step <= 1; step += 0.25)
    if (step <= fold) x = settle(x, (y) => residuals(y, step), step < fold ? 12 : 60);
  const got = read(x);
  const { axis } = got;
  const hold = [...got.fingers, got.thumb];
  const mid = hold.reduce((s, h) => s + h.at, 0) / hold.length;
  const grip = add(got.grip, mul(axis, mid));

  const chains: Partial<Record<Finger, Chain>> = {};
  for (const h of hold) chains[h.f] = h.c;

  // Fingers that don't hold hang loosely curled, and open up as far as it takes to stay off the dart.
  const front = add(grip, mul(axis, 75));
  const loose = (['middle', 'ring', 'little'] as Finger[]).filter((f) => !holding.includes(f));
  const last = got.fingers[N - 1]!.q;
  loose.forEach((f, i) => {
    for (let curl = 1; ; curl -= 0.04) {
      const c = finger(f, [
        -0.04 * (i + 1),
        0,
        (last[2]! * (0.75 + 0.3 * fold) - 0.1 * i * (1 - fold)) * curl,
        Math.min(1.68, last[3]! * (0.8 + 0.25 * fold) - 0.08 * i * (1 - fold)) * curl,
        (0.3 + 0.4 * fold) * curl,
      ]);
      const tip = add(c.joints[2], mul(c.frames[2].a, 20 * long(f)));
      const clear = Math.min(
        apart(c.joints[1], c.joints[2], grip, front),
        apart(c.joints[2], tip, grip, front),
      );
      if (clear > r + (HALF[f] + 3) * S.thick || curl < 0.08) {
        chains[f] = c;
        break;
      }
    }
  });

  const joints = S.joints.map((p) => [...p] as V3);
  for (const f of Object.keys(CHAINS) as Finger[])
    CHAINS[f].forEach((j, i) => (joints[j] = chains[f]!.joints[i]!));

  // From joints to moves of the skin around them.
  const moves = bind.map((from, j): JointMove => {
    const to = joints[j]!;
    const f = (Object.keys(CHAINS) as Finger[]).find((n) => (CHAINS[n] as readonly number[]).includes(j));
    if (!f)
      return {
        from,
        to,
        turn: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        along: [0, 1, 0],
        long: S.k * S.palm,
        wide: S.k * S.wide,
      };
    const i = Math.min(2, (CHAINS[f] as readonly number[]).indexOf(j));
    const a = unit(sub(bind[CHAINS[f][i + 1]!]!, bind[CHAINS[f][i]!]!));
    const now = chains[f]!.frames[i]!;
    return {
      from,
      to,
      turn: turnFrom(a, across(f === 'thumb' ? THUMB_BACK : [0, 0, 1], a), now.a, now.up),
      along: a,
      long: long(f),
      wide: S.thick,
    };
  });

  const sticks: Pose['sticks'] = [];
  for (const f of Object.keys(CHAINS) as Finger[]) {
    const c = CHAINS[f];
    for (let i = 0; i < 3; i++)
      sticks.push({ a: joints[c[i]!]!, b: joints[c[i + 1]!]!, r: (HALF[f] + 1 - i * 0.7) * S.thick });
  }
  for (const f of ['index', 'middle', 'ring', 'little'] as Finger[])
    sticks.push({ a: joints[ROOT[f]]!, b: joints[CHAINS[f][0]]!, r: 11 * S.k });
  return {
    moves,
    grip,
    axis,
    radiusMm: r,
    sticks,
    touch: Object.fromEntries(hold.map((h) => [h.f, h.at + (h.f === 'thumb' ? ahead : 0) - mid])),
    push: Object.fromEntries(hold.map((h) => [h.f, h.push])),
    tip: Object.fromEntries(hold.map((h) => [h.f, { ...h.c.frames[2], long: long(h.f), thick: S.thick }])),
  };
}

/** The nail side of the thumb in the model's open hand: the thin way through its tip, away from the pad. */
export const THUMB_BACK: V3 = unit([-0.66, -0.724, 0.203]);
