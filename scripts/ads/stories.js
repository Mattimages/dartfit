/**
 * The ads: what is said (per language) and what the paper does meanwhile. Every ad is one small idea a
 * viewer can retell, told in whole sentences, one at a time (owner, 22 Dec: "make it human").
 *
 * A beat is one sentence. Its length follows from how long the sentence takes to read, so every language
 * gets its own timing; the drawing only knows how far each beat is (`b.k`, 0–1, and `b.s`, seconds).
 * Nothing important sits in the top 12%, the bottom 20% or the right 12%: the apps put their buttons there.
 */
import {
  C,
  at,
  cut,
  dart,
  pen,
  hand,
  board,
  phone,
  lamp,
  scales,
  dad,
  bubble,
  present,
  socks,
  tree,
  shelf,
  ring,
  hole,
  rect,
  line,
  dot,
  p,
} from './paper.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const out = (k) => 1 - (1 - clamp(k)) ** 3;
const io = (k) => {
  const x = clamp(k);
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
};
const back = (k) => {
  const x = clamp(k);
  return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
};
/** From `a` seconds on, during `d` seconds, 0 → 1. */
const from = (s, a, d) => clamp((s - a) / d);
/** The little shiver of paper that is moved by hand, a few times a second. */
const shiver = (t, seed, amp = 1) => {
  const n = Math.floor(t * 5);
  const v = Math.sin((n + 1) * 127.1 + seed * 311.7) * 43758.5453;
  return (v - Math.floor(v) - 0.5) * 2 * amp;
};
const bg = (fill) => rect(-60, -60, 1200, 2040, 0, fill);

const END = {
  // Never in Dutch (owner, 22 Dec: "never ever say it's free and takes a minute"); it works well in German.
  nl: '',
  en: 'It’s free and takes a minute.',
  de: 'Kostenlos und in einer Minute fertig.',
};

/** The last scene of every ad: the sentence, the phone looking at a hand, and where to go. */
function ending(b, t, lang, cue, screen) {
  cue('whoosh', 0.1);
  cue('scan', 0.7);
  cue('ding', 1.2);
  const up = back(from(b.s, 0.1, 0.55));
  return {
    svg:
      bg(C.paper) +
      at(510, 1010 + (1 - up) * 1300, phone(from(b.s, 0.7, 1.0), screen), {
        s: 0.72,
        r: -3 + shiver(t, 3, 0.5),
      }),
    url: back(from(b.s, 1.15, 0.4)),
    small: b.s > 1.7 ? END[lang] : '',
  };
}

export const ADS = {
  pen: {
    say: {
      nl: [
        'Pak eens een pen.',
        'En doe nu alsof je gooit.',
        'Kijk even waar je duim zit.',
        'Precies daar wil je het gewicht van je dart hebben.',
        '',
        'Wij zoeken de dart die daarbij past.',
      ],
      en: [
        'Grab a pen.',
        'Now pretend to throw it.',
        'Look where your thumb is.',
        'That’s exactly where you want the weight of your dart.',
        '',
        'We’ll find the dart that goes with it.',
      ],
      de: [
        'Nimm mal einen Stift.',
        'Und jetzt tu so, als würdest du werfen.',
        'Schau mal, wo dein Daumen sitzt.',
        'Genau dort willst du das Gewicht von deinem Dart haben.',
        '',
        'Wir finden den Dart, der dazu passt.',
      ],
    },
    min: [1.8, 2.7, 2.5, 3.2, 1.5, 4.2],
    music: 'stroll',
    draw(i, b, t, lang, cue) {
      if (i === 5) return ending(b, t, lang, cue);
      const wall = bg('#f2c55c');
      if (i === 0) {
        cue('drop', 0.42);
        cue('tap', 0.62);
        const k = from(b.s, 0.1, 0.34);
        return {
          svg:
            wall +
            at(540, lerp(-300, 1060, k * k), pen(), {
              s: 1.35,
              r: -24 + (b.s > 0.44 ? Math.sin((b.s - 0.44) * 22) * 9 * Math.exp(-(b.s - 0.44) * 5) : 0),
            }),
        };
      }
      const grab = i === 1 ? back(from(b.s, 0, 0.4)) : 1;
      // Two practice swings: back to the eye, and forward again.
      const swing =
        i === 1
          ? Math.sin(clamp((b.s - 0.7) / 0.75, 0, 2) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5
          : i === 4
            ? 0
            : 0;
      const pull = i === 1 && b.s > 0.7 ? swing : 0;
      if (i === 1) {
        cue('grab', 0.12);
        cue('swish', 1.2);
        cue('swish', 1.95);
      }
      const zoom =
        i === 2
          ? lerp(1, 1.42, io(from(b.s, 0, 0.6)))
          : i === 3
            ? lerp(1.42, 1.12, io(from(b.s, 0, 0.5)))
            : 1;
      const swap = i >= 3;
      const boing = i === 3 ? 1 + 0.16 * Math.sin(clamp(from(b.s, 0.55, 0.4)) * Math.PI) : 1;
      const isDart = i > 3 || (swap && b.s > 0.6);
      const throwK = i === 4 ? from(b.s, 0.42, 0.3) : 0;
      const back4 = i === 4 ? Math.sin(clamp(b.s / 0.42) * Math.PI) : 0;
      const h = hand(i === 4 && b.s > 0.42 ? 1 : 0, C.green);
      const thing = isDart ? dart({ fat: 0.62, flight: C.red, thick: 27 }) : pen();
      const x = 560 - pull * 120 - back4 * 130 + (1 - grab) * -900,
        y = 1120 - pull * 40 - back4 * 40 + (1 - grab) * 700;
      const scale = 1.12 * zoom;
      const px = lerp(540, 470, (zoom - 1) / 0.42),
        py = lerp(1120, 1080, (zoom - 1) / 0.42);
      let svg = wall;
      if (i === 4) {
        cue('swish', 0.42);
        cue('thunk', 0.76);
        cue('cheer', 0.84);
        const bx = 1500 - 960 * io(from(b.s, 0.3, 0.42));
        svg += at(bx, 1010, board(), {
          s: 1.12,
          r: b.s > 0.76 ? Math.sin((b.s - 0.76) * 40) * 2.2 * Math.exp(-(b.s - 0.76) * 7) : 0,
        });
        svg += at(x - throwK * 1500, y + throwK * 200, h.behind + h.front, { s: scale, r: -back4 * 8 });
        // It flies off, and lands in the middle seen from the front: the flight and a bit of barrel.
        if (b.s < 0.76)
          svg += at(
            lerp(x, bx, throwK),
            lerp(y, 1010, throwK) - Math.sin(throwK * Math.PI) * 60,
            at(0, 0, thing, { s: lerp(scale, 0.62, throwK) }),
            { r: -8 * throwK },
          );
        else svg += at(540 - 128, 1010 + 74, at(0, 0, thing, { s: 0.62, r: -30 }), {});
        return { svg };
      }
      svg += at(
        px,
        py,
        at(x - 540, y - 1120, h.behind + at(0, 0, thing, { s: boing }) + h.front, {
          r: -pull * 7 + shiver(t, 1, 0.5),
        }),
        { s: scale },
      );
      if (i === 2) {
        cue('pencil', 0.75);
        svg += at(px + 30 * scale, py + 30 * scale, ring(122, 92, io(from(b.s, 0.7, 0.55))), {
          s: scale / 1.12,
          r: -14,
        });
      }
      if (i === 3) {
        cue('poof', 0.58);
        const k = from(b.s, 0.55, 0.3);
        if (k > 0 && k < 1)
          for (let q = 0; q < 9; q++)
            svg += at(
              px + Math.cos(q * 0.7) * (120 + 330 * out(k)),
              py + Math.sin(q * 0.7) * (60 + 230 * out(k)),
              cut(dot(0, 0, 40 * (1 - k) + 6, C.white), 'thin'),
            );
        const a = back(from(b.s, 1.2, 0.35));
        if (a > 0) {
          cue('tap', 1.2);
          svg += at(
            px + 86 * scale,
            py - 330 + (1 - a) * -200 + Math.sin(t * 7) * 12,
            cut(p('M-34,-130 L34,-130 L34,20 L84,20 L0,120 L-84,20 L-34,20Z', C.red)),
            { s: 0.9 },
          );
        }
      }
      return { svg };
    },
  },

  excuses: {
    say: {
      nl: [
        'Het lag aan de vloer.',
        'Het lag aan het licht.',
        'Het lag aan mijn schouder.',
        'Het lag aan jou, want jij stond te praten.',
        'Of lag het gewoon aan je dart?',
        'Met een dart die bij je past heb je één excuus minder.',
      ],
      en: [
        'It was the floor.',
        'It was the light.',
        'It was my shoulder.',
        'It was you, because you were talking.',
        'Or was it just your dart?',
        'With the right dart, you’ve got one less excuse.',
      ],
      de: [
        'Es lag am Boden.',
        'Es lag am Licht.',
        'Es lag an meiner Schulter.',
        'Es lag an dir, weil du geredet hast.',
        'Oder lag es einfach an deinem Dart?',
        'Mit dem richtigen Dart hast du eine Ausrede weniger.',
      ],
    },
    min: [1.9, 1.9, 2.0, 2.5, 2.5, 4.4],
    music: 'pub',
    /** The beats in which the music holds its breath. */
    hush: [4],
    draw(i, b, t, lang, cue) {
      const wall = '#7fae9b';
      // Where the four darts end up: everywhere but in the board.
      const miss = [
        [96, 1330, -142],
        [985, 690, -40],
        [98, 760, -150],
        [968, 1360, -36],
      ];
      if (i <= 3) {
        const hit = 0.3;
        cue('swish', hit - 0.16);
        cue('thunk', hit);
        const quake = b.s > hit ? Math.sin((b.s - hit) * 46) * 10 * Math.exp(-(b.s - hit) * 9) : 0;
        const floor = i === 0 ? Math.sin(clamp((b.s - 0.7) / 1.1) * Math.PI * 2) * 5 : 0;
        if (i === 0) cue('creak', 0.8);
        const swing = i === 1 ? Math.sin((b.s - 0.5) * 6) * 20 * from(b.s, 0.5, 0.2) : Math.sin(t * 2) * 2;
        const dark = i === 1 && [0.7, 0.86, 1.15].some((x) => b.s > x && b.s < x + 0.08);
        if (i === 1) {
          cue('flicker', 0.7);
          cue('flicker', 1.15);
        }
        let s =
          bg(wall) +
          rect(-60, 1560, 1200, 500, 0, C.wood) +
          [0, 1, 2, 3]
            .map((q) => line(`M${-60 + q * 380},1560 L${-220 + q * 520},1960`, C.wood2, 9))
            .join('') +
          cut(rect(-60, 1530, 1200, 46, 0, C.paper));
        s += at(540, 1010 + quake * 0.4, board(), { s: 0.98 });
        for (let q = 0; q <= i; q++) {
          const [hx, hy, r] = miss[q];
          const k = q < i ? 1 : from(b.s, 0.12, hit - 0.12);
          const fall = q === 2 && i === 2 ? from(b.s, 1.1, 0.5) ** 2 : q === 2 && i > 2 ? 1 : 0;
          s += k >= 1 ? at(hx, hy, hole(), { s: 1.5 }) : '';
          if (q === 2 && i === 2) {
            cue('slip', 1.05);
            cue('tap', 1.62);
          }
          // The point is in the hole; the dart hangs from it.
          const a = (r * Math.PI) / 180,
            len = 0.62 * 318;
          const sx = hx - Math.cos(a) * len,
            sy = hy - Math.sin(a) * len;
          const X = lerp(540 + (sx - 540) * 0.2, sx, k),
            Y = lerp(2100, sy, k);
          s += at(
            fall >= 1 ? 720 : X + fall * (720 - sx),
            fall >= 1 ? 1690 : Y + fall * (1690 - sy),
            dart({ flight: [C.red, C.brass, C.leaf, C.red][q] }),
            { s: lerp(1.5, 0.62, k), r: fall >= 1 ? 4 : r + fall * 150 + (q === i ? quake * 0.5 : 0) },
          );
        }
        let front = '';
        if (i === 1) front = at(300, 560, at(0, 0, lamp(), { r: swing }), { s: 0.9 });
        if (i === 3) {
          const k = back(from(b.s, 0.55, 0.3));
          cue('bla', 0.6);
          cue('bla', 0.95);
          cue('bla', 1.3);
          front += at(
            330,
            1560 + (1 - k) * 500,
            bubble(430, 190, -90) +
              `<text x="0" y="22" text-anchor="middle" font-family="AdHand" font-size="96" fill="${C.ink}">${['bla', 'bla bla', 'bla bla bla'][Math.min(2, Math.floor(clamp(b.s - 0.6, 0, 9) / 0.35))]}</text>`,
            { r: -5 + shiver(t, 2, 1.4), s: 1 },
          );
        }
        return {
          svg:
            at(540, 960, at(-540, -960, s), { r: floor, s: 1 + Math.abs(floor) * 0.012 }) +
            front +
            (dark ? rect(-60, -60, 1200, 2040, 0, '#0b1420b8') : ''),
        };
      }
      if (i === 4) {
        cue('hmm', 0.1);
        cue('tap', 1.2);
        const k = back(from(b.s, 0, 0.5));
        const q = back(from(b.s, 1.2, 0.35));
        return {
          svg:
            bg('#f2c55c') +
            at(540, lerp(1900, 1080, k), dart({ flight: C.red, thick: 26 }), {
              s: 1.5,
              r: -18 + Math.sin(t * 3) * 5,
            }) +
            (q > 0
              ? at(
                  840,
                  820,
                  cut(
                    `<text x="0" y="0" text-anchor="middle" font-family="AdDisplay" font-size="420" fill="${C.red}">?</text>`,
                  ),
                  { s: 0.8 * q, r: 12 + shiver(t, 9, 2) },
                )
              : ''),
        };
      }
      return ending(b, t, lang, cue);
    },
  },

  pros: {
    say: {
      nl: [
        'Gian van Veen gooit met 21 gram.',
        'Ryan Searle gooit met 32 gram.',
        'En ze horen allebei bij de besten van de wereld.',
        'Dus welke dart past er dan bij jou?',
        'Kijk welke prof net zo gooit als jij.',
      ],
      en: [
        'Gian van Veen throws 21\u00a0gram darts.',
        'Ryan Searle throws 32\u00a0gram darts.',
        'And they’re both among the best in the world.',
        'So which dart suits you?',
        'Find out which pro throws like you.',
      ],
      de: [
        'Gian van Veen spielt mit 21 Gramm.',
        'Ryan Searle spielt mit 32 Gramm.',
        'Und beide gehören zu den Besten der Welt.',
        'Welcher Dart passt also zu dir?',
        'Schau, welcher Profi so wirft wie du.',
      ],
    },
    /** During the World Championship (until 3 January 2027) the ad may open on this. */
    wk: {
      nl: 'Kijk je ook naar het WK darts?',
      en: 'Watching the darts at Ally Pally?',
      de: 'Schaust du auch die Darts-WM?',
    },
    min: [2.5, 2.6, 2.8, 2.4, 4.4],
    music: 'march',
    draw(i, b, t, lang, cue) {
      if (i === -1) {
        cue('crowd', 0.05);
        cue('thunk', 0.75);
        const k = from(b.s, 0.5, 0.25);
        const tv =
          cut(rect(-400, -300, 800, 560, 46, C.ink)) +
          rect(-360, -262, 720, 470, 22, '#2e5fa8') +
          at(0, -26, board(), { s: 0.56 }) +
          at(lerp(300, 74, k), lerp(260, 44, k), dart({ flight: C.brass }), {
            s: lerp(0.8, 0.34, k),
            r: -150,
            o: k > 0 ? 1 : 0,
          }) +
          cut(p('M-150,262 L150,262 L190,330 L-190,330Z', C.ink), 'thin');
        return {
          svg:
            bg('#d9694f') +
            rect(-60, 1420, 1200, 600, 0, '#b9503a') +
            at(
              540,
              1400,
              cut(rect(-520, 0, 1040, 120, 14, C.wood) + rect(-480, 120, 960, 300, 10, C.wood2)),
            ) +
            at(540, 1070, tv, { s: 1.08, r: shiver(t, 4, 0.4) }),
        };
      }
      const wall = bg('#9cc3cf');
      if (i <= 3) {
        const slam = 0.62;
        let tilt;
        if (i === 0) {
          cue('grab', 0.2);
          cue('clink', 0.62);
          tilt = b.s < 0.62 ? 0 : -13 * (1 - Math.exp(-(b.s - 0.62) * 6) * Math.cos((b.s - 0.62) * 9));
        } else if (i === 1) {
          cue('drop', 0.45);
          cue('slam', slam);
          cue('whee', slam + 0.05);
          tilt =
            b.s < slam ? -13 : 17 * (1 - Math.exp(-(b.s - slam) * 7) * 1.7 * Math.cos((b.s - slam) * 13));
        } else if (i === 2) {
          tilt = lerp(17, 0, io(from(b.s, 0.1, 0.7)));
        } else tilt = Math.sin(t * 2.4) * 5;
        const sc = scales(tilt);
        const o = { x: 505, y: 900, s: 0.98 };
        const on = ([x, y], what, dx = 0, dy = 0, r = 0) =>
          at(o.x + (x + dx) * o.s, o.y + (y - 26 + dy) * o.s, what, { r });
        const light = at(0, 0, dart({ flight: '#f08a24', thick: 20 }), { s: 0.46 });
        const heavy = at(0, 0, dart({ flight: C.green, thick: 46 }), { s: 0.52 });
        let svg = wall + rect(-60, 1570, 1200, 500, 0, C.wood) + at(o.x, o.y, sc.svg, { s: o.s });
        const fly = i === 1 && b.s > slam ? b.s - slam : 0;
        if (i === 0) {
          const k = from(b.s, 0.2, 0.42);
          svg += on(sc.left, light, 0, -900 * (1 - k * k), 0);
        } else if (i === 1)
          svg += fly
            ? fly < 0.9
              ? on(sc.left, light, fly * 260, -2500 * fly, fly * 620)
              : ''
            : on(sc.left, light);
        else if (i === 2) {
          const k = from(b.s, 0.2, 0.5);
          svg += on(sc.left, light, 0, -1100 * (1 - k * k), 0);
          cue('clink', 0.7);
        }
        if (i === 1) {
          const k = from(b.s, 0.3, slam - 0.3);
          svg += on(sc.right, heavy, 0, -1200 * (1 - k * k) - 8);
        } else if (i === 2) svg += on(sc.right, heavy, 0, -8);
        if (i === 1 && fly && fly < 0.3)
          svg = at(540, 960, at(-540, -960, svg), { r: Math.sin(fly * 70) * 1.4 * (1 - fly / 0.3) });
        if (i === 2) {
          cue('tada', 0.9);
          const k = from(b.s, 0.9, 1.4);
          if (k > 0)
            for (let q = 0; q < 26; q++)
              svg += at(
                ((q * 173) % 1000) + 40 + Math.sin(t * 3 + q) * 20,
                -80 + 1500 * k * (0.6 + ((q * 7) % 10) / 14),
                rect(-13, -20, 26, 40, 4, [C.red, C.brass, C.white, C.green][q % 4]),
                { r: q * 40 + t * 160 },
              );
        }
        if (i === 3) {
          cue('hmm', 0.1);
          const k = back(from(b.s, 0.1, 0.4));
          svg +=
            on(
              sc.left,
              cut(
                `<text x="0" y="0" text-anchor="middle" font-family="AdDisplay" font-size="300" fill="${C.red}">?</text>`,
              ),
              0,
              10,
              0,
            ).replace('scale(1.000 1.000)', `scale(${k.toFixed(3)} ${k.toFixed(3)})`) +
            on(
              sc.right,
              cut(
                `<text x="0" y="0" text-anchor="middle" font-family="AdDisplay" font-size="300" fill="${C.red}">?</text>`,
              ),
              0,
              10,
              0,
            ).replace('scale(1.000 1.000)', `scale(${k.toFixed(3)} ${k.toFixed(3)})`);
        }
        return { svg };
      }
      return ending(b, t, lang, cue);
    },
  },

  gift: {
    say: {
      nl: [
        'Vraag je vader wat hij voor zijn verjaardag wil.',
        '“Niks.”',
        'Maar jij weet best wat hij wil.',
        'Alleen, welke van al deze doosjes?',
        'Vertel ons hoe lang hij is en hoe hij gooit.',
        '“Dat had toch niet gehoeven.”',
        'Vind de darts die bij je vader passen.',
      ],
      en: [
        'Ask your dad what he wants for his birthday.',
        '“Nothing.”',
        'But you know exactly what he wants.',
        'You just don’t know which ones.',
        'Tell us how tall he is and how he throws.',
        '“Oh, you shouldn’t have.”',
        'Find the darts that suit your dad.',
      ],
      de: [
        'Frag deinen Vater, was er sich zum Geburtstag wünscht.',
        '„Nichts.“',
        'Aber du weißt genau, was er will.',
        'Du weißt nur nicht, welche.',
        'Sag uns, wie groß er ist und wie er wirft.',
        '„Das wäre doch nicht nötig gewesen.“',
        'Finde die Darts, die zu deinem Vater passen.',
      ],
    },
    bubbles: [1, 5],
    min: [2.6, 1.6, 2.5, 2.4, 2.8, 2.5, 4.4],
    music: 'waltz',
    /** The beats in which the music holds its breath. */
    hush: [1],
    draw(i, b, t, lang, cue) {
      const room =
        bg('#e9b872') +
        [0, 1, 2, 3, 4, 5].map((q) => rect(-40 + q * 200, -60, 90, 2040, 0, '#ffffff1c')).join('') +
        rect(-60, 1640, 1200, 400, 0, '#8d5a3b');
      if (i <= 2 || i === 5) {
        const brow =
          i === 0 ? 0.2 + 0.5 * from(b.s, 1.0, 0.2) : i === 1 ? 0 : i === 2 ? (b.s > 1.2 ? 1 : 0) : 1;
        const look = i === 2 ? io(from(b.s, 0.5, 0.25)) * (b.s > 1.75 ? 0 : 1) : i === 5 ? 0 : 0;
        const talk =
          (i === 1 && b.s > 0.15 && b.s < 0.6) || (i === 5 && b.s > 0.5 && b.s < 1.7)
            ? Math.floor(b.s * 8) % 2
              ? 0.9
              : 0.25
            : 0;
        if (i === 0) cue('grab', 0.05);
        if (i === 1) cue('grunt', 0.15);
        if (i === 2) {
          cue('tick', 0.5);
          cue('tick', 0.62);
          cue('tick', 1.2);
        }
        if (i === 5) {
          cue('paper', 0.1);
          cue('grunt', 0.5);
          cue('tada', 0.2);
        }
        const up = i === 0 ? back(from(b.s, 0, 0.45)) : 1;
        const peek = i === 2 ? io(from(b.s, 0.1, 0.5)) : 0;
        let svg = room;
        if (i === 2 || i === 1) svg += at(lerp(1500, 818, peek), 800, board(), { s: 0.5 });
        svg += at(500 - peek * 60, 1180 + (1 - up) * 1200, dad({ look, brow, mouth: talk }), {
          s: 1.16,
          r: shiver(t, 6, 0.4),
        });
        if (i === 5)
          svg += at(500, 1560 + (1 - back(from(b.s, 0.05, 0.35))) * 700, present(0, C.red, C.brass), {
            s: 0.8,
            r: shiver(t, 8, 1),
          });
        return { svg };
      }
      if (i === 3) {
        cue('whoosh', 0.05);
        cue('hmm', 1.0);
        const x = lerp(1200, 0, out(from(b.s, 0, 0.5))) - from(b.s, 0.5, 3) * 70;
        return { svg: bg('#cfd9c4') + at(560 + x, 780, shelf(), { s: 1.16 }) };
      }
      if (i === 4) {
        cue('grab', 0.1);
        cue('pencil', 0.5);
        // A slat comes down along the ruler until it rests on his head.
        const k = io(from(b.s, 0.5, 0.8));
        const y = lerp(700, 1096, k);
        let svg =
          room +
          at(845, 1155, cut(rect(-75, -505, 150, 1010, 8, C.white))) +
          Array.from({ length: 18 }, (_, q) =>
            line(`M770,${700 + q * 54} L${770 + (q % 3 ? 44 : 84)},${700 + q * 54}`, C.ink, 7),
          ).join('');
        svg += at(430, 1290, dad({ look: 0.9 * from(b.s, 0.6, 0.2), brow: from(b.s, 1.25, 0.15) }), {
          s: 0.94,
        });
        cue('tap', 1.28);
        svg += at(
          615,
          y - 22,
          cut(rect(-345, -22, 690, 44, 10, C.brass) + rect(285, -48, 60, 96, 10, C.red)),
        );
        return { svg };
      }
      // No hand to scan when it's a present: the phone shows dad, and then his dart.
      const k = back(from(b.s, 0.95, 0.35));
      const his =
        at(0, -88, dad({ look: 0, brow: from(b.s, 1.1, 0.15), mouth: 0 }), { s: 0.35 }) +
        (k > 0 ? at(0, 172, dart({ flight: C.brass, thick: 27 }), { s: 0.46 * k }) : '');
      return ending(b, t, lang, cue, his);
    },
  },

  socks: {
    say: {
      nl: [
        'Wat kreeg jij met kerst?',
        'Sokken.',
        'Sokken.',
        'En nog meer sokken.',
        'Sokken passen iedereen.',
        'Darts niet.',
        'Geef jezelf iets dat echt bij je hand past.',
      ],
      en: [
        'What did you get for Christmas?',
        'Socks.',
        'Socks.',
        'And more socks.',
        'Socks fit everyone.',
        'Darts don’t.',
        'Get yourself something that fits your hand.',
      ],
      de: [
        'Was gab es bei dir zu Weihnachten?',
        'Socken.',
        'Socken.',
        'Und noch mehr Socken.',
        'Socken passen jedem.',
        'Darts nicht.',
        'Gönn dir etwas, das wirklich zu deiner Hand passt.',
      ],
    },
    min: [2.1, 1.25, 1.2, 1.7, 2.0, 1.9, 4.4],
    music: 'jingle',
    /** The beats in which the music holds its breath. */
    hush: [5],
    draw(i, b, t, lang, cue) {
      const wall =
        bg('#c23a44') +
        Array.from({ length: 30 }, (_, q) =>
          dot((q * 397) % 1080, (q * 611) % 1560, 9 + (q % 3) * 4, '#ffffff2b'),
        ).join('') +
        rect(-60, 1580, 1200, 500, 0, '#7d2230');
      const pair = [C.leaf, C.brass, '#2e5fa8'];
      const box = [
        [C.leaf, C.brass],
        ['#2e5fa8', C.white],
        [C.brass, C.green],
      ];
      if (i <= 3) {
        const n = Math.max(0, i - 1);
        let svg = wall + at(850, 1130, tree(Math.floor(t * 3)), { s: 1.14 });
        // The pile so far.
        const pile = Array.from({ length: n }, (_, q) =>
          at(170 + q * 560, 1640 - (q % 2) * 20, socks(pair[q]), { s: 0.62, r: -18 + q * 30 }),
        ).join('');
        const open = i === 0 ? 0 : back(from(b.s, 0.05, 0.22));
        const shake = i === 0 ? Math.sin(b.s * 34) * 4 * (Math.floor(b.s * 1.6) % 2) : 0;
        const enter = i === 0 ? back(from(b.s, 0.1, 0.4)) : i === 1 ? 1 : back(from(b.s, 0, 0.12));
        const w = Math.max(0, i - 1);
        if (i === 0) {
          cue('grab', 0.1);
          cue('rattle', 0.65);
          cue('rattle', 1.85);
        } else {
          cue('paper', 0.05);
          cue('boing', 0.2);
        }
        svg +=
          at(
            lerp(-500, 440, enter),
            1330,
            present(
              open,
              box[w][0],
              box[w][1],
              open > 0 ? at(0, lerp(120, -240, open), socks(pair[w]), { s: 0.92 }) : '',
            ),
            { s: 1.05, r: shake },
          ) + pile;
        return { svg };
      }
      if (i === 4) {
        cue('boing', 0.1);
        cue('boing', 0.45);
        cue('boing', 0.8);
        let svg = wall;
        [
          [250, 1000, 0.8],
          [560, 1180, 1.0],
          [860, 980, 0.74],
        ].forEach(([x, y, s], q) => {
          const k = back(from(b.s, q * 0.3, 0.35));
          if (k > 0)
            svg += at(x, y + (1 - k) * 900 - Math.abs(Math.sin(t * 5 + q)) * 34, socks(pair[q]), {
              s,
              r: Math.sin(t * 5 + q) * 7,
            });
        });
        return { svg };
      }
      if (i === 5) {
        cue('swish', 0.05);
        cue('thunk', 0.22);
        const k = from(b.s, 0, 0.22);
        const q = b.s > 0.22 ? Math.sin((b.s - 0.22) * 44) * 5 * Math.exp(-(b.s - 0.22) * 6) : 0;
        return {
          svg:
            wall +
            at(540, 1080, socks(C.leaf), { s: 1.5, r: q * 0.5 }) +
            at(lerp(-700, 372, k), lerp(1500, 1130, k), dart({ flight: C.brass, thick: 27 }), {
              s: 1.05,
              r: -14 + q,
            }),
        };
      }
      return ending(b, t, lang, cue);
    },
  },
};

/** How long a sentence stays: long enough to read it twice, never shorter than its scene needs. */
export function beatsOf(id, lang) {
  const [name, wk] = id.split('-');
  const ad = ADS[name];
  const rows = ad.say[lang].map((text, i) => ({
    i,
    text,
    d: Math.max(ad.min[i], text ? 0.7 + text.length * 0.047 : 0),
  }));
  if (wk) rows.unshift({ i: -1, text: ad.wk[lang], d: Math.max(2, 0.7 + ad.wk[lang].length * 0.047) });
  let at0 = 0;
  for (const r of rows) {
    r.d = Math.round(r.d * 15) / 15;
    r.at = at0;
    at0 += r.d;
  }
  return { ad, rows, seconds: at0 };
}
