# Ideas backlog

What to build next. Finished games live in `games/` (see games/README.md).
Every idea here is an original design inspired by a genre, not a copy of an
existing game.

**Tone (owner, 28 Nov 2026):** the players are adults, so never a kids' game.
Murder, horror, war and wiping out civilizations are all welcome. The only
line: no nudity, sexual content or crude stuff in front of family.

## Built

Six games in one launcher (games/README.md), each tested to its limits (games/LIMITS.md):
- **TELL v2:** word bluffing with rounds, Skip, twists, roles, dares and ghosts.
- **HAUNT v1:** supernatural detective with night actions, evidence, ghost signs and narration.
- **AIRLOCK:** space sabotage (inspired by the K card game and Among Us) with secret power cards, kills, meetings, and saboteur and ghost chat.
- **BEASTBOUND:** creature battler (inspired by creature-collecting series) with an element wheel, evolution and a tournament.
- **EMPIRES OF ASH:** civilization war with secret orders, raids, Wonders and barbarian hordes.
- **DICE & DOOM:** dungeon crawl (inspired by tabletop RPGs) with the app as dungeon master and an optional Cursed traitor.

**Platform:**
- One-device mode, and phone parties through the laptop or a phone.
- Secret team and ghost chat. A chat lasts one game and is deleted when the game ends.
- Tablet and rotation support.
- The Android app (built, untested on a real phone) and the ESP32 buzzer.

**Next big steps** (waiting for the owner's "go"): online play, and the Android app tested on real phones.

## Next games: thrilling, supernatural, detective (phones, family)

| Idea | The hook | Why it's fun |
|---|---|---|
| **SÉANCE** | One player is the Ghost, who secretly knows how they died (who, where, with what), drawn from a generated mystery. The living ask yes/no questions; the Ghost answers by dragging a planchette on their phone to YES / NO / MAYBE or one letter. Each answer drains the candle (a timer). Solve it before the candle dies. | Co-operative dread: everyone races the candle together, and how you died gets grim. |
| **MIDNIGHT CASE** | A generated murder mystery. Each phone gets different clue cards (alibis, overheard lines, a torn letter), which must be read aloud, never shown. One player is the Shadow, whose cards are subtly falsified. Accuse the culprit and the motive in three rounds. | Pure detective work plus a traitor. |
| **BODY SNATCHER** | TELL meets infection: each round a Faker may secretly convert one crew member, who switches teams and gets the Faker's word. The crew must win before everyone turns. | The paranoia grows every round. |
| **ALIBI** | Two suspects get the same rough story outline, then are questioned separately (pass the device: one leaves the room). Everyone else hunts for details that don't match. | Great with siblings who know each other's tells. |
| **WHISPER DOWN THE HALL** | A spooky phrase passes phone to phone as a voice recording (record, the next player listens once and re-records). The whole chain plays back at the end. | Big laughs. Needs microphone access, which works in the app (browsers block it on plain-HTTP WiFi addresses). |
| **CURSED AUCTION** | Bid on mysterious items. Some are cursed; only some players got a peek. Bluff, bid, dump cursed items on others. | Bluffing for people who don't like word games. |
| **THE LAST LANTERN** | A survival game: each night everyone secretly chooses to share oil, hoard it, or check on someone. One player is the thing in the dark. | Social choices, quick rounds. |
| **EMPIRES OF ASH** | Everyone rules a kingdom on a map shown on the TV. Each round: build, trade, raid or burn a neighbour, all chosen secretly on phones and revealed at once. Some generals are secretly loyal to someone else. Last empire standing, or the one that wiped out the most. | Civilisation-building, betrayal, and razing your sibling's capital. |
| **BLOODLINE** | A dying patriarch, a fortune, and a family of heirs. Each night someone can poison, forge the will, or bribe the lawyer. Each morning the will is read and changes. Survive and inherit. | Murder-mystery family drama, about a family that isn't yours. |
| **SIEGE** | The castle must hold for seven nights. Everyone secretly assigns their soldiers to walls, but a traitor inside opens a gate. Every breach costs lives, and the TV shows the walls falling. | Co-operative war with a saboteur. |

## Powers, magic and creatures (owner's request, 28 Nov 2026)

Inspired by tabletop fantasy, creature-battler series and video games turned
into card games. Everything is original: no borrowed creatures, names or
one-to-one copies of another game's mechanics.

| Idea | The hook |
|---|---|
| **BEASTBOUND** (creature battler) | Everyone is a tamer with original elemental beasts across 8 elements (Ember, Tide, Gale, Stone, Spark, Shade, Bloom, Frost), each beating two and losing to two. Battles: both players secretly pick a beast, a move and a charge level on their phones, then the TV plays the clash. Beasts gain XP, evolve at power thresholds, and can be captured from wild encounters or traded. Ends with a tournament bracket on the TV. |
| **DICE & DOOM** (the app is the dungeon master) | Pick a class (Warlord, Hexblade, Ranger, Alchemist, Bard, Necromancer) with STR, MAG, AGI and WIL stats. The app narrates rooms, rolls a d20 with dramatic animation on the TV, and makes everyone vote on choices. Loot, curses, permanent death, levels that carry across game nights. Optional twist: one hero is secretly cursed and serves the dungeon. |
| **ARCANE DUEL** (spell-duel card game) | A hand of spell cards on your phone; mana grows each turn; everyone casts at once, so counterspells are guesses. Build your deck between duels as your mage levels up. Quick 1v1 or free-for-all. |
| **POWER STRUGGLE** (bluff your power level) | Everyone gets a secret power level from 1 to 100 plus one ability. Challenge, ally, betray. Losing a challenge halves your power, winning absorbs some. The last one standing ascends. |
| **ASCENSION** (gods and civilizations) | EMPIRES OF ASH with divine powers: each player is a god raising a civilization. Spend faith on miracles (plague, flood, golden age) or smite rivals. Destroying a civilization steals its worshippers. |

**Video game genres as table games (original designs):**
- **Battle royale:** LAST ONE OUT, where the zone shrinks every round on the TV map and you loot and bluff your position.
- **Heist:** THE VAULT, where each player has a specialist skill and one is the informant.
- **Survival crafting:** WASTELAND, where you gather by day and raid camps at night.

**Powers in the existing games:**
- **TELL power-ups**, earned from dares and sharp votes:
  - **Veto:** cancel one vote result.
  - **Peek:** see one person's vote.
  - **Double Vote.**
  - **Shield:** survive a vote once.
  - **Swap:** a Faker trades words with someone.
- **HAUNT relics and dark powers:**
  - **Holy Salt:** blocks one night action.
  - **Spirit Box:** ask a ghost one question.
  - **Exorcist class:** banishes instantly once, but dies if wrong.
  - **For the Possessed:** Silence a player for a day, Curse a vote, or swap two people's evidence traits.
- **Profiles and power levels across every game:** each player keeps an avatar, XP, a level and earned titles (Mastermind, Ghost Whisperer, Beast Lord) that grow with every game in the app.

## Online and cross-platform (plan, checked 28 Nov 2026)

Today Game Night works on the home WiFi: the laptop server, the Android app,
and any browser (PC, Android, iPhone Safari) that joins it. The next step is
playing online from anywhere:

1. **Online rooms:** run the same relay protocol on Cloudflare Workers with
   Durable Objects (one realtime room per game). The free plan covers it:
   100,000 requests a day, which is far more than a game night uses. Rooms get
   short codes like `WOLF-42` instead of WiFi addresses.
2. **One link for every device:** host the games on Cloudflare Pages with
   HTTPS. Phones and PCs open the link and install it to their Home Screen:
   - **Android and PC:** Chrome offers Install.
   - **iPhone:** Share, then Add to Home Screen. Since iOS 26 it opens full screen like an app.
3. **Keep offline mode:** the laptop server and the Android app keep working
   on WiFi with no internet, like now.
4. **A native iPhone app:** only if wanted later. It needs a Mac and Apple's
   $99-a-year developer account. The Home Screen web app avoids both.

Needs from the owner: a free Cloudflare account (they create it and log in
themselves).

## Fun features for every game

- **Bangla mode:** a বাংলা word pack and Bangla narration. Android's Google voice speaks Bangla; the laptop needs a Bangla voice installed.
- **Darker word packs for TELL:** Crime Scene, Weapons, Monsters, Disasters, Wars, Famous Villains.
- **Family word and dare packs:** add your own words and dares (inside jokes, cousins' names, local places) from a settings screen.
- **End-of-night awards:** Best Liar, Sharpest Eye, Ghost Whisperer, Most Dramatic Dare, chosen from what happened in play.
- **Season leaderboard:** scores that last across game nights.
- **Emoji reactions:** phones send 😱 😂 🤔 that float up on the TV.
- **Selfie avatars** in the app (camera access works there).
- **Room effects through hardware:** the room flashes red when a Faker is caught.

## Hardware hooks (ESP32)

Already built: the BOOT-button buzzer (`games/bhan/esp32/`), which calls the vote in both games.

- **Big arcade buzzer:** a 16mm metal button for ৳75 (Microspark), wired to the same sketch.
- **Game-reactive lights:** a WS2812B LED strip running WLED. The host page calls WLED's web API on the WiFi: red for Faker caught, purple for night, green for crew wins.
- **"Who moved?" radar:** an LD2410C (৳740, RoboticsBD). For HAUNT in one-device mode with everyone's eyes closed, it catches anyone who moves.
- **Clap to call the vote:** a sound sensor (৳99) on the ESP32.
- **Score display:** an OLED (৳296) on the ESP32 showing live scores from the relay.
- **Tilt controller:** an MPU6050 (৳296) for the future 3D games.

Prices were checked 27 Nov 2026 on microspark.app and store.roboticsbd.com. Ask for a fresh check before buying.

## The 3D "grand home" version (owner's plan)

The platform already separates rules, screens and networking, so a 3D version
can reuse the rules and relay and only swap the screens:

- The host renders a three.js house (the HAUNT household, or a TELL interrogation room). Phones stay as private controllers.
- Characters walk to rooms during HAUNT nights, and evidence appears as objects in the scene.
- Later: the LD2450 radar puts real people's positions into the 3D house (prototypes/home-radar).

## Open questions for the owner

- Which new game first: BEASTBOUND (creatures), DICE & DOOM (app as dungeon master), EMPIRES OF ASH or ASCENSION (build and destroy), BLOODLINE (family murder), MIDNIGHT CASE (deepest detective), SÉANCE (co-op horror) or BODY SNATCHER (TELL with infection)?
- Online play: set up the Cloudflare account so rooms work from anywhere, and on iPhones?
- Is Bangla mode wanted now? It changes how word packs and narration are written.
- Should the losing side's dare be required, or vetoable by the table?
- Should HAUNT reveal a role when someone dies? (Now: yes. Harder mode: no.)

## Trading at the table (owner's request, 2026-11-29)

The owner loves Catan's trading: on your turn you offer any mix ("1 Tea for 3 Rice", "2 Bricks + a Fish for your Jute") to whoever agrees. The haggling happens out loud, because everyone is in the same room; the app only builds the offer, shows it on everyone's phone (Accept / Counter / No), checks nobody offers what they don't have, and makes the swap. The shared piece is `platform/web/trade.js` (composer, offer card, `validTrade`, `applyTrade`); SONARGAON's How to Play shows it working.

Rule everywhere: on someone's turn, every trade must include them (no deals behind their back). In one-device mode the other player taps Accept on the same screen.

How each game uses it:
- **SONARGAON:** goods and gold, any combination. Ports' 2-for-1 market is the fallback when nobody will deal.
- **BEASTBOUND:** swap cards from your hand (a beast for an item, two cards for one). Cursed items can be "gifted" in a trade, with the curse hidden until it's played.
- **DICE & DOOM:** heroes share loot, gold and potions freely. With the traitor option on, the traitor can strike secret bargains with the dungeon instead.
- **MIDNIGHT LAUNCH:** passengers barter tools and tickets between rounds (a torch for a life jacket). Dakats can offer bribes that only the receiver sees.
- **LINEUP:** trade answers. "I'll tell you one trait of my killer if you tell me one of yours." Each side picks which question to answer, and a lie costs a card if it's caught later.
- **NISHI:** no goods, but the Ojha can trade a reading for a vote ("vote with me and I'll tell you what I saw").
- **IRON TIDE and TELL:** no trading. Their fun is somewhere else.

## Looks, effects and card writing (owner's feedback, 2026-11-29)

- **Three looks, one per game.** Wired Ink: SONARGAON, IRON TIDE, LINEUP. 8-Bit Tales: DICE & DOOM, MIDNIGHT LAUNCH. Bengal Folk: BEASTBOUND, NISHI. Storybook Noir was dropped (too AI-looking). The owner called 8-Bit Tales perfect and loved the Wired Ink tiger, Petni and guest.
- **Bengal Folk lesson:** the tiger and Petni worked because they are flat colour and bold brush marks. Human faces drift to AI realism, so folk people get brush-line faces, eyes closed or small in the frame, and a flattening pass (`painter/flatten.py`).
- **LINEUP suspects are families**, not lone old men: a guest party at the wedding. Their traits must be visible in every style's painting.
- **Every move has an effect** in its game's look (design/effects/): 8-bit bursts, hit-flashes, wipes and crumbles; Wired Ink current, plugs, switches, gauges and rolling numbers.
- **Card writing** (style lab "How to read a card"): type, name, one roll number in its own box, one keyword, one line of twelve words or fewer. Inspired by Here to Slay's roll box and Gohin's "the power is the legend". Hover or hold a small card to read it big.
- **The mark** is "Created by S.A.D.A.T.", only where a publisher would put it: title, How to play, end screens, card backs. Never on card faces.

## The eight games, written out in full (2026-11-29)

The owner felt the games still lacked a lot. `design/games/` now holds each game's full design: what it was missing, a round step by step, what's on the table, every way to win, what ends it, what changes each game, what knocked-out players do, and how both modes work. Each game is scored before and now on nine checks (a real choice every turn, dealing with each other, several ways to win, nobody sits out, tension to a finish, different every game, ends on time, learn it in two minutes, its own idea).

Biggest changes:
- **NISHI:** the Nishi borrows a guest's voice to frame them; evidence cards are real traits of the Possessed; ordinary guests listen at a window; ghosts haunt; seven nights to the wedding.
- **MIDNIGHT LAUNCH:** decks and jobs with gauges, a one-on-one push rule plus one Blackout, river ghosts still work, storm cards, eight stretches to Barishal.
- **DICE & DOOM:** branching floors, monsters show their next move, simultaneous actions, torch oil as the clock, levelling, revives and ghosts, real traitor powers.
- **SONARGAON:** the season wheel changes the rules each round, Zamindar's Letters, embankments score, a two-year cap.
- **BEASTBOUND:** its own idea at last: the season wheel (beasts bloom in their season and sleep in the opposite one), bait, luring, Titans that wake in their season, omens, Fame at the mela.
- **IRON TIDE:** every player commands a ship, simultaneous orders, movement, reloading weapons, the storm closing rows, the Coastal Radar for sunk captains.
- **LINEUP:** Duel and Party modes; in Party a human Accomplice answers and may lie twice; question cards; dawn after 12 questions; a full reveal.

Still to make: Bengal Folk move effects, art for every card, How to Play lessons for seven games, and the balance simulations.


## Round 8: rebuilt from the owner's notes (2026-11-29)

The owner read the eight designs and answered game by game. `design/games/` now shows, for each game, what they said and what changed, the research behind it, who gets which role at each table size, and its 3D pieces.

- **Voice:** the computer Lewis is scrapped; every narrator clip now comes from the owner's own takes. The first Lewis lost the screams and picked up a British accent, so `voice2.py` (in the voice tool folder) uses Seed-VC's pitch-following model and copies the take's loudness back. Pitch match rose from 57% to 90% on average. A second option, "your voice, bigger", is the owner's take made deeper and cinematic with the accent untouched. The owner picks which one Lewis uses.
- **TELL:** Fakers already scale (1 for 3–5, 2 for 6–8, 3 for 9–12, capped by table size). New packs, live: World Famous and Deshi Monsters. Pop lost the not-famous-enough names (Iron Man, Gandalf, Naruto). Rule from the owner: only names nearly every Bangladeshi knows.
- **Secret screens, every game, live:** "Don't show this to anyone. It will ruin the game." on your own phone. One device: "Everyone else, look away." (in `kit.js`).
- **NISHI:** two truths, ghost or human (a Misir Ali-style doubt). The call: open the door or stay silent. The Shakchunni bride twist (the owner's idea, backed by folklore). The Ojha detects ghosts, the Daktar humans. The Kusum Papers, twelve story pages unlocked across game nights.
- **MIDNIGHT LAUNCH:** the owner says it's nailed. The dakat strike is now one rule with examples: alone together means a push is possible.
- **DICE & DOOM:** the owner found it dull and unclear. Rebuilt as Grandmother's Bag (Thakurmar Jhuli): three floors, three tales (Ghumonto Puri, the Aleya marsh, Rakkhosh Puri). Also: the Rakkhoshi queen whose life is in a caged bird, Kopal tokens that bend anyone's roll, the elected Sardar, cursed gifts, and three ways to play (Together, Teams, Every hero for themselves). It needs strong 3D voxel visuals.
- **SONARGAON:** the owner's design. The island plays like Catan/Uponibesh: 2 villages to start, a 7 means discard half over 7 cards, highway and military cards, scrolls. Around it, a 28-square river ring played Monopoly-style with your own boat; one roll does both. Goods from the island, taka from the ring. A floating market with supply and the six seasons. Loans, never bankruptcy. Win at 10 glory, or 15 as the Long game. Uponibesh's rulebook isn't online; the design follows the classic game plus the owner's notes.
- **BEASTBOUND:** the owner likes it ("a bit Pokémon, which is good"); the story can wait.
- **IRON TIDE and LINEUP:** the owner wants light games between the heavy ones. IRON TIDE went back to place-and-fire plus a cyclone forecast that shapes where you hide. LINEUP is a plain two-team guess-the-family. Parked: LINEUP's party mode with a lying accomplice, and IRON TIDE's orders and moving ships.
- **3D pieces for every game**, not just cards: listed in each design.

## Round 9: the owner's second notes (2026-11-29)

- **Voice:** the owner picked their own voice ("bigger") over Lewis. `myvoice.py` (voice tool folder) trims the clicks and mouth noises before the first word and after the last, shortens gaps longer than 0.45 s, and makes the voice deep, dark and calm. It needs no model, so it runs with Smart App Control on. `Make My Narrator Voice.bat` replaced the Lewis bat. 55 new lines are in `lines.json`: every game, the dice numbers (recorded in one take and cut apart automatically), and an emotion kit (laughs, gasps, screams, "শুনছো?"). The Record page has a "record these first" set and ticks off finished lines from `voice/made.json`.
- **TELL:** the not-knowing Faker already existed as "Mirage"; the setting now asks "Do Fakers know?" (They know / They don't know / Mixed).
- **NISHI:** harder for the killer: 1 killer up to 7 players, silence always survives, and a Final Reckoning where the guests name the killers and the truth. Two Signs every night, worded the same for ghost and human, each with a hidden ghost detail and human detail; looking closer reveals one. Human games have no Shakchunni and no Boba (blackmail and drugged-tea sleep paralysis instead), with the same surface wording.
- **MIDNIGHT LAUNCH:** the owner felt it was too close to NISHI. Now anyone can push anyone, and nothing is enforced; witnesses see who did it, and it's their word against the pusher's. Meetings only come from horns. No supernatural.
- **DICE & DOOM:** the owner found it confusing and thin on heroes and wanted real research. `design/doom/` (GRANDMOTHER'S BAG) holds 12 floor-tales and 4 boss-tales drawn per game (5,280 dungeons), 7 Party Leaders with quests, 12 companions, and spirits sorted KIND / BARGAIN / KNOWING / TRICKSTER / HOSTILE, all sourced (Thakurmar Jhuli, Lal Behari Dey, Bonbibi and Dakkhin Rai, Behula, the Vetala tales, Upendrakishore's ghosts, Bengal ghost lore). Every room has the same four steps, and the design page shows one room fully played out.
- **SONARGAON:** the owner named it a main attraction with DICE & DOOM. The ring is now 40 squares, Monopoly-complete: 22 ghats in 8 rivers, 4 stations, 2 mills, cards, taxes, godowns and a Bandar, mortgages, auctions, doubles and the Thana. Players lend to each other with terms and pledges, and the Mohajon is the last resort. Nine price factors, including Eid, hartal, hoarding and inflation. One device: the tablet passes to whoever's turn it is, showing the board, a "since your last turn" summary and only their own wealth. Phones: everyone plays on their own phone.
- **Look:** follow the designed effects (8-bit and Wired Ink), which the owner called insanely good, and keep every screen working on every device and in both modes.

## Round 10 (2026-11-29)

- **MIDNIGHT LAUNCH:** only dakats push, whenever they like, even in front of witnesses, and they can frame a witness. Passengers never push. (Round 9 wrongly let everyone push.)
- **DICE & DOOM:** the owner felt it was all Thakurmar Jhuli. The world is now THE TUNNEL (`design/doom/`), entered under Lalbagh Fort (the "no one comes back" legend) and drawing on all of Bengal: Tagore's Hungry Stones, Kajalrekha's needle prince (Mymensingh Gitika), Mount Qaf with jinn, paris and deo (Amir Hamza puthi), Sukumar Ray's spliced Hasjaru and Bakachhap, Gazi's painted scroll, and the Bostami turtles. That makes 17 floor-tales and 5 bosses (20,400 dungeons). Two more leaders: Kajalrekha and Tuntuni. THE DANGEROUS ONES: 16 monsters, each with its own rule.
- **SONARGAON:** the board is 3D now (`platform/web/three/sonar3d.js`, preview in `design/board/`), with no word-only tiles: paddy, cows, forest, kilns, gem mines, and Bangla names and numerals on every ring square with models (trains, mills, the Thana, the launch). The Thana works exactly like Monopoly's jail.
- **Bangla first** in every game, English as a setting. It goes in with each rebuild, starting with SONARGAON. The preview subtitles now default to Bangla.
- **Voice:** the owner recorded all 65 lines. `myvoice.py` tunes each into a character (lines.json "voice"): narrator, nishi (soft, ghostly woman), grandma, monster, two Byangoma birds, spirit. One take can mix voices ("segments": the Byangoma line). The dice numbers are split into 11 clips. The owner felt there was too much narration, so `core` marks the big moments, played once a game. Narrator: Big moments / Everything / Off goes in Settings.

## Round 11 feedback (owner, 30 Nov 2026). Building starts Friday or Saturday.

**Voices**
- The character voices (Nishi, grandmother, monster, birds, spirit) sound good, but none of the words are clear. Clarity comes first: lighter shifts, no layers that blur the words.
- The whisper lines were already whispered when recorded. Keep the spirit lines as the plain narrator voice, unprocessed.
- The current narrator voice works for the monster too. Use it, perhaps a touch deeper, as long as every word stays clear.

**TV mode (new platform feature)**
- When hosting a phone party, the host device asks "Is this device a TV?"
- **Yes:** the device becomes a shared display, not a player. It shows:
  - general info: scoreboard, whose turn, timers, public events;
  - the general announcement narration through its speaker (the owner connects a speaker to it, so the room gets spooked).
- **No:** the host registers as a player, as now.
- Each phone still shows everything its player needs. SONARGAON's board appears on every phone too, not only on the TV.
- It must work on any device: TV browser, laptop, tablet, phone.
- Add fun TV-only extras, for example:
  - ambient sound and lighting per game;
  - dramatic reveal animations and suspense countdowns;
  - a live event feed and the SONARGAON board in big 3D;
  - NISHI's call and other big-moment scares on the room speaker;
  - an end-of-game recap.
- Secrets never reach the TV: it gets publicView only.
- **Joining screen on the TV:** while people join, the TV shows each one arriving, with their name and device (for example "Rafi · Samsung tablet") and an entrance sound and animation. When everyone is in, the host starts and the game begins. Caveat: on home WiFi (plain http) browsers hide the exact phone model and only reveal the kind of device (Android phone, iPhone, tablet, laptop). The Game Night Android app can send the real model name.

### TV mode: more features (researched 30 Nov 2026)
What others do well:
- Jackbox: a room code on the TV, and players join from a phone browser. An audience of spectators joins on their phones and votes to affect the game.
- Gaming Couch: a QR code on the screen.
- Werewolf narrator apps: one device narrates the whole night.

Built for us:

**Joining and running the room**
- **Join wall:** a big QR code and room code on the TV. Each arrival slides in with name, device kind and portrait, and a sting plays. The host phone presses Start.
- **Host remote:** if the TV is a laptop or TV with no keyboard, the host's phone gets a remote: pause, volume, skip narration, remove a player, end the game.
- **Tea break:** the remote pauses the game. The TV shows "চা বিরতি" with calm music and freezes the timers.
- **Rejoin corner:** a small QR code stays in a corner so a dropped phone can rejoin.
- **10-foot type:** big Bangla type readable from across the room, and safe margins for TVs that crop the edges.

**Audience mode**
- People who aren't playing (elders, late arrivals) join on their phones as the audience. They never see secrets.
- In public moments they vote on small twists: bless or curse a roll in DICE & DOOM, pick the weather in SONARGAON, choose the next TELL pack.
- Reactions (gasp, laugh, fire, fear) float up the TV in public phases only, never at night.

**Spooky room effects** (the TV speaker plus every phone)
- **Night cover:** when eyes close, the TV goes almost black (one candle) and plays night sounds loud enough to hide tapping and movement. That's an old trick from table Werewolf.
- **Phone light show:** at big moments every phone flashes the same colour at once and buzzes, so the dark room lights up red for a death or gold for a win.
- **Walking footsteps:** sounds hop from phone to phone around the room in a random order, so they reveal nothing. The Nishi's whisper might come from the phone next to you.
- **Glitch scares:** rare, unannounced flickers on the TV (a face in the static, the lights "go out"). Safe for family, and never a clue.

**Drama on the TV**
- Suspense reveals: a slow card flip, a heartbeat, a drumroll, then the flash.
- A giant countdown ring with a ticking last 10 seconds.
- A Kahoot-style leaderboard between rounds where the bars race.
- A Bangla news ticker of public events ("খবর: ...").

**After the game**
- **Recap:** the true story replayed in order (who did what each night), now that secrets are safe to show.
- **Awards:** Best Liar, Most Suspected, Deadliest, Unluckiest Roller.
- **Hall of Fame:** this household's all-time wins and titles, saved on the host device.

**Per game on the TV**
- **TELL:** the category, clue order and timer. At the vote, arrows point at the accused, then the Faker spotlight.
- **NISHI and HAUNT:**
  - a village or manor map where lanterns go out as people die;
  - the morning "who was found" screen;
  - the Signs as eerie events (footprints, crows, cold wind);
  - the final reckoning, with everyone's guesses side by side.
- **MIDNIGHT LAUNCH:** the launch crossing the river, rocking in the storm, the horn, the splash.
- **SONARGAON:**
  - the big 3D board, with the camera flying to each move;
  - a weather forecast segment and a price board like a stock ticker;
  - auctions with a gavel, the tiger prowling, and bars over the portrait of anyone in the Thana.
  - (Every phone still has the full board.)
- **DICE & DOOM:**
  - the tunnel map lit as the party explores;
  - big 3D dice on the TV;
  - boss entrance cinematics and party health bars;
  - the audience can play wandering spirits.
- **IRON TIDE:** both fleets on the sea, with hits and explosions.
- **LINEUP:** the suspect wall.
- **BEASTBOUND:** card plays splashed big.

**Rules**
- The TV only ever receives publicView. e2e gets a TV-mode pass: secrets must never reach it.
- Phones can run any phone effect, but the phone light show and the walking footsteps are opt-in in Settings.
- **QR code on every host, TV or not:** whoever hosts (a TV, laptop, tablet or a phone that also plays) shows a big QR code plus the address on the lobby screen. Scanning it opens the join page on the home WiFi. It stays reachable mid-game (a small "Invite" button) for rejoining or late arrivals. It must work offline, so the QR code is drawn locally with no online QR service.

### TV mode: built (2 Dec 2026), first part
- **Done:**
  - "Is this device the TV?" on Host a party, plus the host-plays mode (My screen / Table).
  - The join wall: big QR code, glowing arrival cards with device kind and a chime.
  - Invite QR mid-game, and a TABLE drawer on every phone (read only, also for people waiting).
  - Night cover: dark room, candle, wind and crickets to hide tapping.
  - The phone light show (a flash also buzzes every phone).
  - THE NIGHT IN NUMBERS recap and the Hall of Fame.
  - Private events no longer play on the host speaker.
- **Next:**
  - Host remote for TVs without a keyboard, and the tea break.
  - Audience mode, reactions, walking footsteps and glitch scares.
  - Bangla news ticker, per-game TV shows, and game-specific recap awards (recap(match)).
  - The glassy 3D look for boards.
  - The Android app: send the real model name to the join wall.

### SONARGAON: built (3 Dec 2026)
- **The game:**
  - A playable game in `games/sonargaon/`, Bangla first with English per device.
  - Each game deals a fresh island; the river road has 40 squares.
  - Secret-bid auctions, the Monopoly-style Thana, Kopal cards and Zamindar's Letters, six seasons with news, and a moving market.
  - Loans between players and the Mohajon, scrolls, the tiger, godowns and Bandars.
  - Offers to everyone and counter-offers (from Colonist).
  - The owner's recorded lines as the narrator.
- **The board** (owner feedback 3 Dec):
  - Round, floating on water.
  - Names and prices stand upright for the room; symbols are printed on the squares so nothing covers the writing.
  - Corner piers carry the launch, the Thana, the ferry and the checkpost.
  - The field figures with mushroom-like hats are gone.
- **Balance (300 simulated games):**
  - The island style wins ~60%, river ~20%, traders ~18%; bots trade less than people.
  - About 85% of games end on glory; the median is about 22 rounds.
  - Seats are fair.
- **Still to do:**
  - 30-field island for 5–6 players.
  - Selling a loan to a third player.
  - Players choosing what to drop on a 7.
  - Animated boat sailing.
  - A Bangla news ticker on the TV.
- **Retire EMPIRES OF ASH?** SONARGAON was its rebuild (owner to decide).

### Round 12 (owner, 3 Dec 2026): names, tidy-up, a straightforward game
- **EMPIRES OF ASH is retired.** SONARGAON replaced it.
- **Every game has a Bangla name:**
  - DICE & DOOM → PATALPURI (পাতালপুরী)
  - TELL → BHAN (ভান)
  - HAUNT → BHOOTBARI (ভূতবাড়ি), until NISHI replaces it
  - AIRLOCK → NASHKOTA (নাশকতা), until MAJHNODI replaces it
  - BEASTBOUND → BONRAJ (বনরাজ)
  - MIDNIGHT LAUNCH → MAJHNODI (মাঝনদী)
  - IRON TIDE → NOUJUDDHO (নৌযুদ্ধ)
  - LINEUP → SHONAKTO (শনাক্ত)
  - Folder ids stay as they were (tell, haunt, airlock, beastbound, doom).
- **NOUJUDDHO is built.** It's the straightforward game the owner asked for:
  - 8×8 seas, so every square is 44 px on a phone.
  - Five river ships and three islands.
  - The cyclone forecast with landfall at round 6.
  - Bangla first, with the owner's recorded lines (battle stations, splash, the Padma sinking, the cyclone).

### Round 13 (owner, 4 Dec 2026)
- **SHONAKTO is built:** the wedding-murder lineup.
  - Its How to Play follows playguesswho's clarity: jump links, a numbered turn, what you can and can't ask, the four kinds of question, a worked example on real portraits, and tips.
- **NOUJUDDHO:** "fire again after a hit" is now a setting (the classic rule, from battleshiponline).
- **SONARGAON:** the number tokens float clear of everything and always draw on top; the kiln chimneys moved to the back of their fields.
- **Tidied:**
  - The game folders now carry the games' names (bhan, bhootbari, nashkota, bonraj, patalpuri).
  - The design folders doom and beastbound are now patalpuri and bonraj.
  - design/voice is in labelled folders (lines, raw, old, demo, lewis, takes).
  - The WhatsApp video and the reference sites live in `references/`.
- **Fixed:** big party updates could pass the relay's 64 KB limit, so phones silently stopped updating. The host now sends in pieces, and the stress test checks every game's per-phone update size.
- **Tests:** every game now plays in all three modes (one device, TV party, host plays), and the Bangla games also play a full game in English.

### Online play (not now; first make sure everything works locally)
Three ways, simplest first. Verify prices and limits on the live pages before choosing.
1. **A tunnel to the laptop** (Cloudflare Tunnel's free quick tunnel, or similar).
   - How: the laptop keeps running Game Night, and a public https link points to it.
   - Code changes: almost none.
   - First fix: the relay only gives the host key to requests "from this machine", and a tunnel makes every visitor look local. It must check the forwarded-for headers.
2. **A hosted relay with room codes** (for example Cloudflare Workers with Durable Objects).
   - How: the same protocol as the two local relays (a third twin). The host's browser still runs the game; phones anywhere join with a code.
   - Needs: the owner's own account (they sign in; I never handle the password).
   - Laptop: not needed to stay on.
3. **Peer to peer (WebRTC)** with a tiny matchmaking server.
   - Trade-offs: no relay bandwidth, but some home routers block direct connections, so it still needs a fallback relay.
- **Recommendation:** 1 to try it with family far away, then 2 for good.

### Next session: start here (paused at 67% of the weekly budget, 4 Dec 2026)
- **State:** everything passes: npm test, all 29 browser runs (every game and mode, plus practice with a bot) and the stress test.
- **Done 4 Dec:** BONRAJ matchup badges (Strong ×1.5 / Weak ×0.6) on every beast you can send in. The draft already used picture cards, and the moves already explained themselves.
- **Next:** the rest of the BONRAJ rebuild with the Here to Slay lessons:
  - pick your leader from picture cards, with a description panel;
  - every action labelled with its cost;
  - a challenge any player can throw in;
  - rule warnings shown right where they matter.
- **Then:** MAJHNODI (Among Us lessons), then PATALPURI (DDO lessons). See `../references/LESSONS.md`.
- **Budget:** the owner wants weekly usage to stay under 70%. Checkpoint after each part.

### Round 15 (owner, 4 Dec 2026): notes only, nothing built yet
**Every game:**
1. **The board gets the whole screen.** The board area is too small to see anything properly. Make it full-screen, and put deals, trades and actions in a side bar.
2. **Slower, readable pacing.** Things happen too fast to follow what's going on. Each move needs time to land: a short animation, a pause, a "what just happened" moment.
3. **Narration never talks over itself.**
   - SONARGAON's opening line must play in full before anything else.
   - Right now other lines and other players' dice numbers pile on top of it.
   - While the narrator speaks, play a little animation, and hold the next move until the line has finished.
4. **Clips get cut at the end.** The last word of the narration is cut off. Probably the edge trim in myvoice.py is too aggressive at the end, or the next clip cuts in. Fix the trim, and never cut a playing line.
5. **How to Play needs a walk-through game,** a guided tutorial where you learn by playing through the steps. It matters most for SONARGAON and PATALPURI.
6. **A "Need help?" button in every game where it applies.** Short reminders of the complex rules, plus a suggestion for this turn ("You can build a road: you have timber and bricks").

**SHONAKTO:**
7. **Questions are spoken.** The ready-made question list is only for bots. In the real game you ask any yes-or-no question out loud, within the rules, and the other side answers out loud. The app doesn't answer.
8. **You cross guests out yourself,** by tapping. Nothing flips automatically.
9. **The portraits must be much clearer,** like the reference: big, distinct faces and features, so descriptive questions are easy to ask and answer.

**SONARGAON:**
10. **Split the two boards.**
    - The island (the Catan/Colonist part) goes in its own panel, for example on the right.
    - The river ring (the Monopoly part) goes in its own panel, at the bottom or on the left, whichever suits.
    - Choosing options with both on one board is confusing.
    - Each panel's size follows how much it has to show at that moment.
11. **"Need help?" matters most here** (see 6): what you can do this turn, and reminders of the complex rules.

**Done 6 Dec 2026:**
- 2–4: The narrator never overlaps or drops a long line. While a long line plays, the game holds: a wave animation shows, taps wait, phones get the next screen after the line, and bots wait. Dice numbers are capped at 2 queued. All 65 voice clips were remade with a softer tail, so the last word is no longer cut.
- 6: Every game's player screens get a "Need help?" button under the controls, with the game's notes. SONARGAON has its own panel, which suggests what you can do this turn.
- 7–8: In SHONAKTO, questions are spoken by default. You cross guests out yourself and tap "End our turn". The list comes back only when one side is all bots.
- 9 (partly): The SHONAKTO portraits are cropped larger, with 3–6 per row depending on screen width. The faces themselves still need redrawing.
- 1 and 10: SONARGAON's board fills the left side, with the island bar on the right and the river bar below.
- Still to do: 5 (walk-through tutorials), 9 (redrawn faces), and full-screen boards for the other games.

**BHAN refresh, done 11 Dec 2026:**
- **Bangla first:** every word, rule, hint, dare and chat phrase, with English as a setting.
- **Narration:** the owner's recorded tell-vote, tell-caught and tell-faker-win lines, plus kit sounds.
- **Look:** a jatra-stage theme with the mask.
- **Need help?:** the help button is in.
- **Flash bug fixed:** "VOTE!" no longer shows on top of "Counting votes…" (flashes queue in kit.js).
- **Dares:** all 45 have Bangla (dares.js, `drawDareBoth`), and the secret chat speaks both languages.
- **Owner feedback while playing (11 Dec):**
  - "The Bangla number gets cut out": Hind Siliguri's ১ is a tiny hook. Bangla digits now come from a Noto Sans Bengali digits-only font.
  - "The options feel unrelated, so the Faker guesses easily": every pack is now split into families of 8 (street snacks, sweets, ghosts…). A caught Faker's 8 choices all come from the secret word's family.

**New mode: TV + one phone passed around, done 11 Dec 2026:** the laptop is the TV (`#tvpass`). One phone scans the QR (`#shared`), types everyone's names, and is passed from hand to hand for secrets and votes. The TV shows the table. It runs on ordinary relay messages, so both relays work unchanged. The browser test plays every game this way.

**More owner feedback while playing (11 Dec), all fixed:**
- **"The scroll doesn't adjust":** first fixed by opening every screen at the top. The owner rejected that ("when it's at the top you can't see what's under, when it comes down you can't see what was up"). **Now nothing scrolls:** every game screen fits the window on every device and mode (kit.js `fitScreen`). Extras marked `.optional` drop first, wide screens flow into two columns, and only as a last resort the screen is scaled down. Boards and card walls size themselves to the space that's left (kit.js `fillGrid`). Only How to play, setup, the launcher and lobbies may scroll (`.scrolls`). Big screens were reworked rather than shrunk: SHONAKTO's walls, NOUJUDDHO's seas (enemy sea big, your fleet as the small map), BONRAJ's draft (compact pool, tap to see a beast, then Lock it in), SONARGAON's phone screen (board plus a dock; Build, Market, Deal, Money, your river and the log open as a sheet over the board), and the end screens (who was who and the scores in one list, kit.js `resultList`). The browser test fails any screen that still scrolls and lists every screen that had to shrink below 80%.
- **"No exit, pause or remove player mid-game":** a ☰ game menu (platform/web/gamemenu.js) offers Pause (the game clock stops), Remove a player (the game starts again without them, scores kept), End this game and Exit to menu. The passed phone has it too.
- **NOUJUDDHO:** each player's own screen is tinted red or blue for their fleet.
- **Later idea:** let a game drop a leaving player without a fresh deal (a per-game `removePlayer`), for long games like SONARGAON.
- **NOUJUDDHO placement silhouette (done):** while hiding the fleet, pressing on the sea shows the chosen ship's shadow (red if it doesn't fit). Drag to move it and let go to drop. Drag a placed ship to move it, or tap it to pick it up. A mouse shows the shadow on hover.
- **Placement preview for other games (notes only, owner said not yet):** only where a player puts something with a shape or a position on a board, never where a plain tap is enough (votes, picks, cards to choose), because there it just confuses. Candidates:
  - **SONARGAON:** building a village, town or road shows it on the spot before you confirm.
  - **PATALPURI:** a hero's move shows the path and where they'll stand.
  - **BONRAJ:** dragging an item onto a pack slot shows which beast gets it.
  - Reuse NOUJUDDHO's pattern (pointer events plus a shade class on the target squares).
