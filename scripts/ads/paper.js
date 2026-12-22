/**
 * The paper workshop: everything in the ads is cut from these pieces. Each function returns SVG markup for
 * one thing, drawn around its own origin; `at()` puts it somewhere. 1080 × 1920, y down.
 */
export const C = {
  paper: '#faf8f5',
  stage: '#f1ece3',
  stage2: '#e3d9c8',
  ink: '#1f2937',
  soft: '#5e636b',
  green: '#1e4d3b',
  leaf: '#2f7a5b',
  brass: '#c9822b',
  red: '#d8182f',
  steel: '#8b939e',
  steel2: '#666f7b',
  skin: '#e8b896',
  skin2: '#dba47f',
  nail: '#f6d9c8',
  wood: '#b98a5a',
  wood2: '#a37546',
  white: '#fffdf9',
  sky: '#bcd3dc',
};

/** Place something: position, turn (degrees), size, and an optional paper shadow of its own. */
export const at = (x, y, inner, { r = 0, s = 1, sx = s, sy = s, o = 1, cut = false } = {}) =>
  o <= 0
    ? ''
    : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})" opacity="${o}"${cut ? ' filter="url(#cut)"' : ''}>${inner}</g>`;
/** One sheet of paper: whatever is inside gets rough scissor edges and a shadow. */
export const cut = (inner, id = 'cut') => `<g filter="url(#${id})">${inner}</g>`;
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, colour, w, more = '') =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const rect = (x, y, w, h, r, fill, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;

/** The filters; `seed` changes a few times a second, so the paper seems to be put down again by hand. */
export const defs = (seed) => `<defs>
<filter id="cut" filterUnits="userSpaceOnUse" x="-720" y="-720" width="1440" height="1700" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="${seed}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="c"/>
  <feGaussianBlur in="c" stdDeviation="1.1" result="e"/><feOffset in="e" dx="-1.6" dy="-2" result="eo"/>
  <feComposite in="c" in2="eo" operator="out" result="rim"/><feFlood flood-color="#000" flood-opacity=".16"/><feComposite in2="rim" operator="in" result="rimc"/>
  <feDropShadow in="c" dx="5" dy="11" stdDeviation="7" flood-color="#3b2a14" flood-opacity=".34" result="s"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="rimc"/></feMerge>
</filter>
<filter id="thin" filterUnits="userSpaceOnUse" x="-460" y="-460" width="920" height="920" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="1" seed="${seed + 3}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="c"/>
  <feDropShadow in="c" dx="3" dy="5" stdDeviation="3" flood-color="#3b2a14" flood-opacity=".32"/>
</filter></defs>`;

/** A dart, point to the right, its middle at 0,0; about 620 long. `fat`: where the weight sits (0 back … 1 front). */
export function dart({ flight = C.red, body = C.steel, fat = null, thick = 24 } = {}) {
  const R = thick;
  const barrel =
    fat === null
      ? `M-60,${-R} L150,${-R} Q172,${-R} 178,-10 L178,10 Q172,${R} 150,${R} L-60,${R} Q-78,${R} -78,14 L-78,-14 Q-78,${-R} -60,${-R}Z`
      : `M-78,-15 Q${-20 + fat * 40},-20 ${20 + fat * 80},${-R * 1.5} Q${80 + fat * 80},${-R * 1.55} 178,-11 L178,11 Q${80 + fat * 80},${R * 1.55} ${20 + fat * 80},${R * 1.5} Q${-20 + fat * 40},20 -78,15Z`;
  const rings = [-30, -4, 22, 48, 74, 100, 126]
    .map((x) => `<rect x="${x}" y="-60" width="9" height="120" fill="#00000026"/>`)
    .join('');
  return (
    cut(p('M178,-5 L318,-1.5 L318,1.5 L178,5Z', C.steel2), 'thin') +
    cut(p('M-190,-9 L-74,-9 L-74,9 L-190,9Z', C.ink), 'thin') +
    cut(
      p(
        'M-330,-92 L-232,-92 Q-206,-88 -160,-12 L-160,12 Q-206,88 -232,92 L-330,92 Q-318,46 -318,0 Q-318,-46 -330,-92Z',
        flight,
      ) + line('M-318,0 L-166,0', '#00000030', 5),
    ) +
    `<clipPath id="b${fat === null ? 's' : 'f'}"><path d="${barrel}"/></clipPath>` +
    cut(
      p(barrel, body) +
        `<g clip-path="url(#b${fat === null ? 's' : 'f'})">${rings}<rect x="-90" y="${-R * 0.9}" width="280" height="${R * 0.5}" fill="#ffffff38"/></g>`,
    )
  );
}

/** A ballpoint, point to the right, as long as the dart. */
export const pen = () =>
  cut(p('M196,-24 L252,-11 L252,11 L196,24Z', C.steel) + p('M252,-7 L282,-3 L282,3 L252,7Z', C.steel2)) +
  cut(rect(-270, -27, 470, 54, 16, '#2e5fa8') + rect(-270, -20, 470, 12, 6, '#ffffff40')) +
  cut(rect(-292, -20, 34, 40, 10, C.ink), 'thin') +
  cut(rect(-262, -50, 150, 17, 8, C.brass) + rect(-262, -50, 20, 36, 6, C.brass), 'thin');

/**
 * A hand about to throw, seen from the thumb's side; what it holds lies with its middle at 0,0.
 * `behind` goes under the held thing, `front` (the thumb) over it. `k` 0–1 opens the fingers.
 */
export function hand(k = 0, sleeve = C.green) {
  const f = (d, w = 74) => cut(line(d, C.skin, w));
  const nail = (x, y, r) =>
    `<ellipse cx="${x}" cy="${y}" rx="19" ry="13" fill="${C.nail}" transform="rotate(${r} ${x} ${y})"/>`;
  const crease = (d) => line(d, '#a8693f40', 6);
  const o = k * 40;
  const behind =
    cut(line('M-360,420 L-236,170', C.skin, 150)) +
    cut(
      line('M-660,980 L-372,436', sleeve, 226) +
        p('M-486,372 L-262,490 L-300,566 L-526,446Z', sleeve) +
        line('M-484,398 L-282,504', '#ffffff30', 10),
    ) +
    f(`M-250,70 C-282,-60 -262,${-170 - o} ${-176},${-214 - o}`, 62) +
    f(`M-214,40 C-226,-110 -170,${-206 - o} ${-84},${-196 - o}`, 70) +
    cut(
      p(
        'M-338,196 C-352,60 -300,-30 -214,-48 C-120,-66 -58,-20 -52,54 C-48,140 -92,236 -172,274 C-250,306 -326,290 -338,196Z',
        C.skin,
      ),
    ) +
    f(`M-176,-6 C-150,${-104 - o} -70,${-128 - o} ${20},${-60 - o}`, 72) +
    f(`M-140,2 C-104,${-84 - o} -10,${-112 - o * 1.2} ${88 - k * 18},${-50 - o * 1.2}`, 74) +
    crease(`M-22,${-112 - o} q8,20 2,38`);
  const front = cut(
    line(`M-206,166 C-150,${176 + o * 0.4} -60,${128 + o} ${30 - k * 26},${38 + o}`, C.skin2, 80) +
      nail(36 - k * 26, 32 + o, -42) +
      crease(`M-70,${98 + o * 0.7} q20,10 26,30`),
  );
  return { behind, front };
}

/** A dartboard, 0,0 in the bull, 380 across the middle. */
export function board() {
  const N = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const wedge = (i, r0, r1, fill) => {
    const a = ((i * 18 - 99) * Math.PI) / 180,
      b = a + Math.PI / 10;
    const q = (r, t) => `${(r * Math.cos(t)).toFixed(1)},${(r * Math.sin(t)).toFixed(1)}`;
    return `<path d="M${q(r0, a)} L${q(r1, a)} A${r1},${r1} 0 0 1 ${q(r1, b)} L${q(r0, b)} A${r0},${r0} 0 0 0 ${q(r0, a)}Z" fill="${fill}"/>`;
  };
  let s = '';
  for (let i = 0; i < 20; i++) {
    const dark = i % 2 === 0;
    s +=
      wedge(i, 34, 300, dark ? C.ink : '#efe2c6') +
      wedge(i, 178, 202, dark ? C.red : C.leaf) +
      wedge(i, 278, 302, dark ? C.red : C.leaf);
  }
  const nums = N.map((n, i) => {
    const a = ((i * 18 - 90) * Math.PI) / 180;
    return `<text x="${(341 * Math.cos(a)).toFixed(1)}" y="${(341 * Math.sin(a) + 14).toFixed(1)}" text-anchor="middle" font-size="40" font-weight="800" fill="${C.paper}" font-family="AdDisplay">${n}</text>`;
  }).join('');
  return cut(dot(0, 0, 384, C.ink) + nums) + cut(s + dot(0, 0, 36, C.leaf) + dot(0, 0, 16, C.red), 'thin');
}

/** The phone: your hand on the screen, the points your phone finds, and a green button. `k` 0–1 finds them. */
export function phone(k = 1, screen = 'hand') {
  const pts = [
    [0, 150],
    [-70, 96],
    [-112, 34],
    [-40, -6],
    [-46, -92],
    [0, -14],
    [2, -124],
    [40, -6],
    [50, -92],
    [78, 22],
    [100, -40],
  ];
  const bones = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 4],
    [0, 5],
    [5, 6],
    [0, 7],
    [7, 8],
    [0, 9],
    [9, 10],
  ];
  const n = Math.round(k * pts.length);
  const small = [
    [-150, 60, -112, 30],
    [-40, 20, -46, -96],
    [2, 20, 2, -128],
    [42, 20, 50, -96],
    [80, 44, 101, -44],
  ];
  const picture =
    screen === 'hand'
      ? `${line('M-6,190 L-2,120', C.skin, 118)}${p('M-84,60 Q-70,-16 -10,-16 L60,-14 Q104,0 98,70 Q90,170 0,170 Q-70,160 -84,60Z', C.skin)}${line('M-60,110 Q-96,80 -114,34', C.skin, 50)}${small
          .slice(1)
          .map(([a, b, c, d]) => line(`M${a},${b} L${c},${d}`, C.skin, 44))
          .join('')}` +
        bones
          .slice(0, Math.max(0, n - 1))
          .map(([a, b]) => line(`M${pts[a]} L${pts[b]}`, '#d8182fb0', 5))
          .join('') +
        pts
          .slice(0, n)
          .map(([x, y]) => dot(x, y, 10, C.red))
          .join('')
      : screen;
  return (
    cut(rect(-240, -440, 480, 880, 66, C.ink)) +
    rect(-212, -410, 424, 820, 44, C.paper) +
    rect(-58, -396, 116, 22, 11, C.ink) +
    `<g transform="translate(0 -60) scale(1.3)">${picture}</g>` +
    cut(rect(-160, 270, 320, 86, 43, C.green), 'thin')
  );
}

/** A ceiling lamp hanging from 0,0. */
export const lamp = () =>
  line('M0,-300 L0,150', C.ink, 9) +
  cut(p('M-150,290 Q-140,150 -36,140 L36,140 Q140,150 150,290Z', C.green)) +
  cut(p('M-60,290 A60,44 0 0 0 60,290Z', '#ffd98a'), 'thin');

/** Old-fashioned scales; `tilt` in degrees, right side down when positive. Returns where the pans hang. */
export function scales(tilt) {
  const a = (tilt * Math.PI) / 180,
    L = 330;
  const l = [-L * Math.cos(a), -L * Math.sin(a)],
    r = [L * Math.cos(a), L * Math.sin(a)];
  const pan = ([x, y]) =>
    line(`M${x},${y} L${x - 120},${y + 250} M${x},${y} L${x + 120},${y + 250}`, C.ink, 6) +
    cut(
      p(
        `M${x - 150},${y + 246} L${x + 150},${y + 246} Q${x + 110},${y + 326} ${x},${y + 328} Q${x - 110},${y + 326} ${x - 150},${y + 246}Z`,
        C.brass,
      ),
    );
  return {
    svg:
      cut(
        p('M-26,-20 L26,-20 L36,620 L-36,620Z', C.green) +
          p('M-190,690 Q-170,610 0,606 Q170,610 190,690Z', C.green),
      ) +
      pan(l) +
      pan(r) +
      cut(line(`M${l} L${r}`, C.green, 34) + dot(0, 0, 40, C.brass)),
    left: [l[0], l[1] + 246],
    right: [r[0], r[1] + 246],
  };
}

/** Dad in his chair, from the chest up. `look` −1…1 moves his eyes, `brow` lifts his eyebrows, `mouth` opens it. */
export function dad({ look = 0, brow = 0, mouth = 0 } = {}) {
  return (
    cut(
      p('M-400,560 L-400,40 Q-400,-190 -190,-200 L190,-200 Q400,-190 400,40 L400,560Z', '#9a4a34') +
        rect(-300, -120, 600, 660, 60, '#ad5a41'),
    ) +
    cut(
      p('M-270,560 Q-280,250 -120,214 L120,214 Q280,250 270,560Z', C.leaf) +
        p('M-60,212 L0,330 L60,212Z', C.white) +
        [380, 450, 520].map((y) => dot(0, y, 11, C.brass)).join('') +
        line('M0,330 L0,560', '#00000024', 6),
    ) +
    cut(rect(-52, 130, 104, 120, 44, C.skin2)) +
    cut(dot(-172, 20, 38, C.skin2) + dot(172, 20, 38, C.skin2)) +
    cut(p('M-170,-30 Q-176,-196 0,-200 Q176,-196 170,-30 Q170,180 0,190 Q-170,180 -170,-30Z', C.skin)) +
    cut(
      p(
        'M-182,-30 Q-190,-120 -140,-160 Q-150,-90 -152,-24Z M182,-30 Q190,-120 140,-160 Q150,-90 152,-24Z',
        '#b9b4ab',
      ),
    ) +
    [-68, 68]
      .map(
        (x) =>
          dot(x, -14, 47, C.white) +
          dot(x + look * 21, -12, 17, C.ink) +
          `<circle cx="${x}" cy="-14" r="50" fill="none" stroke="${C.ink}" stroke-width="9"/>`,
      )
      .join('') +
    line('M-18,-18 Q0,-28 18,-18', C.ink, 9) +
    cut(
      line(`M-104,${-88 - brow * 26} Q-68,${-108 - brow * 34} -30,${-90 - brow * 22}`, '#8f8a82', 20) +
        line(`M104,${-88 - brow * 26} Q68,${-108 - brow * 34} 30,${-90 - brow * 22}`, '#8f8a82', 20),
      'thin',
    ) +
    (mouth > 0
      ? `<ellipse cx="0" cy="126" rx="${26 + 8 * mouth}" ry="${6 + 20 * mouth}" fill="#6b2420"/>`
      : line('M-30,126 Q0,134 30,126', '#8a4a34', 8)) +
    cut(
      p(
        'M0,58 Q-58,42 -112,84 Q-128,104 -138,92 Q-128,132 -72,122 Q-26,116 0,92 Q26,116 72,122 Q128,132 138,92 Q128,104 112,84 Q58,42 0,58Z',
        '#8f8a82',
      ),
    ) +
    cut(p('M-26,30 Q-34,70 0,72 Q34,70 26,30 Q12,14 0,14 Q-12,14 -26,30Z', C.skin2), 'thin')
  );
}

/** A speech bubble with its tail towards the bottom. */
export const bubble = (w, h, tail = -60) =>
  cut(
    `<path d="M${-w / 2 + 60},${-h / 2} L${w / 2 - 60},${-h / 2} Q${w / 2},${-h / 2} ${w / 2},${-h / 2 + 60} L${w / 2},${h / 2 - 60} Q${w / 2},${h / 2} ${w / 2 - 60},${h / 2} L${tail + 70},${h / 2} L${tail - 20},${h / 2 + 84} L${tail - 6},${h / 2} L${-w / 2 + 60},${h / 2} Q${-w / 2},${h / 2} ${-w / 2},${h / 2 - 60} L${-w / 2},${-h / 2 + 60} Q${-w / 2},${-h / 2} ${-w / 2 + 60},${-h / 2}Z" fill="${C.white}"/>`,
  );

/** A present; `open` 0–1 lifts the lid. `inside` peeks out between box and lid. */
export function present(open = 0, colour = C.red, ribbon = C.brass, inside = '') {
  const y = -open * 420;
  return (
    cut(rect(-230, -40, 460, 60, 10, '#00000030')) +
    inside +
    cut(rect(-230, -30, 460, 350, 14, colour) + rect(-38, -30, 76, 350, 0, ribbon)) +
    at(
      open * 150,
      y,
      cut(rect(-262, -112, 524, 104, 14, colour) + rect(-38, -112, 76, 104, 0, ribbon)) +
        cut(
          p('M0,-112 Q-150,-250 -166,-150 Q-160,-92 0,-112 Q150,-250 166,-150 Q160,-92 0,-112Z', ribbon) +
            dot(0, -122, 32, ribbon),
        ),
      { r: open * 30 },
    )
  );
}

/** A pair of Christmas socks. */
export function socks(colour = C.leaf) {
  const one = (x, r) =>
    at(
      x,
      0,
      cut(
        p(
          'M-60,-210 L64,-210 L64,40 Q66,84 120,104 Q196,132 190,190 Q184,232 130,232 L-10,232 Q-62,228 -60,170Z',
          colour,
        ) +
          rect(-68, -232, 140, 62, 16, C.white) +
          [-110, -50, 10]
            .map((y) => line(`M-46,${y} L-16,${y - 24} L14,${y} L44,${y - 24}`, C.white, 13))
            .join('') +
          p('M128,112 Q196,132 190,190 Q184,232 130,232 L112,232 Q150,180 128,112Z', C.white),
      ),
      { r },
    );
  return one(-90, -7) + one(70, 6);
}

/** A small Christmas tree in a pot. */
export const tree = (lit = 0) =>
  cut(rect(-34, 180, 68, 170, 8, C.wood2)) +
  cut(p('M-92,270 L92,270 L70,390 L-70,390Z', C.brass)) +
  [
    [0, 330, 300],
    [-90, 250, 240],
    [-180, 170, 180],
    [-270, 100, 120],
  ]
    .map(([dy, , w], i) =>
      cut(
        p(
          `M0,${dy - 150} L${w - i * 6},${dy + 170 - i * 20} Q0,${dy + 206 - i * 20} ${-w + i * 6},${dy + 170 - i * 20}Z`,
          i % 2 ? C.leaf : C.green,
        ),
      ),
    )
    .join('') +
  [
    [-120, 120],
    [90, 150],
    [-30, 40],
    [70, -40],
    [-80, -60],
    [10, -170],
    [160, 90],
    [-190, 160],
  ]
    .map(([x, y], i) => dot(x, y, 19, [C.red, C.brass, '#ffd98a'][(i + lit) % 3]))
    .join('') +
  cut(
    p(
      'M0,-486 L20,-438 L72,-434 L32,-400 L46,-350 L0,-378 L-46,-350 L-32,-400 L-72,-434 L-20,-438Z',
      '#ffc94d',
    ),
  );

/** A shelf full of boxes that all look the same. */
export const shelf = () => {
  let s = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++)
      s += at(
        -425 + c * 170,
        r * 250,
        rect(-70, -100, 140, 200, 10, [C.ink, '#2c3a50', '#222f42'][(r + c) % 3]) +
          rect(-46, -70, 92, 96, 8, C.stage) +
          line('M-30,-22 L30,-22', C.steel2, 11) +
          rect(-46, 46, 92, 12, 6, '#ffffff50'),
      );
    s += rect(-540, r * 250 + 104, 1080, 26, 4, C.wood);
  }
  return cut(s);
};

/** A drawn-by-hand red ring; `k` 0–1 draws it. */
export const ring = (rx, ry, k = 1) =>
  line(
    `M${rx},${-ry * 0.1} C${rx * 0.96},${-ry * 1.2} ${-rx * 0.9},${-ry * 1.35} ${-rx},${ry * 0.05} C${-rx * 1.02},${ry * 1.25} ${rx * 0.9},${ry * 1.3} ${rx * 1.06},${-ry * 0.25}`,
    C.red,
    16,
    `pathLength="1" stroke-dasharray="${k} 1"`,
  );
/** A hole in the plaster. */
export const hole = () =>
  p('M-15,-6 L-6,-17 L8,-13 L17,-2 L9,13 L-7,15Z', '#5a4a38') +
  p('M-15,-6 L-6,-17 L8,-13 L4,-8 L-6,-4Z', '#3a2e20');
export { line, rect, dot, p };
