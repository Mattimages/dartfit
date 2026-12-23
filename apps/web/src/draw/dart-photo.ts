/**
 * A picture of a dart as it would look in a photo studio, for darts we have no photo of: every point of the
 * picture is worked out from the barrel's real sizes, its metal and a studio with one large lamp above it.
 * A bitmap at the same scale as the drawing around it (1 unit = 1 mm). Null where a page can't make one.
 */
import { s } from '../h';
import {
  crossCutAt,
  cutAt,
  FLIGHT,
  FLIGHT_RGB,
  METAL_RGB,
  paintAt,
  POINT_MM,
  radiusOf,
  SHAFT_MM,
  type DartLook,
} from './barrel-look';

/** What the metal sees in the direction (y up, z to the viewer): the lamp, the dark room, the white table. */
export function studio(y: number, z: number): number {
  const step = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return (
    0.16 +
    0.12 * step(-0.2, 0.6, z) +
    1.95 * step(0.34, 0.6, y) * (1 - 0.55 * step(0.9, 1, y)) +
    0.12 * step(0.02, 0.2, y) +
    0.62 * step(0.3, 0.75, -y)
  );
}
const toScreen = (v: number) => {
  // Soft shoulder, then to what a screen shows.
  const x = v < 0 ? 0 : (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14);
  return Math.round(255 * Math.min(1, x) ** (1 / 2.2));
};

export interface DartPicture {
  url: string;
  /** In millimetres: from the tip of the point; the axis is at y = 0. */
  x: number;
  y: number;
  width: number;
  height: number;
}
const made = new Map<string, DartPicture | null>();
type Part = 'dart' | 'barrel';

/** Where the picture goes, in millimetres. */
function frameOf(d: DartLook, part: Part) {
  const whole = part === 'dart';
  const x = whole ? 0 : POINT_MM - 10;
  const right = whole ? POINT_MM + d.lengthMm + SHAFT_MM + FLIGHT.to + 1 : POINT_MM + d.lengthMm + 9;
  const half = whole ? FLIGHT.high + 1 : d.diameterMm / 2 + 1;
  return { x, right, half };
}

/** `part`: the whole dart, or the barrel with a stub of point and shaft (for the match drawing). */
export function dartPicture(d: DartLook, pxPerMm = 8, part: Part = 'dart'): DartPicture | null {
  const { paint, ...rest } = d;
  const key = JSON.stringify([rest, pxPerMm, part, paint ? Array.from(paint.rgb.subarray(0, 90)) : 0]);
  if (!made.has(key)) {
    if (made.size > 60) made.delete(made.keys().next().value!);
    made.set(key, draw(d, pxPerMm, part));
  }
  return made.get(key)!;
}

let able: boolean | null = null;
/** Whether this browser can make these pictures at all. */
const canPicture = () =>
  (able ??= (() => {
    try {
      return (
        typeof IntersectionObserver !== 'undefined' && !!document.createElement('canvas').getContext('2d')
      );
    } catch {
      return false;
    }
  })());

const waiting = new WeakMap<Element, () => void>();
let watcher: IntersectionObserver | null = null;
/**
 * The whole dart as an SVG image with its axis at height `cy`, or null when it can't be made. Drawn only once it comes into
 * sight: a list holds dozens of darts, most of them hidden behind their photo.
 */
export function dartImage(d: DartLook, cy: number, full?: () => Promise<DartLook>): SVGElement | null {
  if (!canPicture()) return null;
  const { x, right, half } = frameOf(d, 'dart');
  const el = s('image', { x, y: cy - half, width: right - x, height: 2 * half });
  watcher ??= new IntersectionObserver(
    (seen) => {
      for (const { target, isIntersecting, boundingClientRect: box } of seen) {
        if (!isIntersecting || box.height < 2) continue;
        watcher!.unobserve(target);
        waiting.get(target)?.();
      }
    },
    { rootMargin: '120px', threshold: [0, 0.01] },
  );
  waiting.set(el, () => {
    void (full?.() ?? Promise.resolve(d)).then((look) => {
      const p = dartPicture(look);
      if (p) el.setAttribute('href', p.url);
    });
  });
  watcher.observe(el);
  return el;
}

function draw(d: DartLook, k: number, part: Part): DartPicture | null {
  if (typeof document === 'undefined') return null;
  const L = d.lengthMm;
  const whole = part === 'dart';
  const { x: left, right, half } = frameOf(d, part);
  const W = Math.ceil((right - left) * k);
  const H = Math.ceil(2 * half * k);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    /* no canvas here (tests) */
  }
  if (!ctx) return null;
  const img = ctx.createImageData(W, H);
  const metal = METAL_RGB[d.metal];
  const put = (i: number, j: number, r: number, g: number, b: number, a: number) => {
    if (a <= 0) return;
    const n = 4 * (j * W + i);
    const old = img.data[n + 3]! / 255;
    const al = Math.min(1, a);
    const out = al + old * (1 - al);
    const mix = (v: number, m: number) => (toScreen(v) * al + img.data[n + m]! * old * (1 - al)) / out;
    img.data[n] = mix(r, 0);
    img.data[n + 1] = mix(g, 1);
    img.data[n + 2] = mix(b, 2);
    img.data[n + 3] = 255 * out;
  };
  const noise = (i: number, j: number) => {
    const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
    return v - Math.floor(v) - 0.5;
  };

  // ── Flight: the wing towards the lamp, the one below it, and the pair that points at us, edge-on ──
  const fx = POINT_MM + L + SHAFT_MM;
  if (whole) {
    const [fr, fg, fb] = d.flight ?? FLIGHT_RGB[d.tone]!;
    const high = (x: number) => {
      const u = x - fx;
      if (u < FLIGHT.from || u > FLIGHT.to) return 0;
      if (u < FLIGHT.bend) {
        const t = (u - FLIGHT.from) / (FLIGHT.bend - FLIGHT.from);
        return 1.4 + (FLIGHT.shoulder - 1.4) * t ** 1.25;
      }
      const t = (u - FLIGHT.bend) / (FLIGHT.to - FLIGHT.bend);
      const corner = Math.max(0, u - (FLIGHT.to - 2));
      return (
        FLIGHT.shoulder +
        (FLIGHT.high - FLIGHT.shoulder) * Math.sin((t * Math.PI) / 2) -
        (2 - Math.sqrt(Math.max(0, 4 - corner * corner)))
      );
    };
    for (let i = Math.max(0, Math.floor((fx + FLIGHT.from - left) * k)); i < W; i++) {
      const x = left + (i + 0.5) / k;
      const top = high(x);
      if (top <= 0) continue;
      const u = (x - fx - FLIGHT.from) / (FLIGHT.to - FLIGHT.from);
      const slope = Math.min(3, Math.hypot(1, (high(x + 0.1) - top) / 0.1));
      for (let j = 0; j < H; j++) {
        const y = half - (j + 0.5) / k;
        const edge = Math.min(((top - Math.abs(y)) * k) / slope + 0.5, (FLIGHT.to - (x - fx)) * k + 0.5);
        if (edge <= 0) continue;
        const v = Math.abs(y) / FLIGHT.high;
        // A thin sheet: it bends a little, catches the lamp along the top, and lets some light through.
        const upper = y > 0;
        const curve = Math.sin(u * 2.6 + 0.3) * 0.5 + 0.5;
        let light = upper ? 0.62 + 0.5 * curve * (0.35 + v) : 0.36 + 0.22 * (1 - curve) * (1 - v) + 0.1 * v;
        // Printed trim: a lighter line that follows the leading edge, and a band before the back.
        const trim = Math.abs(Math.abs(y) - (top - 2.1)) < 0.35 && u < 0.5 ? 1 : 0;
        const band = x - fx > 1.6 && x - fx < 2.6 ? 1 : 0;
        // Pressed-in fold beside the shaft.
        light *= 1 - 0.45 * Math.exp(-((Math.abs(y) - 1.2) ** 2) / 1.6);
        const print = Math.max(trim, band) * 0.34;
        const gloss = upper ? 0.22 * Math.exp(-(((v - 0.62 - 0.2 * u) / 0.16) ** 2)) : 0;
        const grain = 1 + 0.03 * noise(i, j);
        put(
          i,
          j,
          (fr * light + print + gloss) * grain,
          (fg * light + print + gloss) * grain,
          (fb * light + print + gloss) * grain,
          edge,
        );
      }
    }
  }

  // ── Everything that is turned: point, barrel, shaft ──
  const shaftR = (x: number) => {
    const u = x - (POINT_MM + L);
    if (u < 0.5) return 2.5;
    if (u < 3.2) return 3;
    if (u < 3.8) return 2.3;
    const body = 2.55 - 0.45 * Math.min(1, u / SHAFT_MM);
    // The slits that hold the flight end in a ring.
    return u > SHAFT_MM - 9 && u < SHAFT_MM - 7 ? body + 0.3 : body;
  };
  const pointR = (x: number) =>
    d.soft ? 1.1 + 0.6 * Math.min(1, x / POINT_MM) : Math.min(1.12, 0.12 + x * 0.085);
  const end = whole ? fx + 2.5 : right;
  for (let i = 0; i < W; i++) {
    const x = left + (i + 0.5) / k;
    if (x > end) break;
    const bx = x - POINT_MM;
    const kind = bx < 0 ? 'point' : bx <= L ? 'barrel' : 'shaft';
    const radius = (at: number) =>
      kind === 'point' ? pointR(at) : kind === 'shaft' ? shaftR(at) : radiusOf(at - POINT_MM, d);
    const R = radius(x);
    // The slope of the outline tips the light: this is what makes a groove look like one.
    const h = 0.5 / k + 0.03;
    const slope = Math.max(
      -1.6,
      Math.min(
        1.6,
        (radius(Math.min(x + h, kind === 'barrel' ? POINT_MM + L : x + h)) -
          radius(Math.max(kind === 'barrel' ? POINT_MM : 0, x - h))) /
          (2 * h),
      ),
    );
    const own = kind === 'barrel' ? paintAt(bx, d) : null;
    const cut = kind === 'barrel' && !own ? cutAt(bx, d) : 0;
    const j0 = Math.max(0, Math.floor((half - R) * k - 1));
    const j1 = Math.min(H - 1, Math.ceil((half + R) * k + 1));
    for (let j = j0; j <= j1; j++) {
      const y = half - (j + 0.5) / k;
      const edge = (R - Math.abs(y)) * k + 0.5;
      if (edge <= 0) continue;
      const v = Math.max(-0.999, Math.min(0.999, y / R));
      const nz0 = Math.sqrt(1 - v * v);
      const len = Math.hypot(1, slope);
      let ny = v / len;
      let nz = nz0 / len;
      let dark = 1 - 0.85 * Math.min(1, cut / 0.3);
      if (kind === 'barrel') {
        const angle = Math.asin(v) + Math.PI;
        const cross = own ? 0 : crossCutAt(bx, angle, d);
        if (cross) {
          dark *= 0.4;
          ny *= 0.7;
          nz = Math.sqrt(Math.max(0, 1 - ny * ny));
        }
      }
      // Seen in the metal: the room, mirrored.
      const ry = 2 * nz * ny;
      const rz = 2 * nz * nz - 1;
      const grain = 1 + 0.05 * noise(Math.floor(x * 9), 3) + 0.025 * noise(i, j);
      let light = studio(ry, rz) * grain * (0.3 + 0.7 * dark);
      const rim = (1 - nz) ** 5;
      if (kind === 'shaft') {
        // Black nylon: mostly its own colour, with a soft shine.
        light = 0.055 * studio(ry, rz) ** 1.4 + 0.12 * rim;
        const body = 0.35 + 0.55 * Math.max(0, ny) + 0.2 * nz;
        const [sr, sg, sb] = d.shaft ?? [0.026, 0.026, 0.028];
        put(i, j, sr * body + light, sg * body + light, sb * body + light, edge);
      } else if (kind === 'point') {
        if (d.soft) put(i, j, 0.05 + 0.1 * light, 0.05 + 0.1 * light, 0.055 + 0.1 * light, edge);
        else put(i, j, 0.5 * light, 0.5 * light, 0.52 * light, edge);
      } else {
        const f = (c: number) => (c + (1 - c) * rim * 0.5) * light;
        const [mr, mg, mb] = own ?? metal;
        put(i, j, f(mr), f(mg), f(mb), edge);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  try {
    return { url: canvas.toDataURL('image/png'), x: left, y: -half, width: W / k, height: H / k };
  } catch {
    return null;
  }
}
