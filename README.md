# Resole

<img src="icons/icon-192.png" width="72" alt="Store icon: a white hammer and wrench on black">

Resole is a store of free and open-source web apps that works offline on phones, tablets and computers, old and new. It downloads an app onto the device, checks every file against a recorded checksum, and runs it with no connection, either inside the store or from the app's own icon on the home screen, where Resole itself appears as Store. It has no server of its own, no accounts and no tracking, and it is published as plain files that any web host, GitHub Pages included, can serve. The name comes from the cobbler's trade: a good pair of shoes is resoled rather than thrown away, and an older device can likewise be put back to use.

<p>
<img src="docs/images/today.png" width="190" alt="The Today page">
<img src="docs/images/apps.png" width="190" alt="The Apps tab, with apps that work offline listed first">
<img src="docs/images/app.png" width="190" alt="An app's page, with its rating for this device, size and licence">
<img src="docs/images/downloads.png" width="190" alt="Downloaded Apps, with Open and Delete beside each app">
</p>

It is laid out like a phone's app store, with a Today page, Games and Apps tabs, Updates and Search. Each app has a page with its icon, screenshots, size, licence, a rating for the device in hand, reports from real devices and a section of information. Get downloads an app; Open runs it; the round button with a cross beside Open deletes it, while keeping the app's own saved data. On a computer the tabs move to a sidebar.

<p><img src="docs/images/desktop.png" width="780" alt="The store on a computer, with the tabs down the side"></p>

The store runs on iPhone and iPad, on Android phones and tablets, and on computers running Linux, Windows, macOS or ChromeOS, in Safari, Chrome, Firefox, Edge, Samsung Internet or any other browser of the last several years, back to Safari 12 on iOS 12. It does not guess from a device's name what the device can do. It measures which features the browser in hand supports, compares them with what each app needs, lists first the apps that will run, and warns before a download that would not start.

<p>
<img src="docs/images/customize.png" width="190" alt="Choosing the name and icon an app shows on the home screen">
<img src="docs/images/shortcut.png" width="190" alt="Making a website shortcut with its own name, colour and symbol">
<img src="docs/images/updates.png" width="190" alt="Updates, with downloaded apps and their sizes">
<img src="docs/images/settings.png" width="190" alt="Settings">
</p>

Every downloaded app can be given its own icon on the home screen, with a name of the reader's choosing and either the app's own icon or a symbol on a colour. Settings also makes website shortcuts: any website can be given a name, a colour and a symbol and put on the home screen, from where it opens directly. A web page cannot block advertising or trackers on someone else's website, because only a browser can do that; the store says so and names, for each kind of device, a browser or content blocker that does. Updates downloads a new version beside the old one and switches over only when it is complete, and Repair restores files a browser has cleared to save space. Anyone can publish a list of apps, which the store adds beside its own, and anyone can add an app that is not listed. The [user manual](USER-MANUAL.md) gives the steps for iPhone, Android and computers.

## Resole's own apps

<p>
<img src="docs/images/passwords.png" width="190" alt="Passwords, with a list of sample entries">
<img src="docs/images/passwords-entry.png" width="190" alt="An entry in Passwords">
<img src="docs/images/notes.png" width="190" alt="Notes, with pinned notes above the rest">
<img src="docs/images/vault.png" width="190" alt="Vault, with sample accounts and their codes">
</p>

Three apps in the store are Resole's own, written in its design and with its rules for keeping data safe. Each keeps its data in two places in the browser, so that it survives if the browser clears one; records every change in a log that cannot be edited; keeps deleted items until they are restored; and never connects to the internet.

Passwords is a password manager for KeePass files. It creates new files and opens existing ones (KDBX versions 3 and 4), so the same file also works in KeePass, KeePassXC, KeePassDX and Strongbox. The file stays encrypted on the device and is decrypted only in memory while unlocked, and Passwords locks itself after a few minutes without use. New files use KDBX 4 with Argon2id, set to open in a few seconds on an older phone. A new entry starts with a strong generated password, one tap copies a username or password, each edit keeps the earlier version in the file's history, and deleted entries go to the Recycle Bin. Opening another file never discards the one already there. The file is read and written with kdbxweb and argon2-browser (both MIT), and the tests check that a file saved by Passwords opens in another KeePass program with every entry intact. Its source is in `apps-src/passwords/`.

Notes keeps notes on the device, newest first, with pinned notes above the rest and a search field. The editor saves as one types, deleted notes wait in Recently Deleted, and backups can be saved as a file, shared or copied as text; importing only adds. Its source is in `apps-src/notes/`.

Vault makes the six-digit sign-in codes that banks, email providers and other services ask for, and one tap copies a code. Accounts are added by scanning a QR code, by choosing a photo of one or by typing the setup key. Vault reads Google Authenticator's transfer codes and Aegis and 2FAS exports, and writes its own backups (encrypted if wished), Aegis files and plain setup links, so that nobody is locked in. An optional passcode encrypts the accounts with AES-256 behind PBKDF2 with 200,000 rounds. Its code generator is checked against the official test values in RFC 4226 and RFC 6238. QR codes are read with jsQR (Apache-2.0). Its source is in `apps-src/vault/`.

## What is in the store

| App | What it does | Download | Licence | Author |
|---|---|---|---|---|
| Passwords | password manager for KeePass files | 408 KB | MIT | Resole (Hamid Yasir & Co.) |
| Notes | notes kept on the device | 215 KB | MIT | Resole (Hamid Yasir & Co.) |
| Vault | two-factor sign-in codes | 534 KB | MIT | Resole (Hamid Yasir & Co.) |
| PDF.js | PDF reader | 6.3 MB | Apache-2.0 | Mozilla |
| LocalSend | sending files to nearby devices | online only | Apache-2.0 | Tien Do Nam and the LocalSend contributors |
| 2048 | number puzzle | 597 KB | MIT | Gabriele Cirulli |
| Hextris | puzzle game | 1.3 MB | GPL-3.0 | Logan Engstrom, Garrett Finucane, Noah Moroze, Michael Yang |
| Chokka | board, card and party games | online only | not published | not stated |

Each outside app was copied from its own source, pinned to a fixed commit or, for PDF.js, to a release archive identified by its checksum, and keeps its licence, its credits and a notice listing every change Resole made ([THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)). PDF.js was given Resole's colours, type and rounded controls with a style sheet added beside its own files; it removes no feature, and the app keeps its own code. Games, and anything whose look is part of its authors' work, keep their original design and icons. 2048 is unchanged; Hextris had its advertising, analytics, a score beacon, code and a font loaded from other sites, and its sharing buttons removed, and is otherwise as its authors made it. The home-screen icons drawn for the outside apps use symbols from the Framework7 Icons set (MIT).

Two entries run only online. LocalSend's web version sends files between the browser and nearby devices running LocalSend; the LocalSend app itself, which works on a local network with no internet, is free for every major system and is named on the entry. Chokka, a site of board, card and party games, is listed at the request of this store's publisher; it publishes no licence or source code, so the store marks it as not known to be open source, and Resole cannot check what it does.

Some apps have been withdrawn as better ones arrived: GAuth in version 1.7, in favour of Vault; PairDrop in 1.9, in favour of LocalSend; TiddlyWiki and miniPaint in 1.10, the first in favour of Notes; and KeeWeb in 1.11, in favour of Passwords. Anyone who downloaded one keeps it under Downloaded Apps, where it can still be opened or deleted. A KeePass file kept in KeeWeb opens in Passwords once exported from KeeWeb.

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
pip install pykeepass        # optional: lets the tests open Passwords' files in another KeePass program
npm test                     # syntax, design system, bundles, layout on every screen, downloads, icons, shortcuts, offline use, privacy, Passwords, Notes, Vault, zip unpacking
BROWSER=webkit npm test      # the same in WebKit (Safari's engine), or BROWSER=firefox
npm run build                # rebuild bundles, screenshots and the offline file list
node tools/check.mjs https://app.example/   # read an app's scripts and record what they need
node tools/app-icons.mjs     # redraw the outside apps' icons after changing tools/app-icons.json
node tools/readme-images.mjs # retake the pictures in docs/images
```

The store is `index.html`; Resole's own apps are in `apps-src/`. All are styled only by `ui/resole.css`, Resole's one design system, which follows iOS measurements, keeps every colour, size and component in one place, and sets type in fluid sizes that follow the reader's own text-size setting. They share the behaviour in `ui/resole.js` and the icons in `ui/icons.js`, drawn from the MIT-licensed Framework7 Icons set, and are written in plain JavaScript with no framework, so that the oldest browsers still in use, such as Safari 12, can run them; the store, Notes and Vault use ES5 throughout. The tests check every screen at five widths, and again with enlarged text, for anything that scrolls sideways, overlaps or is cut off.

Website shortcuts open through `links/index.html`. The skins for outside apps are in `skins/` and their icons in `icons-src/`. `sw.js` provides offline use, and `tools/bundles.json` pins every outside app to a commit, with its exclusions, patches, restyling and licence components. [docs/MAINTAINING.md](docs/MAINTAINING.md) explains how the parts fit together and how to make a release, and [CONTRIBUTING.md](CONTRIBUTING.md) sets out the rules for apps and code. GitHub runs the tests in Chromium, WebKit and Firefox on every change.

## Licence and credits

Resole's own code, Passwords, Notes, Vault, the skins, and the icons drawn for Resole (original drawings, not emoji artwork) are released under the [MIT licence](LICENSE), copyright 2026 Hamid Yasir & Co. The outside apps and libraries are not covered by that licence; each keeps its own, as set out in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and in each app's folder. [LEGAL.md](LEGAL.md) explains how the pieces fit together, the position on trademarks, and what a rights holder can do.

KeePass is a project of Dominik Reichl; KeePassXC, KeePassDX and Strongbox are the names of their respective projects. iPhone, iPad, iOS, macOS and Safari are trademarks of Apple Inc.; Android, Chrome, ChromeOS and Google Authenticator of Google LLC; Windows and Edge of Microsoft Corporation; Firefox of the Mozilla Foundation; Brave of Brave Software; Linux of Linus Torvalds. Aegis, 2FAS and uBlock Origin are the names of their respective projects. Resole is not affiliated with or endorsed by any of them, or by the authors of any listed app.
