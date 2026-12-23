/** From a scan and a fit to a hand of the real size, and the place on the barrel where it holds. */
import type { HandSize } from './pose';
import {
  fingersOf,
  handFromHeight,
  type Answers,
  type Fit,
  type Measurements,
  type Variant,
} from '@dartfit/engine';

/** The hand's real size: without a card a scan only has proportions, and the height says how large it is. */
export function realHand(m: Measurements, answers?: Answers): HandSize {
  const k = m.unscaled && answers?.heightCm ? handFromHeight(answers.heightCm).mu / m.handLengthMm : 1;
  return {
    handLengthMm: m.handLengthMm * k,
    palmWidthMm: m.palmWidthMm * k,
    indexLengthMm: m.indexLengthMm * k,
    middleLengthMm: m.middleLengthMm * k,
    indexWidthMm: fingersOf(m).index * k,
  };
}

/** Where on this barrel the fingers go, mm from its front: the same share as on the ideal one, and all on it. */
export function holdAt(f: Pick<Fit, 'barrel'>, v: Pick<Variant, 'lengthMm'>, touch: number[]): number {
  const [a, b] = f.barrel.gripZone;
  const share = (a + b) / 2 / f.barrel.lengthMm;
  // `touch`: how far each finger is from the middle of the grip, towards the point.
  const lo = Math.max(...touch) + 4;
  const hi = v.lengthMm + Math.min(...touch) - 4;
  return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, share * v.lengthMm));
}
