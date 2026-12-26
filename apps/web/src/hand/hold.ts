/** One way of holding one dart, worked out from start to finish: the joints, the skin and the place. Pure. */
import type { Fit } from '@dartfit/engine';
import { radiusOf, type DartLook } from '../draw/barrel-look';
import { grasp, skinOf, type HandModel } from './mesh';
import { holdDart, type HandSize, type V3 } from './pose';
import type { Hold } from './scene';
import { holdAt } from './place';

/** Who holds what: everything the hand needs to know. Plain data, so it can go to a worker. */
export interface Holding {
  size: HandSize;
  fingers: 2 | 3 | 4;
  barrel: Pick<Fit['barrel'], 'gripZone' | 'lengthMm'>;
  dart: DartLook;
}
/** Folded into the hand, the way people throw, and opened up. */
export interface Holds {
  folded: Hold;
  open: Hold;
  joints: V3[];
}

/** How far from its axis a fingertip feels the barrel, `x` mm from the front: the ridges, not the grooves. */
const thickAt = (x: number, d: DartLook) =>
  Math.max(...[-3, -2, -1, 0, 1, 2, 3].map((k) => radiusOf(x + k, d)));

/** `fold`: 1 folded into the hand … 0 open. */
export function holdOf(hand: HandModel, { size, fingers, barrel, dart }: Holding, fold: number): Hold {
  const at = (touch: number[]) => holdAt({ barrel }, dart, touch);
  // Many barrels are thinner towards an end: the fingers close as far as the metal is there.
  const first = Object.values(
    holdDart(hand.joints, size, { diameterMm: dart.diameterMm, fingers, fold }).touch,
  );
  const mid = at(first);
  const thick = first.reduce((sum, x) => sum + 2 * thickAt(mid - x, dart), 0) / first.length;
  const pose = grasp(hand, size, { diameterMm: thick, fingers, fold });
  return { pose, skin: skinOf(hand, pose), holdAtMm: at(Object.values(pose.touch)) };
}
