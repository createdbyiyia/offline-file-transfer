// Kill-switch service worker. The previous offline SW could serve stale/broken
// assets on mobile and jam the QR decoder. This version does the opposite of a
// cache: on activation it wipes every cache, unregisters itself, and reloads
// any open clients — so devices that installed the old SW are freed the next
// time they load the site. No fetch handler, so nothing is intercepted.
self.addEventListener("install", function () {
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches
      .keys()
      .then(function (ks) {
        return Promise.all(ks.map(function (k) { return caches.delete(k); }));
      })
      .then(function () {
        return self.registration.unregister();
      })
      .then(function () {
        return self.clients.matchAll();
      })
      .then(function (cs) {
        cs.forEach(function (c) {
          c.navigate(c.url);
        });
      }),
  );
});
