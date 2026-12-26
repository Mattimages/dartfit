import type { Fit, Variant } from '@dartfit/engine';

/** Where on this barrel the fingers go, mm from its front: the same share as on the ideal one, and all on it. */
export function holdAt(
  f: { barrel: Pick<Fit['barrel'], 'gripZone' | 'lengthMm'> },
  v: Pick<Variant, 'lengthMm'>,
  touch: number[],
): number {
  const [a, b] = f.barrel.gripZone;
  const share = (a + b) / 2 / f.barrel.lengthMm;
  // `touch`: how far each finger is from the middle of the grip, towards the point.
  const lo = Math.max(...touch) + 4;
  const hi = v.lengthMm + Math.min(...touch) - 4;
  return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, share * v.lengthMm));
}
