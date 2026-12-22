import { defineConfig } from 'vitest/config';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

/** The bundled catalogue the web app imports; the site's build makes the same module (apps/web/vite.config.ts). */
const catalogue = {
  name: 'test-catalogue',
  resolveId: (id: string) => (id === 'virtual:dartfit-catalogue' ? '\0catalogue' : null),
  load(id: string) {
    if (id !== '\0catalogue') return null;
    const json = execFileSync(process.execPath, ['--import', 'tsx', 'packages/catalogue/src/export.ts'], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    });
    return `export const catalogue = ${json};\nexport { default as proPhotos } from '${root}packages/catalogue/data/pro-photos.json';`;
  },
};

export default defineConfig({
  plugins: [catalogue],
  resolve: {
    alias: {
      '@dartfit/engine': fileURLToPath(new URL('./packages/engine/src/index.ts', import.meta.url)),
      '@dartfit/catalogue/shops': fileURLToPath(new URL('./packages/catalogue/src/shops.ts', import.meta.url)),
      '@dartfit/catalogue': fileURLToPath(new URL('./packages/catalogue/src/index.ts', import.meta.url)),
    },
  },
  test: {
    include: ['packages/*/test/**/*.test.ts', 'apps/api/test/**/*.test.ts', 'apps/web/test/**/*.test.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
