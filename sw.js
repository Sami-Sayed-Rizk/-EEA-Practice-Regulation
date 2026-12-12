const CACHE = 'lawbook-v2';
const CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/shortcut-96.png', './icons/icon-180.png'];
const PAGES = Array.from({length: 100}, (_, i) => './pages/' + String(i + 1).padStart(3, '0') + '.jpg');

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.concat(PAGES))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // the app is one page: serve the cached shell for any address, including shortcut ?page= and ?toc= links
    event.respondWith(
      caches.match('./index.html', {ignoreSearch: true}).then(hit => hit || fetch(req))
    );
    return;
  }
  event.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
