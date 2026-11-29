# Privacy

App Shelf collects nothing about you. It has no accounts, no analytics, no advertising, no cookies of its own and no server of its own.

## What stays on your phone

Everything you do in App Shelf is kept in your browser's storage on your phone: apps you add, lists you follow, reports you write, which apps you downloaded, the downloaded files themselves, and the change log. None of it is sent anywhere unless you choose to send it.

## What leaves your phone, and only when you act

- Fetching the store and its lists. Your phone asks the website hosting App Shelf (for example GitHub Pages) for its files, and asks the sites of any lists you added for those lists. As with any website, those hosts can see your internet address and the time of the request. For GitHub Pages, GitHub's own privacy statement applies.
- Downloading an app. Your phone fetches the app's files from the same website that hosts App Shelf.
- Sending a report or suggestion. Tapping Send opens the list keeper's issue form (on GitHub, for example) with the text filled in. Nothing is sent until you submit that form yourself, under that site's terms. The text contains only what you typed, your phone model if you entered it, and your iOS version.

## Vault

Vault keeps your accounts in the browser's storage on your device and never connects to the internet; it loads nothing from other sites and sends nothing anywhere. Its camera view is used only on the device to read a QR code and is never recorded or sent. Codes are copied to the clipboard only when you tap an account. Backups are created only when you ask, and they go only where you put them. With the passcode turned on, every account name and setup key is stored encrypted; without it, they are stored as plain text in the browser, where another downloaded app or anyone with access to the browser could in principle read them.

## The apps

- Downloaded apps run from your phone. The test suite checks that none of them contacts another site when it opens. Some apps can connect elsewhere if you use particular features. By App Shelf's reading of its code, KeeWeb may check `app.keeweb.info` for updates, and contacts Dropbox, Google, Microsoft or the Have I Been Pwned service only if you turn those features on. Hextris's share buttons open Facebook or Twitter only if you tap them.
- Online-only apps, apps from other lists, and apps you add yourself are ordinary websites with their own privacy rules.
- Removed from Hextris before it was bundled: Google advertising, two copies of Google Analytics, a line that sent every final score to a remote server, a script and a font loaded from other sites.

## Deleting your data

To delete a downloaded app's files, use Delete Download. To delete everything App Shelf has stored, clear the site's data in the phone's settings (on iOS 12: Settings, Safari, Advanced, Website Data), and remove App Shelf's icon. Clearing website data also deletes the downloaded apps' own data, such as GAuth keys, so back those up first.

## Changes

Changes to this statement are listed in [CHANGELOG.md](CHANGELOG.md).
