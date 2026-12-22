import { GUIDE_LINKS, HOW_LINK } from './guide-links';
import '@fontsource-variable/geist/wght.css';
import './styles.css';
import { h, mount } from './h';
import { getLang, LANGS, t } from './i18n';
import { COUNTRIES, getCountry, guessCountryFromNetwork } from './region';
import { openRegionPicker } from './views/region-picker';
import { route, start, render } from './router';
import { startAnalytics, trackPage } from './analytics';
import { DEMO, refreshCatalogue } from './api';
import { homeView } from './views/home';
import { giftChoiceView, sharedView } from './views/share';
import { proMatchView } from './views/pro-match';
import { scanView } from './views/scan';
import { manualView } from './views/manual';
import { handView } from './views/hand';
import { questionsView } from './views/questions';
import { fittingView } from './views/fitting';
import { resultView } from './views/result';
import { dartsView } from './views/darts';
import { adView } from './views/ad';
import { privacyView } from './views/privacy';
import { signinView, meView } from './views/account';

route('/', homeView);
route('/scan', scanView);
route('/manual', manualView);
// Buying a gift: no scan; the questionnaire asks about the player instead.
// Buying a gift: send the player a link, or estimate it yourself (views/share.ts).
route('/gift', giftChoiceView);
// Someone's shared result: their dart, the %, the pro, and "your turn".
route('/s', sharedView);
route('/hand', handView);
route('/questions', questionsView);
route('/fitting', fittingView);
route('/fit/:id', resultView);
route('/fit/:id/pro', proMatchView);
route('/darts', dartsView);
// The motion ad for TikTok/Reels, recorded by scripts/tiktok/ad.mjs. Demo build only (the check is
// a build-time constant, so production drops the module).
if (import.meta.env.MODE === 'demo') route('/ad', adView);
// Old links to the method page end up at the guide that tells the same.
route('/method', () => location.replace(HOW_LINK[getLang()]));
route('/privacy', privacyView);
route('/signin', signinView);
route('/me', meView);

/** The DartFit mark: a dart flight seen end-on, four vanes. */
export function mark(): SVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('aria-hidden', 'true');
  const vane = (d: string, fill: string) => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', fill);
    svg.append(p);
  };
  vane('M16 16 L16 2 L24 10 Z', 'var(--red)');
  vane('M16 16 L30 16 L22 24 Z', 'var(--ink)');
  vane('M16 16 L16 30 L8 22 Z', 'var(--red)');
  vane('M16 16 L2 16 L10 8 Z', 'var(--ink)');
  return svg;
}

function layout() {
  const app = document.getElementById('app');
  if (!app) return;
  // Country (which shops) and language: the globe opens the picker.
  const langBtn = h(
    'button',
    {
      type: 'button',
      class: 'region-btn',
      'aria-haspopup': 'dialog',
      'aria-label': `${t('region.label')}: ${COUNTRIES.find((c) => c.code === getCountry())?.name ?? getCountry()}, ${LANGS.find((l) => l.id === getLang())?.name ?? getLang()}`,
    },
    h(
      'svg',
      { class: 'globe', viewBox: '0 0 16 16', 'aria-hidden': 'true' },
      h('circle', { cx: 8, cy: 8, r: 6.5 }),
      h('path', {
        d: 'M1.5 8h13M8 1.5c2 2 2.8 4.2 2.8 6.5S10 12.5 8 14.5M8 1.5C6 3.5 5.2 5.7 5.2 8S6 12.5 8 14.5',
      }),
    ),
    getCountry(),
  );
  langBtn.addEventListener('click', () => openRegionPicker(refreshAll));
  mount(
    app,
    h(
      'header',
      { class: 'site-header' },
      h('a', { class: 'wordmark', href: '#/', 'aria-label': 'DartFit' }, mark(), 'DartFit'),
      h(
        'nav',
        { 'aria-label': getLang() === 'de' ? 'Menü' : 'Menu' },
        h('a', { href: '#/darts' }, t('nav.darts.short')),
        DEMO ? null : h('a', { href: '#/me' }, t('nav.me')),
        langBtn,
      ),
    ),
    h('main', { id: 'main' }),
    h(
      'footer',
      { class: 'site-footer' },
      h(
        'nav',
        { class: 'footer-guides small', 'aria-label': t('footer.popular') },
        h('b', null, t('footer.popular')),
        h(
          'ul',
          null,
          ...GUIDE_LINKS[getLang()].map(([href, label]) => h('li', null, h('a', { href }, label))),
        ),
      ),
      h('p', { class: 'small' }, t('footer.disclosure')),
      h(
        'div',
        { class: 'links small' },
        h('a', { href: `/${getLang()}/` }, t('footer.guides')),
        h('a', { href: HOW_LINK[getLang()] }, t('footer.method')),
        h('a', { href: '#/privacy' }, t('footer.privacy')),
      ),
    ),
  );
}

function refreshAll() {
  layout();
  void render();
}

/** A view broke (or could not load): say so, with a way on, instead of an empty page. */
function brokenView(root: HTMLElement) {
  const retry = h('button', { class: 'btn', type: 'button' }, t('error.retry'));
  retry.addEventListener('click', () => void render());
  root.replaceChildren(
    h(
      'section',
      { class: 'stack' },
      h('h1', null, t('error.title')),
      h('p', { class: 'lead' }, t('error.generic')),
      h('div', { class: 'actions' }, retry),
    ),
  );
}

layout();
startAnalytics();
start(trackPage, brokenView);
// No pop-up on the first visit: the questionnaire asks where they buy (browser guess pre-selected).
void refreshCatalogue();
// First visit: a better country guess from the connection; redraw only where it shows.
if (!DEMO) {
  const before = getCountry();
  void guessCountryFromNetwork().then(() => {
    if (getCountry() === before) return;
    if (['', '#', '#/'].includes(location.hash)) refreshAll();
    else {
      const b = document.querySelector('.region-btn');
      if (b?.lastChild) b.lastChild.textContent = getCountry();
    }
  });
}

if (!DEMO && 'serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
