import { describe, expect, it } from 'vitest';
import { loadCatalogue } from '@dartfit/catalogue';
import { fit, scoreVariant, type Answers, type Variant } from '@dartfit/engine';
import { feelKey, fingersKey } from '../src/feel';

const answers: Answers = {
  tip: 'steel',
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  moisture: 'normal',
  gripFeel: 3,
  thickness: 'auto',
};

describe('what the fingers find on a dart', () => {
  const f = fit(undefined, answers);
  const dart = loadCatalogue().variants.find((v) => v.photo && v.gripIntensity === 3)!;
  const ideal: Variant = { ...dart, photo: { o: '/'.repeat(40), g: '/'.repeat(40) } };
  const say = (o: Partial<Variant>, on = f) => feelKey(scoreVariant(on, { ...ideal, ...o }), on);
  const mm = f.barrel.diameterMm;
  it('says so when it is thicker, thinner or just right there', () => {
    expect(say({ diameterMm: mm + 0.6 })).toBe('r.note.feel.thicker');
    expect(say({ diameterMm: mm - 0.8 })).toBe('r.note.feel.thinner');
    expect(say({ diameterMm: mm })).toBe('r.note.feel.both');
  });
  it('doesn’t call it grippy where it is smooth', () => {
    const photo = { o: '/'.repeat(40), g: 'A'.repeat(40) };
    expect(say({ diameterMm: mm, photo })).toBe('r.note.feel.thick');
  });
  it('says nothing about a dart without a photo, or for a fit that doesn’t know the grip', () => {
    expect(say({ photo: null })).toBe('');
    expect(say({}, { ...f, hold: undefined })).toBe('');
  });
  it('mentions thick or slim fingers only when the scan saw them and the dart goes with them', () => {
    const hand = {
      handLengthMm: 185,
      palmWidthMm: 78,
      indexLengthMm: 78,
      middleLengthMm: 85,
      thumbIndexSpanMm: 120,
      spreadMm: 1,
      samples: 18,
      calibrated: false,
    };
    const word = (k: number, mm: number) => {
      const on = fit(
        { ...hand, ...(k ? { fingerMm: { index: 18.45 * k, middle: 18.2 * k } } : {}) },
        answers,
      );
      return fingersKey(scoreVariant(on, { ...ideal, diameterMm: on.diameter.mu + mm }), on);
    };
    expect(word(1.25, 0)).toBe('r.note.fingers.thick');
    expect(word(1.25, -0.6)).toBe('');
    expect(word(0.8, 0)).toBe('r.note.fingers.thin');
    expect(word(1, 0)).toBe('');
    expect(word(0, 0)).toBe('');
  });
});
