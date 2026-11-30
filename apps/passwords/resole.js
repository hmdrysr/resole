/* Resole UI behaviour shared by the store and Vault. ES5, for Safari 12 and every newer browser.
   resoleFit(root)      keeps every navigation bar tidy: a Back label that does not fit becomes "Back",
                        and if even that does not fit, only the chevron shows (its name stays for screen readers).
   resolePaintIcon(...) draws a home-screen icon (a Framework7 symbol on a coloured square) as a PNG data URL.
   Needs icons.js (RESOLE_ICONS) to be loaded first. */
// True when the text of `el` fits its box, measured to the fraction of a pixel (scrollWidth rounds).
function resoleTextFits(el) { var r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width <= el.getBoundingClientRect().width + 0.01; }
function resoleFit(root) {
  var spans = (root || document).querySelectorAll(".bar-btn.back > span");
  for (var i = 0; i < spans.length; i++) {
    var s = spans[i], btn = s.parentNode, full = s.getAttribute("data-full");
    if (!full) { full = s.textContent; s.setAttribute("data-full", full); btn.setAttribute("aria-label", full); }
    btn.className = btn.className.replace(/ chev-only/g, "");
    s.textContent = full;
    if (!resoleTextFits(s)) s.textContent = "Back";
    if (!resoleTextFits(s)) btn.className += " chev-only";
  }
}
(function () {
  var t = null;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { resoleFit(document); }, 80); });
})();

// Draw symbol `name` in `fg` on a `bg` square of `size` pixels; the symbol fills 56 per cent of the square,
// as on the Resole and Vault icons. Corners stay square, because
// every home screen rounds icons to its own shape.
function resolePaintIcon(name, bg, fg, size) {
  var shape = RESOLE_ICONS[name]; if (!shape) return null;
  var c = document.createElement("canvas"); c.width = c.height = size;
  var g = c.getContext("2d"); if (!g || typeof Path2D === "undefined") return null;
  g.fillStyle = bg; g.fillRect(0, 0, size, size);
  var vb = shape[0].split(" "), w = +vb[2], h = +vb[3], scale = size * 0.56 / Math.max(w, h);
  g.translate((size - w * scale) / 2 - vb[0] * scale, (size - h * scale) / 2 - vb[1] * scale); g.scale(scale, scale);
  g.fillStyle = fg;
  var re = /<path[^>]*\sd="([^"]+)"/g, m;
  while ((m = re.exec(shape[1]))) g.fill(new Path2D(m[1]), /evenodd/.test(m[0]) ? "evenodd" : "nonzero");
  try { return c.toDataURL("image/png"); } catch (e) { return null; }
}

/* ---------- Home-screen icons and website shortcuts ----------
   Colours offered for home-screen icons. Every one carries white symbols at better than 4.5 to 1 contrast. */
var RESOLE_COLOURS = [["black", "Black", "#000000"], ["blue", "Blue", "#0a60c9"], ["teal", "Teal", "#00737d"], ["green", "Green", "#2e7d32"],
  ["purple", "Purple", "#6a1b9a"], ["red", "Red", "#c62828"], ["pink", "Pink", "#ad1457"], ["orange", "Orange", "#b45309"], ["grey", "Grey", "#545458"]];
// Symbols offered for home-screen icons, in the order shown.
var RESOLE_SYMBOLS = ["globe", "link", "house_fill", "star_fill", "bookmark_fill", "heart_fill", "bell_fill", "envelope_fill", "chat_bubble_fill", "phone_fill",
  "person_fill", "person_2_fill", "calendar", "clock_fill", "map_fill", "car_fill", "airplane", "cart_fill", "bag_fill", "creditcard_fill", "briefcase_fill",
  "doc_text_fill", "book_fill", "folder_fill", "photo_fill", "camera_fill", "film_fill", "music_note", "play_fill", "mic_fill", "tv_fill", "gamecontroller_fill",
  "lightbulb_fill", "bolt_fill", "flame_fill", "drop_fill", "paintbrush_fill", "gift_fill", "tag_fill", "ticket_fill", "cloud_fill", "lock_fill", "shield_fill",
  "wrench_fill", "hammer_fill", "cube_box_fill", "flag_fill", "table_fill", "square_pencil_fill", "app_fill"];
function resoleColour(key) { for (var i = 0; i < RESOLE_COLOURS.length; i++) if (RESOLE_COLOURS[i][0] === key) return RESOLE_COLOURS[i][2]; return RESOLE_COLOURS[0][2]; }
function resolePngBytes(dataUrl) { var b = atob(dataUrl.split(",")[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }

// A website shortcut is described entirely by its address, so it works in any browser and survives a cleared cache:
// links/?id=…&u=…&n=…&c=…&s=… (id, website address, name, colour key, symbol name).
function resoleShortcutPath(link) {
  return "links/?id=" + encodeURIComponent(link.id) + "&u=" + encodeURIComponent(link.url) + "&n=" + encodeURIComponent(link.name) + "&c=" + encodeURIComponent(link.colour) + "&s=" + encodeURIComponent(link.symbol);
}
function resoleValidShortcut(l) {
  return l && /^[a-z0-9-]{1,40}$/.test(l.id || "") && /^https?:\/\/[^\s"<>]+$/i.test(l.url || "") && typeof l.name === "string" && l.name.length > 0 && l.name.length <= 30 && !!RESOLE_ICONS[l.symbol];
}
// Write the shortcut's icons and web app manifest into the cache the service worker serves from, at links/<id>/.
// `root` is the store's own address (ending in /). Resolves to true when written, false when this browser cannot.
function resoleWriteShortcut(link, root) {
  if (typeof caches === "undefined" || !resoleValidShortcut(link)) return Promise.resolve(false);
  var bg = resoleColour(link.colour), dir = root + "links/" + link.id + "/", icons = [], put = [];
  return caches.open("appshelf-custom").then(function (c) {
    [180, 192, 512].forEach(function (n) {
      var png = resolePaintIcon(link.symbol, bg, "#ffffff", n); if (!png) return;
      icons.push({ src: dir + "icon-" + n + ".png", sizes: n + "x" + n, type: "image/png", purpose: "any maskable" });
      put.push(c.put(dir + "icon-" + n + ".png", new Response(resolePngBytes(png), { headers: { "content-type": "image/png" } })));
    });
    if (!icons.length) return false;
    var start = root + resoleShortcutPath(link);
    var manifest = { id: start, name: link.name, short_name: link.name, start_url: start, scope: root + "links/", display: "standalone",
      background_color: bg, theme_color: bg, icons: icons.filter(function (i) { return i.sizes !== "180x180"; }) };
    put.push(c.put(dir + "manifest.webmanifest", new Response(JSON.stringify(manifest), { headers: { "content-type": "application/manifest+json" } })));
    return Promise.all(put).then(function () { return true; });
  })["catch"](function () { return false; });
}
function resoleDeleteShortcut(id, root) {
  if (typeof caches === "undefined") return Promise.resolve();
  return caches.open("appshelf-custom").then(function (c) {
    return Promise.all(["icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest"].map(function (f) { return c["delete"](root + "links/" + id + "/" + f); }));
  })["catch"](function () {});
}

// What to do when the browser refuses to let a site store anything, in the words of this device.
function resoleStorageAdvice() {
  var ua = navigator.userAgent || "", ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) return "To fix this, open Settings, then Safari, and turn off Block All Cookies; Private Browsing must also be off.";
  return "To fix this, allow this site to save data in the browser’s settings (often under Cookies and site data), and do not use a private window.";
}
