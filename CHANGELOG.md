# Changelog

## 1.11.0 (2026-11-30)

Requested: a new password manager built on KeePass to replace KeeWeb, which the publisher judged unfit for use; the whole project updated to the house language standards, not piecemeal; and the GitHub description and documents rewritten around Resole and its functions, with screenshots, rather than around Vault.

What was wrong: KeeWeb, even after the 1.9 redesign, remained a desktop program squeezed onto a phone, slow to start and crowded, at 1.8 MB. The README opened with the store but then gave Vault a section of its own, its largest picture and most of its length, so that a visitor could take Resole for an authenticator.

Changes: Passwords, a new Resole app, replaces KeeWeb. It creates KeePass files and opens existing ones (KDBX 3 and 4, with a key file if one is used, or pasted as text where a browser cannot choose files), so the same file works in KeePass, KeePassXC, KeePassDX and Strongbox. New files are KDBX 4 with AES-256 and Argon2id at 16 MiB and four passes. The file is stored only in encrypted form, in both localStorage and IndexedDB, with the previous save kept, and is decrypted only in memory while unlocked; Passwords locks itself after five minutes without use, by default, and when the file changes in another window. New entries start with a generated 20-character password, a tap copies a username or password, each edit keeps the earlier version in the file's history, deleted entries go to the Recycle Bin, and the change log records every change without naming entries. Opening another file sets the current one aside, listed on the Export page for saving or copying, and stops if it cannot. The download is 408 KB. It uses kdbxweb 2.1.1 and argon2-browser 1.18.0, both MIT and unchanged, whose licences and those of the libraries inside them are recorded. KeeWeb was withdrawn, and anyone who downloaded it keeps it under Downloaded Apps; a file exported from KeeWeb opens in Passwords.

The README was rewritten around the store: what it does, on which devices, and how, with eight screenshots of its own screens (Today, Apps, an app's page, Downloaded Apps, the home-screen icon, a website shortcut, Updates and Settings) and one on a computer, and then a shorter section giving Passwords, Notes and Vault equal treatment, each with a screenshot. `tools/readme-images.mjs` takes all of them from the built store with neutral sample data. The build can now run steps before an app's screenshot, so the store shows Passwords unlocked with a sample file rather than its lock screen. The user manual gains a section on Passwords and its later sections are renumbered; the legal, privacy and security pages, the contribution rules, the maintenance guide, the issue forms and the generated notices were updated; leftover licence files and icons of withdrawn apps were removed; and the store shows version 1.11.

Verification: the suite was run twice in Chromium. Its Passwords checks create a file and confirm its KeePass signature and that the main password is never stored; refuse a short and a wrong main password; add, edit, lock, unlock after a reload, move to the Recycle Bin and restore; open a file made by another program (pykeepass) while keeping the earlier file; copy a password; recover the file from IndexedDB after localStorage is cleared; and, with pykeepass, confirm that a file saved by Passwords opens elsewhere with every entry and that a new file has the settings above. Layout was checked at 320 and 390 pixels, and the screens in screenshots.

Verification limits: nothing has been tried on a real device, so how long an older phone takes to unlock a file is not known. Passwords was not tried with files from KeePass, KeePassXC or Strongbox themselves, only with one made by pykeepass, which writes the same format. The suite was not run in WebKit or Firefox here.

## 1.10.1 (2026-11-30)

Reported: the labels GET and OPEN sat towards the left of their buttons instead of in the middle.

What was wrong: on an app's page the button area is aligned to the left, and the pill inherited that alignment, so a short label such as GET left empty space on its right.

Changes: every pill now centres its label whatever surrounds it, and a test measures that the label is centred.

Verification limits: the suite was run in Chromium; nothing has been tried on a real device.

## 1.10.0 (2026-11-30)

Reported: things were still inconsistent and not locked in place across screens. The GET button jumped when it became OPEN, because the download size shown under GET disappeared, and the Delete button beside OPEN sat out of line. The bar of an open app used the words Done and Home Screen, which pushed its title off centre. The redesigned apps were still far from their commercial counterparts; TiddlyWiki in particular should look and feel like a notes app, not a set of boxes. miniPaint served no purpose and should go.

Changes:
- The button on an app's page, and in every list, keeps a fixed place: the line under it is always present, showing the download size in every state, so GET, OPEN, UPDATE and the download ring occupy the same position, with Delete aligned beside OPEN. The tests compare the button's position before and after a download.
- The bar of an open app shows a back arrow on the left and a house, for adding the app to the home screen, on the right, both as icons of the same size, so the title stays centred.
- Notes, a new Resole app, replaces TiddlyWiki. Written in the manner of a phone's notes app, it lists notes newest first, with the first line as the title and a preview beneath, pinned notes above the rest and a search field, and its editor saves as you type. Deleted notes can be restored, every change is recorded, notes are kept in two places in the browser like Vault's accounts, and backups can be exported and imported. TiddlyWiki, however restyled, still worked as a wiki rather than a notes app.
- miniPaint was removed. Anyone who downloaded TiddlyWiki or miniPaint keeps it under Downloaded Apps.
- The README, user manual (which gains a section on Notes), legal, privacy and security pages, maintenance guide and generated notices were updated, and the store shows version 1.10.

Verification limits: the suite was run in Chromium, and Notes, the app page and the open app's bar were inspected in screenshots in light and dark mode. Nothing has been tried on a real device.

## 1.9.0 (2026-11-30)

Requested: by the Resole makeover the publisher meant a complete redesign of each outside app's interface, as Vault was built, not new icons alone; KeeWeb in particular should look as simple and clean as the best commercial password managers; games, and anything that must stay in its authors' form, should be exceptions; Chokka (chokka.app) should be added; more essential, very light, reliable and well-regarded free and open-source apps should be added, redesigned where they look dated; LocalSend should replace the online file-sharing app; everything must stay within the law; and the whole project, GitHub descriptions included, should be updated to the house standards.

What was wrong: the 1.8 makeover changed little beyond icons, fonts and a few colours, so KeeWeb and TiddlyWiki kept their dated, cramped look, while 2048 and Hextris, whose design belongs to their authors, had been restyled.

Changes:
- KeeWeb was redesigned as a clean, quiet password manager: a light grey page and white list, rows with rounded icon tiles and clear titles, a rounded search field and round action buttons, a large title over the entry's fields grouped in a rounded card, and a plain footer, following the device's light or dark setting. The design is Resole's own and copies no commercial product's branding. TiddlyWiki now shows its notes as rounded cards, with clearer type, rounded fields, a segmented control for the sidebar tabs, and form tables that stack on narrow screens.
- Two essential apps were added, both redesigned and given Resole icons: PDF.js 2.10.377, Mozilla's PDF reader, chosen because it is the newest release whose code Safari 12 can read, and miniPaint, an image editor with layers, tools and filters. PDF.js is pinned to its release archive by checksum, a new capability of the build; its sample document is left out, and the viewer says how to open one.
- 2048 and Hextris keep their authors' design and icons. Hextris keeps only a small style sheet that hides its buttons for posting to Facebook and Twitter.
- LocalSend's web version replaces PairDrop, with a note that the LocalSend app sends files on a local network with no internet. Chokka was added as an online-only entry at the request of the store's publisher. Because it publishes no licence or source code, its page and entry say that it is not known to be open source and that Resole cannot check it, and the contribution rules name this exception.
- The README, user manual, contribution rules, legal, privacy and security pages, maintenance guide and generated notices were updated for these changes, and the store shows version 1.9.

Verification limits: the test suite was run in Chromium, and the redesigned apps were inspected in screenshots at phone and computer widths, KeeWeb also in dark mode, with its demonstration file open. Nothing has been tried on a real device. LocalSend's web version and Chokka are outside websites; whether Chokka suits the store's rules on tracking could not be checked, because its code is not published.

## 1.8.1 (2026-11-30)

Requested: bring every description and document published on GitHub into line with the house standards.

What was wrong: several documents still read as lists of fragments rather than continuous prose; the issue forms suggested an iPhone 5s, an iOS version field and GAuth; the store's own list still described itself as being for older phones and carried app notes about iOS 12; the package description did the same; and parts of the maintenance guide described the data and the compatibility profiles as they stood before 1.8.

Changes: the README, user manual, contribution rules, code of conduct, security, privacy and legal pages and the maintenance guide were revised throughout into continuous Canadian English prose, keeping numbered steps and reference rules only where a reader follows or cites them, and each was checked against the software as it now stands. The three issue forms and the pull-request template ask for the device, system version and browser in general terms and reflect the current rules. The list's description and the notes for Vault, KeeWeb, TiddlyWiki, PairDrop, 2048 and Hextris no longer name one old system and mention each app's makeover, and the package description matches the README. A test now checks the list's text as well as the pages.

Verification limits: the test suite was run again in Chromium. The documents were read against the code and the screens, not against a real device.

## 1.8.0 (2026-11-30)

Reported and requested: the interface was still not uniform, with text scattered and badly aligned, Back labels cut short, and the tab bar losing its icons after a refresh; there was no way to delete an app beside Open, nor a list of downloaded apps in Settings; on-screen text referred to iOS 12 throughout instead of adapting to the device; the writing standards were not kept everywhere; layout should follow strict, uniform rules, with fluid type in the Utopia manner, so that nothing breaks, overlaps or is cut off on any screen; Vault on an iPhone 5s did not keep its accounts; the outside apps should receive the same makeover as Vault, with white-on-black icons; readers should be able to choose the names and colours shown on their home screen; any link should become a home-screen app, as Hermit does; and advertising and tracker blocking such as Brave's should be built in. Asked in reply, the reader chose a Resole skin rather than rewrites for the outside apps, the withdrawal of GAuth, website shortcuts that open in the browser, and confirmed that Vault's failure on the iPhone 5s happened without Private Browsing.

What was wrong: the tab icons were drawn only when a tab was chosen, so a page opened directly or refreshed showed bare labels. Back labels were simply cut off when the title left them too little room. Information and licence rows set long values against the right edge, which left ragged, scattered text. The app page listed ratings for three named groups of devices, including "Older iPhone (iOS 12)", and the backup and report pages assumed Safari 12. Vault kept its accounts only in localStorage, so a browser that refused or emptied it lost them.

Changes:
- Layout rules that hold everywhere: in any row only text gives way, while icons, buttons and switches keep their size; long words break rather than overflow; a label and value that do not fit side by side are stacked; a Back label that does not fit becomes Back and then the chevron alone, measured to the fraction of a pixel. Type sizes are fluid tokens that grow evenly from a 320-pixel screen to a 1240-pixel one and follow the reader's own text-size setting, written without `clamp()` so that Safari 12 can read them. The tab icons are drawn as soon as the store opens.
- Downloaded apps: a round Delete button with a cross sits beside Open on each app's page, and Settings has a Downloaded Apps list with Open and Delete beside every app, including apps no longer offered by any list. Tapping an app there lets the reader choose the name and icon it shows on the home screen: the app's own icon, or one of fifty symbols on one of nine colours. The choice is written over the app's start page and manifest in a separate cache, which the service worker serves first; the downloaded files and their checksums are untouched.
- Website shortcuts, under Settings: any website gets its own name, colour and symbol, and a page from which it is added to the home screen; opened from there, it goes straight to the website. Each shortcut is described entirely by its own address, so it works in any browser. A web page cannot block advertising or trackers on another site, because only a browser can, so the page says so and names, for the device in use, a browser or content blocker that does. Shortcuts are logged and included in backups.
- Vault keeps every account in IndexedDB as well as localStorage. If localStorage is refused, IndexedDB becomes the store; if the browser empties localStorage, the accounts are restored from IndexedDB and Vault says so; if both are refused, Vault says so on its first screen and gives the setting to change for the device in use. Vault also asks the browser to keep its data permanently where that is possible. Vault is now version 1.3.
- The Resole makeover of KeeWeb, TiddlyWiki, 2048 and Hextris: a white Framework7 symbol on black for each home-screen icon (a lock, a book, a numbered square and a hexagon; PairDrop's listing has a paper aeroplane), a manifest that uses it, and a skin giving each app Resole's type, colours and buttons where the app allows. Hextris's buttons for sharing on Facebook and Twitter are hidden, and its App Store banner removed. KeeWeb's content security policy was widened by one entry so that it accepts style sheets from its own folder. Every change is listed in each app's notice.
- GAuth was withdrawn, because Vault does the same work. Anyone who downloaded it keeps it, under Downloaded Apps.
- Wording: the app page now rates the app for the device in use only, in plain words, and names any missing feature in plain words instead of programming terms; the backup page offers Save as File only where the browser can save files; the report form fills in the device and system version for the reader to check; the camera message in Vault mentions iPhones only on an iPhone. The documents were revised to match, without fixing on one system.
- Tests: every screen, at 320, 360, 390, 768 and 1280 pixels and again with text at 150 per cent, is checked for sideways scrolling, text cut off without an ellipsis, overlapping parts of a row, Back labels cut short and small tap targets; new checks cover Delete beside Open, the Downloaded Apps list, home-screen names and icons, apps no longer listed, website shortcuts (including going straight to the website from the home screen), Vault with localStorage refused, with all storage refused and with localStorage emptied, and on-screen wording.

Verification limits: the suite was run in Chromium only, and the new screens were inspected in screenshots in light and dark mode. Nothing has been tried on a real device. In particular it is not confirmed that an iPhone accepts a shortcut's drawn icon, how an iPhone opens a shortcut's website from the home screen, that Android installs each shortcut as its own app, or that the IndexedDB copy cures the fault seen on the iPhone 5s, whose cause could not be observed from here.

## 1.7.1 (2026-11-30)

Reported: on a phone, 1.7.0 looked worse than before. The settings button was a blank white pill, the search page showed a magnifying glass filling the screen, the Discover list had no icons, and a second bar repeating the page name sat permanently under every large title.

What was wrong: the phone was running the new page with the stylesheet from 1.6. When the service worker installed the new version, it copied the store's files through the browser's ordinary web cache, which GitHub Pages allows to keep a file for ten minutes, so it stored a fresh page beside the stale stylesheet and went on serving that pair. The new page's buttons, icons and compact bar have no rules in the old stylesheet, so they fell back to the browser's defaults. The fault was reproduced in Chromium by publishing a new version while the web cache still held the old stylesheet: the 1.7.0 service worker stored the old file.

Changes:
- The service worker now fetches every file of a new version past the web cache and abandons the whole install if any file fails, so one version's files are never mixed with another's.
- The store's links to its stylesheet and icon script carry a hash of each file's contents, written by the build, so a browser cannot pair a new page with an old copy of either even without the service worker.
- Icons carry their own size, so if a stylesheet is ever missing they stay the size of the text instead of filling the screen.
- Tests: the links must carry the current hashes, the service worker must not use the web cache when installing, and icons must stay text-sized with no stylesheet.

Verification limits: the stale-cache fault and its correction were reproduced in Chromium only. Phones that already hold the mixed copy pick up the correction when the store next finds the new version, which may take one or two openings with a connection. Nothing has been tried on a real device.

## 1.7.0 (2026-11-30)

Requested: correct the basic faults in the interface with something very light that looks like native iOS, with a full set of icons, free and open source and clear of legal problems. The faults named were spacing and alignment, text cut off or wrapping, navigation that felt wrong, missing icons, a settings button that looked like a light-mode switch, and a generally clumsy feel.

What was wrong: the icons were drawn by hand for the project, and the settings gear, a circle with eight short rays, read as a sun. Measurements had drifted from iOS in several places, so bars, titles and cells sat at slightly wrong heights and spacings. The information strip on an app's page was a sideways scroller whose cells cut words short ("Works offli"). App-row subtitles wrapped onto extra lines. Back was a text arrow, pages changed with no movement, and returning to a page always put you back at its top.

Changes:
- Icons. Every interface icon now comes from Framework7 Icons 5.0.5 (MIT, copyright 2016 Vladimir Kharlampidi), an iOS-style set; 66 of its icons are kept in `vendor/framework7-icons/` with the licence, and `tools/icons.mjs` turns them into `ui/icons.js`, which draws them as inline SVG in the current text colour, offline. The settings button is the Framework7 gear. The selected tab shows the filled form of its icon. Back carries a chevron, list rows carry chevrons, and settings rows and the Discover categories carry coloured icon tiles. Apple's SF Symbols were not used, because Apple's licence confines them to Apple's platforms.
- Resole UI rewritten to iOS measurements: a 44-point navigation bar with a centred title that shortens with an ellipsis, 34-point large titles, a 49-point tab bar, inset grouped lists with hairline separators set in from the left edge (further when a row has an icon), 17-point body text, iOS switches, checkmark choices, action sheets and a pill-shaped notice. Title-row buttons are plain tinted icons, not grey circles. Accent and secondary text colours were darkened slightly so that small text meets the WCAG AA contrast ratio in light and dark mode.
- Text. App names and subtitles stay on one line and end in an ellipsis when too long. The information strip is now two rows of three (two columns on screens under 360 pixels), so nothing is cut off; it gained an Offline cell. On screens under 360 pixels, app icons are slightly smaller so names have more room.
- Navigation. Pages slide in from the right when opened and back to the left when closed, and a page returned to opens where it was left. When a large title scrolls out of sight, a compact bar keeps the page name at the top. The same applies in Vault, which is now version 1.2.
- Small corrections: a paragraph on the Home Screen page had no style; Vault's Import row no longer wraps its value onto a second line.
- Tests: every icon the store or Vault names must exist in the set, no hand-drawn icons or text arrows may remain, the Framework7 licence must ship with Vault and the icons must be cached for offline use; the slide directions, scroll memory and compact title are checked; the uniformity comparison now covers the icon buttons, Back button and icon tiles; layout checks wait for a page to finish sliding in. A field's whole labelled row now counts as its tap target, as in iOS forms.

Verification limits: the full suite was run in Chromium, and the pages were inspected in screenshots at 320 pixels (light) and 390 pixels (dark). Nothing has been tried on a real device, and WebKit and Firefox results have not been seen; Safari 12's handling of the slide animation and the blurred bars in particular is unconfirmed.

## 1.6.0 (2026-11-30)

Requested: rename the project, formerly App Shelf, to Resole throughout, keeping to the house writing standards.

Changes:
- The project, its documents, on-screen text, licence notices, build output and package are now called Resole. The design system is Resole UI (`ui/resole.css`, copied into Vault as `resole.css`). Each bundled app's change notice is now `RESOLE-NOTICE.txt`, and release zips unpack from a folder named `resole/`.
- The home-screen label remains Store, and Vault keeps its name and icon.
- Storage names inside the browser (such as `appshelf.data.v1` and the `appshelf-app-` caches) were deliberately left unchanged, so data saved before the rename still opens. A comment in `index.html` records why.
- Wording: the report section is now "Reports from Real Devices", the empty-report message no longer urges the reader, and the remaining references to a phone where any device is meant were corrected. Earlier entries in this changelog keep the name the project had at the time.

Verification limits: the full test suite was run again in Chromium; nothing has been tried on a real device.

## 1.5.0 (2026-11-30)

Requested: a pristine, uniform interface across the whole project, including Vault, rather than patchwork that has to be fixed page by page; the writing standards maintained throughout; and a GitHub workflow that unpacks any uploaded zip automatically.

What was wrong: the store and Vault each had their own styles. Their backgrounds, navigation bars, settings buttons (a person icon in the store, a word in Vault), section headings, buttons and confirmations differed, and a few pages carried styles of their own.

Changes:
- Shelf UI (`ui/shelf.css`), one design system for the whole project. Every colour, size and spacing is a token defined once, with a dark-mode set. There is one set of components: navigation bar, large title with round buttons, sections, grouped lists and cells, fields, toggles, buttons, pill buttons, timer rings, messages, empty states, action sheet, toast and app icons. The store and Vault were rebuilt from these components and contain no styles of their own; Vault ships the identical file.
- Uniform behaviour. Settings is a gear in both apps, in the same place. Both use the same navigation bar with Back on the left, and every destructive action (deleting a download, removing an app, deleting an account, turning off the passcode) confirms in the same action sheet. Settings pages share one layout, with section labels, cells, values and footnotes. Store Settings, formerly Account, was renamed and regrouped to match Vault's.
- Vault's list page uses the same title row as the store, with a pencil for editing, a gear and a plus sign. Its lock screen uses the shared icon and field. Vault is now version 1.1.
- Language. Every button label uses Title Case, and messages use sentence case. On-screen text uses typographic apostrophes. Remaining uses of "phone" that meant any device became "device". App descriptions now follow one grammatical form, and subtitles are noun phrases. Wording was made plainer in several messages.
- Automatic unpacking. `.github/workflows/unzip.yml`, with the logic in `tools/unpack_zip.py`, unpacks a zip uploaded to the top of the repository, removes the zip and asks GitHub Pages to rebuild. It refuses unsafe zips whole, never deletes files, and skips changed workflow files unless an `UNZIP_TOKEN` secret allows it to change them.
- Tests: Shelf UI keeps colours to tokens; neither app has styles of its own; Vault ships the same Shelf UI file; computed styles of thirteen shared parts match between the store and Vault; and unpacking handles a nested folder, workflow files, a path that escapes the repository and a symbolic link.

Verification limits: 310 checks pass in Chromium. The unpacking script was tested locally with crafted zips; the workflow itself has not yet run on GitHub. WebKit and Firefox runs had not been seen at release. Nothing has been tried on a real device.

## 1.4.0 (2026-11-30)

Requested: a better authenticator, built on reliable open-source work, designed like a native iOS app, extremely clean, with one-tap copying, nothing overlapping, and as simple as Google Authenticator; named Vault, with a white key on black as its icon; descriptions, images and documents updated to match, and the user's writing standards applied throughout.

Added Vault, App Shelf's own authenticator, in `apps-src/vault/` and packaged like any other app.
- One tap on an account copies its code, and Copied appears only when the copy succeeded. Codes are grouped in threes, with a timer ring that turns orange in the last five seconds. Long names wrap without ever touching the timer; the tests check this at five screen widths.
- Accounts are added by camera, by photo of a QR code or by setup key. Vault reads otpauth setup links, Google Authenticator transfer codes, Aegis and 2FAS plain exports and its own backups. It writes encrypted or plain Vault backups, Aegis exports and setup links.
- Time-based and counter-based codes; 6, 7 or 8 digits; 30 or 60 seconds; SHA-1, SHA-256 or SHA-512, all checked against the RFC 4226 and RFC 6238 test values.
- An optional passcode encrypts everything with AES-256-GCM behind PBKDF2-SHA-256. It locks automatically, and a growing wait after wrong tries survives a reload.
- Duplicate keys are refused and similar names questioned. Deleted accounts can be restored. Every change is recorded with an optional reason. Saves are all-or-nothing and run one at a time, and damaged data falls back to the last good copy.
- The design follows Aegis, which is open source, but no code was taken from it: Aegis is an Android program in Java and cannot run in a browser. The QR reader is jsQR 1.4.0 (Apache-2.0), unchanged.
- The icon is an original drawing of an old key, white on black, rather than emoji artwork, which is copyrighted.

Store changes: Vault leads the Today page and the Apps tab. The build can now package apps kept in this repository, and can seed placeholder data for screenshots. The store's own list may point to apps beside it (`apps/vault/`).

Writing: the documents were revised to the project's Canadian English and plain-prose standard. Decorative bold was removed, and the README's lists of claims were turned into paragraphs. Trademark notices now cover Google Authenticator, and Aegis and 2FAS are named as projects.

Bug found by the tests and fixed before release: adding an account from a photo saved it but did not redraw the list.

Verification limits: 280 checks pass in Chromium, in two consecutive runs. WebKit and Firefox runs are set up on GitHub but had not been seen at release. Vault has not been tried on a real iPhone or Android device, and its camera scanning could not be tested here (QR photos were). The project's own legal reading is not legal advice.

## 1.3.0 (2026-11-30)

Requested: make the store work on every kind of device (iOS, Android, Linux and others), with a white hammer-and-wrench icon on black and the home-screen label "Store".

Changes:
- Ratings for every device. The checker now rates each app for three groups: older iPhones (iOS 12, Safari 12), older Android (Chrome 95, the last version for Android 5), and current phones and computers. It also records the newest syntax each app needs and which newer browser features it uses.
- Ratings for this device. The store measures what the browser in hand can read and compares it with each app's needs. Apps that cannot start are marked "Not for this device", sorted last, and warned about before download.
- Installing on any device. Chrome, Edge and Samsung Internet get a real Install Store button. iPhone, Android, Firefox and computers get the right steps for their browser, both for the store and for downloaded apps.
- Tablets and computers. Two columns of apps from 760 px wide; from 1000 px, the tabs move to a sidebar. Keyboard focus is shown, Enter works on every button, and Escape closes a running app.
- Branding. The home-screen label is "Store". The new icon is a white hammer and wrench on black, drawn for the project rather than copied from an emoji set (emoji artwork is copyrighted), with a maskable version for Android.
- Wording. "This phone" became "this device" throughout. Device reports accept any device and system version.
- Tests and automation. The suite adds tablet and desktop widths, simulated older browsers, the install prompt, the keyboard, the desktop sidebar and the branding. GitHub runs it in Chromium, WebKit (Safari's engine) and Firefox.
- Documentation. The manual has steps for iPhone, Android and computers, and for running offline from a computer. Security notes the Android versions that no longer get Chrome updates. The trademark notices cover the platforms named.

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
