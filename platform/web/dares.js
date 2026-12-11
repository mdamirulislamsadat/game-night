// Dares for a table of adults playing in front of family: bold and silly is
// good, but nothing sexual, crude, physically unsafe, or involving anyone's
// phone or private stuff. Games hand these out when a player is stuck (the
// dare earns a secret hint) and to the losing side at the end.
import { bagPick } from './fair.js';

export const DARES = [
  // sing
  { tag: 'sing', text: 'Sing “Happy Birthday” like an opera singer.' },
  { tag: 'sing', text: 'Sing one line of any Bangla song, with full emotion.' },
  { tag: 'sing', text: 'Hum a famous song. The table has to guess it.' },
  { tag: 'sing', text: 'Sing the next thing you say instead of speaking it.' },
  { tag: 'sing', text: 'Make up a ten-second jingle about the person on your right.' },
  { tag: 'sing', text: 'Sing the alphabet as slowly and dramatically as you can, up to G.' },
  // voices
  { tag: 'voice', text: 'Narrate the room like a nature documentary for 15 seconds.' },
  { tag: 'voice', text: 'Commentate what’s happening in the room like a cricket match.' },
  { tag: 'voice', text: 'Announce today’s breakfast like breaking news.' },
  { tag: 'voice', text: 'Say “Biryani” in five different emotions.' },
  { tag: 'voice', text: 'Do your best villain laugh. The table rates it out of 10.' },
  { tag: 'voice', text: 'Talk like a robot until it’s your turn again.' },
  { tag: 'voice', text: 'Give a weather report from inside a storm.' },
  { tag: 'voice', text: 'Say a tongue twister three times fast: “Red lorry, yellow lorry.”' },
  { tag: 'voice', text: 'Do an impression of a teacher taking attendance.' },
  // act
  { tag: 'act', text: 'Act out brushing your teeth like an action movie scene.' },
  { tag: 'act', text: 'Be a rickshaw puller bargaining hard over a fare.' },
  { tag: 'act', text: 'Do a slow-motion fight scene with an invisible enemy.' },
  { tag: 'act', text: 'Pretend you just won a cricket World Cup. Give the speech.' },
  { tag: 'act', text: 'Accept an award for “Best Liar of the Year”. Thank your family.' },
  { tag: 'act', text: 'Act like a cat that really wants food, until someone laughs.' },
  { tag: 'act', text: 'Do a three-sentence cooking show for an imaginary dish.' },
  { tag: 'act', text: 'Walk across the room like a fashion model.' },
  { tag: 'act', text: 'Be a statue for 15 seconds while everyone tries to make you laugh.' },
  // move
  { tag: 'move', text: 'Dance like a robot for 10 seconds.' },
  { tag: 'move', text: 'Do five jumping jacks while saying “I am innocent!”' },
  { tag: 'move', text: 'Balance a pillow on your head for 10 seconds.' },
  { tag: 'move', text: 'Show your best dance move. Everyone must copy it.' },
  { tag: 'move', text: 'Walk like a penguin to the door and back.' },
  // silly
  { tag: 'silly', text: 'Make three different animal sounds. The table picks the best.' },
  { tag: 'silly', text: 'Make the sound of a pressure cooker whistle.' },
  { tag: 'silly', text: 'Compliment everyone in the room in under 20 seconds.' },
  { tag: 'silly', text: 'Say your full name backwards.' },
  { tag: 'silly', text: 'Tell a joke. If nobody smiles, tell another one.' },
  { tag: 'silly', text: 'Speak only in questions until your next turn.' },
  { tag: 'silly', text: 'Name five fruits in five seconds.' },
  { tag: 'silly', text: 'Give a ten-second wedding speech for the person on your left.' },
  // spooky (BHOOTBARI and other dark games)
  { tag: 'spooky', text: 'Tell a ghost story in exactly three sentences.' },
  { tag: 'spooky', text: 'Make the scariest face you can and hold it for five seconds.' },
  { tag: 'spooky', text: 'Walk around the table like a zombie, moaning.' },
  { tag: 'spooky', text: 'Howl like a wolf at the ceiling.' },
  { tag: 'spooky', text: 'Whisper “it’s right behind you” to the person on your left.' },
  { tag: 'spooky', text: 'Do your best haunted-doll laugh.' },
  { tag: 'spooky', text: 'Be a ghost who doesn’t know they’re dead, asking for tea.' },
  { tag: 'spooky', text: 'Creak like an old door, opening very slowly.' },
];

// Draws without repeats until the deck runs out. `used` lives in the game state.
export function drawDare(used, rng, tags = null) {
  const deck = DARES.filter(d => !tags || tags.includes(d.tag)).map(d => d.text);
  return bagPick(deck, used, rng);
}

// Bangla for every dare, in the same order as DARES (Bangla games use drawDareBoth).
const BN = [
  'অপেরা গায়কের মতো “হ্যাপি বার্থডে” গাও।',
  'যেকোনো বাংলা গানের এক লাইন গাও, পুরো আবেগ দিয়ে।',
  'একটা বিখ্যাত গান গুনগুন করো। টেবিলকে ধরতে হবে কোন গান।',
  'এরপর যা বলবে, বলবে না, গেয়ে শোনাবে।',
  'ডানপাশের জনকে নিয়ে দশ সেকেন্ডের একটা বিজ্ঞাপনের গান বানাও।',
  'অ থেকে ঋ পর্যন্ত গাও, যত ধীরে আর নাটকীয়ভাবে পারো।',
  '১৫ সেকেন্ড ঘরটার বর্ণনা দাও, যেন প্রকৃতির ডকুমেন্টারি।',
  'ঘরে যা হচ্ছে, ক্রিকেট ম্যাচের মতো ধারাভাষ্য দাও।',
  'আজকের নাশতার খবর দাও, যেন ব্রেকিং নিউজ।',
  'পাঁচ রকম আবেগে “বিরিয়ানি” বলো।',
  'তোমার সেরা ভিলেনের হাসিটা হাসো। টেবিল দশে নম্বর দেবে।',
  'আবার তোমার পালা না আসা পর্যন্ত রোবটের মতো কথা বলো।',
  'ঝড়ের মাঝখানে দাঁড়িয়ে আবহাওয়ার খবর দাও।',
  'তিনবার দ্রুত বলো: “পাখি পাকা পেঁপে খায়।”',
  'ক্লাসে রোল কল করা শিক্ষকের নকল করো।',
  'অ্যাকশন সিনেমার দৃশ্যের মতো দাঁত ব্রাশ করে দেখাও।',
  'রিকশাওয়ালা হয়ে ভাড়া নিয়ে কঠিন দরদাম করো।',
  'অদৃশ্য শত্রুর সাথে স্লো-মোশনে মারামারি করো।',
  'ধরো তুমি এইমাত্র ক্রিকেট বিশ্বকাপ জিতেছ। ভাষণ দাও।',
  '“বছরের সেরা মিথ্যাবাদী” পুরস্কার নাও। পরিবারকে ধন্যবাদ দাও।',
  'খিদে পাওয়া বিড়ালের মতো করো, যতক্ষণ না কেউ হাসে।',
  'তিন বাক্যে একটা কাল্পনিক খাবারের রান্নার অনুষ্ঠান করো।',
  'ফ্যাশন মডেলের মতো ঘরের এপার-ওপার হাঁটো।',
  '১৫ সেকেন্ড মূর্তি হয়ে থাকো, সবাই তোমাকে হাসানোর চেষ্টা করবে।',
  '১০ সেকেন্ড রোবটের মতো নাচো।',
  'পাঁচবার লাফাও আর বলো “আমি নির্দোষ!”',
  '১০ সেকেন্ড মাথায় বালিশ রেখে ভারসাম্য রাখো।',
  'তোমার সেরা নাচের ভঙ্গিটা দেখাও। সবাইকে নকল করতে হবে।',
  'পেঙ্গুইনের মতো হেঁটে দরজা পর্যন্ত গিয়ে ফিরে এসো।',
  'তিনটা আলাদা পশুর ডাক দাও। টেবিল সেরাটা বাছবে।',
  'প্রেশার কুকারের সিটির আওয়াজ করো।',
  '২০ সেকেন্ডের মধ্যে ঘরের সবার প্রশংসা করো।',
  'তোমার পুরো নাম উল্টো করে বলো।',
  'একটা কৌতুক বলো। কেউ না হাসলে আরেকটা।',
  'পরের পালা পর্যন্ত শুধু প্রশ্ন করে কথা বলো।',
  'পাঁচ সেকেন্ডে পাঁচটা ফলের নাম বলো।',
  'বাঁপাশের জনের বিয়েতে দশ সেকেন্ডের একটা ভাষণ দাও।',
  'ঠিক তিন বাক্যে একটা ভূতের গল্প বলো।',
  'সবচেয়ে ভয়ের মুখটা করে পাঁচ সেকেন্ড ধরে রাখো।',
  'জম্বির মতো গোঙাতে গোঙাতে টেবিলের চারপাশে হাঁটো।',
  'ছাদের দিকে তাকিয়ে নেকড়ের মতো ডাকো।',
  'বাঁপাশের জনের কানে ফিসফিস করে বলো “ঠিক তোমার পেছনেই আছে।”',
  'ভূতুড়ে পুতুলের মতো হাসো।',
  'এমন ভূত হও যে জানে না সে মরে গেছে, আর চা চাইছে।',
  'পুরোনো দরজার মতো ক্যাঁচক্যাঁচ করে খুব ধীরে খোলো।',
];
if (BN.length !== DARES.length) throw new Error(`dares.js: ${DARES.length} dares but ${BN.length} in Bangla`);
DARES.forEach((d, i) => { d.bn = BN[i]; });

// The same draw, as { bn, en }.
export function drawDareBoth(used, rng, tags = null) {
  const en = drawDare(used, rng, tags);
  return { bn: DARES.find(d => d.text === en)?.bn ?? en, en };
}
