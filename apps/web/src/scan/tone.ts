/**
 * The colour of the hand in the camera picture, for the drawing of that hand (views/in-hand.ts). One colour,
 * read off here on the phone and kept for this visit only; it is never sent anywhere.
 */
import type { Landmark } from '@dartfit/engine';
import { SKIN_TONES } from '../draw/skin-tones';

type Rgb = [number, number, number];
const rgbOf = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const hexOf = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const light = (c: Rgb) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

/** The drawn skin tone nearest to a colour, as an index into SKIN_TONES. */
function nearestTone(hex: string): number {
  const c = rgbOf(hex);
  const far = SKIN_TONES.map(([base]) => {
    const b = rgbOf(base);
    return Math.hypot(1.6 * (light(c) - light(b)), c[0] - c[2] - (b[0] - b[2]));
  });
  return far.indexOf(Math.min(...far));
}

/**
 * From a few spots on the back of the hand. Lamps colour a picture, so what is seen is brought a third
 * of the way to the nearest drawn tone; a colour no hand has (a glove, a blue lamp) gives nothing.
 */
export function toneFrom(seen: Rgb[]): string | null {
  if (seen.length < 3) return null;
  const mid = [0, 1, 2].map((i) => seen.map((c) => c[i]!).sort((a, b) => a - b)[seen.length >> 1]!) as Rgb;
  const [r, g, b] = mid;
  if (!(r > g && g >= b * 0.95 && r - b > 8 && light(mid) > 28 && light(mid) < 245)) return null;
  const near = rgbOf(SKIN_TONES[nearestTone(hexOf(mid))]![0]);
  return hexOf(mid.map((v, i) => 0.7 * v + 0.3 * near[i]!) as Rgb);
}

/** Between the wrist and the knuckles, where the back of a hand is flat and evenly lit. */
const SPOTS: Array<[number, number, number]> = [
  [0, 5, 0.65],
  [0, 9, 0.5],
  [0, 9, 0.75],
  [0, 13, 0.6],
  [0, 17, 0.6],
  [5, 17, 0.35],
  [5, 17, 0.65],
];
export function skinTone(source: CanvasImageSource, lm: Landmark[], w: number, h: number): string | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const size = Math.max(4, w / 90);
    return toneFrom(
      SPOTS.map(([a, b, t]) => {
        const x = (lm[a]!.x + (lm[b]!.x - lm[a]!.x) * t) * w;
        const y = (lm[a]!.y + (lm[b]!.y - lm[a]!.y) * t) * h;
        ctx.drawImage(source, x - size / 2, y - size / 2, size, size, 0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0]!, d[1]!, d[2]!] as Rgb;
      }),
    );
  } catch {
    return null;
  }
}
