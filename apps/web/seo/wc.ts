/**
 * The World Championship page (/en/world-darts-championship/, /nl/wk-darts/, /de/darts-wm/): the texts are
 * here, the facts (schedule, results, news) in ./wc2027.ts, which a scheduled task updates after every
 * session. The page opens with the news and the next session; every day, all the stories and the seeds
 * are there to unfold (owner, 22 Dec: no information dumps).
 */
import type { Lang, Page } from './types';
import type { CatalogueRows } from './pro-pages';
import { proPaths } from './pro-pages';
import { fold } from './render';
import {
  DAYS,
  LATEST,
  SEEDS,
  SESSIONS,
  STORIES,
  type Match,
  type Round,
  type Session,
  type Slot,
} from './wc2027';

const LOCALE: Record<Lang, string> = { en: 'en-GB', nl: 'nl-NL', de: 'de-DE' };

const ROUND_NAME: Record<Lang, Record<Round, string>> = {
  en: { R1: 'Round 1', R2: 'Round 2', R3: 'Round 3', R4: 'Round 4', QF: 'Quarter-finals', SF: 'Semi-finals', F: 'Final' },
  nl: {
    R1: 'Eerste ronde',
    R2: 'Tweede ronde',
    R3: 'Derde ronde',
    R4: 'Vierde ronde',
    QF: 'Kwartfinales',
    SF: 'Halve finales',
    F: 'Finale',
  },
  de: {
    R1: 'Erste Runde',
    R2: 'Zweite Runde',
    R3: 'Dritte Runde',
    R4: 'Vierte Runde',
    QF: 'Viertelfinale',
    SF: 'Halbfinale',
    F: 'Finale',
  },
};

const T = {
  en: {
    and: 'and',
    slot: { aft: 'Afternoon', eve: 'Evening' } as Record<Slot, string>,
    head: ['Match', 'Sets', 'Averages'],
    tbc: 'We’ll know who plays here a little later.',
    seeds: 'The 32 seeds, their darts and how they’re doing',
    more: 'More stories from Ally Pally',
    over: 'The tournament is over. See you in December!',
    out: (r: string, s: string, o: string) => `Out in ${r.toLowerCase()} (${s} v ${o})`,
    through: (r: string) => `Through to ${r.toLowerCase()}`,
    plays: (d: string) => `Plays ${d}`,
    champion: 'World champion',
    runnerUp: 'Runner-up',
    vs: 'v',
    sep: '-',
  },
  nl: {
    and: 'en',
    slot: { aft: 'Middag', eve: 'Avond' } as Record<Slot, string>,
    head: ['Partij', 'Sets', 'Gemiddelden'],
    tbc: 'Wie hier speelt, horen we wat later.',
    seeds: 'De 32 geplaatste spelers, hun darts en hoe ze het doen',
    more: 'Meer verhalen uit Ally Pally',
    over: 'Het toernooi zit erop. Tot in december!',
    out: (r: string, s: string, o: string) => `Uitgeschakeld in de ${r.toLowerCase()} (${s} tegen ${o})`,
    through: (r: string) => `Door naar de ${r.toLowerCase()}`,
    plays: (d: string) => `Speelt ${d}`,
    champion: 'Wereldkampioen',
    runnerUp: 'Verliezend finalist',
    vs: '–',
    sep: '-',
  },
  de: {
    and: 'und',
    slot: { aft: 'Nachmittag', eve: 'Abend' } as Record<Slot, string>,
    head: ['Spiel', 'Sätze', 'Averages'],
    tbc: 'Wer hier spielt, erfahren wir etwas später.',
    seeds: 'Die 32 gesetzten Spieler, ihre Darts und wie es läuft',
    more: 'Mehr Geschichten aus dem Ally Pally',
    over: 'Das Turnier ist vorbei. Bis Dezember!',
    out: (r: string, s: string, o: string) => `Raus (${r}, ${s} gegen ${o})`,
    through: (r: string) => `Weiter (${r})`,
    plays: (d: string) => `Spielt ${d}`,
    champion: 'Weltmeister',
    runnerUp: 'Vizeweltmeister',
    vs: '–',
    sep: ':',
  },
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (lang: Lang, iso: string, long = false) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALE[lang], {
    weekday: long ? 'long' : 'short',
    day: 'numeric',
    month: long ? 'long' : 'short',
    timeZone: 'UTC',
  });
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
/** A round's name inside a sentence: German keeps its capitals. */
const roundIn = (lang: Lang, r: Round) => (lang === 'de' ? ROUND_NAME.de[r] : ROUND_NAME[lang][r].toLowerCase());
const num = (lang: Lang, x: number) => x.toLocaleString(LOCALE[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cet = (gmt: string) => {
  const [h, mm] = gmt.split(':').map(Number) as [number, number];
  return `${String(h + 1).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};
const time = (lang: Lang, gmt: string) =>
  lang === 'en' ? `${gmt} GMT (${cet(gmt)} CET)` : lang === 'nl' ? `${cet(gmt)} uur (${gmt} GMT)` : `${cet(gmt)} Uhr (${gmt} GMT)`;
const score = (lang: Lang, s: [number, number]) => `${s[0]}${T[lang].sep}${s[1]}`;

/** Each player's matches, in order of play. */
function matchesOf(name: string): Array<{ s: Session; m: Match }> {
  return SESSIONS.flatMap((s) => s.matches.filter((m) => m.a === name || m.b === name).map((m) => ({ s, m })));
}
const ORDER: Round[] = ['R1', 'R2', 'R3', 'R4', 'QF', 'SF', 'F'];

/** "Out in round 1 (0-3 v Beau Greaves)", "Through to round 2" or "Plays Wed 16 Dec". */
export function seedStatus(lang: Lang, name: string): string {
  const t = T[lang];
  const all = matchesOf(name);
  const played = all.filter((x) => x.m.score);
  const last = played[played.length - 1];
  if (last) {
    const mine = last.m.a === name;
    const [me, them] = mine ? last.m.score! : [last.m.score![1], last.m.score![0]];
    const other = mine ? last.m.b : last.m.a;
    if (me < them && last.s.round === 'F') return t.runnerUp;
    if (me < them) return t.out(ROUND_NAME[lang][last.s.round], score(lang, [me, them]), other);
    const next = ORDER[ORDER.indexOf(last.s.round) + 1];
    if (!next) return t.champion;
    const upcoming = all.find((x) => !x.m.score && x.s.round === next);
    return upcoming ? t.plays(day(lang, upcoming.s.date)) : t.through(ROUND_NAME[lang][next]);
  }
  const first = all[0];
  return first ? t.plays(day(lang, first.s.date)) : '–';
}

/** The first session with a match still to play (the "next up" anchor). */
function nextSession(): { date: string; slot: Slot } | null {
  const s = SESSIONS.find((x) => x.matches.some((m) => !m.score));
  if (s) return { date: s.date, slot: s.slot };
  for (const d of DAYS)
    for (const [slot] of d.sessions)
      if (!SESSIONS.some((x) => x.date === d.date && x.slot === slot)) return { date: d.date, slot };
  return null;
}

/** What the page's text leaves room for: the news, the next session, every day, and the seeds' darts. */
export function wcSlots(lang: Lang, cat?: CatalogueRows): Record<'news' | 'next' | 'days' | 'seeds', string> {
  const t = T[lang];
  const pro = (name: string) => cat?.pros.find((p) => p.name === name);
  const who = (name: string) => {
    const p = pro(name);
    return p ? `<a href="${proPaths.pro(lang, p)}">${esc(name)}</a>` : esc(name);
  };
  const seeds = fold(
    t.seeds,
    `<div class="table"><table class="wc-seeds"><tbody>${SEEDS.map((name, i) => {
      const p = pro(name);
      const v = p && cat!.variants.find((x) => x.id === p.variantId);
      return `<tr><th scope="row">${i + 1}</th><td>${who(name)}${v ? `<small>${esc(`${v.brand} ${v.model}`)}</small>` : ''}</td><td>${esc(seedStatus(lang, name))}</td></tr>`;
    }).join('')}</tbody></table></div>`,
    ' id="seeds"',
  );

  const next = nextSession();
  const sessionOf = (date: string, slot: Slot) => SESSIONS.find((x) => x.date === date && x.slot === slot);
  const played = (m: Match) => {
    const won = m.score![0] > m.score![1] ? 0 : 1;
    const side = (name: string, i: number) => (won === i ? `<strong>${who(name)}</strong>` : who(name));
    return `<tr><td>${side(m.a, 0)} ${t.vs} ${side(m.b, 1)}</td><td>${score(lang, m.score!)}</td><td class="wc-avg">${m.avg ? `<span>${num(lang, m.avg[0])}</span><span>${num(lang, m.avg[1])}</span>` : ''}</td></tr>`;
  };
  /** Matches still to play are just names; once played, the score and the averages come with them. */
  const session = (date: string, slot: Slot, gmt: string, caption: string) => {
    const s = sessionOf(date, slot);
    const label = `<p class="wc-when">${esc(caption || `${t.slot[slot]}, ${time(lang, gmt)}`)}</p>`;
    if (!s) return `${label}<p class="note">${esc(t.tbc)}</p>`;
    const done = s.matches.filter((m) => m.score);
    const todo = s.matches.filter((m) => !m.score);
    return `${label}${
      done.length
        ? `<div class="table"><table class="wc-day"><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${done.map(played).join('')}</tbody></table></div>`
        : ''
    }${todo.length ? `<ul class="wc-todo">${todo.map((m) => `<li>${who(m.a)} ${t.vs} ${who(m.b)}</li>`).join('')}</ul>` : ''}`;
  };

  const days = DAYS.map((d) =>
    fold(
      cap(`${day(lang, d.date, true)}, ${d.rounds.map((r) => roundIn(lang, r)).join(` ${t.and} `)}`),
      d.sessions.map(([slot, gmt]) => session(d.date, slot, gmt, '')).join(''),
      ` class="wc-date" id="d-${d.date}"`,
    ),
  ).join('\n');

  const gmt = next && DAYS.find((d) => d.date === next.date)?.sessions.find(([s]) => s === next.slot)?.[1];
  const upNext =
    next && gmt
      ? `<div class="wc-next" id="next">${session(next.date, next.slot, gmt, cap(`${day(lang, next.date, true)}, ${time(lang, gmt)}`))}</div>`
      : `<p id="next">${esc(t.over)}</p>`;

  return {
    news: `<p>${esc(LATEST[lang])}</p>\n${fold(t.more, `<ul>${STORIES[lang].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, ' class="wc-stories"')}`,
    next: upNext,
    days,
    seeds,
  };
}

/** The line above the page's first button. */
export const WC_CTA: Record<Lang, string> = {
  en: 'Has Ally Pally got you itching to throw? In about a minute you’ll know which darts suit your hand.',
  nl: 'Krijg je van Ally Pally zin om zelf te gooien? In ongeveer een minuut weet je welke darts bij je hand passen.',
  de: 'Bekommst du beim Zuschauen Lust, selbst zu werfen? In etwa einer Minute weißt du, welche Darts zu deiner Hand passen.',
};

/** {news}, {next}, {days} and {seeds} are filled from ./wc2027.ts. How to write: see ./guides.ts. */
export const WC_PAGES: Record<Lang, Page> = {
  en: {
    key: 'wc',
    slug: 'world-darts-championship',
    h1: 'World Darts Championship 2026/27',
    title: 'World Darts Championship 2027: schedule and results',
    description:
      'Who’s through at Ally Pally, and who plays tonight? Here’s what has happened so far, with every result and the times of the matches still to come.',
    text: `
For three weeks, Alexandra Palace in London is all about one thing. The World Championship runs from 11 December to Sunday 3 January, and the winner goes home with a million pounds.

## What has happened so far?
{news}

## What’s coming up?
{next}

## Every day and every result
Tap a day to see who played and how it went.

{days}

## How does the World Championship work?
There are 128 players, and if you lose, you’re out. They play sets, and you win a set by being the first to take three legs. In the first two rounds you need three sets to win, and in the final you need seven.

Most afternoon sessions start at 12:30 and most evenings at 19:00 London time. Nobody throws from 24 to 26 December or on New Year’s Eve.

## Which darts do the players throw?
{seeds}

You’ll find all of them on the page about [the darts of the pros](pros).
`,
  },
  nl: {
    key: 'wc',
    slug: 'wk-darts',
    h1: 'WK darts 2026/27',
    title: 'WK darts 2027: speelschema en alle uitslagen',
    description:
      'Wie is er door in Ally Pally, en wie speelt er vanavond? Je leest hier wat er al gebeurd is, met alle uitslagen en de tijden van wat nog komt.',
    text: `
Drie weken lang draait het in Alexandra Palace in Londen maar om één ding. Het WK loopt van 11 december tot en met zondag 3 januari, en de winnaar gaat naar huis met een miljoen pond.

## Wat is er tot nu toe gebeurd?
{news}

## Wat komt eraan?
{next}

## Alle dagen en alle uitslagen
Tik op een dag om te zien wie er speelde en hoe het afliep.

{days}

## Hoe werkt het WK?
Er doen 128 spelers mee, en wie verliest ligt eruit. Ze spelen om sets, en een set win je door als eerste drie legs te pakken. In de eerste twee rondes heb je drie sets nodig om te winnen, in de finale zeven.

De meeste middagen beginnen om 13:30 uur en de meeste avonden om 20:00 uur. Van 24 tot en met 26 december en op oudejaarsdag wordt er niet gegooid.

## Met welke darts gooien de spelers?
{seeds}

Je vindt ze allemaal op de pagina over [de darts van de profs](pros).
`,
  },
  de: {
    key: 'wc',
    slug: 'darts-wm',
    h1: 'Darts-WM 2026/27',
    title: 'Darts-WM 2027: Spielplan und alle Ergebnisse',
    description:
      'Wer ist im Ally Pally weiter, und wer spielt heute Abend? Hier liest du, was bisher passiert ist, mit allen Ergebnissen und den nächsten Terminen.',
    text: `
Drei Wochen lang dreht sich im Alexandra Palace in London alles um eine Sache. Die WM läuft vom 11. Dezember bis Sonntag, 3. Januar, und der Sieger fährt mit einer Million Pfund nach Hause.

## Was ist bisher passiert?
{news}

## Was kommt als Nächstes?
{next}

## Alle Tage und alle Ergebnisse
Tipp auf einen Tag, dann siehst du, wer gespielt hat und wie es ausgegangen ist.

{days}

## Wie funktioniert die WM?
128 Spieler sind dabei, und wer verliert, ist raus. Gespielt wird um Sätze, und einen Satz gewinnt, wer zuerst drei Legs holt. In den ersten beiden Runden brauchst du drei Sätze zum Sieg, im Finale sieben.

Nachmittags geht es meistens um 13:30 Uhr los und abends um 20:00 Uhr. Vom 24. bis 26. Dezember und an Silvester wird nicht geworfen.

## Mit welchen Darts werfen die Spieler?
{seeds}

Du findest sie alle auf der Seite über [die Darts der Profis](pros).
`,
  },
};
