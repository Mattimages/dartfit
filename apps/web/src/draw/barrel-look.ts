/**
 * What a dart looks like up close, worked out from its real sizes: the outline of the barrel with its
 * grooves cut in, the metal it is made of, and the shaft and flight behind it. Used by the picture of a
 * dart we have no photo of (./dart-photo.ts) and by the dart in the visitor's hand (../hand/scene.ts).
 */
import { radiusAt, type Profile, type Variant } from '@dartfit/engine';

export type Metal = 'silver' | 'black' | 'gold' | 'brass';
export interface DartLook {
  lengthMm: number;
  diameterMm: number;
  profile: Profile;
  /** 1 smooth … 5 very rough. */
  grip: number;
  metal: Metal;
  soft: boolean;
  /** Flight colour, 0–3. */
  tone: number;
  /** Colours seen in the photo, where there is one. */
  shaft?: Rgb;
  flight?: Rgb;
  paint?: Paint;
}
/** Linear light. */
export type Rgb = [number, number, number];
/** The barrel from front to back, evenly spaced: its colour, and its thickness with the grooves (1 = thickest). */
export interface Paint {
  rgb: Float32Array;
  thick: Float32Array;
}

/** The barrel's colour at `x` mm from the front, or null when no photo told us. */
export function paintAt(x: number, d: Pick<DartLook, 'paint' | 'lengthMm'>): Rgb | null {
  if (!d.paint) return null;
  const n = d.paint.thick.length;
  const i = 3 * Math.min(n - 1, Math.max(0, Math.floor((x / d.lengthMm) * n)));
  return [d.paint.rgb[i]!, d.paint.rgb[i + 1]!, d.paint.rgb[i + 2]!];
}

export const POINT_MM = 32;
export const SHAFT_MM = 34;
/** How far the flight sticks out past the shaft, and how high a wing is. */
export const FLIGHT = { from: -30, bend: -13, to: 7, high: 17.5, shoulder: 16 } as const;

/** Flights in the site's own colours: board red, night blue, sisal green, brass. */
export const FLIGHT_RGB: Array<[number, number, number]> = [
  [0.7, 0.03, 0.07],
  [0.03, 0.06, 0.14],
  [0.02, 0.3, 0.17],
  [0.78, 0.42, 0.04],
];

/** How each metal reflects (linear light). */
export const METAL_RGB: Record<Metal, [number, number, number]> = {
  silver: [0.52, 0.52, 0.535],
  black: [0.085, 0.085, 0.095],
  gold: [0.86, 0.6, 0.26],
  brass: [0.8, 0.6, 0.29],
};

/** Deterministic flight colour from an id, so a dart always looks the same. */
export const toneFor = (id: string) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;

/** The metal, from what the dart is made of and what its maker calls it. */
export function metalOf(v: Pick<Variant, 'model' | 'tungstenPct'>): Metal {
  if (/\b(black|onyx|noir|blackout|vapor8)\b/i.test(v.model)) return 'black';
  if (/\bgold\b/i.test(v.model)) return 'gold';
  return v.tungstenPct <= 0 ? 'brass' : 'silver';
}

export const lookOf = (v: Variant, profile: Profile): DartLook => ({
  lengthMm: v.lengthMm,
  diameterMm: v.diameterMm,
  profile,
  grip: v.gripIntensity ?? 3,
  metal: metalOf(v),
  soft: v.tip === 'soft',
  tone: toneFor(v.modelId),
});

const fract = (x: number) => x - Math.floor(x);
/** The part of the barrel that is cut, as shares of its length. */
export const CUT = [0.14, 0.86] as const;

/**
 * How deep the lathe has cut at `x` mm from the front (0 = untouched), the way barrels of that grip are cut:
 * 1 marker rings, 2 fine rings, 3 rings in groups, 4 a band of small squares between rings, 5 shark fins.
 */
export function cutAt(x: number, d: Pick<DartLook, 'lengthMm' | 'grip'>): number {
  const a = CUT[0] * d.lengthMm;
  const b = CUT[1] * d.lengthMm;
  if (x < a || x > b) return 0;
  const g = Math.round(d.grip);
  const ring = (from: number, wide: number, deep: number) => (x >= from && x < from + wide ? deep : 0);
  if (g <= 1)
    return Math.max(
      ring(a, 0.5, 0.14),
      ring(a + 1.2, 0.5, 0.14),
      ring(b - 0.6, 0.5, 0.14),
      ring(b - 1.8, 0.5, 0.14),
    );
  if (g === 2) return fract((x - a) / 2.2) < 0.26 ? 0.16 : 0;
  if (g === 3) {
    const group = (b - a) / Math.max(3, Math.round((b - a) / 9));
    const u = (x - a) % group;
    return u < group * 0.66 && fract(u / 1.25) < 0.46 ? 0.24 : 0;
  }
  if (g === 4) {
    if (x < a + 3 || x > b - 3) return fract((x - a) / 1.5) < 0.45 ? 0.26 : 0;
    return fract((x - a) / 0.95) < 0.36 ? 0.22 : 0;
  }
  // A fin: a steep step at the front that slopes out towards the back.
  const u = fract((x - a) / 1.9);
  return u < 0.1 ? 0.36 * (u / 0.1) : 0.36 * (1 - (u - 0.1) / 0.9);
}

/** Cuts along the barrel as well (grip 4): how deep at this angle (radians) around it. */
export function crossCutAt(
  x: number,
  angle: number,
  d: Pick<DartLook, 'lengthMm' | 'diameterMm' | 'grip'>,
): number {
  if (Math.round(d.grip) !== 4) return 0;
  if (x < CUT[0] * d.lengthMm + 3 || x > CUT[1] * d.lengthMm - 3) return 0;
  const n = Math.max(16, Math.round((Math.PI * d.diameterMm) / 1.05));
  return fract((angle / (2 * Math.PI)) * n) < 0.32 ? 0.2 : 0;
}

/** The barrel's radius at `x` mm from the front, cuts and rounded ends included. */
export function radiusOf(x: number, d: DartLook, cuts = true): number {
  const L = d.lengthMm;
  if (d.paint && cuts) {
    const { thick } = d.paint;
    const at = Math.min(thick.length - 1, Math.max(0, (x / L) * thick.length - 0.5));
    const [a, b] = [thick[Math.floor(at)]!, thick[Math.ceil(at)]!];
    return Math.max(1.15, (d.diameterMm / 2) * (a + (b - a) * (at % 1)));
  }
  const r = (d.diameterMm / 2) * radiusAt(d.profile, Math.min(1, Math.max(0, x / L)));
  const end = Math.min(x, L - x);
  // The edges at both ends are rounded off.
  const round = end < 0.7 ? 0.45 * (1 - Math.sqrt(1 - (1 - end / 0.7) ** 2)) : 0;
  return Math.max(1.15, r - round - (cuts ? cutAt(x, d) : 0));
}
