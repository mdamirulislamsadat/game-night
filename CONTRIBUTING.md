# Contributing to Game Night

Thanks for helping. Small fixes, translations, new games and bug reports are all welcome.

## Setup

You need Node.js 20 or newer.

```bash
git clone https://github.com/mdamirulislamsadat/game-night.git
cd game-night
npm ci
npm start      # http://localhost:3000
npm test       # must pass before you open a pull request
```

`npm run e2e` plays every game in a real browser (Chrome or Edge required). It is slow, so run it only for changes to the platform or to a game's screens; `GAMES=sonargaon npm run e2e` runs just one game.

## Ways to help

- **Translate.** Text in the Bangla-first games is `{ bn, en }`. The other games are English only and need Bangla. See `platform/web/i18n.js`.
- **Add a game.** Copy a small game folder under `games/`, follow the contract in [platform/README.md](platform/README.md), add a `test.js`, and register the id in `platform/web/games.js`. Game rules must be pure functions (no DOM, no network, no timers) so they run in Node tests.
- **Test on real devices.** The Android app has not been tested on real phones. Reports on what works and what breaks are very valuable.
- **Fix bugs and polish screens.** Phones, tablets and TVs all matter.

## Pull requests

- Keep one change per pull request.
- Add or update the game's `test.js` when you change its rules.
- Run `npm test` and say in the description what you tried.
- Never put secrets or personal data (names, phone numbers, addresses) in the repo or in screenshots.

## Reporting bugs

Open an issue with the game, the mode (one device, TV party, host plays), the device and browser, and what you expected to happen.
