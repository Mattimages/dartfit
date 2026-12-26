import {
  radiusAt,
  shapeProfile,
  type Answers,
  type Fit,
  type Measurements,
  type Profile,
  type Variant,
} from '../src/index.js';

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
  profile: Profile | ((t: number) => number),
  cut: (t: number) => number = () => 1,
): NonNullable<Variant['photo']> => ({
  o: letters(
    (t) => Math.max(0, (typeof profile === 'function' ? profile(t) : radiusAt(profile, t)) - 0.36) / 0.64,
  ),
  g: letters(cut),
});

/** The form this player's fingers are after: every shape, for as much as it suits. */
export const wantedForm =
  (f: Fit) =>
  (t: number): number =>
    (Object.keys(f.shape) as Array<keyof Fit['shape']>).reduce(
      (sum, s) => sum + f.shape[s] * radiusAt(shapeProfile(s, f.preferredBalance), t),
      0,
    );
