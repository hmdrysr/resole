# Security

## Reporting a security problem

Security problems should not be reported in a public issue. Use GitHub's private reporting instead: the repository's Security tab, then Report a vulnerability. (The repository's owner must first turn this on under Settings, then Code security, then Private vulnerability reporting.) Say what you found, how to reproduce it, and what an attacker could do with it. A reply should come within 14 days. Fixes are released as soon as they are ready, and credited to the person who reported the problem unless they ask otherwise.

A problem in a bundled outside app (PDF.js, 2048 or Hextris), or in a library inside Resole's own apps (kdbxweb, argon2-browser or jsQR), should also go to that app's own project, which is linked from its page in the store. Resole will then update or withdraw the bundle. Only the latest release of Resole is supported, and anyone publishing a copy should update to new releases.

## How Resole is built to be safe

| Risk | What Resole does |
|---|---|
| A tampered or damaged download | The size and SHA-256 checksum of every file are recorded at build time in `apps/<id>/bundle.json`. The device checks each file as it arrives and refuses the whole download on any mismatch. Without https, browsers cannot calculate SHA-256, so only sizes are checked, and the store records which check was used. Publish only over https. |
| A changed upstream project | Bundles are pinned to a full git commit in `tools/bundles.json`, and the build refuses a local checkout at any other commit. |
| Hidden changes by Resole | Every patch is listed with a plain reason and must match exactly once, or the build stops. The restyling of each outside app (skin, icons, manifest) is recorded in the same way. Each app carries `RESOLE-NOTICE.txt`, listing every change, removed file and added file. |
| Tracking or code from other sites | Bundled apps are searched for trackers and remote code, and the tests fail if any of them requests another site when it opens. Resole itself loads nothing from other sites. |
| Script injection through a list, a shortcut or a name | Everything taken from a list or typed by the reader is escaped before it is shown. Lists must use https and the `pwa-catalogue/1` format, or they are refused. Website shortcuts accept only web addresses. Apps from other lists are only linked to, never downloaded or run inside Resole. |
| Changes to downloaded apps | The reader's chosen names and icons are written to a separate cache and served in front of the app's own files, which are never altered, so their checksums and repair checks still hold. |
| Lost or corrupted data | Saves are all-or-nothing, with the last good copy kept. Damaged data is set aside, not discarded. A second open window cannot overwrite newer data. Nothing is deleted outright, and every change is logged. |
| Interrupted downloads | Downloads go to a temporary store first. Leftovers are cleaned up on the next start, and incomplete apps are offered for repair. |

## Vault

Vault's codes are calculated on the device with SHA-1, SHA-256 and SHA-512 written in plain JavaScript, and checked in the tests against the RFC 4226 and RFC 6238 test values and against an independent calculation. The optional passcode derives a key with PBKDF2-SHA-256 (200,000 rounds, with a random 16-byte salt) and encrypts the whole record with AES-256-GCM through Web Crypto, which needs https; account names, keys, settings and the change log are all inside the encrypted record. Five wrong passcodes start a wait that doubles with each further try, up to five minutes, and survives a reload. Encrypted backups use the same scheme with their own password. Keys shorter than 16 characters are refused, and the same key cannot be added twice. Every saved record is kept in both localStorage and IndexedDB, encrypted in both when the passcode is on.

Vault cannot protect against a device that is already compromised, against someone who watches the passcode being typed, or against a forgotten passcode, which cannot be recovered. Without a passcode, accounts are stored as plain text in the browser, which is why the passcode should be turned on.

## Passwords

Passwords stores only a KeePass file, encrypted as KeePass encrypts it; the main password is never stored. New files use KDBX 4: the main password, with a key file if one is chosen, is turned into a key with Argon2id (16 MiB of memory, four passes, a random salt), and the contents are encrypted with AES-256 and checked with HMAC-SHA-256, so that a tampered file is refused rather than opened. Files made elsewhere open with whatever settings they were made with, including KDBX 3 and AES-KDF. Passwords inside the file are also protected in memory with a stream cipher while it is open. The file is read and written by kdbxweb 2.1.1 and argon2-browser 1.18.0, copied unchanged from their published releases, and the tests check that a file made by another KeePass program opens in Passwords and that a file saved by Passwords opens in another program with every entry intact. Generated passwords are 20 characters drawn without bias from Web Crypto's random numbers.

Passwords locks itself after five minutes without use (the reader can choose one, five or fifteen minutes, or never), discarding the decrypted file from memory, and it locks when the file is changed in another window. Opening another file sets the earlier one aside rather than deleting it, and refuses to continue if it cannot. Each save writes the new file and keeps the previous one, in both localStorage and IndexedDB, in one all-or-nothing step.

Passwords cannot protect against a device that is already compromised, against someone who watches the main password being typed, or against a forgotten main password, which cannot be recovered. A copied password stays on the clipboard until something else is copied, as in other web apps; the browser gives a web page no reliable way to clear it later. Sixteen MiB of Argon2 memory is less than desktop KeePass programs choose by default, a trade made so that older phones can open the file; a long main password matters more than the setting. It needs https, because Web Crypto is not available to plain http pages.

## Known limits

These limits are stated plainly because they cannot be removed inside a web page.

1. Downloaded apps share one web address. Browsers separate sites by address, and every downloaded app runs at Resole's address, so in principle one app's code could read another's stored data, such as Vault's accounts when no passcode is set; a Passwords file is always encrypted. Every bundled app is open source, pinned and reviewed, and no app is added without review ([CONTRIBUTING.md](CONTRIBUTING.md)). Vault's passcode leaves another app able to read only scrambled data. Anyone wanting stronger separation can publish a sensitive app at its own address.
2. Old systems have known, unpatched weaknesses. Apple issued iOS 12.5.8 in January 2026 to keep some services working, but iOS 12 receives no regular security fixes, and Chrome stopped updating on Android 5 (last version 95), 6 (106), 7 (119), and 8 and 9 (138). Such devices should be treated as less safe than current ones.
3. Browsers may clear stored data when space is short. Resole keeps a last good copy and offers a backup, and Vault keeps a second copy of its accounts, but nothing can stop a browser from clearing everything.
4. Lists added by readers are trusted by those readers. Resole checks a list's format, not its intentions. Online-only entries in Resole's own list are websites; Chokka in particular publishes no source code, and Resole cannot check it.
5. A website shortcut opens an ordinary website in the reader's browser. Resole cannot see, check or block what that website does, including its advertising and trackers.
6. The automatic compatibility check reads code; it does not run it on a real device, and a rating is not a security review.

Advice for readers is in section 20 of the [user manual](USER-MANUAL.md#20-staying-safe-on-an-old-device).
