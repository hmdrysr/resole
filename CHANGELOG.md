# Changelog

## 1.3.0 (2026-11-30)

Requested: make the store work on every kind of device (iOS, Android, Linux and others), with a white hammer-and-wrench icon on black and the home-screen label "Store".

Changes:
- **Ratings for every device.** The checker now rates each app for three groups: older iPhones (iOS 12, Safari 12), older Android (Chrome 95, the last version for Android 5), and current phones and computers. It also records the newest syntax each app needs and which newer browser features it uses.
- **Ratings for this device.** The store measures what the browser in hand can read and compares it with each app's needs. Apps that cannot start are marked "Not for this device", sorted last, and warned about before download.
- **Installing on any device.** Chrome, Edge and Samsung Internet get a real Install Store button. iPhone, Android, Firefox and computers get the right steps for their browser, both for the store and for downloaded apps.
- **Tablets and computers.** Two columns of apps from 760 px wide; from 1000 px, the tabs move to a sidebar. Keyboard focus is shown, Enter works on every button, and Escape closes a running app.
- **Branding.** The home-screen label is "Store". The new icon is a white hammer and wrench on black, drawn for the project rather than copied from an emoji set (emoji artwork is copyrighted), with a maskable version for Android.
- **Wording.** "This phone" became "this device" throughout. Device reports accept any device and system version.
- **Tests and automation.** The suite adds tablet and desktop widths, simulated older browsers, the install prompt, the keyboard, the desktop sidebar and the branding. GitHub runs it in Chromium, WebKit (Safari's engine) and Firefox.
- **Documentation.** The manual has steps for iPhone, Android and computers, and for running offline from a computer. Security notes the Android versions that no longer get Chrome updates. The trademark notices cover the platforms named.

Verification limits: the suite ran in Chromium only (233 checks passing). WebKit and Firefox runs are set up on GitHub but had not been seen at release, so they do not yet block. Nothing has been tried on a real device.

## 1.2.0 (2026-11-30)

Requested: make the project ready to publish on GitHub, with descriptions, credits, a user manual, safety practices and rules, and full legal compliance.

Found during the legal audit and fixed:
- Hextris still loaded a font from Google's servers and contained a second copy of Google Analytics in `js/initialization.js`. Both are now removed by documented patches.
- Hextris included an unused font marked "All rights reserved" (Lovelo), and two other unused fonts. All three are now excluded.
- Hextris carried Google Play and Apple App Store badge artwork. It is now removed.
- GAuth and KeeWeb did not carry their licence texts in their published files, and several bundled libraries (jQuery, jQuery Mobile, jsSHA, FileSaver.js, Hammer.js, JavaScript Cookie, JSONfn, Keypress, SweetAlert, RRSSB, Font Awesome, Exo 2, Clear Sans) had no notice beside them. Every app now ships `THIRD-PARTY-NOTICES.txt` and a `LICENCES` folder, generated from `tools/bundles.json`.
- Modified GPL apps now carry the modification date, as GPL-3.0 section 5 asks.
- The build's screenshot server sent no content types, so SVG images appeared broken in screenshots. Fixed.

Added:
- MIT licence for App Shelf's own code (copyright Hamid Yasir & Co.), `THIRD-PARTY-NOTICES.md`, `LEGAL.md`, `PRIVACY.md`, `SECURITY.md`, `USER-MANUAL.md`, `CONTRIBUTING.md` (including the ten rules for apps), `CODE_OF_CONDUCT.md` and `docs/MAINTAINING.md`.
- GitHub issue forms (device report, app suggestion, bug report), a pull-request template, an automatic test workflow, and `.nojekyll` for GitHub Pages.
- In the app: a Licences, Credits and Privacy screen under Account. When the store runs on GitHub Pages and no suggestion page is set, Suggest and Report find the repository's issue form automatically.
- Tests: no bundled app may request another site when it opens; every app ships its notices; every document exists and its links resolve.

Wording: "Two-factor codes, no App Store needed" became "Two-factor codes on an older phone", and other app names are no longer used in descriptions where a plain description works.

Verification limits: tested in Chromium, not on a real iPhone. The legal review is the project's own reading of each licence, not advice from a lawyer.

## 1.1.0 (2026-11-30)

Requested: the store should work fully offline and look and behave like a regular app store.

What was wrong with 1.0.0: only the store page worked offline. Every listed app opened from its own website, so nothing could run without a connection, and the layout was a plain list rather than a store.

Changes:
- Apps can now be downloaded. Get stores an app's files on the phone, checking each one against a SHA-256 recorded at build time. Open runs the app inside App Shelf. The app also works offline from its own home-screen icon. Updates, repair and deletion are included, and every step is logged.
- New store layout: Today stories, Games, Apps, Updates (with a badge and Update All) and Search (with Discover), plus app pages with icon, Get button, information strip, screenshots, reports and an information section. Settings moved to Account.
- `tools/build.mjs` bundles apps at pinned commits with recorded patches and notices, takes screenshots, and stamps the offline version.
- Added 2048 and Hextris. Hextris was patched to remove ads, analytics, a score beacon and a remote script. Tetris and Pac-Man were checked and left out because they are keyboard only.
- Screenshots and icons are kept offline with the store.
- Data from 1.0.0 opens unchanged. The new `installed` field is added on first save.

Rollback: 1.0.0 opens 1.1.0 data, because it ignores the extra field, but it cannot use downloads; their files stay in the browser until deleted.

Verification limits: tested in Chromium, not on a real iPhone. Behaviour of Add to Home Screen from inside a home-screen App Shelf on iOS 12 is unknown.

## 1.0.0 (2026-11-30)

First version: a catalogue of web apps checked for Safari 12, with apps added on the phone, suggestions, independent lists, device reports, a backup, a change log and soft removal.
