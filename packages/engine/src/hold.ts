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
import { variantBarrel } from './barrel.js';
import type { HoldPosition, Measurements, Variant } from './types.js';

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/**
 * Where the player can really hold it. Between two fingers a dart stays put only within a few millimetres of
 * its balance point; at the front or the back of the barrel it turns in the hand, however hard you pinch
 * (scripts/throw-sim/reach.py). So whoever throws with two fingers holds it in the middle here, whatever they
 * answered, and is never sent to a grip that doesn't work.
 */
export const holdable = (a: { hold: HoldPosition; fingers: 2 | 3 | 4 }): HoldPosition =>
  a.fingers === 2 ? 'middle' : a.hold;

export type FingerName = 'thumb' | 'index' | 'middle' | 'ring';

/** How a player holds a barrel: everything that doesn't depend on the dart. */
export interface PlayerHold {
  place: HoldPosition;
  /** Set when the player said another place, one where so few fingers can't keep a dart still. */
  asked?: HoldPosition;
  /** The middle of each finger on the barrel, mm from the middle of the grip, + towards the flight. */
  at: number[];
  /** How far the fingers reach on either side of the middle, mm. */
  halfMm: number;
  /** The shaft that goes with this throw, mm. */
  shaftMm: number;
}

/** How thick this hand's fingers are, as a share of the hand model's (hand length 190 mm). */
export function fingerThickness(
  m: Pick<Measurements, 'handLengthMm' | 'palmWidthMm'> | undefined,
  cfg: EngineConfig = defaultConfig,
): number {
  const R = cfg.reference;
  const H = cfg.hold;
  const hand = m?.handLengthMm ?? R.handLength.mu;
  const palm = m?.palmWidthMm ?? R.palmWidth.mu;
  const wide = clamp(palm / (R.palmWidth.mu * (hand / R.handLength.mu)), H.palmRange[0], H.palmRange[1]);
  return (hand / H.modelHandMm) * Math.sqrt(wide);
}

export function playerHold(
  m: Pick<Measurements, 'handLengthMm' | 'palmWidthMm'> | undefined,
  fingers: 2 | 3 | 4,
  place: HoldPosition,
  shaftMm: number,
  cfg: EngineConfig = defaultConfig,
): PlayerHold {
  const half = cfg.hold.fingerHalfMm;
  const k = fingerThickness(m, cfg);
  if (fingers === 2) return { place, at: [0], halfMm: half.thumb * k, shaftMm };
  const on = (['index', 'middle', 'ring'] as const).slice(0, fingers - 1).map((f) => half[f] * k);
  // Side by side; the index finger is the one nearest to the flight.
  const at: number[] = [0];
  for (let i = 1; i < on.length; i++) at.push(at[i - 1]! - on[i - 1]! - on[i]!);
  const mid = (at[0]! + on[0]! + (at.at(-1)! - on.at(-1)!)) / 2;
  const r1 = (x: number) => Number(x.toFixed(1));
  return {
    place,
    at: at.map((x) => r1(x - mid)),
    halfMm: r1((at[0]! + on[0]! - (at.at(-1)! - on.at(-1)!)) / 2),
    shaftMm,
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
