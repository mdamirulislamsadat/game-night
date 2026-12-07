# NASHKOTA

Your ship is dying, and someone on board wants it dead. A space sabotage game
for 4 to 12 players. Created by S.A.D.A.T.

## How it plays

- **Shift:** a system is failing and needs a target amount of power. Everyone,
  the dead included, secretly plays one card from their hand.
  - Crew cards are positive.
  - Saboteurs hold a negative sabotage card that recharges every other shift.
  - Saboteurs also pick who dies.
- **Report:** the cards are revealed shuffled, so nobody knows who played what.
  Enough power repairs the system; too little damages the hull. Then the bodies
  are found.
- **Meeting:** argue, then vote someone out of the airlock, or skip.

**Roles at 7+ players:**
- **Engineer:** watches two players each shift and sees both their cards, but
  not who played which.
- **Medic:** shields one person a shift.

**Secret chat:** Saboteurs plot in their own chat, and the dead talk in a
ghost chat. A dead saboteur leaves the saboteur chat for the ghost chat. When
the game ends, every chat is deleted.

## Winning

- **Crew:** repair 4 systems, or eject every Saboteur.
- **Saboteurs:** break the hull, or equal the crew.
- **Frenzy:** when the crew outnumber the Saboteurs 4 to 1, the Saboteurs kill twice.
- **Lockdown:** when the crew are down to twice the Saboteurs or fewer, nobody
  can be killed any more.

## Balance

`test.js` plays 900 games with simulated players. The crew win between 34% and
73% at every size from 4 to 12. Repairs, ejections, broken hulls and lockdown
endgames all happen. Six players with one Saboteur is the most crew-friendly
size; pick 2 Saboteurs there if your crew is sharp.
