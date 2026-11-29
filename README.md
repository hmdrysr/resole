# App Shelf

<img src="icons/icon-192.png" width="72" alt="Store icon: a white hammer and wrench on black">

**An offline app store for every device, old and new.** App Shelf, which appears on the home screen as **Store**, lists free and open-source web apps, downloads them onto the device and runs them with no connection. It runs on iPhone and iPad (including the iPhone 5s, 6 and 6 Plus on iOS 12), Android phones and tablets (Android 5 and later), and computers running Linux, Windows, macOS or ChromeOS, in Safari, Chrome, Firefox, Edge, Samsung Internet or any other current browser.

<p>
<img src="docs/images/today.png" width="200" alt="Today page">
<img src="docs/images/games.png" width="200" alt="Games tab">
<img src="docs/images/app.png" width="200" alt="An app's page">
<img src="docs/images/updates.png" width="200" alt="Updates tab">
</p>
<p><img src="docs/images/desktop.png" width="820" alt="The store on a computer, with the tabs down the side"></p>

It works the way a phone's app store does, and on a computer the tabs move to the side. There is a Today page, Games and Apps tabs, Updates and Search. Each app has an icon, screenshots, a size, a compatibility rating, reports from real phones and an information section. **Get** downloads the app and checks every file. **Open** runs it, inside App Shelf or from its own home-screen icon, with no connection. The store itself is a handful of static files: it needs no server or account, collects nothing, and keeps working offline after the first visit.

- **New here?** Read the [user manual](USER-MANUAL.md); it has steps for iPhone, Android and computers.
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

## Which devices each app suits

Every app is rated automatically for three groups of devices, and the store also rates it for **the device you are using**, by testing what that browser can actually read.

| App | Older iPhone (iOS 12) | Older Android (5 and later) | Current phones and computers |
|---|---|---|---|
| GAuth | fits | fits | fits |
| KeeWeb | probably fits (uses `String.matchAll`, missing in Safari 12) | fits | fits |
| TiddlyWiki | fits | fits | fits |
| 2048 | fits | fits | fits |
| Hextris | fits | fits | fits |
| PairDrop (online only) | fits | fits | fits |

"Older Android" is rated against Chrome 95, the last version for Android 5. Android 6 stopped at Chrome 106, 7 at 119, and 8 and 9 at 138, so newer phones can only do better. These are readings of the code. **No app has yet been reported working on a real device**; reports from people who try them are the next step.

## How it stays honest and safe

- **Two kinds of evidence, never mixed.** The automatic check (`tools/check.mjs`) reads every script an app loads and says, for each group of devices, whether it can run: "fits", "probably fits" or "will not run", never "works". On your own device, the store measures what the browser can read and warns before you download an app it cannot start. Whether an app works is decided by reports from real phones, which are shown separately.
- **Verified downloads.** Each file's size and SHA-256 are recorded at build time. A download that does not match is refused and leaves nothing behind. Updates keep the old version until the new one is complete.
- **No tracking.** App Shelf has no analytics, advertising or accounts. Every bundled app is tested to make no requests to other sites when it opens. See [PRIVACY.md](PRIVACY.md).
- **Your data is safe.** Saves are all-or-nothing, with the last good copy kept. Every change and deletion is recorded in a change log that cannot be edited. Removed items can be restored, and backups merge without overwriting.
- **Clear limits.** The limits are stated in the app and in [SECURITY.md](SECURITY.md): downloaded apps share one web address, iOS 12 receives few security updates, and no website can put an icon on the home screen by itself.

## Publishing on GitHub Pages

1. Create a repository and upload the contents of this folder, including `apps/`, `media/` and the hidden files `.nojekyll`, `.github/` and `.gitignore`.
2. In the repository's **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Open `https://YOUR-NAME.github.io/REPOSITORY/` on any device. The Today page explains how to keep it there: Add to Home Screen in Safari, Install app in Chrome, Edge or Samsung Internet, or a bookmark in desktop Firefox. It is labelled **Store**.
4. Optional: in **Settings → Code security**, turn on **Private vulnerability reporting**, so security problems can be reported privately (see [SECURITY.md](SECURITY.md)).

Suggestions and reports from the app open your repository's issue form automatically when the site runs on GitHub Pages. On another host, set `"submit"` in `catalogue.json` to your issue form's address. If you publish under your own name, change `publisher` in `catalogue.json` and the copyright line in `LICENSE` for your changes.

## For developers

```
npm install          # acorn and Playwright (build and test only; nothing is shipped from node_modules)
npx playwright install chromium
npm test             # 230+ checks: ES5 syntax, bundles, layout at phone, tablet and desktop widths, downloads, offline use, privacy
BROWSER=webkit npm test    # the same in WebKit (Safari's engine) or BROWSER=firefox; GitHub runs all three
npm run build        # rebuild bundles, screenshots and the offline file list
node tools/check.mjs https://some-app.example/   # check an app against Safari 12
```

The store is `index.html`, plain ES5 JavaScript with no framework or build step, so Safari 12 can run every line. `sw.js` provides offline use. `tools/bundles.json` pins every bundled app to a commit, with its exclusions, patches and licence components. [docs/MAINTAINING.md](docs/MAINTAINING.md) explains how everything fits together and how to make a release.

## Running it on a computer without the internet

Service workers need a web address, not a file opened from disk. On Linux, macOS or Windows with Python installed, open a terminal in this folder and run `python3 -m http.server 8000`, then visit `http://localhost:8000/`. The store and any apps you download then work with the network switched off.

## Licence and credits

App Shelf's own code and its hammer-and-wrench icon (an original drawing) are released under the [MIT licence](LICENSE), copyright 2026 Hamid Yasir & Co. The bundled apps are **not** covered by that licence. Each keeps its own, as set out in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and in each app's folder. [LEGAL.md](LEGAL.md) explains how the pieces fit together, the trademark position, and what to do if you hold rights in something here.

iPhone, iPad, iOS, macOS and Safari are trademarks of Apple Inc.; Android, Chrome and ChromeOS of Google LLC; Windows and Edge of Microsoft; Firefox of the Mozilla Foundation; Linux of Linus Torvalds. App Shelf is not affiliated with or endorsed by any of them or by the authors of any listed app.
