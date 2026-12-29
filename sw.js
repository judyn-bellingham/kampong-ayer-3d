// Keeps a copy of the game, so that it also opens without internet after the first visit.
// The newest files always win: the copy is only used when the network does not answer.
const NAME = 'kampong-ayer';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// the page tells which files it has loaded
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data)) return;
  const own = e.data.filter((u) => typeof u == 'string' && u.startsWith(self.registration.scope));
  e.waitUntil(caches.open(NAME).then((c) => Promise.all(own.map(async (u) => (await c.match(u)) || c.add(u).catch(() => {})))));
});
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method != 'GET' || !q.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(q)
      .then((r) => {
        if (r.ok && r.type == 'basic') {
          const copy = r.clone();
          e.waitUntil(caches.open(NAME).then((c) => c.put(q.url.split('?')[0], copy)));
        }
        return r;
      })
      .catch(async (err) => {
        const r = (await caches.match(q.url.split('?')[0])) || (q.mode == 'navigate' && (await caches.match(self.registration.scope)));
        if (r) return r;
        throw err;
      }),
  );
});
