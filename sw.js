// Service Worker fuer obsidian-open. Version 2026-12-14 19:30.
// Speichert die Seite beim ersten Besuch, danach funktioniert die Weiterleitung auch offline.
const CACHE = "obsidian-open-v1";
const FILES = ["./", "./index.html", "./sw.js"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  // Die Query (?vault=...&file=...) spielt fuer den Cache keine Rolle: immer dieselbe Seite.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(new URL(req.url).pathname, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
