import { config, matchPctOf, type Variant } from '@dartfit/engine';
import { dartArt } from './draw/art';
import { toneFor } from './draw/barrel-look';
import { painted, realBarrel, realLook } from './draw/real-barrel';
import { num } from './i18n';

/**
 * A 0–100 match score for display, from the engine's cost (0 = perfect). exp(-cost/12) keeps the
 * engine's quality bands readable: excellent (cost ≤ 2) ≈ 85–100, good (≤ 5) ≈ 66–85, fair (≤ 10) ≈ 43–66.
 */
export const matchPct = (cost: number) => matchPctOf(cost, config.match.displayScale);

/** The dart illustration for a catalogue variant, from its real profile. */
/** `dim` adds the red measuring line under the barrel with its length. */
export function variantArt(v: Variant, className = '', dim = false) {
  const g = realBarrel(v);
  return dartArt(
    {
      lengthMm: v.lengthMm,
      diameterMm: v.diameterMm,
      profile: g.profile,
      grip: v.gripIntensity,
      soft: v.tip === 'soft',
      tone: toneFor(v.modelId),
      look: realLook(v),
      painted: () => painted(v),
      dim: dim ? `${num(v.lengthMm)} mm` : undefined,
    },
    className,
  );
}
