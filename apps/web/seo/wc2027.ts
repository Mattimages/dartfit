/**
 * The 2027 World Darts Championship (Alexandra Palace, 11 Dec 2026 – 3 Jan 2027): the data behind
 * the WC page (./wc.ts). A scheduled task updates this file after every session:
 *   1. fill in `score` (sets) and `avg` (three-dart averages) for each match just played,
 *   2. add the order of play of the next sessions once it is published (`SESSIONS`),
 *   3. rewrite `LATEST` (40–60 words per language; the guide test checks it) and `STORIES`: tell it like you'd
 *      tell a friend who missed the evening. Who won, what was special, who comes next. No averages, no
 *      percentages at the doubles, no strings of numbers (they are in the results already); at most five
 *      stories of two or three sentences,
 *   4. bump `WC_UPDATED` (the page's date and its sitemap lastmod).
 * Only results confirmed by a source in `WC_SOURCES`; names as the PDC writes them.
 */
import type { Lang } from './types';

export const WC_UPDATED = '2027-01-02';

export type Round = 'R1' | 'R2' | 'R3' | 'R4' | 'QF' | 'SF' | 'F';
export type Slot = 'aft' | 'eve';

export interface Match {
  a: string;
  b: string;
  /** Seeds (1–32). */
  sa?: number;
  sb?: number;
  /** Sets, once played. */
  score?: [number, number];
  /** Three-dart averages, once played. */
  avg?: [number, number];
}

export interface Session {
  date: string;
  slot: Slot;
  round: Round;
  matches: Match[];
}

/** Every day with play: its rounds and sessions with the start time in GMT (CET is one hour later). */
export const DAYS: Array<{ date: string; rounds: Round[]; sessions: Array<[Slot, string]> }> = [
  { date: '2026-12-11', rounds: ['R1'], sessions: [['eve', '19:00']] },
  { date: '2026-12-12', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-13', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-14', rounds: ['R1'], sessions: [['eve', '19:00']] },
  { date: '2026-12-15', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-16', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-17', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-18', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-19', rounds: ['R1'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-20', rounds: ['R2'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-21', rounds: ['R2'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-22', rounds: ['R2'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-23', rounds: ['R2'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-27', rounds: ['R3'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-28', rounds: ['R3'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-29', rounds: ['R3', 'R4'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2026-12-30', rounds: ['R4'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2027-01-01', rounds: ['QF'], sessions: [['aft', '12:30'], ['eve', '19:00']] },
  { date: '2027-01-02', rounds: ['SF'], sessions: [['eve', '19:30']] },
  { date: '2027-01-03', rounds: ['F'], sessions: [['eve', '20:00']] },
];

/** Rounds: dates, match length in sets (each set best of five legs) and prize money in pounds. */
export const ROUNDS: Array<{ round: Round; dates: [string, string]; bestOf: number; prize: number }> = [
  { round: 'R1', dates: ['2026-12-11', '2026-12-19'], bestOf: 5, prize: 15000 },
  { round: 'R2', dates: ['2026-12-20', '2026-12-23'], bestOf: 5, prize: 25000 },
  { round: 'R3', dates: ['2026-12-27', '2026-12-29'], bestOf: 7, prize: 35000 },
  { round: 'R4', dates: ['2026-12-29', '2026-12-30'], bestOf: 7, prize: 60000 },
  { round: 'QF', dates: ['2027-01-01', '2027-01-01'], bestOf: 9, prize: 100000 },
  { round: 'SF', dates: ['2027-01-02', '2027-01-02'], bestOf: 11, prize: 200000 },
  { round: 'F', dates: ['2027-01-03', '2027-01-03'], bestOf: 13, prize: 400000 },
];
export const WINNER_PRIZE = 1000000;

export const SEEDS = [
  'Luke Littler', 'Gian van Veen', 'Gerwyn Price', 'Luke Humphries', 'Jonny Clayton', 'Michael van Gerwen',
  'Ross Smith', 'James Wade', 'Nathan Aspinall', 'Stephen Bunting', 'Wessel Nijman', 'Martin Schindler',
  'Josh Rock', 'Ryan Searle', 'Danny Noppert', 'Chris Dobey', 'Kevin Doets', 'Gary Anderson',
  'Luke Woodhouse', 'Jermaine Wattimena', 'Krzysztof Ratajski', 'Damon Heta', 'Dirk van Duijvenbode',
  'Rob Cross', 'Cameron Menzies', 'Niels Zonneveld', 'Ryan Joyce', 'Andrew Gilding', "William O'Connor",
  'Niko Springer', 'Daryl Gurney', 'Joe Cullen',
];

const m = (a: string, b: string, score?: [number, number], avg?: [number, number]): Match => {
  const sa = SEEDS.indexOf(a) + 1 || undefined;
  const sb = SEEDS.indexOf(b) + 1 || undefined;
  return { a, b, ...(sa ? { sa } : {}), ...(sb ? { sb } : {}), ...(score ? { score } : {}), ...(avg ? { avg } : {}) };
};

/** Played and announced sessions, in order of play. */
export const SESSIONS: Session[] = [
  {
    date: '2026-12-11', slot: 'eve', round: 'R1',
    matches: [
      m('Joe Cullen', 'Tommy Morris', [3, 1], [96.96, 91.54]),
      m('Max Hopp', 'Greg Ritchie', [3, 2], [97.73, 93.94]),
      m('Luke Littler', 'Christian Kist', [3, 0], [102.1, 91.75]),
      m('Jeffrey de Graaf', 'David Fidler', [3, 0], [94.98, 86.31]),
    ],
  },
  {
    date: '2026-12-12', slot: 'aft', round: 'R1',
    matches: [
      m('Scott Williams', 'Jeffrey de Zwaan', [3, 0], [93.59, 85.27]),
      m('Cameron Menzies', 'Jack Drayton', [0, 3], [88.57, 89.84]),
      m('Callan Rydz', 'Kaya Baysal', [3, 0], [93.24, 92.91]),
      m('Wessel Nijman', 'Jamai van den Herik', [3, 2], [95.55, 93.05]),
    ],
  },
  {
    date: '2026-12-12', slot: 'eve', round: 'R1',
    matches: [
      m('Maik Kuivenhoven', 'Adam Sevada', [2, 3], [83.49, 87.04]),
      m('Niels Zonneveld', 'Gary Mawson', [3, 0], [97.73, 86.42]),
      m('James Wade', 'Beau Greaves', [0, 3], [83.34, 94.81]),
      m('Gabriel Clemens', 'Mal Cuming', [3, 2], [89.86, 92.18]),
    ],
  },
  {
    date: '2026-12-13', slot: 'aft', round: 'R1',
    matches: [
      m('Ian White', 'Kam Weng Cheng', [3, 0], [96.39, 85.97]),
      m('Connor Scutt', 'Carl Wilson', [3, 1], [100.1, 80.76]),
      m('Andrew Gilding', 'Lok Yin Lee', [3, 0], [96.58, 84.91]),
      m('Chris Dobey', 'Cor Dekker', [2, 3], [96.58, 91.98]),
    ],
  },
  {
    date: '2026-12-13', slot: 'eve', round: 'R1',
    matches: [
      m('Madars Razma', 'Paolo Nebrida', [1, 3], [85.23, 87.22]),
      m('Lukas Wenig', 'Vicky Pruim', [3, 0], [82.42, 75.31]),
      m('Gian van Veen', 'Fred Krueger', [3, 0], [100.95, 78.02]),
      m('Gary Anderson', 'Jurjen van der Velde', [3, 0], [93.94, 77.89]),
    ],
  },
  {
    date: '2026-12-14', slot: 'eve', round: 'R1',
    matches: [
      m('Kim Huybrechts', 'Haruki Muramatsu', [0, 3], [86.93, 92.46]),
      m('Rob Cross', 'Derek Coulson', [3, 0], [97.11, 89.81]),
      m('Ross Smith', 'Rusty-Jake Rodriguez', [3, 1], [98.61, 90.57]),
      m('Michael Smith', 'Brody Klinge', [3, 0], [105.98, 89.3]),
    ],
  },
  {
    date: '2026-12-15', slot: 'aft', round: 'R1',
    matches: [
      m('Justin Hood', 'Daniel Larsson', [3, 1], [93.6, 86.8]),
      m('Daryl Gurney', 'Andras Borbely', [3, 0], [88.41, 82.9]),
      m('Alan Soutar', 'Alexander Merkx', [3, 0], [96.69, 89.03]),
      m('Ryan Searle', 'Tom Sykes', [3, 2], [95.96, 100.3]),
    ],
  },
  {
    date: '2026-12-15', slot: 'eve', round: 'R1',
    matches: [
      m('Cristo Reyes', 'Archie Self', [1, 3], [86.46, 88.31]),
      m('James Hurrell', 'Charlie Manby', [2, 3], [90.5, 90.69]),
      m('Jonny Clayton', 'Joe Hunt', [2, 3], [93.62, 87.93]),
      m('Damon Heta', 'Anton Ostlund', [3, 2], [92.09, 86.92]),
    ],
  },
  {
    date: '2026-12-16', slot: 'aft', round: 'R1',
    matches: [
      m('Sebastian Bialecki', 'Christian Perez', [1, 3], [89.7, 93.1]),
      m('Rob Owen', 'David Cameron', [3, 0]),
      m('Kevin Doets', 'Dawid Herberg', [3, 0], [84.45, 74.1]),
      m('Josh Rock', 'Adam Gawlas', [1, 3], [86.97, 89.9]),
    ],
  },
  {
    date: '2026-12-16', slot: 'eve', round: 'R1',
    matches: [
      m('Karel Sedlacek', 'David Munyua', [3, 0], [80.93, 76.27]),
      m('Raymond van Barneveld', 'Gemma Hayter', [3, 1], [84.73, 72.82]),
      m('Luke Humphries', 'Owen Bates', [3, 0], [96.76, 91.84]),
      m('Niko Springer', 'Tom Bissell', [3, 2], [91.25, 84.55]),
    ],
  },
  {
    date: '2026-12-17', slot: 'aft', round: 'R1',
    matches: [
      m('Mensur Suljovic', 'Stef Kosters', [3, 0], [88.2, 81.74]),
      m('Ritchie Edhouse', 'Darius Labanauskas', [3, 1], [92.25, 88.36]),
      m('Dirk van Duijvenbode', 'Rudie van Staden', [3, 1], [88.92, 88.83]),
      m('Stephen Bunting', 'Motomu Sakai', [3, 0], [86.2, 82.87]),
    ],
  },
  {
    date: '2026-12-17', slot: 'eve', round: 'R1',
    matches: [
      m('Bradley Brooks', 'Paul Krohne', [3, 2], [82.68, 83.13]),
      m('Jermaine Wattimena', 'Jesus Salate', [3, 0], [91.94, 88.25]),
      m('Gerwyn Price', 'Raymond Smith', [2, 3], [90.11, 92.52]),
      m('Ricky Evans', 'Darryl Pilgrim', [3, 0], [88.27, 86.1]),
    ],
  },
  {
    date: '2026-12-18', slot: 'aft', round: 'R1',
    matches: [
      m('Brendan Dolan', 'Ryuta Arihara', [2, 3], [91.28, 90.99]),
      m('Ryan Joyce', 'Leon Weber', [3, 2], [89.49, 81.87]),
      m('Peter Wright', 'Henry Coates', [1, 3], [89, 99.17]),
      m('Martin Schindler', 'Mario Vandenbogaerde', [3, 1], [95.98, 86.41]),
    ],
  },
  {
    date: '2026-12-18', slot: 'eve', round: 'R1',
    matches: [
      m('Mickey Mansell', 'Cam Crabtree', [0, 3], [84.27, 86.8]),
      m('Keane Barry', 'Fallon Sherrock', [3, 1], [94.46, 85.28]),
      m('Michael van Gerwen', 'Jose Marques', [3, 0], [96.19, 93.96]),
      m("William O'Connor", 'Lihao Wen', [3, 0], [95.53, 85.17]),
    ],
  },
  {
    date: '2026-12-19', slot: 'aft', round: 'R1',
    matches: [
      m('Richard Veenstra', 'Man Lok Leung', [0, 3], [86.48, 90.23]),
      m('Dave Chisnall', 'Lisa Ashton', [3, 0], [88.32, 80.43]),
      m('Krzysztof Ratajski', 'Jim Long', [3, 0], [97.48, 88.33]),
      m('Danny Noppert', 'Brayden Hall', [3, 2], [93.19, 83.63]),
    ],
  },
  {
    date: '2026-12-19', slot: 'eve', round: 'R1',
    matches: [
      m('Mike De Decker', 'Nitin Kumar', [2, 3], [84.54, 85.88]),
      m('Ricardo Pietreczko', 'Daniel Klose', [3, 0], [92.34, 89.43]),
      m('Nathan Aspinall', 'Jimmy van Schie', [3, 1], [104.56, 94.95]),
      m('Luke Woodhouse', 'Ben Robb', [3, 1], [97.54, 85.96]),
    ],
  },
  {
    date: '2026-12-20', slot: 'aft', round: 'R2',
    matches: [
      m('Cor Dekker', 'Ian White', [3, 1], [88.08, 88.76]),
      m('Andrew Gilding', 'Haruki Muramatsu', [3, 1], [92.6, 90.11]),
      m('Jack Drayton', 'Jeffrey de Graaf', [3, 2], [99.12, 91.79]),
      m('Joe Cullen', 'Scott Williams', [0, 3], [96.34, 93.85]),
    ],
  },
  {
    date: '2026-12-20', slot: 'eve', round: 'R2',
    matches: [
      m('Kevin Doets', 'Connor Scutt', [3, 1], [100.3, 94.03]),
      m('Beau Greaves', 'Gabriel Clemens', [3, 2], [97.88, 89.59]),
      m('Luke Littler', 'Adam Sevada', [3, 0], [96.09, 87.84]),
      m('Jermaine Wattimena', 'Ricky Evans', [3, 0], [89.56, 88.19]),
    ],
  },
  {
    date: '2026-12-21', slot: 'aft', round: 'R2',
    matches: [
      m("William O'Connor", 'Ritchie Edhouse', [2, 3], [95.21, 95.48]),
      m('Krzysztof Ratajski', 'Christian Perez', [3, 1], [93.76, 84.28]),
      m('Adam Gawlas', 'Charlie Manby', [3, 1], [94.95, 94.38]),
      m('Rob Cross', 'Ricardo Pietreczko', [3, 0], [98.36, 88.47]),
    ],
  },
  {
    date: '2026-12-21', slot: 'eve', round: 'R2',
    matches: [
      m('Martin Schindler', 'Karel Sedlacek', [3, 0], [94.88, 94.88]),
      m('Joe Hunt', 'Archie Self', [2, 3], [96.13, 96]),
      m('Luke Humphries', 'Bradley Brooks', [3, 0], [98.58, 90.79]),
      m('Nathan Aspinall', 'Callan Rydz', [1, 3], [97.09, 90.96]),
    ],
  },
  {
    date: '2026-12-22', slot: 'aft', round: 'R2',
    matches: [
      m('Daryl Gurney', 'Mensur Suljovic', [3, 2], [96.4, 96.33]),
      m('Niels Zonneveld', 'Paolo Nebrida', [3, 2]),
      m('Danny Noppert', 'Justin Hood', [1, 3]),
      m('Stephen Bunting', 'Lukas Wenig', [3, 0]),
    ],
  },
  {
    date: '2026-12-22', slot: 'eve', round: 'R2',
    matches: [
      m('Dirk van Duijvenbode', 'Raymond van Barneveld', [1, 3]),
      m('Gary Anderson', 'Michael Smith', [3, 0], [98.18, 89.25]),
      m('Gian van Veen', 'Henry Coates', [3, 0]),
      m('Ross Smith', 'Rob Owen', [3, 1]),
    ],
  },
  {
    date: '2026-12-23', slot: 'aft', round: 'R2',
    matches: [
      m('Niko Springer', 'Ryuta Arihara', [3, 1], [92.99, 88.75]),
      m('Ryan Joyce', 'Nitin Kumar', [3, 0], [88.82, 78.84]),
      m('Raymond Smith', 'Alan Soutar', [2, 3]),
      m('Luke Woodhouse', 'Man Lok Leung', [2, 3]),
    ],
  },
  {
    date: '2026-12-23', slot: 'eve', round: 'R2',
    matches: [
      m('Wessel Nijman', 'Max Hopp', [0, 3]),
      m('Ryan Searle', 'Cam Crabtree', [1, 3]),
      m('Michael van Gerwen', 'Keane Barry', [3, 1]),
      m('Damon Heta', 'Dave Chisnall', [1, 3]),
    ],
  },
  {
    date: '2026-12-27', slot: 'aft', round: 'R3',
    matches: [
      m('Adam Gawlas', 'Jermaine Wattimena', [2, 4], [88.79, 93.58]),
      m('Cor Dekker', 'Kevin Doets', [4, 1], [97.34, 96.56]),
      m('Callan Rydz', 'Rob Cross', [0, 4], [100.98, 102.18]),
    ],
  },
  {
    date: '2026-12-27', slot: 'eve', round: 'R3',
    matches: [
      m('Martin Schindler', 'Krzysztof Ratajski', [4, 2], [98.72, 101.96]),
      m('Beau Greaves', 'Jack Drayton', [4, 2]),
      m('Luke Littler', 'Scott Williams', [4, 2]),
    ],
  },
  {
    date: '2026-12-28', slot: 'aft', round: 'R3',
    matches: [
      m('Alan Soutar', 'Niko Springer', [4, 1], [99.41, 87.54]),
      m('Archie Self', 'Andrew Gilding', [2, 4]),
      m('Justin Hood', 'Gary Anderson', [1, 4]),
    ],
  },
  {
    date: '2026-12-28', slot: 'eve', round: 'R3',
    matches: [
      m('Ross Smith', 'Niels Zonneveld', [4, 1], [102.92, 99.94]),
      m('Luke Humphries', 'Ritchie Edhouse', [4, 0]),
      m('Gian van Veen', 'Daryl Gurney', [3, 4], [95.36, 96.36]),
    ],
  },
  {
    date: '2026-12-29', slot: 'aft', round: 'R3',
    matches: [
      m('Cam Crabtree', 'Man Lok Leung', [4, 2]),
      m('Max Hopp', 'Dave Chisnall', [2, 4], [88.19, 93.52]),
      m('Stephen Bunting', 'Raymond van Barneveld', [4, 1]),
    ],
  },
  {
    date: '2026-12-29', slot: 'eve', round: 'R3',
    matches: [
      m('Michael van Gerwen', 'Ryan Joyce', [2, 4], [89.99, 92.29]),
      m('Beau Greaves', 'Rob Cross', [2, 4], [90.96, 103.48]),
      m('Luke Littler', 'Cor Dekker', [4, 1], [103.46, 90.79]),
    ],
  },
  {
    date: '2026-12-30', slot: 'aft', round: 'R4',
    matches: [
      m('Alan Soutar', 'Cam Crabtree', [4, 3], [91.04, 96.92]),
      m('Andrew Gilding', 'Martin Schindler', [4, 3], [92.92, 94.82]),
      m('Daryl Gurney', 'Gary Anderson', [0, 4], [93.98, 100.82]),
    ],
  },
  {
    date: '2026-12-30', slot: 'eve', round: 'R4',
    matches: [
      m('Luke Humphries', 'Jermaine Wattimena', [4, 1], [100.88, 91.54]),
      m('Ross Smith', 'Stephen Bunting', [4, 2], [95.08, 95.38]),
      m('Ryan Joyce', 'Dave Chisnall', [4, 3], [94.47, 92.41]),
    ],
  },
  {
    date: '2027-01-01', slot: 'aft', round: 'QF',
    matches: [
      m('Alan Soutar', 'Ryan Joyce', [1, 5], [91.67, 95.55]),
      m('Gary Anderson', 'Ross Smith', [2, 5], [99.71, 102.47]),
    ],
  },
  {
    date: '2027-01-01', slot: 'eve', round: 'QF',
    matches: [
      m('Luke Humphries', 'Andrew Gilding', [5, 1], [101.84, 93.79]),
      m('Luke Littler', 'Rob Cross', [5, 3], [105.97, 103.64]),
    ],
  },
  {
    date: '2027-01-02', slot: 'eve', round: 'SF',
    matches: [
      m('Ryan Joyce', 'Ross Smith'),
      m('Luke Littler', 'Luke Humphries'),
    ],
  },
];

/** The latest news, 40–60 words per language: the answer the "so far" section opens with. */
export const LATEST: Record<Lang, string> = {
  en: 'The semi-finals are tonight. Ryan Joyce and Ross Smith, both in their first World Championship semi-final, open the evening, and then comes the big one: Luke Littler against Luke Humphries, a repeat of the 2024 final. Littler beat Rob Cross 5-3 in a high-scoring thriller, and Humphries beat Andrew Gilding 5-1.',
  nl: 'Vanavond zijn de halve finales. Ryan Joyce en Ross Smith, allebei voor het eerst in een halve finale van het WK, openen de avond, en daarna komt de kraker: Luke Littler tegen Luke Humphries, een herhaling van de finale van 2024. Littler won met 5-3 van Rob Cross in een spektakelstuk, Humphries met 5-1 van Andrew Gilding.',
  de: 'Heute Abend stehen die Halbfinals an. Ryan Joyce und Ross Smith, beide zum ersten Mal in einem WM-Halbfinale, eröffnen den Abend, und danach kommt der Kracher: Luke Littler gegen Luke Humphries, eine Neuauflage des Finales von 2024. Littler schlug Rob Cross 5:3 in einem Spiel voller hoher Scores, und Humphries schlug Andrew Gilding 5:1.',
};

/** The stories of the tournament so far, newest first. */
export const STORIES: Record<Lang, string[]> = {
  en: [
    'Rob Cross took the first set against Luke Littler with 137, and Littler then won four sets in a row. Cross fought back to 4-3 with a string of maximums, but Littler closed it out on double 3. Luke Humphries lost the second set to Andrew Gilding after a 156 finish, then won the next four and came within two darts of a nine-darter in the last leg.',
    'Ross Smith beat Gary Anderson 5-2. Anderson started with a flurry of maximums, but Smith took the lead with a 127 on double 8, Anderson then missed five set darts, and Smith finished it with 152. Ryan Joyce lost the first set to Alan Soutar and then won the next five, so two first-timers meet in the semi-final.',
    'Ryan Joyce led Dave Chisnall 3-0 in sets and had won nine of the first eleven legs. Then Chisnall won three sets in a row and went ahead in the decider, but Joyce held on, won it on double 10 and is in his first quarter-final since 2019.',
    'Ross Smith, the European champion, beat Stephen Bunting 4-2, finished it with 170 and is in his first quarter-final. Luke Humphries beat Jermaine Wattimena 4-1; both of them hit a 167 along the way.',
    'Andrew Gilding and Martin Schindler swapped sets all afternoon. Gilding missed match darts in the sixth, Schindler took it to force a decider, and then Gilding won the last set without dropping a leg. It’s his first quarter-final at Alexandra Palace.',
    'Alan Soutar trailed Cam Crabtree 3-1 in sets while Crabtree was flying, then won the last three, breaking with 111 in the deciding set, and is in his first quarter-final. Gary Anderson beat Daryl Gurney 4-0 and lost only three legs; Gurney’s 170 was all he had to show for it.',
    'Ryan Joyce led Michael van Gerwen 3-0 in sets, and then Van Gerwen came back to 3-2. Joyce missed four match darts in the sixth set, kept his nerve and won 4-2 with 88 in two darts. Van Gerwen is out, and Joyce plays Dave Chisnall in the last sixteen.',
    'Rob Cross won his first ten legs against Beau Greaves and led 3-0 in sets. She fought back with a 100 finish and then 108 in a deciding leg after Cross missed a match dart at the bull, but he won the sixth set without dropping a leg. Luke Littler beat Cor Dekker 4-1, so on New Year’s Day it’s Littler against Cross.',
  ],
  nl: [
    'Rob Cross pakte de eerste set tegen Luke Littler met 137, waarna Littler vier sets op rij won. Cross vocht met een reeks 180’s terug tot 3-4, maar Littler maakte het af op dubbel 3. Luke Humphries verloor de tweede set van Andrew Gilding na een finish van 156, won daarna de volgende vier en kwam in de laatste leg twee pijlen van een nine-darter.',
    'Ross Smith won met 5-2 van Gary Anderson. Anderson begon met een reeks 180’s, maar Smith kwam op voorsprong met 127 op dubbel 8, Anderson miste daarna vijf setdarts en Smith maakte het af met 152. Ryan Joyce verloor de eerste set van Alan Soutar en won daarna de volgende vijf, dus in de halve finale staan twee debutanten tegenover elkaar.',
    'Ryan Joyce stond met 3-0 in sets voor tegen Dave Chisnall en had negen van de eerste elf legs gewonnen. Toen won Chisnall drie sets op rij en kwam hij in de beslissende set op voorsprong, maar Joyce hield stand, won op dubbel 10 en staat voor het eerst sinds 2019 in de kwartfinale.',
    'Ross Smith, de Europese kampioen, won met 4-2 van Stephen Bunting, maakte het af met 170 en staat in zijn eerste kwartfinale. Luke Humphries won met 4-1 van Jermaine Wattimena; allebei gooiden ze onderweg een finish van 167.',
    'Andrew Gilding en Martin Schindler pakten de hele middag om en om een set. Gilding miste in de zesde matchdarts, Schindler pakte die set en dwong een beslissende set af, en daarin gaf Gilding geen leg meer weg. Het is zijn eerste kwartfinale op Alexandra Palace.',
    'Alan Soutar stond met 1-3 in sets achter tegen een sterk gooiende Cam Crabtree, won daarna de laatste drie sets, met een break via 111 in de beslissende set, en staat in zijn eerste kwartfinale. Gary Anderson won met 4-0 van Daryl Gurney en gaf maar drie legs weg; Gurney hield er alleen een finish van 170 aan over.',
    'Ryan Joyce stond met 3-0 in sets voor tegen Michael van Gerwen, waarna Van Gerwen terugkwam tot 3-2. In de zesde set miste Joyce vier matchdarts, maar hij hield zijn hoofd koel en won met 4-2, met 88 in twee pijlen. Van Gerwen ligt eruit, en Joyce speelt bij de laatste zestien tegen Dave Chisnall.',
    'Rob Cross won zijn eerste tien legs tegen Beau Greaves en stond met 3-0 in sets voor. Zij vocht terug met een finish van 100 en daarna 108 in een beslissende leg, nadat Cross een matchdart op de bull had gemist, maar hij won de zesde set zonder een leg weg te geven. Luke Littler won met 4-1 van Cor Dekker, dus op nieuwjaarsdag is het Littler tegen Cross.',
  ],
  de: [
    'Rob Cross holte den ersten Satz gegen Luke Littler mit 137, danach gewann Littler vier Sätze in Folge. Cross kämpfte sich mit einer Reihe von 180ern auf 3:4 heran, aber Littler machte es auf Doppel 3 perfekt. Luke Humphries verlor den zweiten Satz nach einem 156er-Finish von Andrew Gilding, gewann dann die nächsten vier und war im letzten Leg zwei Pfeile von einem Neun-Darter entfernt.',
    'Ross Smith schlug Gary Anderson 5:2. Anderson begann mit einer Reihe von 180ern, aber Smith ging mit 127 auf Doppel 8 in Führung, Anderson vergab danach fünf Satzdarts, und Smith machte es mit 152 perfekt. Ryan Joyce verlor den ersten Satz gegen Alan Soutar und gewann dann die nächsten fünf, also treffen im Halbfinale zwei Neulinge aufeinander.',
    'Ryan Joyce führte gegen Dave Chisnall 3:0 in Sätzen und hatte neun der ersten elf Legs gewonnen. Dann holte Chisnall drei Sätze in Folge und ging im Entscheidungssatz in Führung, aber Joyce hielt dagegen, gewann auf Doppel 10 und steht zum ersten Mal seit 2019 im Viertelfinale.',
    'Ross Smith, der Europameister, schlug Stephen Bunting 4:2, machte es mit 170 perfekt und steht in seinem ersten Viertelfinale. Luke Humphries schlug Jermaine Wattimena 4:1; beide warfen unterwegs ein 167er-Finish.',
    'Andrew Gilding und Martin Schindler teilten sich den ganzen Nachmittag die Sätze. Gilding vergab im sechsten Matchdarts, Schindler holte den Satz und erzwang einen Entscheidungssatz, in dem Gilding kein Leg mehr abgab. Es ist sein erstes Viertelfinale im Alexandra Palace.',
    'Alan Soutar lag gegen einen stark werfenden Cam Crabtree 1:3 in Sätzen zurück, gewann dann die letzten drei, mit einem Break per 111 im Entscheidungssatz, und steht in seinem ersten Viertelfinale. Gary Anderson schlug Daryl Gurney 4:0 und gab nur drei Legs ab; Gurney blieb nur ein 170er-Finish.',
    'Ryan Joyce führte gegen Michael van Gerwen 3:0 in Sätzen, dann kam Van Gerwen auf 3:2 heran. Im sechsten Satz vergab Joyce vier Matchdarts, behielt aber die Nerven und gewann 4:2, mit 88 in zwei Pfeilen. Van Gerwen ist raus, und Joyce spielt im Achtelfinale gegen Dave Chisnall.',
    'Rob Cross gewann seine ersten zehn Legs gegen Beau Greaves und führte 3:0 in Sätzen. Sie kämpfte sich mit einem 100er-Finish und dann 108 im Entscheidungsleg zurück, nachdem Cross einen Matchdart aufs Bull vergeben hatte, aber er gewann den sechsten Satz, ohne ein Leg abzugeben. Luke Littler schlug Cor Dekker 4:1, also heißt es an Neujahr Littler gegen Cross.',
  ],
};

export const WC_SOURCES: Array<[string, string]> = [
  [
    'Sky Sports: Luke Littler books Luke Humphries semi-final after beating Rob Cross in Alexandra Palace thriller',
    'https://www.skysports.com/darts/news/13629113/world-darts-championship-luke-littler-books-luke-humphries-semi-final-after-beating-rob-cross-in-alexandra-palace-thriller',
  ],
  [
    'Irish Examiner: Luke Humphries flies through Andrew Gilding challenge to reach semi-finals',
    'https://www.irishexaminer.com/sport/othersport/arid-41956339.html',
  ],
  [
    'Nacionale: Humphries won their world darts quarter-final 5-1',
    'https://www.nacionale.com/en/articles/andrew-gilding-luke-humphries-result-world-darts-championship-quarter-final',
  ],
  [
    'Sky Sports: Ross Smith hammers Gary Anderson as Ryan Joyce defeats Alan Soutar to reach semi-finals',
    'https://www.skysports.com/darts/news/13629061/world-darts-championship-ross-smith-hammers-gary-anderson-as-ryan-joyce-defeats-alan-soutar-to-reach-semi-finals',
  ],
  [
    'dartsnews.com: Gary Anderson’s World Championship dream shattered by Ross Smith',
    'https://dartsnews.com/pdc/live-world-darts-championship-first-semi-final-places-up-for-grabs-as-smith-anderson-headlines',
  ],
  [
    'ESPN: Ross Smith beats Gary Anderson to reach World Darts Championship semifinals',
    'https://www.espn.com/darts/story/_/id/50938476/ross-smith-gary-anderson-world-darts-championship',
  ],
  [
    'dartsnews.de: Joyce stoppt Chisnalls Mega-Comeback im WM-Krimi',
    'https://dartsnews.de/pdc/live-darts-wm-2027-humphries-bunting-und-smith-kampfen-um-die-letzten-viertelfinal-tickets-des-jahres',
  ],
  [
    'Sky Sports: Luke Humphries cruises through to quarter-finals as Ryan Joyce holds off epic Dave Chisnall comeback',
    'https://www.skysports.com/darts/news/13628630/world-darts-championship-luke-humphries-cruises-through-to-quarter-finals-as-ryan-joyce-holds-off-epic-dave-chisnall-comeback',
  ],
  [
    'Flashscore: Humphries outclasses Wattimena as Smith storms past Bunting',
    'https://flashscore.com/news/humphries-outclasses-wattimena-as-smith-storms-past-bunting-to-reach-quartersm/MRdXRQzS',
  ],
  [
    'ESPN: Luke Humphries eases past Jermaine Wattimena',
    'https://www.espn.com/darts/story/_/id/50923555/luke-humphries-jermaine-watna-world-darts-championship',
  ],
  [
    'SportsNewsIreland: Humphries, Anderson and Smith reach quarter-finals',
    'https://sportsnewsireland.com/other_sports/world-darts-championship-2027-humphries-anderson-and-smith-reach-quarter-finals',
  ],
  [
    'Flashscore: Anderson romps into Ally Pally quarters after Gilding and Soutar win marathons',
    'https://www.flashscore.co.uk/news/darts-pdc-world-championship-anderson-romps-into-ally-pally-quarters-after-gilding-and-soutar-win-marathons/2yFn0nqI/',
  ],
  [
    'dartn.de: Schindler unterliegt Gilding, Anderson erbarmungslos',
    'https://dartn.de/news/dart-wm-2027-schindler-unterliegt-gilding-anderson-erbarmungslos',
  ],
  [
    'Darts World: Anderson crushes Gurney to march into Ally Pally last eight',
    'https://dartsworld.com/2026/12/anderson-crushes-gurney-to-march-into-ally-pally-last-eight/',
  ],
  [
    'Sky Sports: Rob Cross ends Beau Greaves’ historic run and sets up Luke Littler quarter-final',
    'https://www.skysports.com/darts/news/13628352/world-darts-championship-rob-cross-ends-beau-greaves-historic-run-and-sets-up-luke-littler-quarter-final-at-alexandra-palace',
  ],
  [
    'Darts World: Littler sees off Dekker, Greaves departs in Cross defeat and MVG upset by Joyce',
    'https://dartsworld.com/2026/12/littler-sees-off-dekker-greaves-departs-in-cross-defeat-mvg-upset-by-joyce/',
  ],
  [
    'Darts Planet TV: Cross battles past Beau as Joyce sends MVG packing',
    'https://dartsplanet.tv/world-darts-championship-2027-day-16-cross-greaves-joyce-mvg/',
  ],
  [
    'Darts News: Cross ruins the script as Greaves falls and Van Gerwen crashes out',
    'https://dartsnews.com/pdc/live-world-darts-championship-terrific-tuesday-with-michael-van-gerwen-beau-greaves-and-luke-littler-all-in-action',
  ],
  [
    'Yahoo Sports (PA): Bunting sends Barney packing as Chisnall wins again',
    'https://sports.yahoo.com/general/articles/bunting-sends-barney-packing-chisnall-170400789.html',
  ],
  [
    'Head Topics: Bunting beats Van Barneveld 4-1 to reach the last 16',
    'https://uk.headtopics.com/news/world-darts-championship-stephen-bunting-dominates-raymond-91124921',
  ],
  [
    'bet365 News: Max Hopp 2-4 Dave Chisnall stats',
    'https://news.bet365.com/en-gb/article/max-hopp-2-4-dave-chisnall-stats/2026122915133437510',
  ],
  [
    'Flashscore: World Darts Championship day 16 live',
    'https://www.flashscore.co.uk/news/pdc-world-darts-championship-day-16-live-scores-highlights-updates/W2DwDXRE/',
  ],
  [
    'Sky Sports: Daryl Gurney stuns Gian van Veen as Luke Humphries and Ross Smith win in third round',
    'https://www.skysports.com/darts/news/13628094/world-darts-championship-daryl-gurney-stuns-gian-van-veen-as-luke-humphries-and-ross-smith-win-in-third-round',
  ],
  [
    'Dartscores: Gurney edges van Veen 4–3',
    'https://dartscores.co.uk/match-post/2026/pdc-world-darts-championship/last-32/gian-van-veen-vs-daryl-gurney-104627',
  ],
  [
    'Dartscores: Ross Smith beats Zonneveld 4–1',
    'https://dartscores.co.uk/match-post/2026/pdc-world-darts-championship/last-32/ross-smith-vs-niels-zonneveld-104644',
  ],
  [
    'Flashscore: Van Veen dumped out and Humphries sails through',
    'https://www.flashscoreusa.com/news/darts-pdc-world-championship-van-veen-dumped-out-of-world-darts-championship-and-humphries-sails-through/MVd52LcB/',
  ],
  [
    'Sky Sports: Archie Self sees debut ended by Andrew Gilding as Gary Anderson eases into last 16',
    'https://www.skysports.com/darts/news/13628042/world-darts-championship-archie-self-sees-debut-ended-by-andrew-gilding-as-gary-anderson-eases-into-last-16-at-alexandra-palace',
  ],
  [
    'Darts News: Gary Anderson recovers to thrash Justin Hood as Archie Self’s dream ends',
    'https://dartsnews.com/pdc/live-world-darts-championship-gary-anderson-v-justin-hood-and-17-year-old-archie-self-headline-monday-afternoon',
  ],
  [
    'Dartscores: Soutar beats Springer 4–1',
    'https://dartscores.co.uk/match-post/2026/pdc-world-darts-championship/last-32/alan-soutar-vs-niko-springer-104659',
  ],
  [
    'ESPN: Andrew Gilding ends Archie Self’s run with 4-2 win',
    'https://www.espn.com/darts/story/_/id/50900921/archie-self-world-darts-championship',
  ],
  [
    'Sky Sports: Greaves becomes first woman to reach fourth round',
    'https://www.skysports.com/darts/news/13627845/world-darts-championship-beau-greaves-continues-historic-run-and-becomes-first-woman-to-reach-fourth-round-at-alexandra-palace',
  ],
  [
    'Darts World: Greaves makes more history, Schindler nails the nine',
    'https://dartsworld.com/2026/12/greaves-makes-more-history-schindler-nails-the-nine-littlers-defence-goes-on/',
  ],
  [
    'Dartscores: Schindler beats Ratajski 4–2',
    'https://dartscores.co.uk/match-post/2026/pdc-world-darts-championship/last-32/martin-schindler-vs-krzysztof-ratajski-104620',
  ],
  [
    'Sport1: 9-Darter! Schindler schreibt deutsche WM-Geschichte',
    'https://www.sport1.de/news/darts-sport/pdc-darts-wm/2026/12/darts-wm-9-darter-schindler-schreibt-deutsche-wm-geschichte',
  ],
  [
    'ESPN: Schindler hits first World Championship nine-darter for two years',
    'https://www.espn.co.uk/darts/story/_/id/50893639/martin-schindler-nine-darter',
  ],
  [
    'PinkNews: Beau Greaves makes history in the last 16',
    'https://www.thepinknews.com/2026/12/27/beau-greaves-world-darts-championship-last-16/',
  ],
  [
    'Darts News: Rob Cross dazzles as Doets stunned by history-making Dekker',
    'https://dartsnews.com/pdc/live-world-darts-championship-rob-cross-and-kevin-doets-headline-as-third-round-action-begins',
  ],
  [
    'dartn.de: Doets scheitert an Dekker, Cross exzellent',
    'https://www.dartn.de/news/dart-wm-2027-doets-scheitert-an-dekker-cross-exzellent/',
  ],
  [
    'Sport1: Wattimena stoppt historischen Lauf und feiert Premiere',
    'https://www.sport1.de/news/darts-sport/pdc-darts-wm/2026/12/darts-wm-wattimena-stoppt-historischen-lauf-und-feiert-premiere',
  ],
  [
    'NOS: Wattimena voor het eerst naar achtste finales WK darts',
    'https://nos.nl/artikel/2645504-wattimena-voor-het-eerst-naar-achtste-finales-wk-darts-na-zege-op-gawlas',
  ],
  [
    'ran: Cor Dekker haut Kevin Doets raus, Cross macht kurzen Prozess',
    'https://ran.joyn.de/sports/darts/darts-wm/darts-wm-naechste-sensation-cor-dekker-haut-kevin-doets-raus-rob-cross-macht-kurzen-prozess-mit-callan-rydz-237941',
  ],
  [
    'Łączy Nas Dart: Dekker wyrzucił Doetsa z MŚ',
    'https://laczynasdart.pl/sensacja-w-ally-pally-dekker-wyrzucil-doetsa-z-ms',
  ],
  [
    'Sky Sports: Van Gerwen battles past Keane Barry as more seeds make shock exits',
    'https://skysports.com/darts/news/13627120/world-darts-championship-michael-van-gerwen-battles-past-keane-barry-as-more-seeds-make-shock-exits-at-alexandra-palace',
  ],
  [
    'Sky Sports: schedule, results and order of play',
    'https://www.skysports.com/darts/news/13622245/world-darts-championship-2027-schedule-fixtures-results-and-order-of-play-from-alexandra-palace-as-luke-littler-defends-title6',
  ],
  [
    'Darts News: Man-Lok Leung dumps Luke Woodhouse out, Soutar beats Raymond Smith',
    'https://dartsnews.com/pdc/live-world-darts-championship-raymond-smith-and-nitin-kumar-return-to-ally-pally-as-niko-springer-and-luke-woodhouse-headline',
  ],
  [
    'dartn.de: Springer in Runde drei, Leung schockt Woodhouse',
    'https://www.dartn.de/news/dart-wm-2027-springer-souveraen-in-runde-drei/',
  ],
  [
    'Sportschau: Niko Springer landet souveränen Sieg',
    'https://www.sportschau.de/darts/niko-springer-landet-spektakulaeren-sieg,spielbericht-darts-wm-niko-springer-ryuta-arihara-100.html',
  ],
  [
    'Darts News: Anderson and Van Barneveld give the old guard a night to savour',
    'https://dartsnews.com/pdc/world-darts-championship-gary-anderson-and-raymond-van-barneveld-give-darts-old-guard-a-night-to-savour-as-ross-smith-and-van-veen-make-statement-ally-pally-wins',
  ],
  [
    'Darts Planet TV: Anderson celebrates his birthday in style as Van Barneveld rolls back the years',
    'https://dartsplanet.tv/2027-world-darts-championship-day-12-gary-anderson/',
  ],
  [
    'Darts News: World Darts Championship 2026/27 draw, schedule and format',
    'https://dartsnews.com/pdc/pdc-world-darts-championship-202627-draw-schedule-field-history-format',
  ],
  [
    'Sky Sports: World Darts Championship 2026/27 dates',
    'https://www.skysports.com/darts/news/12040/13570429/world-darts-championship-2026-27-dates-confirmed-for-alexandra-palace-with-sunday-final-in-great-hall-for-first-time',
  ],
  [
    'Sky Sports: Clayton crashes out as Archie Self makes his debut',
    'https://www.skysports.com/darts/news/13624075/world-darts-championship-jonny-clayton-crashes-out-as-teenager-archie-self-makes-stunning-alexandra-palace-debut',
  ],
  [
    'Flashscore: Greaves beats Wade',
    'https://www.flashscore.com/news/greaves-crushes-wade-to-become-second-female-winner-at-world-darts-championship/6aO05S97/',
  ],
  [
    'Flashscore: Gawlas knocks Rock out as Doets stumbles through',
    'https://www.flashscore.com/news/darts-pdc-world-championship-gawlas-knocks-rock-out-of-world-darts-championship-as-doets-stumbles-through/SUIDnD9M/',
  ],
  [
    'Darts World: Gawlas sends Rock packing at the Palace',
    'https://dartsworld.com/2026/12/gawlas-sends-rock-packing-at-the-palace/',
  ],
  [
    'Flashscore: Humphries humbles Bates as Barney gets past Hayter',
    'https://www.flashscore.com/news/humphries-humbles-bates-as-barney-gets-past-hayter-at-alexandra-palace/xzDKwjee/',
  ],
  [
    'Darts News: World Darts Championship 2027 results, schedule and draw',
    'https://dartsnews.com/pdc/pdc-world-darts-championship-2027-results-schedule-draw-and-format',
  ],
  [
    'Darts World: Bunting sees off Sakai to make Ally Pally second round',
    'https://dartsworld.com/2026/12/bunting-sees-off-sakai-to-make-ally-pally-second-round/',
  ],
  [
    'NOS: Wisselvallige Van Duijvenbode wint op WK en treft Van Barneveld',
    'https://nos.nl/artikel/2644357-wisselvallige-van-duijvenbode-wint-op-wk-en-treft-van-barneveld-kosters-verliest-bij-debuut',
  ],
  [
    'dartn.de: Niko Springer siegt in der Verlängerung',
    'https://www.dartn.de/news/dart-wm-2027-niko-springer-siegt-in-der-verlaengerung/',
  ],
  [
    'Darts News: Price frozen out as Raymond Smith sends shockwaves through Ally Pally',
    'https://dartsnews.com/pdc/world-darts-championship-gerwyn-price-frozen-out-as-raymond-smith-sends-shockwaves-through-ally-pally-on-dramatic-thursday-night',
  ],
  [
    'dartn.de: Price scheitert sensationell, bitteres Aus für Krohne',
    'https://www.dartn.de/news/dart-wm-2027-price-scheitert-sensationell-bitteres-aus-fuer-krohne/',
  ],
  [
    'Dartfreakz: Wattimena eenvoudig door, Raymond Smith stunt tegen Price',
    'https://www.dartfreakz.nl/pdc2/pdc-wk-2027-wattimena-eenvoudig-door-raymond-smith-stunt-tegen-price',
  ],
  [
    'Sky Sports: Henry Coates knocks out two-time world champion Peter Wright',
    'https://www.skysports.com/darts/news/13625283/world-darts-championship-henry-coates-20-knocks-out-two-time-world-champion-peter-wright-with-sensational-display',
  ],
  [
    'Dartfreakz: Vandenbogaerde en Wright meteen uitgeschakeld',
    'https://www.dartfreakz.nl/pdc2/vrijdagmiddag-pdc-wk-2027-vandenbogaerde-en-wright-meteen-uitgeschakeld',
  ],
  [
    'Darts News: Wright unable to roll back the years as Coates impresses on debut',
    'https://dartsnews.com/pdc/live-world-darts-championship-peter-wright-fighting-for-his-future-as-henry-coates-eyes-major-upset',
  ],
  [
    'dartn.de: Weber gibt 2:0-Führung noch aus der Hand',
    'https://www.dartn.de/news/dart-wm-2027-weber-gibt-20-fuehrung-noch-aus-der-hand/',
  ],
  [
    'Volksstimme: Schindler schafft erste Hürde bei Darts-WM',
    'https://www.volksstimme.de/panorama/nach-fehlstart-schindler-schafft-erste-hurde-bei-darts-wm-4376755',
  ],
  [
    'Dave: Littler will face Sevada in round two (Sunday order of play)',
    'https://dave.sport/news/luke-littler-round-two-schedule/',
  ],
  [
    'Sky Sports: Van Gerwen beats Marques, Sherrock loses to Barry',
    'https://www.skysports.com/darts/news/13625346/world-darts-championship-michael-van-gerwen-beats-jose-marques-to-reach-second-round-as-fallon-sherrock-loses-to-keane-barry',
  ],
  [
    'dartn.de: Barry verhindert Sherrock-Comeback, Van Gerwen ohne Satzverlust',
    'https://www.dartn.de/news/dart-wm-2027-barry-verhindert-sherrock-comeback-van-gerwen-ohne-satzverlust/',
  ],
  [
    'Dartfreakz: Van Gerwen piekt op juiste momenten, Barry wint op Ierse avond',
    'https://www.dartfreakz.nl/pdc2/pdc-wk-avond-8-van-gerwen-piekt-op-juiste-momenten-barry-wint-op-ierse-avond',
  ],
  [
    "dartsnews.de: Crabtree schlägt Mansell, O'Connor, Barry und Van Gerwen weiter",
    'https://dartsnews.de/pdc/darts-wm-2027-cam-crabtree-schlagt-mickey-mansell-mit-3-0-keane-barry-und-michael-van-gerwen-ebenso-souveran-in-runde-zwei',
  ],
  [
    'Dartfreakz: Noppert ontsnapt tegen Canadees, Veenstra verslikt zich weer in Aziaat',
    'https://dartfreakz.nl/pdc2/pdc-wk-middag-9-noppert-ontsnapt-tegen-canadees-veenstra-verslikt-zich-weer-in-aziaat',
  ],
  [
    'dartn.de: Leung begeistert, Noppert müht sich',
    'https://www.dartn.de/news/dart-wm-2027-leung-begeistert-noppert-mueht-sich/',
  ],
  [
    'NOS (via Kiosk): Noppert door na moeizame zege op Hall, nu tegen Hood',
    'https://kiosknews.app/article/82e78f8d06a4fdc6',
  ],
  [
    'Dartfreakz: Van Schie strijdend ten onder tegen Aspinall, De Decker verslikt zich in Kumar',
    'https://www.dartfreakz.nl/pdc2/pdc-wk-avond-9-van-schie-strijdend-ten-onder-tegen-ontketende-aspinall-de-decker-verslikt-zich-in-kumar',
  ],
  [
    'Dartsnieuws: WK Darts 2027, uitslagen en speelschema',
    'https://dartsnieuws.com/pdc/wk-darts-2027-uitslagen-speelschema-format-loting-en-programma-per-dag',
  ],
  [
    'Sky Sports: World Darts Championship 2027 schedule, results and order of play',
    'https://www.skysports.com/darts/news/13622245/world-darts-championship-2027-schedule-fixtures-results-and-order-of-play-from-alexandra-palace-as-luke-littler-defends-title',
  ],
  [
    'Nemzeti Sport: first-round results and second-round draw',
    'https://www.nemzetisport.hu/egyeb-egyeni/2026/12/aspinall-jo-jatekkal-gyozott-az-indiai-kumar-is-tovabbjutott-a-darts-vb-n',
  ],
  [
    'dartn.de: Williams besiegt Cullen klar, auch Gilding weiter',
    'https://www.dartn.de/news/dart-wm-2027-williams-besiegt-cullen-klar-auch-gilding-weiter/',
  ],
  [
    'Darts News: Williams dazzles against Cullen as Drayton continues to impress',
    'https://dartsnews.com/pdc/live-world-darts-championship-joe-cullen-v-showman-scott-williams-headlines-start-to-second-round',
  ],
  [
    'Darts World: Williams whitewashes Cullen, Drayton\'s dream run continues',
    'https://dartsworld.com/2026/12/williams-whitewashes-cullen-draytons-dream-run-continues/',
  ],
  [
    'NOS: Dekker door naar derde ronde, De Graaf uitgeschakeld',
    'https://nos.nl/liveblog/2644761-dekker-door-naar-derde-ronde-de-graaf-uitgeschakeld-nederlanders-vanavond-in-actie',
  ],
  [
    'Yahoo Sports: Scratch golfer Drayton reaches third round on debut',
    'https://sports.yahoo.com/general/articles/scratch-golfer-drayton-reaches-third-161735167.html',
  ],
  [
    'Alexandra Palace: World Darts Championship schedule and draw',
    'https://www.alexandrapalace.com/blog/all-you-need-to-know-world-darts-championship/',
  ],
  [
    'Dartfreakz: Spectaculaire zondagavond, Doets, Wattimena, Littler en Greaves door',
    'https://www.dartfreakz.nl/pdc2/spectaculaire-zondagavond-pdc-wk-2027-doets-wattimena-littler-en-greaves-naar-ronde-twee',
  ],
  [
    'dartn.de: Greaves schlägt Clemens mit 9 Legs in Folge',
    'https://www.dartn.de/news/dart-wm-2027-greaves-schlaegt-clemens-mit-9-legs-in-folge/',
  ],
  [
    'Sky Sports: Greaves delivers epic comeback win as Littler breezes through',
    'https://www.skysports.com/darts/news/13626166/world-darts-championship-beau-greaves-delivers-epic-comeback-win-as-luke-littler-breezes-through-at-alexandra-palace',
  ],
  [
    'NOS: Wattimena wint na onenigheid met Evans, historische zege Greaves',
    'https://nos.nl/liveblog/2644761-wattimena-wint-na-onenigheid-met-evans-doets-wint-historische-zege-greaves',
  ],
  [
    'Darts Actueel: Greaves imponeert, Littler eenvoudig langs Sevada',
    'https://www.dartsactueel.nl/beau-greaves-imponeert-luke-littler-kinderlijk-eenvoudig-langs-adam-sevada/',
  ],
  [
    'dartn.de: Cross zu stark für Pietreczko',
    'https://dartn.de/news/dart-wm-2027-cross-zu-stark-fuer-pietreczko',
  ],
  [
    'Darts World: Cross bosses meeting with Pietreczko to make last 32',
    'https://dartsworld.com/2026/12/cross-bosses-meeting-with-pietreczko-to-make-last-32/',
  ],
  [
    "Darts News: Rydz beats Aspinall as 17-year-old Archie Self wins five-set thriller",
    'https://dartsnews.com/pdc/world-darts-championship-two-days-after-career-best-display-nathan-aspinall-falls-to-callan-rydz-as-17-year-old-archie-self-wins-five-set-thriller',
  ],
  [
    "Dave: World Darts Championship day 11 review",
    'https://dave.sport/news/world-darts-championship-monday-review/',
  ],
  [
    "Dave: Nathan Aspinall v Callan Rydz result",
    'https://dave.sport/news/nathan-aspinall-callan-rydz-result/',
  ],
  [
    "Dave: Archie Self beats Joe Hunt 3-2",
    'https://dave.sport/news/archie-self-joe-hunt-result/',
  ],
  [
    "Dartfreakz: Rydz stunt tegen Aspinall; ook Humphries, Schindler en Self door",
    'https://www.dartfreakz.nl/pdc2/maandagavond-pdc-wk-2027-rydz-stunt-tegen-aspinall-ook-humphries-schindler-en-self-door',
  ],
  [
    "dartn.de: Schindler erreicht die dritte Runde",
    'https://www.dartn.de/news/dart-wm-2027-schindler-erreicht-die-dritte-runde/',
  ],
  [
    "ORF Sport: Youngster Self setzt Siegeszug fort",
    'https://sport.orf.at/stories/3166565',
  ],
  [
    'ORF Sport: Suljovic gibt Sieg gegen Gurney aus der Hand',
    'https://sport.orf.at/stories/3166582/',
  ],
  [
    'Yahoo Sports: Hood sees off Noppert again to reach third round',
    'https://sports.yahoo.com/general/articles/hood-sees-off-noppert-again-165812932.html',
  ],
  [
    'kicker: 0:3 gegen Bunting, Wenig verabschiedet sich von der Darts-WM',
    'https://kicker.de/0-3-gegen-bunting-wenig-verabschiedet-sich-von-der-darts-wm-1283687/artikel',
  ],
];
