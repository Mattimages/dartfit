/**
 * The grip, in the fitting film (owner, 24 Dec: "visualize the grip before throwing the fit percentage"): the
 * visitor's own hand closes around their best dart, every finger they use presses where it lies on the barrel,
 * it draws back and throws. After that the darts land on the board and say how well it fits.
 */
import type { Fit, Variant } from '@dartfit/engine';
import { painted } from '../draw/real-barrel';
import type { Holds } from '../hand/hold';
import { canDrawHand, holdsBeside } from '../hand/load';
import type { HandSize, V3 } from '../hand/pose';
import { h } from '../h';

export interface GripShot {
  /** Builds the picture (a moment's work: do it while nothing moves). False when it can't be drawn. */
  build(stage: HTMLElement): boolean;
  /** Closes, holds, throws. Resolves when the dart has left the picture. */
  play(alive: () => boolean): Promise<void>;
  /** Fades out what is left, and lets go of the graphics memory. */
  end(): void;
}

/** When what happens, ms from the start. */
const T = {
  close: 300,
  closed: 1200,
  back: 1850,
  forward: 2150,
  let: 2255,
  through: 2370,
  done: 2380,
} as const;
/** How far the dart is by then, mm: out of the picture. */
const FLY_MM = 330;
const FLY_MS = 230;
/** Slower than this per picture, ms, and the movement starts to show it. */
const SLOW_MS = 42;
const ease = (k: number) => k * k * (3 - 2 * k);
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** Null when this browser can't show it, or can't work it out in time: the film goes on without. */
export async function gripShot(
  f: Pick<Fit, 'barrel'>,
  v: Variant,
  size: HandSize,
  fingers: 2 | 3 | 4,
  tone: string,
  leftHanded: boolean,
): Promise<GripShot | null> {
  if (!canDrawHand() || typeof Worker === 'undefined') return null;
  const { gripZone, lengthMm } = f.barrel;
  let holds: Holds;
  let dart: Awaited<ReturnType<typeof painted>>;
  let handScene: typeof import('../hand/scene').handScene;
  try {
    [dart, { handScene }] = await Promise.all([painted(v), import('../hand/scene')]);
    holds = await holdsBeside({ size, fingers, barrel: { gripZone, lengthMm }, dart });
  } catch (e) {
    console.warn('grip shot:', e);
    return null;
  }
  const canvas = h('canvas', { class: 'hs-grip-art' }) as HTMLCanvasElement;
  const box = h('div', { class: 'hs-grip', 'aria-hidden': 'true' }, canvas);
  let scene: ReturnType<typeof handScene> = null;

  return {
    build(stage) {
      const { width, height } = stage.getBoundingClientRect();
      // Sharp enough for a film, and light enough to keep moving on a phone.
      const k = Math.min(devicePixelRatio || 1, 2, 900 / Math.max(1, width));
      canvas.width = Math.round(width * k);
      canvas.height = Math.round(height * k);
      scene = handScene(canvas, { hold: holds.folded, dart, tone, leftHanded, joints: holds.joints });
      if (!scene) return false;
      scene.opened(holds.open);
      scene.draw(0.5, 0, 1);
      stage.append(box);
      return true;
    },
    async play(alive) {
      const { pose } = holds.folded;
      const side = leftHanded ? -1 : 1;
      let pressed = false;
      const press = () => {
        pressed = true;
        // One ring per finger that holds it, right where it pushes on the barrel (the picture hangs 6% low).
        Object.values(pose.touch).forEach((x, i) => {
          const p = pose.grip.map((g, n) => g + pose.axis[n]! * x) as V3;
          const [left, top] = scene!.at(p);
          const ring = h('i', { class: 'hs-press' });
          ring.style.cssText = `left:${(100 * left).toFixed(1)}%;top:${(100 * top + 6).toFixed(1)}%;animation-delay:${i * 90}ms`;
          box.append(ring);
        });
      };
      const t0 = performance.now();
      let pictures = 0;
      for (;;) {
        const t = performance.now() - t0;
        // A phone that can't keep up gets a coarser picture rather than a jerky one.
        if (++pictures === 8 && t > 8 * SLOW_MS) {
          canvas.width = Math.round(canvas.width * 0.6);
          canvas.height = Math.round(canvas.height * 0.6);
        }
        if (!alive() || !scene) return;
        const shut = ease(part(t, T.close, T.closed));
        const freed = part(t, T.let, T.let + FLY_MS);
        // Open, closed, and open again when it lets go.
        const open = Math.max(1 - shut, 0.8 * ease(part(t, T.let - 40, T.let + 110)));
        const drift = part(t, 0, T.back);
        scene.draw(0.5 * (1 - ease(part(t, 0, T.closed))) - 0.1 * drift, 0.02 * drift, open, FLY_MM * freed);
        if (!pressed && t > T.closed - 80) press();
        const back = ease(part(t, T.back, T.forward));
        const swing = ease(part(t, T.forward, T.through));
        const turn = side * (10 * back - 19 * swing);
        canvas.style.transform = `translateX(${(side * (7 * back - 11 * swing)).toFixed(2)}%) rotate(${turn.toFixed(2)}deg)`;
        if (t >= T.back) box.classList.add('throwing');
        if (t >= T.done) return;
        await new Promise((r) => requestAnimationFrame(r));
      }
    },
    end() {
      box.classList.add('out');
      setTimeout(() => {
        scene?.dispose();
        scene = null;
        box.remove();
      }, 320);
    },
  };
}
