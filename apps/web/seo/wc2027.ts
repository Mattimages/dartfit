/**
 * The 2027 World Darts Championship (Alexandra Palace, 11 Dec 2026 – 3 Jan 2027): the data behind
 * the WC page (./wc.ts). A scheduled task updates this file after every session:
 *   1. fill in `score` (sets) and `avg` (three-dart averages) for each match just played,
 *   2. add the order of play of the next sessions once it is published (`SESSIONS`),
 *   3. rewrite `LATEST` (40–60 words per language; the guide test checks it) and `STORIES`,
 *   4. bump `WC_UPDATED` (the page's date and its sitemap lastmod).
 * Only results confirmed by a source in `WC_SOURCES`; names as the PDC writes them.
 */
import type { Lang } from './types';

export const WC_UPDATED = '2026-12-17';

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
      m('Bradley Brooks', 'Paul Krohne'),
      m('Jermaine Wattimena', 'Jesus Salate'),
      m('Gerwyn Price', 'Raymond Smith'),
      m('Ricky Evans', 'Darryl Pilgrim'),
    ],
  },
  {
    date: '2026-12-18', slot: 'aft', round: 'R1',
    matches: [
      m('Brendan Dolan', 'Ryuta Arihara'),
      m('Ryan Joyce', 'Leon Weber'),
      m('Peter Wright', 'Henry Coates'),
      m('Martin Schindler', 'Mario Vandenbogaerde'),
    ],
  },
  {
    date: '2026-12-18', slot: 'eve', round: 'R1',
    matches: [
      m('Mickey Mansell', 'Cam Crabtree'),
      m('Keane Barry', 'Fallon Sherrock'),
      m('Michael van Gerwen', 'Jose Marques'),
      m("William O'Connor", 'Lihao Wen'),
    ],
  },
  {
    date: '2026-12-19', slot: 'aft', round: 'R1',
    matches: [
      m('Richard Veenstra', 'Man Lok Leung'),
      m('Dave Chisnall', 'Lisa Ashton'),
      m('Krzysztof Ratajski', 'Jim Long'),
      m('Danny Noppert', 'Brayden Hall'),
    ],
  },
  {
    date: '2026-12-19', slot: 'eve', round: 'R1',
    matches: [
      m('Mike De Decker', 'Nitin Kumar'),
      m('Ricardo Pietreczko', 'Daniel Klose'),
      m('Nathan Aspinall', 'Jimmy van Schie'),
      m('Luke Woodhouse', 'Ben Robb'),
    ],
  },
];

/** The latest news, 40–60 words per language: the answer the "so far" section opens with. */
export const LATEST: Record<Lang, string> = {
  en: 'After the first session of day seven, 44 of the 64 first-round matches are done and five seeds are out: Menzies, Dobey, Clayton, Wade and Rock. Stephen Bunting beat Motomu Sakai 3-0, and Dirk van Duijvenbode set up an all-Dutch match with Raymond van Barneveld. Tonight third seed Gerwyn Price faces Raymond Smith.',
  nl: 'Na de middagsessie van dag zeven zijn 44 van de 64 eersterondepartijen gespeeld en liggen vijf geplaatste spelers eruit: Menzies, Dobey, Clayton, Wade en Rock. Stephen Bunting won met 3-0 van Motomu Sakai, en Dirk van Duijvenbode treft na 3-1 tegen Van Staden Raymond van Barneveld. Vanavond speelt de als derde geplaatste Gerwyn Price tegen Raymond Smith.',
  de: 'Nach der Nachmittagssession von Tag sieben sind 44 der 64 Erstrundenspiele gespielt, und fünf Gesetzte sind raus: Menzies, Dobey, Clayton, Wade und Rock. Stephen Bunting schlug Motomu Sakai 3:0, und Dirk van Duijvenbode trifft nach einem 3:1 gegen Van Staden auf Raymond van Barneveld. Am Abend spielt der an drei gesetzte Gerwyn Price gegen Raymond Smith.',
};

/** The stories of the tournament so far, newest first. */
export const STORIES: Record<Lang, string[]> = {
  en: [
    'Thu 17 Dec: Ritchie Edhouse lost the first set to Darius Labanauskas, then won nine legs in a row to win 3-1. His 92.25 average was the best of the afternoon.',
    'Thu 17 Dec: Dirk van Duijvenbode beat debutant Rudie van Staden 3-1 with finishes of 120, 105 and 129 and meets Raymond van Barneveld next. Stephen Bunting beat Motomu Sakai 3-0 and plays Lukas Wenig.',
    'Wed 16 Dec: at his third World Championship, Niko Springer won his first match at Ally Pally, coming from 2-1 down to beat Tom Bissell 3-2 and taking the deciding set 5-3 in legs (91.25 average to 84.55).',
    'Wed 16 Dec: Raymond van Barneveld, 59, beat Gemma Hayter 3-1 to end a run of seven lost televised matches. Hayter took the second set with a 135 checkout, then lost the next six legs.',
    'Wed 16 Dec: Adam Gawlas beat 13th seed Josh Rock 3-1, averaging 89.90 to 86.97 and hitting six 180s to three. Rock is the fifth seed to go out in round one.',
    'Wed 16 Dec: Rob Owen averaged 104.01 in a 3-0 win over David Cameron, with five 180s and a 156 checkout, the second-best average so far. He meets seventh seed Ross Smith next.',
    'Tue 15 Dec: Joe Hunt, ranked in the eighties and playing his first World Championship, beat fifth seed Jonny Clayton 3-2. Archie Self, 17, beat Cristo Reyes 3-1, so the two debutants meet in round two.',
    'Tue 15 Dec: Ryan Searle and Tom Sykes threw 21 maximums between them, a first-round record. Searle won 3-2 in a sudden-death leg, checking out 81 on the bull.',
    'Mon 14 Dec: Michael Smith averaged 105.98 against Brody Klinge, the best average so far.',
  ],
  nl: [
    'Do 17 dec: Ritchie Edhouse verloor de eerste set van Darius Labanauskas, won daarna negen legs op rij en ging met 3-1 door. Zijn 92,25 gemiddeld was het beste van de middag.',
    'Do 17 dec: Dirk van Duijvenbode versloeg debutant Rudie van Staden met 3-1, met finishes van 120, 105 en 129, en treft nu Raymond van Barneveld. Stephen Bunting won met 3-0 van Motomu Sakai en speelt tegen Lukas Wenig.',
    'Wo 16 dec: Niko Springer won bij zijn derde WK zijn eerste partij op Ally Pally. Hij kwam terug van 2-1 achter, versloeg Tom Bissell met 3-2 en won de beslissende set met 5-3 in legs (91,25 tegen 84,55 gemiddeld).',
    'Wo 16 dec: de 59-jarige Raymond van Barneveld versloeg Gemma Hayter met 3-1 en maakte zo een eind aan een reeks van zeven verloren tv-partijen. Hayter won de tweede set met een finish van 135, maar verloor daarna zes legs op rij.',
    'Wo 16 dec: Adam Gawlas versloeg de als dertiende geplaatste Josh Rock met 3-1, met 89,90 tegen 86,97 gemiddeld en zes keer 180 tegen drie. Rock is de vijfde geplaatste speler die in de eerste ronde sneuvelt.',
    'Wo 16 dec: Rob Owen gooide 104,01 gemiddeld bij 3-0 tegen David Cameron, met vijf keer 180 en een finish van 156, het op één na hoogste gemiddelde tot nu toe. Hij treft nu de als zevende geplaatste Ross Smith.',
    'Di 15 dec: Joe Hunt, nummer tachtig-zoveel van de wereld en debutant op het WK, versloeg de als vijfde geplaatste Jonny Clayton met 3-2. De 17-jarige Archie Self won met 3-1 van Cristo Reyes, dus de twee debutanten treffen elkaar in de tweede ronde.',
    'Di 15 dec: Ryan Searle en Tom Sykes gooiden samen 21 keer 180, een record voor de eerste ronde. Searle won met 3-2 in een sudden-death-leg, met 81 uit op de bull.',
    'Ma 14 dec: Michael Smith gooide 105,98 gemiddeld tegen Brody Klinge, het hoogste gemiddelde tot nu toe.',
  ],
  de: [
    'Do 17. Dez.: Ritchie Edhouse verlor den ersten Satz gegen Darius Labanauskas, gewann dann neun Legs in Folge und siegte 3:1. Sein Schnitt von 92,25 war der beste des Nachmittags.',
    'Do 17. Dez.: Dirk van Duijvenbode schlug Debütant Rudie van Staden 3:1, mit Finishes von 120, 105 und 129, und trifft nun auf Raymond van Barneveld. Stephen Bunting schlug Motomu Sakai 3:0 und spielt gegen Lukas Wenig.',
    'Mi 16. Dez.: Bei seiner dritten WM gewann Niko Springer sein erstes Spiel im Ally Pally. Er drehte ein 1:2 gegen Tom Bissell zum 3:2 und holte den Entscheidungssatz mit 5:3 Legs (Schnitt 91,25 zu 84,55).',
    'Mi 16. Dez.: Der 59-jährige Raymond van Barneveld schlug Gemma Hayter 3:1 und beendete eine Serie von sieben verlorenen TV-Spielen. Hayter holte den zweiten Satz mit einem 135er-Finish, verlor dann aber sechs Legs in Folge.',
    'Mi 16. Dez.: Adam Gawlas schlug den an 13 gesetzten Josh Rock 3:1, mit einem Schnitt von 89,90 zu 86,97 und sechs 180ern zu drei. Rock ist der fünfte Gesetzte, der in Runde eins ausscheidet.',
    'Mi 16. Dez.: Rob Owen spielte beim 3:0 gegen David Cameron einen Schnitt von 104,01, mit fünf 180ern und einem 156er-Finish, der zweitbeste Schnitt bisher. Als Nächstes trifft er auf den an sieben gesetzten Ross Smith.',
    'Di 15. Dez.: Joe Hunt, in der Weltrangliste in den Achtzigern und zum ersten Mal bei der WM, schlug den an fünf gesetzten Jonny Clayton 3:2. Der 17-jährige Archie Self gewann 3:1 gegen Cristo Reyes, die beiden Debütanten treffen in Runde zwei aufeinander.',
    'Di 15. Dez.: Ryan Searle und Tom Sykes warfen zusammen 21 Mal die 180, ein Rekord für die erste Runde. Searle gewann 3:2 im Sudden-Death-Leg, mit 81 Rest auf dem Bull gecheckt.',
    'Mo 14. Dez.: Michael Smith spielte gegen Brody Klinge einen Schnitt von 105,98, den besten bisher.',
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
];
