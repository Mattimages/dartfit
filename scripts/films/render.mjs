/**
 * Films the outlandish ones: node scripts/films/render.mjs <out folder> [film,film…] [nl,en,de]
 *
 * The pictures are the same in every language, so they are drawn once (30 a second); the sentences go on top
 * per language, and the sound underneath is made from each film's cues (sound.py). A film whose pictures are
 * already there isn't drawn again. Needs three.js: THREE_DIR=<folder>, or `npm i --no-save three@0.182.0`.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = fileURLToPath(new URL('.', import.meta.url));
const [out = 'films-out', films = 'moon,trex,octopus,giant,history,alien,rocket,neon', langs = 'nl,en,de'] =
  process.argv.slice(2);
const FPS = 30;
const work = join(out, 'work');
mkdirSync(work, { recursive: true });
const site = await serve();
const COLOUR = [
  '-pix_fmt',
  'yuv420p',
  '-colorspace',
  'bt709',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
];
const start = () =>
  chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const run = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);

async function open(browser, name) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => console.error(name, e.message));
  await page.goto(`${site.base}/?film=${name}`);
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  return page;
}

for (const name of films.split(',')) {
  const silent = join(work, `${name}.mp4`);
  let browser = await start();
  let page = await open(browser, name);
  const film = await page.evaluate(() => window.film);
  if (!existsSync(silent)) {
    const t0 = Date.now();
    const frames = Math.round(film.seconds * FPS);
    const tmp = join(work, `${name}.part.mp4`);
    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-framerate',
        String(FPS),
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '16',
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv',
        ...COLOUR,
        tmp,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = new Promise((ok, no) => ff.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok())));
    for (let i = 0; i < frames; i++) {
      // A fresh browser now and then: software 3D keeps hold of its memory.
      if (i && i % 150 === 0) {
        await browser.close();
        browser = await start();
        page = await open(browser, name);
      }
      const jpg = Buffer.from(await page.evaluate((t) => window.shot(t), i / FPS), 'base64');
      if (!ff.stdin.write(jpg)) await new Promise((ok) => ff.stdin.once('drain', ok));
    }
    ff.stdin.end();
    await done;
    renameSync(tmp, silent);
    console.log(name, 'drawn:', frames, 'pictures in', Math.round((Date.now() - t0) / 1000), 's');
  }
  await browser.close();

  const last = film.words.find((w) => w.end).at;
  writeFileSync(
    join(work, `${name}.json`),
    JSON.stringify({ seconds: film.seconds, last, music: film.music, cues: film.cues }),
  );
  execFileSync('python3', [join(here, 'sound.py'), join(work, `${name}.json`), join(work, `${name}.wav`)]);

  browser = await start();
  page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto(`${site.base}/words.html`);
  await page.waitForFunction(() => window.ready);
  for (const lang of langs.split(',')) {
    const pngs = [];
    for (const [i, w] of film.words.entries()) {
      await page.evaluate(([t, e]) => window.show(t, e), [w[lang], !!w.end]);
      const f = join(work, `${name}-${lang}-${i}.png`);
      await page.screenshot({ path: f, omitBackground: true });
      pngs.push(f);
    }
    // Each sentence comes up a little and settles; the last one stays.
    const steps = film.words.map((w, i) => {
      const a = w.at,
        b = w.end ? film.seconds + 1 : w.to;
      const fade = `fade=t=in:st=${a}:d=0.14:alpha=1${w.end ? '' : `,fade=t=out:st=${(b - 0.12).toFixed(2)}:d=0.12:alpha=1`}`;
      return `[${i + 2}:v]format=rgba,${fade}[w${i}];[v${i}][w${i}]overlay=0:'if(lt(t-${a},0.26),34*pow(1-(t-${a})/0.26,3),0)':enable='between(t,${a},${b})':shortest=0:eof_action=pass[v${i + 1}]`;
    });
    const file = join(out, `${name}-${lang}.mp4`);
    const tmp = join(work, `${name}-${lang}.part.mp4`);
    run([
      '-i',
      silent,
      '-i',
      join(work, `${name}.wav`),
      ...pngs.flatMap((f) => ['-loop', '1', '-framerate', String(FPS), '-t', String(film.seconds), '-i', f]),
      '-filter_complex',
      `[0:v]null[v0];${steps.join(';')};[v${steps.length}]format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-t',
      String(film.seconds),
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '19',
      '-maxrate',
      '12M',
      '-bufsize',
      '24M',
      ...COLOUR,
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      tmp,
    ]);
    renameSync(tmp, file);
    pngs.forEach((f) => rmSync(f));
    console.log(file);
  }
  await browser.close();
}
site.close();
