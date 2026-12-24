'use strict';
// 인터넷이 없어도 열리게 앱 파일만 보관한다. 가계부 기록은 다루지 않는다.
const CACHE = 'gagyebu-v6', FILES = ['./', 'index.html', 'app.js', 'local.js', 'sync.js', 'config.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('gagyebu-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), old = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.then((r) => (r.ok ? r : old)), new Promise((ok) => setTimeout(() => ok(old), 2500))]).catch(() => old);
  })());
});
