# App Shelf

**An app store for phones that no longer get app updates.** App Shelf lists free and open-source web apps, downloads them onto the phone and runs them with no connection. It was written first for the iPhone 5s, 6 and 6 Plus, which stop at iOS 12 and Safari 12, and works in any modern browser as well.

<p>
<img src="docs/images/today.png" width="200" alt="Today page">
<img src="docs/images/games.png" width="200" alt="Games tab">
<img src="docs/images/app.png" width="200" alt="An app's page">
<img src="docs/images/updates.png" width="200" alt="Updates tab">
</p>

It works the way a phone's app store does. There is a Today page, Games and Apps tabs, Updates and Search. Each app has an icon, screenshots, a size, a compatibility rating, reports from real phones and an information section. **Get** downloads the app and checks every file. **Open** runs it, inside App Shelf or from its own home-screen icon, with no connection. The store itself is a handful of static files: it needs no server or account, collects nothing, and keeps working offline after the first visit.

- **New here?** Read the [user manual](USER-MANUAL.md).
- **Publishing your own copy?** See [Publishing on GitHub Pages](#publishing-on-github-pages).
- **Suggesting an app or helping out?** Read the [contribution rules](CONTRIBUTING.md).

## What is in the store

| App | What it does | Download | Licence | Author |
|---|---|---|---|---|
| GAuth | two-factor sign-in codes | 705 KB | GPL-3.0 | Gerard Braad |
| KeeWeb | password manager for KeePass files | 1.7 MB | MIT | Antelle |
| TiddlyWiki | notebook in a single page | 2.5 MB | BSD-3-Clause | Jeremy Ruston and the UnaMesa Association |
| 2048 | number puzzle | 597 KB | MIT | Gabriele Cirulli |
| Hextris | puzzle game | 1.3 MB | GPL-3.0 | Logan Engstrom, Garrett Finucane, Noah Moroze, Michael Yang |
| PairDrop | send files between nearby devices | online only | GPL-3.0 | schlagmichdoch |

Every bundled app was copied from its own source repository at a fixed commit. Each one keeps its licence, credits and a notice of every change App Shelf made (see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)). Hextris is the only modified app: App Shelf removed its advertising, analytics, a score beacon, code and a font loaded from other sites, and the app-store badges.

As of 30 November 2026, every listed app passes App Shelf's automatic Safari 12 compatibility check. KeeWeb is rated "probably fits" because it uses one newer feature. **None has yet been reported working on a real old iPhone.** Reports from people who try them are the next step.

## How it stays honest and safe

- **Two kinds of evidence, never mixed.** The automatic check (`tools/check.mjs`) reads every script an app loads and says whether Safari 12 can run it: "fits", "probably fits" or "will not run", never "works". Whether an app works is decided by reports from real phones, which are shown separately.
- **Verified downloads.** Each file's size and SHA-256 are recorded at build time. A download that does not match is refused and leaves nothing behind. Updates keep the old version until the new one is complete.
- **No tracking.** App Shelf has no analytics, advertising or accounts. Every bundled app is tested to make no requests to other sites when it opens. See [PRIVACY.md](PRIVACY.md).
- **Your data is safe.** Saves are all-or-nothing, with the last good copy kept. Every change and deletion is recorded in a change log that cannot be edited. Removed items can be restored, and backups merge without overwriting.
- **Clear limits.** The limits are stated in the app and in [SECURITY.md](SECURITY.md): downloaded apps share one web address, iOS 12 receives few security updates, and no website can put an icon on the home screen by itself.

## Publishing on GitHub Pages

1. Create a repository and upload the contents of this folder, including `apps/`, `media/` and the hidden files `.nojekyll`, `.github/` and `.gitignore`.
2. In the repository's **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Open `https://YOUR-NAME.github.io/REPOSITORY/` on the phone in Safari, then tap Share, then **Add to Home Screen**.
4. Optional: in **Settings → Code security**, turn on **Private vulnerability reporting**, so security problems can be reported privately (see [SECURITY.md](SECURITY.md)).

Suggestions and reports from the app open your repository's issue form automatically when the site runs on GitHub Pages. On another host, set `"submit"` in `catalogue.json` to your issue form's address. If you publish under your own name, change `publisher` in `catalogue.json` and the copyright line in `LICENSE` for your changes.

## For developers

```
npm install          # acorn and Playwright (build and test only; nothing is shipped from node_modules)
npx playwright install chromium
npm test             # 150+ checks: ES5 syntax, bundles, layout, downloads, offline use, privacy
npm run build        # rebuild bundles, screenshots and the offline file list
node tools/check.mjs https://some-app.example/   # check an app against Safari 12
```

The store is `index.html`, plain ES5 JavaScript with no framework or build step, so Safari 12 can run every line. `sw.js` provides offline use. `tools/bundles.json` pins every bundled app to a commit, with its exclusions, patches and licence components. [docs/MAINTAINING.md](docs/MAINTAINING.md) explains how everything fits together and how to make a release.

## Licence and credits

App Shelf's own code is released under the [MIT licence](LICENSE), copyright 2026 Hamid Yasir & Co. The bundled apps are **not** covered by that licence. Each keeps its own, as set out in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and in each app's folder. [LEGAL.md](LEGAL.md) explains how the pieces fit together, the trademark position, and what to do if you hold rights in something here.

iPhone, iOS and Safari are trademarks of Apple Inc. App Shelf is not affiliated with or endorsed by Apple or by the authors of any listed app.
