/** Hash router. Hash routes work on any static host and match the API's magic-link redirects. */
export type Cleanup = void | (() => void);
export type View = (
  root: HTMLElement,
  params: Record<string, string>,
  query: URLSearchParams,
) => Cleanup | Promise<Cleanup>;

const routes: Array<{ re: RegExp; keys: string[]; view: View }> = [];
let cleanup: (() => void) | null = null;
let onChange: ((path: string) => void) | null = null;
let onError: ((root: HTMLElement) => void) | null = null;
/** Counts renders, so a view that finishes loading after the visitor has moved on can tell. */
let turn = 0;

export function route(pattern: string, view: View) {
  const keys: string[] = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k: string) => (keys.push(k), '([^/]+)'))}$`);
  routes.push({ re, keys, view });
}

export function go(path: string) {
  if (location.hash.slice(1) === path) void render();
  else location.hash = path;
}

export function current(): { path: string; query: URLSearchParams } {
  const raw = location.hash.slice(1) || '/';
  const [path, q] = raw.split('?');
  return { path: path || '/', query: new URLSearchParams(q ?? '') };
}

/** A hand-edited or cut-off link can hold a broken %-sequence; take it as it is. */
function decode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export async function render() {
  const old = document.getElementById('main');
  if (!old) return;
  const mine = ++turn;
  cleanup?.();
  cleanup = null;
  const { path, query } = current();
  for (const r of routes) {
    const m = path.match(r.re);
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decode(m[i + 1] ?? '')]));
    // Every view gets a fresh <main>. A slow view (a fit still loading, a film still playing) that
    // goes on after the visitor left then writes into its own detached one, not into the new page.
    const root = old.cloneNode(false) as HTMLElement;
    old.replaceWith(root);
    if (mine > 1) window.scrollTo({ top: 0 });
    let c: Cleanup;
    try {
      const done = r.view(root, params, query);
      // Counted when the view opens, unless it sent the visitor straight on to another one.
      if (mine === turn && current().path === path) onChange?.(path);
      c = await done;
    } catch (e) {
      console.error(e);
      if (mine === turn) onError?.(root);
      return;
    }
    if (mine !== turn) {
      // Too late: only tidy up after it.
      if (typeof c === 'function') c();
      return;
    }
    cleanup = typeof c === 'function' ? c : null;
    // Move focus to the new page's heading for screen-reader and keyboard users. Not on the first
    // page: that one starts at the top, with the skip link and the menu, like any other page.
    const h1 = root.querySelector('h1');
    if (h1 && mine > 1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
    return;
  }
  // An address we don't know: home (which always exists).
  if (path !== '/') go('/');
}

/** `listener` hears every view that opens; `failed` draws something useful when a view breaks. */
export function start(listener: (path: string) => void, failed: (root: HTMLElement) => void) {
  onChange = listener;
  onError = failed;
  window.addEventListener('hashchange', () => void render());
  void render();
}
