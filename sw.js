// Permet de jouer sans connexion. En ligne, la version à jour passe toujours en premier.
const CACHE = 'petite-route-v1';
const FICHIERS = ['./', 'index.html', 'css/style.css', 'data/carte.js', 'data/theme1.js', 'js/dessins.js', 'js/outils.js', 'js/etapes.js', 'js/app.js', 'manifest.webmanifest', 'icone.png', 'icone-iphone.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('petite-route-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (r.ok) await cache.put(e.request, r.clone());
      return r;
    } catch (_) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await cache.match('index.html'))) || Response.error();
    }
  })());
});
