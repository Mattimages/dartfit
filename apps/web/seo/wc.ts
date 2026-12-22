/**
 * The World Championship page (/en/world-darts-championship/, /nl/wk-darts/, /de/darts-wm/): the
 * copy is here, the facts (schedule, results, news) in ./wc2027.ts, which a scheduled task updates
 * after every session. `wcBlocks` renders the seeds table and the day-by-day schedule from that data.
 */
import type { Lang, Page } from './types';
import type { CatalogueRows } from './pro-pages';
import { proPaths } from './pro-pages';
import {
  DAYS,
  LATEST,
  ROUNDS,
  SEEDS,
  SESSIONS,
  STORIES,
  WINNER_PRIZE,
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
    slot: { aft: 'Afternoon', eve: 'Evening' } as Record<Slot, string>,
    head: ['Match', 'Sets', 'Averages'],
    tbc: 'Order of play to follow',
    breakXmas: '24–26 December: Christmas break, no play.',
    breakNye: '31 December: no play.',
    seedsH2: 'Who are the seeds, and are they still in?',
    seedsP:
      'The top 32 players on the PDC Order of Merit are seeded. Where a seed has a DartFit pro page, the name links to it, with the dart they throw.',
    seedsHead: ['Seed', 'Player and dart', 'Status'],
    schedH2: 'Schedule and results, day by day',
    schedP:
      'Times are in GMT, with Central European Time (CET) in brackets. The winner of each match is in bold, seeds have their number in brackets.',
    next: 'Next up',
    out: (r: string, s: string, o: string) => `Out in ${r.toLowerCase()} (${s} v ${o})`,
    through: (r: string) => `Through to ${r.toLowerCase()}`,
    plays: (d: string) => `Plays ${d}`,
    champion: 'World champion',
    runnerUp: 'Runner-up',
    vs: 'v',
    sep: '-',
    roundsHead: ['Round', 'Dates', 'Length', 'Prize money each'],
    bestOf: (n: number) => `Best of ${n} sets`,
    prizeLose: (p: string) => p,
    prizeFinal: (r: string, w: string) => `${r} (runner-up), ${w} (champion)`,
  },
  nl: {
    slot: { aft: 'Middag', eve: 'Avond' } as Record<Slot, string>,
    head: ['Partij', 'Sets', 'Gemiddelden'],
    tbc: 'Speelvolgorde volgt',
    breakXmas: '24–26 december: kerstpauze, er wordt niet gespeeld.',
    breakNye: '31 december: er wordt niet gespeeld.',
    seedsH2: 'Wie zijn de geplaatste spelers, en zitten ze er nog in?',
    seedsP:
      'De beste 32 spelers van de PDC Order of Merit zijn geplaatst. Heeft een speler een profpagina op DartFit, dan linkt de naam ernaar, met de dart die hij of zij gooit.',
    seedsHead: ['Nr.', 'Speler en dart', 'Stand'],
    schedH2: 'Speelschema en uitslagen, per dag',
    schedP:
      'Tijden in Nederlandse tijd, met de Britse tijd (GMT) tussen haakjes. De winnaar van elke partij staat vet, geplaatste spelers met hun nummer tussen haakjes.',
    next: 'Volgende sessie',
    out: (r: string, s: string, o: string) => `Uitgeschakeld in de ${r.toLowerCase()} (${s} tegen ${o})`,
    through: (r: string) => `Door naar de ${r.toLowerCase()}`,
    plays: (d: string) => `Speelt ${d}`,
    champion: 'Wereldkampioen',
    runnerUp: 'Verliezend finalist',
    vs: '–',
    sep: '-',
    roundsHead: ['Ronde', 'Data', 'Lengte', 'Prijzengeld per speler'],
    bestOf: (n: number) => `Best of ${n} sets`,
    prizeLose: (p: string) => p,
    prizeFinal: (r: string, w: string) => `${r} (verliezer), ${w} (kampioen)`,
  },
  de: {
    slot: { aft: 'Nachmittag', eve: 'Abend' } as Record<Slot, string>,
    head: ['Spiel', 'Sätze', 'Averages'],
    tbc: 'Spielreihenfolge folgt',
    breakXmas: '24.–26. Dezember: Weihnachtspause, kein Spielbetrieb.',
    breakNye: '31. Dezember: kein Spielbetrieb.',
    seedsH2: 'Wer ist gesetzt, und wer ist noch dabei?',
    seedsP:
      'Gesetzt sind die besten 32 Spieler der PDC Order of Merit. Hat ein Spieler eine Profiseite bei DartFit, führt der Name dorthin, mit dem Dart, den er oder sie wirft.',
    seedsHead: ['Nr.', 'Spieler und Dart', 'Stand'],
    schedH2: 'Spielplan und Ergebnisse, Tag für Tag',
    schedP:
      'Alle Anfangszeiten sind in deutscher Zeit (MEZ) angegeben, die britische Zeit (GMT) steht in Klammern. Der Sieger jedes Spiels ist fett gedruckt, und bei gesetzten Spielern steht der Setzplatz in Klammern.',
    next: 'Als Nächstes',
    out: (r: string, s: string, o: string) => `Raus (${r}, ${s} gegen ${o})`,
    through: (r: string) => `Weiter (${r})`,
    plays: (d: string) => `Spielt ${d}`,
    champion: 'Weltmeister',
    runnerUp: 'Vizeweltmeister',
    vs: '–',
    sep: ':',
    roundsHead: ['Runde', 'Termine', 'Modus', 'Preisgeld je Spieler'],
    bestOf: (n: number) => `Best of ${n} Sätze`,
    prizeLose: (p: string) => p,
    prizeFinal: (r: string, w: string) => `${r} (Finalverlierer), ${w} (Weltmeister)`,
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
const pounds = (lang: Lang, n: number) => `£${n.toLocaleString(LOCALE[lang])}`;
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

/** The seeds table and the day-by-day schedule, rendered after the page's sections. */
export function wcBlocks(lang: Lang, cat?: CatalogueRows): string {
  const t = T[lang];
  const pro = (name: string) => cat?.pros.find((p) => p.name === name);
  const who = (name: string, seed?: number) => {
    const p = pro(name);
    const label = `${seed ? `(${seed}) ` : ''}${esc(name)}`;
    return p ? `<a href="${proPaths.pro(lang, p)}">${label}</a>` : label;
  };
  const seedRows = SEEDS.map((name, i) => {
    const p = pro(name);
    const v = p && cat!.variants.find((x) => x.id === p.variantId);
    return `<tr><th scope="row">${i + 1}</th><td>${who(name)}${v ? `<small>${esc(`${v.brand} ${v.model}`)}</small>` : ''}</td><td>${esc(seedStatus(lang, name))}</td></tr>`;
  }).join('');
  const seeds = `<section id="seeds"><h2>${esc(t.seedsH2)}</h2><p>${esc(t.seedsP)}</p><div class="table"><table class="wc-seeds"><thead><tr>${t.seedsHead
    .map((h) => `<th scope="col">${esc(h)}</th>`)
    .join('')}</tr></thead><tbody>${seedRows}</tbody></table></div></section>`;

  const next = nextSession();
  const row = (m: Match) => {
    const won = m.score ? (m.score[0] > m.score[1] ? 0 : 1) : -1;
    const side = (i: 0 | 1) => {
      const h = i === 0 ? who(m.a, m.sa) : who(m.b, m.sb);
      return won === i ? `<strong>${h}</strong>` : h;
    };
    return `<tr><td>${side(0)} ${t.vs} ${side(1)}</td><td>${m.score ? score(lang, m.score) : '–'}</td><td class="wc-avg">${m.avg ? `<span>${num(lang, m.avg[0])}</span><span>${num(lang, m.avg[1])}</span>` : '–'}</td></tr>`;
  };
  const parts: string[] = [];
  let prev = '';
  for (const d of DAYS) {
    if (prev === '2026-12-23') parts.push(`<p class="wc-break">${esc(t.breakXmas)}</p>`);
    if (prev === '2026-12-30') parts.push(`<p class="wc-break">${esc(t.breakNye)}</p>`);
    prev = d.date;
    const rounds = d.rounds.map((r) => ROUND_NAME[lang][r]).join(' · ');
    parts.push(`<h3 id="d-${d.date}">${esc(day(lang, d.date, true))} · ${esc(rounds)}</h3>`);
    for (const [slot, gmt] of d.sessions) {
      const s = SESSIONS.find((x) => x.date === d.date && x.slot === slot);
      const isNext = next?.date === d.date && next.slot === slot;
      const cap = `${t.slot[slot]} · ${time(lang, gmt)}`;
      if (!s) {
        parts.push(`<p class="wc-tbc"${isNext ? ' id="next"' : ''}><b>${esc(cap)}</b> · ${esc(t.tbc)}</p>`);
        continue;
      }
      parts.push(
        `<div class="table${isNext ? ' wc-next' : ''}"${isNext ? ' id="next"' : ''}><table class="wc-day"><caption>${esc(cap)}</caption><thead><tr>${t.head
          .map((h) => `<th scope="col">${esc(h)}</th>`)
          .join('')}</tr></thead><tbody>${s.matches.map(row).join('')}</tbody></table></div>`,
      );
    }
  }
  const nextLink = next
    ? ` <a href="#next">${esc(t.next)}: ${esc(day(lang, next.date))}, ${esc(lang === 'de' ? t.slot[next.slot] : t.slot[next.slot].toLowerCase())}</a>.`
    : '';
  const schedule = `<section id="schedule"><h2>${esc(t.schedH2)}</h2><p>${esc(t.schedP)}${nextLink}</p>\n${parts.join('\n')}</section>`;
  return `${seeds}\n${schedule}`;
}

/** The rounds table (dates, length, prize money). */
function roundsTable(lang: Lang): { head: string[]; rows: string[][] } {
  const t = T[lang];
  const fmt = new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
  const range = ([a, b]: [string, string]) => (a === b ? fmt.format(at(a)) : fmt.formatRange(at(a), at(b)));
  return {
    head: t.roundsHead,
    rows: ROUNDS.map((r) => [
      ROUND_NAME[lang][r.round],
      range(r.dates),
      t.bestOf(r.bestOf),
      r.round === 'F' ? t.prizeFinal(pounds(lang, r.prize), pounds(lang, WINNER_PRIZE)) : t.prizeLose(pounds(lang, r.prize)),
    ]),
  };
}

/** The line above the page's first button. */
export const WC_CTA: Record<Lang, string> = {
  en: 'Watching Ally Pally and fancy a throw yourself? Scan your hand with your phone and DartFit finds the dart that fits it among {darts} darts, free, in about a minute.',
  nl: 'Kijk je naar Ally Pally en krijg je zin om zelf te gooien? Scan je hand met je telefoon en DartFit vindt uit {darts} darts de dart die erbij past, gratis, in ongeveer een minuut.',
  de: 'Du schaust die Darts-WM und bekommst Lust, selbst zu werfen? Scanne deine Hand mit dem Handy, und DartFit findet unter {darts} Darts den, der zu ihr passt, kostenlos und in etwa einer Minute.',
};

export const WC_PAGES: Record<Lang, Page[]> = {
  en: [
    {
      key: 'wc',
      slug: 'world-darts-championship',
      title: 'World Darts Championship 2027: schedule and results',
      description:
        'Every match of the 2026/27 World Darts Championship at Ally Pally: the schedule with times, results with averages, the format and £5m prize money.',
      h1: 'World Darts Championship 2026/27: schedule and results',
      answer:
        'The 2027 PDC World Darts Championship runs from Friday 11 December 2026 to Sunday 3 January 2027 at Alexandra Palace in London. All 128 players start in round one, the final is best of 13 sets and the champion wins £1 million. Below: every result so far, the seeds and the full schedule.',
      sections: [
        {
          h2: 'When and where is the World Darts Championship 2026/27?',
          p: [
            'The World Championship is played at Alexandra Palace in north London from 11 December 2026 to 3 January 2027, with the final on Sunday 3 January in the Great Hall for the first time. Sessions start at 12:30 and 19:00 GMT; there is no play from 24 to 26 December or on New Year’s Eve.',
          ],
        },
        {
          h2: 'How does the format work, and what is the prize money?',
          p: [
            'All 128 players start in round one and the top 32 are seeded. Matches are played in sets of best of five legs: rounds one and two are best of five sets, rounds three and four best of seven, rising to best of 13 in the final. The prize fund is £5 million, with £1 million for the champion.',
            'A deciding set at 2-2 in legs is won by two clear legs; at 5-5 one sudden-death leg decides. Prize money is paid for the round in which a player goes out, so it does not add up.',
          ],
          table: roundsTable('en'),
        },
        {
          h2: 'What has happened at the World Championship so far?',
          p: [LATEST.en],
          list: STORIES.en,
        },
      ],
      faq: [
        [
          'Who is the defending champion?',
          'Luke Littler. He won the title in 2025 and 2026 and is going for a third in a row; he opened this year with a 3-0 win over Christian Kist.',
        ],
        [
          'When is the final of the World Darts Championship?',
          'On Sunday 3 January 2027, in the evening at Alexandra Palace, best of 13 sets. The semi-finals are on Saturday 2 January and the quarter-finals on New Year’s Day.',
        ],
        [
          'How many sets does a player need to win?',
          'Three in rounds one and two, four in rounds three and four, five in the quarter-finals, six in the semi-finals and seven in the final.',
        ],
        [
          'Which darts do the players throw?',
          'Each seed with a DartFit pro page is linked in the table above, with the dart they throw. To find the dart that fits your own hand, scan it with your phone; it takes about a minute and is free.',
        ],
      ],
    },
  ],
  nl: [
    {
      key: 'wc',
      slug: 'wk-darts',
      title: 'WK darts 2027: speelschema, uitslagen en prijzengeld',
      description:
        'Alle partijen van het WK darts 2026/27 in Ally Pally: het speelschema met Nederlandse tijden, uitslagen met gemiddelden, het format en het prijzengeld.',
      h1: 'WK darts 2026/27: speelschema en uitslagen',
      answer:
        'Het PDC WK darts 2027 loopt van vrijdag 11 december 2026 tot en met zondag 3 januari 2027 in Alexandra Palace in Londen. Alle 128 spelers beginnen in de eerste ronde, de finale gaat over best of 13 sets en de wereldkampioen wint £1 miljoen. Hieronder: alle uitslagen tot nu toe, de geplaatste spelers en het volledige speelschema.',
      sections: [
        {
          h2: 'Wanneer en waar is het WK darts 2026/27?',
          p: [
            'Het WK wordt gespeeld in Alexandra Palace in Noord-Londen, van 11 december 2026 tot en met 3 januari 2027, met de finale op zondag 3 januari voor het eerst in de Great Hall. De sessies beginnen om 13:30 en 20:00 uur Nederlandse tijd; van 24 tot en met 26 december en op oudejaarsdag wordt niet gespeeld.',
          ],
        },
        {
          h2: 'Hoe werkt het format, en hoeveel prijzengeld is er?',
          p: [
            'Alle 128 spelers beginnen in de eerste ronde en de beste 32 zijn geplaatst. Er wordt in sets gespeeld, elke set best of five legs: de eerste twee rondes zijn best of five sets, de derde en vierde ronde best of seven, oplopend tot best of 13 in de finale. Er is £5 miljoen prijzengeld, £1 miljoen voor de kampioen.',
            'Een beslissende set bij 2-2 in legs moet met twee legs verschil gewonnen worden; bij 5-5 beslist één sudden-death-leg. Het prijzengeld hoort bij de ronde waarin je uitgeschakeld wordt en telt dus niet op.',
          ],
          table: roundsTable('nl'),
        },
        {
          h2: 'Wat is er tot nu toe gebeurd op het WK darts?',
          p: [LATEST.nl],
          list: STORIES.nl,
        },
      ],
      faq: [
        [
          'Wie is de titelverdediger?',
          'Luke Littler. Hij won het WK in 2025 en 2026 en gaat voor zijn derde titel op rij; dit jaar begon hij met 3-0 tegen Christian Kist.',
        ],
        [
          'Wanneer is de finale van het WK darts?',
          'Op zondag 3 januari 2027, in de avondsessie in Alexandra Palace, best of 13 sets. De halve finales zijn op zaterdag 2 januari, de kwartfinales op nieuwjaarsdag.',
        ],
        [
          'Hoeveel sets moet je winnen?',
          'Drie in de eerste en tweede ronde, vier in de derde en vierde ronde, vijf in de kwartfinales, zes in de halve finales en zeven in de finale.',
        ],
        [
          'Met welke darts gooien de spelers?',
          'Elke geplaatste speler met een profpagina op DartFit staat gelinkt in de tabel hierboven, met de dart die hij of zij gooit. Wil je weten welke dart bij jouw hand past? Scan je hand met je telefoon; dat duurt ongeveer een minuut en is gratis.',
        ],
      ],
    },
  ],
  de: [
    {
      key: 'wc',
      slug: 'darts-wm',
      title: 'Darts-WM 2027: Spielplan, Ergebnisse und Preisgeld',
      description:
        'Alle Spiele der Darts-WM 2026/27 im Ally Pally: der Spielplan mit deutschen Uhrzeiten, Ergebnisse mit Averages, der Modus und das Preisgeld.',
      h1: 'Darts-WM 2026/27: Spielplan und Ergebnisse',
      answer:
        'Die PDC-Darts-WM 2027 läuft von Freitag, 11. Dezember 2026, bis Sonntag, 3. Januar 2027, im Alexandra Palace in London. Alle 128 Spieler starten in der ersten Runde, das Finale geht über Best of 13 Sätze, und der Weltmeister gewinnt 1 Million Pfund. Unten findest du alle bisherigen Ergebnisse, die Gesetzten und den kompletten Spielplan.',
      sections: [
        {
          h2: 'Wann und wo findet die Darts-WM 2026/27 statt?',
          p: [
            'Die WM wird im Alexandra Palace im Norden Londons gespielt, vom 11. Dezember 2026 bis zum 3. Januar 2027, mit dem Finale am Sonntag, 3. Januar, zum ersten Mal in der Great Hall. Die Sessions beginnen um 13:30 und 20:00 Uhr deutscher Zeit; vom 24. bis 26. Dezember und an Silvester wird nicht gespielt.',
          ],
        },
        {
          h2: 'Wie funktioniert der Modus, und wie viel Preisgeld gibt es?',
          p: [
            'Alle 128 Spieler starten in der ersten Runde, die besten 32 sind gesetzt. Gespielt wird in Sätzen zu je Best of five Legs: die ersten beiden Runden über Best of five Sätze, die dritte und vierte über Best of seven, bis Best of 13 im Finale. Es gibt 5 Millionen Pfund Preisgeld, davon 1 Million für den Weltmeister.',
            'Ein Entscheidungssatz beim Stand von 2:2 in Legs muss mit zwei Legs Vorsprung gewonnen werden; bei 5:5 entscheidet ein Sudden-Death-Leg. Das Preisgeld gilt für die Runde, in der ein Spieler ausscheidet, und wird nicht addiert.',
          ],
          table: roundsTable('de'),
        },
        {
          h2: 'Was ist bei der Darts-WM bisher passiert?',
          p: [LATEST.de],
          list: STORIES.de,
        },
      ],
      faq: [
        [
          'Wer ist Titelverteidiger?',
          'Luke Littler. Er gewann die WM 2025 und 2026 und will den dritten Titel in Folge; in diesem Jahr startete er mit 3:0 gegen Christian Kist.',
        ],
        [
          'Wann ist das Finale der Darts-WM?',
          'Am Sonntag, 3. Januar 2027, in der Abendsession im Alexandra Palace, Best of 13 Sätze. Die Halbfinals sind am Samstag, 2. Januar, die Viertelfinals an Neujahr.',
        ],
        [
          'Wie viele Sätze braucht man zum Sieg?',
          'Drei in der ersten und zweiten Runde, vier in der dritten und vierten, fünf im Viertelfinale, sechs im Halbfinale und sieben im Finale.',
        ],
        [
          'Mit welchen Darts werfen die Spieler?',
          'Jeder Gesetzte mit einer Profiseite bei DartFit ist oben in der Tabelle verlinkt, mit dem Dart, den er oder sie wirft. Welcher Dart zu deiner Hand passt? Scanne sie mit dem Handy; das dauert etwa eine Minute und ist kostenlos.',
        ],
      ],
    },
  ],
};
