/**
 * Shop links on the static pages. These pages are the same file for everyone, so the link leaves the shop to
 * the server: /go/auto:<dart> picks the Amazon store for the reader's country. Prices are only ever a class
 * (see apps/web/src/money.ts).
 */
import type { Lang } from './types';
import type { EngineFacts, PriceClass } from './samples';
import { esc } from './render';
import { LINE } from './lists';

const COPY: Record<Lang, { button: string; link: string; band: Record<PriceClass, string> }> = {
  nl: {
    button: 'Bekijk de prijs van deze dart',
    link: 'Bekijk de prijs',
    band: { budget: 'tot €50', standard: 'tot €80', premium: 'vanaf €80' },
  },
  en: {
    button: 'See what this dart costs',
    link: 'See the price',
    band: { budget: 'up to €50', standard: 'up to €80', premium: 'from €80' },
  },
  de: {
    button: 'Sieh nach, was dieser Dart kostet',
    link: 'Preis ansehen',
    band: { budget: 'bis 50 €', standard: 'bis 80 €', premium: 'ab 80 €' },
  },
};

const attrs = (id: string) => `href="/go/auto:${id}" target="_blank" rel="noopener nofollow sponsored"`;

export const priceBand = (lang: Lang, id: string, facts?: EngineFacts): string | null => {
  const c = facts?.prices[id];
  return c ? COPY[lang].band[c] : null;
};

/** The dart itself: its photo and the way to the shop, both one link. */
export function shopBox(lang: Lang, v: { id: string; modelId: string; brand: string; model: string }, photo: boolean): string {
  const name = `${v.brand} ${v.model}`;
  const img = photo
    ? `<a class="dart-shot" ${attrs(v.id)} tabindex="-1" aria-hidden="true"><img src="/img/${v.modelId}?w=800" alt="" width="800" height="600" loading="lazy" referrerpolicy="no-referrer"></a>\n`
    : '';
  return `<div class="dart-buy">
${img}<p><b>${esc(name)}</b></p>
<a class="btn" ${attrs(v.id)}>${esc(COPY[lang].button)}</a>
</div>`;
}

/** In a list: a plain link, with the dart's name for whoever hears only the link. */
export const shopLink = (lang: Lang, id: string, name: string) =>
  `<a class="buy" ${attrs(id)}>${esc(COPY[lang].link)}<span class="sr"> ${esc(name)}</span></a>`;

interface Dart {
  id: string;
  modelId: string;
  brand: string;
  model: string;
  weight: number;
  shape: string;
  grip: number | null;
  tungsten: number;
}

/** "22 grams, straight, with plenty of grip". */
function lineOf(lang: Lang, v: Dart): string {
  const L = LINE[lang];
  return [
    L.w.replace('{w}', String(v.weight)),
    v.tungsten <= 0 ? L.brass : '',
    L.shape[v.shape as keyof typeof L.shape] ?? '',
    v.grip !== null && v.grip >= 4 ? L.grip : v.grip !== null && v.grip <= 2 ? L.smooth : '',
  ]
    .filter(Boolean)
    .join(', ');
}

/** The darts on a list page: a photo, what it is, whose it is, roughly what it costs, and the way to the shop. */
export function dartCards(
  lang: Lang,
  darts: Dart[],
  facts: EngineFacts | undefined,
  proOf: (v: Dart) => { name: string; path: string } | undefined,
): string {
  const card = (v: Dart, i: number) => {
    const name = `${v.brand} ${v.model}`;
    const pro = proOf(v);
    // “Target Luke Littler Brass” says whose dart it is; “Winmau MvG Brass” doesn’t.
    const says = pro && name.toLowerCase().includes(pro.name.toLowerCase().split(' ').pop()!);
    const p = priceBand(lang, v.id, facts);
    return `<li><a class="dart-shot" ${attrs(v.id)} tabindex="-1" aria-hidden="true"><img src="/img/${v.modelId}?w=400" alt="" width="400" height="300"${i > 1 ? ' loading="lazy"' : ''} referrerpolicy="no-referrer"></a>
<b>${esc(name)}</b><span>${esc(lineOf(lang, v))}${p ? `<br>${esc(p[0]!.toUpperCase() + p.slice(1))}` : ''}</span>${
      pro && !says ? `<a class="whose" href="${pro.path}">${esc(LINE[lang].pro.replace('{name}', pro.name))}</a>` : ''
    }<a class="btn small" ${attrs(v.id)}>${esc(COPY[lang].link)}<span class="sr"> ${esc(name)}</span></a></li>`;
  };
  return `<ul class="cards">${darts.map(card).join('\n')}</ul>`;
}
