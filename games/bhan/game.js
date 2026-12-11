// BHAN rules. Pure state changes with no DOM and no network: the runtime runs
// them on the host screen, or on the one device being passed around.
// Bangla first: every text the screens show is { bn, en }.
//
// A game is several rounds on one secret word:
//   reveal -> clues -> vote -> out -> clues -> vote -> ... -> over
// (lastchance slots in whenever a Faker is voted out). The crew wins when
// every Faker is out; the Fakers win when they equal the rest, or when a
// caught Faker guesses the word. Created by S.A.D.A.T.
import { PACKS } from './words.js';
import { random, pick, shuffle, fairPick, bagPick } from '../../platform/web/fair.js';
import { drawDareBoth } from '../../platform/web/dares.js';
import { bnDigits } from '../../platform/web/i18n.js';

// Bangla text always shows Bangla digits (a digit inside a player's name too).
const T = (bn, en) => ({ bn: bnDigits(bn), en });

export const meta = {
  id: 'bhan',
  title: 'BHAN',
  titleBn: 'ভান',
  tagline: 'Everyone gets the secret word. Except the Fakers.',
  taglineBn: 'সবাই গোপন শব্দটা জানে। শুধু ভানকারীরা জানে না।',
  bangla: true,
  theme: 'bhan',
  minPlayers: 3,
  maxPlayers: 12,
};

export const options = [
  {
    key: 'mode', label: T('ভানকারী কি জানে?', 'Do Fakers know?'), type: 'seg',
    choices: [['blind', T('জানে', 'They know')], ['mirage', T('জানে না', 'They don’t know')], ['mixed', T('মিশিয়ে', 'Mixed')]],
    hint: T('জানে: ভানকারী শুধু বিষয়টা দেখে। জানে না: ভানকারী কাছাকাছি একটা শব্দ পায়, ভাবে সে-ও দলের। মিশিয়ে: দুই রকমই।',
      'They know: Fakers see only the category. They don’t know: Fakers get a similar word and think they’re crew. Mixed: some of each.'),
  },
  {
    key: 'fakers', label: T('ভানকারী কয়জন', 'Fakers'), type: 'seg',
    choices: [['auto', T('নিজে থেকে', 'Auto')], [1, T('১', '1')], [2, T('২', '2')], [3, T('৩', '3')]],
    hint: T('নিজে থেকে: ৩–৫ জনে ১, ৬–৮ জনে ২, ৯ বা বেশিতে ৩।', 'Auto: 1 for 3–5 players, 2 for 6–8, 3 for 9 or more.'),
  },
  {
    key: 'roles', label: T('বিশেষ চরিত্র', 'Special roles'), type: 'seg', choices: [[true, T('চালু', 'On')], [false, T('বন্ধ', 'Off')]],
    hint: T('গোয়েন্দা (৫+ জন) আর জোকার (৭+ জন)।', 'A Detective (5+ players) and a Joker (7+ players).'),
  },
  { key: 'clueSeconds', label: T('প্রতি দফায় সূত্রের সময়', 'Clue time each round'), type: 'seg', choices: [[60, T('১ মিনিট', '1 min')], [90, T('দেড় মিনিট', '1:30')], [150, T('আড়াই মিনিট', '2:30')]] },
  {
    key: 'dares', label: T('চ্যালেঞ্জ', 'Dares'), type: 'seg', choices: [[true, T('চালু', 'On')], [false, T('বন্ধ', 'Off')]],
    hint: T('আটকে গেছ? একটা চ্যালেঞ্জ করো, গোপন সূত্র পাও। হেরে যাওয়া দলও শেষে একটা চ্যালেঞ্জ পায়।', 'Stuck? Do a dare to earn a secret hint. The losing side gets a dare too.'),
  },
  { key: 'packs', label: T('শব্দের প্যাক', 'Word packs'), type: 'multi', choices: PACKS.map(p => [p.id, p.name]) },
];

export const defaultOptions = () => ({
  mode: 'blind', fakers: 'auto', roles: true, clueSeconds: 90, dares: true, packs: PACKS.map(p => p.id),
});

export const SCORE = { crewWin: 2, survivor: 1, sharpVote: 1, fakerWin: 3, steal: 2, joker: 4, ghostBet: 1 };

// How each round's clues must be given.
export const STYLES = [
  { id: 'plain', name: T('সোজাসাপ্টা', 'Straight Up'), rule: T('প্রত্যেকে এক শব্দ। কোনো ব্যাখ্যা নয়।', 'One word each. No explaining.') },
  { id: 'whisper', name: T('ফিসফিস দফা', 'Whisper Round'), rule: T('সূত্রটা ফিসফিস করে বলো।', 'Whisper your clue.') },
  { id: 'sound', name: T('শুধু আওয়াজ', 'Sound Effects Only'), rule: T('কোনো কথা নয়। একটা আওয়াজ করো।', 'No words. Make a sound instead.') },
  { id: 'point', name: T('আঙুল দেখাও', 'Point at It'), rule: T('ঘরের কিছু একটার দিকে আঙুল দেখাও। চুপচাপ।', 'Point at something in the room. No talking.') },
  { id: 'letter', name: T('অক্ষরের তালা', 'Letter Lock'), rule: T('তোমার সূত্র “{B}” দিয়ে শুরু হতে হবে।', 'Your clue must start with the letter {L}.') },
  { id: 'mime', name: T('নির্বাক ছবি', 'Silent Movie'), rule: T('তিন সেকেন্ড অভিনয় করে দেখাও। কোনো শব্দ নয়।', 'Act it out for three seconds. No sound.') },
  { id: 'two', name: T('দুই শব্দ', 'Two Words'), rule: T('প্রত্যেকে ঠিক দুটো শব্দ।', 'Exactly two words each.') },
  { id: 'face', name: T('শুধু মুখ', 'Face Only'), rule: T('একটা মুখভঙ্গি করো। ওটাই তোমার পুরো সূত্র।', 'Make a face. That is your whole clue.') },
  { id: 'mic', name: T('মাইক পাস', 'Pass the Mic'), rule: T('সূত্র বলে আঙুল দিয়ে দেখাও কে পরে বলবে। কেউ দুবার নয়।', 'After your clue, point at who goes next. Nobody goes twice.') },
  { id: 'hot', name: T('গরম আলু', 'Hot Potato'), rule: T('প্রত্যেকে পাঁচ সেকেন্ড। থামলেই সন্দেহ।', 'Five seconds each. Hesitate and you look guilty.') },
  { id: 'ghost', name: T('ভূতের গলা', 'Ghost Voice'), rule: T('সবচেয়ে ভূতুড়ে গলায় সূত্রটা বলো।', 'Say your clue in your spookiest ghost voice.') },
  { id: 'robot', name: T('রোবট মোড', 'Robot Mode'), rule: T('রোবটের মতো করে সূত্রটা বলো।', 'Say your clue like a robot.') },
  { id: 'sing', name: T('গেয়ে বলো', 'Sing It'), rule: T('সূত্রটা গেয়ে শোনাও। যেকোনো সুরে।', 'Sing your clue. Any tune you like.') },
  { id: 'opposite', name: T('উল্টো দিন', 'Opposite Day'), rule: T('ভালো সূত্রের উল্টোটা বলো। ওরা উল্টে বুঝে নিক।', 'Say the opposite of a good clue. Let them work backwards.') },
  { id: 'news', name: T('ব্রেকিং নিউজ', 'Breaking News'), rule: T('খবর পাঠকের মতো করে সূত্রটা ঘোষণা করো।', 'Announce your clue like a TV news anchor.') },
  { id: 'syllable', name: T('এক মাত্রা', 'One Syllable'), rule: T('সূত্রটা হবে এক মাত্রার একটা শব্দ।', 'Your clue must be a single syllable.') },
  { id: 'question', name: T('শুধু প্রশ্ন', 'Questions Only'), rule: T('সূত্রটা প্রশ্ন করে দাও।', 'Give your clue as a question.') },
];

// Surprise events that shake up a round. `when` decides if one can happen now.
export const EVENTS = [
  { id: 'hint', name: T('সূত্র ফাঁস', 'Hint Drop'), rule: T('প্রত্যেক ভানকারী এইমাত্র একটা গোপন সূত্র পেল। চোখ রাখো।', 'Every Faker just got a secret hint. Watch closely.'), when: g => fakersAlive(g).length > 0 },
  { id: 'double', name: T('ডাবল বিপদ', 'Double Trouble'), rule: T('এই ভোটে দুজন বাদ যেতে পারে।', 'This vote can throw out two players.'), when: g => g.alive.length >= 6 },
  { id: 'spotlight', name: T('স্পটলাইট', 'Spotlight'), rule: T('{P} এই দফায় পরপর দুটো সূত্র দেবে।', '{P} gives two clues this round, back to back.'), when: () => true },
  { id: 'interrogate', name: T('জেরা', 'Interrogation'), rule: T('সবাই {P}-কে একটা হ্যাঁ-না প্রশ্ন করতে পারে। উত্তরে পাঁচ সেকেন্ড।', 'Everyone may ask {P} one yes-or-no question. Five seconds per answer.'), when: g => g.alive.length >= 4 },
  { id: 'lens', name: T('গোয়েন্দার চশমা', 'Detective’s Lens'), rule: T('কেউ একজন গোপনে জানল, আরেকজনের শব্দ তার সাথে মেলে কি না।', 'Someone just learned, secretly, whether another player shares their word.'), when: g => g.alive.length >= 4 },
  { id: 'lightning', name: T('বিদ্যুৎ দফা', 'Lightning Round'), rule: T('অর্ধেক সময়। তাড়াতাড়ি ভাবো।', 'Half the usual time. Think fast.'), when: () => true },
  { id: 'blackout', name: T('নিঃশব্দ ভোট', 'Blackout Vote'), rule: T('ভোট শুরু হলে কেউ একটা কথাও বলবে না।', 'Once the vote starts, nobody may say a word.'), when: () => true },
];

const LETTERS = 'ABCDEFGHIKLMNOPRSTW';
const LETTERS_BN = 'কখগচজটডতদনপবমরলশসহ';
const isFaker = kind => kind === 'blind' || kind === 'mirage';
const fakersAlive = g => g.alive.filter(id => isFaker(g.roles[id]));
const wordOf = (g, id) => (g.roles[id] === 'blind' ? null : g.roles[id] === 'mirage' ? g.decoy : g.word);
const sameWord = (g, a, b) => wordOf(g, a)?.en === wordOf(g, b)?.en;
const nameOf = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const fill = (t, key, value) => ({ bn: t.bn.replace(key, value.bn ?? value), en: t.en.replace(key, value.en ?? value) });

// The recorded narrator. core lines play once a game even at "Big moments only".
const say = (g, clip, core = false) => { const first = core && !g.said[clip]; if (core) g.said[clip] = true; return { type: 'say', clip, core: first }; };
// A subtitle with no recording (the TV shows it; nobody speaks it).
const line = text => ({ type: 'say', text });

export function fakerCount(n, setting) {
  const max = Math.max(1, Math.floor((n - 1) / 2));
  const auto = n <= 5 ? 1 : n <= 8 ? 2 : 3;
  return Math.min(setting === 'auto' ? auto : Number(setting), max);
}

export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...options },
    carry: { fakerTimes: {}, lastFakers: [], usedPairs: [], usedDares: [], usedStyles: [], ...(carry ?? {}) },
    gameNo: 0,
    game: null,
  };
}

export function startGame(match, { rng = random } = {}) {
  const { players, options, carry } = match;
  const ids = players.map(p => p.id);
  const n = ids.length;

  const packs = PACKS.filter(p => options.packs?.includes(p.id));
  const pairs = (packs.length ? packs : PACKS).flatMap(p => p.pairs.map((_, i) => `${p.id}:${i}`));
  const [packId, index] = bagPick(pairs, carry.usedPairs, rng).split(':');
  const pack = PACKS.find(p => p.id === packId);
  const pair = pack.pairs[Number(index)];
  const flip = rng() < 0.5;

  const fakers = fairPick(ids, fakerCount(n, options.fakers), carry.fakerTimes, carry.lastFakers, rng);
  for (const id of fakers) carry.fakerTimes[id] = (carry.fakerTimes[id] ?? 0) + 1;
  carry.lastFakers = fakers;

  const roles = Object.fromEntries(ids.map(id => [id, 'crew']));
  const kinds = options.mode !== 'mixed' ? fakers.map(() => options.mode)
    : fakers.length === 1 ? [pick(['blind', 'mirage'], rng)]
      : shuffle(fakers.map((_, i) => (i % 2 ? 'mirage' : 'blind')), rng);
  fakers.forEach((id, i) => { roles[id] = kinds[i]; });
  if (options.roles) {
    const others = shuffle(ids.filter(id => !fakers.includes(id)), rng);
    if (n >= 5) roles[others.pop()] = 'detective';
    if (n >= 7) roles[others.pop()] = 'joker';
  }

  match.gameNo += 1;
  match.game = {
    no: match.gameNo,
    phase: 'reveal',
    packId, family: pack.family[Number(index)], category: pack.name,
    word: flip ? pair[1] : pair[0],
    decoy: flip ? pair[0] : pair[1],
    roles,
    alive: [...ids],
    out: [],
    round: 0,
    seen: [],
    style: null, event: null, order: [],
    clueSeconds: options.clueSeconds, roundSeconds: options.clueSeconds, clueEndsAt: null,
    votes: {}, bets: {}, calledBy: null, tally: null,
    lastOut: [], outNote: null, guesser: null, guessNote: null, stolen: false, choices: null,
    dare: null, daresUsed: {}, hintLevel: {}, scanned: null,
    inbox: Object.fromEntries(ids.map(id => [id, []])), msgSeq: 0,
    gains: Object.fromEntries(ids.map(id => [id, 0])),
    said: {},
    result: null,
  };
  return [{ type: 'sfx', name: 'reveal' }, line(T(`খেলা ${match.gameNo}। সবাই নিজের গোপন কার্ড দেখো।`, `Game ${match.gameNo}. Everyone, check your secret card.`))];
}

function gain(match, id, pts) {
  match.game.gains[id] += pts;
  match.players.find(p => p.id === id).score += pts;
}

// urgent: deliver now even in one-device mode (dare rewards). Others wait for
// the next turn everyone takes anyway, so passing the device gives nothing away.
function message(g, id, text, label, urgent = false) {
  g.inbox[id].push({ id: ++g.msgSeq, label, text, urgent });
}

// Letters as people read them: a Bangla "letter" is a whole grapheme (কা, ক্ষ).
const graphemes = s => {
  const t = s.replace(/[\s.&'-]/g, '');
  try { return [...new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(t)].map(x => x.segment); } catch { return [...t]; }
};
const firstOf = w => ({ bn: graphemes(w.bn)[0], en: graphemes(w.en)[0].toUpperCase() });
const lastOf = w => ({ bn: graphemes(w.bn).at(-1), en: graphemes(w.en).at(-1).toLowerCase() });

function fakerHint(g, id, rng) {
  const level = (g.hintLevel[id] = (g.hintLevel[id] ?? 0) + 1);
  const w = g.word;
  const starts = () => fill(T('শব্দটা শুরু “{A}” দিয়ে।', 'The word starts with “{A}”.'), '{A}', firstOf(w));
  const ends = () => fill(T('শব্দটা শেষ হয় “{A}” দিয়ে।', 'The word ends with “{A}”.'), '{A}', lastOf(w));
  const notIt = () => {
    const pool = PACKS.find(p => p.id === g.packId).pairs.flat().filter(x => x.en !== w.en && x.en !== g.decoy.en);
    return fill(T('শব্দটা “{A}” নয়।', 'The word is NOT “{A}”.'), '{A}', pick(pool, rng));
  };
  if (g.roles[id] === 'mirage') {
    if (level === 1) return fill(T('কিছু একটা গোলমাল… দলের শব্দটা শেষ হয় “{A}” দিয়ে।', 'Something is off… The crew’s word ends with “{A}”.'), '{A}', lastOf(w));
    if (level === 2) return fill(T('দলের শব্দটা শুরু “{A}” দিয়ে।', 'The crew’s word starts with “{A}”.'), '{A}', firstOf(w));
    return notIt();
  }
  return level === 1 ? starts() : level === 2 ? ends() : notIt();
}

function beginRound(match, { now, rng }) {
  const g = match.game;
  g.round += 1;
  g.phase = 'clues';
  Object.assign(g, { votes: {}, calledBy: null, tally: null, lastOut: [], outNote: null, guesser: null, guessNote: null, choices: null, dare: null });

  const styleId = bagPick(STYLES.map(s => s.id), match.carry.usedStyles, rng);
  const style = STYLES.find(s => s.id === styleId);
  g.style = { id: style.id, name: style.name, rule: fill(fill(style.rule, '{L}', pick([...LETTERS], rng)), '{B}', pick([...LETTERS_BN], rng)) };

  g.event = null;
  const eligible = EVENTS.filter(e => e.when(g));
  if (eligible.length && rng() < (g.round === 1 ? 0.3 : 0.55)) {
    const def = pick(eligible, rng);
    g.event = { id: def.id, name: def.name, rule: def.rule };
    if (def.rule.en.includes('{P}')) {
      g.event.target = pick(g.alive, rng);
      g.event.rule = fill(def.rule, '{P}', nameOf(match, g.event.target));
    }
    if (def.id === 'hint') for (const id of fakersAlive(g)) message(g, id, fakerHint(g, id, rng), T('সূত্র ফাঁস', 'Hint Drop'));
    if (def.id === 'lens') {
      const a = pick(g.alive.filter(id => g.roles[id] !== 'blind'), rng);
      const b = pick(g.alive.filter(id => id !== a), rng);
      const nb = nameOf(match, b);
      message(g, a, sameWord(g, a, b)
        ? T(`${nb}-এর শব্দ তোমার শব্দের সাথে মেলে।`, `${nb} has the SAME word as you.`)
        : T(`${nb}-এর শব্দ তোমার থেকে আলাদা।`, `${nb} has a DIFFERENT word from you.`), T('গোয়েন্দার চশমা', 'Detective’s Lens'));
    }
  }

  // A blind Faker opening the round would have nothing to copy from.
  const order = shuffle(g.alive, rng);
  if (order.some(id => g.roles[id] !== 'blind')) while (g.roles[order[0]] === 'blind') order.push(order.shift());
  g.order = order;
  g.roundSeconds = g.event?.id === 'lightning' ? Math.round(g.clueSeconds / 2) : g.clueSeconds;
  g.clueEndsAt = now + g.roundSeconds * 1000;

  const events = [{ type: 'sfx', name: 'twist' }, line(T(`দফা ${g.round}। ${g.style.name.bn}। ${g.style.rule.bn}`, `Round ${g.round}. ${g.style.name.en}. ${g.style.rule.en}`))];
  if (g.event) events.push({ type: 'flash', text: g.event.name, tone: 'gold' }, say(g, 'kit-oho'));
  return events;
}

function callVote(match, by, now) {
  const g = match.game;
  if (g.phase !== 'clues') return;
  if (g.dare) g.dare = null; // a vote ends any dare in progress
  g.phase = 'vote';
  g.calledBy = by;
  const text = by === 'TIME' ? T('সময় শেষ!', 'TIME’S UP') : by === 'BUZZER' ? T('বাজার!', 'BUZZER!') : by === 'HOST' ? T('ভোট!', 'VOTE!') : T(`${by} ভোট ডাকল!`, `${by} calls the vote!`);
  return [
    { type: 'sfx', name: 'buzz' },
    { type: 'flash', text },
    g.event?.id === 'blackout' ? say(g, 'kit-shh') : say(g, 'tell-vote', true),
  ];
}

// The caught Faker picks from the secret word's own family (all close words,
// always including the look-alike), so the clues alone don't give it away.
function buildChoices(g, rng) {
  const pack = PACKS.find(p => p.id === g.packId);
  const family = pack.families[g.family].filter(w => w.en !== g.word.en && w.en !== g.decoy.en);
  const others = pack.pairs.flat().filter(w => w.en !== g.word.en && w.en !== g.decoy.en && !family.includes(w));
  return shuffle([g.word, g.decoy, ...shuffle(family, rng), ...shuffle(others, rng)].slice(0, 8), rng);
}

// Most votes goes out, but only with more votes than Skip and no tie at the top.
function tally(match, { rng }) {
  const g = match.game;
  if (g.phase !== 'vote') return;
  const counts = {};
  for (const t of Object.values(g.votes)) counts[t] = (counts[t] ?? 0) + 1;
  g.tally = counts;
  const skip = counts.skip ?? 0;
  const ranked = Object.entries(counts).filter(([t]) => t !== 'skip').sort((a, b) => b[1] - a[1]);
  const clear = i => ranked[i] && ranked[i][1] > skip && !(ranked[i + 1] && ranked[i + 1][1] === ranked[i][1]);
  const out = [];
  if (clear(0)) {
    out.push(ranked[0][0]);
    if (g.event?.id === 'double' && clear(1)) out.push(ranked[1][0]);
  }

  const events = [{ type: 'suspense', text: T('ভোট গোনা হচ্ছে…', 'Counting votes…'), ms: 2600 }];
  if (!out.length) {
    g.outNote = !ranked.length || skip >= (ranked[0]?.[1] ?? 0) ? 'skip' : 'tie';
    g.phase = 'out';
    return [...events, say(g, 'kit-hmm'), line(g.outNote === 'skip' ? T('টেবিল বাদ দিল। কেউ যাচ্ছে না।', 'The table skips. Nobody goes.') : T('সমান ভোট। কেউ যাচ্ছে না।', 'A tie. Nobody goes.'))];
  }

  g.lastOut = out.map(id => ({ id, kind: g.roles[id] }));
  for (const id of out) {
    g.alive = g.alive.filter(x => x !== id);
    g.out.push({ id, kind: g.roles[id], round: g.round });
    if (isFaker(g.roles[id])) for (const [voter, target] of Object.entries(g.votes)) if (target === id) gain(match, voter, SCORE.sharpVote);
    if (g.roles[id] === 'joker') gain(match, id, SCORE.joker);
  }

  const caught = out.find(id => isFaker(g.roles[id]));
  if (caught) {
    g.guesser = caught;
    g.choices = buildChoices(g, rng);
    g.phase = 'lastchance';
    return [...events, { type: 'sfx', name: 'reveal' }, { type: 'flash', text: T(`${nameOf(match, caught)} ভানকারী!`, `${nameOf(match, caught)} was a Faker!`), tone: 'red' }, say(g, 'tell-caught', true)];
  }
  return [...events, ...afterElimination(match, rng)];
}

function afterElimination(match, rng) {
  const g = match.game;
  const fakers = fakersAlive(g).length;
  const others = g.alive.length - fakers;
  if (fakers === 0) return finish(match, 'crew', T('সব ভানকারী ধরা পড়েছে।', 'Every Faker was caught.'), null, rng);
  if (fakers >= others) return finish(match, 'fakers', T('ভানকারীরা এখন বাকিদের সমান।', 'The Fakers now match the rest of the table.'), null, rng);
  g.phase = 'out';
  const innocent = g.lastOut.some(o => !isFaker(o.kind) && o.kind !== 'joker');
  const left = T(`${fakers} জন ভানকারী এখনো আছে।`, `${fakers} ${fakers === 1 ? 'Faker remains' : 'Fakers remain'}.`);
  return [innocent ? say(g, 'kit-sigh') : say(g, 'kit-gasp'), line(left)];
}

function resolveGuess(match, word, rng) {
  const g = match.game;
  const name = nameOf(match, g.guesser);
  const w = g.choices.find(x => x.en === word);
  const checking = { type: 'suspense', text: T('মিলিয়ে দেখা হচ্ছে…', 'Checking…'), ms: 2400 };
  if (word === g.word.en) {
    g.stolen = true;
    g.guessNote = T(`${name} বলল “${w.bn}”। ঠিক!`, `${name} guessed “${w.en}”. Correct!`);
    return [checking, say(g, 'kit-laugh-evil', true), ...finish(match, 'fakers', T(`${name} ধরা পড়েও শব্দটা ঠিক বলে দিল।`, `${name} was caught, but guessed the word.`), g.guesser, rng)];
  }
  g.guessNote = T(`${name} বলল “${w.bn}”। ভুল!`, `${name} guessed “${w.en}”. Wrong!`);
  return [checking, { type: 'flash', text: T('ভুল!', 'Wrong!'), tone: 'green' }, ...afterElimination(match, rng)];
}

function finish(match, winner, reason, stealer, rng) {
  const g = match.game;
  g.phase = 'over';
  for (const p of match.players) {
    const kind = g.roles[p.id];
    if (winner === 'crew' && (kind === 'crew' || kind === 'detective')) gain(match, p.id, SCORE.crewWin + (g.alive.includes(p.id) ? SCORE.survivor : 0));
    if (winner === 'fakers' && isFaker(kind)) gain(match, p.id, SCORE.fakerWin + (p.id === stealer ? SCORE.steal : 0));
  }
  for (const [ghost, target] of Object.entries(g.bets)) if (isFaker(g.roles[target])) gain(match, ghost, SCORE.ghostBet);
  g.result = {
    winner, reason,
    loserDare: match.options.dares ? drawDareBoth(match.carry.usedDares, rng, ['sing', 'voice', 'act', 'move', 'silly']) : null,
    loserTeam: winner === 'crew' ? 'fakers' : 'crew',
  };
  return [
    { type: 'sfx', name: winner === 'crew' ? 'win' : 'lose' },
    winner === 'crew' ? say(g, 'kit-bravo', true) : say(g, 'tell-faker-win', true),
    { type: 'flash', text: winner === 'crew' ? T('দল জিতল!', 'The crew wins!') : T('ভানকারীরা জিতল!', 'The Fakers win!'), tone: winner === 'crew' ? 'gold' : 'red' },
  ];
}

function requestDare(match, pid, now, rng) {
  const g = match.game;
  if (!match.options.dares || g.phase !== 'clues' || g.dare || !g.alive.includes(pid)) return;
  if ((g.daresUsed[pid] ?? 0) >= 2) return;
  g.daresUsed[pid] = (g.daresUsed[pid] ?? 0) + 1;
  g.dare = { pid, at: now, text: drawDareBoth(match.carry.usedDares, rng, ['sing', 'voice', 'act', 'move', 'silly']) };
  return [
    { type: 'sfx', name: 'twist' },
    { type: 'flash', text: T('চ্যালেঞ্জ!', 'DARE!'), tone: 'gold' },
    line(T(`${nameOf(match, pid)}-এর চ্যালেঞ্জ: ${g.dare.text.bn}`, `${nameOf(match, pid)}’s dare. ${g.dare.text.en}`)),
  ];
}

// The clock stops while someone does a dare.
function endDare(match, done, now, rng) {
  const g = match.game;
  if (!g.dare) return;
  const { pid, at } = g.dare;
  g.dare = null;
  g.clueEndsAt += Math.max(0, now - at);
  if (!done) return [{ type: 'sfx', name: 'lose' }, { type: 'flash', text: T('ভয় পেয়ে পালাল!', 'Chickened out!') }];
  const label = T('চ্যালেঞ্জের পুরস্কার', 'Dare reward');
  if (isFaker(g.roles[pid])) {
    message(g, pid, fakerHint(g, pid, rng), label, true);
  } else {
    const same = g.alive.filter(o => o !== pid && sameWord(g, o, pid));
    const who = same.length ? nameOf(match, pick(same, rng)) : null;
    message(g, pid, who
      ? T(`পরিষ্কার খবর: ${who}-এর শব্দ তোমার সাথে মেলে।`, `Clean read: ${who} has the same word as you.`)
      : T('আর কোনো পরিষ্কার খবর নেই। মন যা বলে, তাই করো।', 'No clean reads left. Trust your gut.'), label, true);
  }
  return [{ type: 'sfx', name: 'win' }, { type: 'flash', text: T('চ্যালেঞ্জ পূরণ!', 'Dare complete!'), tone: 'gold' }];
}

export function act(match, pid, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a || !(pid in g.roles)) return;
  const alive = g.alive.includes(pid);
  switch (a.type) {
    case 'seen':
      if (g.phase !== 'reveal' || g.seen.includes(pid)) return;
      g.seen.push(pid);
      return g.alive.every(id => g.seen.includes(id)) ? beginRound(match, { now, rng }) : [];
    case 'ack':
      g.inbox[pid] = g.inbox[pid].filter(m => m.id !== a.id);
      return [];
    case 'call':
      return alive ? callVote(match, nameOf(match, pid), now) : undefined;
    case 'vote': {
      const ok = a.target === 'skip' || (g.alive.includes(a.target) && a.target !== pid);
      if (g.phase !== 'vote' || !alive || !ok || pid in g.votes) return;
      g.votes[pid] = a.target;
      return g.alive.every(id => id in g.votes) ? tally(match, { now, rng }) : [];
    }
    case 'bet':
      if (alive || pid in g.bets || !g.alive.includes(a.target) || !['clues', 'vote'].includes(g.phase)) return;
      g.bets[pid] = a.target;
      return [];
    case 'guess':
      if (g.phase !== 'lastchance' || pid !== g.guesser || !g.choices.some(w => w.en === a.word)) return;
      return resolveGuess(match, a.word, rng);
    case 'dare':
      return requestDare(match, pid, now, rng);
    case 'scan': {
      const ok = g.roles[pid] === 'detective' && alive && !g.scanned && ['clues', 'vote'].includes(g.phase)
        && g.alive.includes(a.target) && a.target !== pid;
      if (!ok) return;
      g.scanned = a.target;
      const nt = nameOf(match, a.target);
      message(g, pid, sameWord(g, a.target, pid)
        ? T(`${nt}-এর শব্দ তোমার শব্দের সাথে মেলে।`, `${nt} has the SAME word as you.`)
        : T(`${nt}-এর শব্দ তোমার থেকে আলাদা।`, `${nt} has a DIFFERENT word from you.`), T('গোয়েন্দার তল্লাশি', 'Detective scan'), true);
      return [];
    }
  }
}

export function hostAct(match, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a) return;
  switch (a.type) {
    case 'call': return callVote(match, 'HOST', now);
    case 'buzzer': return callVote(match, 'BUZZER', now);
    case 'skipReveal': return g.phase === 'reveal' ? beginRound(match, { now, rng }) : undefined;
    case 'count': return g.phase === 'vote' ? tally(match, { now, rng }) : undefined;
    case 'continue': return g.phase === 'out' ? beginRound(match, { now, rng }) : undefined;
    case 'dareDone': return endDare(match, true, now, rng);
    case 'dareSkip': return endDare(match, false, now, rng);
  }
}

export function tick(match, { now = Date.now() } = {}) {
  const g = match.game;
  if (g?.phase === 'clues' && !g.dare && now >= g.clueEndsAt) return callVote(match, 'TIME', now);
  return null;
}

// Secret chats in party mode: Blind Fakers who know each other plot together,
// and players who are out talk among the ghosts (they mustn't talk out loud).
export function chatChannels(match, pid) {
  const g = match.game;
  if (!g || g.phase === 'over' || !(pid in g.roles)) return [];
  const channels = [];
  const blindAlive = g.alive.filter(id => g.roles[id] === 'blind');
  if (g.roles[pid] === 'blind' && g.alive.includes(pid) && blindAlive.length >= 2) {
    channels.push({
      id: 'fakers', label: T('ভানকারীরা', 'Fakers'), tone: 'bad',
      quick: [T('শব্দটা কী হতে পারে?', 'Any idea what the word is?'), T('আমার সূত্র নকল করো', 'Copy my clues'), T('আমার সাথে ভোট দাও', 'Vote with me'), T('কাউকে দোষ দাও', 'Blame someone'), T('মাথা ঠান্ডা রাখো', 'Stay calm')],
    });
  }
  if (!g.alive.includes(pid)) {
    channels.push({ id: 'ghosts', label: T('ভূতেরা', 'Ghosts'), tone: 'ghost', quick: [T('আমি জানতাম!', 'I knew it!'), T('মিথ্যে বলছে 👀', 'They’re lying 👀'), T('একটুর জন্য…', 'So close…'), T('ভাউ 👻', 'Boo 👻')] });
  }
  return channels;
}

// Who must take the device next in one-device mode.
export function pending(match) {
  const g = match.game;
  if (!g) return [];
  const withMail = (urgentOnly = false) => match.players.map(p => p.id).filter(id => g.inbox[id].some(m => !urgentOnly || m.urgent));
  if (g.phase === 'reveal') return g.alive.filter(id => !g.seen.includes(id));
  if (g.phase === 'vote') return [...new Set([...withMail(), ...g.alive.filter(id => !(id in g.votes))])];
  if (g.phase === 'lastchance') return [g.guesser];
  return withMail(true);
}

function cardFor(match, pid) {
  const g = match.game;
  const kind = g.roles[pid];
  const mirageInPlay = Object.values(g.roles).includes('mirage');
  const doubt = T('কারও শব্দ একটু আলাদা। সেটা তুমিও হতে পারো।', 'Someone has a slightly different word. It might be you.');
  const plainNote = mirageInPlay ? doubt : T('প্রমাণ করো যে তুমি শব্দটা জানো, কিন্তু ফাঁস করো না।', 'Prove you know it without giving it away.');
  switch (kind) {
    case 'blind': {
      const mates = Object.keys(g.roles).filter(id => id !== pid && g.roles[id] === 'blind').map(id => nameOf(match, id)).join(', ');
      return {
        role: 'faker', word: null, category: g.category,
        note: mates ? T(`তোমার সঙ্গী ভানকারী: ${mates}। মিশে যাও, শব্দটা বের করো।`, `Your fellow Faker: ${mates}. Blend in and work out the word.`)
          : T('তুমি শব্দটা জানো না। মিশে যাও, শোনো, আর বের করো।', 'You don’t have the word. Blend in, listen, and work it out.'),
      };
    }
    case 'mirage': return { role: null, word: g.decoy, category: g.category, note: doubt };
    case 'detective': return { role: 'detective', word: g.word, category: g.category, note: T('খেলায় একবার, গোপনে একজনকে তল্লাশি করো: তার শব্দ তোমার সাথে মেলে কি না।', 'Once per game, secretly scan a player to learn if their word matches yours.') };
    case 'joker': return { role: 'joker', word: g.word, category: g.category, note: T(`সন্দেহজনক আচরণ করো! টেবিল তোমাকে বাদ দিলে তুমি পাবে +${SCORE.joker}।`, `Act suspicious! If the table votes you out, you score +${SCORE.joker}.`) };
    default: return { role: null, word: g.word, category: g.category, note: plainNote };
  }
}

function common(match) {
  const g = match.game;
  return {
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    phase: g.phase, gameNo: g.no, round: g.round, category: g.category,
    alive: g.alive, out: g.out.map(o => ({ id: o.id, kind: o.kind })), fakersLeft: fakersAlive(g).length,
    style: g.style, event: g.event, order: g.order.filter(id => g.alive.includes(id)),
    clueEndsAt: g.clueEndsAt, roundSeconds: g.roundSeconds,
    dare: g.dare && { pid: g.dare.pid, text: g.dare.text },
  };
}

function afterVote(match, v) {
  const g = match.game;
  if (['out', 'lastchance', 'over'].includes(g.phase)) {
    Object.assign(v, { lastOut: g.lastOut, tally: g.tally, outNote: g.outNote, guesser: g.guesser, guessNote: g.guessNote });
  }
  if (g.phase === 'lastchance') v.choices = g.choices;
  if (g.phase === 'over') {
    Object.assign(v, { result: g.result, roles: g.roles, word: g.word, decoy: Object.values(g.roles).includes('mirage') ? g.decoy : null, gains: g.gains, bets: g.bets });
  }
  return v;
}

// Safe for the shared screen: no secrets until they're revealed.
export function publicView(match) {
  const g = match.game;
  const v = common(match);
  v.seen = g.seen.length;
  v.voted = g.phase === 'vote' ? Object.keys(g.votes) : [];
  v.calledBy = g.calledBy;
  v.daresOn = match.options.dares;
  v.handoffLabel = { reveal: T('তোমার গোপন কার্ড', 'Your secret card'), vote: T('গোপন ভোট', 'Secret vote'), lastchance: T('শেষ সুযোগ', 'Last chance') }[g.phase] ?? T('গোপন বার্তা', 'Secret message');
  return afterVote(match, v);
}

// One player's screen. Only what that screen shows, so other people's taps
// don't redraw it.
export function playerView(match, pid) {
  const g = match.game;
  const alive = g.alive.includes(pid);
  const v = common(match);
  Object.assign(v, { isAlive: alive, card: cardFor(match, pid), inbox: g.inbox[pid] });
  if (g.phase === 'reveal') {
    v.seen = g.seen.includes(pid);
    if (v.seen) Object.assign(v, { seenCount: g.seen.length, total: g.alive.length });
  }
  if (g.phase === 'clues' || g.phase === 'vote') {
    v.canDare = g.phase === 'clues' && match.options.dares && alive && !g.dare && (g.daresUsed[pid] ?? 0) < 2;
    v.daresLeft = 2 - (g.daresUsed[pid] ?? 0);
    v.canScan = g.roles[pid] === 'detective' && alive && !g.scanned;
    v.canBet = !alive && !(pid in g.bets);
    v.bet = g.bets[pid] ?? null;
  }
  if (g.phase === 'vote') {
    v.myVote = g.votes[pid] ?? null;
    if (v.myVote) Object.assign(v, { votedCount: Object.keys(g.votes).length, voters: g.alive.length });
  }
  if (g.phase === 'over') v.myKind = g.roles[pid];
  return afterVote(match, v);
}

// "Need help?": what this player can do right now (kit.withHelp shows these above the tips).
export function help(v) {
  const now = [];
  if (!v?.card) return now;
  const faker = v.card.role === 'faker';
  if (v.phase === 'reveal') now.push(T('কার্ডটা চেপে ধরে দেখো, তারপর “তৈরি” চাপো।', 'Press and hold your card to see it, then tap Ready.'));
  if (v.phase === 'clues' && v.isAlive) {
    now.push(faker ? T('আগে অন্যদের সূত্র শোনো। বিষয়ের সাথে মেলে এমন সাধারণ সূত্র দাও।', 'Listen to the first clues. Give a safe clue that fits the category.')
      : T('এমন সূত্র দাও যাতে দল বোঝে তুমি জানো, কিন্তু ভানকারী শব্দটা ধরতে না পারে।', 'Give a clue that proves you know, but doesn’t hand the word to a Faker.'));
    if (v.canDare) now.push(T('আটকে গেছ? চ্যালেঞ্জ নাও: পূরণ করলে গোপন সূত্র পাবে।', 'Stuck? Take a dare: finish it and you get a secret hint.'));
    if (v.canScan) now.push(T('তুমি গোয়েন্দা: একজনকে তল্লাশি করে দেখো তার শব্দ মেলে কি না।', 'You’re the Detective: scan someone to see if their word matches.'));
  }
  if (v.phase === 'vote' && v.isAlive) now.push(T('নিশ্চিত না হলে “বাদ দাও” ভোট দাও। দলের কাউকে বাদ দিলে ভানকারীর লাভ।', 'Not sure? Vote Skip. Throwing out the crew helps the Fakers.'));
  if (!v.isAlive && v.phase !== 'over') now.push(T('তুমি এখন ভূত: শব্দ নিয়ে কথা নয়। কে ভানকারী, তার ওপর বাজি ধরো।', 'You’re a ghost: no talking about the word. Bet on who the Faker is.'));
  return now;
}

// Tips for the waiting screens and the "Need help?" panel.
export const tips = [
  T('এমন সূত্র দাও যা প্রমাণ করে তুমি শব্দটা জানো, কিন্তু এত স্পষ্ট নয় যে ভানকারী শিখে ফেলে।', 'Give a clue that proves you know the word, but not so exact that a Faker learns it.'),
  T('ভানকারী: নিজের সূত্র দেওয়ার আগে প্রথম কয়েকটা সূত্র মন দিয়ে শোনো।', 'Fakers: listen to the first few clues before you give yours.'),
  T('যে ভানকারী জানে না, সে নিজেকে দলের লোক ভাবে। প্রায় ঠিক কিন্তু একটু বেঁকা সূত্রে চোখ রাখো।', 'A Faker who doesn’t know thinks they’re crew. Watch for the clue that’s almost right.'),
  T('সন্দেহ থাকলে “বাদ দাও” ভোট দাও। দলের কাউকে বাদ দিলে ভানকারীর লাভ।', 'When in doubt, vote Skip. Throwing out the crew helps the Fakers.'),
  T('ধরা পড়া ভানকারীও শব্দটা ঠিক বলে জিততে পারে। শব্দটা জোরে বলে ফেলো না!', 'A caught Faker can still win by guessing the word. Don’t say it out loud!'),
];
