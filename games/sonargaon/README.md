# SONARGAON · সোনারগাঁও

Build the island, buy the river, ride the market. A trading game for 2 to 6
merchants of the old river capital, in Bangla first (English is a setting on
each device). Created by S.A.D.A.T.

## The board

A round board of water inside a carved rim. The middle is an island of 19
fields, dealt fresh every game:
- rice, cows, timber, bricks and gems;
- the Sundarbans in the middle, where the tiger lives.

The fields have number tokens, and the hot 6 and 8 never sit side by side.

Around the island runs a 40-square river road:
- 22 ghats in 8 rivers;
- 4 railway stations and 2 mills;
- Kopal cards and Zamindar's Letters;
- two taxes, Sadarghat, the Thana, Kheya Ghat and Go to Thana.

The four corners jut out as piers. Names and prices stand upright for the room.

## A turn

1. **Roll.** Every field with that number pays goods to the villages around it,
   for everyone (two to a town). Then your boat sails that far round the river.
2. **Land.**
   - An unowned ghat, station or mill: buy it, or the bank auctions it in secret bids.
   - A rival's square: pay rent.
   - Cards, taxes and Go to Thana do what they say.
   - Passing Sadarghat pays ৳200.
3. **Do anything, in any order:**
   - Build roads, villages, towns and scrolls with goods.
   - Build godowns and a Bandar with taka.
   - Sell to or buy from the bank at today's prices.
   - Trade with one player or offer a deal to everyone. The first to accept gets it, and anyone can counter.
   - Lend and borrow with terms and a pledge.
   - Mortgage, or play one scroll.
4. **Doubles roll again;** three doubles go to the Thana.

After everyone has played, the season turns (six seasons make a year). The
news arrives (Eid, a hartal, a flood, a cyclone, an import ship…), and the
market moves.

## Glory (first to 10, or 15)

| Island | River |
|---|---|
| Village 1, town 2 | A whole river 1 |
| Highway (longest road, 5+) 2 | Each Bandar 2 |
| Military (most Shikaris, 3+) 2 | River Lord (most squares, 5+) 2 |
| Secret Sanad 1 each | |

Nobody wins while they owe the Mohajon. When time runs out (4, 6 or 8 years),
the most glory wins.

## The rest

- **Seven and the tiger:**
  - Anyone with more than 7 goods loses half.
  - The tiger sits on the leader's best field, so it stops harvesting.
  - The roller takes a good from the leader.
  - A Shikari scroll sends the tiger anywhere.
- **The Thana** works like Monopoly's jail. You can leave by:
  - paying ৳50;
  - using a bail bond;
  - rolling doubles, with three tries.

  You still collect rent and goods while you're inside.
- **Loans:** you set the amount, interest per season, when it's due and a pledge. An unpaid pledge goes to the lender; with no pledge, the Mohajon takes over the debt. Nobody goes bankrupt; the Mohajon covers anyone who's short.
- **Prices** move with supply, demand, the season, the news, hoarding and inflation. The bank buys at the price and sells at 1.5×, three a turn.

## Modes

- **One device:** whoever's turn it is gets the device. Their screen shows the whole board, what happened since their last turn, and their own goods and taka.
- **Party:** everyone plays on their own phone, with the board on every phone and the TV.
- **The TV recap** adds Richest, Most ports and Longest road awards.

## Files

| File | What it holds |
|---|---|
| `game.js` | The rules: pure state changes. |
| `text.js` | Seasons, news, cards and scrolls, in Bangla and English. |
| `ui.js` | The screens. |
| `board-view.js` | The persistent 3D board inside screens. |
| `sonargaon.css` | The game's styles. |
| `test.js` | 300+ simulated games. |

The board itself is `platform/web/three/sonar3d.js` and `sonar-data.js`. The
narrator plays the owner's recorded lines from `platform/web/voice/`.
