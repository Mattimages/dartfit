/**
 * The guides, one text per language (./guides.nl.ts, ./guides.en.ts, ./guides.de.ts).
 *
 * How to write them (owner, 22 Dec: "make it human, stop the overly short and dense information dumps,
 * nobody cares"):
 *  - Write to one person, the way you'd explain it at the bar. Whole sentences that follow on from each other.
 *  - Say what someone notices or should do. A number only when you need it to do something.
 *  - Say it once. No summary on top, no list that repeats the paragraph, no FAQ that repeats the page.
 *  - About 150 to 300 words, two to four headings. `test/guides.test.ts` keeps an eye on that.
 *
 * The text is a small piece of Markdown: "## " for a heading, a blank line between paragraphs, "| a | b |"
 * rows for a table (the first row is the head), [words](page) for a link to another guide, or to `scan`,
 * `gift`, `pros` or `darts`. {darts} and {share2224} come from the live catalogue; {table} on its own line
 * is where the checkout chart goes.
 */
import type { Lang, Page, PageKey } from './types';
import { nl } from './guides.nl';
import { en } from './guides.en';
import { de } from './guides.de';

export type GuideKey = Exclude<PageKey, 'wc'>;
export type GuideText = Record<GuideKey, Omit<Page, 'key'>>;

const TEXTS: Record<Lang, GuideText> = { nl, en, de };
export const guidePages = (lang: Lang): Page[] =>
  (Object.entries(TEXTS[lang]) as Array<[GuideKey, Omit<Page, 'key'>]>).map(([key, p]) => ({ key, ...p }));

/** What to read next: three guides that follow on naturally. */
export const RELATED: Record<PageKey, [PageKey, PageKey, PageKey]> = {
  guide: ['weight', 'shapes', 'beginners'],
  algorithm: ['guide', 'why', 'weight'],
  why: ['guide', 'weight', 'technique'],
  weight: ['size', 'shapes', 'tungsten'],
  gift: ['beginners', 'weight', 'guide'],
  beginners: ['weight', 'board', 'technique'],
  setup: ['technique', 'weight', 'grip'],
  technique: ['why', 'setup', 'rules'],
  steelsoft: ['beginners', 'board', 'weight'],
  size: ['shapes', 'weight', 'tungsten'],
  care: ['setup', 'board', 'grip'],
  board: ['rules', 'care', 'checkout'],
  shapes: ['weight', 'size', 'grip'],
  grip: ['shapes', 'care', 'setup'],
  tungsten: ['weight', 'size', 'beginners'],
  events: ['wc', 'rules', 'technique'],
  rules: ['checkout', 'board', 'technique'],
  checkout: ['rules', 'technique', 'beginners'],
  wc: ['events', 'rules', 'checkout'],
};

/** The guides on the landing page, by what someone came for. */
export const SHELVES: Array<{ id: 'choose' | 'play' | 'watch'; keys: PageKey[] }> = [
  {
    id: 'choose',
    keys: [
      'guide',
      'beginners',
      'gift',
      'weight',
      'shapes',
      'size',
      'grip',
      'tungsten',
      'setup',
      'steelsoft',
      'why',
      'algorithm',
    ],
  },
  { id: 'play', keys: ['technique', 'rules', 'checkout', 'board', 'care'] },
  { id: 'watch', keys: ['wc', 'events'] },
];

export type Block =
  | { kind: 'h2'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'slot'; name: string };

export function parse(text: string): Block[] {
  const cells = (line: string) =>
    line
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((x) => x.trim());
  return text
    .trim()
    .split(/\n\s*\n/)
    .flatMap((chunk): Block[] => {
      const lines = chunk.trim().split('\n');
      const out: Block[] = [];
      if (lines[0]!.startsWith('## ')) out.push({ kind: 'h2', text: lines.shift()!.slice(3).trim() });
      if (!lines.length) return out;
      if (lines[0]!.startsWith('|')) {
        const [head, ...rows] = lines.map((l) => cells(l.trim()));
        return [...out, { kind: 'table', head: head!, rows }];
      }
      const slot = lines.length === 1 && lines[0]!.match(/^\{(\w+)\}$/);
      return [...out, slot ? { kind: 'slot', name: slot[1]! } : { kind: 'p', text: lines.join(' ') }];
    });
}

/** The words only, for structured data and llms.txt. */
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\(\w+\)/g, '$1');

/** The headings that are questions, with the first paragraph under them. */
export function questions(text: string): Array<[string, string]> {
  const b = parse(text);
  return b.flatMap((x, i): Array<[string, string]> => {
    const next = b[i + 1];
    return x.kind === 'h2' && x.text.endsWith('?') && next?.kind === 'p' ? [[x.text, plain(next.text)]] : [];
  });
}
