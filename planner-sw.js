/* Maple Planner service worker — caches only the Planner app shell.
   Every other page of Maple Toolkit is left completely alone.
   Strategy: planner.html is NETWORK-FIRST (visitors always get the newest
   version when online, cache is only the offline fallback). Icons and the
   manifest are cache-first. */
var CACHE = "maple-planner-v3";
var SHELL = [
  "planner.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  var isPlanner = url.pathname.indexOf("planner") !== -1 ||
                  url.pathname.indexOf("manifest.webmanifest") !== -1 ||
                  url.pathname.indexOf("icon-") !== -1 ||
                  url.pathname.indexOf("apple-touch-icon") !== -1;
  if (!isPlanner || e.request.method !== "GET") return; // let the browser handle everything else normally

  var isPage = url.pathname.indexOf("planner.html") !== -1 || e.request.mode === "navigate";

  if (isPage) {
    // Network-first: fresh page when online, cached copy only when offline.
    e.respondWith(
      fetch(e.request).then(function (res) {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(e.request, { ignoreSearch: true });
      })
    );
    return;
  }

  // Icons / manifest: cache-first with background refresh.
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(e.request).then(function (res) {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
