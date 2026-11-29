# Third-party notices

Resole's own code is under the MIT licence (see LICENSE). The apps in `apps/` are the work of their authors and keep their own licences, listed below. Each app folder also holds `RESOLE-NOTICE.txt` (source, commit, every change made), `THIRD-PARTY-NOTICES.txt` and a `LICENCES` folder with the full licence texts.

Screenshots in `media/` were taken by Resole's build script from these apps and are distributed under each app's licence. Icons in `media/` are the apps' own icons, taken from their source repositories.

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

## GAuth

- Source: https://github.com/gbraad-apps/gauth (commit `f61ec5842969131fc3eeba042f81c940b60f0352`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| GAuth | GPL-3.0 | Copyright Gerard Braad and contributors |
| jQuery 2.1.3 | MIT | Copyright 2005, 2014 jQuery Foundation, Inc. and other contributors |
| jQuery Mobile 1.4.5 | MIT | Copyright 2010, 2014 jQuery Foundation, Inc. and other contributors |
| jsSHA 1.31 | BSD-3-Clause | Copyright Brian Turek 2008-2012 |
| FileSaver.js | MIT | Copyright Eli Grey, http://eligrey.com |

## KeeWeb

- Source: https://github.com/keeweb/keeweb (commit `ddd73ad740ee2a51c8c4bfb7b4617db5e076f3f3`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| KeeWeb 1.18 (web build of July 2021) | MIT | Copyright (c) 2021 Antelle https://antelle.net |

## TiddlyWiki

- Source: https://github.com/Jermolene/jermolene.github.io (commit `9b07095477be0744d98098371f05727ba80ffbe8`)
- Modified by Resole: no

| Component | Licence | Copyright |
|---|---|---|
| TiddlyWiki 5 (empty edition) | BSD-3-Clause | Copyright (c) 2004-2007, Jeremy Ruston; Copyright (c) 2007-2025, UnaMesa Association |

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

## Tools used to build and test (not distributed in the app)

- acorn (MIT), used by the compatibility checker
- Playwright (Apache-2.0), used for screenshots and tests
