import { describe, expect, it } from 'vitest';
import {
  applyH,
  CARD_MM,
  cardHomography,
  dist,
  findCard,
  followCard,
  mappingFromTaps,
  type Pt,
  type Quad,
  type View,
} from '../src/index.js';

type Colour = [number, number, number];
type Surface = 'light' | 'dark' | 'wood' | 'grain' | 'checks';
interface Scene {
  table?: Surface;
  /** The card's colour; null for a table without a card. */
  card?: Colour | null;
  /** Millimetres; a real card unless a test says otherwise. */
  size?: { long: number; short: number };
  /** Degrees: how the card is turned on the table, and how far the phone leans to either side. */
  turn?: number;
  lean?: [number, number];
  /** Millimetres above the table. */
  height?: number;
  noise?: number;
}
const W = 540;
const H = 960;
const FOCAL = 0.77 * H;
const rad = (deg: number) => (deg * Math.PI) / 180;

function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** A phone above a table, with the card lined up with the on-screen guide, as a camera sees it. */
function look(o: Scene = {}) {
  const { table = 'light', card = [30, 70, 160], turn = 0, lean = [0, 0], height = 270, noise = 6 } = o;
  const { long, short } = o.size ?? CARD_MM;
  const rnd = random(1 + Math.round(turn * 10) + Math.round(lean[0] * 100));
  const [cx, sx, cy, sy] = [
    Math.cos(rad(lean[0])),
    Math.sin(rad(lean[0])),
    Math.cos(rad(lean[1])),
    Math.sin(rad(lean[1])),
  ];
  // Camera → table directions (x right, y down the picture, z towards the table), and back.
  const out = (x: number, y: number, z: number) => {
    const [y1, z1] = [cx * y - sx * z, sx * y + cx * z];
    return [cy * x + sy * z1, y1, -sy * x + cy * z1] as const;
  };
  const back = (x: number, y: number, z: number) => {
    const [x1, z1] = [cy * x - sy * z, sy * x + cy * z];
    return [x1, cx * y + sx * z1, -sx * y + cx * z1] as const;
  };
  const onTable = (u: number, v: number): Pt => {
    const [x, y, z] = out((u - W / 2) / FOCAL, (v - H / 2) / FOCAL, 1);
    return { x: (height * x) / z, y: (height * y) / z };
  };
  // The middle of the guide sees the middle of the card.
  const guide = { x: 0.5 * W, y: 0.1 * H + (0.44 * W) / (CARD_MM.long / CARD_MM.short) / 2 };
  const mid = onTable(guide.x, guide.y);
  const [ct, st] = [Math.cos(rad(turn)), Math.sin(rad(turn))];
  const toPicture = (p: Pt): Pt => {
    const [x, y, z] = back(p.x * ct - p.y * st + mid.x, p.x * st + p.y * ct + mid.y, height);
    return { x: W / 2 + (FOCAL * x) / z, y: H / 2 + (FOCAL * y) / z };
  };
  const corners = [
    { x: -long / 2, y: -short / 2 },
    { x: long / 2, y: -short / 2 },
    { x: long / 2, y: short / 2 },
    { x: -long / 2, y: short / 2 },
  ].map(toPicture) as Quad;

  const ground = (x: number, y: number): Colour => {
    if (table === 'dark') return [58, 50, 44];
    if (table === 'wood') {
      const k =
        14 * Math.sin(y / 2.1) +
        10 * Math.sin(y / 0.9 + 2) -
        (Math.abs(((y + 500) % 47) - 20) < 0.8 ? 70 : 0);
      return [176 + k, 134 + k, 92 + k];
    }
    if (table === 'grain') {
      const k = 26 * Math.sin(x * 1.7 + Math.sin(y * 2.3) * 3) * Math.sin(y * 1.9 + Math.sin(x * 1.3) * 2);
      return [140 + k, 143 + k, 147 + k];
    }
    if (table === 'checks') {
      const stripe = (v: number) => (((v % 62) + 62) % 62 < 21 ? 1 : 0);
      const n = stripe(x + 9) + stripe(y - 13);
      return [218 - 18 * n, 222 - 62 * n, 228 - 60 * n];
    }
    return [222, 218, 210];
  };
  /** The card with what is printed on it: a chip, a number and a name with one left edge, and a logo. */
  const print = (x: number, y: number): Colour => {
    const ink: Colour = card![0] + card![1] + card![2] > 380 ? [30, 30, 30] : [240, 240, 240];
    const [a, b] = [x + long / 2, y + short / 2];
    if (a > 8 && a < 20 && b > 19 && b < 28.5) return [201, 162, 75];
    if (a > 8 && a < 54 && b > 33 && b < 37 && Math.floor(a / 1.6) % 3) return ink;
    if (a > 8 && a < 24 && b > 43 && b < 46 && Math.floor(a / 1.2) % 3) return ink;
    if (Math.hypot(a - 70, b - 44) < 5 || Math.hypot(a - 76, b - 44) < 5) return ink;
    return card!;
  };
  const inside = (x: number, y: number) => {
    const [a, b, r] = [Math.abs(x), Math.abs(y), 3.2];
    if (a > long / 2 || b > short / 2) return false;
    return a < long / 2 - r || b < short / 2 - r || Math.hypot(a - long / 2 + r, b - short / 2 + r) < r;
  };

  const pad = 0.3 * 0.44 * W;
  const area = {
    x: Math.round(0.28 * W - pad),
    y: Math.round(0.1 * H - pad),
    w: Math.round(0.44 * W + 2 * pad),
    h: Math.round((0.44 * W) / (CARD_MM.long / CARD_MM.short) + 2 * pad),
  };
  const data = new Uint8ClampedArray(area.w * area.h * 4);
  for (let v = 0; v < area.h; v++)
    for (let u = 0; u < area.w; u++) {
      const p = onTable(area.x + u, area.y + v);
      const [dx, dy] = [p.x - mid.x, p.y - mid.y];
      const [x, y] = [dx * ct + dy * st, -dx * st + dy * ct];
      const c = card && inside(x, y) ? print(x, y) : ground(p.x, p.y);
      const n = (rnd() * 2 - 1) * noise;
      const i = (v * area.w + u) * 4;
      for (let k = 0; k < 3; k++) data[i + k] = c[k]! + n;
      data[i + 3] = 255;
    }
  const view: View = { data, area, frame: { w: W, h: H } };
  return { view, corners, toPicture, long: dist(corners[0], corners[1]) };
}

const worst = (q: Quad, corners: Quad, long: number) =>
  Math.max(...q.map((p, i) => dist(p, corners[i]!) / long));

describe('findCard', () => {
  const scenes: Array<[string, Scene]> = [
    ['a blue card, straight, on a light table', {}],
    ['a white card on a light table', { card: [240, 240, 236], turn: 2 }],
    ['a black card on a dark table', { card: [22, 23, 27], table: 'dark', turn: -3 }],
    ['a crooked card on wood', { card: [207, 229, 211], table: 'wood', turn: 8 }],
    [
      'an orange card on a grey table of the same brightness',
      { card: [235, 108, 10], table: 'grain', turn: -5 },
    ],
    ['a card on a checked tablecloth', { card: [27, 63, 143], table: 'checks', turn: 4 }],
    ['a phone that leans away', { lean: [10, 0], table: 'wood' }],
    ['a phone that leans aside', { lean: [0, -10], turn: 3 }],
    ['a phone that leans both ways, close by', { lean: [-8, 8], turn: -6, height: 240 }],
    ['a noisy picture from further up', { noise: 16, height: 310, turn: 5 }],
  ];
  for (const [name, scene] of scenes)
    it(`finds ${name}`, () => {
      const { view, corners, long } = look(scene);
      const found = findCard(view);
      expect(found).not.toBeNull();
      expect(worst(found!.quad, corners, long)).toBeLessThan(0.012);
    });

  it('sees no card on a table without one', () => {
    for (const table of ['light', 'dark', 'wood', 'grain'] as const)
      expect(findCard(look({ table, card: null }).view), table).toBeNull();
  });

  it('refuses things of another shape', () => {
    expect(findCard(look({ size: { long: 70, short: 70 } }).view)).toBeNull();
    expect(findCard(look({ size: { long: 90, short: 48 } }).view)).toBeNull();
  });
});

describe('followCard', () => {
  it('finds the card back after a small movement', () => {
    const { view, corners, long } = look({ turn: 4, lean: [6, -4], table: 'wood' });
    const before = corners.map((p) => ({ x: p.x + 0.02 * long, y: p.y - 0.02 * long })) as Quad;
    const now = followCard(view, before);
    expect(now).not.toBeNull();
    expect(worst(now!.quad, corners, long)).toBeLessThan(0.01);
  });

  it('lets go when the card is gone', () => {
    const { corners } = look();
    expect(followCard(look({ card: null }).view, corners)).toBeNull();
  });
});

describe('mappingFromTaps', () => {
  const scene = look({ turn: 5, lean: [7, 5], table: 'wood' });
  const rnd = random(99);
  const taps = (off: number) =>
    scene.corners.map((p) => ({
      x: p.x + (rnd() * 2 - 1) * off * scene.long,
      y: p.y + (rnd() * 2 - 1) * off * scene.long,
    })) as Quad;
  // A 190 mm hand below the card, wrist to fingertip.
  const hand = [
    { x: 5, y: 45 },
    { x: 5, y: 235 },
  ].map(scene.toPicture) as [Pt, Pt];
  const measured = (H: NonNullable<ReturnType<typeof mappingFromTaps>>) =>
    dist(applyH(H, hand[0]), applyH(H, hand[1]));

  it('snaps sloppy taps to the card, so the hand comes out right', () => {
    for (let i = 0; i < 12; i++) {
      const H = mappingFromTaps(taps(0.03), scene.view);
      expect(H).not.toBeNull();
      expect(Math.abs(measured(H!) / 190 - 1)).toBeLessThan(0.02);
    }
  });

  it('takes the corners in any order', () => {
    const [a, b, c, d] = scene.corners;
    for (const order of [
      [a, b, c, d],
      [c, a, d, b],
      [d, c, b, a],
    ] as Quad[]) {
      const H = mappingFromTaps(order, scene.view);
      expect(Math.abs(measured(H!) / 190 - 1)).toBeLessThan(0.02);
    }
  });

  it('without edges to snap to, one scale beats magnifying the miss', () => {
    const level = look({ turn: 3 });
    const wrist = level.toPicture({ x: 0, y: 235 });
    const tip = level.toPicture({ x: 0, y: 45 });
    const errors = { scale: 0, corners: 0 };
    for (let i = 0; i < 40; i++) {
      const t = level.corners.map((p) => ({
        x: p.x + (rnd() * 2 - 1) * 0.03 * level.long,
        y: p.y + (rnd() * 2 - 1) * 0.03 * level.long,
      })) as Quad;
      const length = (H: NonNullable<ReturnType<typeof mappingFromTaps>>) =>
        dist(applyH(H, wrist), applyH(H, tip));
      const H = mappingFromTaps(t, null);
      expect(H).not.toBeNull();
      errors.scale += Math.abs(length(H!) / 190 - 1) / 40;
      errors.corners += Math.abs(length(cardHomography(t)) / 190 - 1) / 40;
    }
    expect(errors.scale).toBeLessThan(0.03);
    expect(errors.scale).toBeLessThan(errors.corners / 2);
  });

  it('refuses four points that cannot be a card', () => {
    const at = (x: number, y: number) => ({ x, y });
    expect(mappingFromTaps([at(100, 100), at(300, 100), at(300, 300), at(100, 300)], null)).toBeNull();
    expect(mappingFromTaps([at(100, 100), at(400, 120), at(390, 160), at(120, 300)], null)).toBeNull();
    // Four taps on one spot, and four in a row.
    for (const view of [null, look().view]) {
      expect(mappingFromTaps([at(100, 100), at(100, 100), at(100, 100), at(100, 100)], view)).toBeNull();
      expect(mappingFromTaps([at(100, 100), at(150, 100), at(200, 100), at(250, 100)], view)).toBeNull();
    }
  });
});
