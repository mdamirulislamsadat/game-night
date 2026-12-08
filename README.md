# Game Night

**Free, open-source party games for family and friends. Bangla first, English too, no accounts, no internet.**

Eight games that run on one shared device, or on everyone's own phone over home WiFi: the host opens the game, everyone scans a QR code, and they're in. A laptop plugged into a TV can act as the shared screen, with a narrator, night sounds and an end-of-game recap.

<p align="center">
  <img src="docs/screenshots/sonargaon-tv-host.png" alt="SONARGAON on the host screen: an island with a river trading track, in Bangla" width="720">
</p>
<p align="center">
  <img src="docs/screenshots/launcher-phone.png" alt="The Game Night launcher on a phone" width="220">
  &nbsp;&nbsp;
  <img src="docs/screenshots/sonargaon-phone.png" alt="SONARGAON on a player's phone" width="220">
</p>

## Screenshots

| | |
|---|---|
| ![Launcher on a tablet](docs/screenshots/launcher-tablet.png) | ![BONRAJ draft on the host screen](docs/screenshots/bonraj-draft-host.png) |
| The launcher: pick a game, host a party or join one | BONRAJ: drafting beasts, with the narrator's line as a subtitle |
| ![SONARGAON on a phone](docs/screenshots/sonargaon-phone.png) | ![The Night in Numbers recap](docs/screenshots/night-in-numbers-recap.png) |
| SONARGAON on a player's phone, in Bangla | End-of-game recap with awards (phone view) |

### Bangla-first games

| | |
|---|---|
| ![SONARGAON 3D board](docs/screenshots/sonargaon-3d-board.png) | ![SHONAKTO suspect wall](docs/screenshots/shonakto-suspect-wall.png) |
| SONARGAON: the 3D island and river board, every name in Bangla | SHONAKTO: the suspect wall for the wedding-murder lineup |

![SHONAKTO recap in Bangla](docs/screenshots/shonakto-recap-bangla.png)

## Why this exists

Most party games are English-only, locked inside paid apps, or need accounts and a good internet connection. Game Night is for a living room: it works offline on one WiFi network, it is free, and several of its games (SONARGAON, NOUJUDDHO, SHONAKTO) are written Bangla first, with the culture and places of Bangladesh in them. Every game's rules are plain, tested JavaScript, so anyone can read them, fix them, translate them or add a new one.

## The games

| Game | What it is | Players |
|---|---|---|
| [BHAN](games/bhan/) | Word bluffing. Everyone gets the secret word except the Fakers. | 3–12 |
| [BHOOTBARI](games/bhootbari/) | Supernatural detective. Find the Possessed through nightly evidence. | 4–12 |
| [NASHKOTA](games/nashkota/) | Space sabotage with secret power cards. | 4–12 |
| [BONRAJ](games/bonraj/) | Creature battler with secret simultaneous moves. | 2–8 |
| [SONARGAON · সোনারগাঁও](games/sonargaon/) | Island building and river trading, Bangla first. | 2–6 |
| [NOUJUDDHO · নৌযুদ্ধ](games/noujuddho/) | Fleet battle on a river, Bangla first. | 2–12 |
| [SHONAKTO · শনাক্ত](games/shonakto/) | Wedding-murder lineup, Bangla first. | 2–12 |
| [PATALPURI](games/patalpuri/) | Dungeon crawl with the app as dungeon master. | 2–8 |

Full descriptions: [games/README.md](games/README.md). How far each one has been pushed (players, speed, crash-proofing): [games/LIMITS.md](games/LIMITS.md).

## Features

- **Three ways to play:** one device passed around, a phone party run from a laptop, or a phone party hosted from a phone (Android app).
- **Join by QR code.** Phones need only a browser and the same WiFi. Up to 16 phones per room.
- **TV mode:** the host becomes a shared screen with a join wall, scoreboard, narrator and an end-of-game recap with awards and a Hall of Fame.
- **Secret team chat and ghost chat** for the games that need them. A chat lasts one game and is deleted at the end.
- **Bilingual:** the three Bangla-first games (SONARGAON, NOUJUDDHO, SHONAKTO) show Bangla by default with an English switch on each device. The other five are in English.
- **No dependencies at runtime.** The server is one Node.js file with no packages to install.
- **Tested:** rules tests for every game, a relay protocol test, a stress test, and an end-to-end test that plays every game in a real browser.

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/mdamirulislamsadat/game-night.git
cd game-night
npm start
```

Open http://localhost:3000. Pick a game, then **One device** or **Host a party**. For a party, everyone else scans the QR code on the host screen (same WiFi). On Windows you can also double-click `start.bat`.

The first time, Windows asks whether Node.js may use the network. Allow it on **Private networks**, or phones can't connect. To stop: close the server window, run `stop.bat`, or use "Shut down" on the host screen.

## Tests

```bash
npm ci        # test tools only (puppeteer-core, three)
npm test      # every game's rules test + the relay protocol test
npm run e2e   # plays every game in Chrome or Edge (slow, needs a browser)
npm run stress
```

## Android app

One app holds every game, and any phone can host. It builds from source (`npm run apk`, see [platform/android/README.md](platform/android/README.md)). There is **no prebuilt release yet**: the app has not been tested on real phones, and I'd rather not ship an APK I haven't verified. Friends without the app can always join from a phone browser.

## Add a game

Each game is a folder under `games/<id>/` with pure, DOM-free rules (`game.js`), screens (`ui.js`), a rules test (`test.js`) and a README. Register the id in [platform/web/games.js](platform/web/games.js) and the launcher picks it up. The full contract is in [platform/README.md](platform/README.md). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- [ ] Test the Android app on real phones and publish a signed release
- [ ] Translate the five English-only games into Bangla, and add more languages
- [ ] Add a continuous-integration check for the end-to-end browser tests
- [ ] More games (see [IDEAS.md](IDEAS.md) for the backlog)
- [ ] Online play for groups that aren't in the same room

Looking for a place to start? Check the issues labelled **good first issue**.

## What's in this repo

| Path | What it is |
|---|---|
| `games/` | One folder per game, plus [the catalogue](games/README.md) and [limits](games/LIMITS.md) |
| `platform/` | What every game shares: screen toolkit, game server, Android app, tests ([details](platform/README.md)) |
| `design/` | Previews of the visual look: run `node design/serve.mjs` or double-click `Open Design Preview.bat` |
| `docs/` | Screenshots used in this README |
| `IDEAS.md` | Ideas and plans for what's next |
| `start.bat`, `stop.bat` | Start and stop the game server on Windows |

## License

[MIT](LICENSE). Created by S.A.D.A.T. (MD. Amirul Islam Sadat).
