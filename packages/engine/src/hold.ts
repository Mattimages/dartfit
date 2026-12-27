/**
 * The whole hand and the whole dart: where this player's fingers really lie on a barrel, and how steadily a
 * dart leaves them.
 *
 * The finger places come from the 3D hand on the result page (apps/web/src/hand), which looks for the grip in
 * which all pushes on the barrel cancel out. That grip has the fingertips side by side and the thumb across
 * from their middle for every hand and barrel, so here a few sizes of the hand are enough (a test keeps the
 * two equal).
 *
 * The dart is all of it: the barrel with the balance point measured from its photo, the steel point, the shaft
 * and the flight. In the throw the hand goes round in an arc, so the fingers have to push the dart along with
 * it. They never let go at exactly the same moment, and whichever finger is last gives the dart a small turn:
 * more so the further it is from the balance point, and less the more the dart's weight is spread out.
 */
import { config as defaultConfig, type EngineConfig } from './config.js';
import { grooveMap, outlineRadii, radiusAt, shapeProfile, variantBarrel } from './barrel.js';
import type { HoldPosition, Measurements, Profile, Variant } from './types.js';

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export type FingerName = 'thumb' | 'index' | 'middle' | 'ring';
const MEASURED = ['index', 'middle', 'ring'] as const;

/** How wide each finger is at its last joint, mm. */
export interface Fingers extends Record<FingerName, number> {
  /** Thicker or thinner than on the reference hand: 1 is usual. */
  thick: number;
  /** How sure that is (a share), and whether a scan saw them. */
  cv: number;
  seen: boolean;
}

/**
 * This hand's fingers. The palm gives a first idea (wide palms have thick fingers, give or take 7%); a scan
 * that saw the fingers themselves is weighed against it by how precise each of them is.
 */
export function fingersOf(
  m: Pick<Measurements, 'palmWidthMm' | 'fingerMm' | 'unscaled' | 'fingerScans'> | undefined,
  cfg: EngineConfig = defaultConfig,
): Fingers {
  const F = cfg.fingers;
  const usual = F.breadthMm;
  const palm = (m?.palmWidthMm ?? cfg.reference.palmWidth.mu) / cfg.reference.palmWidth.mu;
  const seen = MEASURED.flatMap((f) => {
    const mm = m?.fingerMm?.[f];
    const k = mm ? mm / usual[f] : 0;
    return k >= F.range[0] && k <= F.range[1] ? [{ f, k }] : [];
  });
  const noise = (m?.unscaled ? F.freeCv : F.cardCv) / Math.sqrt(m?.fingerScans ?? 1);
  const ks = seen.map((x) => Math.log(x.k));
  // One finger says less than three, and fingers that don't seem to be from one hand say little.
  const apart = seen.length > 1 ? (Math.max(...ks) - Math.min(...ks)) / 2 : 0;
  const scanVar = seen.length
    ? noise ** 2 * Math.sqrt(MEASURED.length / seen.length) + Math.max(0, apart - F.apart) ** 2
    : Infinity;
  const trust = seen.length ? F.cv ** 2 / (F.cv ** 2 + scanVar) : 0;
  const sorted = seen.map((x) => x.k).sort((a, b) => a - b);
  const mid = sorted.length ? (sorted[(sorted.length - 1) >> 1]! + sorted[sorted.length >> 1]!) / 2 : 1;
  const thick = clamp(palm ** (1 - trust) * mid ** trust, F.range[0], F.range[1]);
  const own = (f: FingerName) => {
    const k = seen.find((x) => x.f === f)?.k;
    return usual[f] * thick * (k ? (k / mid) ** (F.own * trust) : 1);
  };
  const r1 = (x: number) => Number(x.toFixed(1));
  return {
    thumb: r1(own('thumb')),
    index: r1(own('index')),
    middle: r1(own('middle')),
    ring: r1(own('ring')),
    thick: Number(thick.toFixed(3)),
    cv: Number((F.cv * Math.sqrt(1 - trust)).toFixed(3)),
    seen: seen.length > 0,
  };
}

/** The fingers that hold the dart besides the thumb: 2 is thumb and index finger, 4 has the ring finger too. */
export const holding = (fingers: 2 | 3 | 4) => MEASURED.slice(0, fingers - 1);

/** How a player holds a barrel: everything that doesn't depend on the dart. */
export interface PlayerHold {
  place: HoldPosition;
  /** The middle of each finger on the barrel, mm from the middle of the grip, + towards the flight. */
  at: number[];
  /** How far the fingers reach on either side of the middle, mm. */
  halfMm: number;
  /** The shaft that goes with this throw, mm. */
  shaftMm: number;
  /** How wide the thumb and each finger in `at` are, mm; fits from before engine 3.8 don't have it. */
  wideMm?: number[];
}

export function playerHold(
  m: Pick<Measurements, 'palmWidthMm' | 'fingerMm' | 'unscaled' | 'fingerScans'> | undefined,
  fingers: 2 | 3 | 4,
  place: HoldPosition,
  shaftMm: number,
  cfg: EngineConfig = defaultConfig,
): PlayerHold {
  const mine = fingersOf(m, cfg);
  const half = (f: FingerName) => (mine[f] * cfg.fingers.tipShare) / 2;
  const on = holding(fingers);
  const wideMm = [mine.thumb, ...on.map((f) => mine[f])];
  const r1 = (x: number) => Number(x.toFixed(1));
  // Side by side; the index finger is the one nearest to the flight.
  const at: number[] = [0];
  for (let i = 1; i < on.length; i++) at.push(at[i - 1]! - half(on[i - 1]!) - half(on[i]!));
  const [back, front] = [at[0]! + half(on[0]!), at.at(-1)! - half(on.at(-1)!)];
  // The thumb pushes back halfway along them, and that is the middle of the grip.
  const mid = at.reduce((a, b) => a + b, 0) / at.length;
  return {
    place,
    at: at.map((x) => r1(x - mid)),
    // The thumb lies across from them, and is wider than one finger.
    halfMm: r1(Math.max(back - mid, mid - front, half('thumb'))),
    shaftMm,
    wideMm,
  };
}

/** The middle of the grip on a barrel of this length, mm from its front: all fingers on it if they fit. */
export function holdMiddle(
  place: HoldPosition,
  halfMm: number,
  lengthMm: number,
  cfg: EngineConfig = defaultConfig,
): number {
  const start = cfg.gripZone.start[place] * lengthMm;
  const wanted = place === 'front' ? start + halfMm : place === 'rear' ? start - halfMm : start;
  return halfMm * 2 >= lengthMm ? lengthMm / 2 : clamp(wanted, halfMm, lengthMm - halfMm);
}

export interface DartBody {
  massG: number;
  /** The balance point, mm from the front of the barrel. */
  balanceMm: number;
  /** How hard it is to turn end over end, g·mm². */
  inertia: number;
}

/** A dart ready to throw, from its parts. `cogFrac`: the barrel's own balance point as a share of its length. */
export function dartBody(
  barrel: { massG: number; lengthMm: number; cogFrac: number },
  shaftMm: number,
  cfg: EngineConfig = defaultConfig,
): DartBody {
  const P = cfg.hold.parts;
  const L = barrel.lengthMm;
  // The listed weight is that of the barrel with its point.
  const point = P.pointOutG + P.pointInG;
  const parts: Array<{ g: number; at: number; long: number }> = [
    { g: barrel.massG - point, at: barrel.cogFrac * L, long: L },
    // A point gets thinner towards its tip, so its middle lies nearer to the barrel.
    { g: P.pointOutG, at: -P.pointOutMm * P.pointMiddle, long: P.pointOutMm },
    { g: P.pointInG, at: P.pointInMm / 2, long: P.pointInMm },
    { g: P.shaftGPerMm * shaftMm, at: L + shaftMm / 2, long: shaftMm },
    { g: P.flightG, at: L + shaftMm - P.flightBackMm, long: P.flightLongMm },
  ];
  const massG = parts.reduce((s, p) => s + p.g, 0);
  const balanceMm = parts.reduce((s, p) => s + p.g * p.at, 0) / massG;
  const inertia = parts.reduce((s, p) => s + p.g * ((p.at - balanceMm) ** 2 + p.long ** 2 / 12), 0);
  return { massG, balanceMm, inertia };
}

export interface HeldDart {
  /** From the middle of the grip to the balance point, mm; + is behind the fingers. */
  offMm: number;
  /** Is the balance point between the fingers? */
  between: boolean;
  /** Fingers that find no barrel under them, mm. */
  overMm: number;
  /** The turn the dart typically gets from fingers that don't let go together, degrees per second. */
  wobble: number;
}

/** A dart in this player's grip. */
export function holdDartBody(
  hold: PlayerHold,
  body: DartBody,
  lengthMm: number,
  cfg: EngineConfig = defaultConfig,
): HeldDart {
  const T = cfg.hold.throw;
  const off = body.balanceMm - holdMiddle(hold.place, hold.halfMm, lengthMm, cfg);
  // What keeps the dart on the hand's arc: mass × speed² / radius, shared by the fingers so nothing tips.
  const n = hold.at.length;
  const push = (body.massG / 1000) * (T.speedMs ** 2 / T.radiusM);
  const spread = hold.at.reduce((s, x) => s + x * x, 0);
  const each = hold.at.map((x) => push / n + (spread > 0 ? (push * off * x) / spread : 0));
  const kick = Math.sqrt(each.reduce((s, f, i) => s + f * f * ((off - hold.at[i]!) ** 2 + T.padMm ** 2), 0));
  // N·mm × s over g·mm² gives rad/s once grams and millimetres are taken to kilograms and metres.
  const radPerS = ((kick / 1000) * (T.releaseMs / 1000)) / (body.inertia * 1e-9);
  return {
    offMm: Number(off.toFixed(1)),
    between: Math.abs(off) <= hold.halfMm,
    overMm: Number(Math.max(0, hold.halfMm * 2 - lengthMm).toFixed(1)),
    wobble: Math.round((radPerS * 180) / Math.PI),
  };
}

/** A real dart in this player's grip; its balance point comes from the photo when there is one. */
export function holdVariant(hold: PlayerHold, v: Variant, cfg: EngineConfig = defaultConfig): HeldDart {
  const cogFrac = v.cogFrac ?? variantBarrel(v, cfg).cogFrac;
  const body = dartBody({ massG: v.weightG, lengthMm: v.lengthMm, cogFrac }, hold.shaftMm, cfg);
  return holdDartBody(hold, body, v.lengthMm, cfg);
}

/** The usual width of the thumb (0), index (1), middle (2) and ring finger (3). */
const usualWidth = (i: number, cfg: EngineConfig) =>
  cfg.fingers.breadthMm[(['thumb', ...MEASURED] as const)[i]!];

/**
 * How thick the barrel should be under each finger, as a share of the thickness this hand wants. The thumb
 * and a finger squeeze it between them, so a pair of thinner ones (the ring finger's) wants a bit less there.
 */
export function wantedShare(hold: PlayerHold, cfg: EngineConfig = defaultConfig): number[] {
  const wide = hold.wideMm;
  if (!wide) return [0, ...hold.at].map(() => 1);
  const [thumb, ...rest] = wide;
  const pairs = rest.map((f) => (thumb! + f) / 2);
  const mean = pairs.reduce((a, b) => a + b, 0) / pairs.length;
  return [1, ...pairs.map((p) => (p / mean) ** cfg.diameter.perFinger)];
}

/** What one fingertip finds under it. */
export interface Underfoot {
  /** How thick the barrel is there, mm. */
  thickMm: number;
  /** How much of that place is cut, 0 smooth … 1 all grooves; null when no photo shows it. */
  cut: number | null;
}

/** The mean of a row of numbers along the barrel under a fingertip in the middle of `x` (0 … 1). */
function under(row: (t: number) => number, x: number, half: number): number {
  let sum = 0;
  let all = 0;
  for (let i = -4; i <= 4; i++) {
    const t = x + (half * i) / 4;
    // Past the end there is no barrel to feel.
    if (t < 0 || t > 1) continue;
    // A round fingertip presses hardest in its middle.
    const w = 1 - (i / 5) ** 2;
    sum += w * row(t);
    all += w;
  }
  return all ? sum / all : row(clamp(x, 0, 1));
}
const along = (row: readonly number[]) => (t: number) => {
  const at = clamp(t * row.length - 0.5, 0, row.length - 1);
  const [a, b] = [row[Math.floor(at)]!, row[Math.ceil(at)]!];
  return a + (b - a) * (at % 1);
};

/**
 * This player's fingers on a barrel: what each one feels, the thumb first. The hand decides where they are,
 * the barrel what is there.
 */
export function fingersOn(
  hold: PlayerHold,
  b: { lengthMm: number; diameterMm: number; profile: Profile },
  grooves: readonly number[] | null,
  cfg: EngineConfig = defaultConfig,
): Underfoot[] {
  const L = b.lengthMm;
  const mid = holdMiddle(hold.place, hold.halfMm, L, cfg);
  const places = hold.at.length === 1 ? [0, hold.at[0]!] : [0, ...hold.at];
  return places.map((off, i) => {
    const x = (mid + off) / L;
    // A thicker finger lies on more of the barrel.
    const wide = hold.wideMm ? hold.wideMm[i]! / usualWidth(i, cfg) : 1;
    const half = (cfg.hold.padHalfMm * wide) / L;
    return {
      thickMm: b.diameterMm * under((t) => radiusAt(b.profile, t), x, half),
      cut: grooves && under(along(grooves), x, half),
    };
  });
}

/** This player's fingers on a real dart, as its photo shows it. */
export function fingersOnVariant(
  hold: PlayerHold,
  v: Variant,
  cfg: EngineConfig = defaultConfig,
): Underfoot[] {
  const { lengthMm, diameterMm } = v;
  const profile = shapeProfile(v.shape, v.balance, cfg);
  const seen = v.photo ? { ...profile, outline: outlineRadii(v.photo.o) } : profile;
  return fingersOn(hold, { lengthMm, diameterMm, profile: seen }, v.photo ? grooveMap(v.photo.g) : null, cfg);
}

/**
 * How grippy a dart feels to one finger, on the shops' scale of 1 to 5. Their number is about the grooves; on a
 * smooth stretch even the sharpest dart is a 1.
 */
export const feltGrip = (listed: number, cut: number | null, cfg: EngineConfig = defaultConfig): number =>
  1 + (listed - 1) * Math.min(1, (cut ?? cfg.hold.usualCut) / cfg.hold.usualCut);
