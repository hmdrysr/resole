# Resole

<img src="icons/icon-192.png" width="72" alt="Store icon: a white hammer and wrench on black">

Resole is an offline store of free and open-source web apps for phones, tablets and computers, old and new, from a password manager and a PDF reader to a notes app and an authenticator of its own. It downloads each app onto the device, checks every file against a recorded checksum, and runs the app with no connection, either inside the store or from the app's own icon on the home screen, where the store itself appears as Store. It has no server of its own, no accounts and no tracking, and it is published as plain files that any web host, GitHub Pages included, can serve. The name comes from the cobbler's trade: a good pair of shoes is resoled rather than thrown away, and older devices can likewise be put back to use.

<p>
<img src="docs/images/today.png" width="200" alt="Today page">
<img src="docs/images/vault.png" width="200" alt="Vault, the authenticator">
<img src="docs/images/app.png" width="200" alt="An app's page">
<img src="docs/images/settings.png" width="200" alt="Settings, with downloaded apps and website shortcuts">
<img src="docs/images/shortcut.png" width="200" alt="Making a website shortcut with its own name and icon">
</p>
<p><img src="docs/images/desktop.png" width="820" alt="The store on a computer, with the tabs down the side"></p>

The store runs on iPhone and iPad, on Android phones and tablets, and on computers running Linux, Windows, macOS or ChromeOS, in Safari, Chrome, Firefox, Edge, Samsung Internet or any other browser of the last several years. It does not guess from the name of a device what that device can do. It measures which features the browser in hand supports, compares them with what each app needs, and warns before a download that would not start.

It is laid out like a phone's app store, with a Today page, Games and Apps tabs, Updates and Search, and for each app an icon, screenshots, a size, a rating for the device in use, reports from real devices and a section of information. On a computer the tabs move to a sidebar. Get downloads an app; Open runs it; the round button with a cross beside Open deletes it. Settings lists every downloaded app with the same two buttons, and lets the reader choose the name and icon each app shows on the home screen, either its own icon or a symbol on a colour.

Settings also makes website shortcuts. Any website can be given a name, a colour and a symbol, and added to the home screen, from where it opens directly. A web page cannot block advertising or trackers on someone else's website, because only a browser can do that; the store says so plainly and names, for each kind of device, a browser or content blocker that does. The [user manual](USER-MANUAL.md) gives the steps for iPhone, Android and computers.

## Notes

Notes is Resole's own notes app, written in the manner of a phone's notes app rather than adapted from a program with other habits. The list shows the newest note first, with its first line as the title and the next as a preview, pinned notes above the rest, and a search field. The editor saves as you type, and a new note is kept only once it has text. Deleted notes wait in Recently Deleted until restored, every change is recorded, and the notes are kept in two places in the browser, like Vault's accounts. Backups can be copied, saved as a file where the browser allows, or copied as plain text, and pasting a backup or any text into Import adds without overwriting. Its source is in `apps-src/notes/`.

## Vault

<img src="apps-src/vault/icons/icon-192.png" width="64" alt="Vault icon: a white key on black">

Vault is Resole's own authenticator. It makes the six-digit sign-in codes that banks, email providers and other services ask for, and it was written to be as simple as Google Authenticator: one tap on an account copies its code. Accounts are added by scanning a QR code, by choosing a photo or screenshot of one, or by typing the setup key. Vault reads Google Authenticator's transfer codes, Aegis and 2FAS exports and its own backups, and writes backups in its own format (encrypted with a password if wished), in the Aegis format and as plain setup links, so that nobody is locked in.

An optional passcode encrypts the accounts on the device with AES-256, behind PBKDF2 with 200,000 rounds. Deleted accounts can be restored, every change is recorded, and nothing leaves the device. Vault keeps every account in two places in the browser, localStorage and IndexedDB, so that the accounts survive if the browser refuses or clears one of them; if the browser refuses both, Vault says so on its first screen and names the setting to change.

Vault follows the design of Aegis, the open-source authenticator for Android, and reads and writes its file format, but shares no code with it. Its code generator is checked against the official test values in RFC 4226 and RFC 6238 for SHA-1, SHA-256 and SHA-512, and against an independent calculation. QR codes are read with jsQR (Apache-2.0). Vault's source is in `apps-src/vault/`.

## What is in the store

| App | What it does | Download | Licence | Author |
|---|---|---|---|---|
| Notes | notes kept on the device | 212 KB | MIT | Resole (Hamid Yasir & Co.) |
| Vault | two-factor sign-in codes | 530 KB | MIT | Resole (Hamid Yasir & Co.) |
| KeeWeb | password manager for KeePass files | 1.8 MB | MIT | Antelle |
| PDF.js | PDF reader | 6.3 MB | Apache-2.0 | Mozilla |
| LocalSend | sending files to nearby devices | online only | Apache-2.0 | Tien Do Nam and the LocalSend contributors |
| 2048 | number puzzle | 597 KB | MIT | Gabriele Cirulli |
| Hextris | puzzle game | 1.3 MB | GPL-3.0 | Logan Engstrom, Garrett Finucane, Noah Moroze, Michael Yang |
| Chokka | board, card and party games | online only | not published | not stated |

Each outside app was copied from its own source, pinned to a fixed commit or, for PDF.js, to a release archive identified by its checksum, and keeps its licence, its credits and a notice listing every change Resole made ([THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)). The apps for work, KeeWeb and PDF.js, were redesigned in Resole's manner: KeeWeb as a clean, quiet password manager with large touch targets, rounded icon tiles and grouped detail cards, and PDF.js with Resole's colours, type and rounded controls. Each follows the device's light or dark setting where the app allows, and each has a white symbol on black for its home-screen icon, drawn from the Framework7 Icons set. The redesign is done with a style sheet and icons added beside each app's own files, and an edit to the head of its start page; it removes no feature, and the apps keep their own code. The designs are Resole's own and borrow no other product's branding.

Games, and anything whose look is part of its authors' work, keep their original design and icons. 2048 is unchanged; Hextris had its advertising, analytics, a score beacon, code and a font loaded from other sites, and its sharing buttons removed, and is otherwise as its authors made it.

Two entries run only online. LocalSend's web version sends files between the browser and nearby devices running LocalSend; the LocalSend app itself, which works on a local network with no internet, is free for every major system and is named on the entry. Chokka, a site of board, card and party games, is listed at the request of this store's publisher; it publishes no licence or source code, so it is marked in the store as not known to be open source, and Resole cannot check what it does. Some apps have been withdrawn as better ones arrived: GAuth in version 1.7, in favour of Vault; PairDrop in 1.9, in favour of LocalSend; and in 1.10 TiddlyWiki, in favour of Notes, and miniPaint. Anyone who downloaded one keeps it under Downloaded Apps, where it can still be opened or deleted.

## How the store protects its users

When the store is built, `tools/check.mjs` reads every script an app loads and records the language and browser features it uses. On the device in use, the store compares that record with what the browser supports and rates the app for that device alone: it should work, it should work with a feature missing, or it needs a newer browser. A rating is a reading of the code, never a promise. Whether an app works is settled by reports from real devices, which are shown separately and never mixed with the rating. No app has yet been reported working on a real device.

Downloads are verified. The size and SHA-256 checksum of every file are recorded when the store is built; a download that does not match is refused and leaves nothing behind, and an update keeps the old version until the new one is complete. The store has no analytics, advertising or accounts, and the tests fail if any bundled app requests another site when it opens ([PRIVACY.md](PRIVACY.md)). Saves are all-or-nothing, with the last good copy kept; every change and deletion is recorded in a log that cannot be edited; removed items can be restored; and backups merge without overwriting. The limits that a web page cannot remove are set out in [SECURITY.md](SECURITY.md): downloaded apps share one web address, old systems receive few security updates, and no website can place an icon on the home screen by itself.

## Publishing on GitHub Pages

Create a repository and upload the contents of this folder, including `apps/`, `apps-src/`, `media/` and the hidden files `.nojekyll`, `.github/` and `.gitignore`. In the repository's Settings, under Pages, choose Deploy from a branch, then the branch `main` and the folder `/ (root)`. After a minute or two the store is at `https://YOUR-NAME.github.io/REPOSITORY/`, and its Today page explains, in the words of each device's browser, how to keep it on the home screen. Turning on Private vulnerability reporting, under Settings and then Code security, lets people report security problems privately ([SECURITY.md](SECURITY.md)).

On GitHub Pages, the store's Suggest and Report buttons find the repository's issue forms without any setting. On another host, set `"submit"` in `catalogue.json` to the address of the issue form. Anyone publishing under another name should change `publisher` in `catalogue.json` and add their own copyright line to `LICENSE` for their changes.

## Updating by uploading a zip

Once the repository holds this project, later versions can be installed without a terminal. Upload the new zip to the top of the repository (Add file, then Upload files) and commit it. The workflow in `.github/workflows/unzip.yml` checks the zip, unpacks it over the repository, removes the zip and asks GitHub Pages to rebuild; the result appears under the repository's Actions tab within a minute or two. A zip holding a single top-level folder, as Resole's releases do, is unpacked from inside that folder. A zip that tries to write outside the repository, contains symbolic links or exceeds 300 MB is refused whole, and files that are not in the zip are never deleted.

GitHub does not allow a workflow's own token to change files in `.github/workflows`, so changed workflow files in a zip are skipped and listed in the run's summary. To let the workflow update them as well, create a fine-grained personal access token for this repository with Contents and Workflows set to read and write, and save it as a repository secret named `UNZIP_TOKEN` (Settings, then Secrets and variables, then Actions). The workflow cannot unpack its own first installation, so the first upload of Resole must be unpacked once by hand, as described above.

## Running it on a computer without the internet

Service workers need a web address, not a file opened from disk. With Python installed (it comes with Linux and macOS), open a terminal in this folder, run `python3 -m http.server 8000`, and visit `http://localhost:8000/`. The store and any apps downloaded from it then work with the network switched off.

## For developers

```
npm install                  # acorn and Playwright, for building and testing only
npx playwright install chromium
npm test                     # syntax, design system, bundles, layout on every screen, downloads, icons, shortcuts, offline use, privacy, Vault, zip unpacking
BROWSER=webkit npm test      # the same in WebKit (Safari's engine), or BROWSER=firefox
npm run build                # rebuild bundles, screenshots and the offline file list
node tools/check.mjs https://app.example/   # read an app's scripts and record what they need
node tools/app-icons.mjs     # redraw the outside apps' icons after changing tools/app-icons.json
node tools/readme-images.mjs # retake the pictures in docs/images
```

The store is `index.html` and Vault is `apps-src/vault/index.html`. Both are styled only by `ui/resole.css`, Resole's one design system, which follows iOS measurements, keeps every colour, size and component in one place, and sets type in fluid sizes that follow the reader's own text-size setting. Both share the behaviour in `ui/resole.js` and the icons in `ui/icons.js`, drawn from the MIT-licensed Framework7 Icons set, and both are written in plain ES5 JavaScript with no framework or build step, so that the oldest browsers still in use, such as Safari 12, can run every line. The tests compare the two apps so that they cannot drift apart, and check every screen at five widths, and again with enlarged text, for anything that scrolls sideways, overlaps or is cut off.

Website shortcuts open through `links/index.html`. The skins for outside apps are in `skins/` and their icons in `icons-src/`. `sw.js` provides offline use, and `tools/bundles.json` pins every outside app to a commit, with its exclusions, patches, makeover and licence components. [docs/MAINTAINING.md](docs/MAINTAINING.md) explains how the parts fit together and how to make a release, and [CONTRIBUTING.md](CONTRIBUTING.md) sets out the rules for apps and code. GitHub runs the tests in Chromium, WebKit and Firefox on every change.

## Licence and credits

Resole's own code, Vault, the skins, and the Store and Vault icons (original drawings, not emoji artwork) are released under the [MIT licence](LICENSE), copyright 2026 Hamid Yasir & Co. The outside apps and libraries are not covered by that licence; each keeps its own, as set out in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and in each app's folder. [LEGAL.md](LEGAL.md) explains how the pieces fit together, the position on trademarks, and what a rights holder can do.

iPhone, iPad, iOS, macOS and Safari are trademarks of Apple Inc.; Android, Chrome, ChromeOS and Google Authenticator of Google LLC; Windows and Edge of Microsoft Corporation; Firefox of the Mozilla Foundation; Brave of Brave Software; Linux of Linus Torvalds. Aegis, 2FAS and uBlock Origin are the names of their respective projects. Resole is not affiliated with or endorsed by any of them, or by the authors of any listed app.
