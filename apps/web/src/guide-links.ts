import type { Lang } from './i18n';

/**
 * The guides the app footer links to, per language: real HTML pages, so the rendered app (what
 * search engines index of the root) links into the guides and the pro pages. `test/guides.test.ts`
 * checks every path is a built page.
 */
export const GUIDE_LINKS: Record<Lang, Array<[path: string, label: string]>> = {
  en: [
    ['/en/world-darts-championship/', 'World Darts Championship'],
    ['/en/which-darts-are-right-for-me/', 'Which darts are right for me?'],
    ['/en/darts-checkout-chart/', 'Checkout chart'],
    ['/en/pros/', 'What the pros throw'],
    ['/en/best-cheap-darts/', 'The best cheap darts'],
    ['/en/darts/', 'All darts'],
  ],
  nl: [
    ['/nl/wk-darts/', 'WK darts'],
    ['/nl/welke-dart-past-bij-mij/', 'Welke dart past bij mij?'],
    ['/nl/uitgooitabel/', 'Uitgooitabel'],
    ['/nl/profs/', 'Waar de profs mee gooien'],
    ['/nl/goede-darts-tot-50-euro/', 'Goede darts tot 50 euro'],
    ['/nl/darts/', 'Alle darts'],
  ],
  de: [
    ['/de/darts-wm/', 'Darts-WM'],
    ['/de/welcher-dart-passt-zu-mir/', 'Welcher Dart passt zu mir?'],
    ['/de/checkout-tabelle/', 'Checkout-Tabelle'],
    ['/de/profis/', 'Womit die Profis werfen'],
    ['/de/gute-darts-bis-50-euro/', 'Gute Darts bis 50 Euro'],
    ['/de/darts/', 'Alle Darts'],
  ],
};

/** "How it works" is one page, the guide; the app links to it instead of telling it again. */
export const HOW_LINK: Record<Lang, string> = {
  en: '/en/how-dartfit-works/',
  nl: '/nl/hoe-werkt-dartfit/',
  de: '/de/wie-dartfit-funktioniert/',
};
