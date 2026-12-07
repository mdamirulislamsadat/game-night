// BHOOTBARI rules. A supernatural detective game: some players are secretly
// Possessed. Everyone has a public character with three traits; nightly
// evidence, the Medium's readings and signs from ghosts point at the
// Possessed's traits, and the table has to work out who matches.
//
//   intro -> night -> dawn -> day -> vote -> verdict -> night -> ... -> over
// Pure state changes, no DOM, no network.
import { random, pick, shuffle, fairPick } from '../../platform/web/fair.js';
import { drawDare } from '../../platform/web/dares.js';

export const meta = {
  id: 'bhootbari',
  title: 'BHOOTBARI',
  titleBn: 'ভূতবাড়ি',
  tagline: 'Something followed you into the house. It wears one of your faces.',
  minPlayers: 4,
  maxPlayers: 12,
  theme: 'haunt',
  serif: true,
};

export const options = [
  {
    key: 'spirits', label: 'Possessed', type: 'seg', choices: [['auto', 'Auto'], [1, '1'], [2, '2'], [3, '3']],
    hint: 'Auto: 1 for 4–6 players, 2 for 7–9, 3 for 10 or more.',
  },
  {
    key: 'guardian', label: 'Guardian', type: 'seg', choices: [[true, 'On'], [false, 'Off']],
    hint: 'With 6+ players, someone can shield one person each night.',
  },
  {
    key: 'firstNight', label: 'First night', type: 'seg', choices: [['calm', 'Nobody taken'], ['deadly', 'Deadly']],
    hint: 'Calm: everyone gets one clue-filled day before anyone is taken.',
  },
  { key: 'daySeconds', label: 'Discussion time', type: 'seg', choices: [[120, '2 min'], [180, '3 min'], [300, '5 min']] },
  {
    key: 'dares', label: 'Dares', type: 'seg', choices: [[true, 'On'], [false, 'Off']],
    hint: 'Stuck? Do a spooky dare to earn a secret clue. Losers get one at the end.',
  },
];

export const defaultOptions = () => ({ spirits: 'auto', guardian: true, firstNight: 'calm', daySeconds: 180, dares: true });

export const SCORE = { humanWin: 2, survivor: 1, spiritWin: 3, sharpVote: 1, save: 1 };

// Public traits. Evidence always names one of these.
export const TRAITS = {
  item: { phrase: 'carries', values: [['lantern', 'a Lantern', '🏮'], ['watch', 'a Pocket Watch', '⌚'], ['key', 'an Old Key', '🗝️'], ['ring', 'a Silver Ring', '💍']] },
  mark: { phrase: 'has', values: [['ink', 'ink-stained fingers', '🖋️'], ['mud', 'muddy shoes', '🥾'], ['bandage', 'a bandaged hand', '🩹'], ['cold', 'ice-cold hands', '❄️']] },
  scent: { phrase: 'smells of', values: [['jasmine', 'Jasmine', '🌼'], ['smoke', 'Woodsmoke', '🔥'], ['rain', 'Rain', '🌧️'], ['books', 'Old Books', '📚']] },
};
export const CATS = Object.keys(TRAITS);
export const traitText = (cat, value) => TRAITS[cat].values.find(v => v[0] === value)[1];
export const traitIcon = (cat, value) => TRAITS[cat].values.find(v => v[0] === value)[2];
export const clueText = (cat, value) => `One of the Possessed ${TRAITS[cat].phrase} ${traitText(cat, value)}.`;

const CHARACTERS = [
  'the Gardener', 'the Cook', 'the Librarian', 'the Painter', 'the Doctor', 'the Tailor', 'the Boatman', 'the Clockmaker',
  'the Poet', 'the Postman', 'the Photographer', 'the Baker', 'the Teacher', 'the Chess Player', 'the Violinist', 'the Lighthouse Keeper',
];
export const ROOMS = ['Attic', 'Cellar', 'Library', 'Garden'];

const ROLE_INFO = {
  possessed: { name: 'Possessed', tone: 'bad', note: 'Each night, choose someone for the house to take. By day, blend in. You win when the Possessed equal the living.' },
  medium: { name: 'Medium', tone: 'good', note: 'Each night, read one soul and learn if they are Possessed. Share it… carefully. The Possessed will hunt you.' },
  guardian: { name: 'Guardian', tone: 'good', note: 'Each night, shield one person from being taken. You can’t shield the same person two nights in a row.' },
  investigator: { name: 'Investigator', tone: '', note: 'Each night, search a room. If the spirits walked there, you’ll find evidence. Cast out every Possessed to win.' },
};

const say = text => ({ type: 'say', text });
const nameOf = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const possessedAlive = g => g.alive.filter(id => g.roles[id] === 'possessed');
const humansAlive = g => g.alive.filter(id => g.roles[id] !== 'possessed');

// About a quarter of the table. More and the night kills snowball too fast.
export function spiritCount(n, setting) {
  const auto = n <= 6 ? 1 : n <= 9 ? 2 : 3;
  return Math.min(setting === 'auto' ? auto : Number(setting), Math.max(1, Math.floor(n / 3)));
}

export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...options },
    carry: { spiritTimes: {}, lastSpirits: [], usedDares: [], ...(carry ?? {}) },
    gameNo: 0,
    game: null,
  };
}

// Every trait value is spread evenly, so evidence narrows things down without
// pointing straight at one person.
function dealCharacters(ids, rng) {
  let best = null;
  for (let attempt = 0; attempt < 30; attempt++) {
    const titles = shuffle(CHARACTERS, rng);
    const cols = Object.fromEntries(CATS.map(cat => {
      const vals = TRAITS[cat].values.map(v => v[0]);
      return [cat, shuffle(Array.from({ length: ids.length }, (_, i) => vals[i % vals.length]), rng)];
    }));
    const chars = Object.fromEntries(ids.map((id, i) => [id, { title: titles[i], item: cols.item[i], mark: cols.mark[i], scent: cols.scent[i] }]));
    const combos = new Set(ids.map(id => CATS.map(c => chars[id][c]).join()));
    best = chars;
    if (combos.size === ids.length) break;
  }
  return best;
}

export function startGame(match, { rng = random } = {}) {
  const { players, options, carry } = match;
  const ids = players.map(p => p.id);
  const n = ids.length;
  const spirits = fairPick(ids, spiritCount(n, options.spirits), carry.spiritTimes, carry.lastSpirits, rng);
  for (const id of spirits) carry.spiritTimes[id] = (carry.spiritTimes[id] ?? 0) + 1;
  carry.lastSpirits = spirits;

  const roles = Object.fromEntries(ids.map(id => [id, 'investigator']));
  for (const id of spirits) roles[id] = 'possessed';
  const humans = shuffle(ids.filter(id => !spirits.includes(id)), rng);
  roles[humans.pop()] = 'medium';
  if (options.guardian && n >= 6) roles[humans.pop()] = 'guardian';

  match.gameNo += 1;
  match.game = {
    no: match.gameNo,
    phase: 'intro',
    roles,
    chars: dealCharacters(ids, rng),
    alive: [...ids],
    dead: [],
    night: 0,
    day: 0,
    seen: [],
    acted: [], picks: {}, plantTonight: false, plantUsed: false, readThisNight: {}, protect: null, lastProtect: null,
    searched: {}, spiritRoom: null,
    dawn: null,
    evidence: [],
    signs: [], signSent: {}, signOffers: {},
    dayEndsAt: null, daySeconds: options.daySeconds,
    dare: null, daresUsed: {},
    inbox: Object.fromEntries(ids.map(id => [id, []])), msgSeq: 0,
    votes: {}, verdict: null, calledBy: null,
    gains: Object.fromEntries(ids.map(id => [id, 0])),
    result: null,
  };
  return [
    { type: 'sfx', name: 'creak' },
    say('Welcome to the house. Each of you has a face, and a secret. Look at your card, and tell no one.'),
  ];
}

function gain(match, id, pts) {
  match.game.gains[id] += pts;
  match.players.find(p => p.id === id).score += pts;
}

function message(g, id, text, label, urgent = false) {
  g.inbox[id].push({ id: ++g.msgSeq, label, text, urgent });
}

function trueClue(g, rng, avoid = []) {
  const spirits = possessedAlive(g);
  if (!spirits.length) return null;
  let clue = null;
  for (let i = 0; i < 8; i++) {
    const s = pick(spirits, rng);
    const cat = pick(CATS, rng);
    clue = { cat, value: g.chars[s][cat] };
    if (!avoid.some(a => a.cat === clue.cat && a.value === clue.value)) break;
  }
  return clue;
}

// A false clue for the Possessed's one-time "plant": a trait some living human
// has but no living Possessed does.
function falseClue(g, rng) {
  const options = [];
  for (const cat of CATS) {
    const spiritVals = new Set(possessedAlive(g).map(id => g.chars[id][cat]));
    for (const id of humansAlive(g)) if (!spiritVals.has(g.chars[id][cat])) options.push({ cat, value: g.chars[id][cat] });
  }
  return options.length ? pick(options, rng) : null;
}

function startNight(match, { rng }) {
  const g = match.game;
  g.night += 1;
  g.phase = 'night';
  Object.assign(g, { acted: [], picks: {}, plantTonight: false, readThisNight: {}, protect: null, searched: {}, verdict: null, votes: {}, dare: null });
  g.spiritRoom = pick(ROOMS, rng);
  return [
    { type: 'ambience', on: true },
    { type: 'sfx', name: 'creak' },
    say(pick([
      'Night falls over the house. The candles gutter. Everyone, take your secret turn.',
      'The clock strikes midnight. Something stirs inside the walls. Secret turns, now.',
      'The wind howls through a broken window. Night has come. Take your turns in silence.',
    ], rng)),
  ];
}

function calmNight(match) {
  return match.options.firstNight === 'calm' && match.game.night === 1;
}

function resolveNight(match, { rng }) {
  const g = match.game;
  const counts = {};
  for (const t of Object.values(g.picks)) counts[t] = (counts[t] ?? 0) + 1;
  const top = Math.max(0, ...Object.values(counts));
  const victim = calmNight(match) || !top ? null : pick(Object.keys(counts).filter(t => counts[t] === top), rng);
  const saved = Boolean(victim && victim === g.protect);
  if (saved) {
    const guardian = g.alive.find(id => g.roles[id] === 'guardian');
    if (guardian) gain(match, guardian, SCORE.save);
  }
  if (victim && !saved) {
    g.alive = g.alive.filter(id => id !== victim);
    g.dead.push({ id: victim, role: g.roles[victim], how: 'taken', when: g.night });
  }

  let evidence = null;
  let planted = false;
  if (g.plantTonight && !g.plantUsed) {
    evidence = falseClue(g, rng);
    planted = Boolean(evidence);
    g.plantUsed = true;
  }
  evidence ??= trueClue(g, rng, g.evidence);
  if (evidence) g.evidence.push({ ...evidence, night: g.night, planted });

  g.lastProtect = g.protect;
  g.protect = null;
  g.dawn = { victim: victim && !saved ? victim : null, saved, calm: calmNight(match), evidence };
  g.phase = 'dawn';

  const events = [{ type: 'ambience', on: false }, { type: 'suspense', text: 'Dawn breaks…', ms: 2400 }];
  let line;
  if (g.dawn.victim) {
    const who = nameOf(match, victim);
    events.push({ type: 'sfx', name: 'thunder' });
    line = `Dawn breaks, and one voice is missing. ${g.chars[victim].title}, ${who}, was taken in the night. ${who} was ${article(g.roles[victim])}.`;
  } else if (saved) {
    events.push({ type: 'sfx', name: 'chime' });
    line = 'Dawn breaks. Something came for one of you last night, but a guardian’s candle burned until morning. No one was taken.';
  } else if (g.dawn.calm) {
    events.push({ type: 'sfx', name: 'chime' });
    line = 'The first night passes. Something watched you sleep, but it did not strike. Not yet.';
  } else {
    events.push({ type: 'sfx', name: 'chime' });
    line = 'Dawn breaks. Somehow, everyone survived the night.';
  }
  if (evidence) line += ` And the house remembers: ${clueText(evidence.cat, evidence.value).toLowerCase()}`;
  events.push(say(line));

  if (possessedAlive(g).length >= humansAlive(g).length) return [...events, ...finish(match, 'spirits', 'The Possessed now equal the living.', rng)];
  return events;
}

const article = role => ({ possessed: 'Possessed', medium: 'the Medium', guardian: 'the Guardian', investigator: 'an Investigator' }[role]);

function startDay(match, { now, rng }) {
  const g = match.game;
  g.day += 1;
  g.phase = 'day';
  g.dayEndsAt = now + g.daySeconds * 1000;
  g.signSent = {};
  g.signOffers = {};
  // Ghosts of the innocent are shown one true trait to pass on. Ghosts of the
  // Possessed may send any sign at all, so signs can lie.
  for (const d of g.dead) {
    if (d.role !== 'possessed') {
      const clue = trueClue(g, rng);
      if (clue) g.signOffers[d.id] = clue;
    }
  }
  return [
    { type: 'sfx', name: 'chime' },
    say(`Day ${g.day}. Talk. Accuse. Defend yourselves.${g.dead.length ? ' The dead may send one sign.' : ''}`),
  ];
}

function callVote(match, by) {
  const g = match.game;
  if (g.phase !== 'day') return;
  g.phase = 'vote';
  g.dare = null;
  g.calledBy = by;
  return [
    { type: 'sfx', name: 'buzz' },
    { type: 'flash', text: by === 'TIME' ? 'The bell tolls' : by === 'BUZZER' ? 'BUZZER!' : by === 'HOST' ? 'Vote!' : `${by} rings the bell`, tone: 'violet' },
    say('The bell tolls. Vote now. Who do we cast out?'),
  ];
}

function resolveVote(match, { rng }) {
  const g = match.game;
  if (g.phase !== 'vote') return;
  const counts = {};
  for (const t of Object.values(g.votes)) counts[t] = (counts[t] ?? 0) + 1;
  const skip = counts.skip ?? 0;
  const ranked = Object.entries(counts).filter(([t]) => t !== 'skip').sort((a, b) => b[1] - a[1]);
  const clear = ranked[0] && ranked[0][1] > skip && !(ranked[1] && ranked[1][1] === ranked[0][1]);
  const events = [{ type: 'suspense', text: 'The house decides…', ms: 2400 }];
  g.phase = 'verdict';
  if (!clear) {
    g.verdict = { id: null, note: !ranked.length || skip >= ranked[0][1] ? 'skip' : 'tie', tally: counts };
    return [...events, say('The house falls silent. Nobody is cast out.')];
  }
  const id = ranked[0][0];
  const role = g.roles[id];
  g.verdict = { id, role, tally: counts };
  g.alive = g.alive.filter(x => x !== id);
  g.dead.push({ id, role, how: 'exorcised', when: g.day });
  const who = nameOf(match, id);
  if (role === 'possessed') {
    for (const [voter, target] of Object.entries(g.votes)) if (target === id && g.roles[voter] !== 'possessed') gain(match, voter, SCORE.sharpVote);
    events.push({ type: 'sfx', name: 'scream' }, say(`${who} shrieks as the spirit is torn away. ${who} was Possessed!`));
  } else {
    events.push({ type: 'sfx', name: 'lose' }, say(`${who} is cast out, and the house laughs. ${who} was ${article(role)}.`));
  }
  if (!possessedAlive(g).length) return [...events, ...finish(match, 'humans', 'Every Possessed has been cast out.', rng)];
  if (possessedAlive(g).length >= humansAlive(g).length) return [...events, ...finish(match, 'spirits', 'The Possessed now equal the living.', rng)];
  return events;
}

function finish(match, winner, reason, rng) {
  const g = match.game;
  g.phase = 'over';
  for (const p of match.players) {
    const spirit = g.roles[p.id] === 'possessed';
    if (winner === 'humans' && !spirit) gain(match, p.id, SCORE.humanWin + (g.alive.includes(p.id) ? SCORE.survivor : 0));
    if (winner === 'spirits' && spirit) gain(match, p.id, SCORE.spiritWin);
  }
  g.result = {
    winner, reason,
    loserTeam: winner === 'humans' ? 'Possessed' : 'Living',
    loserDare: match.options.dares ? drawDare(match.carry.usedDares, rng, ['spooky', 'act', 'voice']) : null,
  };
  return [
    { type: 'ambience', on: false },
    { type: 'sfx', name: winner === 'humans' ? 'win' : 'lose' },
    say(winner === 'humans'
      ? 'The last spirit flees the house. The living have won.'
      : 'The candles go out, one by one. The house belongs to the Possessed now.'),
  ];
}

function requestDare(match, pid, now, rng) {
  const g = match.game;
  if (!match.options.dares || g.phase !== 'day' || g.dare || !g.alive.includes(pid) || (g.daresUsed[pid] ?? 0) >= 2) return;
  g.daresUsed[pid] = (g.daresUsed[pid] ?? 0) + 1;
  g.dare = { pid, at: now, text: drawDare(match.carry.usedDares, rng, ['spooky', 'act', 'voice', 'sing']) };
  return [{ type: 'sfx', name: 'whisper' }, { type: 'flash', text: 'A DARE', tone: 'gold' }, say(`${nameOf(match, pid)}’s dare. ${g.dare.text}`)];
}

function endDare(match, done, now, rng) {
  const g = match.game;
  if (!g.dare) return;
  const { pid, at } = g.dare;
  g.dare = null;
  g.dayEndsAt += Math.max(0, now - at);
  if (!done) return [{ type: 'sfx', name: 'lose' }, { type: 'flash', text: 'Too scared!', tone: 'violet' }];
  if (g.roles[pid] === 'possessed') {
    const medium = g.alive.find(id => g.roles[id] === 'medium');
    const decoy = pick(humansAlive(g).filter(id => id !== medium), rng);
    message(g, pid, medium
      ? `The Medium is one of these two: ${shuffle([nameOf(match, medium), nameOf(match, decoy ?? medium)], rng).join(' or ')}.`
      : 'The Medium is gone. Nothing stands in your way.', 'Whisper from the dark', true);
  } else {
    const clue = trueClue(g, rng);
    message(g, pid, clue ? clueText(clue.cat, clue.value) : 'The house is quiet. It has nothing more to tell you.', 'Dare reward', true);
  }
  return [{ type: 'sfx', name: 'win' }, { type: 'flash', text: 'Dare complete!', tone: 'gold' }];
}

function nightAct(match, pid, a, rng) {
  const g = match.game;
  const role = g.roles[pid];
  const target = a.target;
  const live = id => g.alive.includes(id);
  switch (a.type) {
    case 'hunt':
      if (role === 'possessed' && live(target) && g.roles[target] !== 'possessed') g.picks[pid] = target;
      return [];
    case 'plant':
      if (role === 'possessed' && !g.plantUsed) g.plantTonight = Boolean(a.on);
      return [];
    case 'read':
      if (role !== 'medium' || g.readThisNight[pid] || !live(target) || target === pid) return;
      g.readThisNight[pid] = target;
      message(g, pid, `${nameOf(match, target)} is ${g.roles[target] === 'possessed' ? 'POSSESSED' : 'human'}.`, 'Your reading');
      return [];
    case 'protect':
      if (role === 'guardian' && live(target) && target !== g.lastProtect) g.protect = target;
      return [];
    case 'search':
      if (role !== 'investigator' || g.searched[pid] || !ROOMS.includes(a.room)) return;
      g.searched[pid] = a.room;
      if (a.room === g.spiritRoom) {
        const clue = trueClue(g, rng);
        message(g, pid, clue ? `In the ${a.room}, you find a trace. ${clueText(clue.cat, clue.value)}` : `The ${a.room} is cold. Nothing more.`, 'Evidence');
      } else {
        message(g, pid, `You search the ${a.room}. Only dust and silence.`, 'Search');
      }
      return [];
  }
}

function readyToSleep(g, pid, calm) {
  const role = g.roles[pid];
  if (role === 'possessed') return calm || pid in g.picks;
  if (role === 'medium') return pid in g.readThisNight;
  if (role === 'guardian') return Boolean(g.protect);
  return pid in g.searched;
}

export function act(match, pid, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a || !(pid in g.roles)) return;
  const alive = g.alive.includes(pid);
  switch (a.type) {
    case 'seen':
      if (g.phase !== 'intro' || g.seen.includes(pid)) return;
      g.seen.push(pid);
      return g.alive.every(id => g.seen.includes(id)) ? startNight(match, { rng }) : [];
    case 'ack':
      g.inbox[pid] = g.inbox[pid].filter(m => m.id !== a.id);
      return [];
    case 'hunt': case 'plant': case 'read': case 'protect': case 'search':
      return g.phase === 'night' && alive && !g.acted.includes(pid) ? nightAct(match, pid, a, rng) : undefined;
    case 'sleep':
      if (g.phase !== 'night' || !alive || g.acted.includes(pid) || !readyToSleep(g, pid, calmNight(match))) return;
      g.acted.push(pid);
      return g.alive.every(id => g.acted.includes(id)) ? resolveNight(match, { rng }) : [];
    case 'dare':
      return requestDare(match, pid, now, rng);
    case 'sign': {
      if (g.phase !== 'day' || alive || g.signSent[pid] || !CATS.includes(a.cat)) return;
      const offer = g.signOffers[pid];
      const isSpirit = g.roles[pid] === 'possessed';
      const ok = isSpirit ? TRAITS[a.cat].values.some(v => v[0] === a.value) : offer && offer.cat === a.cat && offer.value === a.value;
      if (!ok) return;
      g.signSent[pid] = true;
      g.signs.push({ cat: a.cat, value: a.value, day: g.day });
      return [{ type: 'sfx', name: 'whisper' }, { type: 'flash', text: `A sign from beyond: ${traitIcon(a.cat, a.value)}`, tone: 'violet' }];
    }
    case 'call':
      return alive ? callVote(match, nameOf(match, pid)) : undefined;
    case 'vote': {
      const ok = a.target === 'skip' || (g.alive.includes(a.target) && a.target !== pid);
      if (g.phase !== 'vote' || !alive || !ok || pid in g.votes) return;
      g.votes[pid] = a.target;
      return g.alive.every(id => id in g.votes) ? resolveVote(match, { rng }) : [];
    }
  }
}

export function hostAct(match, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a) return;
  switch (a.type) {
    case 'skipIntro': return g.phase === 'intro' ? startNight(match, { rng }) : undefined;
    case 'endNight': return g.phase === 'night' ? resolveNight(match, { rng }) : undefined;
    case 'continue':
      if (g.phase === 'dawn') return startDay(match, { now, rng });
      if (g.phase === 'verdict') return startNight(match, { rng });
      return;
    case 'call': return callVote(match, 'HOST');
    case 'buzzer': return callVote(match, 'BUZZER');
    case 'count': return resolveVote(match, { rng });
    case 'dareDone': return endDare(match, true, now, rng);
    case 'dareSkip': return endDare(match, false, now, rng);
  }
}

export function tick(match, { now = Date.now() } = {}) {
  const g = match.game;
  if (g?.phase === 'day' && !g.dare && now >= g.dayEndsAt) return callVote(match, 'TIME');
  return null;
}

// Secret chats in party mode: the living Possessed plot together; the dead
// whisper among themselves (dead Possessed lose their team channel).
export function chatChannels(match, pid) {
  const g = match.game;
  if (!g || g.phase === 'over' || !(pid in g.roles)) return [];
  const channels = [];
  if (g.roles[pid] === 'possessed' && g.alive.includes(pid) && possessedAlive(g).length >= 2) {
    channels.push({ id: 'possessed', label: 'Possessed', tone: 'bad', quick: ['Who do we take tonight?', 'Go for the Medium', 'Plant evidence?', 'Vote with me', 'Lie low today'] });
  }
  if (!g.alive.includes(pid)) {
    channels.push({ id: 'ghosts', label: 'Ghosts', tone: 'ghost', quick: ['I knew it!', 'Check the evidence 👀', 'So close…', 'Boo 👻'] });
  }
  return channels;
}

export function pending(match) {
  const g = match.game;
  if (!g) return [];
  const urgent = match.players.map(p => p.id).filter(id => g.inbox[id].some(m => m.urgent));
  if (g.phase === 'intro') return g.alive.filter(id => !g.seen.includes(id));
  if (g.phase === 'night') return g.alive.filter(id => !g.acted.includes(id));
  if (g.phase === 'vote') return [...new Set([...urgent, ...g.alive.filter(id => !(id in g.votes))])];
  return urgent;
}

function common(match) {
  const g = match.game;
  return {
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    phase: g.phase, gameNo: g.no, night: g.night, day: g.day,
    chars: g.chars, alive: g.alive, dead: g.dead,
    spiritsLeft: possessedAlive(g).length,
    evidence: g.evidence.map(e => ({ cat: e.cat, value: e.value, night: e.night })),
    signs: g.signs,
    dawn: g.phase === 'dawn' ? g.dawn : null,
    dayEndsAt: g.dayEndsAt, daySeconds: g.daySeconds,
    dare: g.phase === 'day' && g.dare ? { pid: g.dare.pid, text: g.dare.text } : null,
    verdict: g.phase === 'verdict' || g.phase === 'over' ? g.verdict : null,
  };
}

function overInfo(match, v) {
  const g = match.game;
  if (g.phase === 'over') Object.assign(v, { result: g.result, roles: g.roles, gains: g.gains, planted: g.evidence.filter(e => e.planted).map(e => e.night) });
  return v;
}

export function publicView(match) {
  const g = match.game;
  const v = common(match);
  v.seen = g.seen.length;
  v.acted = g.phase === 'night' ? g.acted.length : 0;
  v.voted = g.phase === 'vote' ? Object.keys(g.votes) : [];
  v.daresOn = match.options.dares;
  v.handoffLabel = { intro: 'Your secret role', night: 'Night turn', vote: 'Secret vote' }[g.phase] ?? 'Secret message';
  return overInfo(match, v);
}

export function playerView(match, pid) {
  const g = match.game;
  const role = g.roles[pid];
  const alive = g.alive.includes(pid);
  const v = common(match);
  const mates = role === 'possessed' ? Object.keys(g.roles).filter(id => id !== pid && g.roles[id] === 'possessed') : [];
  Object.assign(v, {
    isAlive: alive,
    role: { key: role, ...ROLE_INFO[role], mates },
    inbox: g.inbox[pid],
  });
  if (g.phase === 'intro') {
    v.seen = g.seen.includes(pid);
    if (v.seen) Object.assign(v, { seenCount: g.seen.length, total: g.alive.length });
  }
  if (g.phase === 'night' && alive) {
    v.slept = g.acted.includes(pid);
    v.calm = calmNight(match);
    if (role === 'possessed') Object.assign(v, { picks: Object.fromEntries(Object.entries(g.picks).filter(([id]) => g.roles[id] === 'possessed')), canPlant: !g.plantUsed, plantTonight: g.plantTonight });
    if (role === 'medium') v.read = g.readThisNight[pid] ?? null;
    if (role === 'guardian') Object.assign(v, { protect: g.protect, lastProtect: g.lastProtect });
    if (role === 'investigator') v.searched = g.searched[pid] ?? null;
    v.ready = readyToSleep(g, pid, v.calm);
  }
  if (g.phase === 'day') {
    v.canDare = match.options.dares && alive && !g.dare && (g.daresUsed[pid] ?? 0) < 2;
    v.daresLeft = 2 - (g.daresUsed[pid] ?? 0);
    if (!alive && !g.signSent[pid]) {
      if (role === 'possessed') v.signAny = true;
      else if (g.signOffers[pid]) v.signOffer = g.signOffers[pid];
    }
    v.signSent = Boolean(g.signSent[pid]);
  }
  if (g.phase === 'vote') {
    v.myVote = g.votes[pid] ?? null;
    if (v.myVote) Object.assign(v, { votedCount: Object.keys(g.votes).length, voters: g.alive.length });
  }
  return overInfo(match, v);
}

// Tips for the waiting screens.
export const tips = [
  'Dawn’s evidence matches traits: check the household board for who carries, wears or smells of it.',
  'The Medium’s reading is the strongest clue in the house. Keep the Medium alive.',
  'Innocent ghosts always send a true trait; a cast-out Possessed may lie.',
  'The Possessed win when they equal the living. Late in the game, every vote counts.',
  'Stuck? A spooky dare buys you a secret clue.',
];
