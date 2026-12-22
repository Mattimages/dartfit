/**
 * Country and language picker, as a modal, opened from the globe in the header. Its search knows
 * every country's name in English, Dutch and German. The country decides which shops are linked; the
 * language is separate.
 */
import { closeDialog } from '../motion';
import { h } from '../h';
import { getLang, LANGS, setLang, t, type Lang } from '../i18n';
import { COUNTRIES, getCountry, setCountry } from '../region';

const POPULAR = ['NL', 'BE', 'DE', 'GB', 'US', 'IE', 'FR'];
/** Other names people type; the official ones in our languages come from the browser. */
const ALIASES: Record<string, string> = {
  GB: 'uk great britain england engeland',
  NL: 'holland',
  US: 'usa america amerika',
};

/** Lower case without accents, so "osterreich" finds Österreich. */
const plain = (x: string) =>
  x
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** A country's names in every language of the site. */
function namesOf(code: string): string {
  return LANGS.map((l) => {
    try {
      return new Intl.DisplayNames([l.id], { type: 'region' }).of(code) ?? '';
    } catch {
      return '';
    }
  }).join(' ');
}

export function openRegionPicker(onDone: () => void, first = false) {
  document.querySelector('dialog.region-dialog')?.remove();
  let lang: Lang = getLang();
  const current = getCountry();

  const dialog = h('dialog', {
    class: 'region-dialog',
    'aria-labelledby': 'region-title',
  }) as HTMLDialogElement;
  const close = () => closeDialog(dialog, () => dialog.remove());

  const langRow = h(
    'div',
    { class: 'rp-langs', role: 'radiogroup', 'aria-label': t('region.lang') },
    ...LANGS.map((l) => {
      const b = h(
        'button',
        { type: 'button', role: 'radio', 'aria-checked': String(l.id === lang), 'data-lang': l.id },
        l.name,
      );
      // A language applies at once (owner, 18 Nov: tapping one used to do nothing until a country
      // was picked): the page and this picker redraw in it, and the picker stays open.
      b.addEventListener('click', () => {
        if (l.id === getLang()) return;
        lang = l.id;
        setLang(lang);
        close();
        onDone();
        openRegionPicker(onDone, first);
      });
      return b;
    }),
  );

  const choose = (code: string) => {
    setCountry(code);
    setLang(lang);
    close();
    onDone();
  };
  const countryBtn = (c: (typeof COUNTRIES)[number]) => {
    const b = h(
      'button',
      {
        type: 'button',
        class: `rp-country${c.code === current ? ' on' : ''}`,
        'data-name': plain(`${c.name} ${namesOf(c.code)} ${ALIASES[c.code] ?? ''}`),
      },
      h('span', { class: 'rp-code' }, c.code),
      h('span', { class: 'rp-name' }, c.name),
    );
    b.addEventListener('click', () => choose(c.code));
    return b;
  };
  const popular = POPULAR.map((code) => COUNTRIES.find((c) => c.code === code)).filter(
    (c): c is (typeof COUNTRIES)[number] => !!c,
  );
  const rest = COUNTRIES.filter((c) => !POPULAR.includes(c.code)).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const lists = h(
    'div',
    { class: 'rp-lists' },
    h('p', { class: 'rp-group' }, t('region.popular')),
    h('div', { class: 'rp-grid' }, ...popular.map(countryBtn)),
    h('p', { class: 'rp-group' }, t('region.all')),
    h('div', { class: 'rp-grid' }, ...rest.map(countryBtn)),
  );

  const search = h('input', {
    type: 'search',
    class: 'rp-search',
    placeholder: t('region.search'),
    'aria-label': t('region.search'),
    autocomplete: 'off',
  }) as HTMLInputElement;
  search.addEventListener('input', () => {
    const q = plain(search.value.trim());
    lists.querySelectorAll<HTMLElement>('.rp-country').forEach((b) => {
      const code = b.querySelector('.rp-code')?.textContent?.toLowerCase() ?? '';
      b.hidden = !!q && !(b.dataset.name ?? '').includes(q) && code !== q;
    });
    lists.querySelectorAll<HTMLElement>('.rp-group').forEach((g) => (g.hidden = !!q));
  });

  const x = h('button', { type: 'button', class: 'rp-close', 'aria-label': t('region.close') }, '×');
  x.addEventListener('click', () => {
    // Closing on the first visit keeps the guessed country, so the question is not asked again.
    if (first) setCountry(current);
    close();
    if (first) onDone();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    x.click();
  });

  dialog.append(
    h(
      'div',
      { class: 'rp' },
      x,
      h('h2', { id: 'region-title' }, t(first ? 'region.welcome' : 'region.label')),
      h('p', { class: 'rp-note' }, t('region.note')),
      langRow,
      search,
      lists,
    ),
  );
  document.body.append(dialog);
  dialog.showModal();
  // Start on the list, not in the search box: on phones that would pop up the keyboard.
  (lists.querySelector<HTMLElement>('.rp-country.on') ?? x).focus();
}
