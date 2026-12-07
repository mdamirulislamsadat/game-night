// The eight games, written out in full, round 8: rebuilt from the owner's
// notes. What they said and what changed, the research behind it, how a round
// goes, who gets which role at each table size, and the 3D pieces.
// Created by S.A.D.A.T.
import { shipArt } from '../../platform/web/art/ships.js';

// The nine things every party game here has to get right.
const CHECKS = [
  ['A real choice every turn', 'Not just rolling and moving: something to decide.'],
  ['You deal with each other', 'Trade, attack, bluff, team up.'],
  ['More than one way to win', 'So different players chase different plans.'],
  ['Nobody sits out', 'Knocked-out players still play, and no one is hopeless early.'],
  ['Tension builds to a finish', 'A meter that climbs and a big last moment.'],
  ['Different every game', 'Shuffled decks, events and roles, so night two isn’t night one.'],
  ['Ends on time', 'A fixed end, so big tables don’t drag.'],
  ['Learn it in two minutes', 'Explained by playing, one step at a time.'],
  ['Its own idea', 'Feels like nothing else in the box, or outside it.'],
];
const LEVEL = ['Missing', 'Weak', 'Solid'];

const LOOK = { ink: 'Wired Ink', pixel: '8-Bit Tales', folk: 'Bengal Folk', tell: 'Its own look' };

const G = [
  {
    id: 'tell', name: 'BHAN', look: 'tell', weight: 'Light', was: 'Built, stays', players: '3–12 players', time: '15–25 min',
    line: 'Everyone gets the secret word except the Fakers.',
    story: 'The one that already works. It keeps its rules; what changed is the words.',
    said: [
      ['Make sure the Fakers don’t stay at 2. With fewer than 5 players that’s no help.', 'It already scales, and now it says so plainly: Auto gives 1 Faker for 3–5 players, 2 for 6–8 and 3 for 9–12. You can pick 1, 2 or 3 yourself, and it never allows more Fakers than the table can hold.'],
      ['Word packs: Deshi, Deshi monsters, and only very famous world things, like Google, AI, Facebook, Instagram, Disneyland.', 'In the real game now. New packs: World Famous (Google, ChatGPT, Facebook, Instagram, Disneyland, KFC, bKash, Burj Khalifa…) and Deshi Monsters (Petni, Shakchunni, Mamdo Bhoot, Nishi, Boba, Bhoot FM…). Desh Life gained Padma Bridge, Metro Rail and Pohela Boishakh. Iron Man, Gandalf, Naruto and Minecraft came out; Batman, Meena, Shah Rukh Khan and Shakib went in.'],
      ['Looks solid; we’ll know more once we play.', 'Nothing else changes until you’ve played it.'],
      ['Have a version where the Faker doesn’t know they’re the Faker.', 'It was already there, hidden behind the name “Mirage”. The setting now asks plainly, “Do Fakers know?”: They know, They don’t know, or Mixed. A Faker who doesn’t know gets a similar word (Biryani instead of Tehari) and thinks they’re crew.'],
    ],
    round: [
      ['Deal', 'Phones show the word. Fakers see FAKER instead (and each other, with blind Fakers on).'],
      ['Clue', 'Round the table, everyone says one word about it.'],
      ['Twist', 'Sometimes a twist card lands: a whisper round, a seat swap, a hint for the Fakers.'],
      ['Vote', 'Everyone votes at once. The most-voted player is out and their role is shown.'],
      ['Last chance', 'A caught Faker can still win by guessing the word.'],
    ],
    table: [
      '9 word packs: Deshi Food, Desh Life, World Famous, Deshi Monsters, Animals, Places, At Home, Pop & Games, Jobs.',
      'Power-ups you earn (still to build): Peek (see one vote) for a sharp vote, Shield (survive one vote) for a finished dare.',
      'End-of-night awards (still to build): Best Liar, Sharpest Eye, Most Dramatic Dare.',
    ],
    tableTitle: 'What it has',
    roles: [['3–5 players', '1 Faker'], ['6–8', '2 Fakers'], ['9–12', '3 Fakers'], ['5 or more', '+ the Detective'], ['7 or more', '+ the Joker']],
    win: ['Crew: vote out every Faker.', 'Fakers: equal the rest of the table, or guess the word when caught.'],
    clock: 'Three rounds at most. About five minutes a game, so you play several.',
    different: ['A fresh word every game, dealt so the same words don’t come back early.', 'Twist cards and roles shuffle each game.'],
    out: 'Voted-out players become ghosts and keep playing in the ghost chat (already built).',
    modes: 'One device: pass it round to see your word. Phones: everyone sees their own.',
    items3d: ['Your word card flips over in 3D while you hold it.', 'A FAKER mask spins up when a Faker is caught.', 'Votes drop as brass coins into a glass jar on the TV, so you watch the pile grow.'],
    meter: 'FAKERS LEFT 1',
    lewis: 'The reveal, the last-chance guess, the win.',
    ask: 'Want a Family pack of your own inside jokes, typed in before the game?',
    before: [2, 2, 2, 2, 1, 1, 2, 2, 2], after: [2, 2, 2, 2, 2, 2, 2, 2, 2],
  },
  {
    id: 'nishi', name: 'NISHI', bn: 'নিশি', look: 'folk', weight: 'Heavy', was: 'Round 9: two truths, both hidden', players: '5–12 players', time: '35–45 min',
    line: 'Seven nights to a wedding. Strange things happen every night. Is it a ghost, or one of us?',
    story: 'Nilganj Zamindar Bari, monsoon 1994. Load-shedding every night, a cassette player in the courtyard, the youngest daughter’s wedding in seven days. Fifty years ago a bride named Kusum drowned in this house’s pond on her wedding night, and every wedding since has ended with someone found by the water. The elders say Nishi. The young doctor from Dhaka says sleeping powder and greed. They can’t both be right.',
    said: [
      ['Make it kind of hard for the killer to win.', 'The guests get a second chance at the end, the Final Reckoning, and a guest who stays silent always lives. At 5–7 players there is only one killer.'],
      ['Strange things should happen often either way: really supernatural when it’s a ghost, natural or scientific when it’s human, and never a giveaway, so at the end you can still guess who and what.', 'Every night two Signs happen, told in the same words whichever the truth is. Behind each one is a hidden cause, ghostly or human. Look closer and you learn a small true detail, so the truth can be worked out but is never handed over.'],
      ['When the game decides it’s human, there must be no Shakchunni and no Boba; something non-supernatural happens instead.', 'Done. On a human game the bride who comes back from the pond has been blackmailed, not possessed. A guest who wakes unable to move had real sleep paralysis from drugged tea, not Boba. The dawn report uses the same words for both, and only the last page says which it was.'],
      ['The other ideas were clever.', 'The call, the two experts, the wedding clock and the Kusum Papers all stay.'],
    ],
    core: ['Two truths, both hidden', 'At the start the app secretly decides what is really happening. GHOST: the killers are possessed by a real Nishi. HUMAN: the killers are relatives using the legend, with a cassette of voices taped at the gaye holud and sleeping powder from the kitchen. The killers know which they are. Everyone else sees the same strange nights either way, and has to work it out.'],
    round: [
      ['Night: visit, look closer, or stay in', 'Every phone shows the same screen, so nobody can tell roles from tapping. Visit a guest’s door, look closer at one of last night’s Signs, or stay in. Two guests in one room are safe tonight.'],
      ['The call', 'The killers call one guest in another guest’s voice. Your phone buzzes: “A voice is calling your name. It sounds like Moyna.” A real visit looks exactly the same. OPEN THE DOOR, or STAY SILENT.'],
      ['What happens', 'Open to a friend: you share the night and an alibi. Open to the killers: you’re found by the pond at dawn, unless the Lathial guards your door. Stay silent: you always live, but you wake unable to move and can’t vote tomorrow.'],
      ['Dawn: two Signs', 'Lewis tells what happened in the night: who died, whose voice was heard (usually a lie, to frame someone), and two strange Signs, in the same words whatever the truth.'],
      ['Day', 'Share what you saw (or lie about it), accuse, vote. The most-voted guest is locked in the cellar.'],
    ],
    strike: {
      title: 'Signs: the same words, two hidden causes',
      rule: 'Everyone hears the Sign. Only someone who looks closer (or the Ojha and Daktar, who check one each night) gets the true detail, and they can share it, or lie.',
      head: ['The Sign everyone hears', 'If it’s a ghost… / if it’s human…'],
      rows: [
        ['The lantern on the stairs went out by itself.', 'The lamp is full and ice-cold. / The kerosene has water in it.'],
        ['Wet footprints lead up from the pond and stop at a wall.', 'Bare and too small for any guest. / Sandal treads, and a pond-water pot under the stairs.'],
        ['Kusum’s wedding song, sung on the roof at 3 am.', 'No one could reach the roof; the ladder was locked. / A cassette player, still warm.'],
        ['Rafi woke and couldn’t move or speak.', 'Bruises on his chest, like someone sat there. / A bitter taste in last night’s tea.'],
        ['Every clock in the house stopped at 3:10.', 'Even the wind-up clock. / Load-shedding: only the electric ones.'],
        ['Moyna heard her dead grandmother call her name.', 'Others heard it too. / She was half asleep: a common trick of the mind.'],
        ['Fish bones on the bride’s pillow.', 'Raw fish, no one cooked any. / Bones from last night’s dinner.'],
        ['The cellar lock was opened from inside.', 'No scratches; it just opened. / Fresh brass shavings: a second key.'],
      ],
      after: '24 Signs in all. Each game deals a fresh set.',
    },
    extras: [
      ['The bride, both ways', [
        'If the bride dies, she walks back in at dawn, soaked from the pond, “remembering nothing”. Everyone hears exactly that.',
        'Ghost game: she is the Shakchunni now, a married woman’s ghost wearing her face, and her player joins the killers.',
        'Human game: the killers reached her first, with a letter that would ruin her family. She is blackmailed, not possessed, and her player joins them all the same.',
        'Either way, if she is still free on the wedding morning, the groom marries her and the killers win.',
      ]],
      ['The Final Reckoning', [
        'On the wedding morning, if any killer is still free, the guests get one last chance.',
        'Together they name the killers and the truth: ghost or human.',
        'Both right: the guests win, even now. Either wrong: the killers win.',
        'Every player also scores privately for naming the truth, so even a dead guest has something to play for.',
      ]],
    ],
    roles: [['5–7 players', '1 killer · Ojha · Daktar · Bou (the bride)'], ['8–10', '2 killers · + the Lathial'], ['11–12', '3 killers · + the Kobiraj and the Ghotok'], ['Any size', 'The Pagla can be switched on: he wins alone by getting locked up']],
    table: [
      'A portrait of every guest with three visible traits, from a pool of 18.',
      '24 Signs, each with a ghost detail and a human detail.',
      'Roles: Ojha (reads the ghost detail of one Sign), Daktar (reads the human detail), Bou (the bride), Lathial (guards a door), Kobiraj (one potion), Ghotok (links two guests), Pagla.',
      '7 night cards: load-shedding (no Daktar tonight), Kalboishakhi (no visits), full moon (three Signs), new moon (two calls).',
      'The bari: pond ghat, thakurdalan, kitchen, roof, cellar, and Kusum’s locked room.',
    ],
    win: ['Guests: lock every killer in the cellar, or get the Final Reckoning right.', 'Killers: equal the guests, or survive a wrong Final Reckoning.', 'Everyone: score for naming the truth at the end.'],
    clock: 'Seven nights, then the wedding. About five minutes a night.',
    different: [
      'Ghost or human changes every game, and so do the Signs.',
      'A night card changes one rule each night.',
      'Each killer has one Forgery: plant a false detail on one Sign.',
    ],
    saga: 'THE KUSUM PAPERS. After each game one page unlocks: Kusum’s diary, the doctor’s case notes, a police report from 1944, a letter that was never sent. Twelve pages tell the whole story of the house, and the last one says what really happened to Kusum. Ghost games and human games unlock different pages, so you need both to finish it.',
    out: 'The dead keep playing: each night every dead guest haunts one living guest, and the TV shows it at dawn (“Moyna’s anklets rang by themselves”). If two of them haunt the same killer, the call fails that night. The dead also score for naming the truth at the end.',
    modes: 'One device: eyes closed, the tablet goes round at night with the same screen for everyone, the call included. Phones: all at once, with a secret chat for the killers.',
    items3d: ['The bari as a 3D dollhouse on the TV: at night the camera drifts room to room as the lanterns go out.', 'A hurricane lantern that burns lower each night.', 'The bride’s shankha bangles, which crack when she turns.', 'Each Sign as a 3D prop: the stopped clock, the wet footprints, the cassette player, the opened lock.', 'The cellar door, slamming on whoever is locked away.'],
    meter: 'NIGHT 3 OF 7 · 7 ALIVE',
    lewis: 'Nightfall, the call itself (on the victim’s phone), dawn, the bride walking back from the pond, the wedding morning, the truth.',
    ask: 'At the Final Reckoning, should the guests have to agree on one answer, or should each guest vote and the majority count?',
    before: [1, 2, 1, 1, 1, 1, 0, 2, 1], after: [2, 2, 2, 2, 2, 2, 2, 1, 2],
    card: { art: 'folk-petni', kind: 'role', cls: 'THE BRIDE', icon: 'ghost', bn: 'বউ', en: 'The Bride', kw: 'SHE CAME BACK', text: 'Ghost or blackmail? Nobody can tell from her smile.', set: 'NISHI', no: 'ROLE' },
  },
  {
    id: 'launch', name: 'MAJHNODI', bn: 'মাঝরাতের লঞ্চ', look: 'pixel', weight: 'Medium', was: 'Round 10: dakats push whenever they like', players: '5–12 players', time: '30–40 min',
    line: 'An overnight river launch, a storm coming, and dakats who can push you overboard whenever they like.',
    story: 'The MV Shonar Tori leaves Sadarghat for Barishal at 9 pm. A Kalboishakhi is rolling in, the hold is leaking, and river dakats bought tickets like everyone else. Out here there are no rules, only witnesses.',
    said: [
      ['I said the dakats can push whenever they want, not everyone. Otherwise what’s the point of having dakats?', 'You’re right, and I got it wrong. Only dakats can push, and they can push whenever they like: alone, in a crowd, in front of witnesses. Passengers can’t push anyone. They fight back with what they saw, the horn and the vote.'],
      ['The kitchen (a dakat, Moyna and Babu): the dakat can push and frame the other one, and everyone gets confused.', 'Exactly how it plays: the dakat pushes Moyna, Babu saw it, and the dakat says “Babu did it!” Two stories, one truth.'],
      ['Don’t enforce “allowed or not allowed”; a dakat being reckless is its own fun.', 'Nothing limits when a dakat pushes. A reckless dakat can push in front of three witnesses. It’s a terrible idea, and it’s allowed.'],
      ['It felt very similar to NISHI.', 'The comparison below still holds: NISHI is quiet detective work; LAUNCH is pushes in the open, witnesses, and a sinking ship.'],
    ],
    round: [
      ['Walk', 'Everyone secretly picks one of the 7 decks.'],
      ['Act', 'Passengers do the deck’s job (pump, steer, searchlight, engine) or search for tools. Dakats can do the job, fake it, sabotage it, or push someone on their deck.'],
      ['Splash!', 'Every push makes a splash the whole launch hears: everyone learns which deck. Everyone on that deck learns who pushed.'],
      ['Gauges move', 'Water, distance and searchlight move with the jobs done. Dakats who skipped a job, or sabotaged one, show up only as numbers that don’t add up.'],
      ['The horn', 'Anyone may blow their one horn for a meeting: talk, accuse, vote one person off at the next ghat, into the river police’s hands.'],
    ],
    strike: {
      title: 'The push: dakats only, whenever they like',
      rule: 'Only dakats push, and nothing stops them: not witnesses, not a crowd. What stops a dakat is being seen, and being believed.',
      head: ['On one deck at night', 'What happens'],
      rows: [
        ['Cargo hold: a dakat and Rafi', 'The dakat pushes Rafi. Nobody saw: only “a splash from the cargo hold”.'],
        ['Kitchen: a dakat, Moyna and Babu', 'The dakat pushes Moyna. Babu saw it, and the dakat saw Babu. At the meeting the dakat says “Babu did it!” Two stories, one truth.'],
        ['Roof: a dakat, Rafi, Babu and Mim', 'The dakat pushes Rafi in front of all three. Reckless, and allowed: now three people know, unless the dakat can make them doubt each other.'],
        ['Engine room: two dakats and Moyna', 'One pushes, and they back each other’s story at the meeting.'],
        ['Bridge: a dakat alone', 'No one to push. The dakat sabotages the steering, and the distance gauge stalls.'],
        ['Blackout (the dakats’ one trick)', 'The lights go out on one deck: the dakat who pushes there is seen by nobody, only as “a shape in the dark”.'],
        ['Life jacket', 'A pushed passenger wearing one climbs back aboard at dawn, soaked, and tells everyone who pushed. If they’re telling the truth.'],
      ],
      after: 'Your phone tells you exactly what you saw. Nothing makes you tell the truth about it.',
    },
    extras: [
      ['How it differs from NISHI', [
        'NISHI: one quiet kill a night, nobody sees it, evidence and experts. LAUNCH: dakats push whenever they like, often with witnesses, and it’s your word against theirs.',
        'NISHI: a slow mystery. LAUNCH: a sinking ship. Jobs and gauges matter as much as who the dakats are.',
        'NISHI: night and day, every round. LAUNCH: meetings only when someone blows a horn, and everyone has just one.',
        'NISHI: ghost or human. LAUNCH: no supernatural at all, only greed and panic.',
      ]],
    ],
    roles: [['5–6 players', '1 dakat'], ['7–10', '2 dakats'], ['11–12', '3 dakats']],
    table: [
      'The launch on the TV: engine room, cabins, deck class, kitchen, bridge, cargo hold, roof.',
      '8 stretches of river, Sadarghat to Barishal.',
      'Gauges: water in the hold, distance, searchlight.',
      '12 tools to find and trade: life jacket, torch, rope, ticket stub, whistle.',
      '12 storm cards, one drawn per stretch.',
    ],
    win: ['Passengers: reach Barishal before the water hits 100%, or hand every dakat to the river police.', 'Dakats: sink her, equal the passengers, or carry off 3 cargo crates.'],
    clock: 'Eight stretches of river, then Barishal. The trip can’t run long.',
    different: [
      'A storm card every stretch: a gust kills the searchlight, a sandbar doubles the steering job, lightning shows everyone on one deck.',
      'Tools change things: a life jacket brings you back, a whistle calls a meeting without using your horn, a ticket stub proves your deck.',
      'Dakats can offer bribes that only the receiver sees.',
    ],
    out: 'Pushed overboard? You become a river ghost: you still walk the decks and do jobs at half strength, unseen, and you can whisper what you saw to one player per stretch.',
    modes: 'One device: pass it round to pick decks and actions in secret. Phones: everyone moves at once, and the dakats have a secret chat.',
    items3d: ['The launch in 3D voxels: three decks you can see into, lit cabin windows, rain on the roof.', 'A splash and a ring of ripples on the river every time someone goes over.', 'A searchlight sweeping the river that catches dakat boats.', 'Gauges as 3D dials: water in the hold, distance to Barishal.', 'Cargo crates, the brass horn, life jackets.'],
    meter: 'WATER 41% · BARISHAL 18 KM',
    lewis: 'Departure, every splash, the horn, the storm, Barishal or the sinking.',
    ask: 'Should each dakat be able to push once per stretch of river, or as many times as they dare?',
    before: [1, 2, 1, 0, 1, 0, 1, 1, 1], after: [2, 2, 2, 2, 2, 2, 2, 2, 2],
    card: { art: 'pixel-family', pos: '50% 78%', kind: 'role', cls: 'PASSENGERS', icon: 'people', bn: 'যাত্রী', en: 'Passengers', kw: 'WITNESS', text: 'Dakats push whenever they like. You saw who.', set: 'MAJHNODI', no: 'ROLE' },
  },
  {
    id: 'doom', name: 'PATALPURI', look: 'pixel', weight: 'Heavy', was: 'Round 10: all of Bengal’s folklore', players: '2–6 players', time: '45–60 min',
    line: 'A tunnel under Lalbagh Fort that nobody comes back from, and every legend of Bengal living down there. Each game, a different three.',
    story: 'Old Dhaka says whoever walks into the tunnel under Lalbagh Fort never comes back. In this game, it runs under all of Bengal, and every story Bengal ever told lives down there: Thakurmar Jhuli, the Mangal poems, the Amir Hamza puthi, the Mymensingh ballads, Tagore, Sukumar Ray, the scroll painters, the ghost lore. Each game the app picks three floor-tales from seventeen and one boss from five, so tonight it might be the Hungry Stones, the Khichuri Menagerie and Bonbibi’s forest, ending at the Deo of Mount Qaf. You lead a folk hero and their band through it, meeting spirits who help, spirits who trade, spirits who know things, and things that just want to eat you.',
    said: [
      ['You just took it all from Thakurmar Jhuli. There’s so much more folklore, and dangerous creatures, each with their own character.', 'Widened. The entrance is now the Lalbagh Fort tunnel. New floors come from Tagore (the Hungry Stones), the Mymensingh ballads (Kajalrekha’s needle prince), the Amir Hamza puthi (Mount Qaf, jinn, paris and the deo), Sukumar Ray (the spliced Hasjaru and Bakachhap) and Gazi’s scroll paintings. A new page section, THE DANGEROUS ONES, gives every monster its own way of fighting: the Petni copies a hero, the Pishach eats the fallen, the Deo needs two heroes at once.'],
      ['It still feels confusing.', 'Every room is now four fixed steps, and there’s a full example of one room played out, below. The world is on its own page, so the rules here stay short.'],
      ['It lacks heroes.', 'You now play a folk hero, a Party Leader with their own power and a personal quest: Kiranmala, Behula, Dukhe, Gopal Bhar, Buddhu and Bhutum, Lalkamal, Shial Pondit, and more. You recruit a band of companions along the way.'],
      ['You’re not researching properly: there are good ghosts, bad ghosts, grave ghosts who give clues, ghosts who give power-ups or intel for a valuable sacrifice…', 'Researched again, and the spirits are now sorted by what they do: KIND (help freely), BARGAIN (power or knowledge for a sacrifice), KNOWING (clues, riddles, prophecy), TRICKSTER (mess with the map and your stuff), and HOSTILE. Each comes from a real tale, with the source.'],
      ['There’s enough to build a whole universe, where each floor has a different story every game.', 'Sixteen tales, twelve for floors and four for the boss, three floors and a boss drawn each game: hundreds of different dungeons. Each tale brings its own monsters, spirits, a rule twist and a story the narrator tells.'],
    ],
    core: ['Your hero, your band, the dice', 'You play a Party Leader: a folk hero with hearts, a power and a quest of their own. In rooms you recruit companions (a Lathial, a Bede snake-charmer, a Mouali honey-hunter…) who each add a dice trick. Every roll is two dice against a number, and anyone at the table can bend it with Kopal tokens: +2 to help, −2 to hurt. Together, in teams, or every hero for themselves.'],
    round: [
      ['Pick a door', 'The floor is a branching map of its tale. The Sardar (elected leader for the floor) picks the next door. Every room burns 1 torch oil.'],
      ['Meet what’s inside', 'A monster, a spirit (kind, bargain, knowing or trickster), a trap, a treasure, a haat merchant, or a companion to recruit.'],
      ['Choose together, secretly', 'In a fight: Attack, Power, Guard or Item, revealed at once. With a spirit: accept its deal, refuse, or try to trick it.'],
      ['Roll and bend', 'Roll two dice. Before the result counts, anyone may play Kopal on it. Then the monster does what it showed it would.'],
    ],
    roundTitle: 'Every room, the same four steps',
    strike: {
      title: 'One room, played out',
      rule: 'Floor 2 tonight is Bonbibi’s Forest. Mim leads as Kiranmala and is Sardar; Rafi plays Dukhe; Tanvir plays Gopal Bhar. They’re playing Every hero for themselves.',
      head: ['Step', 'What happens'],
      rows: [
        ['1. Pick a door', 'Mim picks the door marked with a red flag. In this tale, red flags mean a safe path, so it costs no oil.'],
        ['2. Meet it', 'A Begho Bhoot (tiger ghost, 3 hearts, hit on 8+). Its move shows first: “Pounces on whoever is in front: 2 hearts.” Mim is in front.'],
        ['3. Choose', 'Mim: Attack. Rafi: Guard Mim, because tigers get −2 against Dukhe, who is under Bonbibi’s protection. Tanvir: Item, a smoke pot to slip past to the honey hive.'],
        ['4. Roll and bend', 'Mim rolls 4 + 3 = 7: a miss. Rafi plays Kopal +2: 9, a hit for 2 hearts. Tanvir could play −2 to steal the kill but saves his Kopal.'],
        ['The monster acts', 'It pounces at Mim; Rafi takes it instead and loses just 1 heart. Tanvir takes the honey: 1 Fame, and a step on Dukhe’s quest gone. Rafi glares.'],
        ['Next round', 'The Begho Bhoot has 1 heart left. Whoever lands the last hit gets its Fame. Everyone suddenly wants to attack.'],
      ],
      after: 'That’s the whole game: rooms like this, three floors, a boss, and a running fight over who gets the glory.',
    },
    extras: [
      ['Party Leaders (pick one)', [
        'Kiranmala: never looks back. Ignore one fear or charm per floor; carries the golden water that brings a stoned hero back.',
        'Behula: once a floor, sail a fallen hero back to life at 1 heart, as she sailed Lakhindar to the gods. Quest: finish a floor with nobody down.',
        'Dukhe: under Bonbibi’s protection. Tigers and Dakkhin Rai’s creatures get −2 against him. Quest: carry 3 honey home.',
        'Gopal Bhar: the court jester. Once a room, swap any two dice already rolled, anyone’s. Talks past a monster on a riddle.',
        'Buddhu and Bhutum: two princes in one, one climbs and one sees in the dark. Treasure rooms cost them no oil.',
        'Lalkamal and Neelkamal: brothers of the rakkhosh tale. Rakkhosh fights give them +2; they understand the Byangoma birds without resting.',
        'Kajalrekha: a truth-telling bird travels with her; once a floor it exposes a trap, a cursed gift or a lie.',
        'Tuntuni: Upendrakishore’s clever tailorbird. Giants miss her under 7; once a floor she steals an item from anyone.',
        'Shial Pondit: the fox scholar. Sells fake maps, keeps half of any deal, and can take loot another hero just claimed.',
      ]],
      ['Spirits, by what they do', [
        'KIND: the Brahmodaitya in his bael tree (one blessing), the King of Ghosts (three boons, one per floor), a Jokkho who gives treasure to anyone who passes his test.',
        'BARGAIN: Dakkhin Rai asks for a companion to keep, as he once asked for the boy Dukhe, for honey and wax. A hungry Pret answers one question if you feed it. A Tantrik’s Dakini gives power for hearts.',
        'KNOWING: the Vetala tells a riddle-story, and anyone who knows the answer must say it, or their head bursts (lose 2 hearts). The Byangoma birds’ gossip, overheard at rest. Grave ghosts at the kobor remember who walked by.',
        'TRICKSTER: the Kanabhulo reshuffles the map; the Mechho Bhoot steals your food; the Aleya lights lead you off the path.',
        'HOSTILE: each with its own rule. The Petni takes a hero’s shape, the Pishach eats the fallen, the Mamdo rises again, the Deo needs two heroes at once, the Hasjaru’s quills hurt whoever hits it.',
      ]],
      ['Sacrifices spirits ask for', [
        'A heart (forever), a companion (they stay behind), your best item, a quest step, a memory (forget one power), or torch oil.',
        'A promise: owe a favour, and a spirit on a later floor comes to collect.',
        'Rival modes: you may offer a rival’s companion. They can pay to save them, or let them go.',
      ]],
      ['Sabotage, in the rival modes', [
        'Kopal −2 on a rival’s roll, after they’ve rolled.',
        'Cursed gifts: buy one gift-wrapped at the haat and give it to anyone. It’s rude to refuse a gift, so they wear it. It looks good until the curse shows.',
        'The last hit takes the Fame.',
        'The Sardar splits the loot, and remembers who didn’t vote for them.',
      ]],
    ],
    table: [
      '22 tales: 17 for floors (from Thakurmar Jhuli, the Manasamangal, the Bonbibi legend, Bengal ghost lore, the Vetala tales, Upendrakishore, Tagore, the Mymensingh ballads, the Amir Hamza puthi, Sukumar Ray and Gazi’s scrolls) and 5 bosses (Rakkhosh Puri, Dakkhin Rai’s throne, Kalnagini’s nest, the Deo of Mount Qaf, the Tantrik’s altar).',
      '9 Party Leaders, 12 companions, 16 dangerous ones with their own rules, 40 spirits, 48 loot cards (12 cursed), 24 dhadha riddles.',
      'The whole world, tale by tale, is on its own page: THE TUNNEL.',
    ],
    tableTitle: 'In the bag',
    win: [
      'Together: everyone wins by beating the boss. Option: one hero is secretly a Rakkhoshi in disguise, and wins if the party falls.',
      'Teams (picked before the game): the team with more Fame when the boss falls wins.',
      'Every hero for themselves: most Fame wins, from last hits, treasure kept, quests done and the boss. If the whole party falls, nobody wins.',
    ],
    roles: [['2–3 heroes', 'Monsters have fewer hearts; you may each lead two heroes'], ['4–6 heroes', 'Full monsters; the secret Rakkhoshi can be switched on (Together)'], ['Teams', '2 against 2, or 3 against 3, picked before the game']],
    clock: 'Torch oil: 18 for about 24 rooms, so you can’t see everything. At 0 oil the dark hurts everyone in every room. About 45–60 minutes.',
    different: [
      'Three floor-tales from seventeen and a boss from five: 20,400 different dungeons.',
      'Spirits, monsters, companions and loot shuffle inside each tale.',
      'Optional save: heroes and loot carry over to the next game night.',
    ],
    out: 'At 0 hearts you’re down, not out: golden water, Behula’s raft or the Byangoma tree brings you back. If nobody does, your ghost still rolls a spirit die every fight and can add it to anyone’s roll.',
    modes: 'One device: pass it round to choose your action in secret; the dungeon stays on screen. Phones: everyone picks at once and shakes the phone to roll; the dungeon is on the TV.',
    items3d: ['Big 3D dice with pips that tumble across the room and glow when someone bends them.', 'Every room as a voxel diorama in torchlight, coloured by its tale: moonlit purple for the Sleeping Town, green mist for the marsh, ash-grey for the Shmashan, blood-red for Rakkhosh Puri.', 'Voxel heroes, companions and spirits that bob, lunge and burst into pixels, with the 8-bit effects you liked: bursts, hit-flashes, crumbles.', 'The torch whose flame shrinks with the oil; the golden and silver sticks; the Jokkho’s chest; the caged life-bird.'],
    meter: 'TORCH OIL 9 · FLOOR 2 OF 3',
    lewis: 'The grandmother telling the tunnel legend, the rakkhosh chant (as a monster), a spirit’s bargain (as a whisper), the Byangoma birds (as birds), the boss falling.',
    ask: 'For your first game: Together, Teams, or Every hero for themselves?',
    link: ['../patalpuri/', 'Open THE TUNNEL: every tale, hero, spirit and dangerous one'],
    before: [1, 1, 0, 0, 1, 1, 1, 1, 1], after: [2, 2, 2, 2, 2, 2, 2, 1, 2],
    card: { art: 'pixel-baul', kind: 'hero', cls: 'COMPANION', icon: 'note', hp: 3, bn: 'বাউল', en: 'The Baul', roll: '7+', kw: 'RIVER SONG', text: 'All your allies get +2 on their next roll.', set: 'PATALPURI', no: 'COMPANION' },
  },
  {
    id: 'sonargaon', name: 'SONARGAON', bn: 'সোনারগাঁও', look: 'ink', weight: 'Heavy', was: 'Round 9: the full river', players: '2–6 players', time: '60–90 min',
    line: 'An island of fields to build on, a river ring of 40 squares to buy, and a market that moves with the weather. First to 10 glory, any way you like.',
    story: 'Sonargaon, the old capital of the river trade. Plant villages on the delta and the land feeds you goods. Sail the river around it and the ghats, railway stations and mills pay you taka. Goods build the land, taka buys the river, and the market turns one into the other, at prices that rise and crash with harvests, festivals, strikes and storms.',
    said: [
      ['Everything looks promising.', 'Kept, and filled out.'],
      ['The tile that just said “moni” won’t work; it needs a solid image or a 3D model.', 'The board is now 3D: paddy with a farmer, cows on pasture, a forest with a woodcutter, smoking brick kilns, a mine of glowing gems, and the Sundarbans with the tiger. Around it, every square has its Bangla name, price and a little model: trains at the stations, mill chimneys, the Thana, the launch at Sadarghat.'],
      ['The jail should be like Monopoly’s.', 'It is now; see The Thana below.'],
      ['Bangla should come first, with English as a setting.', 'Every square, number and line is in Bangla; English is a setting. That goes for every game.'],
      ['The square side doesn’t look much like Monopoly, which had so many things.', 'The ring is now 40 squares with everything Monopoly-style: 22 ghats in 8 rivers, 4 railway stations, 2 mills, 3 Kopal and 3 Zamindar’s Letters, 2 taxes and 4 corners. Plus godowns and a Bandar to build, mortgages, auctions when someone won’t buy, double rent for a whole river, doubles to roll again, and three doubles to the Thana.'],
      ['Other players can give loans too.', 'Players can lend to each other with their own terms: amount, interest, when it’s due, and what’s pledged. The app keeps the paper and moves the pledge if it isn’t paid. The Mohajon is only the lender of last resort, and he charges the most.'],
      ['Those were just examples of what moves prices; there can be more.', 'Nine things now move prices, from harvests to Eid to strikes to too much money in circulation. Listed below.'],
      ['On one device, the phone passes to whoever’s turn it is, and they see the whole board, what happened since their last turn, and their own wealth, all well organised. On phones, everyone just plays on their own.', 'Designed both ways, with sketches of each screen below.'],
    ],
    core: ['One roll, two boards', 'Roll two dice. Every field with that number pays goods to the villages around it, for everyone. Then your boat sails that many squares round the river and you deal with where it lands. Goods build the island; taka buys the river.'],
    figure: 'board',
    round: [
      ['Roll', 'Fields with that number pay goods; your boat sails that far. Doubles: roll again. Three doubles: to the Thana.'],
      ['Land', 'An unowned ghat, station or mill: buy it, or the bank auctions it to everyone. A rival’s: pay rent. Kopal or a Zamindar’s Letter: draw. A tax: pay. Go to Thana: straight to the Thana.'],
      ['Trade and lend', 'Goods, taka, ghats and loans, with anyone, and goods with the bank at today’s prices.'],
      ['Build', 'On the island with goods: roads, villages, towns, scrolls. On the river with taka: godowns, then a Bandar.'],
      ['The season turns', 'After everyone has played, the wheel moves on, and the market reacts.'],
    ],
    roundTitle: 'Your turn',
    screens: true,
    extras: [
      ['The river ring, Monopoly-style', [
        '22 ghats in 8 rivers, from cheap Buriganga to dear Sundarbans: Buriganga, Turag, Shitalakshya, Meghna, Padma, Jamuna, Karnaphuli, Sundarbans.',
        'Own a whole river and its rent doubles. Then build godowns, up to 4, evenly across the river, then a Bandar (a great port) in place of the four.',
        '4 railway stations (Kamalapur, Ishwardi, Akhaura, Santahar): rent climbs with how many you own.',
        '2 mills (Jute Mill, Ice Factory): rent is the dice roll × 4, or × 10 if you own both.',
        'Don’t want what you landed on? The bank auctions it on the spot, to everyone.',
        'Short of taka? Mortgage a ghat to the bank for half its price; it pays no rent until you buy it back with 10% on top.',
      ]],
      ['The Thana, like Monopoly’s jail', [
        'You go to the Thana if you land on Go to Thana, roll three doubles in a row, or draw a card that sends you. Go straight there: don’t pass Sadarghat, don’t collect ৳200.',
        'Land on the Thana square with a normal roll and you’re just visiting.',
        'To get out: pay ৳50 before you roll, use a Jamin (bail) card, or roll doubles and sail that roll. You get three tries; after the third, pay ৳50 and sail.',
        'Inside, you still collect rent, your villages still collect goods, and you can still trade, build and lend.',
      ]],
      ['Loans', [
        'Lend to anyone on your turn: amount, interest per lap, due in how many laps, and a pledge (a ghat, a station, or goods).',
        'The app keeps the paper. Pay early any time. If it’s due and unpaid, the pledge moves to the lender automatically.',
        'Loans can be sold: sell a debt someone owes you to a third player.',
        'The Mohajon lends to anyone who can’t pay, at the highest interest, and you can’t be crowned while you owe him.',
        'Nobody goes bankrupt. Debt is heavy, but you keep playing.',
      ]],
      ['What moves prices', [
        'Supply: the more of a good everyone holds and makes, the less it fetches.',
        'Demand: when everyone is building, bricks and timber get dear.',
        'The season: see the six seasons below.',
        'Festivals: before Eid, cows double; at Pohela Boishakh, rice and sweets sell high.',
        'Hartal: one round with the market shut. No bank trades at all.',
        'Disasters: a flood sends rice up; a cyclone raises everything and sinks one cargo.',
        'Ships: an import ship crashes one good; an export order pays a premium to whoever delivers first.',
        'Hoarding: hold over a third of a good and its price climbs, until a Zamindar’s Letter fines the hoarder.',
        'Inflation: every lap of salaries adds taka to the game, so prices creep up 2% a round. Cash sitting still loses value.',
      ]],
      ['What things cost', [
        'Road: কাঠ + ইট. Village (1 glory): কাঠ + ইট + ধান + গরু. Town (2 glory): 2 ধান + 3 মণি. Scroll: গরু + ধান + মণি.',
        'Ghats ৳60–৳400, stations ৳200, mills ৳150. A godown costs ৳50–৳200, by river.',
      ]],
      ['Scrolls and the tiger', [
        'Scrolls: Shikari (move the tiger, take a good), Mojutdar (everyone hands you one good), Rasta (two free roads), Nobanno (two goods), Nouka Baich (sail again), Zamindari Sanad (secret glory).',
        'On a 7: anyone with more than 7 goods gives half to the bank; the tiger leaves the Sundarbans and sits on the leader’s best field; the roller takes a good from them. A Shikari moves it wherever you like instead.',
      ]],
    ],
    table: [
      'The island: 19 fields with Bangla number discs, the Sundarbans in the middle.',
      'The river ring: 40 squares around it.',
      'Bonus cards: Highway (longest road, 5 or more) 2 glory, Military (most Shikaris, 3 or more) 2 glory, River Lord (most ghats, 5 or more) 2 glory.',
    ],
    tableTitle: 'The board',
    win: ['First to 10 glory, any mix (Long game: 15).', 'Island: village 1, town 2, Highway 2, Military 2, a secret Sanad 1.', 'River: a whole river +1, a Bandar +1, River Lord 2.', 'Not while you owe the Mohajon.'],
    roles: [['2–4 players', 'The standard island and ring'], ['5–6', 'A bigger island (30 fields)'], ['Settings', 'Win at 10 or 15 · prices fixed or moving · fair-trade guard · Kheya Ghat pot (taxes pile up for whoever lands there) on or off']],
    clock: '10 glory takes about 60–75 minutes; 15 is a long night. Safety cap: after two years (twelve seasons), most glory wins.',
    different: [
      'Grishmo (summer): kilns fire well, ইট pays double; the heat raises the price of গরু.',
      'Borsha (monsoon): boats sail +1; low rice fields flood; ধান gets dearer; the Mohajon’s interest rises.',
      'Shorot (autumn): calm water, busy trade: rent +50%.',
      'Hemonto (harvest): Nobanno, ধান pays double and its price crashes.',
      'Sheet (winter): fog, boats sail −1; গরু pays double; কাঠ gets dearer for firewood.',
      'Boshonto (spring): the spring haat: the bank pays +20% for everything.',
    ],
    differentTitle: 'Six seasons: production and prices',
    out: 'Nobody is knocked out. Debt is heavy, but you keep playing.',
    modes: 'One device: the tablet passes to whoever’s turn it is. It shows the whole board, what happened since their last turn, and their own goods, taka, ghats and loans; everyone else’s stay hidden. Phones: everyone plays on their own phone at once, with the board and market on the TV. No passing.',
    items3d: ['The island in 3D (already built), ringed now by 40 river squares.', 'Your coloured boat sailing square to square; villages that grow into brick towns; godowns stacking on ghats, then a Bandar.', 'Trains at the stations, a jute mill’s smoking chimney, the Thana with its lock-up.', 'The tiger padding across the fields to the leader.', 'Taka as stacks of notes, and the live market board with the Wired Ink rolling numbers and needles you liked.'],
    meter: 'GLORY 7 OF 10 · ধান ৳24 ▼',
    lewis: 'The opening, a 7 and the tiger, buying a ghat, rent, the Thana, a loan, the market crashing or booming, the season, the winner.',
    ask: 'Should a whole river give +1 glory, or is the doubled rent reward enough?',
    before: [2, 2, 1, 2, 1, 1, 1, 1, 1], after: [2, 2, 2, 2, 2, 2, 1, 1, 2],
    card: { art: 'ink-tiger', kind: 'event', cls: 'ON A 7', icon: 'paw', bn: 'বাঘ', en: 'The Tiger', roll: '7', rollLabel: 'ROLLED', kw: 'HUNTS THE LEADER', text: 'Sits on the leader’s best field and takes one good.', set: 'SONARGAON', no: 'EVENT' },
  },
  {
    id: 'beastbound', name: 'BONRAJ', look: 'folk', weight: 'Medium', was: 'Rebuilt again', players: '2–6 players', time: '30–45 min',
    line: 'Tame the beasts of Bengal’s six seasons. Your pack is strong in some and asleep in others.',
    story: 'Bangladesh has six seasons, and every beast belongs to one. Clans of tamers (Bede snake-charmers, Mouali honey-gatherers, Jele fisherfolk) race through one year to the Boishakhi mela, where the greatest pack is crowned.',
    said: [
      ['I like it. It’s a bit like Pokémon, which is good. The story may need work, but it’s fine for now.', 'Kept as it is. Story ideas wait until you’ve played.'],
    ],
    core: ['The season wheel', 'A wheel in the middle of the table turns every round. In its own season a beast is in BLOOM: +2 on its rolls, and its power works twice. In the opposite season it SLEEPS: no power, and rivals can lure it away. Your pack is strong at one time of year and open at another, so you plan around the wheel.'],
    round: [
      ['Gather', 'Take 2 bait: rice, honey, fish or milk. Different beasts want different bait.'],
      ['Tame', 'Pay a beast’s bait to play it into your pack.'],
      ['Call', 'Roll 2 dice for a beast’s power. Meet its number and the power happens.'],
      ['Lure', 'Use the right bait to steal a sleeping beast from a rival’s pack.'],
      ['Hunt', 'Face the Titan who is awake this season, with your whole pack behind you.'],
    ],
    roundTitle: 'Your turn: two of these',
    table: [
      '36 beasts, 6 per season: the tiger, shushuk, doel, gharial, fishing cat, Shial Pondit and more.',
      '12 Titans, 2 per season, and one wakes each season: Kalnagini rises in Borsha, the Begho Bhoot in Sheet, the Jokkho in Hemonto.',
      '6 clans, each with a power.',
      '12 Omen cards and the bait tokens.',
    ],
    roles: [['2–6 players', 'No hidden roles. The wilds hold two more beasts than there are players.']],
    win: ['At the mela, most Fame wins: 1 per beast, 4 per Titan, 5 for holding a beast from every season.', 'Or end the year early by reaching 20 Fame.'],
    clock: 'One year: six seasons, two rounds each. About 40 minutes.',
    different: [
      'Omens: everyone may play one face-down, and all are revealed when the season turns. Early monsoon (skip a season), eclipse (every beast sleeps), bumper harvest (double bait).',
      'Clans: the Bede tame snakes for free, the Mouali get honey every turn, and the Jele lure river beasts at +2.',
      'A different 6 of the 12 Titans every game.',
      'Trade beasts and bait with anyone on your turn.',
    ],
    out: 'No one is knocked out. A pack mauled by a Titan rebuilds next season.',
    modes: 'One device: your hand stays face-down until you’re holding the tablet. Phones: your hand is on your phone and the table is on the TV.',
    items3d: ['Every beast as a 3D figure on a pedestal (the tiger, shushuk, doel and Shial Pondit are already made).', 'The season wheel as a big 3D dial in the middle of the table that clicks round.', 'Titans as huge figures that wake and stretch when their season comes.', 'Bait: rice sacks, honey pots, fish, milk pots.'],
    meter: 'SEASON 4 OF 6 · TITANS TAMED 1',
    lewis: 'The season turning, a Titan waking, a Titan tamed, the mela.',
    ask: 'Clans or no clans? They add flavour, but they’re one more thing to learn.',
    before: [2, 2, 2, 2, 1, 1, 1, 2, 0], after: [2, 2, 2, 2, 2, 2, 2, 2, 2],
    card: { art: 'folk-tiger', kind: 'beast', cls: 'BEAST', icon: 'paw', hp: 5, bn: 'বাঘ', en: 'Bengal Tiger', roll: '8+', kw: 'POUNCE', text: 'Destroy one beast in a rival’s pack.', set: 'BONRAJ', no: 'GRISHMO' },
  },
  {
    id: 'irontide', name: 'NOUJUDDHO', look: 'ink', weight: 'Light', was: 'Simpler, as you asked', players: '2–12 players, two teams', time: '15–20 min',
    line: 'Hide your fleet, hunt theirs, and watch the cyclone coming.',
    story: 'Each side hides five ships named after Bangladesh’s rivers in the Bay of Bengal, then takes turns firing at squares. Out at sea a cyclone is forming, and where you hid your ships decides whether it saves you or sinks you.',
    said: [
      ['Keep it like before: mostly placing the ships, then guessing and attacking. The cyclone twist is good because it makes you think about where you place them. Don’t make it complicated.', 'Cut back to exactly that: no orders, no moving ships, no special weapons. Place, fire, and the cyclone.'],
      ['We need lighter games between the heavy hitters.', 'NOUJUDDHO, SHONAKTO and BHAN are the light ones: under five minutes to learn, under twenty to play.'],
    ],
    core: ['The cyclone', 'From the start the TV shows a forecast: the cyclone will cross the Bay along one of four rows, but nobody knows which. At round 6 it makes landfall on one. Every ship in that row takes a hit on each of its squares there, and the lightning shows the enemy every ship in the two rows beside it. So you choose: hide in the forecast and gamble, or crowd the safe water, where the enemy will search first.'],
    round: [
      ['Place', 'Each side hides 5 ships on its 10×10 sea: Padma (5 squares), Meghna (4), Jamuna (3), Karnaphuli (3), Teesta (2).'],
      ['Fire', 'Sides take turns. Your team picks one square, and the captain changes every shot, so everyone gets to call one.'],
      ['Hit or splash', 'The TV shows a plume of fire or a splash. A ship sinks when every square of it is hit.'],
      ['Landfall', 'At round 6 the cyclone hits its row, on both seas.'],
    ],
    roundTitle: 'How it goes',
    table: ['Two 10×10 seas, each with three islands where no ship can sit: Saint Martin, Kutubdia, Sandwip.', '5 ships each.', 'The forecast: four possible rows.'],
    roles: [['2 players', 'One against one'], ['3–12', 'Two teams, any split; the captain changes every shot']],
    win: ['Sink the whole enemy fleet first.'],
    clock: 'About 15–20 minutes, and the cyclone speeds up the ending.',
    different: ['The islands and the cyclone’s four rows change every game.'],
    out: 'Nobody is out: the whole team plays until its last ship sinks.',
    modes: 'One device: each side hides its ships while the other looks away, then you pass the tablet each shot. Phones: each team sees its own sea on their phones; the TV shows the shots.',
    items3d: ['Two 3D seas with rolling waves, and the ships as 3D models built from the ship art.', 'Shells arcing over, fire plumes, splashes, ships going down.', 'The cyclone as a 3D spiral crossing the Bay at landfall.'],
    meter: 'SHIPS LEFT 4 · LANDFALL IN 2',
    lewis: 'Battle stations, a ship going down, landfall, the last ship.',
    ask: 'When a ship sinks, should the enemy see its whole shape, or only the squares they hit?',
    light: true,
    before: [1, 1, 0, 0, 1, 1, 1, 2, 0], after: [1, 2, 0, 2, 2, 2, 2, 2, 1],
    card: { ship: 'dreadnought', kind: 'ship', cls: 'FLAGSHIP', icon: 'anchor', bn: 'পদ্মা', en: 'Padma', roll: '5', rollLabel: 'SQUARES', kw: 'FLAGSHIP', text: 'The biggest ship in your fleet.', set: 'NOUJUDDHO', no: 'SHIP 1/5' },
  },
  {
    id: 'lineup', name: 'SHONAKTO', look: 'ink', weight: 'Light', was: 'Simpler, as you asked', players: '2–12 players, two teams', time: '10–15 min',
    line: 'Guess-the-family at a Puran Dhaka wedding where someone was murdered.',
    story: 'Two teams, one wall of 24 wedding-guest families with traits you can see. Each team is secretly given a family. Ask yes-or-no questions, flip down the families that don’t fit, and name the other team’s family first.',
    said: [
      ['It’s the Guess Who kind, and it’s good. Keep it simple.', 'Back to just that. The party mode with a lying accomplice is parked in the ideas list.'],
    ],
    round: [
      ['Ask', 'One yes-or-no question about what you can see: “Do they have a child?”'],
      ['Answer', 'The app answers, truthfully.'],
      ['Flip', 'Families that don’t fit flip down by themselves.'],
      ['Guess', 'On your turn, instead of asking, name a family. Guess wrong and you lose.'],
      ['The reveal', 'The losing team’s family turns out to be the killers: the TV plays the night back, who, with what, and why.'],
    ],
    roundTitle: 'How it goes',
    table: ['24 painted families, each with 3–4 traits from 16.', 'A weapon, a room and a motive for the reveal.'],
    roles: [['2 players', 'One against one'], ['3–12', 'Two teams; the one asking changes every turn']],
    win: ['Name the other team’s family first.'],
    clock: 'About ten minutes, so play best of three.',
    different: ['New families, and a new killer’s story, every game.'],
    out: 'Nobody is ever out.',
    modes: 'One device: one tablet in the middle; each team checks its family on a press-and-hold card. Phones: each team’s family is on its phones; the wall is on the TV.',
    items3d: ['The wall as a 3D board of family portraits in hinged frames that flip down with a clack.', 'The evidence table at the reveal: the weapon, a muddy sandal and a torn wedding card under a hanging bulb.'],
    meter: 'FAMILIES LEFT 9',
    lewis: 'The opening, a wrong guess, the reveal.',
    ask: 'Best of three, or one game and on to the next?',
    light: true,
    before: [1, 1, 0, 1, 1, 1, 1, 2, 0], after: [1, 2, 0, 2, 1, 2, 2, 2, 1],
    card: { art: 'ink-family-c', kind: 'suspect', cls: 'GUESTS', icon: 'people', bn: 'চৌধুরী পরিবার', en: 'The Chowdhurys', traits: ['A CHILD', 'RED SAREE', 'WHITE PANJABI'], clue: 'Came late. Left before the biryani.', set: 'SHONAKTO', no: '07/24' },
  },
];

const ICON = {
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  ghost: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.4-2-2.3 2-2.3-2-2.3 2-2.3-2z"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/>',
  people: '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 21v-1.5a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5V21"/><circle cx="17.5" cy="8.5" r="2.5"/><path d="M17.5 14.5a4 4 0 0 1 4 4V21"/>',
  paw: '<ellipse cx="12" cy="16" rx="4.6" ry="3.9"/><circle cx="5.8" cy="10.6" r="1.9"/><circle cx="9.5" cy="6.4" r="1.9"/><circle cx="14.5" cy="6.4" r="1.9"/><circle cx="18.2" cy="10.6" r="1.9"/>',
  anchor: '<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21M5 13a7 7 0 0 0 14 0M8 11h8"/>',
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const SKIN = { ink: 'k-ink', pixel: 'k-pixel', folk: 'k-folk' };

// The same card anatomy as the style lab: type, name, art, roll box + keyword + one line, set.
function card(c, look) {
  const art = c.ship
    ? `<div class="sea">${shipArt(c.ship, { cell: 40 })}</div>`
    : `<img src="../styles/art/${c.art}.png" alt="${c.en}"${c.pos ? ` style="object-position:${c.pos}"` : ''}>`;
  const hearts = c.hp ? `<span class="hp" aria-label="${c.hp} health">${'<i></i>'.repeat(c.hp)}</span>` : '';
  const pow = c.traits
    ? `<div class="traits">${c.traits.map(t => `<span>${t}</span>`).join('')}</div><p class="clue">${c.clue}</p>`
    : `<div class="eff">${c.roll ? `<span class="roll"><b>${c.roll}</b><i>${c.rollLabel ?? 'ROLL'}</i></span>` : ''}<p><b class="kw">${c.kw}</b>${c.text}</p></div>`;
  return `<div class="scard ${SKIN[look]} m-${c.kind}"><div class="f">
    <div class="hd"><span class="cls">${ic(c.icon)}${c.cls}</span>${hearts}</div>
    <div class="nm"><span class="bn">${c.bn}</span><b>${c.en}</b></div>
    <div class="art">${art}</div>
    <div class="pow">${pow}</div>
    <div class="ft"><span>${c.set}</span><span>${c.no}</span></div>
  </div></div>`;
}
const tellCard = () => `<div class="tellcard"><span>YOUR WORD</span><b>BKASH</b><i>WORLD FAMOUS</i></div>`;

// ---------------------------------------------------------------------------
// SONARGAON's board: a still of the 3D board (design/board/), linked to the live one.
function board() {
  return `<figure class="boardfig">
    <a href="../board/"><img src="board3d.png" alt="SONARGAON's board in 3D: the island of fields ringed by 40 river squares" loading="lazy"></a>
    <figcaption><span>The island: paddy (ধান), pasture with cows (গরু), forest (কাঠ), brick kilns (ইট), a gem mine (মণি) and the Sundarbans with the tiger. Around it, 40 squares with Bangla names: ghats in 8 river colours, stations with trains, the mills, the Thana.</span><a class="open3d" href="../board/">Open the board in 3D: turn it and zoom in →</a></figcaption>
  </figure>`;
}

// How a turn looks on one passed-round device, and on your own phone.
function screens() {
  const tray = `<div class="tray"><span><b>৳640</b>TAKA</span><span><b>3</b>ধান</span><span><b>2</b>গরু</span><span><b>1</b>কাঠ</span><span><b>4</b>ইট</span><span><b>0</b>মণি</span></div>`;
  return `<div class="screens">
    <div class="mock"><h4>ONE DEVICE · 1</h4><div class="mscr hand"><span>Pass the tablet to</span><b>MOYNA</b><span class="warn">Everyone else, look away.</span><span class="btn">I’m Moyna</span></div><p>The tablet goes to whoever’s turn it is.</p></div>
    <div class="mock"><h4>ONE DEVICE · 2</h4><div class="mscr"><div class="mini">THE BOARD</div><div class="since"><b>SINCE YOUR LAST TURN</b><span>Rafi built a village on ৮ ধান</span><span>Tanvir bought Chandpur</span><span>You earned 2 ধান (field ৬)</span><span>Rice ▼ ৳24 · Cows ▲ ৳58 (Eid soon)</span></div>${tray}<div class="acts"><span>ROLL</span><span>TRADE</span><span>BUILD</span></div></div><p>The whole board, what happened while you waited, and only your own wealth.</p></div>
    <div class="mock"><h4>PHONES</h4><div class="mscr"><div class="since"><b>YOUR TURN</b><span>You landed on Mawa: rent ৳90 to Rafi</span></div>${tray}<div class="acts"><span>PAY</span><span>MORTGAGE</span><span>ASK FOR A LOAN</span></div></div><p>Your hand lives on your phone; the board and market are on the TV. No passing.</p></div>
  </div>`;
}

// ---------------------------------------------------------------------------
const pip = n => `<span class="pip p${n}" title="${LEVEL[n]}"><i></i><i></i></span><span class="lv">${LEVEL[n]}</span>`;
const checks = g => `<table class="checks"><caption>Before → now</caption><thead><tr><th scope="col">Check</th><th scope="col">Before</th><th scope="col">Now</th></tr></thead><tbody>
  ${CHECKS.map(([name], i) => `<tr${g.after[i] > g.before[i] ? ' class="up"' : ''}><th scope="row">${name}</th><td>${pip(g.before[i])}</td><td>${pip(g.after[i])}</td></tr>`).join('')}
</tbody></table>`;

const list = items => `<ul>${items.map(t => `<li>${t}</li>`).join('')}</ul>`;
const blk = (title, body, cls = '') => `<div class="blk ${cls}"><h3>${title}</h3>${body}</div>`;
const said = g => `<div class="said">${g.said.map(([you, now]) => `<div class="sr"><p class="you"><span>YOU SAID</span>${you}</p><p class="now"><span>NOW</span>${now}</p></div>`).join('')}</div>`;
const research = r => `<p class="rlead">${r.lead}</p><ol class="rs">${r.points.map(([fact, label, url, became]) => `<li><p>${fact} <a href="${url}" target="_blank" rel="noopener">${label}</a></p><p class="became"><b>In the game:</b> ${became}</p></li>`).join('')}</ol>`;
const roles = rows => `<table class="roles"><tbody>${rows.map(([n, who]) => `<tr><th scope="row">${n}</th><td>${who}</td></tr>`).join('')}</tbody></table>`;
const strike = s => `<p class="rule">${s.rule}</p><table class="roles ex"><thead><tr><th scope="col">${(s.head ?? ['On one deck at night', 'What can happen'])[0]}</th><th scope="col">${(s.head ?? ['On one deck at night', 'What can happen'])[1]}</th></tr></thead><tbody>${s.rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table><p>${s.after}</p>`;

function game(g) {
  const score = a => a.reduce((t, n) => t + n, 0);
  return `<section class="game look-${g.look}" id="${g.id}">
    <header class="g-head">
      <div class="g-title">
        <span class="g-was">${g.was}</span>
        <h2>${g.name}${g.bn ? ` <span class="bn">${g.bn}</span>` : ''}</h2>
        <p class="g-line">${g.line}</p>
      </div>
      <div class="g-facts"><span class="wt">${g.weight}</span><span>${g.players}</span><span>${g.time}</span><span>${LOOK[g.look]}</span></div>
    </header>
    <div class="g-body">
      <aside class="g-side">
        <div class="g-card">${g.card ? card(g.card, g.look) : tellCard()}</div>
        <div class="meter"><span>TENSION METER</span><b>${g.meter}</b></div>
        ${checks(g)}
        <p class="tally">${score(g.before)} of 18 before, <b>${score(g.after)} of 18 now</b>${g.light ? '<br><span class="lightnote">Light on purpose: less depth is the point.</span>' : ''}</p>
      </aside>
      <div class="g-main">
        <p class="story">${g.story}</p>
        ${blk('You said, and what changed', said(g), 'wide saidblk')}
        ${g.research ? blk('What the research says', research(g.research), 'wide research') : ''}
        ${g.core ? blk(g.core[0], `<p>${g.core[1]}</p>`, 'core') : ''}
        ${g.figure === 'board' ? blk('The board', board(), 'wide figblk') : ''}
        ${blk(g.roundTitle ?? 'How a round goes', `<ol class="steps">${g.round.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>`, 'wide')}
        ${g.strike ? blk(g.strike.title, strike(g.strike), 'wide core') : ''}
        ${g.screens ? blk('On one device, and on phones', screens(), 'wide figblk') : ''}
        ${g.link ? `<a class="blk wide golink" href="${g.link[0]}">${g.link[1]} →</a>` : ''}
        ${blk('Who gets what', roles(g.roles))}
        ${blk('How you win', list(g.win))}
        ${blk(g.tableTitle ?? 'On the table', list(g.table), g.table.length > 4 ? 'wide' : '')}
        ${(g.extras ?? []).map(([t, items]) => blk(t, list(items))).join('')}
        ${blk('What ends it', `<p>${g.clock}</p>`)}
        ${blk(g.differentTitle ?? 'Different every game', list(g.different))}
        ${blk('3D pieces', list(g.items3d), 'd3')}
        ${blk('When you’re out', `<p>${g.out}</p>`)}
        ${blk('One device or phones', `<p>${g.modes}</p>`)}
        ${g.saga ? blk('A story across game nights', `<p>${g.saga}</p>`, 'wide core') : ''}
        ${blk('Lewis speaks at', `<p>${g.lewis}</p>`)}
        ${blk('Your call', `<p>${g.ask}</p>`, 'ask')}
      </div>
    </div>
  </section>`;
}

document.getElementById('nav').innerHTML = G.map(g => `<a href="#${g.id}">${g.name}</a>`).join('');
document.getElementById('glance').innerHTML = G.map(g => `<a class="gl look-${g.look}" href="#${g.id}">
  <span class="gl-look">${g.weight} · ${LOOK[g.look]}</span><b>${g.name}</b><span class="gl-facts">${g.players} · ${g.time}</span><span class="gl-line">${g.line}</span></a>`).join('');
document.getElementById('checklist').innerHTML = CHECKS.map(([n, d]) => `<li><b>${n}</b><span>${d}</span></li>`).join('');
document.getElementById('games').innerHTML = G.map(game).join('');
