# Contributing to Resole

Thank you for helping keep older phones useful. The most valuable contribution needs no code: try an app on a real old phone and send a report from the app (Write a Report, then Send).

Everyone taking part agrees to the [code of conduct](CODE_OF_CONDUCT.md).

## Ways to help

- Device reports through the app, or the "Device report" issue form.
- App suggestions through the app (Suggest for a Shared List) or the "Suggest an app" issue form.
- Bug reports through the "Bug report" form. Include the phone, the iOS version and what you did.
- Code and documentation through pull requests, following the rules below.

## Rules for apps in the store

An app is added only if every rule is met. The reviewer records how each was checked in the pull request.

1. Free and open source. A licence approved by the Open Source Initiative or the Free Software Foundation that allows redistribution and modification (for example MIT, BSD, Apache-2.0, GPL, MPL). Fonts under the SIL Open Font Licence are acceptable. "Free to use", "personal use only", "all rights reserved" or no licence at all means the app (or that file) stays out.
2. Every file is accounted for. Each part, including bundled libraries, fonts and images, has a known licence and copyright line, recorded under `components` in `tools/bundles.json`. Files with unclear rights are left out through `exclude`, as Hextris's unused "Lovelo" font was.
3. The licence travels with the app. Full licence texts go in the app's `LICENCES` folder through `addFiles`. GPL apps also link to their exact source commit, which the build writes into the notice automatically.
4. No tracking, ads or remote code. Analytics, advertising, tracking pixels, beacons and code or fonts loaded from other sites are removed by documented patches, or the app is refused. Features the user switches on, such as cloud sync, are allowed and described in the app's notes.
5. It passes the compatibility check. `node tools/check.mjs` rates the app for older iPhones (iOS 12), older Android (Chrome 95) and current devices. It must not say "will not run" for current devices. Apps that cannot run on older devices may be listed: the store warns people on those devices before they download. "Probably fits" is allowed, with the warning explained in the notes.
6. It works by touch. Apps controlled only by a keyboard stay out, because most phones have none. Tetris and Pac-Man were left out for this reason.
7. No borrowed names or trademarks. No clones named after trademarked products, such as "Tetris" or "Pac-Man", and no third-party logos or store badges in the bundle; these are removed by patch. Apps are described by what they do, and other products are named only where needed to explain.
8. Pinned and reproducible. A full 40-character commit hash, never a branch name. The build must reproduce the same files.
9. Honest description. The summary says what the app does. The notes say what does not work, what leaves the phone, and anything Resole changed. Nothing is described as tested on a phone unless someone has done so.
10. No harmful content and nothing illegal to distribute in the country of the store's publisher.

## Resole's own apps

Apps written for Resole, such as Vault, live in `apps-src/<id>/` and are packaged by the same build, with `"local"` in place of a repository and commit in `tools/bundles.json`. They follow the rules for code below, and the rules for apps above apply to them in full.

## Adding an app (for maintainers)

1. Run `node tools/check.mjs <live address>` and read the result.
2. Clone the app's repository at the commit you will pin, read its licence and every bundled library's header, and search for trackers and remote addresses:
   `grep -rniE "analytics|gtag|adsbygoogle|doubleclick|fonts.googleapis|//[a-z0-9.-]+\.(com|net|io)/" .`
3. Add an entry to `tools/bundles.json` (repo, ref, entry, exclude, patches, components, addFiles) and one to `catalogue.json` (id, name, subtitle, provider, url, source, licence, category, kind, summary, notes).
4. Run `npm run build`, then `npm test`. The tests fail if the app requests another site when it opens, or if any file differs from its checksum.
5. Open a pull request using the template, and say what you checked and what you could not check.

## Rules for code

- `index.html`, `sw.js` and Vault must stay ES5 (the tests enforce this), with no library, framework, build step, or anything loaded from another site.
- One design system. All styling lives in `ui/resole.css`. Pages contain no `<style>` blocks and no `style` attributes; colours, sizes and spacing are tokens defined once at the top of the file; and a new screen is built from the existing components (bar, title row, group and cell, field, switch, checkmark choice, button, pill button, message, action sheet, toast) before any new one is added. Measurements follow iOS: a 44-point bar, 34-point large titles, a 49-point tab bar, inset grouped lists and 17-point body text. Icons come only from Framework7 Icons through `resoleIcon(name)`; to add one, copy its SVG from the Framework7 Icons release into `vendor/framework7-icons/svg/` and run `node tools/icons.mjs`. Hand-drawn interface icons and Apple's SF Symbols are not accepted. Destructive actions always confirm with the action sheet. Button labels use Title Case; sentences elsewhere use sentence case. The tests check the first three rules and compare the store with Vault.
- The user's data comes first. All-or-nothing writes, nothing deleted outright, every change recorded in the log, nothing overwritten on import. New fields are additive; old saved data must keep opening.
- Every screen size. No sideways scrolling or cut-off text at 320, 360, 390, 768 and 1280 px, tap targets of at least 44 px, and everything usable by keyboard (the tests check this).
- Honesty. A pull request says which checks were run and which were not. Never describe untested code as working.
- Canadian English in all text shown to users and in documentation.
- Every change comes with a test that would have caught the problem.
- Licence: by contributing, you agree that your contribution to Resole's own code is released under the MIT licence in [LICENSE](LICENSE).
