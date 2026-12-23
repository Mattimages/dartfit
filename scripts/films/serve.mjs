/** Serves the film page, the font and three.js (THREE_DIR, or node_modules/three) to the renderer. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '..', '..');
const three = process.env.THREE_DIR ?? join(root, 'node_modules/three');
const TYPE = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
};

export function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(new URL(req.url, 'http://x').pathname);
    const file =
      path === '/'
        ? join(here, 'index.html')
        : path === '/geist.woff2'
          ? join(root, 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')
          : path.startsWith('/three/')
            ? join(three, path.slice(7))
            : join(here, path);
    const body = await readFile(file).catch(() => null);
    res.writeHead(body ? 200 : 404, { 'content-type': TYPE[extname(file)] ?? 'text/plain' });
    res.end(body);
  });
  return new Promise((ok) =>
    server.listen(0, '127.0.0.1', () =>
      ok({ base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }),
    ),
  );
}
