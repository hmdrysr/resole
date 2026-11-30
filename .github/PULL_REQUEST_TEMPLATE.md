## What this changes

## Why

## Checks

- [ ] `npm test` passes, run at least twice.
- [ ] The store, Resole's own apps, `sw.js` and `ui/` still parse as ES5 (part of `npm test`).
- [ ] Old saved data still opens, nothing is deleted outright, and every change is logged.
- [ ] Styling stays in `ui/resole.css`, uses its tokens, and passes the layout checks on every screen.
- [ ] On-screen text and documents are in Canadian English and adapt to the reader's device.
- [ ] For a new or updated app: every rule in CONTRIBUTING.md is met, the licence and every component are recorded in `tools/bundles.json`, any restyling is recorded in its notice, and `npm run build` was run.

## What was not checked

(For example: not tried on a real device, or not run in WebKit.)
