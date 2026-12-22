import type { Site } from './types';

/** Everything around the pages in Dutch; the pages themselves are in ./guides.nl.ts. */
export const nl: Omit<Site, 'pages'> = {
  lang: 'nl',
  locale: 'nl_NL',
  ui: {
    cta: 'Vind mijn dart',
    ctaSub: 'Daarna weet je welke darts het best in je hand liggen.',
    ctaGift: 'Koop je voor iemand anders?',
    related: 'Lees ook',
    allGuides: 'Alle gidsen',
    sources: 'Waar dit vandaan komt',
    updated: 'Bijgewerkt op',
    home: 'DartFit',
    disclosure:
      'Koop je via een link op deze site, dan krijgen wij soms een kleine commissie. Als Amazon-partner verdien ik aan in aanmerking komende aankopen. Passen twee darts bijna even goed, dan laten we de dart zien die daar echt te koop is.',
    langName: 'Nederlands',
    skip: 'Naar de inhoud',
    welcome: {
      kicker: 'Eindelijk een goede toepassing van AI',
      title: 'Welkom bij Find Your Darts',
      sub: 'Ons handmodel vertelt je welke dart wiskundig het best bij jouw hand past.',
      cta: 'Meet mijn hand',
    },
  },
};
