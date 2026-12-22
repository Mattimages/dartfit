/** Compares what the scan made of the bench's pictures with the truth. Called by run.mjs. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  around,
  cardHomography,
  checkHandFrame,
  dist,
  findCard,
  freeDimensions,
  handDimensionsFromMm,
  handDimensionsPx,
  landmarksToMm,
  mappingFromTaps,
  median,
  type Homography,
  type Landmark,
  type Quad,
  type Rect,
  type View,
} from '@dartfit/engine';

const [mode, out] = process.argv.slice(2) as ['hands' | 'sides' | 'turned' | 'cards', string];
const pct = (x: number, d = 0) => `${(100 * x).toFixed(d)}%`;
const at = (v: number[], p: number) => [...v].sort((a, b) => a - b)[Math.floor((v.length - 1) * p)] ?? NaN;
const share = <T>(list: T[], ok: (x: T) => boolean) => pct(list.filter(ok).length / Math.max(1, list.length));
const read = <T>(file: string) => JSON.parse(readFileSync(join(out, file), 'utf8')) as T[];

interface HandRow {
  c: { set: 'flat' | 'any'; w: number; h: number; dir: number; palm: boolean };
  lm: Landmark[] | null;
}
function hands() {
  const all = read<HandRow>('hands.json');
  const rows = all.filter((r) => r.lm) as Array<HandRow & { lm: Landmark[] }>;
  const ratio = (r: (typeof rows)[number]) => {
    const d = handDimensionsPx(r.lm, r.c.w, r.c.h);
    return d.middleLength / d.palmWidth;
  };
  const flat = rows.filter((r) => r.c.set === 'flat');
  const any = rows.filter((r) => r.c.set === 'any');
  // The back and the palm of a hand read a little differently; each is compared with its own flat hands.
  const own = (palm: boolean) => median(flat.filter((r) => r.c.palm === palm).map(ratio));
  const ref = { back: own(false), palm: own(true) };
  const error = (r: (typeof rows)[number]) => Math.abs(Math.log(ratio(r) / (r.c.palm ? ref.palm : ref.back)));
  console.log(`\nA hand was seen in ${rows.length} of ${all.length} pictures.`);
  for (const ease of [0, 1]) {
    const pass = (r: (typeof rows)[number]) => !checkHandFrame(r.lm, { aspect: r.c.w / r.c.h, ease });
    const errors = any.filter(pass).map(error);
    const sideways = flat.filter((r) => Math.abs(Math.abs(r.c.dir) - 90) < 35);
    console.log(
      `${ease ? 'After a while' : 'At once'}: flat hands accepted ${share(flat, pass)} (held sideways ${share(sideways, pass)}), any pose ${share(any, pass)};`,
      `finger-to-palm proportion of those off by ${pct(at(errors, 0.5), 1)} (median), ${pct(at(errors, 0.9), 1)} (one in ten)`,
    );
  }
}

interface SideRow {
  c: { w: number; h: number; pose: number; palm: boolean; mirror: boolean };
  lm: Landmark[] | null;
  which: { label: string; score: number } | null;
}
/** One hand in one pose, seen from the back and from the palm: what that does to the measurements. */
function sides() {
  const rows = read<SideRow>('sides.json');
  const seen = rows.filter((r) => r.lm && r.which) as Array<
    SideRow & { lm: Landmark[]; which: { label: string; score: number } }
  >;
  console.log(`\nA hand was seen in ${seen.length} of ${rows.length} pictures.`);
  const cross = (r: (typeof seen)[number]) => {
    const P = (i: number) => ({ x: r.lm[i]!.x * r.c.w, y: r.lm[i]!.y * r.c.h });
    const [a, b, c] = [P(0), P(5), P(17)];
    return Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  };
  for (const palm of [false, true])
    for (const mirror of [false, true]) {
      const g = seen.filter((r) => r.c.palm === palm && r.c.mirror === mirror);
      const count: Record<string, number> = {};
      for (const r of g) {
        const k = `${r.which.label}${cross(r) > 0 ? '+' : '-'}`;
        count[k] = (count[k] ?? 0) + 1;
      }
      console.log(
        palm ? 'palm' : 'back',
        mirror ? 'right' : 'left',
        JSON.stringify(count),
        'score',
        median(g.map((r) => r.which.score)).toFixed(2),
      );
    }
  const dims = (r: (typeof seen)[number]) => handDimensionsPx(r.lm, r.c.w, r.c.h);
  const get = {
    'finger to palm': (r: (typeof seen)[number]) => dims(r).middleLength / dims(r).palmWidth,
    'palm to hand': (r: (typeof seen)[number]) => dims(r).palmWidth / dims(r).handLength,
    'middle finger to hand': (r: (typeof seen)[number]) => dims(r).middleLength / dims(r).handLength,
    'index finger to hand': (r: (typeof seen)[number]) => dims(r).indexLength / dims(r).handLength,
  };
  for (const [name, f] of Object.entries(get)) {
    const d: number[] = [];
    for (const r of seen.filter((x) => x.c.palm)) {
      const back = seen.find((x) => !x.c.palm && x.c.pose === r.c.pose && x.c.mirror === r.c.mirror);
      if (back) d.push(f(r) / f(back) - 1);
    }
    console.log(
      `${name}: palm against back ${pct(median(d), 1)} (from ${pct(at(d, 0.1), 1)} to ${pct(at(d, 0.9), 1)}), ${d.length} pairs`,
    );
  }
}

interface TurnedRow {
  c: { w: number; h: number; straight: boolean; fingers: number };
  lm: Landmark[] | null;
}
/** Hands turned away from the camera without a card: which are measured, and how far off. */
function turned() {
  const rows = read<TurnedRow>('turned.json').filter((r) => r.lm) as Array<TurnedRow & { lm: Landmark[] }>;
  const ways = {
    'flat picture': (r: (typeof rows)[number]) => handDimensionsPx(r.lm, r.c.w, r.c.h),
    'depth counted in': (r: (typeof rows)[number]) => freeDimensions(r.lm, r.c.w, r.c.h),
  };
  for (const [way, dims] of Object.entries(ways)) {
    const ratio = (r: (typeof rows)[number]) => dims(r).middleLength / dims(r).palmWidth;
    const truth = (fingers: number) =>
      median(rows.filter((r) => r.c.straight && r.c.fingers === fingers).map(ratio));
    for (const free of [false, true])
      for (const ease of [0, 1]) {
        const pass = rows.filter(
          (r) => !r.c.straight && !checkHandFrame(r.lm, { aspect: r.c.w / r.c.h, ease, free }),
        );
        const e = pass.map((r) => Math.abs(Math.log(ratio(r) / truth(r.c.fingers))));
        console.log(
          `${way}, ${free ? 'facing the camera' : 'any turn'}, ${ease ? 'after a while' : 'at once'}: ${pass.length} accepted, off by ${pct(at(e, 0.5), 1)} (median), ${pct(at(e, 0.9), 1)} (one in ten), ${pct(at(e, 1))} (worst)`,
        );
      }
  }
}

interface CardRow {
  c: { w: number; h: number; nocard: boolean; table: string; mm: number; card: string; rot: number };
  corners: Quad;
  lm: Landmark[] | null;
}
function cards() {
  const rows = read<CardRow>('cards.json');
  const view = (i: number, r: Rect): View => {
    const { w, h } = rows[i]!.c;
    const all = readFileSync(join(out, 'cards', `${i}.rgba`));
    const x = Math.max(0, Math.round(r.x));
    const y = Math.max(0, Math.round(r.y));
    const area = {
      x,
      y,
      w: Math.min(w, Math.round(r.x + r.w)) - x,
      h: Math.min(h, Math.round(r.y + r.h)) - y,
    };
    const data = new Uint8ClampedArray(area.w * area.h * 4);
    for (let row = 0; row < area.h; row++) {
      const from = ((y + row) * w + x) * 4;
      data.set(all.subarray(from, from + area.w * 4), row * area.w * 4);
    }
    return { data, area, frame: { w, h } };
  };
  const long = (q: Quad) => dist(q[0], q[1]);
  const off = (q: Quad, truth: Quad) => Math.max(...q.map((p, i) => dist(p, truth[i]!))) / long(truth);
  const length = (r: CardRow, H: Homography) =>
    handDimensionsFromMm(landmarksToMm(r.lm!, r.c.w, r.c.h, H)).handLength;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const miss = (s: number) => s * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

  const corner: number[] = [];
  const hand: number[] = [];
  const tapped: number[] = [];
  const by = new Map<string, [found: number, all: number]>();
  const seen = new Map<string, [seen: number, all: number]>();
  const PATTERN = new Set(['cloth', 'checks', 'tiles', 'mat']);
  const plain = { found: 0, all: 0 };
  let wrong = 0;
  let ghosts = 0;
  let ms = 0;
  rows.forEach((r, i) => {
    const g = 0.44 * r.c.w;
    const pad = 0.3 * g;
    const started = performance.now();
    const v = view(i, {
      x: 0.28 * r.c.w - pad,
      y: 0.1 * r.c.h - pad,
      w: g + 2 * pad,
      h: g / (85.6 / 53.98) + 2 * pad,
    });
    const found = findCard(v);
    ms += performance.now() - started;
    if (r.c.nocard) {
      const [a, b] = seen.get(r.c.table) ?? [0, 0];
      seen.set(r.c.table, [a + Number(!!found), b + 1]);
      if (found) ghosts++;
      return;
    }
    const right = !!found && off(found.quad, r.corners) < 0.03;
    if (found && !right) wrong++;
    if (right) corner.push(off(found.quad, r.corners));
    if (!PATTERN.has(r.c.table)) {
      plain.all++;
      plain.found += Number(right);
    }
    for (const k of [`table ${r.c.table}`, `card ${r.c.card}`]) {
      const [a, b] = by.get(k) ?? [0, 0];
      by.set(k, [a + Number(right), b + 1]);
    }
    if (!r.lm) return;
    const truth = length(r, cardHomography(r.corners));
    if (right) hand.push(Math.abs(length(r, cardHomography(found.quad)) / truth - 1));
    // Corners tapped by hand, each 2% of the card's length off.
    const s = 0.02 * long(r.corners);
    const taps = r.corners.map((p) => ({ x: p.x + miss(s), y: p.y + miss(s) })) as Quad;
    const H = mappingFromTaps(taps, view(i, around(taps)));
    if (H) tapped.push(Math.abs(length(r, H) / truth - 1));
  });
  const real = rows.filter((r) => !r.c.nocard).length;
  console.log(
    `\nCards found: ${corner.length} of ${real} (${pct(corner.length / real)}), ${wrong} in the wrong place; on ${rows.length - real} tables without a card ${ghosts} seen. ${(ms / rows.length).toFixed(0)} ms each.`,
  );
  console.log(
    `Corners off by ${pct(at(corner, 0.5), 2)} of the card's length (median), ${pct(at(corner, 0.9), 2)} (one in ten).`,
  );
  const line = (v: number[]) =>
    `${pct(at(v, 0.5), 1)} (median), ${pct(at(v, 0.9), 1)} (one in ten), ${pct(at(v, 1), 0)} (worst)`;
  console.log(`Length of the hand off by ${line(hand)}; with corners tapped 2% off: ${line(tapped)}.`);
  console.log(`On tables without a pattern ${pct(plain.found / plain.all)} found.`);
  console.log(
    [...by]
      .sort()
      .map(([k, [a, b]]) => `${k} ${pct(a / b)}`)
      .join(', '),
  );
  console.log(
    `Seen without a card: ${[...seen]
      .sort()
      .map(([k, [a, b]]) => `${k} ${a}/${b}`)
      .join(', ')}`,
  );
}

if (mode === 'hands') hands();
else if (mode === 'sides') sides();
else if (mode === 'turned') turned();
else cards();
