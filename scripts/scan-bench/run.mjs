#!/usr/bin/env node
// Runs the scan bench; see README.md. Everything it makes goes into a temporary folder.
import { execFileSync, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const dist = join(root, 'apps', 'web', 'dist');
const out = join(tmpdir(), 'dartfit-scan-bench');
const [mode = 'hands', count] = process.argv.slice(2);
if (!existsSync(join(dist, 'mediapipe'))) {
  console.error('Run `npm run build` first: the hand model is served from apps/web/dist.');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

// ── The hand model and the 3D library, from npm, once ──────────────────────
function fetchPackage(spec, dir, files) {
  const to = join(out, dir);
  if (existsSync(to)) return;
  const tgz = execFileSync('npm', ['pack', spec, '--silent'], { cwd: out, encoding: 'utf8' }).trim();
  mkdirSync(to);
  execFileSync('tar', ['xzf', join(out, tgz), '-C', to, '--strip-components=1', ...files]);
  rmSync(join(out, tgz));
}
fetchPackage('three@0.182.0', 'three', ['package/build', 'package/examples/jsm']);
fetchPackage('@webxr-input-profiles/assets@1.0.20', 'hand', ['package/dist/profiles/generic-hand']);

// ── A small file server: the bench, the site's hand model, and the built site ──
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = join(dist, path);
  if (path === '/bench') file = join(here, 'scene.html');
  else if (path === '/left.glb') file = join(out, 'hand', 'dist', 'profiles', 'generic-hand', 'left.glb');
  else if (path.startsWith('/three/')) file = join(out, path);
  else if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;
const GL = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
];

/** Opens the bench in a few browsers and runs every case in one of them. */
async function each(cases, workers, job) {
  let next = 0;
  const started = Date.now();
  await Promise.all(
    Array.from({ length: workers }, async () => {
      // A fresh browser every so often: the pictures' memory only comes back when it closes.
      while (next < cases.length) {
        const browser = await chromium.launch({ args: GL });
        const page = await browser.newPage();
        await page.goto(`${base}/bench`);
        await page.waitForFunction('window.ready', null, { timeout: 120_000 });
        for (let n = 0; n < 60 && next < cases.length; n++) {
          const i = next++;
          await job(page, cases[i], i);
        }
        await browser.close();
      }
    }),
  );
  console.log(`${cases.length} pictures in ${Math.round((Date.now() - started) / 1000)} s`);
}

// ── Random cases, the same on every run ────────────────────────────────────
let seed = Number(process.env.SEED ?? 20261222);
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const between = (a, b) => Number((a + (b - a) * rnd()).toFixed(3));
const about = (s, max = Infinity) => {
  const n = s * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  return Number(Math.max(-max, Math.min(max, n)).toFixed(3));
};
const pick = (list) => list[Math.floor(rnd() * list.length)];
const SKINS = [0xf0c8a8, 0xd9a07c, 0xb07850, 0x7a4e32, 0x4a2f20];
const light = () => ({
  sun: [between(-1, 1), between(-0.6, 1), between(0.2, 1)],
  sunI: between(0.6, 2.4),
  amb: between(1, 2.1),
});

async function hands(n) {
  const cases = Array.from({ length: n }, (_, i) => {
    const flat = i < n / 3;
    const wide = !flat && rnd() < 0.15;
    return {
      set: flat ? 'flat' : 'any',
      w: wide ? 960 : 540,
      h: wide ? 540 : 960,
      dir: Math.round(flat || rnd() < 0.5 ? between(-180, 180) : about(25)),
      palm: rnd() < 0.45,
      tiltX: about(flat ? 4 : 17),
      tiltY: about(flat ? 4 : 14),
      curl: Math.abs(about(flat ? 3 : 9)),
      spread: between(flat ? -1 : -5, flat ? 7 : 8),
      dist: wide ? between(0.45, 0.7) : between(0.3, 0.58),
      color: pick(SKINS),
      bg: pick([0x8a7a66, 0xd8d4cc, 0x5a4634, 0x2f3438, 0xb89468]),
      ...light(),
    };
  });
  const rows = [];
  await each(cases, 3, async (page, c, i) => {
    rows[i] = { c, ...(await page.evaluate((x) => window.shootHand(x), c)) };
  });
  writeFileSync(join(out, 'hands.json'), JSON.stringify(rows));
}

/** Hands turned away from the camera, forwards and sideways, with short, usual and long fingers. */
async function turned(n) {
  const cases = Array.from({ length: n }, (_, i) => {
    const straight = i % 5 === 0;
    return {
      w: 540,
      h: 960,
      straight,
      fingers: [0.85, 1, 1.15][Math.floor(i / 5) % 3],
      dir: Math.round(rnd() < 0.3 ? between(-180, 180) : about(20)),
      tiltX: straight ? 0 : between(-45, 45),
      tiltY: straight ? 0 : between(-50, 50),
      curl: straight ? 0 : Math.abs(about(5)),
      spread: between(0, 6),
      dist: between(0.26, 0.5),
      color: pick(SKINS),
      bg: pick([0x8a7a66, 0xd8d4cc, 0x5a4634, 0x2f3438, 0xb89468]),
      ...light(),
    };
  });
  const rows = [];
  await each(cases, 2, async (page, c, i) => {
    rows[i] = { c, ...(await page.evaluate((x) => window.shootHand(x), c)) };
  });
  writeFileSync(join(out, 'turned.json'), JSON.stringify(rows));
}

/** Whole guided scans: one hand turned from left to right past the camera, and tipped forwards and back. */
const SWEEP = [
  [-30, 0],
  [-20, 0],
  [-10, 0],
  [0, 0],
  [10, 0],
  [20, 0],
  [30, 0],
  [0, -18],
  [0, 18],
];
async function sweeps(n) {
  const cases = Array.from({ length: n }, (_, i) => {
    const hand = {
      w: 540,
      h: 960,
      scan: i,
      fingers: [0.85, 1, 1.15][i % 3],
      mirror: rnd() < 0.5,
      dir: Math.round(about(18)),
      curl: Math.abs(about(5)),
      spread: between(0, 6),
      dist: between(0.28, 0.5),
      color: pick(SKINS),
      bg: pick([0x8a7a66, 0xd8d4cc, 0x5a4634, 0x2f3438, 0xb89468]),
      ...light(),
    };
    // Nobody starts exactly straight.
    const [x, y] = [about(9, 20), about(8, 18)];
    return SWEEP.map(([turn, tip]) => ({
      ...hand,
      turn,
      tip,
      tiltX: Number((x + tip + about(2)).toFixed(2)),
      tiltY: Number((y + turn + about(2)).toFixed(2)),
    }));
  }).flat();
  const rows = [];
  await each(cases, 2, async (page, c, i) => {
    rows[i] = { c, ...(await page.evaluate((x) => window.shootHand(x), c)) };
  });
  writeFileSync(join(out, 'sweeps.json'), JSON.stringify(rows));
}

/** One hand rotated from the palm to the back in a single movement, thumb towards the camera halfway. */
async function rotations(n) {
  const cases = Array.from({ length: n }, (_, i) => {
    const hand = {
      w: 540,
      h: 960,
      scan: i,
      fingers: [0.85, 1, 1.15][i % 3],
      mirror: rnd() < 0.5,
      dir: Math.round(about(15)),
      curl: Math.abs(about(5)),
      spread: between(0, 6),
      dist: between(0.28, 0.5),
      color: pick(SKINS),
      bg: pick([0x8a7a66, 0xd8d4cc, 0x5a4634, 0x2f3438, 0xb89468]),
      ...light(),
    };
    const [x, y] = [about(9, 20), about(8, 18)];
    return [-180, -155, -130, -90, -50, -25, 0, 25].map((turn) => ({
      ...hand,
      turn,
      tiltX: Number((x + about(2)).toFixed(2)),
      tiltY: Number((y + turn + about(2)).toFixed(2)),
    }));
  }).flat();
  const rows = [];
  await each(cases, 2, async (page, c, i) => {
    rows[i] = { c, ...(await page.evaluate((x) => window.shootHand(x), c)) };
  });
  writeFileSync(join(out, 'rotations.json'), JSON.stringify(rows));
}

/** The same hand in the same pose, from both sides, as a left and as a right hand. */
async function sides(n) {
  const cases = Array.from({ length: n }, () => ({
    w: 540,
    h: 960,
    dir: Math.round(rnd() < 0.3 ? between(-180, 180) : about(25)),
    tiltX: about(9),
    tiltY: about(9),
    curl: Math.abs(about(5)),
    spread: between(-1, 7),
    dist: between(0.32, 0.55),
    color: pick(SKINS),
    bg: pick([0x8a7a66, 0xd8d4cc, 0x5a4634, 0x2f3438, 0xb89468]),
    ...light(),
  })).flatMap((c, pose) =>
    [false, true].flatMap((palm) => [false, true].map((mirror) => ({ ...c, pose, palm, mirror }))),
  );
  const rows = [];
  await each(cases, 2, async (page, c, i) => {
    rows[i] = { c, ...(await page.evaluate((x) => window.shootHand(x), c)) };
  });
  writeFileSync(join(out, 'sides.json'), JSON.stringify(rows));
}

async function cards(n) {
  const dir = join(out, 'cards');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  // The last third has no card on the table: nothing may be found there.
  const cases = Array.from({ length: n }, (_, i) => ({
    w: 720,
    h: 1280,
    nocard: i >= (n * 2) / 3,
    look: i < n / 4,
    // Patterns with straight lines and right angles are the hard ones, so they get half.
    table:
      rnd() < 0.5
        ? pick(['light', 'dark', 'wood', 'oak', 'stone'])
        : pick(['cloth', 'checks', 'checks', 'tiles', 'mat']),
    mm: between(5, 30),
    card: pick(['white', 'blue', 'orange', 'black', 'green', 'photo']),
    rot: about(4, 11),
    cx: about(0.02, 0.05),
    cy: about(0.011, 0.028),
    height: between(0.24, 0.32),
    tx: about(4, 12),
    ty: about(4, 12),
    gap: between(-0.01, 0.02),
    hx: about(0.01),
    handRot: about(6, 15),
    noise: between(2, 12),
    blur: between(0, 1.6),
    color: pick(SKINS),
    ...light(),
  }));
  const rows = [];
  await each(cases, 3, async (page, c, i) => {
    rows[i] = { c, ...(await page.evaluate((x) => window.shootTable(x), c)) };
    // Raw RGBA, so the report needs no image library.
    writeFileSync(
      join(dir, `${i}.rgba`),
      Buffer.from(await page.evaluate(() => window.lastPixels()), 'base64'),
    );
  });
  writeFileSync(join(out, 'cards.json'), JSON.stringify(rows));
}

/**
 * Hands with thin, usual and thick fingers, held up and next to a card: can the thickness be read from the
 * picture? The pictures are kept, so the finder can be worked on without rendering again.
 */
async function fingers(n) {
  const dir = join(out, 'fingers');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  const behind = ['light', 'dark', 'wood', 'oak', 'stone', 'cloth', 'checks', 'tiles', 'mat'];
  const cases = Array.from({ length: n }, (_, i) => ({
    table: pick(behind),
    behind: rnd() < 0.7 ? pick(behind) : undefined,
    bg: pick([0x8a7a66, 0xd8d4cc, 0x5a4634, 0x2f3438, 0xb89468]),
    room: between(0.08, 1),
    mm: between(5, 30),
    card: pick(['white', 'blue', 'orange', 'black', 'green', 'photo']),
    onTable: i % 2 === 1,
    w: 720,
    h: 1280,
    thick: between(0.85, 1.45),
    fingers: between(0.88, 1.12),
    spread: between(1, 8),
    curl: Math.abs(about(4)),
    dir: Math.round(about(25)),
    handRot: about(6, 15),
    tiltX: about(6),
    tiltY: about(8),
    height: between(0.24, 0.32),
    dist: between(0.32, 0.55),
    noise: between(2, 12),
    blur: between(0, 1.6),
    color: pick(SKINS),
    rough: between(0, 1),
    ...light(),
  }));
  const rows = [];
  await each(cases, 2, async (page, c, i) => {
    const { table, card, ...held } = c;
    const got = await page.evaluate(
      ([f, x]) => window[f](x),
      c.onTable ? ['shootTable', { ...held, table, card }] : ['shootHand', held],
    );
    rows[i] = { c, ...got };
    const raw = Buffer.from(await page.evaluate(() => window.lastPixels()), 'base64');
    writeFileSync(join(dir, `${i}.rgba.gz`), gzipSync(raw, { level: 1 }));
    if (i < 12)
      writeFileSync(
        join(dir, `${i}.jpg`),
        Buffer.from((await page.evaluate(() => window.lastPicture('image/jpeg'))).split(',')[1], 'base64'),
      );
  });
  writeFileSync(join(out, 'fingers.json'), JSON.stringify(rows));
}

/* global location, sessionStorage */
/** Pictures in a film: more for a hand that moves. */
const FRAMES = (c) => (c.round ? 300 : c.sweep ? 90 : 16);
/** Ten seconds: one of palm, two of turning it around, and then the back. `a` runs from 0 to 2π. */
const around = (a) => -180 * (1 - Math.min(1, Math.max(0, (a / (2 * Math.PI)) * 5 - 0.5)));
/** Films hands and tables, and scans them on the real scan page. */
async function live() {
  const clips = {
    'from the palm to the back': ['shootHand', { dir: 6, spread: 3, curl: 3, round: true }],
    'the back, then a turn': ['shootHand', { dir: 6, spread: 3, curl: 3, sweep: 32 }],
    'turned with the fingers sideways': ['shootHand', { dir: 80, spread: 3, curl: 3, sweep: -32 }],
    // From here on people who don't turn along.
    'hand sideways': ['shootHand', { dir: 90, spread: 2, curl: 2 }],
    'fingers up, relaxed': ['shootHand', { dir: 8, tiltX: -8, curl: 6, spread: 1 }],
    'back, at a slant': ['shootHand', { dir: -60, curl: 3, spread: 2 }],
    // Asked to turn over, and measured as it is after nine seconds.
    'turned sideways': ['shootHand', { tiltY: 38, curl: 3, spread: 2 }],
    'palm, never turned': ['shootHand', { dir: -60, palm: true, curl: 3, spread: 2 }],
    'card on oak': ['shootTable', { table: 'oak', card: 'blue' }],
    'white card on a light table': ['shootTable', { table: 'light', card: 'white', rot: 4 }],
    'black card on a dark table': ['shootTable', { table: 'dark', card: 'black', rot: -5, tx: 6, ty: 5 }],
    'card on a checked cloth': ['shootTable', { table: 'cloth', card: 'orange', rot: 3, tx: -5 }],
  };
  for (const [name, [shoot, c]] of Object.entries(clips)) {
    const film = join(out, `${name.replace(/\W+/g, '-')}.mjpeg`);
    const frames = [];
    await each(
      Array.from({ length: FRAMES(c) }, (_, i) => (2 * Math.PI * i) / FRAMES(c)),
      1,
      async (page, a, i) => {
        const small = {
          tiltX: (c.tiltX ?? 0) + 1.5 * Math.cos(a),
          tiltY: (c.tiltY ?? 0) + (c.sweep ?? 0) * Math.sin(a) + (c.round ? around(a) : 0),
          x: 0.004 * Math.sin(a),
          tx: (c.tx ?? 0) + 0.6 * Math.cos(a),
          cx: 0.004 * Math.sin(a),
        };
        const size = shoot === 'shootHand' ? { w: 540, h: 960 } : { w: 720, h: 1280, noise: 5 };
        await page.evaluate(([f, x]) => window[f](x), [shoot, { ...c, ...size, ...small, look: false }]);
        const url = await page.evaluate(() => window.lastPicture('image/jpeg'));
        frames[i] = Buffer.from(url.split(',')[1], 'base64');
      },
    );
    writeFileSync(film, Buffer.concat(frames));
    const browser = await chromium.launch({
      args: [
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
        `--use-file-for-fake-video-capture=${film}`,
        ...GL,
      ],
    });
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const card = shoot === 'shootTable';
    await page.goto(`${base}/#/scan${card ? '?card=1' : ''}`);
    if (!card) await page.click('.scan-start .btn');
    await page.waitForFunction(() => /\S/.test(document.querySelector('.status')?.textContent ?? ''));
    const from = Date.now();
    const done = await page
      .waitForFunction(() => location.hash.startsWith('#/hand'), null, { timeout: 60_000 })
      .then(() => true)
      .catch(() => false);
    const mm =
      done && (await page.evaluate(() => JSON.parse(sessionStorage.getItem('df_session')).measurements));
    const hint = done ? '' : ` ("${await page.textContent('.status')}")`;
    console.log(
      `${name}: ${done ? `measured in ${Math.round((Date.now() - from) / 1000)} s, fingers ${JSON.stringify(mm.fingerMm ?? null)} mm wide` : `never${hint}`}`,
    );
    await browser.close();
  }
}

if (mode === 'hands') await hands(Number(count ?? 400));
else if (mode === 'cards') await cards(Number(count ?? 360));
else if (mode === 'sweeps') await sweeps(Number(count ?? 45));
else if (mode === 'rotations') await rotations(Number(count ?? 40));
else if (mode === 'sides') await sides(Number(count ?? 60));
else if (mode === 'turned') await turned(Number(count ?? 300));
else if (mode === 'fingers') await fingers(Number(count ?? 200));
else if (mode === 'live') await live();
else {
  console.error(
    'Use: run.mjs hands [n] | sides [n] | turned [n] | fingers [n] | sweeps [n] | cards [n] | live',
  );
  process.exit(1);
}
server.close();
if (!['live', 'sweeps', 'rotations', 'fingers'].includes(mode))
  spawnSync(
    process.execPath,
    [join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs'), join(here, 'report.ts'), mode, out],
    {
      cwd: root,
      stdio: 'inherit',
    },
  );
