/**
 * Two barrels over each other at the same scale: the player's ideal one (red) and a real dart (green).
 * Everything is computed from the engine's geometry, so what you see is what was matched. No dimension
 * lines (owner, 22 Dec): the picture says how alike they are, the sizes are in the row below it.
 */
import { radiusAt, type IdealBarrel, type Profile } from '@dartfit/engine';
import { s } from '../h';
import type { DartLook } from './barrel-look';
import { dartPicture } from './dart-photo';
import { t } from '../i18n';

export interface Outline {
  lengthMm: number;
  diameterMm: number;
  profile: Profile;
}

const W = 480;
const POINT_MM = 10;
const SHAFT_MM = 9;
/** Where the barrel starts in the picture of a dart (`dartPicture`), mm from its tip. */
const POINT_IN = 32;

/** Closed outline path of a barrel at scale `k` px/mm, front at x0, centreline at cy. */
export function barrelPath(o: Outline, x0: number, cy: number, k: number, steps = 90): string {
  const R = (o.diameterMm / 2) * k;
  const L = o.lengthMm * k;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = R * radiusAt(o.profile, t);
    const x = (x0 + t * L).toFixed(1);
    top.push(`${x},${(cy - r).toFixed(1)}`);
    bottom.push(`${x},${(cy + r).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bottom.reverse().join('L')}Z`;
}

const line = (x1: number, y1: number, x2: number, y2: number, cls: string): SVGElement =>
  s('line', { x1, y1, x2, y2, class: cls });

export function dartDrawing(
  b: IdealBarrel,
  match: Outline,
  look?: DartLook,
  painted?: Promise<DartLook>,
): SVGElement {
  const maxL = Math.max(b.lengthMm, match.lengthMm);
  const k = Math.min(9, (W - 32) / (POINT_MM + maxL + SHAFT_MM));
  const x0 = 16 + POINT_MM * k;
  const cy = 24 + (Math.max(b.diameterMm, match.diameterMm) / 2) * k;
  const xEnd = x0 + b.lengthMm * k;
  const rMax = (b.diameterMm / 2) * k;

  // Point (front) and shaft stub (back), both cut off with a break line.
  const pointR = 1.2 * k;
  const point = s('path', {
    class: 'part',
    d: `M${x0},${cy - pointR}L${16 + 2 * k},${cy - 0.5}L${16},${cy}L${16 + 2 * k},${cy + 0.5}L${x0},${cy + pointR}Z`,
  });
  const shaftR = 2.6 * k;
  const shaftX2 = x0 + maxL * k + SHAFT_MM * k;
  const shaft = s('path', {
    class: 'part',
    d: `M${xEnd},${cy - shaftR}L${shaftX2},${cy - shaftR}L${shaftX2 - 4},${cy}L${shaftX2},${cy + shaftR}L${xEnd},${cy + shaftR}Z`,
  });

  // Where the fingers go: machined rings across the barrel.
  const [gz0, gz1] = b.gripZone;
  const rings: SVGElement[] = [];
  const pitch = 1.6;
  for (let x = gz0 + pitch / 2; x < gz1; x += pitch) {
    const r = rMax * radiusAt(b.profile, x / b.lengthMm);
    rings.push(line(x0 + x * k, cy - r + 1, x0 + x * k, cy + r - 1, 'grip'));
  }

  // The real dart as it looks, with the ideal barrel's outline over it.
  const photo = look ? dartPicture(look, 12, 'barrel') : null;
  const picture =
    photo &&
    s('image', {
      href: painted ? null : photo.url,
      x: x0 + (photo.x - POINT_IN) * k,
      y: cy + photo.y * k,
      width: photo.width * k,
      height: photo.height * k,
    });
  // With the colours from its photo as soon as those are in.
  void painted?.then((d) => picture?.setAttribute('href', dartPicture(d, 12, 'barrel')?.url ?? photo!.url));
  return s(
    'svg',
    {
      class: `drawing${photo ? ' real' : ''}`,
      viewBox: `0 0 ${W} ${2 * cy}`,
      role: 'img',
      'aria-label': t('r.drawing'),
    },
    s('title', null, t('r.drawing')),
    line(14, cy, W - 14, cy, 'centre'),
    ...(picture ? [picture] : [point, shaft]),
    s('path', { class: 'ideal', d: barrelPath(b, x0, cy, k) }),
    s('g', null, ...rings),
    s('path', { class: 'match', d: barrelPath(match, x0, cy, k) }),
  );
}
