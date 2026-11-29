#!/usr/bin/env node
// Old-iPhone compatibility checker for web apps.
//
// Usage:
//   node tools/check.mjs https://example.org/app/          check one live app
//   node tools/check.mjs ./local-mirror-folder             check deployed files on disk
//   node tools/check.mjs --catalogue catalogue.json [--mirror id=folder ...] [--write]
//
// What it checks, and what it does not:
//   - Every script the start page loads is parsed with acorn to find the oldest
//     JavaScript edition it fits. Safari 12 (iOS 12, iPhone 5s/6/6 Plus) runs
//     ES2017 and most of ES2018/ES2019, but not regex lookbehind, optional
//     chaining (?.), nullish coalescing (??), class fields, BigInt and later syntax.
//     A script that needs newer syntax stops the whole file from running on Safari 12.
//   - It looks for a few well-known browser features Safari 12 lacks. These are
//     warnings only: an app may test for the feature before using it.
//   - It records whether the app has a web manifest, a service worker or an
//     AppCache manifest (both give offline use), and an Apple home-screen icon.
//   - It cannot prove an app works. Only a person on a real old iPhone can.
//     Its result is "fits", "probably fits" or "will not run", never "works".

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import * as acorn from "acorn";

const EDITIONS = [5, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
const SAFARI12_MAX_SYNTAX = 2019; // with the lookbehind exception, checked separately

// Features missing from Safari 12.x, with the first Safari that has them.
const MISSING_APIS = [
  ["structuredClone(", "structuredClone", "15.4"],
  [".replaceAll(", "String.prototype.replaceAll", "13.1"],
  ["Promise.allSettled", "Promise.allSettled", "13"],
  [".matchAll(", "String.prototype.matchAll", "13"],
  ["ResizeObserver", "ResizeObserver", "13.1"],
  ["BroadcastChannel", "BroadcastChannel", "15.4"],
  ["Intl.RelativeTimeFormat", "Intl.RelativeTimeFormat", "14"],
  ["navigator.clipboard", "navigator.clipboard", "13.1"],
  ["Promise.any", "Promise.any", "14"],
  ["WeakRef", "WeakRef", "14.1"],
];

// Local calendar date, not a UTC slice, so the date matches the checker's own day.
function localDate() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

function minEdition(code, sourceType) {
  for (const v of EDITIONS) {
    try {
      acorn.parse(code, { ecmaVersion: v, sourceType: v === 5 ? "script" : sourceType, allowHashBang: true });
      return v;
    } catch (e) { /* try the next edition */ }
  }
  return null; // does not parse at all (or is not JavaScript)
}

function hasLookbehind(code, sourceType, edition) {
  // Walk the tokens so that only real regular-expression literals are examined.
  try {
    for (const t of acorn.tokenizer(code, { ecmaVersion: edition, sourceType })) {
      if (t.type.label === "regexp" && /\(\?<[=!]/.test(t.value.pattern)) return true;
    }
  } catch (e) { /* tokenizer failures were already reported by minEdition */ }
  return false;
}

function attrs(tag) {
  const out = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  const inner = tag.replace(/^<\w+/, "").replace(/\/?>$/, "");
  while ((m = re.exec(inner))) out[m[1].toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? "";
  return out;
}

function parseHtml(html) {
  const scripts = [];
  const re = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const a = attrs(m[0].match(/<script\b[^>]*>/i)[0]);
    const type = (a.type || "").toLowerCase();
    const isJs = !type || /javascript|ecmascript|module/.test(type);
    if (!isJs) continue;
    if ("nomodule" in a) continue; // Safari 12 runs modules, so it skips nomodule fallbacks
    scripts.push({ src: a.src || null, inline: a.src ? null : m[1], module: type === "module" });
  }
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((x) => attrs(x[0]));
  const htmlTag = (html.match(/<html\b[^>]*>/i) || [""])[0];
  return {
    scripts,
    manifest: (links.find((l) => (l.rel || "").toLowerCase() === "manifest") || {}).href || null,
    appleIcon: links.some((l) => /apple-touch-icon/i.test(l.rel || "")),
    appcache: htmlTag ? attrs(htmlTag).manifest || null : null,
  };
}

function makeLoader(base) {
  const isUrl = /^https?:\/\//i.test(base);
  return {
    isUrl,
    async start() {
      if (isUrl) return { text: await this.fetchText(base), where: base };
      const s = await stat(base);
      const file = s.isDirectory() ? path.join(base, "index.html") : base;
      return { text: await readFile(file, "utf8"), where: file };
    },
    resolve(ref, from) {
      if (/^https?:\/\//i.test(ref)) return ref;
      if (ref.startsWith("//")) return "https:" + ref;
      if (isUrl) return new URL(ref, from).href;
      return path.join(path.dirname(from), ref.split(/[?#]/)[0]);
    },
    async load(where) {
      if (/^https?:\/\//i.test(where)) {
        if (!isUrl) return { external: true }; // a mirror check never reaches the network
        return { text: await this.fetchText(where) };
      }
      return { text: await readFile(where, "utf8") };
    },
    async fetchText(u) {
      const r = await fetch(u, { redirect: "follow", headers: { "user-agent": "pwa-catalogue-checker/1" } });
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + u);
      return r.text();
    },
  };
}

export async function checkApp(base) {
  const L = makeLoader(base);
  const report = {
    target: base, checked: localDate(),
    https: L.isUrl ? base.startsWith("https://") : null,
    manifest: false, appleIcon: false, offline: "none",
    scripts: [], warnings: [], verdict: "unknown", summary: "",
  };
  let start;
  try { start = await L.start(); } catch (e) {
    report.verdict = "error"; report.summary = "Start page could not be read: " + e.message; return report;
  }
  const page = parseHtml(start.text);
  report.manifest = !!page.manifest;
  report.appleIcon = page.appleIcon;
  if (page.appcache) report.offline = "appcache";

  let worst = 5, broken = false, external = 0, allText = "";
  for (const s of page.scripts) {
    const name = s.src || "(inline script)";
    let code = s.inline;
    if (s.src) {
      const where = L.resolve(s.src, start.where);
      try {
        const got = await L.load(where);
        if (got.external) { external++; report.scripts.push({ name, result: "external, not checked" }); continue; }
        code = got.text;
      } catch (e) { report.scripts.push({ name, result: "missing: " + e.message }); broken = true; continue; }
    }
    if (!code || !code.trim()) continue;
    const st = s.module ? "module" : "script";
    const ed = minEdition(code, st);
    allText += "\n" + code;
    if (ed === null) { report.scripts.push({ name, result: "needs syntax newer than ES2025, or is not JavaScript" }); broken = true; continue; }
    const lb = hasLookbehind(code, st, ed);
    const ok = ed <= SAFARI12_MAX_SYNTAX && !lb;
    if (!ok) broken = true;
    worst = Math.max(worst, ed);
    report.scripts.push({ name, edition: ed === 5 ? "ES5" : "ES" + ed, lookbehind: lb, fitsSafari12: ok });
  }
  if (/serviceWorker\s*\.\s*register/.test(allText)) report.offline = report.offline === "appcache" ? "service worker + appcache" : "service worker";
  for (const [needle, apiName, since] of MISSING_APIS) {
    if (allText.includes(needle)) report.warnings.push(apiName + " is used; Safari 12 lacks it (added in Safari " + since + "). It may be feature-tested.");
  }
  if (external) report.warnings.push(external + " script(s) load from another site and were not checked in mirror mode.");

  if (broken) { report.verdict = "will-not-run"; report.summary = "At least one script uses syntax Safari 12 cannot read, or is missing."; }
  else if (report.warnings.length || external) { report.verdict = "probably-fits"; report.summary = "Syntax fits Safari 12; see warnings."; }
  else { report.verdict = "fits"; report.summary = "All scripts fit Safari 12 syntax (newest: " + (worst === 5 ? "ES5" : "ES" + worst) + ")."; }
  return report;
}

async function main(argv) {
  if (argv[0] !== "--catalogue") {
    if (!argv[0]) { console.error("Give a URL, a folder, or --catalogue file.json"); process.exit(2); }
    console.log(JSON.stringify(await checkApp(argv[0]), null, 2));
    return;
  }
  const file = argv[1];
  const mirrors = {};
  for (let i = 2; i < argv.length; i++) if (argv[i] === "--mirror") { const [id, dir] = argv[++i].split("="); mirrors[id] = dir; }
  const write = argv.includes("--write");
  const cat = JSON.parse(await readFile(file, "utf8"));
  for (const app of cat.apps) {
    if (app.bundle) { console.log(app.id.padEnd(16), "bundled: checked by tools/build.mjs"); continue; }
    const target = mirrors[app.id] || app.url;
    const r = await checkApp(target);
    const via = mirrors[app.id] ? "mirror of deployed files from the source repository" : "live site";
    app.check = { date: r.checked, via, verdict: r.verdict, summary: r.summary, offline: r.offline, manifest: r.manifest, appleIcon: r.appleIcon, warnings: r.warnings };
    console.log(app.id.padEnd(16), r.verdict.padEnd(14), r.summary);
  }
  if (write) {
    const { writeFile, rename } = await import("node:fs/promises");
    // Write to a temporary file first so an interrupted run cannot leave half a catalogue.
    await writeFile(file + ".tmp", JSON.stringify(cat, null, 2) + "\n");
    JSON.parse(await readFile(file + ".tmp", "utf8")); // prove it reads back before replacing
    await rename(file + ".tmp", file);
    console.log("Updated", file);
  }
}

if (import.meta.url === "file://" + process.argv[1] || process.argv[1]?.endsWith("check.mjs")) {
  main(process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });
}
