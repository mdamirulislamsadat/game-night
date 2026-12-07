// THE TUNNEL (সুড়ঙ্গ): the world of PATALPURI. It starts under Lalbagh Fort and
// runs under all of Bengal. Every tale, hero, companion, spirit and dangerous
// one, sorted by what they do in the game, with the source each comes from.
// Created by S.A.D.A.T.

const TALES = [
  { bn: 'ঘুমন্ত পুরী', en: 'Ghumonto Puri, the Sleeping Town', from: 'Thakurmar Jhuli', story: 'A whole town asleep under a spell: guards at their posts, cooks at their pots, a princess in her tower.', twist: 'The golden stick wakes, the silver stick sends to sleep. Swap them to sneak past a monster or wake a companion.', meet: 'Brahmodaitya (kind), Mechho Bhoot (trickster), sleepwalking guards, a Petni.' },
  { bn: 'সাত ভাই চম্পা', en: 'Saat Bhai Champa, the Seven Champa Brothers', from: 'Thakurmar Jhuli', story: 'Seven princes turned into champa flowers, and their sister Parul into a parul flower.', twist: 'Each room you clear frees one brother, who joins the band of whoever freed him. Free all eight and the floor’s boss is skipped.', meet: 'Jealous rakkhoshi queens, thorny garden monsters, the Byangoma birds.' },
  { bn: 'লোহার বাসর ঘর', en: 'The Iron Wedding Chamber', from: 'Manasamangal (Behula)', story: 'Chand Sadagar built an iron chamber with no holes so no snake could get in. One hole was left.', twist: 'Somewhere on this floor is the hole. Every room you pass without searching lets another snake in.', meet: 'Kalnagini’s brood, a Bede snake-charmer to recruit, Chand Sadagar’s ghost.' },
  { bn: 'বেহুলার ভেলা', en: 'Behula’s Raft', from: 'Manasamangal (Behula)', story: 'Behula sails her husband’s body on a raft towards the gods, past a town that laughed at her and a town of doctors who failed.', twist: 'The floor is a river: rooms drift past and you can never go back. In the laughing town everyone rolls −1; in the doctors’ town healing fails on 1–3.', meet: 'Mechho Bhoot, drowned boatmen, a Majhi to recruit.' },
  { bn: 'বনবিবির বন', en: 'Bonbibi’s Forest', from: 'The Sundarbans legend of Bonbibi', story: 'Honey-gatherers call on Bonbibi before entering the forest. Deeper in, Dakkhin Rai rules, and he comes as a tiger.', twist: 'Red flags mark safe rooms that cost no oil. Off the flags, tigers. Dakkhin Rai offers honey and wax for a companion, just as he once asked for the boy Dukhe.', meet: 'Begho Bhoot, tigers, Dakkhin Rai (bargain), a Mouali to recruit.' },
  { bn: 'আলেয়ার জলা', en: 'The Aleya Marsh', from: 'Bengal ghost lore', story: 'Lights over the marsh lure fishermen in to drown.', twist: 'Some doors are Aleya lights: one leads into the water (−2 hearts). The Kanabhulo reshuffles the map once.', meet: 'Aleya lights and the Kanabhulo (tricksters), Mechho Bhoot, a Jele to recruit.' },
  { bn: 'শ্মশান', en: 'The Shmashan, the cremation ground', from: 'Bengal ghost lore and the Vetala tales', story: 'Pishach feed here. A Vetala hangs upside down from the tree. A Tantrik is calling something up.', twist: 'The Vetala’s riddle-stories: anyone who knows the answer must say it, or lose 2 hearts. Right answers earn clues about the boss.', meet: 'Vetala (knowing), Tantrik and his Dakini (bargain), Pishach (hostile).' },
  { bn: 'কবরস্থান', en: 'The Kobor-sthan, the graveyard at night', from: 'Bengal ghost lore', story: 'Mamdo ghosts of those who died before their time. The dead remember who walked past.', twist: 'Grave ghosts answer one question about the floors ahead, if you bring what they ask. A hungry Pret wants food.', meet: 'Grave ghosts and the Pret (knowing, bargain), angry Mamdo (hostile).' },
  { bn: 'যক্ষের ধন', en: 'The Jokkho’s Vault', from: 'Bengal lore of treasure guardians', story: 'Treasure buried under an old zamindar bari, guarded by a Jokkho who gives wealth only to the worthy.', twist: 'Every treasure you take raises the Jokkho’s anger. Pass his test (give something up) and he gives instead.', meet: 'The Jokkho (kind or hostile, your choice), mimic chests, Daku to recruit.' },
  { bn: 'বাঁশবাগান', en: 'The Bamboo Grove at Dusk', from: 'Bengal ghost lore', story: 'The Besho Bhoot lives in bamboo. Never walk past after dark, and never step over fallen bamboo: go round.', twist: 'Fallen bamboo blocks some doors: go round for +1 oil, or step over and face the Besho Bhoot.', meet: 'Besho Bhoot, Gechho Bhoot, Skondhokata the headless.' },
  { bn: 'জোলা আর সাত ভূত', en: 'The Weaver and the Seven Ghosts', from: 'Upendrakishore Ray Chowdhury', story: 'A weaver scared seven ghosts so badly they gave him magic gifts to leave them alone.', twist: 'A funny floor: scare the ghosts (roll 8+ together) and they give gifts; fail and they play pranks on your stuff. The King of Ghosts grants boons.', meet: 'The seven ghosts (trickster), the King of Ghosts (kind).' },
  { bn: 'ক্ষুধিত পাষাণ', en: 'The Hungry Stones', from: 'Rabindranath Tagore (1895)', story: 'An old palace whose stones are hungry with the longings of everyone who ever lived there. In the story, an old clerk warns the new tenant: stay, and it starts to keep you.', twist: 'Every time you rest on this floor, the palace eats a memory: forget one power. Get through it fast and you keep everything.', meet: 'The palace’s phantoms (hostile), the old clerk who knows how the spell breaks (knowing).' },
  { bn: 'কাজলরেখা', en: 'Kajalrekha’s Needle Prince', from: 'Mymensingh Gitika (ballad)', story: 'A prince lies as if dead, his body full of needles. Kajalrekha pulled them out, but a false bride woke him and took the credit, until a bird told everyone the truth.', twist: 'Pull needles room by room with your rolls; when the last one is out, the prince wakes as a powerful companion. In the rival modes anyone can claim they pulled the last needle, until the bird says who really did.', meet: 'The needle prince (companion), the false bride (trickster), the truth-telling bird (knowing).' },
  { bn: 'কোহ-ই-কাফ', en: 'Mount Qaf, the mountain of the jinn', from: 'The Amir Hamza puthi', story: 'In the Amir Hamza tales Bengali puthi poets sang, jinn live on Mount Qaf, among the paris and the deo giants.', twist: 'A jinn in every other room offers a wish, granted exactly as you word it. Paris charm one hero to their side. Deo giants guard the passes.', meet: 'Jinn (bargain), paris (charm), deo (hostile).' },
  { bn: 'খিচুড়ি চিড়িয়াখানা', en: 'The Khichuri Menagerie', from: 'Sukumar Ray, Abol Tabol (1914)', story: 'Sukumar Ray’s nonsense beasts, spliced together: the Hasjaru, half duck and half porcupine; the Bakachhap, half heron and half tortoise.', twist: 'Every monster here is two monsters spliced into one: it has both their rules, and drops both their loot.', meet: 'Hasjaru, Bakachhap and the rest of the spliced zoo (hostile, and ridiculous).' },
  { bn: 'গাজীর পট', en: 'Gazi’s Painted Scroll', from: 'Gazir Pat scroll paintings; Gazi-Kalu-Champavati', story: 'Patuas unrolled Gazi’s story panel by panel, singing it: Gazi riding a tiger, his brother Kalu, the princess Champavati, and his rival Dakkhin Rai.', twist: 'The floor is a scroll: rooms unroll one panel at a time and you never see past the next. Calm one of Gazi’s tigers (8+) and it fights beside you for a room.', meet: 'Gazi’s tigers (kind, if calmed), Dakkhin Rai’s demons (hostile), the patua who sings the next panel (knowing).' },
  { bn: 'কিরণমালার পাহাড়', en: 'Kiranmala’s Climb', from: 'Thakurmar Jhuli (Kiranmala)', story: 'Her brothers were turned to stone on their quest. Kiranmala brought back the water that woke them.', twist: 'Voices call from behind. Each room, everyone rolls: under 5 and you looked back, and turn to stone until golden water. The floor’s prize: a flask of golden water.', meet: 'Stone heroes, a talking bird, the voices (hostile).' },
];
const BOSSES = [
  { bn: 'রাক্ষসপুরী', en: 'Rakkhosh Puri: the Rakkhoshi queen', from: 'Thakurmar Jhuli; Lal Behari Dey’s Folk-Tales of Bengal', story: '“Hau, mau, khau… I smell a human!” The queen’s life isn’t in her body but in a bird in a cage, somewhere on the floor.', twist: 'She can’t be hurt until the bird is found. The Byangoma birds’ gossip says which room.' },
  { bn: 'দক্ষিণ রায়ের দরবার', en: 'Dakkhin Rai’s Throne', from: 'The Sundarbans legend', story: 'The lord of the deep forest, who comes as a tiger. When the boy Dukhe called on Bonbibi, she and Shah Jangali came and drove him off.', twist: 'Say Bonbibi’s prayer (Dukhe or a Mouali can) and Shah Jangali fights beside you for three rounds. Or make peace, as Bara Khan Ghazi did, for a price.' },
  { bn: 'কালনাগিনীর বাসা', en: 'Kalnagini’s Nest', from: 'Manasamangal (Behula)', story: 'The serpent sent to the iron chamber. Behula struck it with her jaanti, the betel-nut cutter.', twist: 'Find the jaanti on the way down: in the nest it deals triple damage.' },
  { bn: 'দেওয়ের দুর্গ', en: 'The Deo of Mount Qaf', from: 'The Amir Hamza puthi', story: 'A deo, a giant of the puthi tales, too big for any one hero.', twist: 'It only takes damage in a round when two heroes hit it together. Its paris can switch a hero to its side mid-fight.' },
  { bn: 'তান্ত্রিকের বেদি', en: 'The Tantrik’s Altar', from: 'The Vetala tales', story: 'A tantrik has brought the heroes here to sacrifice them. In the old tale, the Vetala warns the king and tells him how to strike.', twist: 'Every Vetala riddle you answered on the way gives a warning here. Strike while he bows.' },
];
const LEADERS = [
  ['কিরণমালা', 'Kiranmala', 'Never looks back: ignore one fear or charm a floor. Carries golden water that wakes a hero turned to stone.', 'Bring all your band home.'],
  ['বেহুলা', 'Behula', 'Once a floor, sail a fallen hero back to life at 1 heart.', 'Finish a floor with nobody down.'],
  ['দুখে', 'Dukhe', 'Under Bonbibi’s protection: tigers and Dakkhin Rai’s creatures roll −2 against him. Can say Bonbibi’s prayer.', 'Carry 3 honey home.'],
  ['গোপাল ভাঁড়', 'Gopal Bhar', 'The court jester: once a room, swap any two dice already rolled, anyone’s. Talks past a monster with a riddle on 9+.', 'Trick three monsters.'],
  ['বুদ্ধু ভুতুম', 'Buddhu and Bhutum', 'Two princes in one: one climbs, one sees in the dark. Treasure rooms cost no oil.', 'Find two treasures on one floor.'],
  ['লালকমল নীলকমল', 'Lalkamal and Neelkamal', 'Brothers of the rakkhosh tale: +2 in every rakkhosh fight, and they understand the Byangoma birds without resting.', 'Bring down a rakkhosh with a last hit.'],
  ['কাজলরেখা', 'Kajalrekha', 'A talking bird travels with her: once a floor it tells the truth about one thing: a trap, a cursed gift, or a hero’s lie.', 'Wake the needle prince, or expose a liar.'],
  ['টুনটুনি', 'Tuntuni', 'The clever tailorbird of Upendrakishore’s tales: tiny and quick. Giants and rakkhosh miss her on anything under 7; once a floor she steals an item from anyone.', 'Outwit a creature ten times her size.'],
  ['শিয়াল পণ্ডিত', 'Shial Pondit', 'The fox scholar: sells fake maps, keeps half of any deal, and can take loot another hero just claimed.', 'End with the most gold.'],
];
const COMPANIONS = [
  ['লাঠিয়াল', 'Lathial', 'Takes the next hit meant for anyone.'],
  ['বাউল', 'Baul', 'A song: every ally +2 on their next roll.'],
  ['ওঝা', 'Ojha', 'Banishes a ghost on 9+; lifts a curse.'],
  ['কবিরাজ', 'Kobiraj', 'Heals 2 hearts, once a room.'],
  ['শিকারি', 'Shikari', 'Doubles are critical hits.'],
  ['ডাকু', 'Daku', 'Steals from a monster; slips past one fight a floor.'],
  ['বেদে', 'Bede', 'Charms a snake on 6+: it fights for you.'],
  ['মৌয়াল', 'Mouali', 'Knows Bonbibi’s prayer; finds honey.'],
  ['মাঝি', 'Majhi', 'River rooms cost no oil.'],
  ['তান্ত্রিক', 'Tantrik', 'Big power for your hearts; can call a Dakini.'],
  ['কবিয়াল', 'Kobiyal', 'Wins riddle duels: +3 against the Vetala.'],
  ['জেলে', 'Jele', 'A net: one monster rolls −1 this room.'],
];
const SPIRITS = [
  ['KIND', 'They help, freely or for a small test.', [
    ['Brahmodaitya', 'The ghost of a holy man in a bael tree, often kind and helpful in the tales: one blessing.'],
    ['The King of Ghosts', 'From Upendrakishore’s Goopy and Bagha: three boons, one per floor.'],
    ['Jokkho', 'A guardian of buried treasure who gives wealth to the worthy.'],
    ['Bonbibi', 'Not met, only called on: her prayer brings Shah Jangali to fight beside you.'],
    ['The Byangoma birds', 'Human-faced birds who help the deserving (see KNOWING).'],
    ['The pond turtles', 'Black softshell turtles said to be jinn under a curse, believed to grant boons. Feed them for one.'],
    ['Gazi’s tigers', 'Calmed, they fight for you for a room.'],
  ]],
  ['BARGAIN', 'Power or knowledge, for a sacrifice.', [
    ['Dakkhin Rai', 'Asks for a companion to keep, as he once asked for the boy Dukhe, and pays in honey, wax and treasure.'],
    ['The Pret', 'One of the hungry dead: feed it and it answers one question.'],
    ['A Tantrik’s Dakini', 'Summoned for divination or harm: big power, paid in hearts.'],
    ['Jinn', 'Neither good nor bad: one wish, granted exactly as worded.'],
    ['The Jokkho’s test', 'Give up something you love to take the treasure without his curse.'],
  ]],
  ['KNOWING', 'Clues, riddles and prophecy.', [
    ['The Vetala', 'Tells a story ending in a riddle. Know the answer? You must say it, or your head bursts.'],
    ['The Byangoma birds', 'Heroes learn their fate by overhearing them gossip, never by being told.'],
    ['Grave ghosts', 'The dead of the kobor-sthan remember who passed, and what waits below.'],
    ['The Pret', 'Also knows things, if it’s fed.'],
  ]],
  ['TRICKSTER', 'They mess with your map, your food and your luck.', [
    ['Kanabhulo', 'Makes you lose your way: the map reshuffles.'],
    ['Aleya', 'Marsh lights that lure you off the path and into the water.'],
    ['Mechho Bhoot', 'Fish-loving ghost of the ponds: steals your food. Playful, sometimes dangerous.'],
    ['The seven ghosts', 'Pranksters who pay you to be left alone.'],
    ['Shial Pondit', 'The fox scholar, when he isn’t someone’s hero.'],
  ]],
  ['HOSTILE', 'They want you dead, or worse. Each one’s rule is in THE DANGEROUS ONES below.', [
    ['Petni', 'A shape-shifting female ghost of the trees.'],
    ['Shakchunni', 'A married woman’s ghost who wants a bride’s life.'],
    ['Pishach', 'Flesh-eaters of the cremation ground who can possess the living.'],
    ['Begho Bhoot', 'Ghosts of tiger victims who mimic a tiger’s roar to lure you.'],
    ['Besho Bhoot', 'The bamboo-grove ghost: never step over fallen bamboo.'],
    ['Skondhokata', 'The headless one, groping blindly: attacks someone at random.'],
    ['Rakkhosh and Khokkosh', 'Shape-shifting, fanged, hungry for humans.'],
    ['Daitya', 'Giants who look human, of enormous size and strength.'],
    ['Kalnagini', 'Manasa’s serpent.'],
    ['Boba', 'Sits on a sleeping hero’s chest: no rest benefit unless someone keeps watch.'],
  ]],
];
const DANGER = [
  ['পেত্নী', 'Petni', 'Takes the shape of one of the party. Before you strike, guess which hero is the fake; hit the wrong one and you hurt a friend.'],
  ['শাঁকচুন্নি', 'Shakchunni', 'Always goes for whoever is carrying the most loot.'],
  ['নিশি', 'Nishi', 'Calls one hero by name. Roll 7+ or they walk off alone into the next room.'],
  ['স্কন্ধকাটা', 'Skondhokata', 'Headless, so it swings at someone at random each round, its own allies included.'],
  ['পিশাচ', 'Pishach', 'Eats the fallen: a hero still down when the room ends is gone for good.'],
  ['মামদো', 'Mamdo', 'Rises again in the next room unless an Ojha lays it to rest.'],
  ['বেঘো ভূত', 'Begho Bhoot', 'Fakes a tiger’s roar: half the time, the move it shows is a lie.'],
  ['বেশো ভূত', 'Besho Bhoot', 'Lives behind fallen bamboo. Step over to fight it, and it hits +2.'],
  ['ডাইনি', 'Dainee', 'Curses the strongest hero: −2 on every roll until she falls.'],
  ['রাক্ষস', 'Rakkhosh', 'Smells humans, so hiding never works. Win a round and it eats a companion.'],
  ['দেও', 'Deo', 'Only hurt when two heroes hit it in the same round.'],
  ['পরী', 'Pari', 'Charms one hero to fight for her for a round.'],
  ['কালনাগিনী', 'Kalnagini', 'Her bite poisons: a heart lost every room until a Kobiraj or a Bede treats it.'],
  ['হাঁসজারু', 'Hasjaru', 'Half porcupine: every close hit on it costs the attacker a heart.'],
  ['বকচ্ছপ', 'Bakachhap', 'Half tortoise: −2 to hit until someone flips it over (8+).'],
  ['বোবা', 'Boba', 'Sits on a resting hero’s chest: no rest unless someone keeps watch.'],
];
const ASKS = ['A heart, forever.', 'A companion, who stays behind.', 'Your best item.', 'A step of your quest.', 'A memory: forget one power.', 'Torch oil.', 'A promise: a spirit on a later floor comes to collect.', 'In the rival modes: a rival’s companion. They can pay to save them.'];
const SOURCES = [
  ['Thakurmar Jhuli', 'https://en.wikipedia.org/wiki/Thakurmar_Jhuli'],
  ['Byangoma', 'https://en.wikipedia.org/wiki/Byangoma'],
  ['Kiranmala (folktale)', 'https://en.wikipedia.org/wiki/Kiranmala_(folktale)'],
  ['Folk-Tales of Bengal, Lal Behari Dey (1883)', 'https://gutenberg.org/ebooks/38488'],
  ['Ghosts in Bengali culture', 'https://en.wikipedia.org/wiki/Ghosts_in_Bengali_culture'],
  ['Bonbibi, Dakkhin Rai and Dukhe', 'https://en.wikipedia.org/wiki/Bonbibi'],
  ['Behula and the iron chamber', 'https://en.wikipedia.org/wiki/Behula'],
  ['Manasamangal Kavya', 'https://en.wikipedia.org/wiki/Manasamangal_Kavya'],
  ['Vetala Panchavimshati, the Vetala tales', 'https://en.wikipedia.org/wiki/Vetala_Panchavimshati'],
  ['Preta, the hungry dead', 'https://en.wikipedia.org/wiki/Preta'],
  ['Gopal Bhar', 'https://en.wikipedia.org/wiki/Gopal_Bhar'],
  ['The Lalbagh Fort tunnel legend (Beautiful Bangladesh)', 'https://beautifulbangladesh.gov.bd/newsletter/single/487'],
  ['The Hungry Stones, Tagore', 'https://en.wikipedia.org/wiki/The_Hungry_Stones'],
  ['Kajalrekha (Mymensingh Gitika)', 'https://en.wikipedia.org/wiki/Kajalrekha_(Bengali_folk_ballad)'],
  ['Gazi Pir and the scroll paintings', 'https://en.wikipedia.org/wiki/Gazi_Pir'],
  ['Gazi Kalu-Champavati (Banglapedia)', 'https://en.banglapedia.org/index.php/Gazi_Kalu-Champavati'],
  ['Amir Hamza in Bengali puthi (Banglapedia)', 'https://en.banglapedia.org/index.php/Amir_Hamza'],
  ['Abol Tabol, Sukumar Ray', 'https://en.wikipedia.org/wiki/Abol_Tabol'],
  ['The Bostami turtles (The Daily Star)', 'https://www.thedailystar.net/environment/boon-granter%E2%80%99-turtles-bostami-shrine-video-127741'],
];

const $ = id => document.getElementById(id);
const tale = (t, boss) => `<article class="blk tale${boss ? ' boss' : ''}">
  <span class="from">${boss ? 'BOSS · ' : ''}${t.from}</span>
  <h3><span class="bn">${t.bn}</span>${t.en}</h3>
  <p>${t.story}</p>
  <p class="tw"><b>Twist:</b> ${t.twist}</p>
  ${t.meet ? `<p class="meet"><b>You meet:</b> ${t.meet}</p>` : ''}
</article>`;
$('tales').innerHTML = TALES.map(t => tale(t)).join('');
$('bosses').innerHTML = BOSSES.map(t => tale(t, true)).join('');
$('leaders').innerHTML = LEADERS.map(([bn, en, power, quest]) => `<article class="blk who"><h3><span class="bn">${bn}</span>${en}</h3><p>${power}</p><p class="tw"><b>Quest:</b> ${quest}</p></article>`).join('');
$('companions').innerHTML = COMPANIONS.map(([bn, en, power]) => `<li><b><span class="bn">${bn}</span> ${en}</b><span>${power}</span></li>`).join('');
$('spirits').innerHTML = SPIRITS.map(([kind, what, list]) => `<article class="blk spirit k-${kind.toLowerCase()}"><h3>${kind}</h3><p class="what">${what}</p><ul>${list.map(([n, d]) => `<li><b>${n}:</b> ${d}</li>`).join('')}</ul></article>`).join('');
$('danger').innerHTML = DANGER.map(([bn, en, rule]) => `<li><b><span class="bn">${bn}</span> ${en}</b><span>${rule}</span></li>`).join('');
$('asks').innerHTML = ASKS.map(a => `<li>${a}</li>`).join('');
$('sources').innerHTML = SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');
