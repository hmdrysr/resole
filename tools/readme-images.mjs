// Takes the pictures in docs/images used by the README, from the built store. Run: node tools/readme-images.mjs
// The store's own screens come first; Resole's own apps follow, each shown with neutral sample data.
import { chromium } from "playwright";
import http from "node:http"; import { readFile } from "node:fs/promises"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const srv = http.createServer(async (q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; try { const b = await readFile(path.join(ROOT, p)); r.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8799);
const BASE = "http://localhost:8799/", out = (n) => path.join(ROOT, "docs/images", n + ".png");
const bundles = JSON.parse(await readFile(path.join(ROOT, "tools/bundles.json"), "utf8"));
const sample = (id) => bundles.find((b) => b.id === id);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 375, height: 667 }, deviceScaleFactor: 2, serviceWorkers: "block" });
const p = await ctx.newPage();
const go = async (hash, sel) => { await p.evaluate((h) => { location.hash = h; }, hash); if (sel) await p.waitForSelector(sel); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600); };

// The store: Today, Apps, an app's page, Downloaded Apps, a home-screen icon, a website shortcut, Updates, Settings.
await p.goto(BASE); await p.waitForSelector(".card"); await p.evaluate(() => localStorage.setItem("appshelf.ui.hideInstall", "1")); await p.reload(); await p.waitForSelector(".card"); await p.waitForTimeout(800);
await p.screenshot({ path: out("today") });
const key = await p.evaluate(() => document.querySelector(".card > a").getAttribute("href").replace("#/app/", ""));
await go("#/apps", ".app-row"); await p.screenshot({ path: out("apps") });
await go("#/app/" + key, ".hero .pill-btn"); await p.click(".hero .pill-btn");
await p.waitForFunction(() => { const x = document.querySelector(".hero .pill-btn .pill"); return x && x.textContent === "OPEN"; }, null, { timeout: 60000 });
await p.waitForTimeout(3500); // let the "ready to use offline" notice close
await go("#/app/" + key, ".hero"); await p.screenshot({ path: out("app") });
await go("#/downloads", ".app-row"); await p.screenshot({ path: out("downloads") });
await go("#/customize/passwords"); await p.screenshot({ path: out("customize") });
await go("#/link/new", "#l-url"); await p.fill("#l-url", "https://example.org/"); await p.fill("#l-name", "News"); await p.click("label.swatch:nth-child(2)"); await p.click("label.symbol:nth-child(22)"); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500); await p.screenshot({ path: out("shortcut") });
await go("#/updates"); await p.screenshot({ path: out("updates") });
await go("#/settings"); await p.screenshot({ path: out("settings") });

// Resole's own apps, with the sample data the build uses for their screenshots.
const pw = sample("passwords");
await p.goto(BASE + "apps/passwords/"); await p.evaluate((s) => { for (const k in s) localStorage.setItem(k, s[k]); }, pw.shotStorage); await p.reload();
for (const s of pw.shotSteps) { if (s.fill) await p.fill(s.fill, s.value); if (s.click) await p.click(s.click); if (s.wait) await p.waitForSelector(s.wait, { timeout: 60000 }); }
await p.waitForTimeout(600); await p.screenshot({ path: out("passwords") });
await p.click(".pw-row"); await p.waitForSelector(".pw-head"); await p.waitForTimeout(400); await p.screenshot({ path: out("passwords-entry") });
await p.goto(BASE + "apps/notes/"); await p.evaluate((s) => { for (const k in s) localStorage.setItem(k, s[k]); }, sample("notes").shotStorage); await p.reload(); await p.waitForTimeout(800); await p.screenshot({ path: out("notes") });
await p.goto(BASE + "apps/vault/"); await p.evaluate((s) => { for (const k in s) localStorage.setItem(k, s[k]); }, sample("vault").shotStorage); await p.reload(); await p.waitForSelector(".acct"); await p.waitForTimeout(600); await p.screenshot({ path: out("vault") });

// A computer: the tabs move to a sidebar.
const wide = await (await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" })).newPage();
await wide.goto(BASE); await wide.waitForSelector(".card"); await wide.evaluate(() => localStorage.setItem("appshelf.ui.hideInstall", "1")); await wide.reload(); await wide.waitForSelector(".card"); await wide.waitForTimeout(800); await wide.screenshot({ path: out("desktop") });
await b.close(); srv.close(); console.log("docs/images written");
