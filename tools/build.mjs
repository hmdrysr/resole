#!/usr/bin/env node
// Builds the downloadable app bundles, screenshots and offline file list.
//
//   node tools/build.mjs                       clone each app at its pinned commit
//   node tools/build.mjs --src pdfjs=../pdfjs    use a local checkout (must be at the pinned commit)
//   node tools/build.mjs --no-shots            skip screenshots (keeps existing ones)
//
// Steps, per app in tools/bundles.json:
//   1. copy the app's files at the pinned commit into apps/<id>/
//   2. apply the listed patches; each must match exactly once or the build stops
//   3. write RESOLE-NOTICE.txt (source, commit, licence, every modification)
//   4. write apps/<id>/bundle.json: every file with its size and SHA-256, which the
//      store uses to download and verify the app
//   5. run tools/check.mjs on the bundled files and record the result in catalogue.json
// Then: screenshots into media/<id>/, precache.json, and a new version stamp in sw.js.
// Everything is built in a temporary folder and swapped in only when every step passed.

import { readFile, writeFile, mkdir, readdir, stat, copyFile, rm, rename, cp } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { checkApp } from "./check.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const srcOverride = {};
for (let i = 0; i < args.length; i++) if (args[i] === "--src") { const [id, dir] = args[++i].split("="); srcOverride[id] = path.resolve(dir); }
const noShots = args.includes("--no-shots");

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
async function walk(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue; // repository housekeeping (.git, .github, .gitignore) is not part of the app
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base))); else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out.sort();
}
function checkout(b) {
  if (b.local) return path.join(ROOT, b.local); // Resole's own apps live in this repository
  // Apps published as a release archive (such as PDF.js) are pinned by the archive's SHA-256, not a commit.
  if (b.archive) {
    const dir = srcOverride[b.id] || path.join(os.tmpdir(), "appshelf-src-" + b.id + "-" + b.sha256.slice(0, 7));
    if (!srcOverride[b.id]) {
      const zip = dir + ".zip";
      execFileSync("rm", ["-rf", dir, zip]); execFileSync("curl", ["-sSfL", "-o", zip, b.archive]);
      const got = createHash("sha256").update(readFileSync(zip)).digest("hex");
      if (got !== b.sha256) throw new Error(`${b.id}: archive checksum ${got} does not match the pinned ${b.sha256}`);
      execFileSync("unzip", ["-q", zip, "-d", dir]);
    }
    return dir;
  }
  if (srcOverride[b.id]) {
    const head = execFileSync("git", ["-C", srcOverride[b.id], "rev-parse", "HEAD"]).toString().trim();
    if (head !== b.ref) throw new Error(`${b.id}: local checkout is at ${head}, expected pinned commit ${b.ref}`);
    return srcOverride[b.id];
  }
  const dir = path.join(os.tmpdir(), "appshelf-src-" + b.id + "-" + b.ref.slice(0, 7));
  execFileSync("rm", ["-rf", dir]);
  execFileSync("git", ["init", "-q", dir]);
  execFileSync("git", ["-C", dir, "fetch", "-q", "--depth", "1", b.repo + ".git", b.ref]);
  execFileSync("git", ["-C", dir, "checkout", "-q", "FETCH_HEAD"]);
  return dir;
}

const BUILD_DATE = new Date().toLocaleDateString("en-CA");
const MIT_BODY = await readFile(path.join(ROOT, "licences/MIT-body.txt"), "utf8");
const BSD_BODY = await readFile(path.join(ROOT, "licences/BSD-3-Clause-body.txt"), "utf8");
// Per-app notice: every component, its copyright line and licence. MIT and BSD texts are
// written out in full with the copyright line; longer licences are included as files.
async function componentNotices(name, b) {
  const parts = [`Third-party notices for ${name} as distributed by Resole`, b.local ? `Source: this repository, folder ${b.local}` : b.archive ? `Source: ${b.archive} (SHA-256 ${b.sha256})` : `Source: ${b.repo} at commit ${b.ref}`, ""];
  for (const c of b.components || []) {
    parts.push("=".repeat(70), `${c.name}`, `Files: ${c.files}`, `Licence: ${c.licence}`, `${c.copyright}`);
    if (c.note) parts.push(c.note);
    parts.push("");
    if (c.licence === "MIT") parts.push(c.copyright, "", MIT_BODY);
    else if (c.licence === "BSD-3-Clause") parts.push(c.copyright, "All rights reserved.", "", BSD_BODY);
    else parts.push("The full licence text is in the LICENCES folder.");
    parts.push("");
  }
  return parts.join("\n");
}
// The Resole makeover of an outside app: a white-on-black icon drawn from a Framework7 symbol (icons-src/, made by
// tools/app-icons.mjs), a manifest that uses it, and a skin (skins/base.css plus skins/<id>.css) linked from the start page.
// It only adds files and edits the start page's head; every change is listed in the app's RESOLE-NOTICE.txt.
async function applyMakeover(b, entry, out) {
  // Games keep their authors' design and icons (makeover.icon false, no skin); only privacy fixes are made.
  const m = b.makeover, done = [], withIcon = m.icon !== false;
  if (withIcon) for (const n of [180, 192, 512]) await copyFile(path.join(ROOT, "icons-src", b.id, `icon-${n}.png`), path.join(out, `resole-icon-${n}.png`));
  await writeFile(path.join(out, "resole-skin.css"), (await readFile(path.join(ROOT, "skins/base.css"), "utf8")) + "\n" + (await readFile(path.join(ROOT, "skins", (m.skin || b.id) + ".css"), "utf8")));
  const file = path.join(out, b.entry);
  let html = await readFile(file, "utf8");
  const at = html.lastIndexOf("</head>"); if (at < 0) throw new Error(`${b.id}: no </head> in ${b.entry}`);
  let head = html.slice(0, at); const rest = html.slice(at);
  const sAt = head.search(/<script/i); let pre = sAt < 0 ? head : head.slice(0, sAt); const post = sAt < 0 ? "" : head.slice(sAt);
  const manLink = /<link[^>]*rel=["']?manifest["']?[^>]*>/i.exec(pre), manHref = manLink && /href=["']?([^"' >]+)/i.exec(manLink[0]);
  if (withIcon) pre = pre.replace(/\s*<link[^>]*rel=["']?apple-touch-icon(-precomposed)?["']?[^>]*>/gi, "").replace(/\s*<link[^>]*rel=["']?manifest["']?[^>]*>/gi, "");
  pre = pre.replace(/\s*<meta[^>]*name=["']?apple-itunes-app["']?[^>]*>/gi, "");
  if (m.cspStyleSelf) {
    const n = (pre.match(/style-src /g) || []).length; if (n !== 1) throw new Error(`${b.id}: expected one style-src in the start page, found ${n}`);
    pre = pre.replace(/style-src ([^;]*);/, (x, list) => `style-src ${list} 'self';`);
    done.push(`${b.entry}: the content security policy now also allows style sheets from the app's own folder, so the Resole skin can load`);
  }
  // The added files sit at the top of the app's folder; a start page in a subfolder (PDF.js: web/viewer.html) links up to them.
  const up = "../".repeat(b.entry.split("/").length - 1);
  html = pre + post + (withIcon ? `<link rel="apple-touch-icon" href="${up}resole-icon-180.png"><link rel="manifest" href="${up}resole.webmanifest">` : "") + `<link rel="stylesheet" href="${up}resole-skin.css">` + rest;
  await writeFile(file, html);
  if (!withIcon) { done.push(`${b.entry}: a small Resole style sheet (resole-skin.css) linked, which hides the buttons that post to other sites; the game's own design and icon are kept, and apple-itunes-app banners removed`); return done; }
  let man = {};
  if (manHref) { try { man = JSON.parse(await readFile(path.join(out, path.dirname(b.entry), manHref[1]), "utf8")); } catch { man = {}; } }
  man.name = man.name || entry.name; man.short_name = man.short_name || entry.name;
  man.start_url = man.start_url || "./" + (b.entry === "index.html" ? "" : b.entry); // relative to resole.webmanifest, at the top of the folder man.display = man.display || "standalone";
  man.background_color = man.theme_color = "#000000";
  man.icons = [192, 512].map((n) => ({ src: `resole-icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any maskable" }));
  await writeFile(path.join(out, "resole.webmanifest"), JSON.stringify(man, null, 1) + "\n");
  done.unshift(`${b.entry}: redesigned in the manner of Resole by a linked style sheet (resole-skin.css), home-screen icon replaced with a Resole icon (resole-icon-180.png, -192, -512; Framework7 symbol "${m.symbol}", MIT), web app manifest replaced with resole.webmanifest${manHref ? " (based on " + manHref[1] + ")" : ""}; apple-itunes-app banners removed`);
  return done;
}
const bundles = JSON.parse(await readFile(path.join(ROOT, "tools/bundles.json"), "utf8"));
const catPath = path.join(ROOT, "catalogue.json");
const cat = JSON.parse(await readFile(catPath, "utf8"));
const work = path.join(ROOT, ".build-tmp");
await rm(work, { recursive: true, force: true });
await mkdir(path.join(work, "apps"), { recursive: true });
await mkdir(path.join(work, "media"), { recursive: true });
// Keep screenshots from earlier builds when --no-shots is used.
try { await cp(path.join(ROOT, "media"), path.join(work, "media"), { recursive: true }); } catch {}

for (const b of bundles) {
  const entry = cat.apps.find((a) => a.id === b.id);
  if (!entry) throw new Error(`${b.id}: no matching entry in catalogue.json`);
  const src = checkout(b);
  const out = path.join(work, "apps", b.id);
  const files = (b.only || (await walk(src))).filter((f) => !b.exclude.some((x) => f === x || f.startsWith(x)));
  for (const f of files) { await mkdir(path.dirname(path.join(out, f)), { recursive: true }); await copyFile(path.join(src, f), path.join(out, f)); }

  for (const p of b.patches) {
    const file = path.join(out, p.file);
    const text = await readFile(file, "utf8");
    const matches = text.match(new RegExp(p.find, "g")) || [];
    if (matches.length !== 1) throw new Error(`${b.id}: patch "${p.why}" matched ${matches.length} times in ${p.file}, expected exactly once`);
    await writeFile(file, text.replace(new RegExp(p.find), () => p.replace || ""));
  }
  for (const af of b.addFiles || []) { await mkdir(path.dirname(path.join(out, af.to)), { recursive: true }); await copyFile(path.join(ROOT, af.from), path.join(out, af.to)); }
  const makeover = b.makeover ? await applyMakeover(b, entry, out) : [];
  await writeFile(path.join(out, "THIRD-PARTY-NOTICES.txt"), await componentNotices(entry.name, b));
  const notice = [
    `${entry.name}, as packaged by Resole`,
    ``,
    ...(b.local ? [`Source: this repository, folder ${b.local}`] : b.archive ? [`Source: ${b.repo}`, `Release: ${b.ref}, from ${b.archive} (SHA-256 ${b.sha256})`] : [`Source: ${b.repo}`, `Commit: ${b.ref}`]),
    `Licence: ${entry.licence}${b.licenceFile ? ` (full text in ${b.licenceFile})` : " (see the source repository)"}`,
    ``,
    `Copyright and licence details for every part: THIRD-PARTY-NOTICES.txt and the LICENCES folder.`,
    ``,
    b.patches.length || makeover.length ? `Modified by Resole on ${BUILD_DATE}. Changes (everything else is unchanged):` : `No changes were made to the original files.`,
    ...b.patches.map((p) => `- ${p.file}: ${p.why}`),
    ...makeover.map((m) => `- ${m}`),
    ``, `Files left out of this copy: ${b.only ? "everything except " + b.only.join(", ") : ["repository housekeeping files (names starting with a dot)"].concat(b.exclude).join(", ")}.`,
    ...((b.addFiles || []).length ? [``, `Files added by Resole: THIRD-PARTY-NOTICES.txt, this notice, bundle.json, ${(b.addFiles || []).map((a) => a.to).join(", ")}.`] : [``, `Files added by Resole: THIRD-PARTY-NOTICES.txt, this notice, bundle.json.`]),
    ``,
  ].join("\n");
  await writeFile(path.join(out, "RESOLE-NOTICE.txt"), notice);

  const list = [];
  let total = 0;
  for (const f of await walk(out)) {
    const buf = await readFile(path.join(out, f));
    list.push({ path: f, size: buf.length, sha256: sha256(buf) });
    total += buf.length;
  }
  // Outside apps take their version from the pinned commit; Resole's own apps from their content.
  // Outside apps: pinned commit, plus a short hash of the changed files when Resole changed anything, so a new skin is a new version.
  const changed = b.patches.length + makeover.length;
  const version = b.local ? (b.versionName || "1.0") + "-" + sha256(list.map((f) => f.path + f.sha256).join("")).slice(0, 7) : b.ref.slice(0, 7) + (changed ? "-r" + sha256(list.map((f) => f.path + f.sha256).join("")).slice(0, 5) : "");
  await writeFile(path.join(out, "bundle.json"), JSON.stringify({ id: b.id, version, repo: b.repo, ref: b.ref, entry: b.entry, size: total, files: list }, null, 1) + "\n");

  const iconFile = b.makeover && b.makeover.icon !== false ? "resole-icon-180.png" : b.icon;
  if (iconFile) { await mkdir(path.join(work, "media", b.id), { recursive: true }); await copyFile(path.join(out, iconFile), path.join(work, "media", b.id, "icon.png")); }

  const r = await checkApp(path.join(out, b.entry));
  entry.check = { date: r.checked, via: "bundled files that Resole downloads", verdict: r.verdict, profiles: r.profiles, edition: r.edition, lookbehind: r.lookbehind, apis: r.apis, summary: r.summary, offline: "downloaded by Resole", manifest: r.manifest, appleIcon: r.appleIcon, warnings: r.warnings };
  entry.bundle = { path: "apps/" + b.id + "/", entry: b.entry, version, size: total, files: list.length, modified: b.patches.map((p) => p.why).concat(!makeover.length ? [] : b.makeover.icon === false ? ["buttons that post to other sites hidden"] : ["redesigned in the manner of Resole, with a new icon"]) };
  entry.icon = iconFile ? "media/" + b.id + "/icon.png" : "";
  if (b.makeover && b.makeover.symbol) entry.symbol = b.makeover.symbol;
  console.log(b.id.padEnd(12), version.padEnd(12), String(Math.round(total / 1024)).padStart(6) + " KB", JSON.stringify(r.profiles));
}

// Pictures of apps no longer listed are dropped (kept copies from earlier builds would otherwise linger).
for (const d of await readdir(path.join(work, "media"))) if (!cat.apps.some((a) => a.id === d)) await rm(path.join(work, "media", d), { recursive: true, force: true });

// Listed apps that Resole does not package can still have a Resole icon (tools/app-icons.json).
const appIcons = JSON.parse(await readFile(path.join(ROOT, "tools/app-icons.json"), "utf8"));
for (const a of cat.apps) if (!a.bundle && appIcons[a.id]) {
  await mkdir(path.join(work, "media", a.id), { recursive: true });
  await copyFile(path.join(ROOT, "icons-src", a.id, "icon-180.png"), path.join(work, "media", a.id, "icon.png"));
  a.icon = "media/" + a.id + "/icon.png"; a.symbol = appIcons[a.id];
}

// Screenshots: open each bundle in Chromium at an iPhone 5s screen size.
if (!noShots) {
  const http = await import("node:http");
  const { chromium } = await import("playwright");
  const server = http.createServer(async (req, res) => {
    // Same content types GitHub Pages sends, so images such as SVG render as they will for users.
    const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".gif": "image/gif", ".json": "application/json", ".woff": "font/woff", ".otf": "font/otf", ".ttf": "font/ttf", ".properties": "text/plain", ".bcmap": "application/octet-stream" };
    try { const p = decodeURIComponent(req.url.split("?")[0]); const f = path.join(work, p.endsWith("/") ? p + "index.html" : p); const body = await readFile(f); res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); res.end(body); }
    catch { res.writeHead(404); res.end(); }
  }).listen(8799);
  const browser = await chromium.launch();
  for (const b of bundles) {
    const page = await browser.newPage({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.route(/^https?:\/\/(?!localhost:8799)/, (r) => r.abort()); // the shot must not depend on the network
    // Sample data with neutral placeholder names, so the screenshot shows the app in use.
    if (b.shotStorage) await page.addInitScript((items) => { for (const k in items) if (localStorage.getItem(k) === null) localStorage.setItem(k, items[k]); }, b.shotStorage);
    await page.goto(`http://localhost:8799/apps/${b.id}/${b.entry}`, { waitUntil: "load" }).catch(() => {});
    await page.waitForTimeout(2500);
    // Steps such as unlocking a sample file whose password is in bundles.json, so the shot shows the app in use.
    for (const s of b.shotSteps || []) { if (s.fill) await page.fill(s.fill, s.value); if (s.click) await page.click(s.click); if (s.wait) await page.waitForSelector(s.wait, { timeout: 30000 }); }
    if (b.shotSteps) await page.waitForTimeout(500);
    await mkdir(path.join(work, "media", b.id), { recursive: true });
    await page.screenshot({ path: path.join(work, "media", b.id, "shot-1.jpg"), type: "jpeg", quality: 70 });
    await page.close();
  }
  await browser.close(); server.close();
}
for (const a of cat.apps) {
  if (!a.bundle) continue;
  try { await stat(path.join(work, "media", a.id, "shot-1.jpg")); a.screenshots = ["media/" + a.id + "/shot-1.jpg"]; } catch { a.screenshots = []; }
}

// Offline file list for the store itself: the page, the list, icons and screenshots.
const shell = ["./", "index.html", "ui/resole.css", "ui/icons.js", "ui/resole.js", "links/", "links/index.html", "manifest.webmanifest", "catalogue.json", "LICENSE", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/favicon-32.png"];
const media = (await walk(path.join(work, "media"))).map((f) => "media/" + f);
const precache = shell.concat(media);
cat.updated = new Date().toLocaleDateString("en-CA");

// Repository-wide notice, generated from the same data so it cannot drift from the bundles.
const md = ["# Third-party notices", "", "Resole's own code is under the MIT licence (see LICENSE). The apps in `apps/` are the work of their authors and keep their own licences, listed below. Each app folder also holds `RESOLE-NOTICE.txt` (source, commit, every change made), `THIRD-PARTY-NOTICES.txt` and a `LICENCES` folder with the full licence texts.", "",
  "Screenshots in `media/` were taken by Resole's build script from these apps and are distributed under each app's licence. Icons in `media/` are Resole's own drawings for Vault and for each redesigned app, and the games' own icons, taken from their source repositories.", "",
  "## Resole's interface", "", "| Component | Licence | Copyright |", "|---|---|---|",
  "| Framework7 Icons 5.0.5 (`vendor/framework7-icons`, converted into `ui/icons.js` by `tools/icons.mjs`) | MIT | Copyright (c) 2016 Vladimir Kharlampidi (https://github.com/framework7io/framework7-icons) |", ""];
for (const b of bundles) {
  const e = cat.apps.find((a) => a.id === b.id);
  md.push(`## ${e.name}`, "", b.local ? `- Source: this repository (\`${b.local}\`)` : b.archive ? `- Source: ${b.repo} (release ${b.ref}, archive SHA-256 \`${b.sha256}\`)` : `- Source: ${b.repo} (commit \`${b.ref}\`)`, `- Modified by Resole: ${b.patches.length ? "yes, " + BUILD_DATE + ": " + b.patches.map((p) => p.why).join("; ") : "no"}`, "", "| Component | Licence | Copyright |", "|---|---|---|");
  for (const c of b.components || []) md.push(`| ${c.name} | ${c.licence} | ${c.copyright.replace(/\|/g, "/")} |`);
  md.push("");
}
md.push("## Tools used to build and test (not distributed in the app)", "", "- acorn (MIT), used by the compatibility checker", "- Playwright (Apache-2.0), used for screenshots and tests", "");
await writeFile(path.join(ROOT, "THIRD-PARTY-NOTICES.md"), md.join("\n"));

// Swap in: write the new catalogue and folders only after every step succeeded.
const catText = JSON.stringify(cat, null, 2) + "\n";
JSON.parse(catText);
await rm(path.join(ROOT, "apps.old"), { recursive: true, force: true });
await rm(path.join(ROOT, "media.old"), { recursive: true, force: true });
for (const d of ["apps", "media"]) { try { await rename(path.join(ROOT, d), path.join(ROOT, d + ".old")); } catch {} await rename(path.join(work, d), path.join(ROOT, d)); }
await writeFile(catPath + ".tmp", catText); await rename(catPath + ".tmp", catPath);
await writeFile(path.join(ROOT, "precache.json"), JSON.stringify(precache, null, 1) + "\n");

// Each stylesheet and script link in the store carries a hash of its file, so a browser can never
// pair a new page with an old stylesheet held in its ordinary web cache (1.7.0 showed this on a phone).
{
  let page = await readFile(path.join(ROOT, "index.html"), "utf8");
  for (const f of ["ui/resole.css", "ui/icons.js", "ui/resole.js"]) {
    const v = createHash("sha256").update(await readFile(path.join(ROOT, f))).digest("hex").slice(0, 10);
    const re = new RegExp('"' + f.replace(/[./]/g, "\\$&") + '(\\?v=[0-9a-f]*)?"', "g");
    if ((page.match(re) || []).length !== 1) throw new Error("index.html must link " + f + " exactly once");
    page = page.replace(re, '"' + f + "?v=" + v + '"');
  }
  await writeFile(path.join(ROOT, "index.html.tmp"), page); await rename(path.join(ROOT, "index.html.tmp"), path.join(ROOT, "index.html"));
}

// New version stamp so phones pick up the new store files.
const h = createHash("sha256");
for (const f of precache.filter((x) => !x.endsWith("/"))) h.update(f).update(await readFile(path.join(ROOT, f)));
h.update(await readFile(path.join(ROOT, "sw.js"), "utf8").then((t) => t.replace(/var VERSION = "[^"]*";/, "")));
const sw = await readFile(path.join(ROOT, "sw.js"), "utf8");
await writeFile(path.join(ROOT, "sw.js"), sw.replace(/var VERSION = "[^"]*";/, `var VERSION = "appshelf-${h.digest("hex").slice(0, 12)}";`));
await rm(path.join(ROOT, "apps.old"), { recursive: true, force: true });
await rm(path.join(ROOT, "media.old"), { recursive: true, force: true });
await rm(work, { recursive: true, force: true });
console.log("Built", bundles.length, "apps;", precache.length, "store files cached for offline use.");
