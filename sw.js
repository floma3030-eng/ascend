const CACHE_NAME = 'ascend-offline-v21';
const CORE = ['./', './index.html', './manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.hostname.includes('api.github.com') || u.hostname.includes('generativelanguage.googleapis.com')) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.status === 200) {
        const cp = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, cp));
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});