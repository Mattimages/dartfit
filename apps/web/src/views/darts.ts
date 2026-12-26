import { h } from '../h';
import { num, t, type Key } from '../i18n';
import { shopFor, shopLabelShort, variants } from '../api';
import { priceBand } from '../money';
import { dartMedia, photoUrl, viewToggle } from '../media';
import { dartName } from './words';

export function dartsView(root: HTMLElement) {
  // Darts with a real photo first, then by name and weight.
  const hasPhoto = (v: ReturnType<typeof variants>[number]) => (photoUrl(v.modelId, 400) ? 0 : 1);
  const all = [...variants()].sort(
    (a, b) => hasPhoto(a) - hasPhoto(b) || dartName(a).localeCompare(dartName(b)) || a.weightG - b.weightG,
  );
  const q = h('input', {
    type: 'search',
    id: 'q',
    placeholder: t('darts.search'),
    autocomplete: 'off',
  }) as HTMLInputElement;
  const list = h('ul', { class: 'grid2' });
  const count = h('p', { class: 'small', 'aria-live': 'polite' });
  const ranges: Array<[string, number, number]> = [
    ['all', 0, 99],
    ['light', 0, 20.5],
    ['mid', 20.5, 23.5],
    ['heavy', 23.5, 99],
  ];
  let range = 'all';
  const chips = h(
    'div',
    { class: 'chips', role: 'group', 'aria-label': t('darts.filter') },
    ...ranges.map(([key]) => {
      const b = h(
        'button',
        { class: 'chip', type: 'button', 'aria-pressed': String(key === 'all') },
        t(`darts.w.${key}` as Key),
      );
      b.addEventListener('click', () => {
        range = key;
        room = PAGE;
        chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      });
      return b;
    }),
  );
  /** A first shelf to look at; the rest comes when someone asks for it. */
  const PAGE = 24;
  let room = PAGE;
  const more = h('button', { class: 'btn ghost block', type: 'button' }, t('darts.more'));
  more.addEventListener('click', () => {
    const at = room;
    room += PAGE;
    render();
    // Carry on where they were: the first new dart gets the focus, without the page jumping.
    list.children[at]?.querySelector('a')?.focus({ preventScroll: true });
  });
  const render = () => {
    const s = q.value.trim().toLowerCase();
    const [, lo, hi] = ranges.find((r) => r[0] === range) ?? ranges[0]!;
    const shown = all.filter(
      (v) => (!s || `${v.brand} ${v.model}`.toLowerCase().includes(s)) && v.weightG >= lo && v.weightG < hi,
    );
    count.textContent = t('darts.count', { n: shown.length });
    list.replaceChildren(
      ...shown.slice(0, room).map((v) =>
        h(
          'li',
          { class: 'card' },
          h(
            'a',
            { href: shopFor(v)?.url, target: '_blank', rel: 'noopener sponsored' },
            dartMedia(v, { switched: true }),
            h('h2', null, dartName(v)),
          ),
          h(
            'p',
            { class: 'specline' },
            h('span', null, `${num(v.weightG)} g`),
            v.priceUsd ? h('span', { class: 'eur' }, priceBand(v.priceUsd)) : null,
          ),
          v.specCheck ? h('p', { class: 'flag small' }, t('darts.check')) : null,
          (() => {
            const shop = shopFor(v);
            return shop
              ? h(
                  'a',
                  {
                    class: 'btn ghost buy-small',
                    href: shop.url,
                    target: '_blank',
                    rel: 'noopener sponsored',
                  },
                  shopLabelShort(shop),
                )
              : null;
          })(),
        ),
      ),
    );
    more.hidden = shown.length <= room;
    if (!shown.length) list.append(h('li', { class: 'small' }, t('darts.empty')));
  };
  q.addEventListener('input', () => {
    room = PAGE;
    render();
  });
  root.append(
    h(
      'section',
      { class: 'stack' },
      h('h1', null, t('darts.title')),
      h('label', { class: 'visually-hidden', for: 'q' }, t('darts.search')),
      q,
      chips,
      h('div', { class: 'list-head' }, count, viewToggle()),
      list,
      more,
    ),
  );
  render();
}
