/**
 * "Bekijk hem in jouw hand" (owner, 23 Dec: "a button that shows the real hand scan holding the fitted
 * dart"): a hand with the proportions of the visitor's own scan, their size and skin tone, closed around the
 * dart the way they said they hold it. Drawn on the phone (../hand/scene.ts, loaded when asked for).
 */
import { variantBarrel, type Answers, type Fit, type Measurements, type Variant } from '@dartfit/engine';
import { h } from '../h';
import { t } from '../i18n';
import { trackStep } from '../analytics';
import { closeDialog } from '../motion';
import { reducedMotion } from '../h';
import { SKIN_TONES } from '../draw/skin-tones';
import { lookOf } from '../draw/barrel-look';
import { nearestTone } from '../scan/tone';
import { session, update } from '../store';
import { dartName } from './words';
import { holdAt, realHand } from '../hand/size';
import type { HandModel } from '../hand/mesh';

const canDraw = () => typeof WebGL2RenderingContext !== 'undefined';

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

function open(f: Fit, v: Variant, m: Measurements, fingers: 2 | 3 | 4, shop?: HTMLElement) {
  const s0 = session();
  const scanned = s0.skin ? nearestTone(s0.skin) : 1;
  const tones = SKIN_TONES.map(([base], i) => (i === scanned && s0.skin ? s0.skin : base) as string);
  let tone = tones[scanned]!;
  const canvas = h('canvas', {
    class: 'in-hand-art',
    role: 'img',
    'aria-label': t('hand.alt', { name: dartName(v) }),
  }) as HTMLCanvasElement;
  const stage = h('div', { class: 'in-hand-stage wait' }, canvas);
  const swatches = h(
    'div',
    { class: 'swatches', role: 'group', 'aria-label': t('hand.skin') },
    ...tones.map((c, i) => {
      const b = h('button', {
        type: 'button',
        'aria-pressed': String(i === scanned),
        'aria-label': `${t('hand.skin')} ${i + 1}`,
      });
      b.style.setProperty('--tone', c);
      b.addEventListener('click', () => {
        tone = c;
        update({ skin: c });
        swatches.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        scene?.paint(tone);
        show();
      });
      return b;
    }),
  );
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
      swatches,
      buy ?? null,
    ),
  ) as HTMLDialogElement;

  let scene: { draw(turn: number, tip: number): void; paint(tone: string): void; dispose(): void } | null =
    null;
  let turn = 0;
  let tip = 0;
  let queued = 0;
  const show = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => scene?.draw(turn, tip));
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
      scene?.dispose();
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
    turn = Math.max(-1.5, Math.min(1.7, a));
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
      const [hand, { skinOf }, { holdDart }, { handScene }] = await Promise.all([
        model(),
        import('../hand/mesh'),
        import('../hand/pose'),
        import('../hand/scene'),
      ]);
      if (!dialog.isConnected) return;
      const pose = holdDart(hand.joints, m, { diameterMm: v.diameterMm, fingers });
      const holding = Object.values(pose.touch);
      fit();
      scene = handScene(canvas, {
        skin: skinOf(hand, pose),
        pose,
        dart: lookOf(v, variantBarrel(v).profile),
        holdAtMm: holdAt(f, v, holding),
        tone,
        leftHanded: left,
        joints: hand.joints,
      });
      if (!scene) throw new Error('no picture');
      stage.classList.remove('wait');
      if (reducedMotion()) return show();
      // It turns towards you once, so it is clear that it can.
      const t0 = performance.now();
      const enter = (now: number) => {
        if (!scene || from || !dialog.isConnected) return;
        const k = Math.min(1, (now - t0) / 1100);
        turn = 0.75 * (1 - k) ** 3;
        scene.draw(turn, tip);
        if (k < 1) requestAnimationFrame(enter);
      };
      requestAnimationFrame(enter);
    } catch (e) {
      console.warn('in hand:', e);
      stage.classList.remove('wait');
      stage.replaceChildren(h('p', null, t('hand.fail')));
      swatches.remove();
    }
  })();
}
