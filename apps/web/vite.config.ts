import { defineConfig, type Plugin } from 'vite';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderNotFound } from './seo/not-found';
import { buildGuides, GUIDES_CSS, statsFromCsv } from './seo/render';
import { catalogueRows } from './seo/pro-pages';
import type { EngineFacts } from './seo/samples';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

/** Package folder in node_modules (some packages hide package.json behind "exports"). */
function pkgDir(name: string): string {
  for (const p of require.resolve.paths(name) ?? []) {
    const dir = join(p, name);
    if (existsSync(join(dir, 'package.json'))) return dir;
  }
  throw new Error(`cannot find ${name}`);
}

/**
 * Self-host the hand-tracking runtime (no third-party CDN on a page that looks at hands):
 *  - MediaPipe Tasks WebAssembly → public/mediapipe/wasm (model file: npm run fetch-model)
 *  - MediaPipe Hands solution (wasm + models, all in npm) → public/mediapipe/hands
 */
function mediapipeAssets(): Plugin {
  const copy = () => {
    const tasks = pkgDir('@mediapipe/tasks-vision');
    const hands = pkgDir('@mediapipe/hands');
    const out = join(here, 'public', 'mediapipe');
    if (!existsSync(join(out, 'wasm', 'vision_wasm_internal.wasm'))) {
      mkdirSync(join(out, 'wasm'), { recursive: true });
      // SIMD and no-SIMD builds; the FilesetResolver picks one. The "module" variant is unused.
      cpSync(join(tasks, 'wasm'), join(out, 'wasm'), {
        recursive: true,
        filter: (src) => !src.includes('module_internal'),
      });
    }
    if (!existsSync(join(out, 'hands', 'hands.js'))) {
      mkdirSync(join(out, 'hands'), { recursive: true });
      cpSync(hands, join(out, 'hands'), {
        recursive: true,
        filter: (src) => !/(README|package\.json|index\.d\.ts|hand_landmark_lite)/.test(src),
      });
    }
  };
  return { name: 'mediapipe-assets', buildStart: copy, configureServer: copy };
}

/** The demo has no Tasks model, so it ships only the self-contained Hands runtime. */
function demoTrim(outDir: string): Plugin {
  return {
    name: 'demo-trim',
    apply: 'build',
    closeBundle() {
      rmSync(join(here, outDir, 'mediapipe', 'wasm'), { recursive: true, force: true });
    },
  };
}

/** The verified catalogue, bundled at build time (validated by @dartfit/catalogue). */
function catalogueModule(): Plugin {
  const id = 'virtual:dartfit-catalogue';
  return {
    name: 'dartfit-catalogue',
    resolveId: (s) => (s === id ? '\0' + id : null),
    load(s) {
      if (s !== '\0' + id) return null;
      const root = join(here, '..', '..');
      const json = execFileSync(
        process.execPath,
        [
          join(pkgDir('tsx'), 'dist', 'cli.mjs'),
          '--tsconfig',
          join(root, 'tsconfig.json'),
          join(root, 'packages', 'catalogue', 'src', 'export.ts'),
        ],
        {
          cwd: root,
          encoding: 'utf8',
          maxBuffer: 16 * 1024 * 1024,
        },
      );
      // What each dart's photo shows, once per model in the bundle, for the match in the browser.
      const seen =
        'for (const v of catalogue.variants) { const s = catalogue.outlines[v.modelId]; v.photo = s ? { o: s.o, g: s.g } : null; }';
      // Pro photos (public/pros, credits in pro-photos.json). The single-file preview inlines them.
      const proPhotos = JSON.parse(
        readFileSync(join(root, 'packages', 'catalogue', 'data', 'pro-photos.json'), 'utf8'),
      ) as Record<string, { file: string }>;
      if (process.env.PHOTOS_DIR)
        for (const p of Object.values(proPhotos)) {
          const f = join(here, 'public', p.file);
          if (existsSync(f)) p.file = `data:image/jpeg;base64,${readFileSync(f).toString('base64')}`;
        }
      const pp = `export const proPhotos = ${JSON.stringify(proPhotos)};\n`;
      // PHOTOS_DIR (preview builds only): build the product photos into the page as data URLs, for
      // hosts that block images from other sites. Files are named <model_id>.jpg.
      const dir = process.env.PHOTOS_DIR;
      if (dir) {
        const cat = JSON.parse(json) as { photos: Record<string, { url: string; cleared: boolean }> };
        for (const [m, p] of Object.entries(cat.photos)) {
          const f = join(dir, `${m}.jpg`);
          if (existsSync(f)) p.url = `data:image/jpeg;base64,${readFileSync(f).toString('base64')}`;
        }
        return pp + `export const catalogue = ${JSON.stringify(cat)};` + seen;
      }
      return pp + `export const catalogue = ${json};` + seen;
    },
  };
}

/**
 * Guide pages for search engines and AI assistants: real HTML at /nl/…, /en/…, /de/…, plus
 * sitemap.xml, robots.txt and llms.txt. Catalogue facts in the text come from the live catalogue.
 */
/**
 * IndexNow (Bing, Yandex, Seznam, Naver; Bing feeds ChatGPT search, Copilot and DuckDuckGo): the
 * key file proves the site is ours, and each production build tells them which pages are new or changed (against the
 * live /indexnow.json) so those are crawled within hours instead of weeks. Not a secret.
 */
const INDEXNOW_KEY = 'ca8f9a3ab24d52b9ae60f113ee36640f';

function guides(): Plugin {
  /** Page URL → short hash of its HTML; published as /indexnow.json so the next build pings only what changed. */
  const pages: Record<string, string> = {};
  let base = '';
  return {
    name: 'dartfit-guides',
    apply: 'build',
    async closeBundle() {
      if (process.env.VERCEL_ENV !== 'production' || process.env.INDEXNOW === 'off') return;
      try {
        // Only new or changed pages: re-sending unchanged URLs on every deploy is what IndexNow asks
        // sites not to do. The live manifest is the previous deploy's; none yet means first run.
        const live = await fetch(`${base}/indexnow.json`, { signal: AbortSignal.timeout(5_000) });
        const before = live.ok ? ((await live.json()) as Record<string, string>) : {};
        const urls = Object.keys(pages).filter((u) => before[u] !== pages[u]);
        if (!urls.length) {
          console.log('IndexNow: no changed pages');
          return;
        }
        const res = await fetch('https://api.indexnow.org/indexnow', {
          method: 'POST',
          headers: { 'content-type': 'application/json; charset=utf-8' },
          body: JSON.stringify({
            host: new URL(base).host,
            key: INDEXNOW_KEY,
            keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
            urlList: urls,
          }),
          signal: AbortSignal.timeout(10_000),
        });
        console.log(`IndexNow: ${urls.length} URLs, HTTP ${res.status}`);
      } catch (e) {
        // Never fail a deploy over this.
        console.log(`IndexNow skipped: ${(e as Error).message}`);
      }
    },
    generateBundle() {
      const data = join(here, '..', '..', 'packages', 'catalogue', 'data');
      const csv = readFileSync(join(data, 'variants.csv'), 'utf8');
      const prosJson = readFileSync(join(data, 'pros.json'), 'utf8');
      const stats = statsFromCsv(csv, (JSON.parse(prosJson) as unknown[]).length);
      const cat = catalogueRows(
        csv,
        prosJson,
        readFileSync(join(data, 'pro-photos.json'), 'utf8'),
        readFileSync(join(data, 'photos.csv'), 'utf8'),
      );
      base = (process.env.SITE_URL ?? 'https://findyourdarts.com').replace(/\/$/, '');
      for (const k of Object.keys(pages)) delete pages[k];
      pages[`${base}/`] = 'app';
      // Sample fits and guide prices come from the real engine, run through tsx like the catalogue.
      const root = join(here, '..', '..');
      const facts = JSON.parse(
        execFileSync(
          process.execPath,
          [join(pkgDir('tsx'), 'dist', 'cli.mjs'), '--tsconfig', join(root, 'tsconfig.json'), join(here, 'seo', 'samples.ts')],
          { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
        ),
      ) as EngineFacts;
      for (const [fileName, source] of Object.entries(buildGuides(stats, base, cat, facts))) {
        this.emitFile({ type: 'asset', fileName, source });
        if (fileName.endsWith('index.html'))
          pages[`${base}/${fileName.replace(/index\.html$/, '')}`] = createHash('sha1').update(source).digest('hex').slice(0, 12);
      }
      this.emitFile({ type: 'asset', fileName: '404.html', source: renderNotFound() });
      this.emitFile({ type: 'asset', fileName: 'indexnow.json', source: JSON.stringify(pages) });
      this.emitFile({ type: 'asset', fileName: `${INDEXNOW_KEY}.txt`, source: INDEXNOW_KEY });
      this.emitFile({ type: 'asset', fileName: 'guides/guides.css', source: GUIDES_CSS });
      const font = join(pkgDir('@fontsource-variable/geist'), 'files', 'geist-latin-wght-normal.woff2');
      this.emitFile({ type: 'asset', fileName: 'guides/geist.woff2', source: readFileSync(font) });
    },
  };
}

/**
 * Preload the Latin Geist file the app's CSS asks for (its name carries a hash). Without it the font
 * only starts after the CSS is parsed, and the title repaints in Geist ~0.7 s after first paint,
 * which becomes the LCP on phones.
 */
function fontPreload(): Plugin {
  return {
    name: 'dartfit-font-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const font = Object.keys(ctx.bundle ?? {}).find((f) => /geist-latin-wght-normal-[\w-]+\.woff2$/.test(f));
        if (!font) return html;
        return html.replace(
          '</title>',
          `</title>\n    <link rel="preload" href="./${font}" as="font" type="font/woff2" crossorigin />`,
        );
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  // The demo build runs from any folder (e.g. a static host or a hosted page): relative paths.
  base: mode === 'demo' ? './' : '/',
  define: {
    __HAS_TASKS_MODEL__: JSON.stringify(
      mode !== 'demo' && existsSync(join(here, 'public', 'models', 'hand_landmarker.task')),
    ),
  },
  plugins: [
    mediapipeAssets(),
    catalogueModule(),
    fontPreload(),
    ...(mode === 'demo' ? [demoTrim('dist-demo')] : [guides()]),
  ],
  resolve: {
    alias: {
      '@dartfit/engine': join(here, '..', '..', 'packages', 'engine', 'src', 'index.ts'),
      '@dartfit/catalogue/shops': join(here, '..', '..', 'packages', 'catalogue', 'src', 'shops.ts'),
      '@dartfit/catalogue': join(here, '..', '..', 'packages', 'catalogue', 'src', 'index.ts'),
    },
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000', '/go': 'http://localhost:3000' },
  },
  build: {
    target: 'es2022',
    sourcemap: mode !== 'demo',
    outDir: mode === 'demo' ? 'dist-demo' : 'dist',
  },
}));
