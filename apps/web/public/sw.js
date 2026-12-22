// DartFit service worker: web push for new-dart alerts, and the app itself for when there is no signal
// (a pub cellar). Online it stays out of the way: pages always come from the network.
const SHELL = 'dartfit-shell-v5';
self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      const page = await fetch('/', { cache: 'no-cache' });
      if (!page.ok) return;
      // The home page and the files it names (script, styles, font), kept together so they always match.
      const files = [...(await page.clone().text()).matchAll(/(?:src|href)="\.?(\/[\w./-]+\.(?:js|css|woff2|svg|webmanifest))"/g)];
      await cache.put('/', page);
      await Promise.allSettled([...new Set(files.map((m) => m[1]))].map((f) => cache.add(f)));
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((k) => k !== SHELL);
      await Promise.all(old.map((k) => caches.delete(k)));
      // Version 4 had this on for a few hours: the browser then asked for every page itself as well, so
      // a tap on a shop link was counted twice.
      await self.registration.navigationPreload?.disable();
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Not for the API or the way out to a shop.
    if (/^\/(api|go)\//.test(url.pathname)) return;
    e.respondWith(fetch(e.request).catch(async () => (await caches.match('/')) || Response.error()));
  } else if (/^\/(assets|icons)\/|^\/pre\.js$/.test(url.pathname)) {
    // The kept page may ask for the files of its own version when the site has moved on.
    const kept = () => caches.match(url.pathname);
    e.respondWith(
      fetch(e.request)
        .then(async (r) => (r.ok ? r : (await kept()) || r))
        .catch(async () => (await kept()) || Response.error()),
    );
  }
});
self.addEventListener('push', (e) => {
  const data = e.data ? e.data.json() : {};
  e.waitUntil(
    self.registration.showNotification(data.title || 'DartFit', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: data.url || '/' },
    }),
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || '/'));
});
