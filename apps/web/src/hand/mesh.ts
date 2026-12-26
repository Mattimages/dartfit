/** The hand's skin: read from the model file, moved with the joints (./pose.ts) and made smooth. */
import {
  add,
  CHAINS,
  cross,
  dot,
  holdDart,
  len,
  mul,
  PRESS_MM,
  sub,
  TIPS,
  unit,
  type Finger,
  type HandSize,
  type Held,
  type JointMove,
  type Pose,
  type Tips,
  type V3,
} from './pose';

export interface HandModel {
  joints: V3[];
  /** x, y, z per point, mm. */
  points: Float32Array;
  bones: Uint8Array;
  weights: Uint8Array;
  corners: Uint16Array;
}
export interface Skin {
  position: Float32Array;
  normal: Float32Array;
  /** Where each point was on the open hand: the skin's own places for nails, creases and pores. */
  place: Float32Array;
  corners: Uint32Array;
}

/** The layout is described in scripts/hand-model/build.mjs. */
export function readHand(file: ArrayBuffer): HandModel {
  const [points, triangles, joints] = new Uint16Array(file, 0, 4) as unknown as [number, number, number];
  let at = 8;
  const mm = (n: number) => {
    const v = Float32Array.from(new Int16Array(file, at, 3 * n), (x) => x / 100);
    at += 6 * n;
    return v;
  };
  const j = mm(joints);
  const p = mm(points);
  const bones = new Uint8Array(file, at, 4 * points);
  at += 4 * points;
  const weights = new Uint8Array(file, at, 4 * points);
  at += 4 * points;
  return {
    joints: Array.from({ length: joints }, (_, i) => [j[3 * i]!, j[3 * i + 1]!, j[3 * i + 2]!] as V3),
    points: p,
    bones,
    weights,
    // The corners start at an even address: every block before them has an even length.
    corners: new Uint16Array(file, at, 3 * triangles),
  };
}

/** The model stops just below the wrist; from here on it is drawn out into a forearm. */
const WRIST_Y = -3;
const FOREARM = 180;
/** Where the model ends, mm below the wrist: cut off at a slant, further down on the inside of the arm. */
const endsAt = (z: number) => 16 - 0.35 * z;

function moved(m: JointMove, p: V3): V3 {
  const d = sub(p, m.from);
  const a = d[0] * m.along[0] + d[1] * m.along[1] + d[2] * m.along[2];
  const v = add(mul(m.along, a * m.long), mul(sub(d, mul(m.along, a)), m.wide));
  const t = m.turn;
  return [
    m.to[0] + t[0][0] * v[0] + t[0][1] * v[1] + t[0][2] * v[2],
    m.to[1] + t[1][0] * v[0] + t[1][1] * v[1] + t[1][2] * v[2],
    m.to[2] + t[2][0] * v[0] + t[2][1] * v[1] + t[2][2] * v[2],
  ];
}

/** One round of Loop subdivision on a closed surface: four triangles for every one, corners rounded off. */
function smoother(
  sets: Float32Array[],
  corners: Uint32Array,
): { sets: Float32Array[]; corners: Uint32Array } {
  const n = sets[0]!.length / 3;
  const mid = new Map<number, number>();
  const ends: number[] = [];
  const opposite: number[][] = [];
  const near: Array<Set<number>> = Array.from({ length: n }, () => new Set());
  const edge = (a: number, b: number, c: number) => {
    near[a]!.add(b);
    near[b]!.add(a);
    const key = a < b ? a * 65536 + b : b * 65536 + a;
    let e = mid.get(key);
    if (e === undefined) {
      e = ends.length / 2;
      mid.set(key, e);
      ends.push(a, b);
      opposite.push([]);
    }
    opposite[e]!.push(c);
    return n + e;
  };
  const out = new Uint32Array(corners.length * 4);
  for (let i = 0; i < corners.length; i += 3) {
    const [a, b, c] = [corners[i]!, corners[i + 1]!, corners[i + 2]!];
    const ab = edge(a, b, c);
    const bc = edge(b, c, a);
    const ca = edge(c, a, b);
    out.set([a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca], i * 4);
  }
  const next = sets.map((src) => {
    const dst = new Float32Array(3 * (n + opposite.length));
    for (let i = 0; i < n; i++) {
      const k = near[i]!.size;
      const beta = k === 3 ? 3 / 16 : 3 / (8 * k);
      for (let x = 0; x < 3; x++) {
        let sum = 0;
        for (const j of near[i]!) sum += src[3 * j + x]!;
        dst[3 * i + x] = src[3 * i + x]! * (1 - k * beta) + beta * sum;
      }
    }
    opposite.forEach((op, e) => {
      const [a, b] = [ends[2 * e]!, ends[2 * e + 1]!];
      for (let x = 0; x < 3; x++) {
        const mean = (src[3 * a + x]! + src[3 * b + x]!) / 2;
        const far = op.length === 2 ? (src[3 * op[0]! + x]! + src[3 * op[1]! + x]!) / 2 : mean;
        dst[3 * (n + e) + x] = 0.75 * mean + 0.25 * far;
      }
    });
    return dst;
  });
  return { sets: next, corners: out };
}

/**
 * A pad gives way under the barrel: skin that would be inside it lies against it, and the flesh next to that
 * makes room, so the finger closes around the metal a little.
 */
function press(pos: Float32Array, { grip, axis, radiusMm: r }: Pose) {
  const deep = 1.4;
  const soft = 2.6;
  for (let i = 0; i < pos.length; i += 3) {
    const g = sub([pos[i]!, pos[i + 1]!, pos[i + 2]!], grip);
    const x = g[0] * axis[0] + g[1] * axis[1] + g[2] * axis[2];
    const out = sub(g, mul(axis, x));
    const d = Math.hypot(...out) - r;
    if (Math.abs(x) > 30 || d > soft || d < -r / 2) continue;
    const k = Math.max(0, (d + deep) / (soft + deep));
    pos.set(add(grip, add(mul(axis, x), mul(out, (r + soft * k * k * (1.5 - 0.5 * k)) / (d + r)))), i);
  }
}

/** `soft`: the pads give way under the barrel; without it, how deep they are pressed in can be measured. */
export function skinOf(hand: HandModel, pose: Pose, rounds = 2, soft = true): Skin {
  const n = hand.points.length / 3;
  const position = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    const p: V3 = [hand.points[3 * i]!, hand.points[3 * i + 1]!, hand.points[3 * i + 2]!];
    let sum: V3 = [0, 0, 0];
    let total = 0;
    for (let w = 0; w < 4; w++) {
      const share = hand.weights[4 * i + w]!;
      if (!share) continue;
      sum = add(sum, mul(moved(pose.moves[hand.bones[4 * i + w]!]!, p), share));
      total += share;
    }
    const v = mul(sum, 1 / total);
    if (p[1] < WRIST_Y) {
      // Drawn out so that the end is level, or you look into the arm on one side.
      const down = Math.min(1, (WRIST_Y - p[1]) / (endsAt(p[2]) + WRIST_Y));
      v[1] -= down * FOREARM;
      v[0] *= 1 + down * 0.1;
      v[2] *= 1 + down * 0.2;
    }
    position.set(v, 3 * i);
  }
  let sets: Float32Array[] = [position, Float32Array.from(hand.points)];
  let corners: Uint32Array = Uint32Array.from(hand.corners);
  for (let r = 0; r < rounds; r++) ({ sets, corners } = smoother(sets, corners));
  const [pos, place] = sets as [Float32Array, Float32Array];
  if (soft) press(pos, pose);
  const normal = new Float32Array(pos.length);
  for (let i = 0; i < corners.length; i += 3) {
    const at = (k: number): V3 => {
      const c = 3 * corners[i + k]!;
      return [pos[c]!, pos[c + 1]!, pos[c + 2]!];
    };
    const [a, b, c] = [at(0), at(1), at(2)];
    const nn = cross(sub(b, a), sub(c, a));
    for (let k = 0; k < 3; k++) for (let x = 0; x < 3; x++) normal[3 * corners[i + k]! + x]! += nn[x as 0]!;
  }
  for (let i = 0; i < normal.length; i += 3)
    normal.set(unit([normal[i]!, normal[i + 1]!, normal[i + 2]!]), i);
  return { position: pos, normal, place, corners };
}

/**
 * What the skin of a finger does to the barrel: how deep it is pressed in, which way it pushes and where along
 * it, all its points together. Skin pushes back harder the further it goes in, straight at the surface of the metal.
 */
function felt(hand: HandModel, { position: at, place }: Skin, pose: Pose, f: Finger) {
  const [, , a, b] = CHAINS[f];
  const from = hand.joints[a]!;
  const along = unit(sub(hand.joints[b]!, from));
  let deep = -Infinity;
  let way: V3 = [0, 0, 0];
  let force = 0;
  let spot = 0;
  for (let i = 0; i < at.length; i += 3) {
    const q = sub([place[i]!, place[i + 1]!, place[i + 2]!], from);
    const t = dot(q, along);
    if (t < -4 || t > 30 || len(sub(q, mul(along, t))) > 14) continue;
    const g = sub([at[i]!, at[i + 1]!, at[i + 2]!], pose.grip);
    const x = dot(g, pose.axis);
    const out = sub(g, mul(pose.axis, x));
    const d = pose.radiusMm - len(out);
    deep = Math.max(deep, d);
    if (d <= 0) continue;
    way = sub(way, mul(unit(out), d));
    force += d;
    spot += d * x;
  }
  return { deep, way: len(way) > 0 ? unit(way) : null, spot: force ? spot / force : null };
}

/**
 * The hand around the dart, checked on its own skin: no fingertip is quite round, and every hand's are
 * different. So: hold it, feel how each finger really pushes, and take hold again with that known.
 */
export function grasp(hand: HandModel, size: HandSize, held: Held): Pose {
  let tips: Tips = TIPS;
  /** How much further towards the point the thumb really pushes than its tip lies, against the fingers. */
  let ahead = 0;
  let pose = holdDart(hand.joints, size, held, tips);
  for (let again = 0; again < 3; again++) {
    const skin = skinOf(hand, pose, 2, false);
    const next = { ...tips };
    const off: Partial<Record<Finger, number>> = {};
    for (const f of Object.keys(pose.touch) as Finger[]) {
      const { deep, way, spot } = felt(hand, skin, pose, f);
      off[f] = spot === null ? 0 : spot - pose.touch[f]! + (f === 'thumb' ? ahead : 0);
      const { a, up, long, thick } = pose.tip[f]!;
      const was = tips[f];
      const r = was.r + (PRESS_MM - deep) / -thick;
      const d = pose.radiusMm + was.r * thick - PRESS_MM;
      // The middle of the flesh that pushes lies behind the push.
      const shift = way ? mul(sub(pose.push[f]!, way), d) : ([0, 0, 0] as V3);
      next[f] = {
        r,
        at: was.at + dot(shift, a) / long,
        up: (was.up ?? 0) + dot(shift, up) / thick,
        side: (was.side ?? 0) + dot(shift, cross(a, up)) / thick,
      };
    }
    tips = next;
    const { thumb = 0, ...rest } = off;
    const others = Object.values(rest);
    ahead = 0.7 * (thumb - others.reduce((a, b) => a + b, 0) / others.length);
    pose = holdDart(hand.joints, size, held, tips, ahead);
  }
  return pose;
}
