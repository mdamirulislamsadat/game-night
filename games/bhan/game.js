// BHAN rules. Pure state changes with no DOM and no network: the runtime runs
// them on the host screen, or on the one device being passed around.
//
// A game is several rounds on one secret word:
//   reveal -> clues -> vote -> out -> clues -> vote -> ... -> over
// (lastchance slots in whenever a Faker is voted out). The crew wins when
// every Faker is out; the Fakers win when they equal the rest, or when a
// caught Faker guesses the word.
import { PACKS } from './words.js';
import { random, pick, shuffle, fairPick, bagPick } from '../../platform/web/fair.js';
import { drawDare } from '../../platform/web/dares.js';

export const meta = {
  id: 'bhan',
  title: 'BHAN',
  titleBn: 'ভান',
  tagline: 'Everyone gets the secret word. Except the Fakers.',
  minPlayers: 3,
  maxPlayers: 12,
};

export const options = [
  {
    key: 'mode', label: 'Do Fakers know?', type: 'seg',
    choices: [['blind', 'They know'], ['mirage', 'They don’t know'], ['mixed', 'Mixed']],
    hint: 'They know: Fakers see FAKER and only the category. They don’t know: Fakers get a similar word and think they’re crew. Mixed: some of each.',
  },
  {
    key: 'fakers', label: 'Fakers', type: 'seg',
    choices: [['auto', 'Auto'], [1, '1'], [2, '2'], [3, '3']],
    hint: 'Auto: 1 for 3–5 players, 2 for 6–8, 3 for 9 or more.',
  },
  {
    key: 'roles', label: 'Special roles', type: 'seg', choices: [[true, 'On'], [false, 'Off']],
    hint: 'A Detective (5+ players) and a Joker (7+ players).',
  },
  { key: 'clueSeconds', label: 'Clue time each round', type: 'seg', choices: [[60, '1 min'], [90, '1:30'], [150, '2:30']] },
  {
    key: 'dares', label: 'Dares', type: 'seg', choices: [[true, 'On'], [false, 'Off']],
    hint: 'Stuck? Do a dare to earn a secret hint. The losing side gets a dare too.',
  },
  { key: 'packs', label: 'Word packs', type: 'multi', choices: PACKS.map(p => [p.id, p.name]) },
];

export const defaultOptions = () => ({
  mode: 'blind', fakers: 'auto', roles: true, clueSeconds: 90, dares: true, packs: PACKS.map(p => p.id),
});

export const SCORE = { crewWin: 2, survivor: 1, sharpVote: 1, fakerWin: 3, steal: 2, joker: 4, ghostBet: 1 };

// How each round's clues must be given.
export const STYLES = [
  { id: 'plain', name: 'Straight Up', rule: 'One word each. No explaining.' },
  { id: 'whisper', name: 'Whisper Round', rule: 'Whisper your clue.' },
  { id: 'sound', name: 'Sound Effects Only', rule: 'No words. Make a sound instead.' },
  { id: 'point', name: 'Point at It', rule: 'Point at something in the room. No talking.' },
  { id: 'letter', name: 'Letter Lock', rule: 'Your clue must start with the letter {L}.' },
  { id: 'mime', name: 'Silent Movie', rule: 'Act it out for three seconds. No sound.' },
  { id: 'two', name: 'Two Words', rule: 'Exactly two words each.' },
  { id: 'face', name: 'Face Only', rule: 'Make a face. That is your whole clue.' },
  { id: 'mic', name: 'Pass the Mic', rule: 'After your clue, point at who goes next. Nobody goes twice.' },
  { id: 'hot', name: 'Hot Potato', rule: 'Five seconds each. Hesitate and you look guilty.' },
  { id: 'ghost', name: 'Ghost Voice', rule: 'Say your clue in your spookiest ghost voice.' },
  { id: 'robot', name: 'Robot Mode', rule: 'Say your clue like a robot.' },
  { id: 'sing', name: 'Sing It', rule: 'Sing your clue. Any tune you like.' },
  { id: 'opposite', name: 'Opposite Day', rule: 'Say the opposite of a good clue. Let them work backwards.' },
  { id: 'news', name: 'Breaking News', rule: 'Announce your clue like a TV news anchor.' },
  { id: 'syllable', name: 'One Syllable', rule: 'Your clue must be a single syllable.' },
  { id: 'question', name: 'Questions Only', rule: 'Give your clue as a question.' },
];

// Surprise events that shake up a round. `when` decides if one can happen now.
export const EVENTS = [
  { id: 'hint', name: 'Hint Drop', rule: 'Every Faker just got a secret hint. Watch closely.', when: g => fakersAlive(g).length > 0 },
  { id: 'double', name: 'Double Trouble', rule: 'This vote can throw out two players.', when: g => g.alive.length >= 6 },
  { id: 'spotlight', name: 'Spotlight', rule: '{P} gives two clues this round, back to back.', when: () => true },
  { id: 'interrogate', name: 'Interrogation', rule: 'Everyone may ask {P} one yes-or-no question. Five seconds per answer.', when: g => g.alive.length >= 4 },
  { id: 'lens', name: 'Detective’s Lens', rule: 'Someone just learned, secretly, whether another player shares their word.', when: g => g.alive.length >= 4 },
  { id: 'lightning', name: 'Lightning Round', rule: 'Half the usual time. Think fast.', when: () => true },
  { id: 'blackout', name: 'Blackout Vote', rule: 'Once the vote starts, nobody may say a word.', when: () => true },
];

const LETTERS = 'ABCDEFGHIKLMNOPRSTW';
const isFaker = kind => kind === 'blind' || kind === 'mirage';
const fakersAlive = g => g.alive.filter(id => isFaker(g.roles[id]));
const wordOf = (g, id) => (g.roles[id] === 'blind' ? null : g.roles[id] === 'mirage' ? g.decoy : g.word);
const nameOf = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';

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
    packId, category: pack.name,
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
    lastOut: [], outNote: null, guesser: null, guessNote: null, choices: null,
    dare: null, daresUsed: {}, hintLevel: {}, scanned: null,
    inbox: Object.fromEntries(ids.map(id => [id, []])), msgSeq: 0,
    gains: Object.fromEntries(ids.map(id => [id, 0])),
    result: null,
  };
  return [{ type: 'sfx', name: 'reveal' }, { type: 'say', text: `Game ${match.gameNo}. Everyone, check your secret card.` }];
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

function fakerHint(g, id) {
  const level = (g.hintLevel[id] = (g.hintLevel[id] ?? 0) + 1);
  const letters = g.word.replace(/[^A-Za-z]/g, '');
  const text = g.roles[id] === 'mirage'
    ? (level === 1 ? `Something is off… The crew’s word has ${letters.length} letters.` : `The crew’s word starts with “${g.word[0]}”.`)
    : level === 1 ? `The word starts with “${g.word[0]}”.`
      : level === 2 ? `The word has ${letters.length} letters.`
        : `The word ends with “${letters.at(-1).toLowerCase()}”.`;
  return text;
}

function beginRound(match, { now, rng }) {
  const g = match.game;
  g.round += 1;
  g.phase = 'clues';
  Object.assign(g, { votes: {}, calledBy: null, tally: null, lastOut: [], outNote: null, guesser: null, guessNote: null, choices: null, dare: null });

  const styleId = bagPick(STYLES.map(s => s.id), match.carry.usedStyles, rng);
  const style = STYLES.find(s => s.id === styleId);
  g.style = { ...style, rule: style.rule.replace('{L}', pick([...LETTERS], rng)) };

  g.event = null;
  const eligible = EVENTS.filter(e => e.when(g));
  if (eligible.length && rng() < (g.round === 1 ? 0.3 : 0.55)) {
    const def = pick(eligible, rng);
    g.event = { id: def.id, name: def.name, rule: def.rule };
    if (def.rule.includes('{P}')) {
      g.event.target = pick(g.alive, rng);
      g.event.rule = def.rule.replace('{P}', nameOf(match, g.event.target));
    }
    if (def.id === 'hint') for (const id of fakersAlive(g)) message(g, id, fakerHint(g, id), 'Hint Drop');
    if (def.id === 'lens') {
      const a = pick(g.alive.filter(id => g.roles[id] !== 'blind'), rng);
      const b = pick(g.alive.filter(id => id !== a), rng);
      message(g, a, `${nameOf(match, b)} has ${wordOf(g, a) === wordOf(g, b) ? 'the SAME word as you' : 'a DIFFERENT word from you'}.`, 'Detective’s Lens');
    }
  }

  // A blind Faker opening the round would have nothing to copy from.
  const order = shuffle(g.alive, rng);
  if (order.some(id => g.roles[id] !== 'blind')) while (g.roles[order[0]] === 'blind') order.push(order.shift());
  g.order = order;
  g.roundSeconds = g.event?.id === 'lightning' ? Math.round(g.clueSeconds / 2) : g.clueSeconds;
  g.clueEndsAt = now + g.roundSeconds * 1000;

  const events = [{ type: 'sfx', name: 'twist' }, { type: 'say', text: `Round ${g.round}. ${g.style.name}. ${g.style.rule}` }];
  if (g.event) events.push({ type: 'flash', text: g.event.name, tone: 'gold' }, { type: 'say', text: `Twist! ${g.event.name}. ${g.event.rule}` });
  return events;
}

function callVote(match, by, now) {
  const g = match.game;
  if (g.phase !== 'clues') return;
  if (g.dare) g.dare = null; // a vote ends any dare in progress
  g.phase = 'vote';
  g.calledBy = by;
  const text = by === 'TIME' ? 'TIME’S UP' : by === 'BUZZER' ? 'BUZZER!' : by === 'HOST' ? 'VOTE!' : `${by} calls the vote!`;
  return [
    { type: 'sfx', name: 'buzz' },
    { type: 'flash', text },
    { type: 'say', text: g.event?.id === 'blackout' ? 'Blackout vote. Not a single word.' : 'Vote now. Who is faking?' },
  ];
}

function buildChoices(g, rng) {
  const pool = [...new Set(PACKS.find(p => p.id === g.packId).pairs.flat())].filter(w => w !== g.word);
  return shuffle([g.word, ...shuffle(pool, rng).slice(0, 7)], rng);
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

  const events = [{ type: 'suspense', text: 'Counting votes…' }];
  if (!out.length) {
    g.outNote = !ranked.length || skip >= (ranked[0]?.[1] ?? 0) ? 'skip' : 'tie';
    g.phase = 'out';
    return [...events, { type: 'say', text: g.outNote === 'skip' ? 'The table skips. Nobody goes.' : 'A tie. Nobody goes.' }];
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
    return [...events, { type: 'sfx', name: 'reveal' }, { type: 'say', text: `${nameOf(match, caught)} was a Faker! One last chance to guess the word.` }];
  }
  return [...events, ...afterElimination(match, rng)];
}

function afterElimination(match, rng) {
  const g = match.game;
  const fakers = fakersAlive(g).length;
  const others = g.alive.length - fakers;
  if (fakers === 0) return finish(match, 'crew', 'Every Faker was caught.', null, rng);
  if (fakers >= others) return finish(match, 'fakers', 'The Fakers now match the rest of the table.', null, rng);
  g.phase = 'out';
  const left = g.lastOut.map(o => `${nameOf(match, o.id)} was ${label(o.kind)}`).join('. ');
  return [{ type: 'say', text: `${left}. ${fakers} ${fakers === 1 ? 'Faker remains' : 'Fakers remain'}.` }];
}

const label = kind => ({ crew: 'crew', detective: 'the Detective', joker: 'the Joker', blind: 'a Faker', mirage: 'a Faker' }[kind]);

function resolveGuess(match, word, rng) {
  const g = match.game;
  const name = nameOf(match, g.guesser);
  if (word === g.word) {
    g.guessNote = `${name} guessed “${word}”. Correct!`;
    return [{ type: 'suspense', text: 'Checking…' }, ...finish(match, 'fakers', `${name} was caught, but guessed the word.`, g.guesser, rng)];
  }
  g.guessNote = `${name} guessed “${word}”. Wrong!`;
  return [{ type: 'suspense', text: 'Checking…' }, ...afterElimination(match, rng)];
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
    loserDare: match.options.dares ? drawDare(match.carry.usedDares, rng, ['sing', 'voice', 'act', 'move', 'silly']) : null,
    loserTeam: winner === 'crew' ? 'Fakers' : 'Crew',
  };
  return [
    { type: 'sfx', name: winner === 'crew' ? 'win' : 'lose' },
    { type: 'say', text: winner === 'crew' ? `The crew wins! ${reason}` : `The Fakers win! ${reason} The word was ${g.word}.` },
  ];
}

function requestDare(match, pid, now, rng) {
  const g = match.game;
  if (!match.options.dares || g.phase !== 'clues' || g.dare || !g.alive.includes(pid)) return;
  if ((g.daresUsed[pid] ?? 0) >= 2) return;
  g.daresUsed[pid] = (g.daresUsed[pid] ?? 0) + 1;
  g.dare = { pid, at: now, text: drawDare(match.carry.usedDares, rng, ['sing', 'voice', 'act', 'move', 'silly']) };
  return [
    { type: 'sfx', name: 'twist' },
    { type: 'flash', text: 'DARE!', tone: 'gold' },
    { type: 'say', text: `${nameOf(match, pid)}’s dare. ${g.dare.text}` },
  ];
}

// The clock stops while someone does a dare.
function endDare(match, done, now, rng) {
  const g = match.game;
  if (!g.dare) return;
  const { pid, at } = g.dare;
  g.dare = null;
  g.clueEndsAt += Math.max(0, now - at);
  if (!done) return [{ type: 'sfx', name: 'lose' }, { type: 'flash', text: 'Chickened out!' }];
  if (isFaker(g.roles[pid])) {
    message(g, pid, fakerHint(g, pid), 'Dare reward', true);
  } else {
    const same = g.alive.filter(o => o !== pid && wordOf(g, o) === wordOf(g, pid));
    message(g, pid, same.length ? `Clean read: ${nameOf(match, pick(same, rng))} has the same word as you.` : 'No clean reads left. Trust your gut.', 'Dare reward', true);
  }
  return [{ type: 'sfx', name: 'win' }, { type: 'flash', text: 'Dare complete!', tone: 'gold' }];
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
      if (g.phase !== 'lastchance' || pid !== g.guesser || !g.choices.includes(a.word)) return;
      return resolveGuess(match, a.word, rng);
    case 'dare':
      return requestDare(match, pid, now, rng);
    case 'scan': {
      const ok = g.roles[pid] === 'detective' && alive && !g.scanned && ['clues', 'vote'].includes(g.phase)
        && g.alive.includes(a.target) && a.target !== pid;
      if (!ok) return;
      g.scanned = a.target;
      const same = wordOf(g, a.target) === wordOf(g, pid);
      message(g, pid, `${nameOf(match, a.target)} has ${same ? 'the SAME word as you' : 'a DIFFERENT word from you'}.`, 'Detective scan', true);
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
    channels.push({ id: 'fakers', label: 'Fakers', tone: 'bad', quick: ['Any idea what the word is?', 'Copy my clues', 'Vote with me', 'Blame someone', 'Stay calm'] });
  }
  if (!g.alive.includes(pid)) {
    channels.push({ id: 'ghosts', label: 'Ghosts', tone: 'ghost', quick: ['I knew it!', 'They’re lying 👀', 'So close…', 'Boo 👻'] });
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
  const plainNote = mirageInPlay ? 'Someone has a slightly different word. It might be you.' : 'Prove you know it without giving it away.';
  switch (kind) {
    case 'blind': {
      const mates = Object.keys(g.roles).filter(id => id !== pid && g.roles[id] === 'blind').map(id => nameOf(match, id));
      return {
        role: 'Faker', tone: 'bad', word: null, category: g.category,
        note: mates.length ? `Your fellow Faker: ${mates.join(', ')}. Blend in and work out the word.` : 'You don’t have the word. Blend in, listen, and work it out.',
      };
    }
    case 'mirage': return { role: null, word: g.decoy, category: g.category, note: 'Someone has a slightly different word. It might be you.' };
    case 'detective': return { role: 'Detective', tone: 'good', word: g.word, category: g.category, note: 'Once per game, secretly scan a player to learn if their word matches yours.' };
    case 'joker': return { role: 'Joker', tone: 'wild', word: g.word, category: g.category, note: `Act suspicious! If the table votes you out, you score +${SCORE.joker}.` };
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
  v.handoffLabel = { reveal: 'Your secret card', vote: 'Secret vote', lastchance: 'Last chance' }[g.phase] ?? 'Secret message';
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

// Tips for the waiting screens.
export const tips = [
  'Give a clue that proves you know the word, but not so exact that a Faker learns it.',
  'Fakers: listen to the first few clues before you give yours.',
  'A Mirage Faker doesn’t know they’re a Faker. Watch for the clue that’s almost right.',
  'When in doubt, vote Skip. Throwing out the crew helps the Fakers.',
  'A caught Faker can still win by guessing the word. Don’t say it out loud!',
];
