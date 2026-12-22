/**
 * The guide over the viewfinder of the scan without a card: a hand that shows how to turn yours, inside a ring
 * that fills up (owner, 22 Dec: "an icon on which way to turn the hand … just like them passport apps").
 * First it turns from the palm to the back in one go; whoever starts with the back sees a small turn to a side.
 *
 * It follows the hand in the picture: the same way up, and the thumb on the same side.
 */
import { h, s } from '../h';
import { t } from '../i18n';
import type { TurnShown } from '../scan/scanner';

/** Once round, in SVG units: the circle the ring is drawn on. */
const ROUND = 2 * Math.PI * 54;

/**
 * A hand with its thumb on the left, drawn with a few thick strokes: the back has five nails, the palm the
 * lines a palm has.
 */
function hand(palm: boolean): SVGElement {
  const fingers = ['M47,62L43,37', 'M56,60L55,29', 'M65,61L67,32', 'M73,65L78,43'];
  const nails = ['M42.6,37.5v-2', 'M55,29.5v-2', 'M67.2,32.5v-2', 'M78.4,43.5v-1.6', 'M32,60l-1.4,-1.4'];
  return s(
    'svg',
    { viewBox: '0 0 120 120', class: palm ? 'tg-hand tg-inside' : 'tg-hand' },
    s('path', { d: 'M49,96L49,80Q42,72 44,62L74,64Q78,74 71,83L71,96Z', class: 'tg-skin tg-palm' }),
    s('path', { d: fingers.join(''), class: 'tg-skin tg-fingers' }),
    s('path', { d: 'M47,80Q38,72 32,61', class: 'tg-skin tg-fingers' }),
    palm
      ? s('path', { d: 'M51,83Q53,73 62,69M52,75Q62,78 71,73M68,83Q61,85 57,91', class: 'tg-line' })
      : s('path', { d: nails.join(''), class: 'tg-nail' }),
  );
}

export interface TurnGuide {
  el: HTMLElement;
  show(now: TurnShown): void;
  hide(): void;
}

export function turnGuide(): TurnGuide {
  const done = s('circle', { cx: 60, cy: 60, r: 54, class: 'tg-done', 'stroke-dasharray': ROUND.toFixed(1) });
  const arrow = s(
    'svg',
    { viewBox: '0 0 120 120', class: 'tg-arrow' },
    s('path', { d: 'M46,104Q64,111 84,100' }),
    s('path', { d: 'M75,98.5L85,99.5L81,109' }),
  );
  const flip = h('div', { class: 'tg-flip' }, hand(false), hand(true));
  const turned = h('div', { class: 'tg-way' }, flip, arrow);
  const ring = h(
    'div',
    { class: 'tg-ring' },
    s(
      'svg',
      { viewBox: '0 0 120 120', class: 'tg-round' },
      s('circle', { cx: 60, cy: 60, r: 54, class: 'tg-track' }),
      done,
    ),
    turned,
  );
  const el = h('div', { class: 'turn-guide', role: 'img', hidden: true }, ring);
  let filled = 0;
  return {
    el,
    show({ ask, fingers, thumbLeft, progress }) {
      el.hidden = false;
      if (ask) {
        el.dataset.ask = ask;
        el.setAttribute('aria-label', t(`scan.turn.${ask}`));
      }
      done.style.strokeDashoffset = `${(ROUND * (1 - Math.min(1, progress))).toFixed(1)}`;
      // A small tick in the hand when the ring is round, on phones that can.
      if (progress >= 1 && filled < 1) navigator.vibrate?.(25);
      filled = progress;
      // The hand turns along with the fingers in steps, so it doesn't tremble with the real one.
      const way = Math.round(fingers / 45) * 45;
      turned.style.setProperty('--way', `${way}deg`);
      // Its thumb is on the side where the player's is; on the palm it comes out on the other side.
      turned.style.setProperty('--thumb', thumbLeft === (ask !== 'round') ? '1' : '-1');
    },
    hide() {
      el.hidden = true;
      filled = 0;
    },
  };
}
