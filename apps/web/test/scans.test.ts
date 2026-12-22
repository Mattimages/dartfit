import { describe, expect, it } from 'vitest';
import type { Measurements } from '@dartfit/engine';
import { withEarlierScans } from '../src/scan/scanner';

const scan = (middle: number, unscaled = true): Measurements => ({
  handLengthMm: 185,
  palmWidthMm: 78,
  indexLengthMm: 78,
  middleLengthMm: middle,
  thumbIndexSpanMm: 150,
  spreadMm: 1,
  samples: 18,
  calibrated: false,
  ...(unscaled ? { unscaled: true } : {}),
});

describe('scanning one hand again', () => {
  it('takes the middle, so one odd scan does not change the answer', () => {
    const { scans, measurements } = withEarlierScans(scan(90), [scan(91), scan(104)]);
    expect(measurements.middleLengthMm).toBe(91);
    expect(measurements.samples).toBe(54);
    expect(scans).toHaveLength(3);
  });
  it('starts over with a new hand, and keeps five at most', () => {
    expect(withEarlierScans(scan(90)).measurements).toEqual(scan(90));
    expect(withEarlierScans(scan(90), Array(7).fill(scan(91))).scans).toHaveLength(5);
  });
  it('lets a scan with a card stand on its own', () => {
    expect(withEarlierScans(scan(90, false), [scan(104)])).toEqual({
      scans: [],
      measurements: scan(90, false),
    });
    expect(withEarlierScans(scan(90), [scan(104, false)]).measurements.middleLengthMm).toBe(90);
  });
});
