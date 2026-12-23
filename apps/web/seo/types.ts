/**
 * Guide pages: real, crawlable HTML at /nl/…, /en/…, /de/… (search engines and AI assistants do
 * not read the app's hash routes). Written as data, rendered at build time by ./render.ts.
 *
 * Text may use {placeholders} for catalogue facts (filled from the live catalogue at build time,
 * so a number on a guide page is never out of date): see `Stats` in ./render.ts. The texts are in ./guides.ts.
 */
export type Lang = 'nl' | 'en' | 'de';
/** The pages with darts to buy, for one kind of hand, throw or budget (./lists.ts). */
export type ListKey =
  | 'cheap'
  | 'cheapPros'
  | 'bigHands'
  | 'smallHands'
  | 'twoFingers'
  | 'strongGrip'
  | 'heavy'
  | 'light';
export type PageKey =
  | ListKey
  | 'guide'
  | 'algorithm'
  | 'why'
  | 'weight'
  | 'gift'
  | 'shapes'
  | 'grip'
  | 'tungsten'
  | 'events'
  | 'rules'
  | 'checkout'
  | 'beginners'
  | 'setup'
  | 'technique'
  | 'steelsoft'
  | 'size'
  | 'care'
  | 'board'
  | 'wc';

export interface Page {
  key: PageKey;
  slug: string;
  h1: string;
  /** ≤ 58 characters. */
  title: string;
  /** 100–152 characters. */
  description: string;
  /** The page itself, in the small Markdown of ./guides.ts. */
  text: string;
}

export interface Site {
  lang: Lang;
  /** BCP 47 for hreflang / og:locale. */
  locale: string;
  pages: Page[];
  ui: {
    cta: string;
    ctaSub: string;
    ctaGift: string;
    related: string;
    allGuides: string;
    sources: string;
    updated: string;
    home: string;
    disclosure: string;
    langName: string;
    skip: string;
    /** The banner every guide page opens with. */
    welcome: { kicker: string; title: string; sub: string; cta: string };
  };
}
