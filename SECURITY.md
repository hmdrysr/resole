# Security

## Reporting a security problem

Please do not report security problems in a public issue. Use GitHub's private reporting instead: the repository's Security tab, then Report a vulnerability. (Repository owners must turn this on under Settings → Code security → Private vulnerability reporting.) Say what you found, how to reproduce it, and what an attacker could do with it. You should hear back within 14 days. Fixes are released as soon as they are ready and credited to you unless you ask otherwise.

A problem in a bundled app itself (KeeWeb, TiddlyWiki, 2048, Hextris) should also go to that app's own project, linked from its page in the store. Resole will update or withdraw the bundle.

## Supported versions

Only the latest release is supported. Anyone publishing a copy should update to new releases.

## How Resole is built to be safe

| Risk | What Resole does |
|---|---|
| A tampered or damaged download | Every file's size and SHA-256 are recorded at build time in `apps/<id>/bundle.json`. The device checks each file as it arrives and refuses the whole download on any mismatch. Without https, Safari cannot calculate SHA-256, so only sizes are checked; the app records which check was used. Publish only over https. |
| A changed upstream project | Bundles are pinned to a full git commit in `tools/bundles.json`. The build refuses a local checkout at any other commit. |
| Hidden changes by Resole | Every patch is listed with a plain reason and must match exactly once, or the build stops. Each app carries `RESOLE-NOTICE.txt` listing every change, removed file and added file. |
| Tracking or code from other sites | Bundled apps are searched for trackers and remote code, and the test suite fails if any of them requests another site when it opens. Resole itself loads nothing from other sites. |
| Script injection through a list | Everything taken from a list or typed by the user is escaped before it is shown. Lists must use https and the `pwa-catalogue/1` format, or they are refused. Apps from other lists are only linked to, never downloaded or run inside Resole. |
| Lost or corrupted data | Saves are all-or-nothing, with the last good copy kept. Damaged data is set aside, not discarded. A second open window cannot overwrite newer data. Nothing is deleted outright, and every change is logged. |
| Interrupted downloads | Downloads go to a temporary store first. Leftovers are cleaned up on the next start, and incomplete apps are offered for repair. |

## Vault

Vault's codes are calculated on the device with SHA-1, SHA-256 and SHA-512 written in plain JavaScript, checked against the RFC 4226 and RFC 6238 test values and against an independent calculation in the test suite. The optional passcode derives a key with PBKDF2-SHA-256 (200,000 rounds, random 16-byte salt) and encrypts the whole record with AES-256-GCM (Web Crypto, which needs https); account names, keys, settings and the change log are all inside the encrypted record. Five wrong passcodes start a wait that doubles with each further try, up to five minutes, and survives a reload. Encrypted backups use the same scheme with their own password. Keys are refused if they are shorter than 16 characters, and the same key cannot be added twice.

Vault cannot protect against a device that is already compromised, against someone who watches you type your passcode, or against a forgotten passcode, which cannot be recovered. Without a passcode, accounts are stored as plain text in the browser. Turn the passcode on.

## Known limits

These are stated plainly because they cannot be fixed inside a web page.

1. Downloaded apps share one web address. Browsers separate sites by address, and every downloaded app runs at Resole's address. In principle, one downloaded app's code could read another's stored data, such as Vault's accounts when no passcode is set. Mitigations: every bundled app is open source, pinned and reviewed, and no app is added without review (see [CONTRIBUTING.md](CONTRIBUTING.md)). Vault's passcode encrypts its accounts, so that another app could read only scrambled data. Anyone wanting stronger separation can publish a sensitive app on its own address.
2. Old systems have known, unpatched weaknesses. Apple issued iOS 12.5.8 in January 2026 to keep some services working, but iOS 12 does not receive regular security fixes. Chrome stopped updating on Android 5 (last version 95), 6 (106), 7 (119), and 8 and 9 (138). Treat such devices as less safe than current ones.
3. Browsers may clear stored data when space is short. Resole keeps a last good copy and offers a backup, and Vault keeps a second copy of its accounts in IndexedDB, but nothing can stop a browser from clearing everything.
4. Lists added by users are trusted by those users. Resole checks a list's format, not its intentions.
5. A website shortcut opens an ordinary website in the reader's browser. Resole cannot see, check or block what that website does, including its advertising and trackers.
6. The automatic compatibility check reads code; it does not run it on a real device. A rating is not a security review.

## Advice for users

See section 17 of the [user manual](USER-MANUAL.md#17-staying-safe-on-an-old-device).
