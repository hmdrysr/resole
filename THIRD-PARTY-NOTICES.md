# Third-party notices

Resole's own code is under the MIT licence (see LICENSE). The apps in `apps/` are the work of their authors and keep their own licences, listed below. Each app folder also holds `RESOLE-NOTICE.txt` (source, commit, every change made), `THIRD-PARTY-NOTICES.txt` and a `LICENCES` folder with the full licence texts.

Screenshots in `media/` were taken by Resole's build script from these apps and are distributed under each app's licence. Icons in `media/` are Resole's own drawings for Vault and for each redesigned app, and the games' own icons, taken from their source repositories.

## Resole's interface

| Component | Licence | Copyright |
|---|---|---|
| Framework7 Icons 5.0.5 (`vendor/framework7-icons`, converted into `ui/icons.js` by `tools/icons.mjs`) | MIT | Copyright (c) 2016 Vladimir Kharlampidi (https://github.com/framework7io/framework7-icons) |

## Vault

- Source: this repository (`apps-src/vault`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| Vault | MIT | Copyright (c) 2026 Hamid Yasir & Co. |
| Framework7 Icons 5.0.5 (icon shapes) | MIT | Copyright (c) 2016 Vladimir Kharlampidi (https://github.com/framework7io/framework7-icons) |
| jsQR 1.4.0 (QR code reader) | Apache-2.0 | Copyright Cosmo Wolfe and contributors (https://github.com/cozmo/jsQR) |

## Notes

- Source: this repository (`apps-src/notes`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| Notes | MIT | Copyright (c) 2026 Hamid Yasir & Co. |
| Framework7 Icons 5.0.5 (icon shapes) | MIT | Copyright (c) 2016 Vladimir Kharlampidi (https://github.com/framework7io/framework7-icons) |

## Passwords

- Source: this repository (`apps-src/passwords`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| Passwords | MIT | Copyright (c) 2026 Hamid Yasir & Co. |
| kdbxweb 2.1.1 (reads and writes KeePass files) | MIT | Copyright (C) 2021 Antelle (https://github.com/keeweb/kdbxweb) |
| fflate (compression, inside kdbxweb.js) | MIT | Copyright (c) 2020 Arjun Barrett (https://github.com/101arrowz/fflate) |
| argon2-browser 1.18.0 (Argon2 key derivation) | MIT | Copyright (c) 2021 Antelle (https://github.com/antelle/argon2-browser) |
| Argon2 reference implementation (compiled into argon2.js) | CC0-1.0 | Daniel Dinu, Dmitry Khovratovich, Jean-Philippe Aumasson and Samuel Neves (https://github.com/P-H-C/phc-winner-argon2); dedicated to the public domain under CC0 1.0, or available under Apache-2.0, at the user's choice; used here under CC0 1.0 |
| Framework7 Icons 5.0.5 (icon shapes) | MIT | Copyright (c) 2016 Vladimir Kharlampidi (https://github.com/framework7io/framework7-icons) |

## PDF.js

- Source: https://github.com/mozilla/pdf.js (release v2.10.377, archive SHA-256 `7d67d679cd30fbf9d23f8f61e1bd7828abcbbe105e61ee04fa5c123804fe46c9`)
- Modified by Resole: yes, 2026-11-30: opens with no document instead of the sample paper, which is not included

| Component | Licence | Copyright |
|---|---|---|
| PDF.js 2.10.377 (legacy build, for older browsers) | Apache-2.0 | Copyright Mozilla Foundation and contributors (https://github.com/mozilla/pdf.js) |
| Foxit standard fonts (from PDFium) | BSD-3-Clause | Copyright 2014 PDFium Authors |
| Liberation fonts | OFL-1.1 | Copyright (c) 2010 Google Corporation; Copyright (c) 2012 Red Hat, Inc. |
| Adobe character maps | BSD-3-Clause | Copyright 1990-2009 Adobe Systems Incorporated |
| Resole skin and icon | MIT | Copyright (c) 2026 Hamid Yasir & Co. |

## 2048

- Source: https://github.com/gabrielecirulli/2048 (commit `478b6ec346e3787f589e4af751378d06ded4cbbc`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| 2048 | MIT | Copyright (c) 2014 Gabriele Cirulli |
| Clear Sans font | Apache-2.0 | Copyright Intel Corporation |

## Hextris

- Source: https://github.com/hextris/hextris (commit `3f4847dc8fd7dab3d1c87e6324b9159d92fbd396`)
- Modified by Resole: yes, 2026-11-30: removed the advertising script; removed Google Analytics; removed the line that sent each final score to a remote server over plain http; removed loading of an extra script from hextris.io over plain http; removed loading of a font from Google's servers (the same font is included locally); removed a second copy of Google Analytics; removed the Google Play and Apple App Store badges (third-party trademark artwork)

| Component | Licence | Copyright |
|---|---|---|
| Hextris | GPL-3.0 | Copyright Logan Engstrom, Garrett Finucane, Noah Moroze, Michael Yang and contributors |
| jQuery 1.9.1 | MIT | Copyright 2005, 2012 jQuery Foundation, Inc. and other contributors |
| Hammer.js 1.1.2 | MIT | Copyright (c) 2014 Jorik Tangelder |
| JavaScript Cookie | MIT | Copyright 2006, 2015 Klaus Hartl |
| JSONfn | MIT | Copyright Vadim Kiryukhin (the file carries no notice; attribution as published by the author) |
| Keypress 1.0.8 | Apache-2.0 | Copyright (c) 2013 David Mauro |
| SweetAlert | MIT | Copyright (c) Tristan Edwards (the file carries no notice; attribution as published by the author) |
| RRSSB (share buttons) | MIT | Copyright (c) Kurt Noble (the file carries no notice; attribution as published by the author) |
| Font Awesome 4.1.0 | OFL-1.1 (font) and MIT (CSS) | Font Awesome by Dave Gandy, http://fontawesome.io |
| Exo 2 font | OFL-1.1 | Copyright The Exo 2 Project Authors (Natanael Gama) |
| Resole privacy style sheet | MIT | Copyright (c) 2026 Hamid Yasir & Co. |

## Tools used to build and test (not distributed in the app)

- acorn (MIT), used by the compatibility checker
- Playwright (Apache-2.0), used for screenshots and tests
