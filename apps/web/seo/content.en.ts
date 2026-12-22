import type { Site } from './types';

/** Everything around the pages in English; the pages themselves are in ./guides.en.ts. */
export const en: Omit<Site, 'pages'> = {
  lang: 'en',
  locale: 'en_GB',
  ui: {
    cta: 'Find my dart',
    ctaSub: 'In about a minute you’ll know which darts sit best in your hand.',
    ctaGift: 'Buying for someone else?',
    related: 'Read next',
    allGuides: 'All guides',
    sources: 'Where this comes from',
    updated: 'Updated on',
    home: 'DartFit',
    disclosure:
      'If you buy through a link on this site, we sometimes earn a small commission. As an Amazon Associate I earn from qualifying purchases. If two darts fit you almost equally well, we show you the one they really have for sale.',
    langName: 'English',
    skip: 'Skip to content',
    welcome: {
      kicker: 'Finally, a good use of AI',
      title: 'Welcome to Find Your Darts',
      sub: 'Our hand model tells you which dart fits your hand best, mathematically.',
      cta: 'Measure my hand',
    },
  },
};
