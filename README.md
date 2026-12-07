# Game Night

**Created by S.A.D.A.T.**

Party games for family and friends: one phone passed around, or everyone on
their own phone over home WiFi. Eight games: BHAN, BHOOTBARI, NASHKOTA, BONRAJ,
SONARGAON, NOUJUDDHO, SHONAKTO and PATALPURI.

## Play tonight

1. Double-click **start.bat**. The game opens in your browser.
2. Pick a game, then choose:
   - **One device:** pass the laptop or a phone around.
   - **Host a party:** everyone scans the QR code with their phone (same WiFi).
     It asks **Is this device the TV?**
     - **Yes:** the laptop (plug it into a TV and a speaker) becomes the big
       screen. It shows who joins, the board and scores, and plays the
       narrator, night sounds and the end-of-game awards. Nobody plays on it.
     - **No:** you play on this device too. Switch between **My screen** and
       **Table** at the top.
     - Either way, every phone has a **TABLE** button to see the board and
       scores, and **Invite** shows the QR code again for anyone who drops out.
3. When you're done: double-click **Stop Game Night.bat** (or `stop.bat`
   here), close the server window, or use "Shut down" on the host screen.

The first time, Windows asks whether Node.js may use the network. Allow it on
**Private networks**, or phones can't connect.

## What's in this folder

| Path | What it is |
|---|---|
| `games/` | One folder per game, plus [the catalogue](games/README.md) and [how far each was pushed](games/LIMITS.md) |
| `platform/` | What every game shares: the screens' toolkit, the game server, the Android app, the tests ([details](platform/README.md)) |
| `design/` | Previews of the new look, before it's built: double-click `Open Design Preview.bat` in there |
| `dist/` | The built Android app (`GameNight.apk`) |
| `IDEAS.md` | Ideas and plans for what's next |
| `start.bat`, `stop.bat` | Start and stop the game server |
| `package.json`, `node_modules/` | Tools used by the tests and the app build. Don't edit by hand |

## On phones, no laptop needed

Install the Game Night app (see `platform/android/README.md`). Any phone can
host, and rooms on the WiFi show up by themselves.
