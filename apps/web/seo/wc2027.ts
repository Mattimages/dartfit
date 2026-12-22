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

export const WC_UPDATED = '2026-12-22';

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
      m('Dirk van Duijvenbode', 'Raymond van Barneveld'),
      m('Gary Anderson', 'Michael Smith'),
      m('Gian van Veen', 'Henry Coates'),
      m('Ross Smith', 'Rob Owen'),
    ],
  },
  {
    date: '2026-12-23', slot: 'aft', round: 'R2',
    matches: [
      m('Niko Springer', 'Ryuta Arihara'),
      m('Ryan Joyce', 'Nitin Kumar'),
      m('Raymond Smith', 'Alan Soutar'),
      m('Luke Woodhouse', 'Man Lok Leung'),
    ],
  },
  {
    date: '2026-12-23', slot: 'eve', round: 'R2',
    matches: [
      m('Wessel Nijman', 'Max Hopp'),
      m('Ryan Searle', 'Cam Crabtree'),
      m('Michael van Gerwen', 'Keane Barry'),
      m('Damon Heta', 'Dave Chisnall'),
    ],
  },
];

/** The latest news, 40–60 words per language: the answer the "so far" section opens with. */
export const LATEST: Record<Lang, string> = {
  en: 'The second round is nearly done, and Tuesday afternoon cost another seed. Justin Hood, at his first World Championship, beat Danny Noppert. Daryl Gurney came back from two sets down against Mensur Suljovic, and Stephen Bunting lost just one leg against Lukas Wenig. Tonight Gian van Veen meets Henry Coates, and Gary Anderson takes on Michael Smith.',
  nl: 'De tweede ronde is bijna klaar, en dinsdagmiddag kostte weer een geplaatste speler. Justin Hood, op zijn eerste WK, won van Danny Noppert. Daryl Gurney kwam tegen Mensur Suljovic terug van twee sets achter, en Stephen Bunting gaf tegen Lukas Wenig maar één leg weg. Vanavond speelt Gian van Veen tegen Henry Coates, en Gary Anderson tegen Michael Smith.',
  de: 'Die zweite Runde ist fast vorbei, und der Dienstagnachmittag kostete einen weiteren gesetzten Spieler. Justin Hood, bei seiner ersten WM, schlug Danny Noppert. Daryl Gurney lag gegen Mensur Suljovic zwei Sätze zurück und siegte, und Stephen Bunting gab gegen Lukas Wenig nur ein Leg ab. Heute Abend trifft Gian van Veen auf Henry Coates, und Gary Anderson auf Michael Smith.',
};

/** The stories of the tournament so far, newest first. */
export const STORIES: Record<Lang, string[]> = {
  en: [
    'Justin Hood is playing his first World Championship, and he’s already in the third round. He beat Danny Noppert, who now hasn’t got past the second round four years in a row. Hood meets the winner of Gary Anderson and Michael Smith next.',
    'Daryl Gurney was two sets down against Mensur Suljovic and looked on his way out. Then he won three sets in a row and finished the match with a 104. In round three he gets Gian van Veen or Henry Coates.',
    'Callan Rydz sent Nathan Aspinall home on Monday, even though Aspinall had been in superb form two days earlier. He actually scored better this time too, but Rydz took his chances when it mattered. Rob Cross is waiting for him now.',
    'Archie Self is 17, and he’s in the third round. He was a set behind twice against Joe Hunt and still won, in a tie-break in the final set. Only Luke Littler was younger when he got this far.',
    'Luke Humphries didn’t drop a set against Bradley Brooks, though it could have gone differently. Brooks had nine darts to win the second set and missed them all. In round three Humphries meets Ritchie Edhouse.',
  ],
  nl: [
    'Justin Hood speelt zijn eerste WK en staat nu al in de derde ronde. Hij won van Danny Noppert, die voor het vierde jaar op rij niet verder komt dan de tweede ronde. Hood treft nu de winnaar van Gary Anderson tegen Michael Smith.',
    'Daryl Gurney stond twee sets achter tegen Mensur Suljovic en leek naar huis te gaan. Daarna won hij drie sets op rij en maakte hij de wedstrijd uit met 104. In de derde ronde wacht Gian van Veen of Henry Coates.',
    'Callan Rydz stuurde Nathan Aspinall maandag naar huis, terwijl Aspinall twee dagen eerder nog in topvorm was. Ook nu scoorde hij beter, maar Rydz pakte zijn kansen op de momenten dat het telde. Rob Cross wacht hem nu op.',
    'Archie Self is 17 en staat in de derde ronde. Tegen Joe Hunt stond hij twee keer een set achter en toch won hij, in een tiebreak in de laatste set. Alleen Luke Littler was jonger toen hij zo ver kwam.',
    'Luke Humphries verloor geen set tegen Bradley Brooks, al had het anders kunnen lopen. Brooks kreeg negen pijlen om de tweede set te winnen en miste ze allemaal. In de derde ronde speelt Humphries tegen Ritchie Edhouse.',
  ],
  de: [
    'Justin Hood spielt seine erste WM und steht schon in der dritten Runde. Er schlug Danny Noppert, der damit zum vierten Mal in Folge in der zweiten Runde scheitert. Als Nächstes wartet der Sieger aus Gary Anderson gegen Michael Smith.',
    'Daryl Gurney lag gegen Mensur Suljovic zwei Sätze zurück und schien schon draußen. Dann gewann er drei Sätze am Stück und machte das Match mit einer 104 zu. In Runde drei wartet Gian van Veen oder Henry Coates.',
    'Callan Rydz schickte Nathan Aspinall am Montag nach Hause, dabei war Aspinall zwei Tage zuvor noch in Topform gewesen. Auch diesmal punktete er besser, aber Rydz nutzte seine Chancen, als es darauf ankam. Jetzt wartet Rob Cross auf ihn.',
    'Archie Self ist 17 und steht in der dritten Runde. Gegen Joe Hunt lag er zweimal einen Satz zurück und gewann trotzdem, im Tiebreak des letzten Satzes. Nur Luke Littler war jünger, als er so weit kam.',
    'Luke Humphries gab gegen Bradley Brooks keinen Satz ab, dabei hätte es auch anders laufen können. Brooks hatte neun Darts zum Gewinn des zweiten Satzes und verfehlte mit allen. In Runde drei trifft Humphries auf Ritchie Edhouse.',
  ],
};

export const WC_SOURCES: Array<[string, string]> = [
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
