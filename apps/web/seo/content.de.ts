import type { Site } from './types';

/** Everything around the pages in German; the pages themselves are in ./guides.de.ts. */
export const de: Omit<Site, 'pages'> = {
  lang: 'de',
  locale: 'de_DE',
  ui: {
    cta: 'Meinen Dart finden',
    ctaSub: 'In etwa einer Minute weißt du, welche Darts dir am besten in der Hand liegen.',
    ctaGift: 'Kaufst du für jemand anderen?',
    related: 'Lies auch',
    allGuides: 'Alle Ratgeber',
    sources: 'Woher das kommt',
    updated: 'Aktualisiert am',
    home: 'DartFit',
    disclosure:
      'Wenn du über einen Link auf dieser Seite kaufst, bekommen wir manchmal eine kleine Provision. Als Amazon-Partner verdiene ich an qualifizierten Verkäufen. Welche Darts du siehst, ändert sich dadurch nicht.',
    langName: 'Deutsch',
    skip: 'Zum Inhalt',
    welcome: {
      kicker: 'Endlich ein sinnvoller Einsatz von KI',
      title: 'Willkommen bei Find Your Darts',
      sub: 'Unser Handmodell sagt dir, welcher Dart mathematisch am besten zu deiner Hand passt.',
      cta: 'Hand messen',
    },
  },
};
