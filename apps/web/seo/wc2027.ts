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

export const WC_UPDATED = '2026-12-18';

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
];

/** The latest news, 40–60 words per language: the answer the "so far" section opens with. */
export const LATEST: Record<Lang, string> = {
  en: 'Two-time champion Peter Wright is out: debutant Henry Coates, 20, beat him 3-1 on Friday afternoon with a 99.17 average and now meets Gian van Veen. With 52 of the 64 first-round matches played, six seeds have gone, Gerwyn Price the highest. Michael van Gerwen starts on Friday evening, and Luke Littler returns on Sunday evening.',
  nl: 'Tweevoudig wereldkampioen Peter Wright ligt eruit: de 20-jarige debutant Henry Coates versloeg hem vrijdagmiddag met 3-1, met 99,17 gemiddeld, en treft nu Gian van Veen. Na 52 van de 64 eersterondepartijen zijn zes geplaatste spelers uitgeschakeld, met Gerwyn Price als hoogste. Vrijdagavond begint Michael van Gerwen, en zondagavond speelt Luke Littler weer.',
  de: 'Der zweimalige Weltmeister Peter Wright ist raus: Der 20-jährige Debütant Henry Coates schlug ihn am Freitagnachmittag 3:1, mit einem Schnitt von 99,17, und trifft nun auf Gian van Veen. Nach 52 von 64 Erstrundenspielen sind sechs Gesetzte ausgeschieden, Gerwyn Price als höchster. Am Freitagabend startet Michael van Gerwen, am Sonntagabend spielt Luke Littler wieder.',
};

/** The stories of the tournament so far, newest first. */
export const STORIES: Record<Lang, string[]> = {
  en: [
    'Fri 18 Dec: Henry Coates, a 20-year-old part-time butcher, knocked out two-time world champion Peter Wright 3-1 on his Ally Pally debut. He averaged 99.17 to 89.00, hit four 180s and a 160 checkout, and won the last set 3-0 in legs. He meets second seed Gian van Veen next.',
    'Fri 18 Dec: 12th seed Martin Schindler lost the first set to Mario Vandenbogaerde, then won 3-1 with a 95.98 average and six 180s to one. He is the fifth German in round two, where he plays Karel Sedlacek.',
    'Fri 18 Dec: German debutant Leon Weber led Ryan Joyce 2-0 in sets and missed two darts to win the match. Joyce, the 27th seed, won nine of the last eleven legs and finished the job with a 147 checkout.',
    'Fri 18 Dec: Ryuta Arihara beat Brendan Dolan 3-2 on his Ally Pally debut, 6-5 in a sudden-death leg after more than an hour and a half. He also took out 147 and now meets Niko Springer.',
    'Thu 17 Dec: Raymond Smith knocked out third seed Gerwyn Price 3-2, the highest seed to fall so far. The Australian came from a set down twice, hit eight 180s to three and averaged 92.52 to 90.11. He meets Alan Soutar next.',
    'Thu 17 Dec: Ricky Evans checked out 170, the highest finish there is, in a 3-0 win over Darryl Pilgrim. He plays Jermaine Wattimena next, who beat Jesus Salate 3-0 with a 91.94 average and a 119 finish.',
    'Thu 17 Dec: German debutant Paul Krohne led Bradley Brooks 2-0 in sets, with a 167 checkout along the way. Brooks then won seven legs in a row on his way to a 3-2 win, his first at Ally Pally, and faces Luke Humphries.',
    'Thu 17 Dec: Ritchie Edhouse lost the first set to Darius Labanauskas, then won nine legs in a row to win 3-1. His 92.25 average was the best of the afternoon.',
  ],
  nl: [
    'Vr 18 dec: Henry Coates, 20 jaar en parttime slager, schakelde bij zijn debuut op Ally Pally tweevoudig wereldkampioen Peter Wright met 3-1 uit. Hij gooide 99,17 tegen 89,00 gemiddeld, vier keer 180 en een finish van 160, en won de laatste set met 3-0 in legs. Hij treft nu de als tweede geplaatste Gian van Veen.',
    'Vr 18 dec: de als twaalfde geplaatste Martin Schindler verloor de eerste set van Mario Vandenbogaerde, maar won daarna met 3-1, met 95,98 gemiddeld en zes keer 180 tegen één. Hij is de vijfde Duitser in de tweede ronde en speelt daar tegen Karel Sedlacek.',
    'Vr 18 dec: de Duitse debutant Leon Weber stond met 2-0 in sets voor tegen Ryan Joyce en miste twee pijlen voor de partij. De als 27e geplaatste Joyce won negen van de laatste elf legs en maakte het af met een finish van 147.',
    'Vr 18 dec: Ryuta Arihara versloeg Brendan Dolan bij zijn debuut op Ally Pally met 3-2, na ruim anderhalf uur en met 6-5 in een sudden-death-leg. Hij gooide ook 147 uit en treft nu Niko Springer.',
    'Do 17 dec: Raymond Smith schakelde de als derde geplaatste Gerwyn Price met 3-2 uit, de hoogst geplaatste speler die tot nu toe verloor. De Australiër kwam twee keer terug van een set achterstand, gooide acht keer 180 tegen drie en 92,52 tegen 90,11 gemiddeld. Hij treft nu Alan Soutar.',
    'Do 17 dec: Ricky Evans gooide 170 uit, de hoogst mogelijke finish, bij zijn 3-0 tegen Darryl Pilgrim. Hij speelt nu tegen Jermaine Wattimena, die met 3-0 won van Jesus Salate, met 91,94 gemiddeld en een finish van 119.',
    'Do 17 dec: de Duitse debutant Paul Krohne stond met 2-0 in sets voor tegen Bradley Brooks, onder meer dankzij een finish van 167. Brooks won daarna zeven legs op rij en ging met 3-2 door, zijn eerste zege op Ally Pally. Hij treft nu Luke Humphries.',
    'Do 17 dec: Ritchie Edhouse verloor de eerste set van Darius Labanauskas, won daarna negen legs op rij en ging met 3-1 door. Zijn 92,25 gemiddeld was het beste van de middag.',
  ],
  de: [
    'Fr 18. Dez.: Henry Coates, 20 Jahre alt und Teilzeit-Metzger, warf bei seinem Debüt im Ally Pally den zweimaligen Weltmeister Peter Wright mit 3:1 raus. Er spielte einen Schnitt von 99,17 zu 89,00, warf vier 180er und ein 160er-Finish und gewann den letzten Satz 3:0 nach Legs. Als Nächstes trifft er auf den an zwei gesetzten Gian van Veen.',
    'Fr 18. Dez.: Der an zwölf gesetzte Martin Schindler verlor den ersten Satz gegen Mario Vandenbogaerde, siegte dann aber 3:1, mit einem Schnitt von 95,98 und sechs 180ern zu einem. Er ist der fünfte Deutsche in Runde zwei und spielt dort gegen Karel Sedlacek.',
    'Fr 18. Dez.: Der deutsche Debütant Leon Weber führte gegen Ryan Joyce 2:0 nach Sätzen und vergab zwei Matchdarts. Der an 27 gesetzte Joyce gewann neun der letzten elf Legs und machte mit einem 147er-Finish alles klar.',
    'Fr 18. Dez.: Ryuta Arihara schlug Brendan Dolan bei seinem Debüt im Ally Pally 3:2, nach mehr als anderthalb Stunden und mit 6:5 im Sudden-Death-Leg. Er checkte auch 147 Punkte und trifft nun auf Niko Springer.',
    'Do 17. Dez.: Raymond Smith warf den an drei gesetzten Gerwyn Price mit 3:2 raus, den bisher höchsten Gesetzten, der verlor. Der Australier holte zweimal einen Satzrückstand auf, warf acht 180er zu drei und spielte einen Schnitt von 92,52 zu 90,11. Als Nächstes trifft er auf Alan Soutar.',
    'Do 17. Dez.: Ricky Evans checkte beim 3:0 gegen Darryl Pilgrim 170 Punkte, das höchstmögliche Finish. Nun spielt er gegen Jermaine Wattimena, der Jesus Salate 3:0 schlug, mit einem Schnitt von 91,94 und einem 119er-Finish.',
    'Do 17. Dez.: Der deutsche Debütant Paul Krohne führte gegen Bradley Brooks 2:0 nach Sätzen, auch dank eines 167er-Finishs. Dann gewann Brooks sieben Legs in Folge und siegte 3:2, sein erster Sieg im Ally Pally. Er trifft nun auf Luke Humphries.',
    'Do 17. Dez.: Ritchie Edhouse verlor den ersten Satz gegen Darius Labanauskas, gewann dann neun Legs in Folge und siegte 3:1. Sein Schnitt von 92,25 war der beste des Nachmittags.',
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
];
