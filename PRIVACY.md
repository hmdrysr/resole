# Privacy

Resole collects nothing about the people who use it. It has no accounts, no analytics, no advertising, no cookies of its own and no server of its own.

## What stays on the device

Everything done in Resole is kept in the browser's storage on the device: the apps added, the lists followed, the reports written, the apps downloaded and their files, the names and icons chosen for them, website shortcuts, and the change log. None of it is sent anywhere unless the reader chooses to send it.

## What leaves the device, and only when the reader acts

Opening the store, the device asks the website hosting Resole, such as GitHub Pages, for its files, and asks the sites of any lists the reader added for those lists. As with any website, those hosts can see the device's internet address and the time of the request; for GitHub Pages, GitHub's own privacy statement applies. Downloading an app fetches its files from the same website that hosts Resole.

Tapping Send on a report or suggestion opens the list keeper's issue form, on GitHub for example, with the text filled in. Nothing is sent until the reader submits that form, under that site's terms. The text contains only what the reader typed, including the device and system version, which the store fills in for the reader to check or change.

A website shortcut opens its website in the reader's browser, like any link, under that website's own privacy rules. Resole sends the website nothing, and cannot block the advertising or trackers it carries.

## Vault

Vault keeps its accounts in the browser's storage on the device, in two places, localStorage and IndexedDB, so that one copy survives if the browser clears the other. It never connects to the internet, loads nothing from other sites and sends nothing anywhere. Its camera view is used only on the device, to read a QR code, and is never recorded or sent. Codes are copied to the clipboard only when the reader taps an account, and backups are made only on request and go only where the reader puts them. With the passcode turned on, every account name and setup key is stored encrypted; without it, they are stored as plain text in the browser, where another downloaded app or anyone with access to the browser could in principle read them.

## Notes

Notes keeps its notes in the browser's storage on the device, in two places, and never connects to the internet. Backups are made only on request and go only where the reader puts them. Notes are stored as plain text, so anyone with access to the browser could in principle read them.

## Passwords

Passwords keeps its KeePass file in the browser's storage on the device, in two places, and never connects to the internet. The file is always encrypted with the reader's main password, which is never stored; it is decrypted only in memory while Passwords is unlocked. Its change log records the kind of each change and its time, never the names of entries. Exported copies go only where the reader puts them.

## The apps

Downloaded apps run from the device, and the tests check that none of them contacts another site when it opens. Some can connect elsewhere when particular features are used. Passwords, Notes, Vault, PDF.js and 2048 make no network requests at all by Resole's reading of their code. Hextris's buttons for sharing on Facebook and Twitter are hidden by the Resole skin, and before it was bundled Resole removed its Google advertising, two copies of Google Analytics, a line that sent every final score to a remote server, and a script and a font loaded from other sites. Online-only entries, apps from other lists and apps the reader adds are ordinary websites with their own privacy rules. LocalSend's web version connects through the internet to reach nearby devices. Chokka publishes no source code, so what it does with the data it receives cannot be checked; it requires no account.

## Deleting stored data

To delete a downloaded app's files, tap the cross beside its OPEN button. To delete everything Resole has stored, clear the site's data in the browser's or device's settings (on an iPhone or iPad: Settings, then Safari, then Advanced, then Website Data) and remove Resole's icon. Clearing website data also deletes the downloaded apps' own data, such as Vault accounts, a Passwords file and notes, so those should be backed up or exported first.

Changes to this statement are listed in [CHANGELOG.md](CHANGELOG.md).
