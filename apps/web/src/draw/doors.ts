/**
 * Show the apple or the word apple, never both (owner, 16 Dec): a door is its picture; the label
 * is for screen readers only. The gift box matches the gift ads and is drawn locally.
 */
import { h, s } from '../h';

/** A wrapped present: red box, gold ribbon, a bow on the lid. */
export function giftPicture(): SVGElement {
  return s(
    'svg',
    { class: 'door-art', viewBox: '0 0 140 100', 'aria-hidden': 'true' },
    s('rect', { x: 36, y: 46, width: 68, height: 48, rx: 4, fill: '#e3122c' }),
    s('rect', { x: 84, y: 46, width: 20, height: 48, rx: 4, fill: '#b70d22' }),
    s('rect', { x: 63, y: 46, width: 14, height: 48, fill: '#ffd166' }),
    s('rect', { x: 31, y: 34, width: 78, height: 15, rx: 4, fill: '#ff2e45' }),
    s('rect', { x: 88, y: 34, width: 21, height: 15, rx: 4, fill: '#d0142b' }),
    s('rect', { x: 63, y: 34, width: 14, height: 15, fill: '#ffd166' }),
    s('path', { d: 'M70,34C58,14 42,16 44,26C46,35 62,36 70,34Z', fill: '#ffd166' }),
    s('path', { d: 'M70,34C82,14 98,16 96,26C94,35 78,36 70,34Z', fill: '#ffd166' }),
    s('path', { d: 'M70,34C63,22 54,23 55,28C56,33 64,35 70,34Z', fill: '#e8b23f' }),
    s('path', { d: 'M70,34C77,22 86,23 85,28C84,33 76,35 70,34Z', fill: '#e8b23f' }),
    s('circle', { cx: 70, cy: 34.5, r: 5, fill: '#f5c04f' }),
  );
}

/**
 * The gift entry on the home page (owner, 16 Dec): the gift box with one question and one sentence
 * about the outcome, so a buyer goes straight to the gift questions instead of the scan story. The
 * words add what the picture can't say (darts for someone else, a few questions, their best dart).
 */
export function giftEntry(title: string, sub: string, href = '#/gift'): HTMLElement {
  return h(
    'a',
    { class: 'gift-entry', href },
    h('span', { class: 'gift-entry-pic' }, giftPicture()),
    h('span', { class: 'gift-entry-text' }, h('b', null, title), h('span', null, sub)),
  );
}

type Door = { label: string; picture: SVGElement; href?: string; onclick?: () => void };

/** One or two picture buttons; one goes full width with the picture on the left. */
export function doors(list: Door[]): HTMLElement {
  return h(
    'div',
    { class: `doors${list.length === 1 ? ' single' : ''}` },
    ...list.map((d) =>
      d.href
        ? h(
            'a',
            { class: 'door', href: d.href },
            h('span', { class: 'door-pic' }, d.picture),
            h('span', { class: 'visually-hidden' }, d.label),
          )
        : h(
            'button',
            { class: 'door', type: 'button', onclick: d.onclick },
            h('span', { class: 'door-pic' }, d.picture),
            h('span', { class: 'visually-hidden' }, d.label),
          ),
    ),
  );
}
