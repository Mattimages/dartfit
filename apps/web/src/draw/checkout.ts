/**
 * A real dartboard and a darts checkout: the throws that score exactly N, finishing on a double,
 * the way a player would go out (98 = T20, D19).
 */
import { s } from '../h';

export interface Hit {
  /** 1 single, 2 double, 3 treble. */
  m: 1 | 2 | 3;
  /** 1–20, or 25 for the bull. */
  n: number;
}

/** Clockwise from the top. */
export const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const val = (h: Hit) => h.m * h.n;

/**
 * The route for every score that isn't simply a double, the way players and the usual charts go:
 * trebles 20 and 19 first, singles rather than small trebles, and out on tops, 16, 12, 8 or 4. The
 * test checks that each adds up, ends on a double and takes the fewest darts.
 */
const ROUTES = `
170 T20 T20 Bull, 167 T20 T19 Bull, 164 T20 T18 Bull, 161 T20 T17 Bull, 160 T20 T20 D20,
158 T20 T20 D19, 157 T20 T19 D20, 156 T20 T20 D18, 155 T20 T19 D19, 154 T20 T18 D20, 153 T20 T19 D18,
152 T20 T20 D16, 151 T20 T17 D20, 150 T20 T18 D18, 149 T20 T19 D16, 148 T20 T16 D20, 147 T20 T17 D18,
146 T20 T18 D16, 145 T20 T15 D20, 144 T20 T20 D12, 143 T20 T17 D16, 142 T20 T14 D20, 141 T20 T19 D12,
140 T20 T20 D10, 139 T20 T13 D20, 138 T20 T18 D12, 137 T20 T19 D10, 136 T20 T20 D8, 135 T20 T17 D12,
134 T20 T14 D16, 133 T20 T19 D8, 132 T20 T16 D12, 131 T20 T13 D16, 130 T20 T18 D8, 129 T19 T16 D12,
128 T18 T14 D16, 127 T20 T17 D8, 126 T19 T19 D6, 125 25 T20 D20, 124 T20 T16 D8, 123 T19 T16 D9,
122 T18 T18 D7, 121 T20 T11 D14, 120 T20 20 D20, 119 T19 T10 D16, 118 T20 18 D20, 117 T20 17 D20,
116 T20 16 D20, 115 T20 15 D20, 114 T20 14 D20, 113 T20 13 D20, 112 T20 12 D20, 111 T20 19 D16,
110 T20 Bull, 109 T20 9 D20, 108 T20 16 D16, 107 T19 Bull, 106 T20 6 D20, 105 T20 13 D16, 104 T18 Bull,
103 T19 6 D20, 102 T20 10 D16, 101 T17 Bull, 100 T20 D20, 99 T19 10 D16, 98 T20 D19, 97 T19 D20,
96 T20 D18, 95 T19 D19, 94 T18 D20, 93 T19 D18, 92 T20 D16, 91 T17 D20, 90 T18 D18, 89 T19 D16,
88 T16 D20, 87 T17 D18, 86 T18 D16, 85 T15 D20, 84 T20 D12, 83 T17 D16, 82 T14 D20, 81 T19 D12,
80 T20 D10, 79 T13 D20, 78 T18 D12, 77 T19 D10, 76 T20 D8, 75 T17 D12, 74 T14 D16, 73 T19 D8,
72 T16 D12, 71 T13 D16, 70 T18 D8, 69 T19 D6, 68 T20 D4, 67 T17 D8, 66 T10 D18, 65 T19 D4, 64 T16 D8,
63 T13 D12, 62 T10 D16, 61 T15 D8, 60 20 D20, 59 19 D20, 58 18 D20, 57 17 D20, 56 16 D20, 55 15 D20,
54 14 D20, 53 13 D20, 52 12 D20, 51 11 D20, 50 Bull, 49 9 D20, 48 16 D16, 47 15 D16, 46 6 D20,
45 13 D16, 44 12 D16, 43 11 D16, 42 10 D16, 41 9 D16, 39 7 D16, 37 5 D16, 35 3 D16, 33 1 D16,
31 15 D8, 29 13 D8, 27 11 D8, 25 9 D8, 23 7 D8, 21 5 D8, 19 3 D8, 17 1 D8, 15 7 D4, 13 5 D4, 11 3 D4,
9 1 D4, 7 3 D2, 5 1 D2, 3 1 D1`;

const parse = (label: string): Hit =>
  label === 'Bull'
    ? { m: 2, n: 25 }
    : label.startsWith('T')
      ? { m: 3, n: Number(label.slice(1)) }
      : label.startsWith('D')
        ? { m: 2, n: Number(label.slice(1)) }
        : { m: 1, n: Number(label) };

const routes = new Map(
  ROUTES.split(',').map((r) => {
    const [n, ...hits] = r.trim().split(/\s+/);
    return [Number(n), hits.map(parse)];
  }),
);

/** The darts that score exactly `n` and end on a double; null when it can't be done. */
export function checkout(n: number): Hit[] | null {
  if (n >= 2 && n <= 40 && n % 2 === 0) return [{ m: 2, n: n / 2 }];
  return routes.get(n) ?? null;
}

export const hitLabel = (h: Hit) =>
  h.n === 25 ? (h.m === 2 ? 'Bull' : '25') : `${h.m === 3 ? 'T' : h.m === 2 ? 'D' : ''}${h.n}`;
export const hitValue = val;

// Board radii in a −50…50 box (rings a little wider than real life, so a hit reads at phone size).
const R = { bull: 2.6, outer: 6, trebIn: 25.5, trebOut: 29.5, dblIn: 40.5, dblOut: 45, numbers: 48.4 };
const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (r: number, deg: number) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))] as const;

function sector(r0: number, r1: number, a0: number, a1: number) {
  const [x0, y0] = at(r1, a0);
  const [x1, y1] = at(r1, a1);
  const [x2, y2] = at(r0, a1);
  const [x3, y3] = at(r0, a0);
  const f = (v: number) => v.toFixed(2);
  return `M${f(x0)},${f(y0)}A${r1},${r1} 0 0 1 ${f(x1)},${f(y1)}L${f(x2)},${f(y2)}A${r0},${r0} 0 0 0 ${f(x3)},${f(y3)}Z`;
}

/** Centre angle of a number's segment (degrees, SVG: 0 = right, clockwise). */
const angleOf = (n: number) => -90 + ORDER.indexOf(n) * 18;

/** Where a hit lands on the board. */
export function hitPoint(h: Hit): [number, number] {
  if (h.n === 25) return h.m === 2 ? [0, 0] : [0, -(R.bull + R.outer) / 2];
  const r =
    h.m === 3 ? (R.trebIn + R.trebOut) / 2 : h.m === 2 ? (R.dblIn + R.dblOut) / 2 : (R.trebOut + R.dblIn) / 2;
  const [x, y] = at(r, angleOf(h.n));
  return [x, y];
}

export function boardSvg(cls: string): SVGSVGElement {
  const svg = s('svg', { viewBox: '-52 -52 104 104', class: cls, 'aria-hidden': 'true' }) as SVGSVGElement;
  svg.append(s('circle', { r: 51.5, class: 'bc-rim' }));
  ORDER.forEach((n, i) => {
    const a0 = -99 + i * 18;
    const a1 = a0 + 18;
    const even = i % 2 === 0;
    svg.append(
      s('path', { d: sector(R.outer, R.trebIn, a0, a1), class: even ? 'bc-dark' : 'bc-light' }),
      s('path', { d: sector(R.trebIn, R.trebOut, a0, a1), class: even ? 'bc-red' : 'bc-green' }),
      s('path', { d: sector(R.trebOut, R.dblIn, a0, a1), class: even ? 'bc-dark' : 'bc-light' }),
      s('path', { d: sector(R.dblIn, R.dblOut, a0, a1), class: even ? 'bc-red' : 'bc-green' }),
    );
    const [x, y] = at(R.numbers, angleOf(n));
    svg.append(s('text', { x: x.toFixed(2), y: (y + 1.6).toFixed(2), class: 'bc-num' }, String(n)));
  });
  svg.append(s('circle', { r: R.outer, class: 'bc-green' }), s('circle', { r: R.bull, class: 'bc-red' }));
  return svg;
}
