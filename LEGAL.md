# Legal notes

This page explains how Resole respects other people's rights. It is a plain description of the project's practice, not legal advice, and anyone publishing a copy is responsible for doing so lawfully where they live.

## What is licensed how

| Part | Licence | Where to find it |
|---|---|---|
| Resole's own code and documentation (`index.html`, `sw.js`, `ui/resole.css`, `ui/resole.js`, `links/`, `tools/`, `tests/`, the documents in this repository) and the Store icon in `icons/` (a hammer and wrench drawn for Resole, not taken from any emoji set) | MIT, copyright 2026 Hamid Yasir & Co. | [LICENSE](LICENSE) |
| Passwords (`apps-src/passwords/`), Notes (`apps-src/notes/`) and Vault (`apps-src/vault/`), packaged in `apps/<id>/`, with their icons (original drawings or Framework7 symbols) | MIT, copyright 2026 Hamid Yasir & Co. | [LICENSE](LICENSE) and each app's `THIRD-PARTY-NOTICES.txt` |
| The Resole skins (`skins/`) and the icons drawn for outside apps (`icons-src/`) | MIT, copyright 2026 Hamid Yasir & Co.; the symbols in the icons are from Framework7 Icons, under MIT | [LICENSE](LICENSE) and each app's `THIRD-PARTY-NOTICES.txt` |
| Framework7 Icons 5.0.5, the interface icons of the store and Vault and the symbols of home-screen icons (`vendor/framework7-icons/`, converted into `ui/icons.js` and copied into Vault as `icons.js`) | MIT, copyright 2016 Vladimir Kharlampidi | `vendor/framework7-icons/LICENSE` and `apps/vault/LICENCES/Framework7-Icons-MIT.txt` |
| PDF.js 2.10.377 (`apps/pdfjs/`), with the Foxit and Liberation fonts and Adobe character maps it carries | Apache-2.0, Mozilla Foundation; the fonts under BSD-3-Clause (PDFium Authors) and the SIL Open Font Licence 1.1 (Google, Red Hat); the character maps under BSD-3-Clause (Adobe) | `apps/pdfjs/LICENSE`, `apps/pdfjs/web/standard_fonts/LICENSE_*`, `apps/pdfjs/web/cmaps/LICENSE` |
| jsQR 1.4.0, the QR code reader inside Vault, unchanged | Apache-2.0, Cosmo Wolfe and contributors | `apps/vault/LICENCES/Apache-2.0.txt` |
| kdbxweb 2.1.1, which reads and writes KeePass files inside Passwords, unchanged, with fflate (compression) built into it | MIT, copyright 2021 Antelle; fflate MIT, copyright 2020 Arjun Barrett | `licences/kdbxweb-LICENSE.txt` and `apps/passwords/THIRD-PARTY-NOTICES.txt` |
| argon2-browser 1.18.0, the Argon2 key derivation inside Passwords, unchanged, with the Argon2 reference implementation built into it | MIT, copyright 2021 Antelle; the Argon2 reference code dedicated to the public domain under CC0 1.0, or Apache-2.0 at the user's choice, by Daniel Dinu, Dmitry Khovratovich, Jean-Philippe Aumasson and Samuel Neves | `licences/argon2-browser-LICENSE.txt` and `apps/passwords/THIRD-PARTY-NOTICES.txt` |
| Each bundled app in `apps/<id>/` | the app's own licence (GPL-3.0, MIT or BSD-3-Clause), plus the licences of the libraries and fonts inside it | the app's `THIRD-PARTY-NOTICES.txt` and `LICENCES` folder, summarized in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) |
| Screenshots in `media/<id>/` | taken by the build script from each app, under that app's licence | as above |
| App icons in `media/<id>/icon.png` | the icons of Resole's own apps and those drawn for the restyled apps and online entries, which are Resole's work; and the games' own icons, under each game's licence | as above |
| Full licence texts used by the bundles | as published by their authors | `licences/` |

The MIT licence on Resole's own code does not extend to the bundled apps. Keeping GPL apps beside MIT code in one repository changes neither licence: they are separate programs stored together, not combined into one program.

## How each licence's conditions are met

Under the MIT and BSD-3-Clause licences, the copyright notice and licence text must travel with every copy; they do, in each app's `THIRD-PARTY-NOTICES.txt` and `LICENCES` folder, and the store also shows them under Settings, then Licences, Credits and Privacy. No author's name is used to promote Resole. For the parts under Apache-2.0 (the Clear Sans font in 2048, Keypress in Hextris and jsQR in Vault), the licence text is included, the copyright notices are kept, and none of these files was changed. The fonts under the SIL Open Font Licence 1.1 (Exo 2 and Font Awesome in Hextris) are distributed unchanged with their licence text and are not sold on their own.

Under GPL-3.0, which covers Hextris (and covered GAuth until version 1.7), the complete licence text is included with the app, the files distributed are the app's own source code, and the notice names the exact upstream commit. Hextris was modified, so every change is listed with its date in its `RESOLE-NOTICE.txt`, and the modified version remains under GPL-3.0; anyone receiving it may copy, change and share it on the same terms.

The Resole restyling of PDF.js is also a modification. It receives Resole's style sheet (`resole-skin.css`, from `skins/`), its icons (`resole-icon-*.png`, from `icons-src/`) and a manifest that uses them, and the head of its start page is edited to link them. Hextris receives only a small style sheet that hides its buttons for posting to other sites; as games, Hextris and 2048 keep their authors' design and icons. The restyling is Resole's own and copies no other product's trade dress, logos or names. In PDF.js, the patched default document setting is listed in its notice; the sample paper Mozilla ships was left out. Each app's `RESOLE-NOTICE.txt` lists these changes with their date, and each app keeps its own licence. The added files are Resole's own work under the MIT licence, which is compatible with every licence concerned.

Resole's own apps are written from scratch. Passwords, Notes and Vault follow general conventions of phone interfaces, such as large titles, grouped lists and a search field, which no one owns, and copy no other product's code, artwork, icons, names or trade dress; their colours, type and symbols are Resole's own design system. Passwords reads and writes the KeePass file format, which is openly documented and free for anyone to implement, and uses no code or artwork from KeePass or its derivatives. KeeWeb, withdrawn in version 1.11, is no longer distributed; copies already downloaded stay on readers' devices under KeeWeb's own MIT licence.

Two entries are links to websites that Resole neither copies nor changes. LocalSend's web version is free software under Apache-2.0. Chokka publishes no licence or source code; it is listed, at the request of the store's publisher, only as a link to its public website, with a Resole symbol as its icon rather than any artwork of Chokka's, and the store marks it as not known to be open source. Linking to a public website and naming it to identify it do not require the owner's permission, and its owner may ask for the listing to be removed, as under Rights holders below.

Website shortcuts store only the address, name, colour and symbol the reader chose. Resole does not copy, frame or alter the website, which opens in the reader's own browser. Home-screen names and icons chosen for downloaded apps are kept on the reader's device and are never distributed.

## Trademarks

iPhone, iPad, iOS, macOS, Safari and App Store are trademarks of Apple Inc.; Android, Chrome, ChromeOS and Google Play of Google LLC; Windows and Edge of Microsoft Corporation; Firefox of the Mozilla Foundation; Brave of Brave Software; Linux of Linus Torvalds; KeePass is a project of Dominik Reichl, and KeePassXC, KeePassDX, Strongbox and LocalSend are the names of their projects; Facebook of Meta Platforms, Inc.; Twitter of X Corp. Other names belong to their owners. Resole uses such names only to say which devices and products are meant, never uses their logos, and suggests no affiliation or endorsement. Where the store names a browser or content blocker that blocks advertising, it does so to inform readers, not to endorse a product.

Vault reads and writes the file formats of Aegis, 2FAS and Google Authenticator, and Passwords the KeePass format, so that people can move their data. File formats are not copyrighted works, and Vault uses no code, artwork or names from those projects except to say which formats it supports.

App names in the store are the names their authors publish them under, and apps named after trademarked products, such as clones of Tetris and Pac-Man, are not included. The store badges for Apple's and Google's stores, and Hextris's App Store banner, were removed, because their use is governed by those companies' rules. The restyled apps' home-screen icons were replaced with Resole's own white-on-black symbols, which borrow nothing from any app's branding; the games keep their own.

Resole's interface uses common words (Today, Games, Apps, Updates, Search). Its interface icons are Framework7 Icons, published under the MIT licence for use in any project, and its own app icons are original drawings. Apple's SF Symbols were deliberately not used, because Apple's licence confines them to software for Apple's own platforms. Resole copies no other company's artwork, icons or code.

## No warranty

Resole and every bundled app are provided "as is", without warranty of any kind, as their licences state. The automatic compatibility check is a reading of code, not a guarantee that an app works or is secure.

## Rights holders

Anyone who holds rights in anything in this repository and believes it is used wrongly may open an issue titled "Rights concern", or use private reporting as described in [SECURITY.md](SECURITY.md). Please identify the material and the right concerned. The material will be withdrawn from the next release while the concern is examined, and the outcome will be explained.

## Third-party services

Resole itself uses no third-party service. A copy hosted on GitHub Pages is subject to GitHub's terms and privacy statement, and issue forms opened from the store are submitted on GitHub under GitHub's terms.
