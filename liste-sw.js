/* Hors ligne pour « Nos listes » uniquement (scope = liste.html, ne touche pas aux slides du cadre).
   Réseau d'abord, copie locale si pas de réseau ou s'il met plus de 3 s. */
var CACHE = "nos-listes-v1", PAGE = "liste.html";

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.add(new Request(PAGE, { cache: "reload" })); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  if (e.request.mode !== "navigate") return;
  var net = fetch(e.request).then(function (r) {
    if (!r.ok) return r;
    var copy = r.clone();
    return caches.open(CACHE).then(function (c) { return c.put(PAGE, copy); }).then(function () { return r; }, function () { return r; });
  });
  e.waitUntil(net.catch(function () {}));
  var slow = new Promise(function (ok) { setTimeout(ok, 3000); });
  function local() { return caches.match(PAGE); }
  e.respondWith(Promise.race([net, slow]).then(function (r) {
    return r || local().then(function (c) { return c || net; });
  }, function (err) { return local().then(function (c) { if (c) return c; throw err; }); }));
});
