/**
 * The page for an address that doesn't exist: dist/404.html, which Vercel (and our own server) sends
 * with status 404. An unknown address can come from a visitor in any language, so all three texts are
 * in the file; public/404.js picks one before anything is drawn (the folder asked for, /nl/…, comes
 * first, then the visitor's own choice). Without JavaScript it stays English.
 */
import { GUIDE_LINKS } from '../src/guide-links';
import type { Lang } from './types';
import { cta, esc, LABELS, LANGS, LOGO, pathOf, siteOf } from './render';

export const NOT_FOUND: Record<Lang, { title: string; h1: string; p: string; more: string }> = {
  en: {
    title: 'Page not found | DartFit',
    h1: 'This page missed the board',
    p: 'The page you’re looking for doesn’t exist, or it has moved to another address. Your darts are still easy to find from here.',
    more: 'Or read on here',
  },
  nl: {
    title: 'Pagina niet gevonden | DartFit',
    h1: 'Deze pagina zit naast het bord',
    p: 'De pagina die je zoekt bestaat niet, of hij is verhuisd naar een ander adres. Je darts vind je vanaf hier nog steeds makkelijk.',
    more: 'Of lees hier verder',
  },
  de: {
    title: 'Seite nicht gefunden | DartFit',
    h1: 'Diese Seite hat das Board verfehlt',
    p: 'Die Seite, die du suchst, gibt es nicht, oder sie ist umgezogen. Deine Darts findest du von hier aus trotzdem ganz leicht.',
    more: 'Oder lies hier weiter',
  },
};

export function renderNotFound(): string {
  const block = (lang: Lang) => {
    const c = NOT_FOUND[lang];
    // The championship, the main guide, the pros and the whole catalogue.
    const links = [...GUIDE_LINKS[lang].slice(0, 2), ...GUIDE_LINKS[lang].slice(-2)];
    return `<div lang="${lang}">
<h1>${esc(c.h1)}</h1>
<p>${esc(c.p)}</p>
${cta(siteOf(lang))}
<section><h2>${esc(c.more)}</h2><ul class="links">${links
      .map(([path, label]) => `<li><a href="${path}">${esc(label)}</a></li>`)
      .join('')}</ul></section>
</div>`;
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title data-nl="${esc(NOT_FOUND.nl.title)}" data-de="${esc(NOT_FOUND.de.title)}">${esc(NOT_FOUND.en.title)}</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#faf8f5">
<link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
<link rel="preload" href="/guides/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/guides/guides.css">
<script src="/404.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="not-found">
<header class="top"><div class="wrap top-row">
<a class="brand" href="/">${LOGO}<span>DartFit</span></a>
<nav class="langs" aria-label="${LABELS.en.langs}">${LANGS.map((l) => `<a href="${pathOf(l, '')}" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`).join('')}</nav>
</div></header>
<main id="main" class="wrap">
${(['en', 'nl', 'de'] as Lang[]).map(block).join('\n')}
</main>
</body>
</html>
`;
}
