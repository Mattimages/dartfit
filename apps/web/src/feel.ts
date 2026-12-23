import { feltGrip, fingersOn, fingersOnVariant, type Fit, type ScoredVariant } from '@dartfit/engine';
import type { Key } from './i18n';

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
