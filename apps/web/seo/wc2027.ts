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

export const WC_UPDATED = '2026-12-20';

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
      m('Cor Dekker', 'Ian White'),
      m('Andrew Gilding', 'Haruki Muramatsu'),
      m('Jack Drayton', 'Jeffrey de Graaf'),
      m('Joe Cullen', 'Scott Williams'),
    ],
  },
  {
    date: '2026-12-20', slot: 'eve', round: 'R2',
    matches: [
      m('Kevin Doets', 'Connor Scutt'),
      m('Beau Greaves', 'Gabriel Clemens'),
      m('Luke Littler', 'Adam Sevada'),
      m('Jermaine Wattimena', 'Ricky Evans'),
    ],
  },
  {
    date: '2026-12-21', slot: 'aft', round: 'R2',
    matches: [
      m("William O'Connor", 'Ritchie Edhouse'),
      m('Krzysztof Ratajski', 'Christian Perez'),
      m('Adam Gawlas', 'Charlie Manby'),
      m('Rob Cross', 'Ricardo Pietreczko'),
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
];

/** The latest news, 40–60 words per language: the answer the "so far" section opens with. */
export const LATEST: Record<Lang, string> = {
  en: 'The first round is complete, and 26 of the 32 seeds are still in. Nathan Aspinall closed it in style on Saturday evening with a 104.56 average against Jimmy van Schie, the second highest of the tournament, while Nitin Kumar knocked out Mike De Decker. Round two starts on Sunday, with Beau Greaves and Luke Littler playing in the evening.',
  nl: "De eerste ronde zit erop, en 26 van de 32 geplaatste spelers doen nog mee. Nathan Aspinall sloot zaterdagavond af met 104,56 gemiddeld tegen Jimmy van Schie, het op één na hoogste van het toernooi, en Nitin Kumar schakelde Mike De Decker uit. Zondag begint de tweede ronde, met 's avonds Beau Greaves en Luke Littler.",
  de: 'Die erste Runde ist gespielt, und 26 der 32 Gesetzten sind noch dabei. Nathan Aspinall setzte am Samstagabend mit einem Schnitt von 104,56 gegen Jimmy van Schie den Schlusspunkt, dem zweithöchsten des Turniers, und Nitin Kumar warf Mike De Decker raus. Am Sonntag beginnt Runde zwei, abends spielen Beau Greaves und Luke Littler.',
};

/** The stories of the tournament so far, newest first. */
export const STORIES: Record<Lang, string[]> = {
  en: [
    "Sat 19 Dec: Nathan Aspinall came from a set down to beat Jimmy van Schie 3-1 with a 104.56 average, the second highest of the tournament after Michael Smith's 105.98. Van Schie averaged 94.95 on his Ally Pally debut. Aspinall finished with a 105 checkout and meets Callan Rydz on Monday evening.",
    "Sat 19 Dec: India's Nitin Kumar knocked out Mike De Decker 3-2. De Decker levelled at 2-2 with a 150 checkout, but Kumar won the deciding set 3-0 in legs. He averaged 85.88 to 84.54 and plays Ryan Joyce next. All three Belgians lost in the first round.",
    'Sat 19 Dec: Ricardo Pietreczko won the all-German match against Daniel Klose 3-0, with a 92.34 average to 89.43, although two of the three sets went to a deciding leg. He plays former world champion Rob Cross on Monday afternoon.',
    "Sat 19 Dec: 19th seed Luke Woodhouse beat New Zealand's Ben Robb 3-1 in the last match of the first round, averaging 97.54 to 85.96. He had checkouts of 102, 97 and 95 and plays Man Lok Leung in round two.",
    "Sat 19 Dec: 15th seed Danny Noppert needed five sets to beat Canada's Brayden Hall. He missed four match darts in the fourth set, then opened the decider with a 132 checkout and won it 3-0 in legs. He averaged 93.19 to 83.63 and hit five 180s to one. Next is Justin Hood, who knocked him out last year.",
    'Sat 19 Dec: 21st seed Krzysztof Ratajski had the best average of the afternoon, 97.48, in a 3-0 win over Jim Long. Long averaged 88.33 and took the second set to a deciding leg, which Ratajski won with a 78 checkout.',
    'Sat 19 Dec: Man Lok Leung from Hong Kong knocked out Richard Veenstra 3-0, averaging 90.23 to 86.48. Veenstra hit only three of his 13 darts at a double and lost in the first round for the third year in a row, each time to a player from Asia.',
    'Sat 19 Dec: Dave Chisnall beat Lisa Ashton 3-0 with an 88.32 average to 80.43 and a 105 checkout. Both hit three 180s, but Ashton landed only two of her 12 darts at a double.',
  ],
  nl: [
    'Za 19 dec: Nathan Aspinall kwam een set achter, maar versloeg Jimmy van Schie met 3-1 en 104,56 gemiddeld, het op één na hoogste van het toernooi na de 105,98 van Michael Smith. Van Schie haalde 94,95 bij zijn debuut op Ally Pally. Aspinall maakte het af met een finish van 105 en treft maandagavond Callan Rydz.',
    'Za 19 dec: Nitin Kumar uit India schakelde Mike De Decker met 3-2 uit. De Decker maakte er met een finish van 150 nog 2-2 van, maar Kumar won de beslissende set met 3-0 in legs. Hij gooide 85,88 tegen 84,54 gemiddeld en speelt nu tegen Ryan Joyce. Alle drie de Belgen verloren in de eerste ronde.',
    'Za 19 dec: Ricardo Pietreczko won het Duitse onderonsje met Daniel Klose met 3-0, met 92,34 tegen 89,43 gemiddeld, al gingen twee van de drie sets naar een beslissende leg. Maandagmiddag speelt hij tegen oud-wereldkampioen Rob Cross.',
    'Za 19 dec: de als negentiende geplaatste Luke Woodhouse versloeg de Nieuw-Zeelander Ben Robb met 3-1 in de laatste partij van de eerste ronde, met 97,54 tegen 85,96 gemiddeld. Hij gooide 102, 97 en 95 uit en speelt in de tweede ronde tegen Man Lok Leung.',
    'Za 19 dec: de als vijftiende geplaatste Danny Noppert had vijf sets nodig tegen de Canadees Brayden Hall. Hij miste vier matchdarts in de vierde set, maar opende de beslissende set met een finish van 132 en won die met 3-0 in legs. Hij gooide 93,19 tegen 83,63 gemiddeld en vijf keer 180 tegen één. Nu wacht Justin Hood, die hem vorig jaar uitschakelde.',
    'Za 19 dec: de als 21e geplaatste Krzysztof Ratajski had met 97,48 het hoogste gemiddelde van de middag en won met 3-0 van Jim Long. Long gooide 88,33 gemiddeld en dwong in de tweede set een beslissende leg af, die Ratajski met een finish van 78 won.',
    'Za 19 dec: Man Lok Leung uit Hongkong schakelde Richard Veenstra met 3-0 uit, met 90,23 tegen 86,48 gemiddeld. Veenstra raakte maar drie van zijn 13 pijlen op een dubbel en verloor voor het derde jaar op rij in de eerste ronde, telkens van een speler uit Azië.',
    'Za 19 dec: Dave Chisnall versloeg Lisa Ashton met 3-0, met 88,32 tegen 80,43 gemiddeld en een finish van 105. Ze gooiden allebei drie keer 180, maar Ashton raakte maar twee van haar 12 pijlen op een dubbel.',
  ],
  de: [
    'Sa 19. Dez.: Nathan Aspinall lag nach Sätzen zurück, schlug Jimmy van Schie aber 3:1 und spielte einen Schnitt von 104,56, den zweithöchsten des Turniers nach den 105,98 von Michael Smith. Van Schie kam bei seinem Debüt im Ally Pally auf 94,95. Aspinall beendete das Spiel mit einem 105er-Finish und trifft am Montagabend auf Callan Rydz.',
    'Sa 19. Dez.: Der Inder Nitin Kumar warf Mike De Decker mit 3:2 raus. De Decker glich mit einem 150er-Finish zum 2:2 aus, doch Kumar gewann den Entscheidungssatz 3:0 nach Legs. Er spielte einen Schnitt von 85,88 zu 84,54 und trifft nun auf Ryan Joyce. Alle drei Belgier verloren in Runde eins.',
    'Sa 19. Dez.: Ricardo Pietreczko gewann das deutsche Duell gegen Daniel Klose 3:0, mit einem Schnitt von 92,34 zu 89,43, obwohl zwei der drei Sätze ins Entscheidungsleg gingen. Am Montagnachmittag spielt er gegen den früheren Weltmeister Rob Cross.',
    'Sa 19. Dez.: Der an 19 gesetzte Luke Woodhouse schlug den Neuseeländer Ben Robb im letzten Spiel der ersten Runde 3:1, mit einem Schnitt von 97,54 zu 85,96. Er checkte 102, 97 und 95 Punkte und spielt in Runde zwei gegen Man Lok Leung.',
    'Sa 19. Dez.: Der an 15 gesetzte Danny Noppert brauchte fünf Sätze gegen den Kanadier Brayden Hall. Er vergab im vierten Satz vier Matchdarts, eröffnete den Entscheidungssatz dann mit einem 132er-Finish und gewann ihn 3:0 nach Legs. Er spielte einen Schnitt von 93,19 zu 83,63 und warf fünf 180er zu einem. Nun wartet Justin Hood, der ihn im Vorjahr ausschaltete.',
    'Sa 19. Dez.: Der an 21 gesetzte Krzysztof Ratajski spielte mit 97,48 den besten Schnitt des Nachmittags und schlug Jim Long 3:0. Long kam auf 88,33 und erzwang im zweiten Satz ein Entscheidungsleg, das Ratajski mit einem 78er-Finish gewann.',
    'Sa 19. Dez.: Man Lok Leung aus Hongkong warf Richard Veenstra mit 3:0 raus, mit einem Schnitt von 90,23 zu 86,48. Veenstra traf nur drei seiner 13 Darts auf ein Doppel und verlor zum dritten Mal in Folge in Runde eins, jedes Mal gegen einen Spieler aus Asien.',
    'Sa 19. Dez.: Dave Chisnall schlug Lisa Ashton 3:0, mit einem Schnitt von 88,32 zu 80,43 und einem 105er-Finish. Beide warfen drei 180er, doch Ashton traf nur zwei ihrer 12 Darts auf ein Doppel.',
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
];
