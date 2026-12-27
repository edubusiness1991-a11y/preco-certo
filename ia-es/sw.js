/* IA da Confeiteira: rede primeiro, cache como reserva (abre sem internet). */
const CACHE = 'ia-es-v1-2026-12-25-acesso';
const FILES = ['./', './index.html', './data.js', './ia.js', '../app/js/acesso.js', './ia.css', './manifest.webmanifest', '../app/css/app.css', '../app/fonts/fraunces.woff2', '../app/fonts/manrope.woff2', '../app/img/anna-320.webp', '../app/icons/icon-192.png', '../app/icons/icon-512.png', '../app/icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(new Request(f, { cache: 'reload' })))))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith('ia-es-')).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
