// SHONAKTO (শনাক্ত) rules. An Old Dhaka wedding, 24 guests on the wall, and
// one of them has killed someone tonight. Two sides are each secretly given a
// guest. Take turns asking yes-or-no questions about what you can see; the
// app answers truthfully about the other side's guest, and the guests who
// don't fit flip down. Or name a guest instead of asking: right and you win,
// wrong and you lose. The losing side's guest turns out to be the killer.
//
//   ask / guess -> ask / guess -> ... -> over (the reveal)
// Pure state changes, no DOM, no network. Created by S.A.D.A.T.
import { random, shuffle, pick } from '../../platform/web/fair.js';
import { cast } from '../../platform/web/art/portrait.js';

export const meta = {
  id: 'shonakto',
  title: 'SHONAKTO',
  titleBn: 'শনাক্ত',
  tagline: 'An Old Dhaka wedding. One guest is a killer. Ask, flip, and name them first.',
  taglineBn: 'পুরান ঢাকার বিয়েবাড়ি। এক অতিথি খুনি। প্রশ্ন করো, বাদ দাও, আগে চিনে ফেলো।',
  minPlayers: 2,
  maxPlayers: 12,
  theme: 'shonakto',
  bangla: true,
};

export const GUESTS = 24;
export const ALIBIS = 6; // guests the second side starts with cleared (tuned: going first wins about 48%)
export const TEAMS = [{ bn: 'কনেপক্ষ', en: 'The bride’s side' }, { bn: 'বরপক্ষ', en: 'The groom’s side' }];

// Every question is about something drawn on the portrait, so the answer always matches.
export const QUESTIONS = [
  { id: 'woman', bn: 'অতিথি কি নারী?', en: 'Is it a woman?', test: t => t.sex === 'f' },
  { id: 'old', bn: 'বয়স্ক কেউ?', en: 'Are they old?', test: t => t.age === 'old' },
  { id: 'glasses', bn: 'চশমা পরা?', en: 'Do they wear glasses?', test: t => Boolean(t.glasses) },
  { id: 'hat', bn: 'মাথায় টুপি, পাগড়ি বা ঘোমটা?', en: 'A hat, wrap or hood on their head?', test: t => Boolean(t.hat) },
  { id: 'facial', bn: 'দাড়ি-গোঁফ আছে?', en: 'Do they have a beard or moustache?', test: t => Boolean(t.facial) },
  { id: 'scar', bn: 'মুখে কাটা দাগ?', en: 'A scar on their face?', test: t => Boolean(t.scar) },
  { id: 'earring', bn: 'কানে দুল?', en: 'Wearing an earring?', test: t => Boolean(t.earring) },
  { id: 'smile', bn: 'হাসছে?', en: 'Are they smiling?', test: t => t.mouth === 'smile' },
  { id: 'bald', bn: 'মাথায় টাক?', en: 'Are they bald?', test: t => t.hair === 'bald' && !t.hat },
  { id: 'longhair', bn: 'লম্বা চুল?', en: 'Do they have long hair?', test: t => ['long', 'ponytail'].includes(t.hair) && t.hat !== 'hood' },
  { id: 'saree', bn: 'শাড়ি পরা?', en: 'Wearing a saree?', test: t => t.outfit === 'saree' },
  { id: 'panjabi', bn: 'পাঞ্জাবি পরা?', en: 'Wearing a panjabi?', test: t => t.outfit === 'panjabi' },
  { id: 'hair-black', bn: 'চুল কালো?', en: 'Is their hair black?', test: t => t.hairColor === 'black' && t.hair !== 'bald' && t.hat !== 'hood' },
  { id: 'hair-grey', bn: 'চুল পাকা?', en: 'Is their hair grey?', test: t => t.hairColor === 'grey' && t.hair !== 'bald' && t.hat !== 'hood' },
  { id: 'hair-brown', bn: 'চুল বাদামি?', en: 'Is their hair brown?', test: t => t.hairColor === 'brown' && t.hair !== 'bald' && t.hat !== 'hood' },
  { id: 'hair-dyed', bn: 'চুলে রং করা (সোনালি বা লাল)?', en: 'Dyed hair (golden or red)?', test: t => ['blonde', 'red'].includes(t.hairColor) && t.hair !== 'bald' && t.hat !== 'hood' },
  { id: 'eyes-light', bn: 'চোখ নীল বা সবুজ?', en: 'Blue or green eyes?', test: t => t.eyes !== 'brown' },
];

// Bangla names for the guests (portrait.js names them in English letters).
export const BN_NAMES = {
  Rafiq: 'রফিক', Tanvir: 'তানভীর', Babul: 'বাবুল', Habib: 'হাবিব', Kamal: 'কামাল', Sumon: 'সুমন', Jamal: 'জামাল', Arif: 'আরিফ', Masud: 'মাসুদ', Rony: 'রনি',
  Selim: 'সেলিম', Polash: 'পলাশ', Shakil: 'শাকিল', Imran: 'ইমরান', Farhan: 'ফারহান', Nayeem: 'নাঈম', Rakib: 'রাকিব', Shuvo: 'শুভ', Mizan: 'মিজান', Tarek: 'তারেক',
  Shirin: 'শিরিন', Nusrat: 'নুসরাত', Moyna: 'ময়না', Rumana: 'রুমানা', Joya: 'জয়া', Laila: 'লাইলা', Tithi: 'তিথি', Popy: 'পপি', Shathi: 'সাথী', Mitu: 'মিতু',
  Bina: 'বীণা', Keya: 'কেয়া', Farzana: 'ফারজানা', Sadia: 'সাদিয়া', Rima: 'রিমা', Tania: 'তানিয়া', Lipi: 'লিপি', Ruma: 'রুমা', Nadia: 'নাদিয়া', Shila: 'শিলা',
  Babu: 'বাবু', Moni: 'মনি',
};

// Why they did it. Shown at the reveal; the roof and the knife are always the same.
export const MOTIVES = [
  { bn: 'যৌতুকের টাকা নিয়ে পুরোনো রাগ।', en: 'An old grudge over the dowry money.' },
  { bn: 'বিশ বছর আগে বাগদান ভেঙে দেওয়া হয়েছিল।', en: 'An engagement broken off twenty years ago.' },
  { bn: 'জমির দলিল, যা নিহত লোকটা লুকিয়ে রেখেছিল।', en: 'A land deed the victim had hidden away.' },
  { bn: 'বিয়ের গয়না আসল ছিল না, আর সে জানত কে বদলেছে।', en: 'The wedding gold was fake, and the victim knew who swapped it.' },
  { bn: 'একটা চিঠি, যা কোনোদিন পড়ার কথা ছিল না।', en: 'A letter that was never meant to be read.' },
  { bn: 'পারিবারিক ব্যবসার উত্তরাধিকার।', en: 'Who would inherit the family business.' },
  { bn: 'ছাদে সে দেখে ফেলেছিল যা দেখার কথা নয়।', en: 'On the roof, the victim saw something they shouldn’t have.' },
  { bn: 'এক পুরোনো জুয়ার দেনা।', en: 'An old gambling debt.' },
];

export const options = [
  { key: 'questions', label: { bn: 'প্রশ্ন', en: 'Questions' }, type: 'seg', choices: [['spoken', { bn: 'মুখে মুখে', en: 'Out loud' }], ['list', { bn: 'তালিকা থেকে', en: 'From the list' }]], hint: { bn: 'মুখে মুখে: যেকোনো হ্যাঁ-না প্রশ্ন জোরে করো, অন্য পক্ষ মুখে উত্তর দেয়, তোমরা নিজেরা অতিথি কেটে দাও। তালিকা থেকে: অ্যাপ উত্তর দেয় আর নিজেই নামিয়ে দেয়। বটের সাথে সবসময় তালিকা।', en: 'Out loud: ask any yes-or-no question aloud, the other side answers aloud, and you cross guests out yourselves. From the list: the app answers and flips them for you. Always the list against a bot.' } },
  { key: 'wrong', label: { bn: 'ভুল নাম বললে', en: 'A wrong guess' }, type: 'seg', choices: [['lose', { bn: 'হেরে যাবে', en: 'Loses the game' }], ['skip', { bn: 'পালা হারাবে', en: 'Loses a turn' }]], hint: { bn: 'আসল খেলায় ভুল নাম মানেই হার। নতুনদের জন্য শুধু পালা হারানো সহজ।', en: 'Classic: a wrong guess loses. Easier for newcomers: it only costs your turn.' } },
];
export const defaultOptions = () => ({ wrong: 'lose', questions: 'spoken' });
export const SCORE = { win: 1 };

const T = (bn, en) => ({ bn, en });
const nm = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const say = (g, clip, core = false) => { const first = core && !g.said[clip]; if (core) g.said[clip] = true; return { type: 'say', clip, core: first }; };
const sfx = name => ({ type: 'sfx', name });
export const guestName = t => T(BN_NAMES[t.name] ?? t.name, t.name);

// The same seed always deals the same wall, so screens rebuild it from a number.
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const walls = new Map();
export function wallFor(seed) {
  if (!walls.has(seed)) { if (walls.size > 8) walls.clear(); walls.set(seed, wall(seeded(seed))); }
  return walls.get(seed);
}

// The wall: 24 guests, no two alike under these questions, half men and half women.
export function wall(rng = random) {
  for (;;) {
    const seen = new Set();
    const out = [];
    for (const t of cast(90, 1 + Math.floor(rng() * 1e6))) {
      const key = QUESTIONS.map(q => (q.test(t) ? 1 : 0)).join('');
      if (seen.has(key) || out.some(x => x.name === t.name) || out.filter(x => x.sex === t.sex).length >= GUESTS / 2) continue;
      seen.add(key);
      out.push(t);
      if (out.length === GUESTS) return shuffle(out, rng);
    }
  }
}

// ---------------------------------------------------------------------------
// Match and game
// ---------------------------------------------------------------------------
export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...defaultOptions(), ...options },
    carry: { usedMotives: [], ...(carry ?? {}) },
    game: null,
    gameNo: 0,
  };
}

export function startGame(match, { rng = random } = {}) {
  match.gameNo += 1;
  const ids = shuffle(match.players.map(p => p.id), rng);
  const wallSeed = 1 + Math.floor(rng() * 1e9);
  const guests = wallFor(wallSeed);
  const [a, b] = shuffle([...guests.keys()], rng);
  const first = Math.floor(rng() * 2);
  const g = {
    phase: 'ask', guests, wallSeed,
    teams: [0, 1].map(t => ({ members: ids.filter((_, i) => i % 2 === t), asker: 0, secret: t === 0 ? a : b, down: [], asked: [] })),
    turn: first, first, winner: null, reason: null, last: null, motive: null, log: [], seq: 0, said: {},
  };
  // The side that goes second starts with a few guests cleared: they have alibis
  // (they were up on the dance stage when it happened). It evens out going first.
  const second = g.teams[1 - first];
  second.down = shuffle([...guests.keys()].filter(i => i !== g.teams[first].secret), rng).slice(0, ALIBIS);
  g.alibis = [...second.down];
  match.game = g;
  log(g, T('পুরান ঢাকার বিয়েবাড়িতে খুন! দুই পক্ষ, চব্বিশজন অতিথি।', 'Murder at an Old Dhaka wedding! Two sides, twenty-four guests.'));
  return [say(g, 'lineup', true), sfx('reveal')];
}

function log(g, t, extra = {}) {
  g.log.push({ seq: ++g.seq, ...t, ...extra });
  if (g.log.length > 40) g.log.splice(0, g.log.length - 40);
}

export const teamOf = (g, pid) => g.teams.findIndex(t => t.members.includes(pid));
const isBot = id => String(id).startsWith('bot:');
// Questions go out loud unless the table chose the list, or the other side is all bots.
export const spoken = (match, t) => match.options.questions !== 'list' && !match.game.teams[1 - t].members.every(isBot) && !match.game.teams[t].members.every(isBot);
const askerOf = (g, t) => g.teams[t].members[g.teams[t].asker % g.teams[t].members.length];

export function pending(match) {
  const g = match.game;
  if (!g || g.phase === 'over') return [];
  return [askerOf(g, g.turn)];
}

function nextTurn(g) {
  g.teams[g.turn].asker += 1;
  g.turn = 1 - g.turn;
}

function finish(match, winner, reason, events, rng) {
  const g = match.game;
  g.phase = 'over';
  g.winner = winner;
  g.reason = reason;
  g.motive = Number(pick([...MOTIVES.keys()].filter(i => !match.carry.usedMotives.includes(i)), rng) ?? 0);
  match.carry.usedMotives.push(g.motive);
  if (match.carry.usedMotives.length >= MOTIVES.length) match.carry.usedMotives.length = 0;
  for (const id of g.teams[winner].members) match.players.find(p => p.id === id).score += SCORE.win;
  const killer = g.guests[g.teams[1 - winner].secret];
  log(g, T(`${TEAMS[winner].bn} জিতল! খুনি ${guestName(killer).bn}।`, `${TEAMS[winner].en} wins! The killer was ${guestName(killer).en}.`), { kind: 'win' });
  events.push(say(g, 'lineup-reveal', true), sfx('reveal'), { type: 'suspense', text: T('খুনি কে…?', 'The killer is…'), ms: 1800 }, { type: 'flash', text: T(`খুনি ${guestName(killer).bn}!`, `The killer: ${guestName(killer).en}!`), tone: 'red' });
}

export function act(match, pid, a, { rng = random } = {}) {
  const g = match.game;
  if (!g || g.phase === 'over' || !a || typeof a !== 'object') return null;
  const t = teamOf(g, pid);
  if (t < 0) return null;
  if (a.type === 'cross') {
    const i = Number(a.guest);
    const side = g.teams[t];
    if (!(i >= 0 && i < g.guests.length) || (g.alibis ?? []).includes(i) && t !== g.first) return null;
    side.down = side.down.includes(i) ? side.down.filter(x => x !== i) : [...side.down, i];
    return [{ type: 'sfx', name: 'tap' }];
  }
  if (t !== g.turn || askerOf(g, t) !== pid) return null;
  const me = g.teams[t];
  const theirs = g.guests[g.teams[1 - t].secret];
  const events = [];

  // Out loud: the question and answer were spoken; the side ends its turn here.
  if (a.type === 'endturn') {
    if (!spoken(match, t)) return null;
    me.spokenAsked = (me.spokenAsked ?? 0) + 1;
    g.last = { team: t, by: pid, spoken: true };
    log(g, T(`${nm(match, pid)} মুখে একটা প্রশ্ন করল।`, `${nm(match, pid)} asked a question out loud.`), { kind: 'ask' });
    nextTurn(g);
    return [sfx('select')];
  }

  if (a.type === 'ask') {
    if (spoken(match, t)) return null;
    const q = QUESTIONS.find(x => x.id === a.q);
    if (!q || me.asked.includes(q.id)) return null;
    const yes = q.test(theirs);
    me.asked.push(q.id);
    // Everyone who doesn't fit the answer flips down on this side's wall.
    const before = me.down.length;
    g.guests.forEach((guest, i) => { if (q.test(guest) !== yes && !me.down.includes(i)) me.down.push(i); });
    g.last = { team: t, by: pid, q: q.id, yes, flipped: me.down.length - before };
    log(g, T(`${nm(match, pid)}: “${q.bn}” — ${yes ? 'হ্যাঁ' : 'না'}। ${me.down.length - before}জন বাদ।`, `${nm(match, pid)}: “${q.en}” ${yes ? 'Yes' : 'No'}. ${me.down.length - before} flipped down.`), { kind: 'ask' });
    events.push(sfx(yes ? 'chime' : 'buzz'), { type: 'flash', text: yes ? T('হ্যাঁ', 'YES') : T('না', 'NO'), tone: yes ? 'green' : 'violet' });
    nextTurn(g);
    return events;
  }

  if (a.type === 'guess') {
    const i = Number(a.guest);
    if (!(i >= 0 && i < g.guests.length) || me.down.includes(i)) return null;
    const right = i === g.teams[1 - t].secret;
    g.last = { team: t, by: pid, guess: i, right };
    log(g, right
      ? T(`${nm(match, pid)} নাম বলল ${guestName(g.guests[i]).bn}: ঠিক!`, `${nm(match, pid)} names ${guestName(g.guests[i]).en}: right!`)
      : T(`${nm(match, pid)} নাম বলল ${guestName(g.guests[i]).bn}: ভুল!`, `${nm(match, pid)} names ${guestName(g.guests[i]).en}: wrong!`), { kind: right ? 'right' : 'wrong' });
    if (right) { finish(match, t, 'named', events, rng); return events; }
    if (match.options.wrong === 'lose') { finish(match, 1 - t, 'wrong', events, rng); return events; }
    me.down.push(i);
    events.push(sfx('buzz'), { type: 'flash', text: T('ভুল!', 'WRONG!'), tone: 'red' });
    nextTurn(g);
    return events;
  }
  return null;
}

export const hostAct = () => null;
export const tick = () => null;

// ---------------------------------------------------------------------------
// Views. Questions and answers are public (the whole room hears them); only
// each side's own guest is secret.
// ---------------------------------------------------------------------------
export function publicView(match) {
  const g = match.game;
  return {
    phase: g.phase, turn: g.turn, first: g.first, alibis: g.alibis, gameNo: match.gameNo, wallSeed: g.wallSeed, spoken: g.phase === 'over' ? false : spoken(match, g.turn),
    teams: g.teams.map((team, t) => ({ members: team.members, asker: askerOf(g, t), down: [...team.down], asked: [...team.asked] })),
    last: g.last, log: g.log.slice(-8),
    over: g.phase === 'over' ? { winner: g.winner, reason: g.reason, secrets: g.teams.map(x => x.secret), motive: g.motive } : null,
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    handoffLabel: T('প্রশ্ন করার পালা', 'Your question'),
  };
}

export function playerView(match, pid) {
  const g = match.game;
  const view = publicView(match);
  const t = teamOf(g, pid);
  if (t < 0) return view;
  return { ...view, me: { id: pid, team: t, secret: g.teams[t].secret, asker: g.phase !== 'over' && g.turn === t && askerOf(g, t) === pid } };
}

export function recap(match) {
  const g = match.game;
  if (!g || g.phase !== 'over') return [];
  const best = g.teams.map((team, t) => ({ t, left: GUESTS - team.down.length, asked: team.asked.length }));
  const sharp = [...best].sort((a, b) => a.asked - b.asked)[0];
  return [{ title: 'সবচেয়ে কম প্রশ্নে · FEWEST QUESTIONS', name: `${TEAMS[sharp.t].bn} · ${TEAMS[sharp.t].en}`, line: `${sharp.asked} questions` }];
}

export const _internal = { askerOf };

// Tips for the waiting screens.
export const tips = [
  { bn: 'সেরা প্রশ্ন দেয়ালকে অর্ধেক করে: “অতিথি কি নারী?” বারোজনকে নামায়।', en: 'The best question splits the wall in half: “Is it a woman?” flips twelve.' },
  { bn: 'ভুল নাম মানেই হার। নিশ্চিত না হলে আরেকটা প্রশ্ন করো।', en: 'A wrong name loses. Not sure? Ask one more question.' },
  { bn: 'অন্য পক্ষের প্রশ্নোত্তর শোনো: তোমার অতিথি সম্পর্কে তারা কী জানল, বুঝে নাও।', en: 'Listen to the other side’s answers: that’s what they now know about your guest.' },
  { bn: 'মুখ সামলাও! প্রশ্ন শুনে হাসলে অন্য পক্ষ বুঝে যাবে।', en: 'Keep a straight face! A smile at the wrong question gives your guest away.' },
];

// A practice bot asker: asks the question that splits the guests still standing
// most evenly, and names the guest when only one is left.
export function bot(match, pid) {
  const g = match.game;
  if (!g || g.phase === 'over') return null;
  const t = teamOf(g, pid);
  if (t !== g.turn || askerOf(g, t) !== pid) return null;
  const me = g.teams[t];
  const up = g.guests.map((x, i) => i).filter(i => !me.down.includes(i));
  if (up.length === 1) return { type: 'guess', guest: up[0] };
  const open = QUESTIONS.filter(q => !me.asked.includes(q.id));
  if (!open.length) return { type: 'guess', guest: up[0] };
  const split = q => { const yes = up.filter(i => q.test(g.guests[i])).length; return Math.min(yes, up.length - yes); };
  return { type: 'ask', q: [...open].sort((a, b) => split(b) - split(a))[0].id };
}
