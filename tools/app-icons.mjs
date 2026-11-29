// Draws the white-on-black home-screen icons of the apps Resole packages, from Framework7 symbols,
// with the same painter the store uses for the reader's own icons (ui/resole.js). Run after changing
// tools/app-icons.json:  node tools/app-icons.mjs   Output: icons-src/<id>/icon-{180,192,512}.png
import { chromium } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const symbols = JSON.parse(await readFile(path.join(ROOT, "tools/app-icons.json"), "utf8"));
const scripts = (await readFile(path.join(ROOT, "ui/icons.js"), "utf8")) + "\n" + (await readFile(path.join(ROOT, "ui/resole.js"), "utf8"));
const browser = await chromium.launch(); const page = await browser.newPage();
await page.setContent("<!DOCTYPE html><body><script>" + scripts.replace(/<\/script>/g, "<\\/script>") + "</script>");
for (const [id, symbol] of Object.entries(symbols)) {
  await mkdir(path.join(ROOT, "icons-src", id), { recursive: true });
  for (const n of [180, 192, 512]) {
    const url = await page.evaluate(([s, n]) => resolePaintIcon(s, "#000000", "#ffffff", n), [symbol, n]);
    if (!url) throw new Error(id + ": symbol " + symbol + " not found");
    await writeFile(path.join(ROOT, "icons-src", id, `icon-${n}.png`), Buffer.from(url.split(",")[1], "base64"));
  }
  console.log(id.padEnd(12), symbol);
}
await browser.close();
