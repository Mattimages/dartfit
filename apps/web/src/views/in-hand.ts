/**
 * "Bekijk hem in jouw hand" (owner, 23 Dec: "a button that shows the real hand scan holding the fitted
 * dart"): a hand with the proportions of the visitor's own scan, their size and skin tone, closed around the
 * dart the way they said they hold it. Drawn on the phone (../hand/scene.ts, loaded when asked for).
 */
import { type Answers, type Fit, type Measurements, type Variant } from '@dartfit/engine';
import { h } from '../h';
import { t } from '../i18n';
import { trackStep } from '../analytics';
import { closeDialog } from '../motion';
import { reducedMotion } from '../h';
import { SKIN_TONES } from '../draw/skin-tones';
import { radiusOf, type DartLook } from '../draw/barrel-look';
import { painted } from '../draw/real-barrel';
import { session } from '../store';
import { dartName } from './words';
import { holdAt, realHand } from '../hand/size';
import type { HandSize } from '../hand/pose';
import type { HandModel } from '../hand/mesh';
import type { Hold, Scene } from '../hand/scene';

const canDraw = () => typeof WebGL2RenderingContext !== 'undefined';

/** How far from its axis a fingertip feels the barrel, `x` mm from the front: the ridges, not the grooves. */
const thickAt = (x: number, d: DartLook) =>
  Math.max(...[-3, -2, -1, 0, 1, 2, 3].map((k) => radiusOf(x + k, d)));

let file: Promise<HandModel> | null = null;
const model = () =>
  (file ??= (async () => {
    const [{ readHand }, res] = await Promise.all([import('../hand/mesh'), fetch('/hand/hand.bin')]);
    if (!res.ok) throw new Error(`hand model: ${res.status}`);
    return readHand(await res.arrayBuffer());
  })().catch((e: unknown) => {
    // A next tap tries again.
    file = null;
    throw e;
  }));

/** The button, or null when there is no scanned hand to show. */
export function inHandButton(
  f: Fit,
  v: Variant,
  measurements: Measurements | null | undefined,
  answers: Answers | undefined,
  shop?: HTMLElement,
): HTMLElement | null {
  if (!canDraw() || !measurements || measurements.estimatedFrom || session().gift) return null;
  const btn = h('button', { class: 'btn ghost block in-hand-btn', type: 'button' }, t('hand.see'));
  btn.addEventListener('click', () => {
    trackStep('/result/in-hand');
    open(f, v, realHand(measurements, answers), answers?.fingers ?? 3, shop);
  });
  return btn;
}

function open(f: Fit, v: Variant, m: HandSize, fingers: 2 | 3 | 4, shop?: HTMLElement) {
  const s0 = session();
  const tone = s0.skin ?? SKIN_TONES[1][0];
  const canvas = h('canvas', {
    class: 'in-hand-art',
    role: 'img',
    'aria-label': t('hand.alt', { name: dartName(v) }),
  }) as HTMLCanvasElement;
  const stage = h('div', { class: 'in-hand-stage wait' }, canvas);
  const close = h('button', { class: 'in-hand-close', type: 'button', 'aria-label': t('region.close') }, '×');
  const buy = shop?.cloneNode(true) as HTMLElement | undefined;
  const dialog = h(
    'dialog',
    { class: 'pop-dialog in-hand', 'aria-labelledby': 'in-hand-title', tabindex: -1, autofocus: true },
    stage,
    close,
    h(
      'div',
      { class: 'in-hand-text' },
      h('h2', { id: 'in-hand-title' }, t('hand.title')),
      h('p', null, t('hand.sub')),
      buy ?? null,
    ),
  ) as HTMLDialogElement;

  // The way people throw, with the dart folded into the hand; opened up you see more of it.
  const ways = (['fold', 'open'] as const).map((k, i) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(!i) }, t(`hand.${k}`));
    b.addEventListener('click', () => openTo(i));
    return b;
  });
  const choice = h('div', { class: 'view-toggle', role: 'group', 'aria-label': t('hand.way') }, ...ways);
  // A tap on the switch isn't the start of a turn.
  choice.addEventListener('pointerdown', (e) => e.stopPropagation());

  let scene: Scene | null = null;
  /** Works out the open hand; only when there is time for it, or somebody asks. */
  let prepare: (() => void) | null = null;
  let open = 0;
  let moving = 0;
  let turn = 0;
  let tip = 0;
  let queued = 0;
  const show = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => scene?.draw(turn, tip, open));
  };
  /** The hand opens or closes, 0.55 s, and the view comes back to where you see it best. */
  const openTo = (goal: number) => {
    ways.forEach((b, i) => b.setAttribute('aria-pressed', String(i === goal)));
    if (!scene) return;
    prepare?.();
    cancelAnimationFrame(moving);
    const start = { open, turn, tip };
    const t0 = performance.now();
    const step = (now: number) => {
      if (!scene || !dialog.isConnected) return;
      const k = reducedMotion() ? 1 : Math.min(1, Math.max(0, (now - t0) / 550));
      const e = k * k * (3 - 2 * k);
      open = start.open + (goal - start.open) * e;
      if (!from) {
        turn = start.turn * (1 - e);
        tip = start.tip * (1 - e);
      }
      scene.draw(turn, tip, open);
      if (k < 1) moving = requestAnimationFrame(step);
    };
    moving = requestAnimationFrame(step);
  };
  /** As sharp as the screen, but no more than a phone can draw while it is being turned. */
  const fit = () => {
    const box = stage.getBoundingClientRect();
    const k = Math.min(devicePixelRatio || 1, 2.5, 1300 / Math.max(1, box.width));
    const [w, hh] = [Math.round(box.width * k), Math.round(box.height * k)];
    if (canvas.width === w && canvas.height === hh) return;
    canvas.width = w;
    canvas.height = hh;
    show();
  };
  const shut = () => {
    removeEventListener('resize', fit);
    closeDialog(dialog, () => {
      cancelAnimationFrame(queued);
      cancelAnimationFrame(moving);
      scene?.dispose();
      scene = null;
      dialog.remove();
    });
  };
  close.addEventListener('click', shut);
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    shut();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) shut();
  });
  // Turn it around: sideways all the way to the back of the hand, up and down a little.
  let from: { x: number; y: number; turn: number; tip: number } | null = null;
  const turnTo = (a: number, b: number) => {
    // From the back of the hand to the other side of it, whichever way it is held.
    turn = Math.max(-1.7 + 0.8 * open, Math.min(1.6 + 0.8 * open, a));
    tip = Math.max(-0.6, Math.min(0.9, b));
    show();
  };
  stage.addEventListener('pointerdown', (e) => {
    from = { x: e.clientX, y: e.clientY, turn, tip };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!from) return;
    const side = left ? -1 : 1;
    turnTo(from.turn - (side * (e.clientX - from.x)) / 170, from.tip + (e.clientY - from.y) / 220);
  });
  for (const end of ['pointerup', 'pointercancel']) stage.addEventListener(end, () => (from = null));
  dialog.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    turnTo(turn + step[0]!, tip + step[1]!);
  });

  // The back of a right hand with its fingers up has the thumb on the left.
  const lm = s0.landmarksMm;
  const left = lm?.length === 21 ? lm[5]!.x > lm[17]!.x : false;
  document.body.append(dialog);
  dialog.showModal();
  addEventListener('resize', fit);

  void (async () => {
    try {
      const [hand, { grasp, skinOf }, { holdDart }, { handScene }, dart] = await Promise.all([
        model(),
        import('../hand/mesh'),
        import('../hand/pose'),
        import('../hand/scene'),
        painted(v),
      ]);
      if (!dialog.isConnected) return;
      // Many barrels are thinner towards an end: the fingers close as far as the metal is there.
      const holdOf = (fold: number): Hold => {
        const first = Object.values(
          holdDart(hand.joints, m, { diameterMm: v.diameterMm, fingers, fold }).touch,
        );
        const at = holdAt(f, v, first);
        const thick = first.reduce((sum, x) => sum + 2 * thickAt(at - x, dart), 0) / first.length;
        const pose = grasp(hand, m, { diameterMm: thick, fingers, fold });
        return { pose, skin: skinOf(hand, pose), holdAtMm: holdAt(f, v, Object.values(pose.touch)) };
      };
      fit();
      scene = handScene(canvas, { hold: holdOf(1), dart, tone, leftHanded: left, joints: hand.joints });
      if (!scene) throw new Error('no picture');
      prepare = () => {
        prepare = null;
        scene?.opened(holdOf(0));
      };
      stage.classList.remove('wait');
      stage.append(choice);
      if (reducedMotion()) return show();
      // It turns towards you once, so it is clear that it can.
      const t0 = performance.now();
      const enter = (now: number) => {
        if (!scene || !dialog.isConnected) return;
        if (from || !prepare) return;
        const k = Math.min(1, (now - t0) / 1100);
        turn = 0.75 * (1 - k) ** 3;
        scene.draw(turn, tip, open);
        if (k < 1) requestAnimationFrame(enter);
        else setTimeout(() => scene && prepare?.(), 150);
      };
      requestAnimationFrame(enter);
    } catch (e) {
      console.warn('in hand:', e);
      stage.classList.remove('wait');
      stage.replaceChildren(h('p', null, t('hand.fail')));
    }
  })();
}
