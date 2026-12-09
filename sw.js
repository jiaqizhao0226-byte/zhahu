// 诈唬牌 单机：离线缓存（由 Server/make-solo-web.cjs 生成，别手改）。版本 c8b740654e
var CACHE = "zhahu-c8b740654e";
var SHELL = ["./", "./manifest.json", "./icon-180.png", "./icon-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("zhahu-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function fromCache(req) { return caches.open(CACHE).then(function (c) { return c.match(req); }); }
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    // The page: fresh when online (new uploads show up), the saved copy when offline or when the network hangs.
    var net = fetch(req).then(function (r) {
      if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put("./", copy); }); }
      return r;
    });
    var slow = new Promise(function (ok) { setTimeout(ok, 4000); }).then(function () { return fromCache("./"); });
    e.respondWith(Promise.race([net.catch(function () { return fromCache("./"); }), slow.then(function (r) { return r || net; })])
      .then(function (r) { return r || net; }));
    return;
  }
  // Everything else (versioned build files, icons): from the cache, else download once and keep it.
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      return hit || fetch(req).then(function (r) { if (r.status === 200) c.put(req, r.clone()); return r; });
    });
  }));
});
