import { radiusAt, type Answers, type Measurements, type Profile, type Variant } from '../src/index.js';

export const baseAnswers: Answers = {
  tip: 'steel',
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  moisture: 'normal',
  gripFeel: 3,
  thickness: 'auto',
};

export function hand(lengthMm: number, overrides: Partial<Measurements> = {}): Measurements {
  const s = lengthMm / 185;
  return {
    handLengthMm: lengthMm,
    palmWidthMm: 78 * s,
    indexLengthMm: 78 * s,
    middleLengthMm: 85 * s,
    thumbIndexSpanMm: 120 * s,
    spreadMm: 1.2,
    samples: 20,
    calibrated: false,
    ...overrides,
  };
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const letters = (row: (t: number) => number) =>
  Array.from({ length: 40 }, (_, i) => LETTERS[Math.round(63 * row((i + 0.5) / 40))]).join('');

/** What a photo of this barrel would show, cut all over unless `cut` says otherwise (0 smooth … 1 cut). */
export const photoOf = (
  profile: Profile,
  cut: (t: number) => number = () => 1,
): NonNullable<Variant['photo']> => ({
  o: letters((t) => Math.max(0, radiusAt(profile, t) - 0.36) / 0.64),
  g: letters(cut),
});
