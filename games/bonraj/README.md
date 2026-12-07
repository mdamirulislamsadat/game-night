# BONRAJ

Tame. Evolve. Battle. A creature-battling tournament for 2 to 8 tamers.
Created by S.A.D.A.T.

## How it plays

- **Draft:** a snake draft builds everyone's team of three beasts from a pool
  on the TV. There are 18 original species over 6 elements.
- **Elements:** each beats the next two on the wheel:
  Ember → Frost → Gale → Spark → Tide → Stone → Ember.
  - Advantage hits ×1.5, disadvantage ×0.6.
- **Battles:** all happen at once. Each exchange, both tamers secretly choose
  which beast fights (switching is free) and its move:
  - **Strike:** hit the enemy.
  - **Guard:** blocks 70% of a Strike.
  - **Charge:** your next Strike does double, but you take 1.5× if hit.
  - **Special:** once per battle per beast.
- **Evolution:** beasts earn XP for knockouts and for surviving wins. At 3 XP
  they evolve, with a new name, +30% HP and +25% attack.
- **Tournament:** Swiss rounds (2–4) with no rematches where possible. With an
  odd number of players, someone fights a wild team. The top two then meet in a
  grand final while everyone else bets.
- **Slow tamers:** "Too slow? Auto-pick", or the ESP32 buzzer, plays for anyone
  still choosing.

## Balance

`test.js` plays 500 tournaments. Every species wins between 39% and 53% of its
battles under random play, battles always end within 15 exchanges, and HP
never leaves its range.
