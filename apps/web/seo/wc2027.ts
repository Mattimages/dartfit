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

export const WC_UPDATED = '2026-12-21';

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
      m('Martin Schindler', 'Karel Sedlacek'),
      m('Joe Hunt', 'Archie Self'),
      m('Luke Humphries', 'Bradley Brooks'),
      m('Nathan Aspinall', 'Callan Rydz'),
    ],
  },
  {
    date: '2026-12-22', slot: 'aft', round: 'R2',
    matches: [
      m('Daryl Gurney', 'Mensur Suljovic'),
      m('Niels Zonneveld', 'Paolo Nebrida'),
      m('Danny Noppert', 'Justin Hood'),
      m('Stephen Bunting', 'Lukas Wenig'),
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
  en: 'Twelve of the 32 second-round matches are done, and 24 seeds are still in. On Monday afternoon Ritchie Edhouse knocked out 29th seed William O\'Connor 3-2 with a 116 finish in the deciding set, while Rob Cross beat Ricardo Pietreczko 3-0. Adam Gawlas is the first Czech in round three. Luke Humphries plays Bradley Brooks tonight.',
  nl: 'Twaalf van de 32 partijen in de tweede ronde zijn gespeeld, en 24 geplaatste spelers doen nog mee. Maandagmiddag schakelde Ritchie Edhouse de als 29e geplaatste William O\'Connor met 3-2 uit, met 116 uit in de laatste set. Rob Cross versloeg Ricardo Pietreczko met 3-0 en Adam Gawlas is de eerste Tsjech in de derde ronde. Vanavond speelt Luke Humphries.',
  de: 'Zwölf der 32 Spiele der zweiten Runde sind gespielt, und 24 Gesetzte sind noch dabei. Am Montagnachmittag warf Ritchie Edhouse den an 29 gesetzten William O\'Connor mit einem 116er-Finish im Entscheidungssatz 3:2 raus, und Rob Cross schlug Ricardo Pietreczko 3:0. Adam Gawlas steht als erster Tscheche in Runde drei. Heute Abend spielt Luke Humphries gegen Bradley Brooks.',
};

/** The stories of the tournament so far, newest first. */
export const STORIES: Record<Lang, string[]> = {
  en: [
    "Mon 21 Dec: 24th seed Rob Cross beat Ricardo Pietreczko 3-0, winning the first two sets in deciding legs. He averaged 98.36 to 88.47 with five maximums, but hit only nine of his 29 darts at a double, and Pietreczko survived three match darts before Cross closed it out. Cross meets Nathan Aspinall or Callan Rydz next.",
    "Mon 21 Dec: Adam Gawlas, who knocked out Josh Rock in round one, beat Charlie Manby 3-1 and is the first Czech player in the third round. The averages were close, 94.95 to 94.38, and Gawlas had a 121 checkout. He meets Jermaine Wattimena next.",
    "Mon 21 Dec: 21st seed Krzysztof Ratajski beat Christian Perez 3-1 and averaged 93.76 to 84.28. He won the first set without Perez getting a dart at a double, then needed deciding legs to take the third and fourth sets.",
    "Mon 21 Dec: Ritchie Edhouse knocked out 29th seed William O'Connor 3-2 and reached the third round for the first time. O'Connor opened the day with six perfect darts, but Edhouse won the deciding set with a 116 finish. The averages were almost level, 95.48 to 95.21.",
    'Sun 20 Dec: 20th seed Jermaine Wattimena beat Ricky Evans 3-0. All three sets went to a deciding leg, and Evans missed a set dart in each of them. In the second set Wattimena complained about a spectator, the crowd booed him and Evans applauded sarcastically. The averages were close, 89.56 to 88.19. Wattimena meets Adam Gawlas or Charlie Manby next.',
    'Sun 20 Dec: Luke Littler beat Adam Sevada 3-0 and won nine of the 11 legs, starting with an 11-darter. He averaged 96.09 to 87.84, although his scoring dipped in a scrappy third set, in which Sevada missed a set dart at double 10. The defending champion meets Scott Williams in round three.',
    'Sun 20 Dec: Beau Greaves was 2-0 down in sets against Gabriel Clemens, then won nine legs in a row to win 3-2. She averaged 97.88 to 89.59 and had checkouts of 120 and 112. Greaves is the second woman to reach the third round, after Fallon Sherrock, and she meets debutant Jack Drayton next.',
    'Sun 20 Dec: 17th seed Kevin Doets beat Connor Scutt 3-1 with a 100.30 average to 94.03 and 13 maximums. In the second set he hit eight perfect darts but missed double 12 for a nine-darter, and Scutt took that set. Doets meets Cor Dekker in round three.',
  ],
  nl: [
    "Ma 21 dec: de als 24e geplaatste Rob Cross versloeg Ricardo Pietreczko met 3-0 en won de eerste twee sets in een beslissende leg. Hij gooide 98,36 tegen 88,47 gemiddeld en vijf keer 180, maar raakte maar negen van zijn 29 pijlen op een dubbel, en Pietreczko overleefde drie matchpijlen voordat Cross het afmaakte. Cross treft nu Nathan Aspinall of Callan Rydz.",
    "Ma 21 dec: Adam Gawlas, die in de eerste ronde Josh Rock uitschakelde, versloeg Charlie Manby met 3-1 en is de eerste Tsjech in de derde ronde. De gemiddelden lagen dicht bij elkaar, 94,95 tegen 94,38, en Gawlas had een finish van 121. Hij treft nu Jermaine Wattimena.",
    "Ma 21 dec: de als 21e geplaatste Krzysztof Ratajski versloeg Christian Perez met 3-1, met 93,76 tegen 84,28 gemiddeld. De eerste set won hij zonder dat Perez één pijl op een dubbel kreeg, daarna had hij voor de derde en vierde set een beslissende leg nodig.",
    "Ma 21 dec: Ritchie Edhouse schakelde de als 29e geplaatste William O'Connor met 3-2 uit en staat voor het eerst in de derde ronde. O'Connor opende de dag met zes perfecte pijlen, maar Edhouse won de beslissende set met een finish van 116. De gemiddelden waren bijna gelijk, 95,48 tegen 95,21.",
    'Zo 20 dec: de als twintigste geplaatste Jermaine Wattimena versloeg Ricky Evans met 3-0. Alle drie de sets gingen naar een beslissende leg, en Evans miste in elk ervan een setpijl. In de tweede set klaagde Wattimena over een toeschouwer, het publiek floot hem uit en Evans applaudisseerde sarcastisch. De gemiddelden lagen dicht bij elkaar, 89,56 tegen 88,19. Wattimena treft nu Adam Gawlas of Charlie Manby.',
    'Zo 20 dec: Luke Littler versloeg Adam Sevada met 3-0 en won negen van de elf legs, te beginnen met een 11-darter. Hij gooide 96,09 tegen 87,84 gemiddeld, al zakte zijn scoren in een rommelige derde set, waarin Sevada een setpijl op dubbel 10 miste. De titelverdediger treft in de derde ronde Scott Williams.',
    'Zo 20 dec: Beau Greaves stond met 0-2 in sets achter tegen Gabriel Clemens, maar won daarna negen legs op rij en de partij met 3-2. Ze gooide 97,88 tegen 89,59 gemiddeld en finishte 120 en 112. Greaves is na Fallon Sherrock de tweede vrouw in de derde ronde en treft nu debutant Jack Drayton.',
    'Zo 20 dec: de als zeventiende geplaatste Kevin Doets versloeg Connor Scutt met 3-1, met 100,30 tegen 94,03 gemiddeld en dertien keer 180. In de tweede set gooide hij acht perfecte pijlen, maar hij miste dubbel 12 voor een negendarter, en Scutt won die set. Doets treft in de derde ronde Cor Dekker.',
  ],
  de: [
    "Mo 21. Dez.: Der an 24 gesetzte Rob Cross schlug Ricardo Pietreczko 3:0 und gewann die ersten beiden Sätze im Entscheidungsleg. Er spielte einen Schnitt von 98,36 zu 88,47 mit fünf Maximums, traf aber nur neun seiner 29 Darts auf ein Doppel, und Pietreczko überstand drei Matchdarts, bevor Cross es zu Ende brachte. Cross trifft nun auf Nathan Aspinall oder Callan Rydz.",
    "Mo 21. Dez.: Adam Gawlas, der in Runde eins Josh Rock rauswarf, schlug Charlie Manby 3:1 und steht als erster Tscheche in der dritten Runde. Die Schnitte lagen nah beieinander, 94,95 zu 94,38, und Gawlas checkte 121 Punkte. Er trifft nun auf Jermaine Wattimena.",
    "Mo 21. Dez.: Der an 21 gesetzte Krzysztof Ratajski schlug Christian Perez 3:1, mit einem Schnitt von 93,76 zu 84,28. Den ersten Satz gewann er, ohne dass Perez einen Dart auf ein Doppel bekam, danach brauchte er für den dritten und vierten Satz jeweils das Entscheidungsleg.",
    "Mo 21. Dez.: Ritchie Edhouse warf den an 29 gesetzten William O'Connor 3:2 raus und steht zum ersten Mal in der dritten Runde. O'Connor eröffnete den Tag mit sechs perfekten Darts, doch Edhouse gewann den Entscheidungssatz mit einem 116er-Finish. Die Schnitte waren fast gleich, 95,48 zu 95,21.",
    'So 20. Dez.: Der an 20 gesetzte Jermaine Wattimena schlug Ricky Evans 3:0. Alle drei Sätze gingen ins Entscheidungsleg, und Evans vergab in jedem einen Satzdart. Im zweiten Satz beschwerte sich Wattimena über einen Zuschauer, das Publikum pfiff ihn aus, und Evans applaudierte ironisch. Die Schnitte lagen nah beieinander, 89,56 zu 88,19. Wattimena trifft nun auf Adam Gawlas oder Charlie Manby.',
    'So 20. Dez.: Luke Littler schlug Adam Sevada 3:0 und gewann neun der elf Legs, angefangen mit einem 11-Darter. Er spielte einen Schnitt von 96,09 zu 87,84, obwohl sein Scoring im zähen dritten Satz nachließ, in dem Sevada einen Satzdart auf die Doppel-10 vergab. Der Titelverteidiger trifft in Runde drei auf Scott Williams.',
    'So 20. Dez.: Beau Greaves lag gegen Gabriel Clemens 0:2 nach Sätzen zurück, gewann dann neun Legs in Folge und das Spiel 3:2. Sie spielte einen Schnitt von 97,88 zu 89,59 und checkte 120 und 112 Punkte. Greaves steht nach Fallon Sherrock als zweite Frau in der dritten Runde und trifft nun auf Debütant Jack Drayton.',
    'So 20. Dez.: Der an 17 gesetzte Kevin Doets schlug Connor Scutt 3:1, mit einem Schnitt von 100,30 zu 94,03 und 13 Maximums. Im zweiten Satz warf er acht perfekte Darts, vergab aber die Doppel-12 zum Neun-Darter, und Scutt holte diesen Satz. Doets trifft in Runde drei auf Cor Dekker.',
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
];
