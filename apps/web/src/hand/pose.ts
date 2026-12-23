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
}
export interface Held {
  /** Thickness of the barrel, mm. */
  diameterMm: number;
  /** Fingers on the dart, the thumb included. */
  fingers: 2 | 3 | 4;
}

/** The ruler sizes of a usual hand (`config.reference` of the engine) and the model's own length. */
const USUAL = { handLengthMm: 185, palmWidthMm: 78, indexLengthMm: 78, middleLengthMm: 85 };
const MODEL_LENGTH = 190;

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
/** From the bone to the skin on the inside of the fingertip, mm, on the model. */
const PAD: Record<Finger, number> = { thumb: 8.4, index: 7, middle: 7.2, ring: 6.8, little: 6.2 };
/** Where on the last bone the dart rests: a share of the way from the last joint to the tip. */
const ON_PAD = 0.86;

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
  /** The fingers and the thumb as rounded sticks, for soft shadows. */
  sticks: Array<{ a: V3; b: V3; r: number }>;
  /** Where each finger touches, along the axis from `grip` (+ is towards the point). */
  touch: Partial<Record<Finger, number>>;
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** The turn that brings the frame (a, n) onto (a2, n2). */
function turnFrom(a: V3, n: V3, a2: V3, n2: V3): [V3, V3, V3] {
  const s = cross(a, n);
  const s2 = cross(a2, n2);
  const row = (i: 0 | 1 | 2): V3 => add(add(mul(a, a2[i]), mul(n, n2[i])), mul(s, s2[i]));
  return [row(0), row(1), row(2)];
}

/** Three bones from `base`, bent in one plane, that bring the pad of the last one to `goal`. */
function reach(base: V3, goal: V3, L: [number, number, number], out: V3, bendShare: number) {
  const u = sub(goal, base);
  const d = len(u);
  const at = (bend: number) => {
    // Bent towards the palm, in the plane of the finger: x along the first bone, y to the back of the hand.
    const b2 = bend * bendShare;
    const p1 = [L[0], 0];
    const p2 = [p1[0]! + L[1] * Math.cos(bend), -L[1] * Math.sin(bend)];
    const p3 = [p2[0]! + L[2] * Math.cos(bend + b2), p2[1]! - L[2] * Math.sin(bend + b2)];
    return { p1, p2, p3, d: Math.hypot(p3[0]!, p3[1]!), end: bend + b2 };
  };
  let lo = 0;
  let hi = 2.1;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).d > d) lo = mid;
    else hi = mid;
  }
  const c = at(lo);
  const e1 = unit(u);
  const e2 = across(out, e1);
  // Turn the bent finger so its end lies on the line to the goal.
  const tilt = -Math.atan2(c.p3[1]!, c.p3[0]!);
  const to3 = (x: number, y: number): V3 => {
    const X = x * Math.cos(tilt) - y * Math.sin(tilt);
    const Y = x * Math.sin(tilt) + y * Math.cos(tilt);
    return add(mul(e1, X), mul(e2, Y));
  };
  const joints = [
    base,
    add(base, to3(c.p1[0]!, c.p1[1]!)),
    add(base, to3(c.p2[0]!, c.p2[1]!)),
    add(base, to3(c.p3[0]!, c.p3[1]!)),
  ];
  // The inside of the last bone looks this way.
  const inward = to3(-Math.sin(c.end), -Math.cos(c.end));
  return { joints, bend: lo, short: Math.max(0, d - at(0).d), inward, side: cross(e1, e2) };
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
  const thick = k * Math.sqrt(wide);
  const place = (p: V3): V3 => [p[0] * k * wide, p[1] * k * palm, p[2] * k];
  const joints = bind.map(place);
  for (const f of Object.keys(CHAINS) as Finger[]) {
    const c = CHAINS[f];
    for (let i = 1; i < 4; i++)
      joints[c[i]!] = add(joints[c[i - 1]!]!, mul(sub(bind[c[i]!]!, bind[c[i - 1]!]!), k * factor[f]));
  }
  return { k, wide, palm, factor, thick, joints };
}

/** The hand closed around the dart. `bind`: the joints as the model file has them. */
export function holdDart(bind: V3[], size: HandSize, held: Held): Pose {
  const S = sized(bind, size);
  const r = held.diameterMm / 2;
  const axis: V3 = [1, 0, 0];
  const holding: Finger[] =
    held.fingers === 2 ? ['index'] : held.fingers === 3 ? ['index', 'middle'] : ['index', 'middle', 'ring'];
  const bones = (f: Finger): [number, number, number] => {
    const c = CHAINS[f];
    const l = (i: number) => len(sub(S.joints[c[i + 1]!]!, S.joints[c[i]!]!));
    return [l(0), l(1), l(2) * ON_PAD];
  };
  const gap = 15.5 * S.thick;
  const x0 = S.joints[CHAINS.index[0]]![0] + 3 * S.k;
  const at: Partial<Record<Finger, number>> = { index: x0, middle: x0 + gap, ring: x0 + 2 * gap };
  at.thumb = held.fingers === 2 ? x0 - 1 : x0 + gap * 0.42;

  /** The best way for a finger to touch the barrel whose axis runs through (y, z): where around it, how well. */
  const touch = (f: Finger, y: number, z: number, out: V3, from: number, to: number) => {
    let best: { cost: number; psi: number; r: ReturnType<typeof reach> } | null = null;
    const base = S.joints[CHAINS[f][0]]!;
    const L = bones(f);
    for (let i = 0; i <= 30; i++) {
      const psi = from + ((to - from) * i) / 30;
      const dir: V3 = [0, Math.cos(psi), Math.sin(psi)];
      const goal = add([at[f]!, y, z], mul(dir, r + PAD[f] * S.thick));
      const got = reach(base, goal, L, out, f === 'thumb' ? 0.8 : 0.62);
      // The pad has to face the barrel.
      const cost = 1 + dot(got.inward, dir) + got.short * 0.2;
      if (!best || cost < best.cost) best = { cost, psi, r: got };
    }
    return best!;
  };

  // Where in the hand the dart lies: where the fingers bend the way they like to, and the thumb is across.
  let best: { cost: number; y: number; z: number } | null = null;
  const back: V3 = [0, 0.25, 1];
  const thumbOut: V3 = [-0.75, 0.1, -0.65];
  const search = (y0: number, y1: number, z0: number, z1: number, n: number) => {
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++) {
        const y = y0 + ((y1 - y0) * i) / n;
        const z = z0 + ((z1 - z0) * j) / n;
        const fs = holding.map((f) => touch(f, y, z, back, -0.4, 2.4));
        const t = touch('thumb', y, z, thumbOut, 2.6, 5.4);
        let cost = 14 * t.cost + 1.2 * (t.r.bend - 0.42) ** 2;
        fs.forEach((x, m) => {
          // From the knuckle a finger comes forward about 45 degrees; further and it is a fist.
          const first = unit(sub(x.r.joints[1]!, x.r.joints[0]!));
          const knuckle = Math.atan2(-first[2], first[1]);
          cost += (10 * x.cost + 1.6 * (x.r.bend - 0.95) ** 2 + 2.4 * (knuckle - 0.72) ** 2) / (m + 1);
        });
        // Thumb across from the first finger.
        const opp = Math.cos(t.psi - fs[0]!.psi);
        cost += 1.1 * (1 + opp);
        if (!best || cost < best.cost) best = { cost, y, z };
      }
  };
  search(70 * S.k, 140 * S.k, -95 * S.k, -30 * S.k, 12);
  const near = best!;
  search(near.y - 6 * S.k, near.y + 6 * S.k, near.z - 6 * S.k, near.z + 6 * S.k, 6);
  const { y, z } = best!;

  const joints = S.joints.map((p) => [...p] as V3);
  const outs: Partial<Record<Finger, V3>> = {};
  const lay = (f: Finger, got: ReturnType<typeof reach>, out: V3) => {
    const c = CHAINS[f];
    joints[c[1]] = got.joints[1]!;
    joints[c[2]] = got.joints[2]!;
    const last = sub(got.joints[3]!, got.joints[2]!);
    joints[c[3]] = add(got.joints[2]!, mul(last, 1 / ON_PAD));
    outs[f] = out;
  };
  for (const f of holding) lay(f, touch(f, y, z, back, -0.4, 2.4).r, back);
  lay('thumb', touch('thumb', y, z, thumbOut, 2.6, 5.4).r, thumbOut);

  // Fingers that don't hold hang loosely curled, and open up as far as it takes to stay off the dart.
  const loose = (['middle', 'ring', 'little'] as Finger[]).filter((f) => !holding.includes(f));
  loose.forEach((f, i) => {
    const c = CHAINS[f];
    const L = [0, 1, 2].map((n) => len(sub(S.joints[c[n + 1]!]!, S.joints[c[n]!]!)));
    const spread = unit(sub(S.joints[c[1]]!, S.joints[c[0]]!))[0] * 0.8 + 0.05 * i;
    for (let curl = 1; curl > 0; curl -= 0.04) {
      let a = 0.5 * curl + 0.06 * i;
      let p = S.joints[c[0]]!;
      const ps: V3[] = [p];
      for (let n = 0; n < 3; n++) {
        const d = unit([spread, Math.cos(a), -Math.sin(a)]);
        p = add(p, mul(d, L[n]!));
        ps.push(p);
        a += [0.85, 0.5, 0][n]! * curl;
      }
      const clear = Math.min(
        ...[1, 2, 3].map((n) => Math.hypot(ps[n]![1] - y, ps[n]![2] - z)),
        Math.hypot((ps[2]![1] + ps[3]![1]) / 2 - y, (ps[2]![2] + ps[3]![2]) / 2 - z),
      );
      if ((clear > r + 13 * S.thick && ps[3]![1] > y + r + 14 * S.thick) || curl < 0.08) {
        for (let n = 1; n < 4; n++) joints[c[n]!] = ps[n]!;
        outs[f] = back;
        break;
      }
    }
  });

  // From joints to moves of the skin around them.
  const child: Record<number, number> = {};
  const long: Record<number, number> = {};
  const wideOf: Record<number, number> = {};
  for (const f of Object.keys(CHAINS) as Finger[]) {
    const c = CHAINS[f];
    child[c[0]] = c[1];
    child[c[1]] = c[2];
    child[c[2]] = c[3];
    for (const j of c) {
      long[j] = S.k * S.factor[f];
      wideOf[j] = S.thick;
    }
  }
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
    const c = CHAINS[f] as readonly number[];
    const [i0, i1] = child[j] === undefined ? [c[2]!, c[3]!] : [j, child[j]!];
    const a = unit(sub(bind[i1]!, bind[i0]!));
    const a2 = unit(sub(joints[i1]!, joints[i0]!));
    // Which side is up: for the bent finger, away from the way it bends.
    const flat = across(f === 'thumb' ? THUMB_BACK : [0, 0, 1], a);
    const plane = unit(cross(sub(joints[c[1]!]!, joints[c[0]!]!), sub(joints[c[3]!]!, joints[c[1]!]!)));
    const bends = len(cross(sub(joints[c[1]!]!, joints[c[0]!]!), sub(joints[c[3]!]!, joints[c[1]!]!))) > 20;
    let up = across(outs[f]!, a2);
    if (bends) {
      // The same side all along the finger, told by its first bone: bent far, the last one looks the other way.
      const first = unit(sub(joints[c[1]!]!, joints[c[0]!]!));
      up = mul(cross(plane, a2), dot(cross(plane, first), outs[f]!) < 0 ? -1 : 1);
    }
    return {
      from,
      to,
      turn: turnFrom(a, flat, a2, across(up, a2)),
      along: a,
      long: long[j]!,
      wide: wideOf[j]!,
    };
  });

  const sticks: Pose['sticks'] = [];
  for (const f of Object.keys(CHAINS) as Finger[]) {
    const c = CHAINS[f];
    for (let i = 0; i < 3; i++)
      sticks.push({ a: joints[c[i]!]!, b: joints[c[i + 1]!]!, r: (PAD[f] + 1.2 - i * 0.7) * S.thick });
  }
  for (const f of ['index', 'middle', 'ring', 'little'] as Finger[])
    sticks.push({ a: joints[ROOT[f]]!, b: joints[CHAINS[f][0]]!, r: 11 * S.k });
  const middleX = holding.concat('thumb').reduce((sum, f) => sum + at[f]!, 0) / (holding.length + 1);
  return {
    moves,
    grip: [middleX, y, z],
    axis,
    sticks,
    touch: Object.fromEntries(holding.concat('thumb').map((f) => [f, at[f]! - middleX])),
  };
}

/** The nail side of the thumb in the model's open hand: the thin way through its tip, away from the pad. */
export const THUMB_BACK: V3 = unit([-0.66, -0.724, 0.203]);
