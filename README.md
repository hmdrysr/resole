# Resole

<img src="icons/icon-192.png" width="72" alt="Store icon: a white hammer and wrench on black">

Resole is an offline store of free and open-source web apps for phones, tablets and computers, old and new. It appears on the home screen as Store. It downloads each app onto the device, checks every file, and runs the app with no connection. It works on iPhone and iPad, Android phones and tablets, and computers running Linux, Windows, macOS or ChromeOS, in Safari, Chrome, Firefox, Edge, Samsung Internet or any other browser of the last several years, and it measures what each browser can run rather than assuming. It has no server of its own, no accounts and no tracking. The name comes from the cobbler's trade: a good pair of shoes is resoled rather than thrown away, and older devices can likewise be given new use.

<p>
<img src="docs/images/today.png" width="200" alt="Today page">
<img src="docs/images/vault.png" width="200" alt="Vault, the authenticator">
<img src="docs/images/app.png" width="200" alt="An app's page">
<img src="docs/images/settings.png" width="200" alt="Settings, with downloaded apps and website shortcuts">
<img src="docs/images/shortcut.png" width="200" alt="Making a website shortcut with its own name and icon">
</p>
<p><img src="docs/images/desktop.png" width="820" alt="The store on a computer, with the tabs down the side"></p>

The store and Vault are built from one design system, Resole UI (`ui/resole.css`), which follows iOS measurements and holds every colour, size and component in one place, with icons from the MIT-licensed Framework7 Icons set; neither app has styles of its own, and the tests compare the two so that they cannot drift apart. The store follows the pattern of a phone's app store: a Today page, Games and Apps tabs, Updates and Search, and for each app an icon, screenshots, a size, a rating for the device in use, reports from real devices and an information section. On a computer the tabs move to a sidebar. Get downloads an app and checks it; Open runs it, either inside the store or from the app's own home-screen icon; the cross beside Open deletes it. Settings lists every downloaded app with the same two buttons, and lets the reader choose the name and icon each one shows on the home screen, either the app's own icon or a symbol on a colour. Settings also makes website shortcuts: any website can be given its own name and icon and added to the home screen, from where it opens directly. A web page cannot block advertising or trackers on other people's websites, because only a browser can; the store says so and names, for each kind of device, a browser or blocker that does.

Every outside app that Resole packages gets the same makeover: a white symbol on black for its home-screen icon, drawn from the Framework7 Icons set, and a Resole skin that gives it Resole's type, colours and buttons where the app allows. The makeover only adds a stylesheet and icons and edits the start page's head; the apps keep their own code, and every change is listed in each app's notice. The [user manual](USER-MANUAL.md) gives the steps for iPhone, Android and computers, and the [contribution rules](CONTRIBUTING.md) explain how apps are chosen.

## Vault

<img src="apps-src/vault/icons/icon-192.png" width="64" alt="Vault icon: a white key on black">

Vault is Resole's own authenticator. It makes the six-digit sign-in codes that banks, email providers and other services ask for, and it was written to be as simple as Google Authenticator: one tap on an account copies its code. Accounts are added by scanning a QR code, by choosing a photo or screenshot of one, or by typing the setup key. Vault reads Google Authenticator's transfer codes, Aegis and 2FAS exports and its own backups, and it writes backups in its own format (encrypted with a password if wished), in the Aegis format and as plain setup links, so that nobody is locked in. An optional passcode encrypts the accounts on the device with AES-256, behind PBKDF2 with 200,000 rounds. Accounts that are deleted can be restored, every change is recorded, and nothing leaves the device. Vault keeps every account in two places in the browser, localStorage and IndexedDB, so that if the browser refuses or clears one the accounts survive in the other; if it refuses both, Vault says so on its first screen and says how to change the setting.

Vault follows the design of Aegis, the well-regarded open-source authenticator for Android, and is compatible with its file format, but it shares no code with it: Aegis is an Android program written in Java, and Vault is a small web app written so that the oldest browsers still in use can run every line. Its code generator is checked against the official test values in RFC 4226 and RFC 6238 for SHA-1, SHA-256 and SHA-512, and against an independent calculation. QR codes are read with jsQR (Apache-2.0). Vault's source is in `apps-src/vault/`.

## What is in the store

| App | What it does | Download | Licence | Author |
|---|---|---|---|---|
| Vault | two-factor sign-in codes | 527 KB | MIT | Resole (Hamid Yasir & Co.) |
| KeeWeb | password manager for KeePass files | 1.7 MB | MIT | Antelle |
| TiddlyWiki | notebook in a single page | 2.5 MB | BSD-3-Clause | Jeremy Ruston and the UnaMesa Association |
| 2048 | number puzzle | 621 KB | MIT | Gabriele Cirulli |
| Hextris | puzzle game | 1.3 MB | GPL-3.0 | Logan Engstrom, Garrett Finucane, Noah Moroze, Michael Yang |
| PairDrop | sending files between nearby devices | online only | GPL-3.0 | schlagmichdoch |

Each outside app was copied from its own source repository at a fixed commit, and keeps its licence, its credits and a notice listing every change Resole made ([THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)). Besides the makeover, Hextris had its advertising, analytics, a score beacon, code and a font loaded from other sites, and its sharing buttons removed. GAuth, listed until version 1.7, was withdrawn because Vault does the same work; anyone who downloaded it keeps it, and it stays in Settings under Downloaded Apps, where it can be opened or deleted.

## How each app is rated for a device

When the store is built, `tools/check.mjs` reads every script an app loads and records the newest language features and browser features it uses. On the device in use, the store measures which of those the browser actually has, and rates the app for that device alone: it should work, it should work with a feature missing, or it needs a newer browser. A rating is a reading of the code, never a promise. Whether an app works is settled by reports from real devices, which are shown separately and never mixed with the rating. No app has yet been reported working on a real device, and reports from people who try them are the next step.

## How the store protects its users

The store warns before a download that would not start on the device in use.

Downloads are verified. The size and SHA-256 of every file are recorded when the store is built; a download that does not match is refused and leaves nothing behind, and an update keeps the old version until the new one is complete. There is no tracking: the store has no analytics, advertising or accounts, and the tests fail if any bundled app requests another site when it opens ([PRIVACY.md](PRIVACY.md)). Saves are all-or-nothing, with the last good copy kept; every change and deletion is recorded in a log that cannot be edited; removed items can be restored; and backups merge without overwriting. The limits that a web page cannot remove are stated in the app and in [SECURITY.md](SECURITY.md): downloaded apps share one web address, old systems receive few security updates, and no website can place an icon on the home screen by itself.

## Publishing on GitHub Pages

Create a repository and upload the contents of this folder, including `apps/`, `apps-src/`, `media/` and the hidden files `.nojekyll`, `.github/` and `.gitignore`. In the repository's Settings, under Pages, choose Deploy from a branch, then the branch `main` and the folder `/ (root)`. After a minute or two the store is at `https://YOUR-NAME.github.io/REPOSITORY/`. Opened on any device, its Today page explains how to keep it there. Turning on Private vulnerability reporting, under Settings and Code security, lets people report security problems privately ([SECURITY.md](SECURITY.md)).

When the store runs on GitHub Pages, the app's Suggest and Report buttons find the repository's issue form without any setting. On another host, set `"submit"` in `catalogue.json` to the issue form's address. Anyone publishing under another name should change `publisher` in `catalogue.json` and add their own copyright line to `LICENSE` for their changes.

## Updating by uploading a zip

Once the repository holds this project, later versions can be installed without a terminal. Upload the new zip to the top of the repository (Add file, then Upload files) and commit it. The workflow in `.github/workflows/unzip.yml` then checks the zip, unpacks it over the repository, removes the zip and asks GitHub Pages to rebuild; the result appears under the repository's Actions tab within a minute or two. A zip that holds a single top-level folder, as Resole's releases do, is unpacked from inside that folder. Zips that try to write outside the repository, contain symbolic links or exceed 300 MB are refused whole, and files that are not in the zip are never deleted.

GitHub does not allow a workflow's own token to change files in `.github/workflows`, so changed workflow files in a zip are skipped and listed in the run's summary. To let the workflow update them as well, create a fine-grained personal access token for this repository with Contents and Workflows set to read and write, and save it as a repository secret named `UNZIP_TOKEN` (Settings, then Secrets and variables, then Actions). The workflow cannot unpack its own first installation: the first upload of Resole must be unpacked once by hand, as described in the publishing steps above.

## Running it on a computer without the internet

Service workers need a web address, not a file opened from disk. With Python installed (it comes with Linux and macOS), open a terminal in this folder, run `python3 -m http.server 8000`, and visit `http://localhost:8000/`. The store and any apps downloaded from it then work with the network switched off.

## For developers

```
npm install                  # acorn and Playwright, for building and testing only
npx playwright install chromium
npm test                     # every check: syntax, design system, bundles, layout on every screen, downloads, icons, shortcuts, offline use, privacy, Vault, zip unpacking
BROWSER=webkit npm test      # the same in WebKit (Safari's engine), or BROWSER=firefox
npm run build                # rebuild bundles, screenshots and the offline file list
node tools/check.mjs https://app.example/   # read an app's scripts and record what they need
node tools/app-icons.mjs     # redraw the outside apps' icons after changing tools/app-icons.json
```

The store is `index.html` and Vault is `apps-src/vault/index.html`, both styled only by `ui/resole.css`, sharing the behaviour in `ui/resole.js` and the icons in `ui/icons.js`, and written in plain ES5 JavaScript with no framework or build step, so that the oldest browsers still in use, such as Safari 12, can run every line. Website shortcuts open through `links/index.html`. The skins for outside apps are in `skins/`, and their icons in `icons-src/`. `sw.js` provides offline use. `tools/bundles.json` pins every outside app to a commit, with its exclusions, patches and licence components. [docs/MAINTAINING.md](docs/MAINTAINING.md) explains how the parts fit together and how to make a release. GitHub runs the tests in Chromium, WebKit and Firefox on every change.

## Licence and credits

Resole's own code, Vault, the skins, and the Store and Vault icons (original drawings, not emoji artwork) are released under the [MIT licence](LICENSE), copyright 2026 Hamid Yasir & Co. The outside apps and libraries are not covered by that licence; each keeps its own, as set out in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and in each app's folder. [LEGAL.md](LEGAL.md) explains how the pieces fit together, the trademark position, and what a rights holder can do.

iPhone, iPad, iOS, macOS and Safari are trademarks of Apple Inc.; Android, Chrome, ChromeOS and Google Authenticator of Google LLC; Windows and Edge of Microsoft; Firefox of the Mozilla Foundation; Brave of Brave Software; Linux of Linus Torvalds. Aegis, 2FAS and uBlock Origin are the names of their respective projects. Resole is not affiliated with or endorsed by any of them or by the authors of any listed app.
