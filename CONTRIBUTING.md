# Contributing to Resole

The most valuable contribution to Resole needs no code: try an app on a real device and send a report from the store (Write a Report, then Send). App suggestions can be made from the store (Suggest for a Shared List) or through the "Suggest an app" issue form, and faults through the "Bug report" form, giving the device, its system version, the browser and what was done. Code and documentation come through pull requests, under the rules below. Everyone taking part agrees to the [code of conduct](CODE_OF_CONDUCT.md).

## Rules for apps in the store

An app is added only if it meets every rule. The reviewer records in the pull request how each was checked.

1. Free and open source. The app carries a licence approved by the Open Source Initiative or the Free Software Foundation that allows redistribution and modification, such as MIT, BSD, Apache-2.0, GPL or MPL. Fonts under the SIL Open Font Licence are acceptable. "Free to use", "personal use only", "all rights reserved" or no licence at all keeps the app, or that file, out. The one exception is a website that the store's publisher chooses to list, such as Chokka: it is listed online only, never downloaded or changed, marked in the store as not known to be open source, and its entry says that Resole cannot check it.
2. Every file accounted for. Each part, including bundled libraries, fonts and images, has a known licence and copyright line, recorded under `components` in `tools/bundles.json`. Files with unclear rights are left out through `exclude`, as Hextris's unused "Lovelo" font was.
3. The licence travels with the app. Full licence texts go into the app's `LICENCES` folder through `addFiles`. GPL apps also name their exact source commit, which the build writes into the notice.
4. No tracking, advertising or remote code. Analytics, advertising, tracking pixels, beacons, and code or fonts loaded from other sites are removed by documented patches, or the app is refused. Features the user switches on, such as cloud synchronization, are allowed and described in the app's notes.
5. It passes the compatibility check. `node tools/check.mjs` records what the app's code needs, and the build tests that record against the oldest browsers still in use (Safari 12 and Chrome 95) and against current ones. The app must not be rated "will not run" for current devices. An app that cannot run on older devices may still be listed, because the store measures each reader's browser and warns before a download that would not start. A missing feature is allowed, with its effect explained in the notes.
6. It works by touch. Apps controlled only by a keyboard stay out, because most phones and tablets have none; Tetris and Pac-Man clones were left out for this reason.
7. No borrowed names or trademarks. No clones named after trademarked products, and no third-party logos or store badges in the bundle; these are removed by patch. Apps are described by what they do, and other products are named only where needed to explain.
8. Pinned and reproducible. The app is pinned to a full 40-character commit hash, never a branch name, and the build must reproduce the same files.
9. An honest description. The summary says what the app does. The notes say what does not work, what leaves the device, and anything Resole changed. Nothing is described as tested on a device unless someone has done so.
10. Nothing harmful, and nothing illegal to distribute in the country of the store's publisher.

Apps written for Resole, such as Passwords, Notes and Vault, live in `apps-src/<id>/` and are packaged by the same build, with `"local"` in place of a repository and commit in `tools/bundles.json`. The rules for apps apply to them in full, as do the rules for code below.

## Adding an app

A maintainer adding an app works through these steps in order.

1. Run `node tools/check.mjs <live address>` and read the result.
2. Clone the app's repository at the commit to be pinned, read its licence and the header of every bundled library, and search for trackers and remote addresses with `grep -rniE "analytics|gtag|adsbygoogle|doubleclick|fonts.googleapis|//[a-z0-9.-]+\.(com|net|io)/" .`
3. Add an entry to `tools/bundles.json` (repo, ref, entry, exclude, patches, components, addFiles) and one to `catalogue.json` (id, name, subtitle, provider, url, source, licence, category, kind, summary, notes).
4. Redesign the app in Resole's manner, unless it is a game or its look is part of its authors' work, in which case it keeps its original design and icons. Choose a Framework7 symbol for its icon in `tools/app-icons.json` and run `node tools/app-icons.mjs`; write `skins/<id>.css`, a complete redesign that uses Resole's palette, type, spacing and rounded controls, follows the device's light or dark setting where the app allows, and never removes a feature or copies another product's branding; and add `"makeover": { "symbol": "…" }` to the app's entry in `tools/bundles.json`, with a "Resole skin and icon" component. Check the result in screenshots at phone and computer widths, in light and dark mode. If the app's content security policy blocks its own style sheets, add `"cspStyleSelf": true` and say so in the pull request. An app published only as a release archive is pinned with `"archive"` and its `"sha256"` instead of a commit.
5. Run `npm run build`, then `npm test`. The tests fail if the app requests another site when it opens, or if any file differs from its checksum.
6. Open a pull request using the template, saying what was checked and what could not be.

## Rules for code

The store (`index.html`), the service worker (`sw.js`), Notes, Vault and the shared files in `ui/` stay in ES5, which the tests enforce, with no framework, build step, or anything loaded from another site. Passwords' own code is ES5 too, but the KeePass libraries it carries, kdbxweb and argon2-browser, are ES2015 and WebAssembly, which Safari 12 reads; a library is added to one of Resole's own apps only when it is open source, pinned, unchanged and essential.

There is one design system. All styling lives in `ui/resole.css`; pages contain no `<style>` blocks and no `style` attributes; colours, sizes and spacing are tokens defined once at the top of that file; and a new screen is built from the existing components (bar, title row, group and cell, field, switch, checkmark choice, button, pill button, message, action sheet, toast) before any new one is added. Measurements follow iOS: a 44-point bar, 34-point large titles, a 49-point tab bar, inset grouped lists and 17-point body text. Type sizes are fluid tokens that grow evenly from a 320-pixel screen to a 1240-pixel one and follow the reader's own text-size setting, so no font size is set in pixels outside the tokens. Icons come only from Framework7 Icons, through `resoleIcon(name)`; to add one, copy its SVG from the Framework7 Icons release into `vendor/framework7-icons/svg/` and run `node tools/icons.mjs`. Hand-drawn interface icons and Apple's SF Symbols are not accepted. Destructive actions always confirm with the action sheet.

Layout follows rules that hold everywhere, so that nothing needs checking page by page. In a row, only text may shrink; icons, buttons and switches keep their size. Text wraps, and only names and subtitles in lists may end in an ellipsis. A label and value that do not fit side by side are stacked, using the `stack` cell. A Back label too long for the bar becomes "Back", then the chevron alone (`resoleFit`). The tests check every screen at 320, 360, 390, 768 and 1280 pixels, and again with text at 150 per cent, for sideways scrolling, text cut off without an ellipsis, overlapping parts of a row, Back labels cut short and tap targets under 44 pixels; they also compare the store with Vault.

The user's data comes first: writes are all-or-nothing, nothing is deleted outright, every change is recorded in the log, and nothing is overwritten on import. New fields are additive, and old saved data must keep opening. Every change comes with a test that would have caught the problem, and a pull request says which checks were run and which were not; untested code is never described as working.

All text shown to users, and all documentation, is in Canadian English. Button labels use Title Case and other text uses sentence case. Text adapts to the reader's device and names no one system unless the step genuinely differs on it.

By contributing, you agree that your contribution to Resole's own code is released under the MIT licence in [LICENSE](LICENSE).
