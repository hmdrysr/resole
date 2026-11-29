/* Resole service worker. ES5 so that Safari 12 can run it.
   - The store itself (page, list, icons, screenshots) comes from the cache first, so it opens offline.
   - catalogue.json is fetched from the network first, so new apps and updates show when online.
   - Downloaded apps live in their own caches (written by the page, one per app version);
     requests for them are answered from those caches, so they run with no connection.
   - Requests carrying ?appshelf-dl= are downloads in progress and always go to the network.
   - The reader's own icons, names and website shortcuts (cache "appshelf-custom") come before everything else. */
var VERSION = "appshelf-ad4053a43fff";
var SHELL = "appshelf-shell-";
var CUSTOM = "appshelf-custom"; // the reader's own icons and names, and website shortcuts, written by the page

self.addEventListener("install", function (ev) {
  // Every file is fetched past the browser's ordinary web cache, so a new version can never store
  // an old copy of one file beside new copies of the others. Any failure abandons the whole install.
  ev.waitUntil(fetch("precache.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (files) {
    return caches.open(SHELL + VERSION).then(function (c) {
      return Promise.all(files.map(function (f) {
        return fetch(f + (f.indexOf("?") < 0 ? "?" : "&") + "v=" + VERSION, { cache: "no-store" }).then(function (res) {
          if (!res.ok) throw new Error(f + " " + res.status);
          return res;
        });
      })).then(function (all) { return Promise.all(all.map(function (res, i) { return c.put(files[i], res); })); });
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (ev) {
  // Remove only older copies of the store itself; downloaded apps are never touched here.
  ev.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(SHELL) === 0 && k !== SHELL + VERSION; }).map(function (k) { return caches["delete"](k); }));
  }).then(function () { return self.clients.claim(); }));
});

function offlinePage(msg) {
  return new Response("<!DOCTYPE html><meta name=viewport content='width=device-width'><body style='font-family:-apple-system,sans-serif;padding:24px'><p>" + msg + "</p>",
    { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // other people's lists are fetched directly
  if (url.search.indexOf("appshelf-dl=") >= 0) return; // a download in progress: straight to the network
  if (/\/catalogue\.json$/.test(url.pathname)) {
    ev.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(SHELL + VERSION).then(function (c) { c.put("catalogue.json", copy); }); }
      return res;
    })["catch"](function () { return caches.match("catalogue.json"); }));
    return;
  }
  // The reader's own choices (a renamed app, a new icon, a website shortcut) come before the original files.
  ev.respondWith(caches.open(CUSTOM).then(function (c) { return c.match(req, { ignoreSearch: true }); }).then(function (mine) {
    return mine || caches.match(req, { ignoreSearch: true });
  }).then(function (hit) {
    if (hit) return hit;
    return fetch(req)["catch"](function () {
      if (/\/apps\//.test(url.pathname)) return offlinePage("This app is not downloaded on this phone. Open Resole and tap Get while you have a connection.");
      if (req.mode === "navigate") return caches.match("index.html");
      return offlinePage("Not available offline.");
    });
  }));
});
