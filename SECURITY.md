# Security

## Reporting a security problem

Please do not report security problems in a public issue. Use GitHub's private reporting instead: the repository's **Security** tab, then **Report a vulnerability**. (Repository owners must turn this on under **Settings → Code security → Private vulnerability reporting**.) Say what you found, how to reproduce it, and what an attacker could do with it. You should hear back within 14 days. Fixes are released as soon as they are ready and credited to you unless you ask otherwise.

A problem in a bundled app itself (GAuth, KeeWeb, TiddlyWiki, 2048, Hextris) should also go to that app's own project, linked from its page in the store. App Shelf will update or withdraw the bundle.

## Supported versions

Only the latest release is supported. Anyone publishing a copy should update to new releases.

## How App Shelf is built to be safe

| Risk | What App Shelf does |
|---|---|
| A tampered or damaged download | Every file's size and SHA-256 are recorded at build time in `apps/<id>/bundle.json`. The phone checks each file as it arrives and refuses the whole download on any mismatch. Without https, Safari cannot calculate SHA-256, so only sizes are checked; the app records which check was used. Publish only over https. |
| A changed upstream project | Bundles are pinned to a full git commit in `tools/bundles.json`. The build refuses a local checkout at any other commit. |
| Hidden changes by App Shelf | Every patch is listed with a plain reason and must match exactly once, or the build stops. Each app carries `APP-SHELF-NOTICE.txt` listing every change, removed file and added file. |
| Tracking or code from other sites | Bundled apps are searched for trackers and remote code, and the test suite fails if any of them requests another site when it opens. App Shelf itself loads nothing from other sites. |
| Script injection through a list | Everything taken from a list or typed by the user is escaped before it is shown. Lists must use https and the `pwa-catalogue/1` format, or they are refused. Apps from other lists are only linked to, never downloaded or run inside App Shelf. |
| Lost or corrupted data | Saves are all-or-nothing, with the last good copy kept. Damaged data is set aside, not discarded. A second open window cannot overwrite newer data. Nothing is deleted outright, and every change is logged. |
| Interrupted downloads | Downloads go to a temporary store first. Leftovers are cleaned up on the next start, and incomplete apps are offered for repair. |

## Known limits

These are stated plainly because they cannot be fixed inside a web page.

1. **Downloaded apps share one web address.** Browsers separate sites by address, and every downloaded app runs at App Shelf's address. In principle, one downloaded app's code could read another's stored data, such as GAuth's keys. Mitigations: every bundled app is open source, pinned and reviewed, and no app is added without review (see [CONTRIBUTING.md](CONTRIBUTING.md)). Anyone wanting stronger separation can publish a sensitive app such as GAuth on its own address.
2. **Old systems have known, unpatched weaknesses.** Apple issued iOS 12.5.8 in January 2026 to keep some services working, but iOS 12 does not receive regular security fixes. Chrome stopped updating on Android 5 (last version 95), 6 (106), 7 (119), and 8 and 9 (138). Treat such devices as less safe than current ones.
3. **Safari may clear stored data** when space is short. App Shelf keeps a last good copy and offers a backup, but it cannot stop the browser from clearing everything.
4. **Lists added by users are trusted by those users.** App Shelf checks a list's format, not its intentions.
5. **The automatic compatibility check reads code; it does not run it on a real phone.** A "fits" rating is not a security review.

## Advice for users

See section 15 of the [user manual](USER-MANUAL.md#15-staying-safe-on-an-old-device).
