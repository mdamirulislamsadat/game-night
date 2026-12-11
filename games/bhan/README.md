# BHAN · ভান

Created by S.A.D.A.T.

Everyone gets the secret word, except the Fakers. Give clues that prove you
know it, catch the Fakers before they blend in, and don't get voted out by
mistake. 3 to 12 players.

Double-click **Play Game Night.bat** in the main folder, then pick BHAN. Or open the
Game Night app on a phone.

## A game

1. **Peek.** Everyone presses and holds their secret card.
   - The crew sees the word.
   - Blind Fakers see only the category.
   - Mirage Fakers get a similar word (Biryani vs Tehari) and don't know they're Fakers.
2. **Clue round.** One clue each, in the style the round dictates. There are 17
   styles: whisper, sound effects only, point at something, sing it, ghost
   voice… Sometimes a twist event hits the round too:
   - **Hint Drop:** the Fakers get secret hints.
   - **Double Trouble:** two players go out.
   - **Spotlight:** one player gives two clues.
   - **Interrogation:** the table quizzes one player.
   - **Detective's Lens:** someone secretly learns whether another player shares their word.
   - **Lightning:** half the time.
   - **Blackout Vote:** nobody may speak during the vote.
3. **Vote.** When time's up or someone buzzes, everyone votes in secret, or
   votes **Skip**. Most votes is out, unless Skip got as many or there's a tie.
   The player's role is revealed.
4. **Repeat** with the same word. The crew wins when every Faker is out. The
   Fakers win when they equal everyone else, or when a caught Faker guesses
   the word.

Fakers scale with the table: 1 for 3–5 players, 2 for 6–8, 3 for 9 or more
(adjustable).

**Special roles** (optional):
- **Detective:** scans one player per game.
- **Joker:** scores by getting voted out.
- **Ghosts:** players who are out bet on who the Faker is.

**Dares:** stuck? Take a dare and the clock pauses. If the table says you did
it, you get a secret hint:
- Fakers learn letters of the word.
- Everyone else gets a "clean read" on a player.

The losing side gets a dare at the end.

**Secret chat** (party mode):
- **Blind Fakers:** with two or more, they know each other and get their own chat.
- **Players who are out:** they talk in a ghost chat, since they mustn't talk about the word out loud.

Mirage Fakers don't know what they are, so they get no chat. When the game
ends, every chat is deleted.

## Bangla first (Dec 2026)

- **Language:** every screen, word, rule, hint, dare and chat phrase is in Bangla, with English as a per-device setting (the EN / বাং button top right). Hints count Bangla letters the way people read them (“ফু”, not a lone vowel sign).
- **Narrator:** the owner's recorded voice. "Time's up, who's lying?" at the vote, "Caught! …guess the word" when a Faker is caught, "The Faker wins" or "Bravo" at the end, plus a hum, a sigh, a gasp or a "shh" at smaller moments. Round styles show as subtitles only.
- **Look:** a jatra stage after midnight, with one bare bulb, a crimson curtain and the half-smiling, half-frowning mask on every card back (`bhan.css`).
- **Need help?:** a button under the controls shows what you can do right now, plus the tips.
- **Flashes** queue one after another and never cover the vote count.

## Owner feedback (27 Nov 2026) and what changed

| Feedback | Fix in v2 |
|---|---|
| The same seat kept getting the different word | Faker picks now favour whoever has faked least and almost never repeat last game's Faker (`fairPick`). Words come from a shuffle bag, so no repeats until the packs run out. |
| Twists didn't seem to do anything | 17 clue styles plus 7 twist events, each announced with a flash and the narrator's voice |
| One vote ended the game | Games now run round after round until a side wins |
| No way to skip a vote | Skip is on every vote |
| Fakers should scale with players, and the game should end when Fakers equal the rest | Both done |
| More fun than just guessing | Roles, dares for hints, loser dares, ghost bets, narration |

## ESP32 buzzer

`esp32/tell_buzzer/tell_buzzer.ino` turns the ESP32's BOOT button into a
buzzer that calls the vote. It works with BHOOTBARI too, where it rings the bell.

1. Fill in your WiFi details and the address the black server window prints for the ESP32 buzzer.
2. Upload the sketch from the Arduino IDE.

In one-device mode, press **B** on the keyboard instead.

## Files

- `game.js`: the rules.
- `ui.js`: the screens.
- `words.js`: word packs, each word in English and Bangla. Each pair is two words close enough to confuse.
- `bhan.css`: the jatra-stage theme and the mask.
- `test.js`: plays 400 random games and checks the rules.
