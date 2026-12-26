import { describe, expect, it } from 'vitest';
import { dist, fingerArea, seeFingers, widthsOf, type Landmark, type View } from '../src/index.js';

const W = 360;
const H = 480;
/** A hand with straight fingers: joints at a quarter, half and all of the way up. */
const finger = (x: number, top: number): Landmark[] =>
  [250, 190, 160, top].map((y) => ({ x: x / W, y: y / H, z: 0 }));
const lm: Landmark[] = [
  { x: 180 / W, y: 420 / H, z: 0 },
  ...finger(60, 200),
  ...finger(120, 125),
  ...finger(180, 120),
  ...finger(240, 125),
  ...finger(300, 150),
];
type Rgb = [number, number, number];
/** Fingers of `wide` pixels, darker towards one side, on whatever `ground` paints. */
function picture(wide: number[], ground: (x: number, y: number) => Rgb, skin: Rgb = [214, 160, 128]): View {
  const data = new Uint8ClampedArray(W * H * 4);
  let r = 7;
  const noise = () => ((r = (r * 16807) % 2147483647) / 2147483647 - 0.5) * 14;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const n = [120, 180, 240].findIndex((c, i) => Math.abs(x + 0.5 - c) < wide[i]! / 2 && y > 110);
      const off = n < 0 ? 0 : (x + 0.5 - [120, 180, 240][n]!) / (wide[n]! / 2);
      const c = n < 0 ? ground(x, y) : (skin.map((v) => v * (0.95 - 0.35 * Math.max(0, off) ** 2)) as Rgb);
      data.set([c[0] + noise(), c[1] + noise(), c[2] + noise(), 255], 4 * (y * W + x));
    }
  return { data, area: { x: 0, y: 0, w: W, h: H }, frame: { w: W, h: H } };
}
const plain = (): Rgb => [225, 222, 215];
/** On a hand of 300 pixels: two of them are a millimetre. */
const MM = 1 / 2;
const see = (v: View) => seeFingers(v, lm, (a, b) => dist(a, b) * MM);

describe('how thick the fingers are', () => {
  it('is read from the picture, whatever the skin and the table', () => {
    const checks = (x: number, y: number): Rgb =>
      ((x >> 4) + (y >> 4)) % 2 ? [240, 238, 230] : [190, 60, 70];
    const wood = (_: number, y: number): Rgb => (y % 22 < 3 ? [110, 72, 44] : [176, 130, 88]);
    for (const [ground, skin] of [
      [plain, undefined],
      [checks, undefined],
      [wood, [120, 78, 56]],
      [() => [40, 42, 46] as Rgb, [84, 54, 40]],
    ] as Array<[typeof wood, Rgb | undefined]>) {
      const got = widthsOf([see(picture([32, 34, 29], ground, skin))])!;
      expect(Math.abs(got.index! - 16)).toBeLessThan(0.8);
      expect(Math.abs(got.middle! - 17)).toBeLessThan(0.8);
      expect(Math.abs(got.ring! - 14.5)).toBeLessThan(0.8);
    }
  });
  it('is not made up when there is nothing to see', () => {
    const fog = picture([30, 30, 30], () => [214, 160, 128]);
    for (let i = 0; i < fog.data.length; i++) if (i % 4 < 3) fog.data[i] = 150;
    expect(widthsOf([see(fog)])).toBeUndefined();
    expect(widthsOf([])).toBeUndefined();
  });
  it('needs only the part of the picture with the fingers in it', () => {
    const all = picture([30, 34, 26], plain);
    const b = fingerArea(lm, W, H);
    const area = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) };
    const data = new Uint8ClampedArray(area.w * area.h * 4);
    for (let y = 0; y < area.h; y++) {
      const from = 4 * ((y + area.y) * W + area.x);
      data.set(all.data.subarray(from, from + 4 * area.w), 4 * y * area.w);
    }
    expect(see({ data, area, frame: all.frame })).toEqual(see(all));
  });
  it('comes from all pictures and fingers together: one that mistakes a shadow for the edge is outvoted', () => {
    const good = [1, 2, 3].map(() => see(picture([32, 34, 29], plain)));
    // The ring finger with a skin-coloured strip beside it: much too wide.
    const odd = see(picture([32, 34, 44], plain));
    const ring = widthsOf([...good, odd])!.ring!;
    expect(Math.abs(ring - 14.5)).toBeLessThan(0.8);
  });
});
