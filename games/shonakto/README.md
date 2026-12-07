# SHONAKTO · শনাক্ত

An Old Dhaka wedding, twenty-four guests, and one of them has killed someone
tonight. A light deduction game for 2 to 12 players in two sides, Bangla first
(English is a setting on each device). Created by S.A.D.A.T.

## How it plays

1. **Two sides:** the bride's side and the groom's side (one against one with two players).
   - Each side is secretly given one guest from the wall of 24 inked portraits.
   - Press and hold to see your guest.
2. **A turn:**
   - The side's asker picks one yes-or-no question from the list, about something you can see: looks, hair, face, clothes and things they wear.
   - The app answers truthfully about the other side's guest, and everyone who doesn't fit flips down.
   - The asker changes every question.
3. **Or name a guest instead of asking.**
   - Right: you win.
   - Wrong: you lose (or, in the settings, just lose your turn).
4. **Alibis:** the side that asks second starts with six guests cleared, because they were on the dance stage. This evens out going first (tuned to about 48–52%).
5. **The reveal:** the losing side's guest turns out to be the killer.
   - On the wedding-house roof, knife in hand (the owner's recorded line).
   - A different motive each game.

How to Play has jump links, a numbered turn, what you can and can't ask with
the four kinds of question, a worked example on real portraits, and tips.

## Fair and exact

- **Portraits:** drawn from traits by `platform/web/art/portrait.js`, so every answer matches the picture.
- **The wall:** no two guests give the same answers to every question, half are women and half men, and no names repeat.
- **What travels:** phones get the wall's seed, not the portraits, and rebuild the identical wall (a view is under 1 KB).

## Files

`game.js` (rules), `ui.js` (screens and How to Play), `shonakto.css`,
`test.js` (660 games at every table size, plus smart against sloppy askers).
