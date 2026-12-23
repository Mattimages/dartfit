/** A few moments of a film in one picture: node stills.mjs <film> <out.jpg> <t,t,…> */
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [film, out, times] = process.argv.slice(2);
const site = await serve();
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.error('page:', e.message));
p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await p.goto(`${site.base}/?film=${film}`);
await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
const words = await p.evaluate(() => window.film.words);
const files = [];
for (const t of times.split(',').map(Number)) {
  const t0 = Date.now();
  const f = `${out}.${t}.jpg`;
  writeFileSync(f, Buffer.from(await p.evaluate((x) => window.shot(x), t), 'base64'));
  files.push(f);
  // Where the sentence comes, and where the app's own buttons begin.
  const w = words.find((q) => t >= q.at && (q.end || t < q.to));
  if (w) {
    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-i',
      f,
      '-vf',
      `drawbox=120:262:840:${w.end ? 480 : 215}:white@0.35:fill,drawbox=0:1536:1080:4:yellow:fill`,
      `${f}.b.jpg`,
    ]);
    execFileSync('mv', [`${f}.b.jpg`, f]);
  }
  console.log(t, Date.now() - t0, 'ms');
}
await b.close();
site.close();
execFileSync('ffmpeg', [
  '-y',
  '-loglevel',
  'error',
  ...files.flatMap((f) => ['-i', f]),
  '-filter_complex',
  `${files.map((_, i) => `[${i}]scale=360:-1[v${i}]`).join(';')};${files.map((_, i) => `[v${i}]`).join('')}${files.length > 1 ? `hstack=inputs=${files.length}` : 'null'}`,
  '-frames:v',
  '1',
  out,
]);
execFileSync('rm', files);
