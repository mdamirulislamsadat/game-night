# BHOOTBARI

Something followed you into the house, and it wears one of your faces. A
supernatural detective game for 4 to 12 players, narrated out loud.

Double-click **Play Game Night.bat** in the main folder, then pick BHOOTBARI. Or open the
Game Night app on a phone. With a phone party, put the host screen on a TV or
laptop where everyone can see the household board and the evidence.

## How it works

Some players are secretly **Possessed**: 1 for 4–6 players, 2 for 7–9, 3 for
10 or more. Everyone has a public **character** with three traits: something
they carry, a mark, and a scent.

- **Night:** everyone takes a secret turn on their phone.
  - The **Possessed** choose who the house takes.
  - The **Medium** reads one soul: Possessed or human?
  - The **Guardian** (6+ players) shields someone.
  - **Investigators** search a room. If the spirits walked there, they find a clue.
- **Dawn:** the narrator reveals who was taken (and what they were), plus one
  piece of evidence: "One of the Possessed smells of Jasmine." The household
  board shows who matches.
- **Day:** discuss, accuse, defend.
  - Ghosts can't talk, but each may send one sign. Innocent ghosts send a true
    trait. A cast-out Possessed may send a lie.
  - Stuck players can do a spooky dare for a secret clue.
- **Vote:** cast someone out, or Skip.
- **The living win** when every Possessed is cast out. **The Possessed win**
  when they equal the living.

Once per game the Possessed may **plant false evidence**, so not every clue is
true.

**Secret chat** (party mode): the living Possessed plot in their own chat, and
the dead whisper in a ghost chat. A dead Possessed leaves the Possessed chat
for the ghost chat. When the game ends, every chat is deleted.

The first night is calm by default: nobody is taken, so everyone gets one
clue-filled day first.

## Files

- `game.js`: the rules, traits and narration.
- `ui.js`: the screens, including the household board and evidence log.
- `haunt.css`: candlelight and night styling.
- `test.js`: plays 400 simulated games. It checks balance (the living win about two thirds of the time with fairly smart simulated players), that evidence is true except planted clues, and that roles never leak.
