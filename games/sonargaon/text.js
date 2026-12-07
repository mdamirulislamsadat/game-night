// SONARGAON's words, Bangla first with English beside it: seasons, market news,
// Kopal cards, Zamindar's Letters and scrolls. Created by S.A.D.A.T.

export const SEASONS = [
  { id: 'grishmo', bn: 'গ্রীষ্ম', en: 'Summer', rule: { bn: 'ভাটা জ্বলে: ইট দ্বিগুণ। গরমে গরুর দাম বাড়ে।', en: 'Kilns burn hot: bricks pay double. The heat makes cows dearer.' }, double: 'int', f: { goru: 1.2 } },
  { id: 'borsha', bn: 'বর্ষা', en: 'Monsoon', rule: { bn: 'নৌকা +১ ঘর। ধান দামি। মহাজনের সুদ বাড়ে।', en: 'Boats sail +1. Rice gets dear. The Mohajon’s interest rises.' }, sail: 1, f: { dhan: 1.3 }, clip: 'sg-borsha' },
  { id: 'shorot', bn: 'শরৎ', en: 'Autumn', rule: { bn: 'শান্ত নদী, জমজমাট বাণিজ্য: ভাড়া +৫০%।', en: 'Calm water, busy trade: rent +50%.' }, rent: 1.5 },
  { id: 'hemonto', bn: 'হেমন্ত', en: 'Harvest', rule: { bn: 'নবান্ন: ধান দ্বিগুণ, কিন্তু ধানের দাম পড়ে যায়।', en: 'Nobanno: rice pays double, and its price crashes.' }, double: 'dhan', f: { dhan: 0.7 } },
  { id: 'sheet', bn: 'শীত', en: 'Winter', rule: { bn: 'কুয়াশা: নৌকা −১ ঘর। গরু দ্বিগুণ। জ্বালানি কাঠ দামি।', en: 'Fog: boats sail −1. Cows pay double. Firewood makes timber dear.' }, sail: -1, double: 'goru', f: { kath: 1.25 } },
  { id: 'boshonto', bn: 'বসন্ত', en: 'Spring', rule: { bn: 'বসন্তের হাট: ব্যাংক সব কিছুর জন্য ২০% বেশি দেয়।', en: 'The spring haat: the bank pays 20% more for everything.' }, sellBonus: 1.2 },
];

// Market news, one each season (drawn from a bag so nothing repeats too soon).
export const NEWS = [
  { id: 'eid', bn: 'ঈদ আসছে! গরুর দাম দ্বিগুণ।', en: 'Eid is coming! Cows double in price.', f: { goru: 2 } },
  { id: 'boishakh', bn: 'পহেলা বৈশাখ! ধান আর মিষ্টির বাজার চড়া।', en: 'Pohela Boishakh! Rice sells high.', f: { dhan: 1.4 } },
  { id: 'hartal', bn: 'হরতাল! এই ঋতুতে ব্যাংকের বাজার বন্ধ।', en: 'Hartal! The bank’s market is shut this season.', closed: true },
  { id: 'flood', bn: 'বন্যা! নিচু জমির ধান ডুবেছে, ধানের দাম বাড়ল।', en: 'Flood! Low fields drowned; rice prices rise.', f: { dhan: 1.5 } },
  { id: 'cyclone', bn: 'ঘূর্ণিঝড়! সব দাম বাড়ল, আর সবার গোলা থেকে একটা করে মাল ভেসে গেল।', en: 'Cyclone! Every price rises, and everyone loses one good to the water.', f: { all: 1.2 }, sink: true, clip: 'cyclone' },
  { id: 'import', bn: 'বিদেশি জাহাজ ভিড়ল: {g}-এর দাম ধসে গেল।', en: 'An import ship docks: {g} prices crash.', crash: 0.6 },
  { id: 'export', bn: 'রপ্তানির অর্ডার এল: এই ঋতুতে {g} বেচলে ৫০% বেশি দাম।', en: 'An export order: {g} sells for 50% more this season.', boom: 1.5 },
  { id: 'harvest', bn: 'বাম্পার ফলন! ধান সস্তা।', en: 'A bumper harvest! Rice is cheap.', f: { dhan: 0.75 } },
  { id: 'building', bn: 'শহরে দালান উঠছে! ইট আর কাঠ দামি।', en: 'A building boom in the city! Bricks and timber are dear.', f: { int: 1.3, kath: 1.2 } },
  { id: 'wedding', bn: 'জমিদারবাড়িতে বিয়ে! মণির কদর বেড়েছে।', en: 'A zamindar’s wedding! Gems are in demand.', f: { moni: 1.4 } },
  { id: 'quiet', bn: 'হাওয়া শান্ত। বাজার স্বাভাবিক।', en: 'Calm winds. The market is steady.' },
];

export const KOPAL = [
  { id: 'go', bn: 'সদরঘাটে চলে যাও। ৳২০০ নাও।', en: 'Sail to Sadarghat. Collect ৳200.' },
  { id: 'jail', bn: 'নৌ-পুলিশ ধরেছে! সোজা থানায়।', en: 'River police! Straight to the Thana.' },
  { id: 'bail', bn: 'জামিননামা: থানা থেকে বিনা খরচে ছাড়া। রেখে দাও।', en: 'A bail bond: leave the Thana for free. Keep it.' },
  { id: 'race', bn: 'নৌকাবাইচে প্রথম! ৳১০০ পুরস্কার।', en: 'First in the boat race! A ৳100 prize.' },
  { id: 'leak', bn: 'নৌকা ফুটো। মেরামতে ৳৫০।', en: 'Your boat leaks. ৳50 for repairs.' },
  { id: 'back', bn: 'উজানে স্রোত: ৩ ঘর পিছিয়ে যাও।', en: 'Against the current: sail back 3 squares.' },
  { id: 'rail', bn: 'সবচেয়ে কাছের রেলস্টেশনে চলে যাও।', en: 'Go on to the nearest railway station.' },
  { id: 'rice', bn: 'ভালো ফসল: ২টা ধান নাও।', en: 'A good harvest: take 2 rice.' },
  { id: 'dakat', bn: 'ডাকাত পড়েছে! ২টা মাল খোয়া গেল।', en: 'Dakats! You lose 2 goods.' },
  { id: 'gem', bn: 'নদীর চরে একটা মণি কুড়িয়ে পেলে!', en: 'You found a gem on a sandbank!' },
];

export const LETTERS = [
  { id: 'khajna', bn: 'খাজনা: প্রতি গ্রামে ৳২০, প্রতি শহরে ৳৪০।', en: 'Rent to the zamindar: ৳20 a village, ৳40 a town.' },
  { id: 'feast', bn: 'তোমার বাড়িতে বিয়ের দাওয়াত! সবাই তোমাকে ৳২৫ দেবে।', en: 'A wedding feast at your house! Everyone gives you ৳25.' },
  { id: 'hoard', bn: 'মজুতদারি ধরা পড়েছে: সবচেয়ে বড় মজুতদার ৳১০০ জরিমানা দেবে।', en: 'Hoarding exposed: the biggest hoarder pays a ৳100 fine.' },
  { id: 'repair', bn: 'গুদাম মেরামত: প্রতি গুদামে ৳২৫, প্রতি বন্দরে ৳১০০।', en: 'Repairs: ৳25 a godown, ৳100 a Bandar.' },
  { id: 'inherit', bn: 'উত্তরাধিকার! ৳১৫০ পেলে।', en: 'An inheritance! Collect ৳150.' },
  { id: 'bail', bn: 'জামিননামা: থানা থেকে বিনা খরচে ছাড়া। রেখে দাও।', en: 'A bail bond: leave the Thana for free. Keep it.' },
  { id: 'jail', bn: 'জমিদারের পেয়াদা এসেছে! সোজা থানায়।', en: 'The zamindar’s guard! Straight to the Thana.' },
  { id: 'refund', bn: 'খাজনা ফেরত: ৳৫০।', en: 'A tax refund: ৳50.' },
  { id: 'timber', bn: 'জমিদার কাঠ চায়: ১টা কাঠ দাও, নয়তো ৳৪০।', en: 'The zamindar wants timber: give 1 timber, or ৳40.' },
  { id: 'road', bn: 'জমিদারের অনুদান: একটা রাস্তা বিনা খরচে।', en: 'A land grant: one free road.' },
];

export const SCROLLS = {
  shikari: { bn: 'শিকারি', en: 'Shikari', text: { bn: 'বাঘকে যেকোনো মাঠে সরাও, সেখানকার একজনের একটা মাল নাও।', en: 'Move the tiger to any field and take a good from someone there.' } },
  mojutdar: { bn: 'মজুতদার', en: 'Mojutdar', text: { bn: 'সবাই তোমাকে একটা করে মাল দেবে।', en: 'Everyone hands you one good.' } },
  rasta: { bn: 'রাস্তা', en: 'Rasta', text: { bn: 'দুটো রাস্তা বিনা খরচে।', en: 'Two free roads.' } },
  nobanno: { bn: 'নবান্ন', en: 'Nobanno', text: { bn: 'ব্যাংক থেকে যেকোনো দুটো মাল নাও।', en: 'Take any two goods from the bank.' } },
  nouka: { bn: 'নৌকাবাইচ', en: 'Nouka Baich', text: { bn: 'আবার পাল তোলো: আরেকবার দান ফেলে নৌকা চালাও।', en: 'Sail again: roll and move your boat once more.' } },
  sanad: { bn: 'জমিদারি সনদ', en: 'Zamindari Sanad', text: { bn: 'গোপন গৌরব +১। খেলার শেষে দেখাবে।', en: 'Secret glory +1. Shown at the end.' } },
};
export const SCROLL_DECK = [...Array(14).fill('shikari'), ...Array(5).fill('sanad'), 'mojutdar', 'mojutdar', 'rasta', 'rasta', 'nobanno', 'nobanno', 'nouka', 'nouka'];

export const COLORS = [
  { hex: 0xe8483b, css: '#e8483b', bn: 'লাল', en: 'Red' },
  { hex: 0x3a7bd5, css: '#3a7bd5', bn: 'নীল', en: 'Blue' },
  { hex: 0xf2c14e, css: '#f2c14e', bn: 'হলুদ', en: 'Yellow' },
  { hex: 0x9a5ae0, css: '#9a5ae0', bn: 'বেগুনি', en: 'Purple' },
  { hex: 0x2ec4b6, css: '#2ec4b6', bn: 'সবুজাভ', en: 'Teal' },
  { hex: 0xf4efe6, css: '#f4efe6', bn: 'সাদা', en: 'White' },
];
