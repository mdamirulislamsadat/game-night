# PATALPURI

The dungeon is hungry. A dungeon crawl for 2 to 8 heroes, where the app is
the dungeon master. Created by S.A.D.A.T.

## How it plays

- **Heroes:** pick a class: Warlord, Hexblade, Ranger, Alchemist, Bard or
  Necromancer. Each has its own HP, roll bonus and a once-per-room power
  (Cleave, Hex, Volley, Elixir, Inspire, Raise Dead).
- **Rooms:** fight through monsters and events to a boss. Short runs have 5
  rooms, long runs 8.
- **A turn:** everyone picks Attack, Defend, Heal or their power, then the TV
  rolls the d20s.
  - A natural 20 crits for double damage; a natural 1 hurts you.
  - The monster then strikes back, once per three heroes. Some sweep the whole
    party.
- **Events:** the party votes, for example:
  - A shrine that wants blood.
  - A rotten bridge.
  - A chest that might have teeth.
  - A pale healer's tea.
  - An armoury.
- **Loot** after every fight. **Fallen heroes** become spirits who guide the
  living (+3 to a roll).
- **Cursed hero** (optional, 4+ heroes): one hero secretly serves the dungeon.
  - Their sabotaged attacks show fake misses and make the monster hit harder.
  - Once per dungeon, they can whisper to steer an attack.
  - Once per room, the party can purge: get the Cursed and everyone heals 10;
    get an innocent and they lose half their life.

**One device:** with no Cursed hero, nothing is secret, so everyone picks
their action right on the shared screen and the device never gets passed
around.

## Balance

`test.js` plays 1,200 runs with sensible simulated heroes:

| Mode | Party survives |
|---|---|
| Normal | 63–80% |
| Brutal | 41–57% |
| With a Cursed hero | 29–67% (Cursed games are harder) |
