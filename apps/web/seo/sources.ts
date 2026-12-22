/** Where the dates on the calendar and the limits in the rules come from. */
import type { Page } from './types';

const SRC_EVENTS: Array<[string, string]> = [
  ['Sky Sports: the 2027 PDC calendar', 'https://www.skysports.com/share/13591794'],
  [
    'Darts News: PDC calendar 2027',
    'https://dartsnews.com/pdc/pdc-calendar-2027-unveiled-brand-new-major-unveiled-as-european-tour-also-takes-event-to-france-for-first-time',
  ],
  ['Wikipedia: 2026 in PDC', 'https://en.wikipedia.org/wiki/2026_in_PDC'],
  [
    'Sky Sports: World Darts Championship 2026/27 dates',
    'https://www.skysports.com/darts/news/12040/13570429/world-darts-championship-2026-27-dates-confirmed-for-alexandra-palace-with-sunday-final-in-great-hall-for-first-time',
  ],
];
const SRC_RULES: Array<[string, string]> = [
  [
    'WDF playing and tournament rules',
    'https://site.dartswdf.com/wp-content/uploads/2020/05/2018-02-28_WDF_Playing_and_Tournament_Rules_rev20.pdf',
  ],
  ['PDPA: DRA rule 6.1.1 on darts (PDC events)', 'https://pdpa.co.uk/event-entry/dart-points-information/'],
];

export const SOURCES: Partial<Record<Page['key'], Array<[string, string]>>> = {
  events: SRC_EVENTS,
  rules: SRC_RULES,
};
