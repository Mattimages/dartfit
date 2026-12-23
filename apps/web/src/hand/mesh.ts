/** The hand's skin: read from the model file, moved with the joints (./pose.ts) and made smooth. */
import { add, cross, mul, sub, unit, type JointMove, type Pose, type V3 } from './pose';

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
const FOREARM = 9;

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

export function skinOf(hand: HandModel, pose: Pose, rounds = 2): Skin {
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
      const down = WRIST_Y - p[1];
      v[1] -= down * FOREARM;
      v[0] *= 1 + down * 0.006;
      v[2] *= 1 + down * 0.012;
    }
    position.set(v, 3 * i);
  }
  let sets: Float32Array[] = [position, Float32Array.from(hand.points)];
  let corners: Uint32Array = Uint32Array.from(hand.corners);
  for (let r = 0; r < rounds; r++) ({ sets, corners } = smoother(sets, corners));
  const [pos, place] = sets as [Float32Array, Float32Array];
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
