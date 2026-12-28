/* Service worker do app (rede primeiro, cache como reserva: atualizações chegam sozinhas e o app abre sem internet). */
const CACHE = 'rl-v14-2026-12-28-exemplo-en';
const FILES = ['./', './index.html', './data.js', './manifest.webmanifest', './es/', './es/index.html', './es/data.js', './es/manifest.webmanifest', './en/', './en/index.html', './en/data.js', './en/manifest.webmanifest',
  './css/app.css', './js/core.js', './js/agenda.js', './js/app.js', './js/doce.js', './js/fotos.js', './js/acesso.js', './fonts/fraunces.woff2', './fonts/manrope.woff2', './img/anna-320.webp', './img/doces/anna.webp', './img/doces/fatia.webp', './img/doces/bolo.webp', './img/doces/brigadeiro.webp', './img/doces/torta.webp', './img/doces/panetone.webp', './img/doces/branco.webp', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(new Request(f, { cache: 'reload' })))))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith('rl-')).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === 'navigate' ? caches.match(u.pathname.indexOf('/es/') >= 0 ? './es/index.html' : u.pathname.indexOf('/en/') >= 0 ? './en/index.html' : './index.html') : undefined))));
});
