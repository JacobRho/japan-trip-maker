// Keeps the last copy of the page so a trip opens with no signal.
const CACHE = "jtm-1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.add("/"))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(5000) });
      if (res.ok) cache.put("/", res.clone());
      return res;
    } catch {
      return (await cache.match("/")) || Response.error();
    }
  })());
});
