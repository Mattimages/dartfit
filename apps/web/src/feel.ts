import { feltGrip, fingersOn, fingersOnVariant, type Fit, type ScoredVariant } from '@dartfit/engine';
import type { Key } from './i18n';

/** Fingers this much thicker or thinner than most people's are worth a word. */
const NOTABLE = 0.07;

/** Did the scan see thick or slim fingers, and is this dart one that goes with them? */
export function fingersKey({ variant: v }: ScoredVariant, f: Pick<Fit, 'fingers' | 'diameter'>): Key | '' {
  if (!f.fingers?.seen) return '';
  const off = f.fingers.thick - 1;
  // A dart that is off to the wrong side doesn't.
  const miss = v.diameterMm - f.diameter.mu;
  if (Math.abs(off) < NOTABLE || miss * Math.sign(off) < -0.2) return '';
  return off > 0 ? 'r.note.fingers.thick' : 'r.note.fingers.thin';
}

/** What this player's own fingers find on the dart, compared with their ideal barrel. Only a photo can tell. */
export function feelKey({ variant: v }: ScoredVariant, f: Pick<Fit, 'barrel' | 'hold' | 'grip'>): Key | '' {
  if (!f.hold || !v.photo) return '';
  const mine = fingersOnVariant(f.hold, v);
  const ideal = fingersOn(f.hold, f.barrel, null);
  const mean = (row: number[]) => row.reduce((a, b) => a + b, 0) / row.length;
  const thicker = mean(mine.map((x, i) => x.thickMm - ideal[i]!.thickMm));
  if (thicker > 0.25) return 'r.note.feel.thicker';
  if (thicker < -0.25) return 'r.note.feel.thinner';
  const grip = v.gripIntensity;
  const right = grip !== null && mine.every((x) => Math.abs(feltGrip(grip, x.cut) - f.grip.mu) <= 0.75);
  return right ? 'r.note.feel.both' : 'r.note.feel.thick';
}
