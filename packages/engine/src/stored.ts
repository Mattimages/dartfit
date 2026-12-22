/** Scans kept from before the engine corrected them itself. */
import { calibration } from './calibration.js';
import { calibrate } from './measure.js';
import type { Measurements } from './types.js';

/** The first engine that corrects scans itself; what older ones stored are the model's own distances. */
const CORRECTED_SINCE = [3, 5, 0];

/** A stored hand as today's engine expects it, whichever engine version measured it. */
export function storedHand(m: Measurements | null, engineVersion: string): Measurements | undefined {
  if (!m) return undefined;
  const v = engineVersion.split('.').map(Number);
  const i = CORRECTED_SINCE.findIndex((x, k) => x !== (v[k] ?? 0));
  const older = i >= 0 && (v[i] ?? 0) < CORRECTED_SINCE[i]!;
  // Typed-in sizes (no samples) came from a ruler to begin with.
  if (!older || !m.samples || m.calibrated) return m;
  const d = calibrate(
    {
      handLength: m.handLengthMm,
      palmWidth: m.palmWidthMm,
      indexLength: m.indexLengthMm,
      middleLength: m.middleLengthMm,
      thumbIndexSpan: m.thumbIndexSpanMm,
    },
    calibration,
  );
  const r1 = (x: number) => Number(x.toFixed(1));
  return {
    ...m,
    handLengthMm: r1(d.handLength),
    palmWidthMm: r1(d.palmWidth),
    indexLengthMm: r1(d.indexLength),
    middleLengthMm: r1(d.middleLength),
    thumbIndexSpanMm: r1(d.thumbIndexSpan),
  };
}
