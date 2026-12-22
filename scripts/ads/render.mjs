/**
 * Films the ads: node scripts/ads/render.mjs <out folder> [ad,ad…] [nl,en,de]
 *
 * Every drawing is one screenshot of `seek(t)`, 15 a second (paper moved by hand), each shown twice in a
 * 30 fps film. The sound is made from the cues the drawings leave behind (sound.py). A film that is already
 * there is not drawn again: SOUND=1 only puts new sound under it.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = fileURLToPath(new URL('.', import.meta.url));
const [out = 'ads-out', ads = 'pen,excuses,pros,pros-wk,gift,socks', langs = 'nl,en,de'] =
  process.argv.slice(2);
const FPS = 15;
const work = join(out, 'work');
mkdirSync(work, { recursive: true });

const site = await serve();
const browser = await chromium.launch();
let bad = 0;

async function film(ad, lang) {
  const name = `${ad}-${lang}`;
  const silent = join(work, `${name}.mp4`);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => {
    bad++;
    console.error(name, e.message);
  });
  await page.goto(`${site.base}/?ad=${ad}&lang=${lang}`);
  await page.waitForFunction(() => window.seek);
  await page.evaluate(() => {
    window.seek(0);
    return document.fonts.ready;
  });
  const seconds = await page.evaluate(() => window.adSeconds);
  const frames = Math.round(seconds * FPS);
  const drawn = existsSync(silent);
  if (!drawn) {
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
        '-r',
        '30',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '18',
        '-pix_fmt',
        'yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv',
        '-movflags',
        '+faststart',
        tmp,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = new Promise((ok, no) =>
      ff.on('close', (code) => (code ? no(new Error(`ffmpeg ${code}`)) : ok())),
    );
    for (let f = 0; f < frames; f++) {
      await page.evaluate((t) => window.seek(t), f / FPS);
      const shot = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(shot)) await new Promise((ok) => ff.stdin.once('drain', ok));
    }
    ff.stdin.end();
    await done;
    renameSync(tmp, silent);
  } else for (let f = 0; f < frames; f++) await page.evaluate((t) => window.seek(t), f / FPS);
  const score = await page.evaluate(() => ({
    seconds: window.adSeconds,
    rows: window.adRows,
    music: window.adMusic,
    cues: window.adCues(),
  }));
  await page.close();

  const json = join(work, `${name}.json`),
    wav = join(work, `${name}.wav`),
    film = join(out, `${name}.mp4`),
    part = join(out, `${name}.part.mp4`);
  writeFileSync(json, JSON.stringify(score));
  execFileSync('python3', [join(here, 'sound.py'), json, wav], { stdio: 'inherit' });
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    silent,
    '-i',
    wav,
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c:v',
    'copy',
    '-af',
    'loudnorm=I=-14:TP=-1.5:LRA=9',
    '-ar',
    '48000',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-t',
    String(seconds),
    '-movflags',
    '+faststart',
    part,
  ]);
  renameSync(part, film);
  rmSync(wav);
  console.log(name, `${seconds.toFixed(1)} s`, drawn ? 'new sound' : `${frames} drawings`);
}

const todo = ads
  .split(',')
  .flatMap((ad) => langs.split(',').map((lang) => [ad, lang]))
  .filter(([ad, lang]) => process.env.SOUND || !existsSync(join(out, `${ad}-${lang}.mp4`)));
await Promise.all(
  [0, 1].map(async () => {
    while (todo.length) await film(...todo.shift());
  }),
);
await browser.close();
site.close();
process.exitCode = bad ? 1 : 0;
