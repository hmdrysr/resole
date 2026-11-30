// Resole tests. Run: npm test   (Node 18+, acorn and Playwright with Chromium)
// Chromium is not Safari 12. These tests prove behaviour, offline use and layout. The ES5
// parse test is what guards Safari 12 compatibility of Resole's own code.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { writeFileSync, unlinkSync } from "node:fs";
import os from "node:os";
import { fileURLToPath } from "node:url";
import * as acorn from "acorn";
import { chromium, firefox, webkit } from "playwright";
import { checkApp } from "../tools/check.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0, passes = 0;
function ok(cond, name) { if (cond) passes++; else { failures++; console.log("FAIL", name); } }

// ---------- 1. Safari 12 syntax guard, catalogue and bundle integrity ----------
const html = await readFile(path.join(ROOT, "index.html"), "utf8");
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
const vaultHtml = await readFile(path.join(ROOT, "apps-src/vault/index.html"), "utf8");
const vaultInline = [...vaultHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
for (const [name, code] of [["index.html script", inline], ["sw.js", await readFile(path.join(ROOT, "sw.js"), "utf8")], ["Vault script", vaultInline], ["jsQR", await readFile(path.join(ROOT, "apps-src/vault/jsqr.js"), "utf8")], ...await Promise.all(["notes", "passwords"].map(async (id) => [id + " script", [...(await readFile(path.join(ROOT, "apps-src/" + id + "/index.html"), "utf8")).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n")]))]) {
  let parsed = true; try { acorn.parse(code, { ecmaVersion: 5 }); } catch (e) { parsed = false; console.log(name, e.message); }
  ok(parsed, name + " parses as ES5");
}
{ const me = await checkApp(ROOT);
  // Resole names newer browser features only to test whether they exist, so the checker's
  // feature warnings are expected here; what matters is that every line is ES5.
  ok(me.edition === 5 && !me.lookbehind && Object.values(me.profiles).every((v) => v !== "will-not-run"), "checker rates Resole itself as runnable on every target device"); }
const cat = JSON.parse(await readFile(path.join(ROOT, "catalogue.json"), "utf8"));
ok(cat.format === "pwa-catalogue/1" && cat.apps.every((a) => a.id && a.name && (/^https:\/\//.test(a.url) || /^apps\/[a-z0-9-]+\/$/.test(a.url)) && (a.check || !a.bundle)), "catalogue valid; every downloadable entry checked");
ok(cat.apps.filter((a) => a.bundle).every((a) => a.check.profiles && ["ios12", "android5", "current"].every((p) => a.check.profiles[p]) && typeof a.check.edition === "number"), "every downloadable entry rated for the oldest and current browsers");
const { createHash } = await import("node:crypto");
for (const a of cat.apps.filter((x) => x.bundle)) {
  const bj = JSON.parse(await readFile(path.join(ROOT, a.bundle.path, "bundle.json"), "utf8"));
  let good = bj.version === a.bundle.version && bj.files.length === a.bundle.files;
  for (const f of bj.files) { const buf = await readFile(path.join(ROOT, a.bundle.path, f.path)); if (buf.length !== f.size || createHash("sha256").update(buf).digest("hex") !== f.sha256) good = false; }
  ok(good, `bundle ${a.id}: every file matches its recorded size and SHA-256`);
  ok(a.check.verdict !== "will-not-run", `bundle ${a.id} passes the Safari 12 check`);
}
const precache = JSON.parse(await readFile(path.join(ROOT, "precache.json"), "utf8"));
let preOk = true; for (const f of precache) if (!f.endsWith("/")) { try { await readFile(path.join(ROOT, f)); } catch { preOk = false; console.log("missing", f); } }
ok(preOk, "every offline store file exists");

// ---------- 2. Servers ----------
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".css": "text/css", ".svg": "image/svg+xml" };
function serve(dir, port, extra) {
  return new Promise((res) => {
    const s = http.createServer(async (req, resp) => {
      const p = decodeURIComponent(req.url.split("?")[0]);
      if (extra && extra[p]) { resp.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" }); return resp.end(extra[p]); }
      try { const f = path.join(dir, p.endsWith("/") ? p + "index.html" : p); const body = await readFile(f); resp.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); resp.end(body); }
      catch { resp.writeHead(404); resp.end("not found"); }
    }).listen(port, "127.0.0.1", () => res(s));
  });
}
const other = { "/list.json": JSON.stringify({ format: "pwa-catalogue/1", name: "Neighbour's list", apps: [{ id: "x1", name: "Sample Notes", url: "https://notes.example.org/", summary: "Example entry", category: "Notes", check: null, reports: [] }] }), "/bad.json": JSON.stringify({ hello: 1 }) };
const s1 = await serve(ROOT, 8765);
const BASE = "http://localhost:8765/";
// BROWSER=firefox or BROWSER=webkit runs the same suite in those engines (GitHub runs all three).
const ENGINE = process.env.BROWSER || "chromium";
const browser = await ({ chromium, firefox, webkit })[ENGINE].launch();
console.log("Engine:", ENGINE);
async function newPage(ctx, width = 360) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width, height: 640 });
  page.errors = []; page.on("pageerror", (e) => page.errors.push(e.message)); page.on("dialog", (d) => d.dismiss());
  return page;
}
async function overflow(page) {
  // Measure the page at rest, after its slide-in has finished.
  await page.waitForFunction(() => !document.getAnimations || document.getAnimations().every((a) => a.playState !== "running"));
  return page.evaluate(() => {
    const w = window.innerWidth, bad = [];
    if (document.documentElement.scrollWidth > w) bad.push("page scrolls sideways");
    document.querySelectorAll("body *").forEach((el) => {
      if (el.closest(".strip, .shots, #runner, .hidden")) return; // deliberate sideways scrollers, hidden runner
      const r = el.getBoundingClientRect(); if (r.width && r.right > w + 1 && getComputedStyle(el).position !== "fixed") bad.push(el.tagName + "." + el.className + " right=" + Math.round(r.right));
    });
    // Text cut off by its box with no ellipsis to show it (names that end in an ellipsis are allowed by design).
    document.querySelectorAll("body *").forEach((el) => {
      if (el.closest(".hidden, #runner") || el.children.length || !el.textContent.trim()) return;
      const cs = getComputedStyle(el);
      if ((cs.overflowX === "hidden" || cs.overflowX === "clip") && cs.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 1) bad.push("text cut off: " + el.className + " “" + el.textContent.trim().slice(0, 20) + "”");
    });
    // Parts of a row that overlap one another.
    document.querySelectorAll(".app-row, .cell, .bar, .hero, .hero-actions, .title-row, .acct, .toggle, .strip, .section-head").forEach((row) => {
      if (row.closest(".hidden, #runner")) return;
      const boxes = [...row.children].filter((c) => { const st = getComputedStyle(c); return st.display !== "none" && st.position !== "absolute" && st.position !== "fixed" && st.visibility !== "hidden"; })
        .map((c) => [c, c.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && r.height > 0);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i][1], b = boxes[j][1], w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 1 && h > 1) bad.push("overlap in " + row.className + ": " + boxes[i][0].className + " / " + boxes[j][0].className);
      }
    });
    // A Back label is either shown whole, shortened to "Back", or left out; never cut short.
    document.querySelectorAll(".bar-btn.back > span").forEach((sp) => { if (sp.offsetParent && !resoleTextFits(sp)) bad.push("Back label cut short: " + sp.textContent); });
    document.querySelectorAll("button, a.btn, a.cell, input, select").forEach((el) => {
      if (el.closest(".hidden")) return;
      // A field's whole labelled row is its tap target, as in iOS forms.
      const row = el.closest("label.field"), r = (row || el).getBoundingClientRect(); if (r.height && r.height < 43.5 && el.type !== "checkbox" && el.type !== "radio") bad.push("small tap target " + el.tagName + " " + (el.id || el.textContent.trim().slice(0, 20)) + " h=" + r.height);
    });
    return bad;
  });
}
const go = (page, h) => page.evaluate((x) => { location.hash = x; }, h);
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("appshelf.data.v1")));
const keyOf = (page, url) => page.evaluate((u) => window.AppShelf.normUrl(u), url);
const gauthUrl = cat.apps.find((a) => a.id === "2048").url;
async function getApp(page, id, url) {
  const k = await keyOf(page, url);
  await go(page, "#/app/" + encodeURIComponent(k)); await page.waitForSelector(".hero .pill-btn");
  await page.click(".hero .pill-btn"); await page.waitForFunction((i) => { const d = JSON.parse(localStorage.getItem("appshelf.data.v1") || "{}"); return d.installed && d.installed[i]; }, id, { timeout: 30000 });
  await page.waitForFunction(() => document.querySelector(".hero .pill-btn .pill") && document.querySelector(".hero .pill-btn .pill").textContent === "OPEN");
  return k;
}

// ---------- 3. Layout at phone widths, every screen ----------
for (const width of [320, 360, 390, 768, 1280]) {
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx, width);
  await page.goto(BASE); await page.waitForSelector(".card");
  const k = await getApp(page, "2048", gauthUrl);
  for (const h of ["#/today", "#/games", "#/apps", "#/updates", "#/search", "#/app/" + encodeURIComponent(k), "#/settings", "#/lists", "#/backup", "#/log", "#/removed", "#/legal", "#/settings", "#/add", "#/report/" + encodeURIComponent(k), "#/home/" + encodeURIComponent(k), "#/uninstall/2048", "#/downloads", "#/customize/2048", "#/links", "#/link/new"]) {
    await go(page, h); await page.waitForTimeout(120);
    const bad = await overflow(page);
    ok(bad.length === 0, `layout ${width}px ${h}: ${bad.slice(0, 3).join("; ")}`);
  }
  await go(page, "#/run/" + encodeURIComponent(k)); await page.waitForTimeout(300);
  const rb = await page.evaluate(() => { const r = document.querySelector("#runner .bar").getBoundingClientRect(); return r.right <= window.innerWidth + 1; });
  ok(rb, `runner bar fits at ${width}px`);
  ok(page.errors.length === 0, `no script errors at ${width}px: ${page.errors.join("; ")}`);
  // The reader's own larger text size (browser or system setting): everything must still fit.
  if (width === 320 || width === 390) {
    await page.evaluate(() => { document.documentElement.style.fontSize = "150%"; });
    for (const h of ["#/today", "#/apps", "#/app/" + encodeURIComponent(k), "#/settings", "#/downloads", "#/customize/2048", "#/link/new", "#/legal", "#/report/" + encodeURIComponent(k)]) {
      await go(page, h); await page.waitForTimeout(120);
      const bad = await overflow(page);
      ok(bad.length === 0, `layout ${width}px with text at 150 per cent ${h}: ${bad.slice(0, 3).join("; ")}`);
    }
  }
  await ctx.close();
}

// ---------- 4. Store behaviour: tabs, search, add/edit/remove, reports, lists, backup ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx);
  await page.goto(BASE); await page.waitForSelector(".card");
  ok((await page.locator(".card").count()) === cat.today.length, "Today shows every story");
  await page.click("[data-tab=games]"); await page.waitForFunction(() => document.querySelector("h1.title-large").textContent === "Games");
  const games = cat.apps.filter((a) => a.category === "Games").length;
  ok((await page.locator(".app-row").count()) === games, "Games tab lists games only");
  await page.click("[data-tab=apps]"); await page.waitForFunction(() => document.querySelector("h1.title-large").textContent === "Apps");
  ok((await page.locator(".app-row").count()) === cat.apps.length - games, "Apps tab lists the rest");
  ok((await page.textContent("#view")).includes("Needs a connection") && (await page.textContent("#view")).includes("Online only"), "online-only app marked as such");
  await page.click("[data-tab=search]"); await page.fill("#q", "password"); await page.waitForSelector(".app-row");
  ok((await page.textContent("#results")).includes("Passwords"), "search finds by description");
  await page.fill("#q", ""); await page.click("[data-cat=Games]"); ok((await page.locator("#results .app-row").count()) === games, "Discover category search");

  async function fillAdd(name, url) { await go(page, "#/add"); await page.waitForSelector("#f-name"); await page.fill("#f-name", name); await page.fill("#f-url", url); await page.fill("#f-summary", "Test entry"); }
  await fillAdd("Plain Site", "http://plain.example.org/"); await page.click("button[type=submit]");
  ok(await page.isVisible(".msg-bad"), "http address rejected");
  await go(page, "#/today"); await fillAdd("Copy of 2048", gauthUrl + "index.html"); await page.click("button[type=submit]");
  ok((await page.textContent(".msg-bad")).includes("already listed"), "duplicate address blocked even with index.html added");
  await go(page, "#/today"); await fillAdd("Passwordz", "https://passwordz.example.org/"); await page.click("button[type=submit]");
  ok((await page.textContent("#f-dupe")).includes("similar name"), "similar name warned");
  ok((await stored(page)) === null, "nothing saved before the similar-name confirmation");
  await page.click("button[type=submit]"); await page.waitForSelector(".hero");
  let d = await stored(page);
  ok(d.apps.length === 1 && d.log[0].action === "add", "app added and logged after confirmation");
  ok((await page.textContent(".hero .pill-btn")).includes("OPEN") && (await page.textContent(".hero-caption")).includes("Online only"), "own entries open online");
  const id = d.apps[0].id;
  await go(page, "#/edit/" + id); await page.waitForSelector("#f-summary"); await page.fill("#f-summary", "Changed summary"); await page.fill("#f-reason", "typo"); await page.click("button[type=submit]"); await page.waitForSelector(".hero");
  d = await stored(page); const edit = d.log.find((l) => l.action === "edit");
  ok(edit && edit.before.summary === "Test entry" && edit.after.summary === "Changed summary" && edit.reason === "typo", "edit logged with before, after and reason (no repeated similar-name question)");
  await go(page, "#/delete/" + id); await page.waitForSelector("#go"); await page.fill("#reason", "testing"); await page.click("#go"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForTimeout(150);
  d = await stored(page); ok(d.apps[0].deleted === true && d.apps.length === 1, "remove keeps the record");
  await go(page, "#/apps"); ok(!(await page.textContent("#view")).includes("Passwordz"), "removed app hidden");
  await go(page, "#/removed"); await page.click("[data-restore]"); await page.waitForTimeout(100);
  d = await stored(page); ok(d.apps[0].deleted === false && d.log.some((l) => l.action === "restore"), "restore works and is logged");

  const gk = await keyOf(page, gauthUrl);
  await go(page, "#/report/" + encodeURIComponent(gk)); await page.waitForSelector("#r-dev"); await page.fill("#r-dev", "iPhone 5s"); await page.check("#r-w"); await page.click("#go");
  await page.waitForSelector("#txt"); ok((await page.inputValue("#txt")).includes("iPhone 5s"), "report saved and send text prepared");
  await go(page, "#/app/" + encodeURIComponent(gk)); await page.waitForSelector(".hero");
  ok((await page.textContent(".strip")).includes("1/1"), "report counted on the app page");

  // Independent list via the real button (routed to a stand-in https host).
  await page.route("https://lists.example/**", async (r) => { const p = new URL(r.request().url()).pathname; const body = other[p]; await r.fulfill(body ? { status: 200, body, headers: { "access-control-allow-origin": "*", "content-type": "application/json" } } : { status: 404, body: "no" }); });
  await go(page, "#/lists"); await page.waitForSelector("#src");
  await page.fill("#src", "http://lists.example/list.json"); await page.click("#addsrc"); ok(await page.isVisible(".msg-bad"), "non-https list refused");
  await page.fill("#src", "https://lists.example/bad.json"); await page.click("#addsrc"); await page.waitForFunction(() => document.body.textContent.includes("not a Resole list"));
  ok(true, "invalid list refused with a plain reason");
  await page.fill("#src", "https://lists.example/list.json"); await page.click("#addsrc"); await page.waitForFunction(() => document.body.textContent.includes("Neighbour"));
  await go(page, "#/apps"); ok((await page.textContent("#view")).includes("Sample Notes"), "apps from an added list appear");
  await go(page, "#/lists"); await page.click("[data-toggle]"); await go(page, "#/apps");
  ok(!(await page.textContent("#view")).includes("Sample Notes"), "turning a list off hides its apps");

  // Backup round trip into a fresh phone; merging twice adds nothing.
  await go(page, "#/backup"); await page.waitForSelector("#out"); const backup = await page.inputValue("#out");
  const ctx2 = await browser.newContext({ serviceWorkers: "block" });
  const p2 = await newPage(ctx2);
  await p2.goto(BASE + "#/backup"); await p2.waitForSelector("#in");
  await p2.fill("#in", backup); await p2.click("#prev");
  ok((await p2.textContent("#pv")).includes("Will add 1 apps, 1 lists, 1 reports and 0 website shortcuts"), "backup preview counts");
  await p2.click("#apply"); await p2.waitForSelector(".title-row");
  const d2 = await stored(p2), d1 = await stored(page);
  ok(JSON.stringify(d2.apps) === JSON.stringify(d1.apps) && JSON.stringify(d2.reports) === JSON.stringify(d1.reports) && d2.sources.length === 1, "restored data matches exactly");
  await go(p2, "#/backup"); await p2.waitForSelector("#in"); await p2.fill("#in", backup); await p2.click("#prev");
  ok((await p2.textContent("#pv")).includes("Will add 0 apps") && !(await p2.isVisible("#apply")), "second merge adds nothing");
  await p2.fill("#in", "{not json"); await p2.click("#prev"); ok(await p2.isVisible(".msg-bad"), "bad backup text refused");

  // Two windows: the stale one cannot overwrite.
  const pA = await newPage(ctx2), pB = await newPage(ctx2);
  await pA.goto(BASE + "#/add"); await pB.goto(BASE + "#/add"); await pA.waitForSelector("#f-name"); await pB.waitForSelector("#f-name");
  await pA.fill("#f-name", "Window A"); await pA.fill("#f-url", "https://a.example.org/"); await pA.click("button[type=submit]"); await pA.waitForSelector(".hero");
  await pB.fill("#f-name", "Window B"); await pB.fill("#f-url", "https://b.example.org/"); await pB.click("button[type=submit]");
  ok((await pB.textContent(".msg-bad")).includes("another window"), "stale window blocked");
  const d3 = await stored(pA); ok(d3.apps.some((a) => a.name === "Window A") && !d3.apps.some((a) => a.name === "Window B"), "first window's change kept");

  // Injected storage failure leaves everything as it was.
  await pA.goto(BASE + "#/today"); await pA.reload(); await pA.waitForSelector(".card");
  const before = await pA.evaluate(() => localStorage.getItem("appshelf.data.v1"));
  await pA.evaluate(() => { const real = window.__realSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "appshelf.data.v1") throw new Error("QuotaExceededError"); return real.call(this, k, v); }; });
  await go(pA, "#/add"); await pA.waitForSelector("#f-name"); await pA.fill("#f-name", "Should Fail"); await pA.fill("#f-url", "https://fail.example.org/"); await pA.click("button[type=submit]");
  ok((await pA.textContent(".msg-bad")).includes("Nothing was changed"), "storage failure reported");
  ok((await pA.evaluate(() => localStorage.getItem("appshelf.data.v1"))) === before, "storage unchanged after failure");

  // Damaged data: last good copy restored, damage quarantined.
  await pA.evaluate(() => { Storage.prototype.setItem = window.__realSet; localStorage.setItem("appshelf.data.v1.prev", localStorage.getItem("appshelf.data.v1")); localStorage.setItem("appshelf.data.v1", "{broken"); });
  await pA.goto(BASE + "#/today"); await pA.reload(); await pA.waitForSelector(".title-row");
  ok((await pA.textContent("#view")).includes("last good copy was restored"), "damage reported");
  ok((await pA.evaluate(() => Object.keys(localStorage))).some((k) => k.startsWith("appshelf.quarantine.")), "damaged copy quarantined");
  ok((await stored(pA)).apps.some((a) => a.name === "Window A"), "data recovered from last good copy");

  // Data saved by version 1.0.0 (no "installed" field) still opens and can be changed.
  const old = { schema: 1, rev: 3, created: "2026-11-30T00:00:00Z", apps: [{ id: "old1", name: "Old Entry", url: "https://old.example.org/", summary: "from 1.0.0", category: "Tools", deleted: false, reports: [] }], sources: [], reports: [], log: [] };
  const ctx3 = await browser.newContext({ serviceWorkers: "block" }); const p3 = await newPage(ctx3);
  await p3.goto(BASE); await p3.evaluate((o) => localStorage.setItem("appshelf.data.v1", JSON.stringify(o)), old); await p3.reload(); await p3.waitForSelector(".card");
  await go(p3, "#/apps"); ok((await p3.textContent("#view")).includes("Old Entry"), "1.0.0 data opens");
  await getApp(p3, "2048", cat.apps.find((a) => a.id === "2048").url);
  const d4 = await stored(p3); ok(d4.apps[0].name === "Old Entry" && d4.installed["2048"], "1.0.0 data kept and extended by a download");

  ok(page.errors.length === 0 && p2.errors.length === 0 && p3.errors.length === 0, "no script errors during store tests: " + page.errors.concat(p2.errors, p3.errors).join("; "));
  await ctx.close(); await ctx2.close(); await ctx3.close();
}

// ---------- 5. Downloads: verify, tamper, update, interrupt, damage, delete ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx);
  await page.goto(BASE); await page.waitForSelector(".card");

  // A tampered file must fail the checksum and leave nothing installed.
  await page.route("**/apps/2048/js/application.js?appshelf-dl=*", async (r) => { const res = await r.fetch(); const body = (await res.text()).replace("function", "functio "); await r.fulfill({ status: 200, body, headers: { "content-type": "text/javascript" } }); });
  const k = await keyOf(page, gauthUrl);
  await go(page, "#/app/" + encodeURIComponent(k)); await page.waitForSelector(".hero .pill-btn"); await page.click(".hero .pill-btn");
  await page.waitForSelector(".msg-bad", { timeout: 30000 });
  ok((await page.textContent(".msg-bad")).includes("checksum") || (await page.textContent(".msg-bad")).includes("wrong size"), "tampered file refused");
  ok(!((await stored(page)) || { installed: {} }).installed["2048"], "nothing recorded as installed after a failed download");
  ok((await page.evaluate(() => caches.keys())).filter((n) => n.indexOf("appshelf-app-") === 0).length === 0, "no partial download left behind");
  await page.unroute("**/apps/2048/js/application.js?appshelf-dl=*");

  // A good download.
  await getApp(page, "2048", gauthUrl);
  let d = await stored(page);
  const bundle = cat.apps.find((a) => a.id === "2048").bundle;
  ok(d.installed["2048"].version === bundle.version && d.installed["2048"].verified === "SHA-256" && d.log.some((l) => l.action === "install"), "download recorded, verified by SHA-256, logged");
  const names = await page.evaluate(() => caches.keys());
  ok(names.includes("appshelf-app-2048@" + bundle.version) && !names.some((n) => n.includes("tmp")), "download stored under its version; temporary copy removed");

  // Open runs it inside Resole.
  await page.click(".hero .pill-btn"); await page.waitForSelector("#runner:not(.hidden)");
  const frame = page.frameLocator("#run-frame");
  await frame.locator("body").waitFor(); ok((await frame.locator("body").textContent()).includes("Join the numbers"), "downloaded app runs in the store");
  await page.click("#run-done"); ok(await page.isHidden("#runner"), "Done closes the app");

  // An update: pretend the phone holds an older version.
  await page.evaluate((v) => caches.open("appshelf-app-2048@" + v).then((src) => caches.open("appshelf-app-2048@old").then((dst) => src.keys().then((ks) => Promise.all(ks.map((r) => src.match(r).then((res) => dst.put(r, res)))))))
    .then(() => { const d = JSON.parse(localStorage.getItem("appshelf.data.v1")); d.installed["2048"].version = "old"; const t = JSON.stringify(d); localStorage.setItem("appshelf.data.v1", t); }), bundle.version);
  await page.goto(BASE + "#/updates"); await page.reload(); await page.waitForFunction(() => document.querySelector("#upd-label .badge-count"));
  ok((await page.textContent("#view")).includes("UPDATE"), "update offered and badge shown");
  ok(!(await page.evaluate(() => caches.keys())).includes("appshelf-app-2048@" + bundle.version), "copy not matching the record cleaned up on start");
  await page.click(".app-row .pill-btn"); await page.waitForFunction((v) => JSON.parse(localStorage.getItem("appshelf.data.v1")).installed["2048"].version === v, bundle.version, { timeout: 30000 });
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => caches.keys());
  ok(after.includes("appshelf-app-2048@" + bundle.version) && !after.includes("appshelf-app-2048@old"), "update replaces the old copy only after the new one is complete");
  ok((await stored(page)).log.some((l) => l.action === "update"), "update logged");

  // Damaged download: missing files are detected on start and offered for repair.
  await page.evaluate((v) => caches.open("appshelf-app-2048@" + v).then((c) => c.keys().then((ks) => Promise.all(ks.slice(0, 3).map((r) => c.delete(r))))), bundle.version);
  await page.goto(BASE + "#/app/" + encodeURIComponent(k)); await page.reload(); await page.waitForFunction(() => document.querySelector(".hero .pill-btn .pill") && document.querySelector(".hero .pill-btn .pill").textContent === "REPAIR");
  ok(true, "damaged download detected and offered for repair");
  await page.click(".hero .pill-btn"); await page.waitForFunction(() => document.querySelector(".hero .pill-btn .pill") && document.querySelector(".hero .pill-btn .pill").textContent === "OPEN", null, { timeout: 30000 });
  ok(true, "repair restores the download");

  // Interrupted download: journal and temporary cache are cleaned up on start.
  await page.evaluate(() => caches.open("appshelf-app-tmp-passwords").then(() => localStorage.setItem("appshelf.journal", JSON.stringify({ id: "passwords", version: "x" }))));
  await page.goto(BASE + "#/today"); await page.reload(); await page.waitForSelector("#toast:not(.hidden)");
  ok((await page.textContent("#toast")).includes("interrupted"), "interrupted download reported");
  ok(!(await page.evaluate(() => caches.keys())).includes("appshelf-app-tmp-passwords") && !(await page.evaluate(() => localStorage.getItem("appshelf.journal"))), "interrupted download cleaned up");

  // Delete keeps the app's own data.
  await page.evaluate(() => localStorage.setItem("gauth-test-key", "secret"));
  await go(page, "#/uninstall/2048"); await page.waitForSelector("#go"); await page.fill("#reason", "space"); await page.click("#go"); await page.click("#sheet .sheet-btn.destructive");
  await page.waitForFunction(() => !JSON.parse(localStorage.getItem("appshelf.data.v1")).installed["2048"]);
  await page.waitForTimeout(200);
  ok(!(await page.evaluate(() => caches.keys())).some((n) => n.indexOf("appshelf-app-2048@") === 0), "delete removes the downloaded files");
  ok((await page.evaluate(() => localStorage.getItem("gauth-test-key"))) === "secret", "delete keeps the app's own saved data");
  ok((await stored(page)).log.some((l) => l.action === "uninstall" && l.reason === "space"), "delete logged with reason");
  ok(page.errors.length === 0, "no script errors during download tests: " + page.errors.join("; "));
  await ctx.close();
}

// ---------- 6. Fully offline: store, lists, screenshots and downloaded apps ----------
{
  const ctx = await browser.newContext();
  const page = await newPage(ctx);
  await page.goto(BASE); await page.waitForSelector(".card");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await page.waitForSelector(".card");
  await getApp(page, "2048", cat.apps.find((a) => a.id === "2048").url);
  await ctx.setOffline(true);
  await page.goto(BASE + "#/today"); await page.reload(); await page.waitForSelector(".card", { timeout: 8000 }).catch(() => {});
  ok((await page.locator(".card").count()) === cat.today.length, "store opens offline with Today stories");
  const imgs = await page.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? i.naturalWidth : new Promise((r) => { i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); }))));
  ok(imgs.length > 0 && imgs.every((w) => w > 0), "screenshots and icons load offline");
  await go(page, "#/games"); await page.waitForSelector(".app-row");
  ok((await page.locator(".app-row").count()) > 0, "tabs work offline");
  const k = await keyOf(page, cat.apps.find((a) => a.id === "2048").url);
  await go(page, "#/run/" + encodeURIComponent(k)); await page.waitForSelector("#runner:not(.hidden)");
  await page.frameLocator("#run-frame").locator(".game-container").waitFor({ timeout: 8000 }).catch(() => {});
  ok((await page.frameLocator("#run-frame").locator(".game-container").count()) === 1, "downloaded game runs offline inside the store");
  const direct = await ctx.newPage(); await direct.goto(BASE + "apps/2048/");
  ok((await direct.locator(".game-container").count()) === 1, "downloaded game opens offline at its own address (home-screen icon)");
  await direct.goto(BASE + "apps/hextris/");
  ok((await direct.textContent("body")).includes("not downloaded"), "app not downloaded explains itself offline");
  await ctx.close();
}

// ---------- 6b. Every device: ratings follow what the browser can run; install offers; keyboard ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx);
  await page.goto(BASE); await page.waitForSelector(".card");
  const dev = await page.evaluate(() => window.AppShelf.device());
  ok(dev.edition >= 2020 && typeof dev.lookbehind === "boolean" && dev.name, "this browser's abilities are measured: " + dev.name + ", ES" + dev.edition);
  const kk = await keyOf(page, cat.apps.find((a) => a.id === "passwords").url);
  // Pretend to be Safari 12: Passwords uses navigator.clipboard, which Safari 12 lacks.
  await page.evaluate(() => { const d = window.AppShelf.device(); window.AppShelf.setDevice({ edition: 2019, lookbehind: false, apis: Object.assign({}, d.apis, { "navigator.clipboard": false }) }); });
  await go(page, "#/app/" + encodeURIComponent(kk)); await page.waitForSelector(".strip");
  ok((await page.textContent(".strip")).includes("Likely"), "older iPhone sees Passwords as probably fitting");
  // Pretend to be a browser that only reads ES5: Passwords (ES2015) cannot start.
  await page.evaluate(() => window.AppShelf.setDevice({ edition: 5 }));
  ok((await page.textContent(".strip")).includes("No") && (await page.textContent("#view")).includes("needs a newer browser"), "a too-old browser is warned before downloading");
  await go(page, "#/apps"); ok((await page.textContent("#view")).includes("Not for this device"), "lists mark apps that will not run here");
  // A browser that reads only ES5: Notes runs, Passwords (ES2015) does not, so Notes moves ahead of it.
  await page.evaluate(() => window.AppShelf.setDevice({ edition: 5 })); await go(page, "#/today"); await go(page, "#/apps"); await page.waitForSelector(".app-row");
  ok((await page.textContent("#view")).indexOf("Notes") < (await page.textContent("#view")).indexOf("Passwords"), "apps that run here are listed first");
  await page.evaluate((d) => window.AppShelf.setDevice(d), dev);
  // Install offer: browsers that support installing get a real Install button.
  await go(page, "#/today"); await page.waitForSelector(".card");
  await page.evaluate(() => { const e = new Event("beforeinstallprompt"); e.prompt = () => { window.__prompted = true; }; window.dispatchEvent(e); });
  await page.waitForSelector("#inst"); await page.click("#inst");
  ok(await page.evaluate(() => window.__prompted === true), "Install Store opens the browser's own install prompt");
  await page.click("#inst-hide"); await page.reload(); await page.waitForSelector(".card");
  ok(!(await page.isVisible(".install")), "Not Now hides the install offer for good");
  // Keyboard: Enter on Get downloads; Escape closes a running app.
  await go(page, "#/app/" + encodeURIComponent(await keyOf(page, cat.apps.find((a) => a.id === "2048").url))); await page.waitForSelector(".hero .pill-btn");
  await page.focus(".hero .pill-btn"); await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector(".hero .pill-btn .pill") && document.querySelector(".hero .pill-btn .pill").textContent === "OPEN", null, { timeout: 30000 });
  ok(true, "keyboard Enter on Get downloads the app");
  await page.focus(".hero .pill-btn"); await page.keyboard.press("Enter"); await page.waitForSelector("#runner:not(.hidden)");
  await page.keyboard.press("Escape"); await page.waitForTimeout(150);
  ok(await page.isHidden("#runner"), "Escape closes a running app");
  ok(page.errors.length === 0, "no script errors in device tests: " + page.errors.join("; "));
  await ctx.close();
}
// Branding: the home-screen label is "Store" and the icon is white on black.
{
  const man = JSON.parse(await readFile(path.join(ROOT, "manifest.webmanifest"), "utf8"));
  ok(man.short_name === "Store" && man.name === "Store" && html.includes('apple-mobile-web-app-title" content="Store"'), "home-screen label is Store on Android, computers and iPhone");
  const icon = await readFile(path.join(ROOT, "icons/icon-512.png"));
  ok(icon.length > 0 && man.icons.some((i) => i.purpose === "maskable"), "icons present, including a maskable icon for Android");
}
// Desktop layout: tabs move to the side on wide screens.
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx, 1280);
  await page.goto(BASE); await page.waitForSelector(".card");
  const side = await page.evaluate(() => { const r = document.getElementById("tabbar").getBoundingClientRect(); return r.left === 0 && r.top === 0 && r.width < 260 && r.height > 500; });
  ok(side, "tabs sit down the side on a computer screen");
  await ctx.close();
}

// ---------- 7. Privacy and legal: no third-party requests, notices present ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  for (const a of cat.apps.filter((x) => x.bundle)) {
    const page = await ctx.newPage(); const outside = [];
    page.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) outside.push(r.url()); });
    await page.goto(BASE + a.bundle.path + (a.bundle.entry === "index.html" ? "" : a.bundle.entry)); await page.waitForTimeout(2500);
    ok(outside.length === 0, `${a.id} makes no requests to other sites when opened: ${outside.slice(0, 3).join(", ")}`);
    for (const f of ["RESOLE-NOTICE.txt", "THIRD-PARTY-NOTICES.txt"]) { const r = await page.request.get(BASE + a.bundle.path + f); ok(r.ok(), `${a.id} ships ${f}`); }
    await page.close();
  }
  const page = await newPage(ctx);
  await page.goto(BASE + "#/legal"); await page.waitForFunction(() => document.body.textContent.includes("GPL-3.0"));
  ok((await page.textContent("#view")).includes("not affiliated"), "legal screen shows licences, privacy and trademarks");
  ok(await page.evaluate(() => window.AppShelf.githubIssues() === ""), "no issue link guessed off GitHub Pages");
  await ctx.close();
}
const fs = await import("node:fs/promises");
for (const doc of ["README.md", "USER-MANUAL.md", "SECURITY.md", "PRIVACY.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md", "LEGAL.md", "THIRD-PARTY-NOTICES.md", "CHANGELOG.md", "LICENSE", "docs/MAINTAINING.md", ".nojekyll"]) {
  let exists = true; try { await fs.access(path.join(ROOT, doc)); } catch { exists = false; } ok(exists, "repository has " + doc);
}
for (const doc of ["README.md", "USER-MANUAL.md", "SECURITY.md", "PRIVACY.md", "CONTRIBUTING.md", "LEGAL.md", "docs/MAINTAINING.md"]) {
  const text = await fs.readFile(path.join(ROOT, doc), "utf8").catch(() => "");
  for (const m of text.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) { let good = true; try { await fs.access(path.join(ROOT, path.dirname(doc), m[1])); } catch { good = false; } ok(good, `${doc} link ${m[1]} resolves`); }
}

// ---------- Vault: codes, adding, copying, editing, passcode, backups, layout ----------
{
  const crypto = await import("node:crypto");
  // Reference TOTP from Node's own crypto, to cross-check Vault's plain-JavaScript hashing.
  function refTotp(b32, t, alg = "sha1", digits = 6, period = 30) {
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = "", out = [];
    for (const c of b32.replace(/=+$/, "")) bits += A.indexOf(c).toString(2).padStart(5, "0");
    for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
    const buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(Math.floor(t / period)));
    const mac = crypto.createHmac(alg, Buffer.from(out)).update(buf).digest(), off = mac[mac.length - 1] & 15;
    return String(((mac.readUInt32BE(off) & 0x7fffffff) % 10 ** digits)).padStart(digits, "0");
  }
  const VAULT = BASE + "apps/vault/";
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  if (ENGINE === "chromium") await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE.replace(/\/$/, "") });
  const page = await newPage(ctx);
  await page.goto(VAULT); await page.waitForSelector("h1.title-large");

  // RFC 4226 (HOTP) and RFC 6238 (TOTP) reference vectors, for all three hash functions.
  const vec = await page.evaluate(() => {
    const V = window.Vault, ascii = (s) => Array.from(s).map((c) => c.charCodeAt(0));
    const k1 = ascii("12345678901234567890"), k2 = ascii("12345678901234567890123456789012"), k5 = ascii("1234567890123456789012345678901234567890123456789012345678901234");
    const hotp = []; for (let i = 0; i < 10; i++) hotp.push(V.hotp(k1, i, 6, "SHA1"));
    const times = [59, 1111111109, 1111111111, 1234567890, 2000000000, 20000000000];
    return { hotp, sha1: times.map((t) => V.totp(k1, t, 30, 8, "SHA1")), sha256: times.map((t) => V.totp(k2, t, 30, 8, "SHA256")), sha512: times.map((t) => V.totp(k5, t, 30, 8, "SHA512")) };
  });
  ok(vec.hotp.join() === "755224,287082,359152,969429,338314,254676,287922,162583,399871,520489", "Vault passes the RFC 4226 HOTP test vectors");
  ok(vec.sha1.join() === "94287082,07081804,14050471,89005924,69279037,65353130", "Vault passes the RFC 6238 SHA-1 vectors");
  ok(vec.sha256.join() === "46119246,68084774,67062674,91819424,90698825,77737706", "Vault passes the RFC 6238 SHA-256 vectors");
  ok(vec.sha512.join() === "90693936,25091201,99943326,93441116,38618901,47863826", "Vault passes the RFC 6238 SHA-512 vectors");
  const parsed = await page.evaluate(() => [window.Vault.parseOtpauth("otpauth://totp/Example%20Shop:carol@example.com?secret=jbsw y3dp ehpk 3pxp&issuer=Example%20Shop&digits=8&period=60&algorithm=sha256")])
  ok(parsed[0].issuer === "Example Shop" && parsed[0].account === "carol@example.com" && parsed[0].secret === "JBSWY3DPEHPK3PXP" && parsed[0].digits === 8 && parsed[0].period === 60 && parsed[0].algorithm === "SHA256", "setup links are read correctly");
  const mig = await readFile(path.join(ROOT, "tests/fixtures/migration.txt"), "utf8");
  const migParsed = await page.evaluate((u) => window.Vault.parseMigration(u), mig);
  ok(migParsed.length === 2 && migParsed[0].issuer === "Example Mail" && migParsed[0].account === "alice@example.com" && migParsed[1].algorithm === "SHA256", "Google Authenticator transfer codes are read correctly");

  // Add by setup key; the shown code matches Node's own HMAC.
  await page.click("[data-act=add] >> nth=0"); await page.click("#sheet button:has-text('Enter Setup Key')");
  await page.fill("#m-iss", "Example Bank"); await page.fill("#m-acc", "name@example.com"); await page.fill("#m-key", "JBSW Y3DP"); await page.click("#m-save");
  ok(await page.isVisible(".msg-bad"), "a too-short setup key is refused");
  await page.fill("#m-key", "jbsw y3dp ehpk 3pxp jbsw y3dp"); await page.click("#m-save"); await page.waitForSelector(".acct");
  const shown = (await page.textContent(".acct .acct-code")).replace(/\s/g, ""), t = Date.now() / 1000;
  ok(shown === refTotp("JBSWY3DPEHPK3PXPJBSWY3DP", t) || shown === refTotp("JBSWY3DPEHPK3PXPJBSWY3DP", t - 1), "the code shown matches an independent calculation");
  // One tap copies.
  await page.click(".acct"); await page.waitForSelector(".acct-copied");
  if (ENGINE === "chromium") ok((await page.evaluate(() => navigator.clipboard.readText())).length === 6, "one tap copies the code to the clipboard");
  ok(true, "Copied is shown after a successful copy");
  // The same key cannot be added twice.
  await page.click("[data-act=add] >> nth=0"); await page.click("#sheet button:has-text('Enter Setup Key')");
  await page.fill("#m-iss", "Other"); await page.fill("#m-key", "JBSWY3DPEHPK3PXPJBSWY3DP"); await page.click("#m-save");
  ok((await page.textContent(".msg-bad")).includes("already in Vault"), "a duplicate key is refused");
  await page.click("[data-act=back]");

  // Add from photos of QR codes: a setup code, a Google Authenticator transfer and a wrong code.
  for (const [file, expect] of [["otpauth-qr.png", "Example Shop"], ["migration-qr.png", "Sample Bank"]]) {
    await page.click("[data-act=add] >> nth=0");
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.click("#sheet button:has-text('Choose Photo')")]);
    await chooser.setFiles(path.join(ROOT, "tests/fixtures", file));
    await page.waitForFunction((e) => document.body.textContent.includes(e), expect, { timeout: 10000 });
    ok(true, "QR code photo added: " + file);
  }
  ok((await page.locator(".acct").count()) === 4, "four accounts after adding by key and by QR photos");
  await page.click("[data-act=add] >> nth=0");
  const [ch2] = await Promise.all([page.waitForEvent("filechooser"), page.click("#sheet button:has-text('Choose Photo')")]);
  await ch2.setFiles(path.join(ROOT, "tests/fixtures/not-otp-qr.png")); await page.waitForSelector(".msg-bad");
  ok((await page.textContent(".msg-bad")).includes("not a two-factor setup code"), "a QR code that is not a setup code is explained");

  // Edit, delete, restore, all logged.
  await page.click("[data-act=edit]"); await page.click(".acct >> nth=0"); await page.waitForSelector("#e-iss");
  await page.fill("#e-iss", "Example Bank Renamed"); await page.fill("#e-why", "new name"); await page.click("#e-save"); await page.waitForSelector(".acct");
  ok((await page.textContent("#accts")).includes("Example Bank Renamed"), "rename saved");
  await page.click(".acct >> nth=0"); await page.waitForSelector("#e-del"); await page.click("#e-del"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForSelector(".acct");
  ok((await page.locator(".acct").count()) === 3, "delete removes the account from the list");
  await page.click("[data-act=edit]"); await page.click("[data-act=settings]"); await page.click("[data-act=deleted]"); await page.click("[data-restore]"); await page.waitForTimeout(200);
  await page.click("[data-act=back]"); await page.click("[data-act=log]");
  const log = await page.textContent("#app");
  ok(["Added", "Imported", "Edited", "Deleted", "Restored"].every((w) => log.includes(w)) && log.includes("new name"), "every change is in the change log, with reasons");
  await page.click("[data-act=back]"); await page.click("[data-act=back]");
  ok((await page.locator(".acct").count()) === 4, "restored account is back");

  // Layout: nothing overlaps or runs off the screen, even with long names, at every width.
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem("vault.data.v1")); d.accounts[0].issuer = "A very long service name that goes on and on for testing"; d.accounts[0].account = "an.extremely.long.address.for.testing@subdomain.example.org"; localStorage.setItem("vault.data.v1", JSON.stringify(d)); });
  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 700 }); await page.reload(); await page.waitForSelector(".acct");
    const bad = await page.evaluate(() => {
      const w = window.innerWidth, out = [];
      if (document.documentElement.scrollWidth > w) out.push("sideways scroll");
      document.querySelectorAll(".acct").forEach((row) => {
        const a = row.querySelector(".acct-main").getBoundingClientRect(), b = row.querySelector(".acct-side").getBoundingClientRect(), r = row.getBoundingClientRect();
        if (a.right > b.left + 0.5) out.push("text runs into the timer");
        if (r.right > w + 1) out.push("row off screen");
        row.querySelectorAll(".acct-issuer, .acct-name, .acct-code").forEach((el) => { const e = el.getBoundingClientRect(); if (e.right > b.left + 0.5) out.push(el.className + " overlaps"); });
      });
      document.querySelectorAll("button, .acct").forEach((el) => { const r = el.getBoundingClientRect(); if (r.height && r.height < 43.5 && !el.closest("#sheet.hidden")) out.push("small target " + el.textContent.trim().slice(0, 12)); });
      return out;
    });
    ok(bad.length === 0, `Vault layout at ${width}px: ${bad.slice(0, 3).join("; ")}`);
  }
  await page.setViewportSize({ width: 360, height: 700 });

  // Backups: encrypted Vault backup and Aegis export both restore exactly into a fresh browser.
  const secrets = (await page.evaluate(() => JSON.parse(localStorage.getItem("vault.data.v1")).accounts.filter((a) => !a.deleted).map((a) => a.secret).sort()));
  async function exportAs(fmt, pw) {
    await page.goto(VAULT); await page.waitForSelector(".acct"); await page.click("[data-act=settings]"); await page.click("[data-act=export]");
    await page.selectOption("#x-fmt", fmt); if (pw) await page.fill("#x-pw", pw); await page.click("#x-go"); await page.waitForSelector("#x-txt");
    return page.inputValue("#x-txt");
  }
  const encBackup = await exportAs("vault", "correct horse"), aegis = await exportAs("aegis");
  ok(!encBackup.includes(secrets[0]) && JSON.parse(encBackup).encrypted === true, "encrypted backup does not contain any setup key in readable form");
  for (const [text, pw, what] of [[encBackup, "correct horse", "encrypted Vault backup"], [aegis, "", "Aegis export"]]) {
    const c2 = await browser.newContext({ serviceWorkers: "block" }), p2 = await newPage(c2);
    await p2.goto(VAULT); await p2.waitForSelector("h1.title-large"); await p2.click("[data-act=settings]"); await p2.click("[data-act=import]");
    await p2.fill("#i-txt", text); await p2.click("#i-go");
    if (pw) { await p2.waitForSelector("#i-pwf:not(.hidden)"); await p2.fill("#i-pw", "wrong"); await p2.click("#i-go"); await p2.waitForSelector(".msg-bad"); ok((await p2.textContent(".msg-bad")).includes("Wrong password"), "wrong backup password refused"); await p2.fill("#i-pw", pw); await p2.click("#i-go"); }
    await p2.waitForSelector("#i-add"); await p2.click("#i-add"); await p2.waitForSelector(".acct");
    const got = await p2.evaluate(() => JSON.parse(localStorage.getItem("vault.data.v1")).accounts.map((a) => a.secret).sort());
    ok(JSON.stringify(got) === JSON.stringify(secrets), what + " restores every account exactly");
    await p2.click("[data-act=settings]"); await p2.click("[data-act=import]"); await p2.fill("#i-txt", text); if (pw) { await p2.click("#i-go"); await p2.waitForSelector("#i-pwf:not(.hidden)"); await p2.fill("#i-pw", pw); }
    await p2.click("#i-go"); await p2.waitForSelector("#i-out .msg");
    ok((await p2.textContent("#i-out")).includes("0 will be added"), what + " imported twice adds nothing");
    await c2.close();
  }

  // Passcode: accounts stored encrypted, lock screen, wrong passcode, lockout, turning it off.
  await page.goto(VAULT); await page.waitForSelector(".acct"); await page.click("[data-act=settings]"); await page.click("[data-act=passcode]");
  await page.fill("#p1", "abc12"); await page.fill("#p2", "abc12"); await page.click("#p-go"); ok(await page.isVisible(".msg-bad"), "short passcode refused");
  await page.fill("#p1", "secret-pass"); await page.fill("#p2", "secret-pass"); await page.click("#p-go"); await page.waitForSelector("text=Passcode on", { timeout: 15000 });
  const stored = await page.evaluate(() => localStorage.getItem("vault.data.v1"));
  ok(JSON.parse(stored).locked === true && !secrets.some((sct) => stored.includes(sct)) && !stored.includes("Example"), "with a passcode, no key or name is stored in readable form");
  await page.reload(); await page.waitForSelector("#lp");
  for (let i = 0; i < 5; i++) { await page.fill("#lp", "nope" + i); await page.click("#l-go"); await page.waitForSelector("#l-go:not([disabled])", { timeout: 15000 }); }
  ok((await page.textContent("#l-msg")).includes("Try again in"), "five wrong passcodes cause a wait");
  await page.reload(); await page.waitForSelector("#lp"); await page.fill("#lp", "secret-pass"); await page.click("#l-go"); await page.waitForSelector("#l-msg .msg");
  ok((await page.textContent("#l-msg")).includes("Too many tries"), "the wait survives a reload, even with the right passcode");
  await page.evaluate(() => localStorage.setItem("vault.lockout", JSON.stringify({ fails: 0, until: 0 })));
  await page.reload(); await page.fill("#lp", "secret-pass"); await page.click("#l-go"); await page.waitForSelector(".acct", { timeout: 15000 });
  ok((await page.locator(".acct").count()) === 4, "the right passcode opens Vault");
  await page.click(".acct >> nth=1"); await page.waitForSelector(".acct-copied"); ok(true, "copying works while encrypted");
  await page.click("[data-act=settings]"); await page.click("[data-act=passoff]"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForTimeout(500);
  ok(!JSON.parse(await page.evaluate(() => localStorage.getItem("vault.data.v1"))).locked, "the passcode can be turned off");

  // Damaged storage: the last good copy is used and the damage kept.
  await page.evaluate(() => { localStorage.setItem("vault.data.v1.prev", localStorage.getItem("vault.data.v1")); localStorage.setItem("vault.data.v1", "{broken"); });
  await page.reload(); await page.waitForSelector(".acct");
  ok((await page.textContent("#app")).includes("last good copy") && (await page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith("vault.quarantine.")))), "damaged Vault data is recovered and the damage kept");
  ok(page.errors.length === 0, "no script errors in Vault: " + page.errors.join("; "));
  await ctx.close();
}

// ---------- Automatic unpacking of uploaded zips (tools/unpack_zip.py) ----------
{
  const { execFileSync } = await import("node:child_process");
  const os = await import("node:os"); const fsp = await import("node:fs/promises");
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "unpack-"));
  const py = (code) => execFileSync("python3", ["-c", code], { cwd: dir });
  await fsp.mkdir(path.join(dir, ".github/workflows"), { recursive: true });
  await fsp.writeFile(path.join(dir, ".github/workflows/test.yml"), "old");
  await fsp.writeFile(path.join(dir, "keep.txt"), "existing file");
  py(`import zipfile
z = zipfile.ZipFile("good.zip", "w")
z.writestr("resole/index.html", "new page")
z.writestr("resole/apps/vault/index.html", "vault")
z.writestr("resole/.github/workflows/test.yml", "new workflow")
z.close()
z = zipfile.ZipFile("evil.zip", "w")
z.writestr("../outside.txt", "escape")
z.writestr("fine.txt", "fine")
z.close()
z = zipfile.ZipFile("link.zip", "w")
i = zipfile.ZipInfo("link"); i.external_attr = (0o120777 << 16); z.writestr(i, "/etc/passwd")
z.close()`);
  const out = execFileSync("python3", [path.join(ROOT, "tools/unpack_zip.py")], { cwd: dir }).toString();
  const exists = async (f) => fsp.access(path.join(dir, f)).then(() => true, () => false);
  ok((await fsp.readFile(path.join(dir, "index.html"), "utf8")) === "new page" && (await exists("apps/vault/index.html")), "a zip with one top-level folder is unpacked into the repository");
  ok(!(await exists("good.zip")), "the unpacked zip is removed");
  ok((await fsp.readFile(path.join(dir, "keep.txt"), "utf8")) === "existing file", "files not in the zip are left alone");
  ok((await fsp.readFile(path.join(dir, ".github/workflows/test.yml"), "utf8")) === "old" && out.includes(".github/workflows/test.yml"), "changed workflow files are skipped and listed, as GitHub requires");
  ok((await exists("evil.zip")) && !(await exists("fine.txt")) && !(await exists("../outside.txt")) && out.includes("unsafe path"), "a zip that tries to write outside the repository is refused whole");
  ok((await exists("link.zip")) && !(await exists("link")) && out.includes("symbolic link"), "a zip containing a symbolic link is refused");
  await fsp.rm(dir, { recursive: true, force: true });
}

// ---------- One design system: Resole UI is shared, and the store and Vault look the same ----------
{
  const css = await readFile(path.join(ROOT, "ui/resole.css"), "utf8");
  const after = css.split("/* ---------- 2. Base")[1] || "";
  ok(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(after), "Resole UI: colours appear only as tokens at the top");
  for (const [name, text] of [["store", html], ["Vault", vaultHtml]]) {
    ok(!/<style[\s>]/i.test(text) && !/\sstyle="/.test(text) && !/\sstyle='/.test(text), name + " has no styles of its own (no <style> or style attributes)");
  }
  ok(/href="ui\/resole\.css\?v=[0-9a-f]{10}"/.test(html) && vaultHtml.includes('href="resole.css"'), "both apps load Resole UI");
  ok((await readFile(path.join(ROOT, "apps/vault/resole.css"), "utf8")) === css, "Vault ships the same Resole UI file as the store");
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const a = await newPage(ctx), b = await newPage(ctx);
  const pick = (page, sel, props) => page.evaluate(([sel, props]) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return props.map((p) => cs.getPropertyValue(p)).join(" | "); }, [sel, props]);
  const parts = [
    ["body", ["background-color", "font-family", "font-size", "color"]],
    [".bar", ["background-color", "min-height", "border-bottom-color"]],
    [".bar-btn", ["font-size", "color", "min-height"]],
    [".bar-title", ["font-size", "font-weight"]],
    [".section-label", ["font-size", "color", "text-transform"]],
    [".group", ["background-color", "border-top-left-radius"]],
    [".cell", ["min-height", "padding-left", "font-size", "border-top-color"]],
    [".cell-chev", ["color", "font-size"]],
    [".bar-btn.back", ["font-size", "color", "min-height"]],
    [".cell.with-icon .cell-icon", ["width", "height", "border-top-left-radius", "font-size", "margin-right"]],
    [".footnote", ["font-size", "color"]],
  ];
  await a.goto(BASE + "#/settings"); await a.waitForSelector(".section-label");
  await b.goto(BASE + "apps/vault/"); await b.waitForSelector(".title-row"); await b.click("[data-act=settings]"); await b.waitForSelector(".section-label");
  for (const [sel, props] of parts) { const x = await pick(a, sel, props), y = await pick(b, sel, props); ok(x && x === y, `store and Vault match: ${sel} (${x} / ${y})`); }
  await a.goto(BASE + "#/apps"); await a.waitForSelector(".title-row"); await b.goto(BASE + "apps/vault/"); await b.waitForSelector(".title-row");
  for (const [sel, props] of [[".title-large", ["font-size", "font-weight", "letter-spacing"]], [".icon-btn", ["width", "height", "background-color", "color", "font-size"]]]) {
    const x = await pick(a, sel, props), y = await pick(b, sel, props); ok(x && x === y, `store and Vault match: ${sel}`);
  }
  await a.goto(BASE + "#/backup"); await a.waitForSelector(".btn"); await b.click("[data-act=settings]"); await b.click("[data-act=export]"); await b.waitForSelector(".btn");
  for (const [sel, props] of [[".btn", ["min-height", "border-top-left-radius", "font-size", "font-weight", "background-color"]], [".field", ["padding-left", "padding-top"]], [".field > span", ["font-size", "color"]]]) {
    const x = await pick(a, sel, props), y = await pick(b, sel, props); ok(x && x === y, `store and Vault match: ${sel}`);
  }
  await ctx.close();
}

// ---------- 8. Back buttons ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx);
  await page.goto(BASE + "#/games"); await page.waitForSelector(".app-row");
  await page.click(".app-row a.meta"); await page.waitForSelector(".hero");
  ok((await page.textContent("#back")).includes("Games"), "back button names the tab");
  await page.click("#back"); await page.waitForSelector(".app-row"); ok(page.url().endsWith("#/games"), "back returns to the tab");
  await page.goto(BASE + "#/app/" + encodeURIComponent(await keyOf(page, gauthUrl))); await page.waitForSelector(".hero");
  await page.click("#back"); await page.waitForTimeout(200); ok(page.url().startsWith(BASE), "back on a page opened directly stays in Resole");
  await page.click("#settings-btn"); await page.click("a[href='#/backup']"); await page.waitForSelector("#out");
  await page.goBack(); await page.waitForSelector("a[href='#/backup']"); ok(true, "device back goes one page back");
  // iOS navigation: pages slide the right way, a page returned to keeps its place, the compact title appears on scroll.
  const short = await newPage(ctx, 360); await short.setViewportSize({ width: 360, height: 400 });
  await short.goto(BASE + "#/apps"); await short.waitForSelector(".app-row");
  await short.evaluate(() => window.scrollTo(0, 200)); await short.waitForTimeout(100);
  ok(await short.evaluate(() => document.body.className === "scrolled"), "compact title bar appears once the large title scrolls away");
  await short.click(".group.list .app-row:nth-child(3) a.meta"); await short.waitForSelector("#back");
  ok(await short.evaluate(() => document.getElementById("view").className.indexOf("go-forward") > 0), "an opened page slides in from the right");
  await short.click("#back"); await short.waitForSelector(".app-row"); await short.waitForTimeout(100);
  ok(await short.evaluate(() => document.getElementById("view").className.indexOf("go-back") > 0), "going back slides the other way");
  ok(Math.abs(await short.evaluate(() => window.pageYOffset) - 200) < 2, "going back returns to the same place on the page");
  await ctx.close();
}

// ---------- 9. Icons: one licensed set, every name used exists, no hand-drawn icons left ----------
{
  const icons = await readFile(path.join(ROOT, "ui/icons.js"), "utf8"), names = new Set(Object.keys(JSON.parse(icons.match(/RESOLE_ICONS = (\{[\s\S]*?\});/)[1])));
  for (const [label, file] of [["store", "index.html"], ["Vault", "apps-src/vault/index.html"]]) {
    const src = await readFile(path.join(ROOT, file), "utf8"), used = [...src.matchAll(/resoleIcon\("([a-z0-9_]+)"/g), ...src.matchAll(/"([a-z0-9_]+)", \d\)/g), ...[...src.matchAll(/_ICONS = \{([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(/: "([a-z0-9_]+)"/g)])].map((m) => m[1]);
    const missing = used.filter((n) => !names.has(n));
    ok(used.length > 5 && !missing.length, `${label}: every icon it names exists (${missing.join(", ")})`);
    ok(!/<svg viewBox="0 0 2[46]/.test(src) && !/&#8249;|&#8250;|&#8635;/.test(src), `${label}: no hand-drawn icons or text arrows left`);
  }
  ok(/Kharlampidi/.test(await readFile(path.join(ROOT, "vendor/framework7-icons/LICENSE"), "utf8")) && /MIT/.test(await readFile(path.join(ROOT, "apps/vault/LICENCES/Framework7-Icons-MIT.txt"), "utf8")), "Framework7 Icons licence is kept in the repository and shipped with Vault");
  ok((await readFile(path.join(ROOT, "apps/vault/icons.js"), "utf8")) === icons && JSON.parse(await readFile(path.join(ROOT, "precache.json"), "utf8")).indexOf("ui/icons.js") >= 0, "icons ship with Vault and are cached for offline use");
  // 1.7.0 on a phone: a new page met an old stylesheet from the web cache, and icons drew at full width.
  const page = await readFile(path.join(ROOT, "index.html"), "utf8"), sw = await readFile(path.join(ROOT, "sw.js"), "utf8");
  for (const f of ["ui/resole.css", "ui/icons.js"]) {
    const v = createHash("sha256").update(await readFile(path.join(ROOT, f))).digest("hex").slice(0, 10);
    ok(page.includes('"' + f + "?v=" + v + '"'), `store links ${f} with the hash of its current contents`);
  }
  ok(/cache: "no-store"/.test(sw) && !/addAll/.test(sw), "service worker stores fresh copies, never the web cache's");
  {
    const ctx = await browser.newContext(); const p = await ctx.newPage();
    await p.setContent("<p>text</p><script>" + icons + "</script>"); await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", resoleIcon("search") + resoleIcon("gear_alt")); });
    const sizes = await p.evaluate(() => [...document.querySelectorAll("svg")].map((s) => s.getBoundingClientRect().width));
    ok(sizes.length === 2 && sizes.every((w) => w > 0 && w < 30), "icons stay text-sized even without the stylesheet (" + sizes.join(", ") + ")");
    await ctx.close();
  }
  ok(/Framework7 Icons/.test(await readFile(path.join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8")) && /Framework7 Icons/.test(await readFile(path.join(ROOT, "apps/vault/THIRD-PARTY-NOTICES.txt"), "utf8")), "Framework7 Icons are credited");
}


// ---------- 10. Downloaded apps: Delete beside Open, the Downloaded Apps list, home-screen names and icons ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx, 360);
  await page.goto(BASE); await page.waitForSelector(".card");
  const k = await getApp(page, "2048", gauthUrl);
  await page.reload(); await page.waitForSelector(".hero");
  ok(await page.evaluate(() => [...document.querySelectorAll("#tabbar .tab-i")].every((s) => s.querySelector("svg"))), "tab bar icons are drawn when a page is opened directly");
  ok(await page.isVisible("#hero-del"), "Delete sits beside Open once an app is downloaded");
  const pillAt = async () => { await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running")); return page.evaluate(() => { const r = document.querySelector(".hero .pill").getBoundingClientRect(), c = document.querySelector(".hero-caption").getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(c.top)].join(","); }); };
  const openAt = await pillAt();
  ok(await page.evaluate(() => { const p = document.querySelector(".hero .pill"), r = document.createRange(); r.selectNodeContents(p); const t = r.getBoundingClientRect(), b = p.getBoundingClientRect(); return Math.abs((t.left + t.right) / 2 - (b.left + b.right) / 2) < 1.5; }), "the button's label is centred in its pill");
  await page.click("#hero-del"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForFunction(() => document.querySelector(".hero .pill").textContent === "GET");
  const getAt = await pillAt(); ok(getAt === openAt, "GET and OPEN sit in exactly the same place, with the same line under them (" + openAt + " / " + getAt + ")");
  await page.click(".hero .pill-btn"); await page.waitForFunction(() => document.querySelector(".hero .pill") && document.querySelector(".hero .pill").textContent === "OPEN", null, { timeout: 30000 });
  ok(await page.evaluate(() => !!document.querySelector("#run-done svg") && !!document.querySelector("#run-home svg") && !document.querySelector("#run-done").textContent.trim()), "the open app's bar uses a back chevron and a house, not words");
  await page.click("#hero-del"); ok((await page.textContent("#sheet")).includes("Delete 2048?"), "Delete asks first");
  await page.click("#sheet .sheet-btn.cancel");
  await go(page, "#/settings"); await page.click("a[href='#/downloads']"); await page.waitForSelector("[data-open='2048']");
  ok((await page.textContent("#view")).includes("2048") && await page.isVisible("[data-del='2048']"), "Settings lists downloaded apps with Open and Delete");
  await page.click("[data-open='2048']"); await page.waitForSelector("#runner:not(.hidden)");
  await page.frameLocator("#run-frame").locator(".game-container").waitFor({ timeout: 8000 });
  ok(true, "Open in the Downloaded Apps list runs the app"); await page.click("#run-done");
  // Home-screen name and icon
  await go(page, "#/customize/2048"); await page.waitForSelector("#c-name");
  await page.fill("#c-name", "Numbers"); await page.check("#st-sym"); await page.click("label.swatch:nth-child(3)"); await page.click("label.symbol:nth-child(4)");
  ok((await page.textContent("#pv")).includes("Numbers") && await page.isVisible("#pv .icon.glyph"), "preview shows the chosen name and icon");
  await page.click("#c-save"); await page.waitForSelector("#c-reset");
  const custom = await page.evaluate(async () => {
    const c = await caches.open("appshelf-custom"), base = new URL("apps/2048/", location.href).href;
    const html = await (await c.match(base + "index.html")).text(), man = JSON.parse(await (await c.match(base + "__resole-manifest.webmanifest")).text());
    const icon = await c.match(base + "__resole-icon-180.png"), d = JSON.parse(localStorage.getItem("appshelf.data.v1"));
    return { title: /apple-mobile-web-app-title" content="Numbers"/.test(html), touch: (html.match(/apple-touch-icon/g) || []).length, man: man.name, icons: man.icons.length, png: icon && icon.headers.get("content-type"), rec: d.custom["2048"], log: d.log.some((l) => l.action === "customize") };
  });
  ok(custom.title && custom.touch === 1 && custom.man === "Numbers" && custom.icons === 2 && custom.png === "image/png", "the new name and icon are written over the app's start page and manifest");
  ok(custom.rec.name === "Numbers" && custom.rec.style === "symbol" && custom.rec.colour === "teal" && custom.log, "the choice is saved and logged");
  const files = await page.evaluate(async (v) => (await (await caches.open("appshelf-app-2048@" + v)).match(new URL("apps/2048/index.html", location.href).href)).text(), cat.apps.find((a) => a.id === "2048").bundle.version);
  ok(!/Numbers/.test(files), "the downloaded files themselves are not changed");
  await go(page, "#/downloads"); await page.waitForSelector("[data-open='2048']");
  ok((await page.textContent("#view")).includes("Numbers"), "the list shows the chosen name");
  await go(page, "#/customize/2048"); await page.click("#c-reset"); await page.waitForFunction(() => !document.getElementById("c-reset"));
  ok(await page.evaluate(async () => !(await (await caches.open("appshelf-custom")).match(new URL("apps/2048/index.html", location.href).href))), "Restore the Original removes the changes");
  // An app no longer in any list stays usable: it can be opened and deleted.
  await page.evaluate(async () => {
    const c = await caches.open("appshelf-app-gauth@old1"); await c.put(new URL("apps/gauth/index.html", location.href).href, new Response("<h1>Old app</h1>", { headers: { "content-type": "text/html" } }));
    await c.put(new URL("apps/gauth/", location.href).href, new Response("<h1>Old app</h1>", { headers: { "content-type": "text/html" } }));
    const d = JSON.parse(localStorage.getItem("appshelf.data.v1")); d.installed.gauth = { version: "old1", size: 1000, files: 2, at: "2026-01-01T00:00:00Z", verified: "SHA-256" };
    localStorage.setItem("appshelf.data.v1", JSON.stringify(d));
  });
  await page.reload(); await go(page, "#/downloads"); await page.waitForSelector("[data-open='gauth']");
  ok((await page.textContent("#view")).includes("no longer listed"), "a download no longer listed is still shown");
  await page.click("[data-open='gauth']"); await page.waitForSelector("#runner:not(.hidden)");
  ok(/apps\/gauth\/$/.test(await page.getAttribute("#run-frame", "src")), "a download no longer listed still opens from its own folder (served offline by the service worker)");
  await page.click("#run-done"); await go(page, "#/downloads"); await page.waitForSelector("[data-del='gauth']");
  await page.click("[data-del='gauth']"); await page.click("#sheet .sheet-btn.destructive");
  await page.waitForFunction(() => !JSON.parse(localStorage.getItem("appshelf.data.v1")).installed.gauth);
  await page.waitForFunction(() => caches.keys().then((k) => !k.includes("appshelf-app-gauth@old1")), null, { timeout: 5000 }).catch(() => {});
  ok(!(await page.evaluate(() => caches.keys())).includes("appshelf-app-gauth@old1"), "a download no longer listed can be deleted");
  ok(page.errors.length === 0, "no script errors in downloads and icons: " + page.errors.join("; "));
  await ctx.close();
}

// ---------- 11. Website shortcuts ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx, 360);
  await page.goto(BASE + "#/links"); await page.waitForSelector(".empty");
  await page.click("a[href='#/link/new']"); await page.waitForSelector("#l-url");
  await page.fill("#l-url", "javascript:alert(1)"); await page.click("#l-save");
  ok(await page.isVisible(".msg-bad"), "only website addresses are accepted");
  await page.fill("#l-url", "example.org/news"); await page.fill("#l-name", "News"); await page.click("label.swatch:nth-child(2)"); await page.click("label.symbol:nth-child(4)"); await page.click("#l-save");
  await page.waitForSelector("[data-unlink]");
  const d = await stored(page), l = d.links[0];
  ok(l.url === "https://example.org/news" && l.name === "News" && l.colour === "blue" && l.symbol === "star_fill" && d.log.some((x) => x.action === "link-add"), "a shortcut is saved with its address, name, colour and symbol, and logged");
  const files = await page.evaluate(async (id) => { const c = await caches.open("appshelf-custom"), dir = new URL("links/" + id + "/", location.href).href; const m = await c.match(dir + "manifest.webmanifest"); return { man: m && JSON.parse(await m.text()), icon: !!(await c.match(dir + "icon-192.png")) }; }, l.id);
  ok(files.man && files.man.name === "News" && files.man.start_url.indexOf("links/?id=" + l.id) > 0 && files.man.display === "standalone" && files.icon, "the shortcut's manifest and icons are written for the home screen");
  const href = await page.getAttribute(".app-row .pill-btn", "href");
  const launch = await newPage(ctx, 360); await launch.goto(BASE + href);
  ok((await launch.textContent("h1")) === "News" && (await launch.getAttribute("#apple-title", "content")) === "News" && /^data:image\/png/.test(await launch.getAttribute("link[rel=apple-touch-icon]", "href")), "the shortcut page carries its name and icon for Add to Home Screen");
  ok((await launch.getAttribute("a.btn", "href")) === "https://example.org/news", "the shortcut page opens the website");
  // Opened from the home screen, the shortcut goes straight to the website.
  const home = await ctx.newPage(); await home.addInitScript(() => { Object.defineProperty(navigator, "standalone", { get: () => true }); });
  await home.route("https://example.org/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<title>Example news</title>" }));
  await home.goto(BASE + href); await home.waitForURL("https://example.org/news");
  ok(true, "opened from the home screen, a shortcut goes straight to its website");
  await page.click("[data-unlink]"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForSelector(".empty");
  ok((await stored(page)).links[0].deleted === true, "deleting a shortcut keeps a record of it");
  ok((await page.textContent("#view")).includes("only a browser can"), "the page says plainly that Resole cannot block advertising on other sites");
  ok(page.errors.length === 0 && launch.errors.length === 0, "no script errors in shortcuts: " + page.errors.concat(launch.errors).join("; "));
  await ctx.close();
}

// ---------- 12. Vault keeps accounts when the browser refuses or clears one kind of storage ----------
{
  const add = async (page, issuer) => {
    await page.waitForSelector(".title-row"); await page.click("[data-act=add]"); await page.click("#sheet .sheet-btn:has-text('Enter Setup Key')");
    await page.waitForSelector("#m-key"); await page.fill("#m-iss", issuer); await page.fill("#m-acc", "sam@example.com"); await page.fill("#m-key", "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP"); await page.click("#m-save");
    await page.waitForSelector(".acct");
  };
  // localStorage refused (as when a browser blocks site data for one kind of storage): IndexedDB holds the accounts.
  let ctx = await browser.newContext({ serviceWorkers: "block" });
  await ctx.addInitScript(() => { const no = () => { throw new DOMException("refused", "SecurityError"); }; Storage.prototype.setItem = no; Storage.prototype.getItem = no; Storage.prototype.removeItem = no; });
  let page = await newPage(ctx, 360);
  await page.goto(BASE + "apps/vault/"); await add(page, "Refused Storage Bank");
  await page.reload(); await page.waitForSelector(".acct");
  ok((await page.textContent("#app")).includes("Refused Storage Bank"), "Vault keeps accounts in its second store when localStorage is refused");
  ok(page.errors.length === 0, "no script errors with localStorage refused: " + page.errors.join("; "));
  await ctx.close();
  // Both refused: Vault says so plainly, with what to do.
  ctx = await browser.newContext({ serviceWorkers: "block" });
  await ctx.addInitScript(() => { const no = () => { throw new DOMException("refused", "SecurityError"); }; Storage.prototype.setItem = no; Storage.prototype.getItem = no; Storage.prototype.removeItem = no; Object.defineProperty(window, "indexedDB", { get: () => undefined }); });
  page = await newPage(ctx, 360);
  await page.goto(BASE + "apps/vault/"); await page.waitForSelector(".msg-warn");
  ok((await page.textContent(".msg-warn")).includes("not letting Vault save anything") && (await page.textContent(".msg-warn")).includes("To fix this"), "when nothing can be stored, Vault says so and says how to fix it");
  await ctx.close();
  // localStorage cleared by the browser while the second copy survived: the accounts come back.
  ctx = await browser.newContext({ serviceWorkers: "block" });
  page = await newPage(ctx, 360);
  await page.goto(BASE + "apps/vault/"); await add(page, "Cleared Storage Bank");
  await page.waitForTimeout(300); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector(".acct");
  ok((await page.textContent("#app")).includes("Cleared Storage Bank") && (await page.textContent("#app")).includes("restored from Vault’s second copy"), "accounts cleared from localStorage are restored from the second copy");
  ok(await page.evaluate(() => localStorage.getItem("vault.data.v1") !== null), "the restored accounts are written back to the main store");
  await ctx.close();
}

// ---------- 12a. Notes: writing, saving as you type, pinning, deleting and restoring, backup, both stores ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx, 360);
  await page.goto(BASE + "apps/notes/"); await page.waitForSelector(".empty");
  await page.click("[data-act=new]"); await page.waitForSelector("#txt");
  await page.fill("#txt", "Shopping list\nRice and lentils"); await page.waitForTimeout(800);
  let d = await page.evaluate(() => JSON.parse(localStorage.getItem("notes.data.v1")));
  ok(d.notes.length === 1 && d.notes[0].text === "Shopping list\nRice and lentils" && d.log[0].action === "create", "a new note is saved as it is typed, and its creation logged");
  await page.click("[data-act=back]"); await page.waitForSelector(".note-row");
  ok((await page.textContent(".note-title")) === "Shopping list" && (await page.textContent(".note-sub")).includes("Rice and lentils"), "the list shows the first line as the title and the next as a preview");
  await page.click("[data-act=new]"); await page.waitForSelector("#txt"); await page.click("[data-act=back]"); await page.waitForSelector(".note-row");
  ok((await page.locator(".note-row").count()) === 1, "an empty new note is not kept");
  await page.click(".note-row"); await page.waitForSelector("#txt"); await page.fill("#txt", "Shopping list\nRice, lentils and milk"); await page.click("[data-act=back]"); await page.waitForTimeout(400);
  d = await page.evaluate(() => JSON.parse(localStorage.getItem("notes.data.v1")));
  ok(d.notes[0].text.includes("milk") && d.log.some((l) => l.action === "edit"), "an edit is saved and recorded once in the change log");
  await page.click(".note-row"); await page.click("[data-act=more]"); await page.click("#sheet .sheet-btn:has-text('Pin Note')"); await page.waitForTimeout(300);
  await page.click("[data-act=back]"); await page.waitForSelector(".section-label");
  ok((await page.textContent(".section-label")) === "Pinned", "a pinned note is listed under Pinned");
  await page.fill("#q", "milk"); await page.waitForTimeout(200); ok((await page.locator(".note-row").count()) === 1, "search finds a note by its text");
  await page.fill("#q", "zzz"); await page.waitForTimeout(200); ok((await page.textContent("#app")).includes("No notes contain"), "search says when nothing matches");
  await page.fill("#q", "");
  await page.click(".note-row"); await page.click("[data-act=more]"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForSelector(".empty");
  d = await page.evaluate(() => JSON.parse(localStorage.getItem("notes.data.v1")));
  ok(d.notes.length === 1 && d.notes[0].deleted === true, "deleting keeps the note, marked deleted");
  await page.click("[data-act=settings]"); await page.click("[data-act=deleted]"); await page.click("[data-restore]"); await page.waitForTimeout(300);
  d = await page.evaluate(() => JSON.parse(localStorage.getItem("notes.data.v1")));
  ok(!d.notes[0].deleted && d.log.some((l) => l.action === "restore"), "a deleted note can be restored, and the restoration is logged");
  // Backup round trip: export, then import into an empty Notes adds the same note.
  await page.click("[data-act=back]"); await page.click("[data-act=export]"); const backup = await page.inputValue("#x-json");
  const p2 = await newPage(await browser.newContext({ serviceWorkers: "block" }), 360);
  await p2.goto(BASE + "apps/notes/"); await p2.waitForSelector(".empty"); await p2.click("[data-act=settings]"); await p2.click("[data-act=import]");
  await p2.fill("#i-txt", backup); await p2.click("#i-go"); await p2.click("#i-apply"); await p2.waitForSelector(".note-row");
  ok((await p2.textContent(".note-title")) === "Shopping list", "a backup imports into another copy of Notes");
  // The second store: clearing localStorage does not lose the notes.
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector(".note-row");
  ok((await page.textContent("#app")).includes("restored from the second copy"), "notes cleared from localStorage come back from the second store");
  for (const w of [320, 390]) { await page.setViewportSize({ width: w, height: 640 }); for (const sel of [null, ".note-row"]) { if (sel) await page.click(sel); await page.waitForTimeout(300); const bad = await overflow(page); ok(bad.length === 0, `Notes layout at ${w}px ${sel ? "editor" : "list"}: ${bad.slice(0, 3).join("; ")}`); if (sel) await page.click("[data-act=back]"); } }
  ok(page.errors.length === 0 && p2.errors.length === 0, "no script errors in Notes: " + page.errors.concat(p2.errors).join("; "));
  await ctx.close();
}

// ---------- 12c. Passwords: KeePass files created, opened, edited, locked and kept safe ----------
{
  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await newPage(ctx, 360);
  await page.goto(BASE + "apps/passwords/"); await page.waitForSelector("[data-act=create]");
  await page.click("[data-act=create]"); await page.fill("#c-pw", "short"); await page.fill("#c-pw2", "short"); await page.click("#c-go");
  ok(await page.isVisible(".msg-bad"), "a main password shorter than 8 characters is refused");
  await page.fill("#c-pw", "correct horse battery"); await page.fill("#c-pw2", "correct horse battery"); await page.click("#c-go");
  await page.waitForSelector(".title-row", { timeout: 30000 });
  const raw = await page.evaluate(() => localStorage.getItem("passwords.file.v1"));
  ok(raw && atob(raw.slice(0, 12)).charCodeAt(0) === 0x03 && atob(raw.slice(0, 12)).charCodeAt(1) === 0xd9, "a new file is a KeePass file (its signature), stored encrypted");
  ok(!/correct horse/.test(raw) && !/correct horse/.test(await page.evaluate(() => localStorage.getItem("passwords.meta.v1"))), "the main password is never stored");
  await page.click("[data-act=new]"); await page.waitForSelector("#e-title");
  ok((await page.inputValue("#e-pw")).length === 20, "a new entry starts with a generated 20-character password");
  await page.fill("#e-title", "Example Mail"); await page.fill("#e-user", "sam@example.com"); await page.fill("#e-pw", "Mail-Pass-123"); await page.click("[data-act=save]");
  await page.waitForSelector(".pw-head", { timeout: 30000 });
  ok((await page.textContent(".pw-name")) === "Example Mail", "the entry is saved and shown");
  const meta = await page.evaluate(() => localStorage.getItem("passwords.meta.v1"));
  ok(/"add"/.test(meta) && !/Example Mail/.test(meta), "the change is logged without naming the entry");
  await page.click("[data-act=edit]"); await page.fill("#e-pw", "Mail-Pass-456"); await page.click("[data-act=save]"); await page.waitForSelector(".pw-head", { timeout: 30000 });
  ok((await page.textContent("#app")).includes("1 earlier version is kept"), "an edit keeps the earlier version in the file's history");
  await page.click("[data-act=back]"); await page.click("[data-act=lock]"); await page.waitForSelector("#u-pw");
  await page.fill("#u-pw", "wrong password"); await page.click("#u-go"); await page.waitForSelector(".msg-bad", { timeout: 30000 });
  ok((await page.textContent(".msg-bad")).includes("not right"), "a wrong main password is refused");
  await page.reload(); await page.waitForSelector("#u-pw"); await page.fill("#u-pw", "correct horse battery"); await page.click("#u-go"); await page.waitForSelector(".pw-row", { timeout: 30000 });
  ok((await page.textContent(".pw-row")).includes("Example Mail"), "after a reload the file unlocks with the main password and keeps the entry");
  await page.click(".pw-row"); await page.click("[data-act=edit]"); await page.click("[data-act=delete]"); await page.click("#sheet .sheet-btn.destructive"); await page.waitForSelector(".empty", { timeout: 30000 });
  await page.click("[data-act=settings]"); await page.click("[data-act=bin]"); await page.click(".pw-row"); await page.click("[data-act=restore]"); await page.waitForTimeout(1500);
  await page.click("[data-act=back]"); await page.click("[data-act=back]"); await page.click("[data-act=back]"); await page.waitForSelector(".pw-row", { timeout: 10000 });
  ok(true, "an entry moved to the Recycle Bin can be restored");
  // A file made by another KeePass program opens, and the file already here is set aside, not lost.
  const before = await page.evaluate(() => localStorage.getItem("passwords.file.v1"));
  await page.click("[data-act=settings]"); await page.click("[data-act=open]"); await page.waitForSelector("#o-file");
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.click("#o-file")]);
  await chooser.setFiles(path.join(ROOT, "tests/fixtures/other-program.kdbx"));
  await page.fill("#o-pw", "correct horse battery"); await page.click("#o-go"); await page.waitForSelector(".pw-row", { timeout: 30000 });
  ok((await page.textContent(".pw-row")).includes("Example Bank"), "a KeePass file made by another program opens");
  ok(await page.evaluate((b) => Object.keys(localStorage).some((k) => k.indexOf("passwords.replaced.") === 0 && localStorage.getItem(k) === b), before), "the file that was here before is kept, not deleted");
  await page.click(".pw-row"); await page.click("[data-copy=Password]"); await page.waitForTimeout(300);
  ok((await page.textContent("#toast")).includes("copied"), "tapping the password copies it");
  // Clearing localStorage does not lose the file: it comes back from the second store.
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.indexOf("passwords.file") === 0 || k.indexOf("passwords.replaced.") === 0) localStorage.removeItem(k); }); await page.reload(); await page.waitForSelector("#u-pw");
  ok((await page.textContent("#app")).includes("restored from the second copy"), "the encrypted file comes back from the second store");
  // A file saved by Passwords opens in another KeePass program (pykeepass, if installed) with the edit intact.
  {
    const { execFileSync } = await import("node:child_process");
    let have = true; try { execFileSync("python3", ["-c", "import pykeepass"], { stdio: "ignore" }); } catch (e) { have = false; }
    if (!have) console.log("  note: pykeepass is not installed, so the cross-program check was skipped");
    else {
      await page.fill("#u-pw", "correct horse battery"); await page.click("#u-go"); await page.waitForSelector(".pw-row", { timeout: 30000 });
      await page.click("[data-act=new]"); await page.waitForSelector("#e-title");
      await page.fill("#e-title", "Cross Check"); await page.fill("#e-user", "sam.carter"); await page.fill("#e-pw", "Cross-Pass-789"); await page.click("[data-act=save]"); await page.waitForSelector(".pw-head", { timeout: 30000 });
      const tmp = path.join(os.tmpdir(), "resole-passwords-check.kdbx");
      writeFileSync(tmp, Buffer.from(await page.evaluate(() => localStorage.getItem("passwords.file.v1")), "base64"));
      const out = execFileSync("python3", ["-I", "-c", "import sys\nfrom pykeepass import PyKeePass\nk=PyKeePass(sys.argv[1], password='correct horse battery')\ne=k.find_entries(title='Cross Check', first=True)\nb=k.find_entries(title='Example Bank', first=True)\nprint(e.password, b.password, k.kdbx.header.value.major_version)", tmp]).toString().trim();
      ok(out === "Cross-Pass-789 S3cret-Pass! 4", "a file saved by Passwords opens in another KeePass program with every entry: " + out);
      writeFileSync(tmp, Buffer.from(raw, "base64"));
      const made = execFileSync("python3", ["-I", "-c", "import sys\nfrom pykeepass import PyKeePass\nk=PyKeePass(sys.argv[1], password='correct horse battery')\np=k.kdbx.header.value.dynamic_header.kdf_parameters.data.dict\nprint(k.kdbx.header.value.major_version, k.encryption_algorithm, k.kdf_algorithm, p['M'].value, p['I'].value)", tmp]).toString().trim();
      ok(made === "4 aes256 argon2id 16777216 4", "a new file is KDBX 4 with AES-256 and Argon2id at 16 MiB and 4 passes: " + made);
      unlinkSync(tmp); await page.click("[data-act=back]");
    }
  }
  if (await page.isVisible("#u-pw")) { await page.fill("#u-pw", "correct horse battery"); await page.click("#u-go"); await page.waitForSelector(".pw-row", { timeout: 30000 }); }
  await page.click("[data-act=settings]"); await page.click("[data-act=export]"); await page.waitForSelector("#x-copy");
  ok((await page.textContent("#app")).includes("File Set Aside"), "the file set aside is still offered for export after localStorage was cleared");
  await page.click("[data-act=back]"); await page.click("[data-act=back]"); await page.waitForSelector(".pw-row");
  for (const w of [320, 390]) { await page.setViewportSize({ width: w, height: 640 });
    ok(await page.evaluate(() => { const h = document.querySelector(".title-large"); return !h || h.getBoundingClientRect().height < parseFloat(getComputedStyle(h).lineHeight) * 1.5; }), `the large title stays on one line at ${w}px`);
    const bad = await overflow(page); ok(bad.length === 0, `Passwords layout at ${w}px: ${bad.slice(0, 3).join("; ")}`); }
  ok(page.errors.length === 0, "no script errors in Passwords: " + page.errors.join("; "));
  await ctx.close();
}

// ---------- 12b. Redesigned apps link their Resole style sheet and icon; games keep their own ----------
{
  const bundles = JSON.parse(await readFile(path.join(ROOT, "tools/bundles.json"), "utf8"));
  for (const b of bundles.filter((x) => x.makeover)) {
    const start = await readFile(path.join(ROOT, "apps", b.id, b.entry), "utf8"), dir = path.dirname(path.join(ROOT, "apps", b.id, b.entry));
    const href = (start.match(/<link rel="stylesheet" href="([^"]*resole-skin\.css)">/) || [])[1];
    let exists = false; try { await readFile(path.join(dir, href)); exists = true; } catch {}
    ok(!!href && exists, `${b.id}: its start page links the Resole style sheet at a path that exists`);
    if (b.makeover.icon !== false) { const icon = (start.match(/<link rel="apple-touch-icon" href="([^"]+)">/) || [])[1]; let ie = false; try { await readFile(path.join(dir, icon)); ie = true; } catch {} ok(ie, `${b.id}: its home-screen icon is the Resole icon, at a path that exists`); }
  }
  const games = cat.apps.filter((a) => a.kind === "game" && a.bundle);
  ok(games.length > 0 && games.every((g) => !bundles.find((b) => b.id === g.id).makeover || bundles.find((b) => b.id === g.id).makeover.icon === false), "games keep their authors' design and icons");
  ok(cat.apps.filter((a) => /^not /i.test(a.licence || "")).every((a) => !a.bundle && /not known to be free and open source/.test(a.notes)), "an entry without a published licence is online only and says it is not known to be open source");
}

// ---------- 13. Wording adapts to the device; no fixed references to one system ----------
{
  const listText = JSON.stringify([cat.about, cat.today, cat.apps.map((a) => [a.subtitle, a.summary, a.notes])]);
  ok(!/iOS 12|iPhone 5s|older phones|GAuth/.test(listText), "the store's list carries no text tied to one old system");
  const store = await readFile(path.join(ROOT, "index.html"), "utf8"), vault = await readFile(path.join(ROOT, "apps-src/vault/index.html"), "utf8");
  for (const [name, src] of [["store", store], ["Vault", vault]]) {
    ok(!/iOS 12|iPhone 5s|Older iPhone|Older Android|Safari 12 cannot|GAuth/.test(src.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "")), `${name}: no on-screen text tied to one old system or to a removed app`);
    ok(!/Chattogram/.test(src) && !/\b(color|colors|favorite|center)\b/.test(src.replace(/<[^>]+>|[a-z-]+-color|color:|backgroundColor|theme_color|background_color|text-align: center|justify-content: center|align-items: center/g, "")), `${name}: Canadian spelling in on-screen text`);
  }
}

await browser.close(); s1.close();
console.log(`\n${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
