/* Maple Planner service worker — caches only the Planner app shell.
   Every other page of Maple Toolkit is left completely alone. */
var CACHE = "maple-planner-v2";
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
