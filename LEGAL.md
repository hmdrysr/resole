# Legal notes

This page explains how Resole respects other people's rights. It is a plain description of the project's practice, not legal advice. Anyone publishing a copy is responsible for doing so lawfully where they live.

## What is licensed how

| Part | Licence | Where to find it |
|---|---|---|
| Resole's own code and documentation (`index.html`, `sw.js`, `tools/`, `tests/`, the documents in this repository) and the Store icon in `icons/` (a hammer and wrench drawn for Resole, not taken from any emoji set) | MIT, copyright 2026 Hamid Yasir & Co. | [LICENSE](LICENSE) |
| Vault (`apps-src/vault/`, packaged in `apps/vault/`) and its key icon (an original drawing) | MIT, copyright 2026 Hamid Yasir & Co. | [LICENSE](LICENSE) and `apps/vault/THIRD-PARTY-NOTICES.txt` |
| Framework7 Icons 5.0.5, the interface icons of the store and Vault (`vendor/framework7-icons/`, converted into `ui/icons.js` and copied into Vault as `icons.js`) | MIT, copyright 2016 Vladimir Kharlampidi | `vendor/framework7-icons/LICENSE` and `apps/vault/LICENCES/Framework7-Icons-MIT.txt` |
| jsQR 1.4.0, the QR code reader inside Vault, unchanged | Apache-2.0, Cosmo Wolfe and contributors | `apps/vault/LICENCES/Apache-2.0.txt` |
| Each bundled app in `apps/<id>/` | the app's own licence (GPL-3.0, MIT or BSD-3-Clause), plus the licences of the libraries and fonts inside it | the app's `THIRD-PARTY-NOTICES.txt` and `LICENCES` folder, summarized in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) |
| Screenshots in `media/<id>/` | taken by the build script from each app, under that app's licence | as above |
| App icons in `media/<id>/icon.png` | each app's own icon, from its source repository, under that app's licence | as above |
| Full licence texts used by the bundles | as published by their authors | `licences/` |

The MIT licence on Resole's own code does not extend to the bundled apps. Putting GPL apps beside MIT code in one repository does not change either licence: they are separate programs stored together, not combined into one program.

## How each licence's conditions are met

- MIT and BSD-3-Clause: the copyright notice and licence text travel with every copy, in each app's `THIRD-PARTY-NOTICES.txt` and `LICENCES` folder. Notices are also shown in the store under Settings, then Licences, Credits and Privacy. No author's name is used to promote Resole.
- Apache-2.0 (Clear Sans font in 2048; Keypress in Hextris; jsQR in Vault): the licence text is included, the copyright notices are kept, and none of these files was changed.
- SIL Open Font Licence 1.1 (Exo 2 and Font Awesome in Hextris): the fonts are distributed unchanged with their licence text and not sold on their own.
- GPL-3.0 (Hextris; GAuth until version 1.7): the complete licence text is included with the app. The files distributed are the app's own source code, and its notice names the exact upstream commit. Hextris was modified: every change is listed, with the date, in its `RESOLE-NOTICE.txt`, and the modified version remains under GPL-3.0. Anyone receiving it may copy, change and share it under the same terms.
- The Resole makeover (KeeWeb, TiddlyWiki, 2048, Hextris): each app receives Resole's skin (`resole-skin.css`, from `skins/`), its icons (`resole-icon-*.png`, from `icons-src/`, drawn from Framework7 Icons under MIT) and a manifest that uses them, and its start page's head is edited to link them. These are modifications, so each app's `RESOLE-NOTICE.txt` lists them with the date, and the app keeps its own licence. The added files are Resole's own work under MIT, which is compatible with each app's licence. In KeeWeb the content security policy was widened by one entry, so that it accepts style sheets from its own folder; nothing from another site is allowed.
- Website shortcuts store only the address, name, colour and symbol the reader chose. Resole does not copy, frame or alter the website, which opens in the reader's own browser.

## Trademarks

- iPhone, iPad, iOS, macOS, Safari and App Store are trademarks of Apple Inc.; Android, Chrome, ChromeOS and Google Play of Google LLC; Windows and Edge of Microsoft Corporation; Firefox of the Mozilla Foundation; Linux of Linus Torvalds; Facebook of Meta Platforms, Inc.; Twitter of X Corp. Other names belong to their owners.
- Resole uses such names only to say which devices and products are meant. It does not use their logos or suggest any affiliation or endorsement.
- Vault reads and writes the file formats of Aegis, 2FAS and Google Authenticator so that people can move their accounts. File formats are not copyrighted works, and Vault uses no code, artwork or names from those projects except to say which formats it supports.
- App names in the store are the names their authors publish them under. Apps whose names belong to trademarked products, such as Tetris and Pac-Man, are not included.
- Resole's interface uses common words (Today, Games, Apps, Updates, Search). Its interface icons are Framework7 Icons, published under the MIT licence for use in any project; its app icons are its own drawings. Apple's SF Symbols were deliberately not used, because Apple's licence confines them to software for Apple's own platforms. Resole copies no other company's artwork, icons or code.
- Store badges for Apple's and Google's stores were removed from Hextris, because their use is governed by those companies' rules.

## No warranty

Resole and every bundled app are provided "as is", without warranty of any kind, as their licences state. The automatic compatibility check is a reading of code, not a guarantee that an app works or is secure.

## Rights holders

If you hold rights in anything in this repository and believe it is used wrongly, open an issue titled "Rights concern", or use private reporting (see [SECURITY.md](SECURITY.md)) if you prefer. Please identify the material and the right concerned. The material will be withdrawn from the next release while the concern is looked into, and the outcome will be explained to you.

## Third-party services

Resole itself uses no third-party service. A copy hosted on GitHub Pages is subject to GitHub's terms and privacy statement. Issue forms opened from the app are submitted on GitHub under GitHub's terms.
