# Maintaining App Shelf

This is the hand-over guide for whoever looks after the store next.

## How the pieces fit

- `ui/shelf.css` is Shelf UI, the single design system. Section 1 holds every token (colours for light and dark mode, type sizes, spacing, radii, sizes); sections 2 to 9 hold the shared components; sections 10 to 12 hold the parts used by only one app (app cells and the store's pages; Vault's account cells, camera and lock screen); section 13 adapts the layout for tablets and computers. The build copies the file into Vault's bundle, so the downloaded Vault carries the identical file. Change the design here and nowhere else.

- `index.html` is the whole store: interface, saved data, downloads, lists, backup and change log. It is ES5 on purpose; Safari 12 cannot read newer syntax, and one unreadable line stops the whole script.
- `sw.js` is the offline layer. The store's own files come from the cache first, `catalogue.json` from the network first, and downloaded apps from their per-version caches (`appshelf-app-<id>@<version>`). A request carrying `?appshelf-dl=` is a download in progress and always goes to the network, so an update never verifies against the old copy.
- `catalogue.json` is the list: Today stories, apps, and each bundled app's `bundle` summary, `check` result, icon and screenshots (the last three are written by the build).
- `tools/bundles.json` holds, for each bundled app, the repository, pinned commit, exclusions, patches, licence components and licence files to add.
- `tools/build.mjs` turns those into `apps/`, `media/`, `precache.json`, `THIRD-PARTY-NOTICES.md` and a new version stamp in `sw.js`. It builds in `.build-tmp/` and swaps the results in only when every step has passed.
- `tools/check.mjs` is the compatibility checker. `PROFILES` defines the device groups (older iPhone, older Android, current), each with the newest syntax it reads and the features it lacks. The store does the same measurement live on each device (`detectDevice` in `index.html`) and compares it with the `edition`, `lookbehind` and `apis` the checker recorded.
- `licences/` holds the licence texts that the build copies into apps.
- `apps-src/vault/` is Vault: `index.html` (the whole app), `jsqr.js` (unchanged jsQR 1.4.0), `manifest.webmanifest` and `icons/`. Its data lives in `localStorage["vault.data.v1"]` with the last good copy in `vault.data.v1.prev`; with a passcode, the stored value is `{schema, locked: true, rev, box}`, where `box` holds the AES-GCM ciphertext, IV, salt and PBKDF2 round count. Saves run one at a time, because encryption is asynchronous. The test values for the code generator are in `tests/test.mjs`; QR fixtures are in `tests/fixtures/` (made with the Python `qrcode` package).

The phone's saved data lives in `localStorage["appshelf.data.v1"]`, with the previous good copy in `appshelf.data.v1.prev`. Its shape is `{schema: 1, rev, apps, sources, reports, log, installed}`. Changes must be additive; data from 1.0.0 has no `installed` and must keep opening (there is a test for this).

## Making a release

1. Update apps or code. For an app update, change `ref` in `tools/bundles.json` to the new full commit, then review the diff upstream for new trackers, remote loads and licence changes.
2. Run `npm run build`. A patch that no longer matches exactly once stops the build; fix the pattern and record the reason.
3. Run `npm test` at least twice. A flaky result counts as a failure.
4. Update `CHANGELOG.md`: what was asked, what was wrong, what changed, and what was not verified.
5. Commit everything, including `apps/`, `media/`, `precache.json` and `sw.js`. Phones pick up the new store files through the new version stamp in `sw.js`. Downloaded apps show UPDATE when their bundle version changes.

## Lessons learned

1. The automatic check reads code; only phones prove anything. Keep the two kinds of evidence separate in the interface and the documents.
2. Search every file for trackers, not just the start page. Hextris had a second copy of Google Analytics in `js/initialization.js` and a Google Fonts link that a first search missed.
3. Check every font and image for its licence. Hextris shipped an unused font marked "All rights reserved", which is now excluded.
4. Keyboard-only games are useless on a phone. Tetris and Pac-Man passed the syntax check and were still left out.
5. Serve correct content types. SVG images do not render without `image/svg+xml`. The screenshot server sets the same types GitHub Pages does.
6. Updates must bypass the cache. Without the `?appshelf-dl=` rule, an update would fetch the old cached file and fail its own checksum.
7. Publish the new version before deleting the old one. An interrupted update then leaves a working app, not a broken one.
8. Do not ask the similar-name question on every edit. Ask only when the name is new or has changed. The tests found this the first time.
9. Measure the device; do not guess from its name. The store tests which syntax the browser can read, so a rating holds for browsers nobody listed.
10. The icons are original drawings. Emoji artwork from Apple, Google and others is copyrighted, so the Store hammer and wrench (`icons/`) and the Vault key (`apps-src/vault/icons/`) were drawn for the project.
11. Back must never leave the store.
12. After adding from a photo, redraw the list. Vault once saved a scanned account without showing it, because only the camera path returned to the list; the tests now add accounts from photos.
13. Run one save at a time when saving is asynchronous.
14. Keep one design system. Before 1.5 the store and Vault each had their own styles, and small differences crept in (two kinds of settings button, different background colours, different confirmation styles). They now share `ui/shelf.css`, and the tests compare the computed styles of the shared parts.
15. Never let a workflow push its own workflow files with the built-in token; GitHub refuses. The unpacking workflow skips them unless `UNZIP_TOKEN` is set. With encryption, two quick changes could otherwise both start from the same old copy. Pages opened directly have no history to go back to, so Back goes to the tab instead.

## Not verified

Nothing has been tried on a real iPhone or Android device. The suite has been run in Chromium; GitHub also runs it in WebKit and Firefox, but those results had not been seen at release. In particular, nobody has yet confirmed on iOS 12 how Add to Home Screen behaves from inside a home-screen App Shelf, or whether downloaded apps run there. The first real-device reports should cover App Shelf itself.
