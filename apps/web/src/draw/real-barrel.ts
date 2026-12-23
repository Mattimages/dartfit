/**
 * The barrel as the product photo shows it: its outline, and what colour it is from front to back. Measured
 * once from every photo by scripts/photo-shapes/measure.py; the outlines are in the page, the colours in one
 * small picture that is fetched when a dart is first drawn.
 */
import { variantBarrel, type Profile, type Variant } from '@dartfit/engine';
import { catalogue } from 'virtual:dartfit-catalogue';
import { lookOf, type DartLook, type Paint, type Rgb } from './barrel-look';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** The radius from front to back, 1 = the thickest place. */
const outlineOf = (modelId: string): number[] | undefined => {
  const o = catalogue.outlines[modelId]?.o;
  return o ? [...o].map((c) => 0.36 + (0.64 * LETTERS.indexOf(c)) / 63) : undefined;
};

/** The barrel to draw: as in the photo, or the usual one for its shape when there is no photo. */
export function realBarrel(v: Variant): { lengthMm: number; diameterMm: number; profile: Profile } {
  const { lengthMm, diameterMm, profile } = variantBarrel(v);
  return { lengthMm, diameterMm, profile: { ...profile, outline: outlineOf(v.modelId) } };
}

/** #rrggbb → linear light. */
const linear = (hex: string): Rgb =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as Rgb;

/** What this dart looks like, without the colours of the barrel (those come later: `painted`). */
export function realLook(v: Variant): DartLook {
  const c = catalogue.outlines[v.modelId];
  return {
    ...lookOf(v, realBarrel(v).profile),
    // The middle of a shaft is its shine; the shaft itself is darker.
    shaft: c?.s ? (linear(c.s).map((v) => v * 0.6) as Rgb) : undefined,
    flight: c?.f ? linear(c.f) : undefined,
  };
}

let picture: Promise<Map<string, Paint>> | null = null;
const paints = () =>
  (picture ??= (async () => {
    const img = new Image();
    img.src = '/darts/paint.png';
    await img.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [img.naturalWidth, img.naturalHeight];
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const { data, width } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const out = new Map<string, Paint>();
    // Two rows per model: its colours, and how thick it is with every groove in it.
    Object.keys(catalogue.outlines).forEach((id, n) => {
      const row = (y: number, x: number, c: number) => data[4 * (y * width + x) + c]!;
      out.set(id, {
        rgb: Float32Array.from({ length: 3 * width }, (_, i) =>
          // A photo shows metal at about the brightness of the room; this is the metal itself.
          Math.min(0.95, 1.3 * (row(2 * n, Math.floor(i / 3), i % 3) / 255) ** 2.2 + 0.008),
        ),
        thick: Float32Array.from({ length: width }, (_, x) => Math.min(1.03, row(2 * n + 1, x, 0) / 240)),
      });
    });
    return out;
  })().catch(() => {
    picture = null;
    return new Map<string, Paint>();
  }));

/** The same look with the barrel's own colours and grooves, once those are in. */
export async function painted(v: Variant): Promise<DartLook> {
  const look = realLook(v);
  if (!catalogue.outlines[v.modelId]) return look;
  return { ...look, paint: (await paints()).get(v.modelId) };
}
