# How far can you push it?

Measured 28 Nov 2026 on the owner's laptop (RTX 5070 laptop, Windows 11).
Rerun with `npm run stress`, `npm test` and `npm run e2e`.

## Players

| Game | Players | Best at | Notes |
|---|---|---|---|
| BHAN | 3–12 | 5–9 | 1 Faker for 3–5 players, 2 for 6–8, 3 for 9+ |
| BHOOTBARI | 4–12 | 6–10 | 1 Possessed for 4–6, 2 for 7–9, 3 for 10+ |
| NASHKOTA | 4–12 | 6–10 | 1 Saboteur for 4–6, 2 for 7–10, 3 for 11–12; Engineer and Medic from 7 |
| BONRAJ | 2–8 | 4–6 | odd numbers fight a wild team each round; 2 players play best of 3 |
| SHONAKTO | 2–12 | 2–8 | two sides; the asker rotates every question |
| NOUJUDDHO | 2–12 | 2–8 | two sides; the captain rotates every shot |
| SONARGAON | 2–6 | 3–4 | a fresh island every game; median about 22 rounds (60–90 min) |
| PATALPURI | 2–8 | 3–5 | monsters scale with the party; the Cursed hero needs 4+ |

The room itself holds **16 phones**. The 17th is turned away with a message.

## The game server (16 phones on one laptop)

| Test | Result |
|---|---|
| Screens pushed to phones | ~7,900 a second (300 rounds × 16 phones, 3 KB each) |
| Taps received from phones | ~2,800 a second (16 phones × 50 taps at once) |
| Tap → host → phone round trip | ~25 ms typical, ~30 ms worst |

A game night generates maybe one screen update a second, so there is roughly
a thousand times more headroom than you need. Real WiFi adds a few
milliseconds; a weak signal is the only realistic bottleneck.

## Crash-proofing

Every game was hit with **60,000 random and malformed actions** at its maximum
player count:
- wrong types, fake players, negative and huge numbers, 5,000-character strings
- votes for people who aren't in the game, actions in the wrong phase
- host buttons pressed at random

None of them crashed, corrupted a game or leaked a secret.

| Game | Update every phone at max players | Biggest screen sent |
|---|---|---|
| BHAN | 0.08 ms | 1.1 KB (both languages travel together) |
| BHOOTBARI | 0.06 ms | 1.9 KB |
| NASHKOTA | 0.04 ms | 1.2 KB |
| BONRAJ | 0.05 ms | 5.4 KB |
| SONARGAON | 0.09 ms | 2.9 KB |
| PATALPURI | 0.03 ms | 1.2 KB |

## Real browser play (`npm run e2e`)

All 6 games were played start to finish in Chrome, in both modes (12 runs, all
passing), with:
- **Host:** a tablet in landscape (Galaxy Tab S10 FE size), rotated to portrait mid-game.
- **Phones:** in portrait and landscape, with one rotated mid-game.
- **Names:** a 16-character name with an emoji.
- **Layout:** a sideways-overflow check on every screen, every few steps (none found).
- **Secret chat in NASHKOTA** (7 players, 2 saboteurs):
  - Only the saboteurs see the chat button.
  - Messages arrive with an unread badge, and crew phones can't see the chat.
  - A crew phone that fakes a message into the saboteur or ghost chat is ignored.
  - At game over the chat is gone from the TV, every phone and saved data, and the next game's chat starts empty.
- **Chats never overlap:** checked at every phase of 1,700 simulated BHAN, BHOOTBARI and NASHKOTA games and 180,000 fuzzed actions. Nobody is ever in two chats, the living never see the ghost chat, and the dead never keep their team chat.

## Long sessions

60 games in a row in one session: what each game remembers between games
(fairness history, used words and omens) stays under 1 KB, so a long night
never slows down or fills the browser's storage.

## Balance (from each game's simulation)

| Game | Simulated result |
|---|---|
| BHAN | Crew and Fakers each win about half the time (400 games) |
| BHOOTBARI | The living win about two thirds of the time with fairly smart players (400 games) |
| NASHKOTA | The crew win 34–73% depending on table size (900 games) |
| BONRAJ | Every one of the 18 beasts wins 39–53% of its battles (500 tournaments) |
| SHONAKTO | Both sides win at every size (660 games, about 50/50 with six alibis for the second side); smart askers beat sloppy ones about 4 in 5 |
| NOUJUDDHO | Both sides win at every size from 2 to 12 (660 games: 351/309); going first wins 54% |
| SONARGAON | Islanders, river lords and traders all win (300 games: about 62/20/18%); 85% end on glory, the rest on time; no seat dominates |
| PATALPURI | Normal 63–80% survival, Brutal 41–57%, Cursed games harder (1,200 runs) |

Simulated players aren't real people. Expect real tables to differ; tell
the developer which game felt lopsided so it can be retuned.
