# Game Night platform

Everything games share: the runtime that runs a game in every mode, the UI
kit, the two relays (laptop and phone), and the Android app.

## How a party works

```
 host screen (laptop browser or the host phone's app)        players' phones
 ┌──────────────────────────────┐                           ┌───────────────┐
 │ runtime.js + game.js         │ ── views, one per phone ─►│ runtime.js    │
 │ holds the whole game state   │       via the relay       │ + ui.js       │
 │ decides everything           │ ◄─────── actions ──────── │ shows a view, │
 └──────────────────────────────┘                           │ sends taps    │
                ▲                                           └───────────────┘
                │ relay: platform/server/relay.js (Node) or Relay.java (app)
                │ serves the files, passes messages, knows nothing about games
```

The host is authoritative: the relay is a dumb switch. One-device mode runs the
same rules with no relay at all.

### Hosting: TV or player (`platform/web/tv.js`)

"Host a party" (`#host`) asks **Is this device the TV?**

- **Yes (`#tv`):** the host is a shared screen for the room and never plays.
  - **The lobby is the join wall:** a big QR code (drawn offline) and the address. Each arrival slides in with their name and device kind (phones send `{type:'hello', device}` once connected; the exact model is usually hidden on plain http).
  - **In the game,** a slim bar shows who's connected, with an **Invite** button that brings the QR code back.
  - **Night cover:** an `ambience` event also darkens the TV (one candle) and plays wind and crickets loud enough to hide tapping.
  - The narrator and the room speaker live here.
- **TV + one passed phone (`#tvpass`):** the TV as above. The QR code opens `#shared` on one phone, which joins by itself (stored as `sharedpid`), says `{type:'hello', shared:true}`, then sends everyone's names (`{type:'seats', names, start}`).
  - The host keeps that phone's players in `H.seatsOf[pid]` (ids `pid/name`) and plays them like one-device play: the phone gets `{kind:'shared'}` with either the next player to hand it to (`handoff`), the player it is showing (`focus` plus that one `view`), or the `table`.
  - The phone answers with `focus` (who is holding it), `as` (a move for one seat), `host` (a table button), `again` and `lobby`. No relay change: these ride on ordinary `act` messages.
  - Ordinary phones can still join the same room with `#play`.
- **Game menu (gamemenu.js):** a ☰ button on whichever device runs the game (the passed device, the TV, the host's own phone, or the passed phone, which sends `{type:'menu', do:'pause'|'resume'|'remove'|'end', id}`).
  - **Pause** stops the game clock: `ctx().now` comes from `gameNow()`, which leaves out paused time, so deadlines keep their full time. Ticks, bots and moves wait, and phones get `{kind:'paused'}`.
  - **Remove a player** starts the game again without them (scores kept). Games need no code for any of this.
- **No (`#hostplay`):** the host joins the room as a player (stored as `hostpid`).
  - The host switches between **My screen** (their `playerView`) and **Table** (the shared screen with the host buttons).
  - The host's own screen only redraws when their view changes. A dot on Table says something happened there.
  - It jumps to My screen when it's their turn, and to Table when the game ends.

Both modes share these:
- **Every phone gets a TABLE drawer:** the public view drawn with the game's `host()` screen, read only (no buttons), in its own overlay so it never rebuilds the phone's own buttons. Players waiting for the next game can watch through it too. Phones get `table` (the `publicView`) next to their own `view`; it never holds a secret.
- **The host never plays an event sent `to` one phone,** unless the host is that player, so a private buzz can't give anyone away.
- **A `flash` also buzzes every phone:** the phone light show.
- **The recap:** when a game ends, the host shows **THE NIGHT IN NUMBERS**.
  - Winner (biggest score gain), Fastest finger / Deep thinker (average time from being waited on to acting), and Busiest hands.
  - Games can add their own awards with an optional `recap(match)` returning `[{ title, name, line, tone? }]`.
  - Winners go into a **Hall of Fame** kept on the host device and shown in the lobby.

## Game module contract (`games/<id>/game.js`)

All functions are pure state changes (no DOM, no network, no timers), so they
run in the browser and in Node tests alike. `ctx` is `{ now, rng }`.

| Export | What it does |
|---|---|
| `meta` | `{ id, title, tagline, minPlayers, maxPlayers, theme? }` |
| `options` | settings schema: `{ key, label, type: 'seg' \| 'multi', choices: [[value, text]], hint? }` |
| `defaultOptions()` | default settings |
| `newMatch(players, options, carry)` | a match (a series of games). `players`: `[{ id, name, score }]`. `carry` is the previous match's `carry` (fairness history, used decks) |
| `startGame(match, ctx)` | deal a new game, return events |
| `act(match, pid, action, ctx)` | a player did something. Validate everything: actions come from phones |
| `hostAct(match, action, ctx)` | a host-screen button (or `{ type: 'buzzer' }` from hardware) |
| `tick(match, ctx)` | called every 400 ms; return events if a timer fired, else `null` |
| `pending(match)` | ids who must take a private turn now (one-device mode passes the device to them in order) |
| `publicView(match)` | what the shared screen shows. **No secrets.** Include `players` and `handoffLabel` |
| `playerView(match, pid)` | what one player's screen shows. Only what's drawn; include `players` |
| `chatChannels(match, pid)` (optional) | the secret chats this player can use right now: `[{ id, label, tone, quick: [phrases] }]`. Only for players who must not talk out loud (a hidden team that knows each other, the dead). Return `[]` once the game is over |
| `meta.serif` (optional) | use the old-world Cinzel display font |
| `bot(match, pid, rng)` (optional) | a practice bot: returns the action this player would take now, or null. With it, "+ Add a bot" appears in one-device setup and in the party lobby; bots (ids `bot:N`) fill seats, act a beat after each move, are never sent messages, and never get the device passed to them. Only for games played on the screen, not talking games |
| `tips` (optional) | short tips, `[{ bn, en }]` or plain text, shown in turn on the pass-the-device and waiting screens |
| `meta.bangla` (optional) | Bangla first: platform screens (menus, lobby, handoff) follow each device's language setting; `meta.titleBn`, `meta.taglineBn` give the Bangla title. Text in both languages is `{ bn, en }`; `tr()`, `num()`, `taka()` in `platform/web/i18n.js` pick and format it. Option labels and `flash` texts may be `{ bn, en }` too |
| `recap(match)` (optional) | extra end-of-game awards for the recap: `[{ title, name, line, tone? }]`. Public facts only |

### Secret chat

The runtime handles everything else about chat (platform/web/chat.js):
- **On the host:** messages are stored per channel (capped at 300) and rate-limited per player.
- **On the phones:** each phone gets only its own channels, in a floating drawer kept outside the game screen, so new messages never redraw the game.
- **A chat lasts one game.** When the game ends (or the host goes back to the lobby) every message is deleted from the host, the phones and saved data. Nothing is revealed; the end screen shows only who won and who was who. The next game starts with empty chats.
- **One-device mode:** no chat, since there's one shared screen.

Rules, checked at every phase of every simulated game and fuzzed game by
`platform/test/chat-rules.js` (call `checkChannels` from your game's test.js
and add the game to `TEAM` in stress.js):
- A phone is in **one chat at most**: the team chat or the ghost chat, never both.
- The ghost chat is exactly the dead. A dead teammate loses the team chat, so a
  ghost can't pass on what the dead know.
- The team chat is exactly the living members of the hidden team.
- The host drops any message sent to a chat that player isn't in, and when a
  phone loses a chat (death, game over) its drawer closes and anything
  half-typed is thrown away, so a team message can't land in the ghost chat.

Return values from `startGame`/`act`/`hostAct`/`tick` are **events**:

| Event | Effect |
|---|---|
| `{ type: 'sfx', name }` | a sound from `fx.js`: `tap beat reveal buzz drum win lose twist chime thunder whisper scream creak`; 8-bit `blip select hit coin powerup step chiproll fall`; Wired Ink `click snap zap hum tick` |
| `{ type: 'say', text }` | shown as a subtitle on the host (or the one device); there is no computer speech voice |
| `{ type: 'say', clip, core? }` | plays the owner's recorded line `platform/web/voice/my-<clip>.mp3` with its subtitle (from `voice/lines.json`) revealed word by word as it is spoken. At the Narrator: big moments level only `core` lines play (games mark a line core only the first time). Other lines play at most once every four minutes, with twenty seconds between small lines, so nothing nags |
| `{ type: 'flash', text, tone? }` | full-screen flash (`red violet gold green`) |
| `{ type: 'suspense', text, ms? }` | drumroll pause before the next screen |
| `{ type: 'ambience', on }` | night drone on or off (host only) |
| `{ type: 'vibrate', pattern }` | phone vibration |
| `{ type: 'dice', values, sides?, who?, total?, label?, clip? }` | the roll shown big on the shared screen (tumbling dice, who rolled, the total, a label like Hit/Miss); `clip` (e.g. `num-8`) speaks the number, a short clip that plays every roll |
| any event with `to: [pid]` | goes only to those phones |

## Screens contract (`games/<id>/ui.js`)

- `host(view, ctx)` returns the shared screen. `ctx`: `mode` (`'pass'` or `'party'`), `nameOf(id)`, `act(action)`, `again()`, `lobby()`, `narratorToggle()`, and in one-device mode also `actAs(pid, action)` and `secretTurn(pid)`. It is also drawn read-only in every phone's TABLE drawer with `ctx.viewer = true` and no-op actions (its buttons are hidden there), so it must draw from `view` alone.
- `player(view, ctx)` returns one player's screen. `ctx`: `mode`, `me`, `nameOf`, `act(action)`, and in one-device mode `manual` + `done()` for secret turns.
- `rules()` returns the How to play content.

Build screens with the kit (`platform/web/kit.js`): `h`, `holdCard`, `card`, `orderList`, `pickGrid`, `progress`, `scoreboard`, `resultList`, `timer`, `handoff`, `optionsForm`, `toast`, `flash`, `suspense`, `fillGrid`.

**No game screen scrolls.** `mount` fits every screen to the window (`fitScreen`): first it hides anything with the class `optional` (tips, logs, extra notes), then on wide screens it flows a flex-column `main` into two columns (opt out with `no-cols`), and last it scales the screen down (never below 50%). Design so the last step isn't needed: the phone shows what you act on, the table shows the rest. For a board or a wall of cards, give `main` the class `fill`, put the board in a `fill-grow` box and call `fillGrid(grid, count, { aspect, extra, cols, box })`: it picks the card size (and column count, unless `cols` is fixed) that fills the space left. With `box`, the grid is sized to its cards inside that box, so a board's background hugs its squares. End screens use `resultList` (who was who and the scores in one list). Only How to play, setup, the launcher and lobbies may scroll: their `main` has the class `scrolls`. The browser test fails a screen that scrolls and lists every screen shrunk below 80%.

### Move effects (`platform/web/motion/`)

Each game wears one look, and its moves animate in that look. Every effect
returns a promise so a move can chain them; all of them need `motion.css`.
Live demos of each: `design/effects/`.

- **`pixel.js` (8-BIT TALES):** `shake`, `flashSprite`, `flashScreen`, `burst`
  (square particles), `floatText` (damage numbers), `typewriter`, `countTo`,
  `bounceLetters`, `ditherWipe`, `dissolve` (a sprite crumbles to blocks),
  `stepFlip`, `glitch`, `dieHTML` + `rollDie`, `hearts` + `loseHearts`, `hopTo`.
  Motion moves in hard steps; numbers use DotGothic16, never Press Start 2P
  (its 8 reads as an S).
- **`wire.js` (WIRED INK):** `drawIn`, `flow` (current charges a wire, then
  pulses race along it; `unlit` turns it off), `ride` (goods travel a wire),
  `spark`, `snapTo` (a plug snaps in), `swing` (levers, needles, switches),
  `lamp`, `odometer` (rolling digits), `tag` (+2 RICE pops up), `ping`,
  `morph` (a wire re-routes), `typeIn`. Works on inline SVG with HTML labels.

## Relay protocol

Same on both relays. `key` is the host key, which `/relay/info` only reveals to
requests from the machine running the relay.

| Request | Who | What |
|---|---|---|
| `GET /relay/info` | anyone | `{ urls, hostKey \| null, room, app }` |
| `POST /relay/host?key&game&title` | host | open the room; players get a `room` event |
| `GET /relay/host-events?key` | host | event stream: `{type:'roster',players}`, `{type:'act',pid,data}`, `{type:'hw',data}` |
| `POST /relay/send?key` | host | body lines `pid<TAB>json` (or `*`); each goes to that phone's stream |
| `POST /relay/kick?key&pid` | host | remove a player (their stream gets `gone`) |
| `POST /relay/close?key` | host | close the room |
| `POST /relay/shutdown?key` | host | laptop: stop the server. App: same as close |
| `POST /relay/join?name&pid?` | phone | `{ pid, name, room }`; duplicate names get a number |
| `GET /relay/events?pid` | phone | event stream: messages from the host, plus `room` and `gone` events |
| `POST /relay/act?pid` | phone | JSON body forwarded to the host as an `act` |
| `POST /api/hw` | hardware | JSON body (for example `{"event":"buzzer"}`) forwarded to the host |

Files are served from `/platform/web/` and `/games/` only; `/` redirects to the
launcher. Rooms are announced by UDP broadcast on port 47777:
`{"t":"gamenight","v":1,"game","title","port"}`. The laptop serves on port
3000, the app on 47800.

## Android app (`platform/android/`)

A WebView plus `Relay.java` (the phone can host), `Beacons.java` (finds rooms on
the WiFi) and Android text-to-speech exposed as `window.Arcade`. Built by
`build.sh` with aapt2, javac, d8 and apksigner. See platform/android/README.md.
