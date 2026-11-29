# Privacy

Resole collects nothing about you. It has no accounts, no analytics, no advertising, no cookies of its own and no server of its own.

## What stays on your device

Everything you do in Resole is kept in your browser's storage on your device: apps you add, lists you follow, reports you write, which apps you downloaded, the downloaded files themselves, the names and icons you choose for them, your website shortcuts, and the change log. None of it is sent anywhere unless you choose to send it.

## What leaves your device, and only when you act

- Fetching the store and its lists. Your device asks the website hosting Resole (for example GitHub Pages) for its files, and asks the sites of any lists you added for those lists. As with any website, those hosts can see your internet address and the time of the request. For GitHub Pages, GitHub's own privacy statement applies.
- Downloading an app. Your device fetches the app's files from the same website that hosts Resole.
- Sending a report or suggestion. Tapping Send opens the list keeper's issue form (on GitHub, for example) with the text filled in. Nothing is sent until you submit that form yourself, under that site's terms. The text contains only what you typed, including the device and system version, which the form fills in for you to check or change.

## Vault

Vault keeps your accounts in the browser's storage on your device, in two places (localStorage and IndexedDB) so that one survives if the browser clears the other, and never connects to the internet; it loads nothing from other sites and sends nothing anywhere. Its camera view is used only on the device to read a QR code and is never recorded or sent. Codes are copied to the clipboard only when you tap an account. Backups are created only when you ask, and they go only where you put them. With the passcode turned on, every account name and setup key is stored encrypted; without it, they are stored as plain text in the browser, where another downloaded app or anyone with access to the browser could in principle read them.

## The apps

- Opening a website shortcut. The website opens in your browser, like any link, under that website's own privacy rules; Resole sends it nothing.
- Downloaded apps run from your device. The test suite checks that none of them contacts another site when it opens. Some apps can connect elsewhere if you use particular features. By Resole's reading of its code, KeeWeb may check `app.keeweb.info` for updates, and contacts Dropbox, Google, Microsoft or the Have I Been Pwned service only if you turn those features on. Hextris's buttons for sharing on Facebook and Twitter are hidden by the Resole skin.
- Online-only apps, apps from other lists, and apps you add yourself are ordinary websites with their own privacy rules.
- Removed from Hextris before it was bundled: Google advertising, two copies of Google Analytics, a line that sent every final score to a remote server, a script and a font loaded from other sites.

## Deleting your data

To delete a downloaded app's files, tap the cross beside its OPEN button. To delete everything Resole has stored, clear the site's data in the browser's or device's settings (on an iPhone or iPad: Settings, then Safari, then Advanced, then Website Data), and remove Resole's icon. Clearing website data also deletes the downloaded apps' own data, such as Vault accounts, so back those up first.

## Changes

Changes to this statement are listed in [CHANGELOG.md](CHANGELOG.md).
