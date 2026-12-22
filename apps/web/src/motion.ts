/**
 * Small interface motions (owner, 12 Dec: "high-craft transitions"): soft-blur text swaps, digits
 * that pop in one after another, a shake that settles, and a check that draws itself. The motion
 * itself lives in styles.css under prefers-reduced-motion: no-preference; with reduced motion the
 * text just changes.
 */
import { h, s } from './h';

const reduced = () => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** What to show after a swap that is still running: another soft swap, or a plain new text (a tick). */
const pending = new WeakMap<HTMLElement, { text: string; soft: boolean }>();
const OUT_MS = 130;
const IN_MS = 220;

/**
 * Change an element's text through a soft blur: the old words blur away, the new ones come into
 * focus. Calls during a swap queue up; only the latest text is shown next.
 */
export function softSwap(el: HTMLElement, text: string): void {
  if (el.dataset.swapping) {
    pending.set(el, { text, soft: true });
    return;
  }
  if (el.textContent === text) return;
  if (reduced() || !el.isConnected || !el.textContent) {
    el.textContent = text;
    return;
  }
  el.dataset.swapping = '1';
  el.classList.remove('swap-in');
  el.classList.add('swap-out');
  setTimeout(() => {
    // A counter that ticked on meanwhile comes in with its latest value.
    const tick = pending.get(el);
    if (tick && !tick.soft) pending.delete(el);
    el.textContent = tick && !tick.soft ? tick.text : text;
    el.classList.replace('swap-out', 'swap-in');
    setTimeout(() => {
      el.classList.remove('swap-in');
      delete el.dataset.swapping;
      const next = pending.get(el);
      pending.delete(el);
      if (!next) return;
      if (next.soft) softSwap(el, next.text);
      else el.textContent = next.text;
    }, IN_MS);
  }, OUT_MS);
}

/** Set text without a swap (a counter ticking), but never in the middle of one. */
export function setText(el: HTMLElement, text: string): void {
  if (el.dataset.swapping) pending.set(el, { text, soft: false });
  else el.textContent = text;
}

/**
 * A number whose characters pop in one after another (a price, a weight). `start` offsets the
 * stagger so several numbers can follow each other. Screen readers get the plain text.
 */
export function popNumber(text: string, start = 0): HTMLElement {
  const chars = [...text].map((c, i) => {
    if (c.trim() === '') return c; // spaces stay plain text, so they keep their width
    const el = h('span', { class: 'pn-c' }, c);
    el.style.setProperty('--i', String(start + i));
    return el;
  });
  return h(
    'span',
    { class: 'pop-num' },
    h('span', { class: 'visually-hidden' }, text),
    h('span', { 'aria-hidden': 'true' }, ...chars),
  );
}

/** Shake an element (a field that needs fixing): big at first, each shake smaller. */
export function shake(el: HTMLElement): void {
  if (reduced()) return;
  el.classList.remove('shake');
  void el.offsetWidth; // restart the animation
  el.classList.add('shake');
  el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
}

/** A check in a circle that draws itself, for "done" messages. */
export function successMark(): SVGElement {
  return s(
    'svg',
    { class: 'ok-mark', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    s('circle', { class: 'ok-ring', cx: 12, cy: 12, r: 10.5, pathLength: 1 }),
    s('path', { class: 'ok-tick', d: 'M7.4 12.4l3.1 3.1 6.2-6.6', pathLength: 1 }),
  );
}

/**
 * Close a pop-up with a short exit (scale down a little and fade, about 20% quicker than it came
 * in), then run `after`. With reduced motion it closes at once.
 */
export function closeDialog(d: HTMLDialogElement, after?: () => void): void {
  const done = () => {
    d.classList.remove('closing');
    d.close();
    after?.();
  };
  if (reduced() || !d.open) return done();
  d.classList.add('closing');
  setTimeout(done, 180);
}

/** Replay a one-off entrance class on an element (a panel whose content was just swapped). */
export function replay(el: HTMLElement, cls: string): void {
  if (reduced()) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
