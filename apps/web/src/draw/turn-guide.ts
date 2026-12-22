/**
 * The guide over the viewfinder of the scan without a card: a hand that shows which way to turn yours, inside
 * a ring whose three parts fill up as each side is seen (owner, 22 Dec: "an icon on which way to turn the
 * hand … just like them passport apps").
 *
 * It follows the hand in the picture: the same way up, and the thumb on the same side.
 */
import { h, s } from '../h';
import { t } from '../i18n';
import type { Look } from '../scan/turn';

const LOOKS: Look[] = ['left', 'straight', 'right'];

/** A part of the ring, in degrees from the top, clockwise. */
function arc(from: number, to: number): string {
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(60 + 54 * Math.sin(a)).toFixed(1)},${(60 - 54 * Math.cos(a)).toFixed(1)}`;
  };
  return `M${at(from)}A54,54 0 0 1 ${at(to)}`;
}

/** The back of a hand with its thumb on the left, drawn with a few thick strokes and five nails. */
function hand(): SVGElement {
  const fingers = ['M47,62L43,37', 'M56,60L55,29', 'M65,61L67,32', 'M73,65L78,43'];
  const nails = ['M42.6,37.5v-2', 'M55,29.5v-2', 'M67.2,32.5v-2', 'M78.4,43.5v-1.6', 'M32,60l-1.4,-1.4'];
  return s(
    'svg',
    { viewBox: '0 0 120 120', class: 'tg-hand' },
    s('path', { d: 'M49,96L49,80Q42,72 44,62L74,64Q78,74 71,83L71,96Z', class: 'tg-skin tg-palm' }),
    s('path', { d: fingers.join(''), class: 'tg-skin tg-fingers' }),
    s('path', { d: 'M47,80Q38,72 32,61', class: 'tg-skin tg-fingers' }),
    s('path', { d: nails.join(''), class: 'tg-nail' }),
  );
}

export interface TurnGuide {
  el: HTMLElement;
  show(look: { ask: Look | null; fingers: number; thumbLeft: boolean; has: (look: Look) => boolean }): void;
  hide(): void;
}

export function turnGuide(): TurnGuide {
  const parts = {
    left: s('path', { d: arc(-128, -46), class: 'tg-part' }),
    straight: s('path', { d: arc(-38, 38), class: 'tg-part' }),
    right: s('path', { d: arc(46, 128), class: 'tg-part' }),
  };
  const arrow = s(
    'svg',
    { viewBox: '0 0 120 120', class: 'tg-arrow' },
    s('path', { d: 'M46,104Q64,111 84,100' }),
    s('path', { d: 'M75,98.5L85,99.5L81,109' }),
  );
  const flip = h('div', { class: 'tg-flip' }, hand());
  const turned = h('div', { class: 'tg-way' }, flip, arrow);
  const ring = h(
    'div',
    { class: 'tg-ring' },
    s('svg', { viewBox: '0 0 120 120' }, parts.left, parts.straight, parts.right),
    turned,
  );
  const el = h('div', { class: 'turn-guide', role: 'img', hidden: true }, ring);
  let seen = 0;
  return {
    el,
    show({ ask, fingers, thumbLeft, has }) {
      el.hidden = false;
      if (ask) {
        el.dataset.ask = ask;
        el.setAttribute('aria-label', t(`scan.turn.${ask}`));
      }
      for (const look of LOOKS) parts[look].classList.toggle('in', has(look));
      const n = LOOKS.filter(has).length;
      // A small tick in the hand when a side is in, on phones that can.
      if (n > seen) navigator.vibrate?.(25);
      seen = n;
      // The ring turns along with the fingers in steps, so it doesn't tremble with the hand.
      const way = Math.round(fingers / 45) * 45;
      ring.style.setProperty('--way', `${way}deg`);
      flip.style.setProperty('--thumb', thumbLeft ? '1' : '-1');
    },
    hide() {
      el.hidden = true;
      seen = 0;
    },
  };
}
