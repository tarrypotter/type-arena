/* TYPE ARENA — three typing games, shared packs and their records */
const VERSION = 'typearena-v3.1.1';
const SHELL = ['./', './index.html', './arena.css?v=3', './hub.css?v=3', './hub.js?v=3', './packs.js?v=3', './texts.js?v=3', './manifest.json',
  './games/arena.js?v=3', './games/practice.html', './games/practice.css?v=3', './games/practice.js?v=3',
  './games/typerace.html', './games/typetaxi.html', './games/typedefense.html',
  './icon-192.png?v=3', './icon-512.png?v=3', './icon-maskable-512.png?v=3', './apple-touch-icon.png?v=3', './favicon-32.png?v=3'];

function put(req, res) {
  if (!res || !(res.ok || res.type === 'opaque')) return;
  try {
    const copy = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
  } catch (e) {}
}
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then(async (c) => {
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    self.skipWaiting();
  }));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('typearena-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  /* 글꼴도 한 번 받으면 인터넷 없이 쓴다 */
  if (url.host === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then((c) => c || fetch(req).then((res) => { put(req, res); return res; })));
    return;
  }
  if (url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scope)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      /* 셸(index)만 셸 자리에 캐시한다 — 게임 페이지가 셸을 덮어쓰지 않게 */
      if (/\/$|\/index\.html$/.test(url.pathname)) put(new Request('./index.html'), res);
      return res;
    }).catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./index.html')) || (await caches.match('./')) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const cached = await caches.match(req).catch(() => null);
    if (cached) {
      fetch(req).then((res) => put(req, res)).catch(() => {});
      return cached;
    }
    try {
      const res = await fetch(req);
      put(req, res);
      return res || Response.error();
    } catch (err) {
      return (await caches.match(req).catch(() => null)) || Response.error();
    }
  })());
});
