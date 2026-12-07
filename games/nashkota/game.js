// NASHKOTA rules. A ship is dying. Each shift everyone, the dead included,
// secretly plays a power card into the repair. Saboteurs slip in negative
// cards and pick someone to kill; the crew meets, argues, and throws someone
// out of the airlock.
//
//   brief -> shift -> report -> meeting -> vote -> ejected -> shift -> ... -> over
// Pure state changes, no DOM, no network.
import { random, pick, shuffle, fairPick } from '../../platform/web/fair.js';

export const meta = {
  id: 'nashkota',
  title: 'NASHKOTA',
  titleBn: 'নাশকতা',
  tagline: 'Your ship is dying. Someone on board wants it dead.',
  minPlayers: 4,
  maxPlayers: 12,
  theme: 'airlock',
};

export const options = [
  {
    key: 'saboteurs', label: 'Saboteurs', type: 'seg', choices: [['auto', 'Auto'], [1, '1'], [2, '2'], [3, '3']],
    hint: 'Auto: 1 for 4–6 players, 2 for 7–10, 3 for 11–12.',
  },
  {
    key: 'specialists', label: 'Engineer & Medic', type: 'seg', choices: [[true, 'On'], [false, 'Off']],
    hint: 'With 6+ players: the Engineer sees one player’s card each shift, the Medic shields someone from death.',
  },
  {
    key: 'reveal', label: 'Ejections', type: 'seg', choices: [[true, 'Reveal role'], [false, 'Keep secret']],
    hint: 'Keep secret: you never learn if you ejected a saboteur until the game ends.',
  },
  {
    key: 'firstShift', label: 'First shift', type: 'seg', choices: [['calm', 'No kills'], ['deadly', 'Deadly']],
    hint: 'No kills: everyone survives the first shift, so the first meeting has evidence to argue over.',
  },
  { key: 'meetingSeconds', label: 'Meeting time', type: 'seg', choices: [[90, '1:30'], [150, '2:30'], [240, '4 min']] },
];

export const defaultOptions = () => ({ saboteurs: 'auto', specialists: true, reveal: true, firstShift: 'calm', meetingSeconds: 150 });

export const SCORE = { crewWin: 2, survivor: 1, sabWin: 3, sharpVote: 1, save: 1 };
export const SYSTEMS = ['Reactor', 'Oxygen', 'Navigation', 'Comms', 'Shields'];
export const REPAIRS_TO_WIN = 4;

const ROLE_INFO = {
  crew: { name: 'Crew', tone: '', note: 'Play strong cards to repair the ship. Negative cards mean someone is sabotaging. Find them and throw them out.' },
  engineer: { name: 'Engineer', tone: 'good', note: 'Crew. Each shift, watch two players: you’ll see both their cards, but not who played which.' },
  medic: { name: 'Medic', tone: 'good', note: 'Crew. Each shift, shield one person from being killed. Not the same person two shifts in a row.' },
  saboteur: { name: 'Saboteur', tone: 'bad', note: 'Slip negative cards into repairs (yours recharge every other shift) and choose who dies. When the crew outnumber you 4 to 1, you kill twice. Win when the hull breaks or you equal the crew.' },
};

const say = text => ({ type: 'say', text });
const nameOf = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const isSab = (g, id) => g.roles[id] === 'saboteur';
const sabsAlive = g => g.alive.filter(id => isSab(g, id));
const crewAlive = g => g.alive.filter(id => !isSab(g, id));
const randInt = (a, b, rng) => a + Math.floor(rng() * (b - a + 1));

export function saboteurCount(n, setting) {
  const auto = n <= 6 ? 1 : n <= 10 ? 2 : 3;
  return Math.min(setting === 'auto' ? auto : Number(setting), Math.max(1, Math.floor((n - 1) / 3)));
}

export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...options },
    carry: { sabTimes: {}, lastSabs: [], ...(carry ?? {}) },
    gameNo: 0,
    game: null,
  };
}

export function startGame(match, { rng = random } = {}) {
  const { players, options, carry } = match;
  const ids = players.map(p => p.id);
  const sabs = fairPick(ids, saboteurCount(ids.length, options.saboteurs), carry.sabTimes, carry.lastSabs, rng);
  for (const id of sabs) carry.sabTimes[id] = (carry.sabTimes[id] ?? 0) + 1;
  carry.lastSabs = sabs;
  const roles = Object.fromEntries(ids.map(id => [id, sabs.includes(id) ? 'saboteur' : 'crew']));
  if (options.specialists && ids.length >= 7) {
    const crew = shuffle(ids.filter(id => !sabs.includes(id)), rng);
    roles[crew.pop()] = 'engineer';
    roles[crew.pop()] = 'medic';
  }
  match.gameNo += 1;
  match.game = {
    no: match.gameNo,
    phase: 'brief',
    roles,
    alive: [...ids],
    dead: [],
    seen: [],
    hullMax: 2 + 2 * sabs.length,
    hull: 2 + 2 * sabs.length,
    systemOrder: shuffle(SYSTEMS, rng),
    repaired: [],
    shift: 0,
    system: null, target: 0, killsOn: false,
    hands: Object.fromEntries(ids.map(id => [id, []])),
    sabReady: Object.fromEntries(sabs.map(id => [id, true])),
    locks: {},
    lastShield: null,
    report: null,
    meetingEndsAt: null, meetingSeconds: options.meetingSeconds,
    votes: {}, calledBy: null, ejected: null,
    inbox: Object.fromEntries(ids.map(id => [id, []])), msgSeq: 0,
    gains: Object.fromEntries(ids.map(id => [id, 0])),
    result: null,
  };
  return [{ type: 'sfx', name: 'creak' }, say('Systems failing. All hands, check your role. Trust no one.')];
}

function gain(match, id, pts) {
  match.game.gains[id] += pts;
  match.players.find(p => p.id === id).score += pts;
}

function message(g, id, text, label) {
  g.inbox[id].push({ id: ++g.msgSeq, label, text, urgent: false });
}

// Crew keep their hands between shifts (saving a 5 is a choice). Saboteurs
// get two cover cards plus one sabotage card when it has recharged. The dead
// play weaker ghost cards.
function dealHands(g, rng) {
  for (const id of Object.keys(g.roles)) {
    const alive = g.alive.includes(id);
    if (!alive) {
      g.hands[id] = Array.from({ length: 2 }, () => (isSab(g, id) && rng() < 0.6 ? -randInt(1, 3, rng) : randInt(1, 3, rng)));
    } else if (isSab(g, id)) {
      const hand = [randInt(1, 3, rng), randInt(1, 3, rng)];
      if (g.sabReady[id]) hand.push(-randInt(3, 6, rng));
      else hand.push(randInt(1, 3, rng));
      g.hands[id] = shuffle(hand, rng);
    } else {
      while (g.hands[id].length < 3) g.hands[id].push(randInt(1, 5, rng));
    }
  }
}

// Repairs get harder the more crew there are per saboteur, so a lopsided
// ship stays tense. Tuned by the simulation in test.js.
export function repairTarget(g) {
  const ratio = crewAlive(g).length / Math.max(1, sabsAlive(g).length);
  return Math.round((TARGET_BASE + TARGET_PER_RATIO * ratio) * g.alive.length + 1.5 * g.dead.length);
}
const TARGET_BASE = 2.0;
const TARGET_PER_RATIO = 0.2;

function startShift(match, { rng }) {
  const g = match.game;
  g.shift += 1;
  g.phase = 'shift';
  g.system = g.systemOrder.find(s => !g.repaired.includes(s));
  g.target = repairTarget(g);
  // Lockdown: once the crew are down to twice the saboteurs or fewer, no more kills;
  // the saboteurs must win by wrecking the hull or fooling the vote.
  g.lockdown = crewAlive(g).length <= 2 * sabsAlive(g).length;
  g.killsOn = !(match.options.firstShift === 'calm' && g.shift === 1) && !g.lockdown;
  // Badly outnumbered saboteurs go into a frenzy and kill twice.
  g.frenzy = g.killsOn && crewAlive(g).length >= 4 * sabsAlive(g).length;
  Object.assign(g, { locks: {}, report: null, votes: {}, calledBy: null, ejected: null });
  dealHands(g, rng);
  return [
    { type: 'ambience', on: true },
    { type: 'sfx', name: 'twist' },
    say(`Shift ${g.shift}. The ${g.system} is failing. It needs ${g.target} power. Everyone, play a card.`),
  ];
}

const validKill = (g, k) => k === 'none' || (g.alive.includes(k) && !isSab(g, k));

function lock(match, pid, a, rng) {
  const g = match.game;
  const hand = g.hands[pid];
  if (g.phase !== 'shift' || pid in g.locks || !Number.isInteger(a.card) || a.card < 0 || a.card >= hand.length) return;
  const alive = g.alive.includes(pid);
  const role = g.roles[pid];
  const entry = { value: hand[a.card], kill: 'none', kill2: 'none', shield: null, monitor: null };
  if (alive && role === 'saboteur' && g.killsOn) {
    if (!validKill(g, a.kill)) return;
    entry.kill = a.kill;
    if (g.frenzy) {
      const second = a.kill2 ?? 'none';
      if (!validKill(g, second) || (second !== 'none' && second === a.kill)) return;
      entry.kill2 = second;
    }
  }
  if (alive && role === 'medic') {
    if (!g.alive.includes(a.shield) || a.shield === g.lastShield) return;
    entry.shield = a.shield;
  }
  if (alive && role === 'engineer') {
    const pair = Array.isArray(a.monitor) ? a.monitor : [];
    if (pair.length !== 2 || pair[0] === pair[1] || pair.some(id => !(id in g.roles) || id === pid)) return;
    entry.monitor = pair;
  }
  hand.splice(a.card, 1);
  if (alive && role === 'saboteur') g.sabReady[pid] = entry.value >= 0; // sabotage recharges after a clean shift
  g.locks[pid] = entry;
  const everyone = Object.keys(g.roles);
  return everyone.every(id => id in g.locks) ? resolveShift(match, rng) : [{ type: 'sfx', name: 'tap' }];
}

function resolveShift(match, rng) {
  const g = match.game;
  const values = Object.values(g.locks).map(l => l.value);
  const total = values.reduce((t, v) => t + v, 0);
  const ok = total >= g.target;
  const bonus = ok && total >= g.target + 6 && g.hull < g.hullMax;
  let hullDelta = 0;
  if (ok) {
    g.repaired.push(g.system);
    if (bonus) { g.hull += 1; hullDelta = 1; }
  } else {
    g.hull = Math.max(0, g.hull - 2);
    hullDelta = -2;
  }

  // The living saboteurs' most-chosen target dies (two targets in a frenzy),
  // unless the Medic shielded them.
  const chosen = [];
  if (g.killsOn) {
    const counts = {};
    for (const id of sabsAlive(g)) {
      for (const k of [g.locks[id]?.kill, g.locks[id]?.kill2]) {
        if (k && k !== 'none' && g.alive.includes(k)) counts[k] = (counts[k] ?? 0) + 1;
      }
    }
    for (let i = 0; i < (g.frenzy ? 2 : 1); i++) {
      const top = Math.max(0, ...Object.values(counts));
      if (!top) break;
      const k = pick(Object.keys(counts).filter(t => counts[t] === top), rng);
      chosen.push(k);
      delete counts[k];
    }
  }
  const medic = g.alive.find(id => g.roles[id] === 'medic');
  const shield = medic ? g.locks[medic]?.shield ?? null : null;
  const saved = chosen.includes(shield);
  if (saved) gain(match, medic, SCORE.save);
  const victims = chosen.filter(id => id !== shield);
  for (const id of victims) {
    g.alive = g.alive.filter(x => x !== id);
    g.dead.push({ id, how: 'killed', when: g.shift });
  }
  g.lastShield = shield;

  // The Engineer watched two players: both cards, but not who played which.
  // Only a living Engineer can set a monitor, so this also covers one killed tonight.
  const engineer = Object.keys(g.roles).find(id => g.roles[id] === 'engineer' && g.locks[id]?.monitor);
  if (engineer) {
    const [a, b] = g.locks[engineer].monitor;
    const seen = shuffle([g.locks[a]?.value, g.locks[b]?.value].filter(v => v != null), rng).map(v => `${v > 0 ? '+' : ''}${v}`);
    message(g, engineer, `You watched ${nameOf(match, a)} and ${nameOf(match, b)}. Their cards: ${seen.join(' and ') || 'nothing'} (you can’t tell whose is whose).`, 'Engineer’s log');
  }

  const victim = victims[0] ?? null;
  g.report = { system: g.system, cards: shuffle(values, rng), total, target: g.target, ok, bonus, hullDelta, victims, saved };
  g.phase = 'report';
  const events = [{ type: 'ambience', on: false }, { type: 'suspense', text: 'Reading the logs…', ms: 2200 }];
  events.push({ type: 'sfx', name: ok ? 'chime' : 'buzz' });
  let line = ok ? `The ${g.system} is back online.` : `The ${g.system} repair failed. Hull damage!`;
  if (values.some(v => v < 0)) line += ` ${values.filter(v => v < 0).length} sabotage ${values.filter(v => v < 0).length === 1 ? 'card was' : 'cards were'} found in the repair.`;
  if (victim) {
    events.push({ type: 'sfx', name: 'scream' });
    line += victims.length > 1 ? ` Two bodies were found: ${victims.map(id => nameOf(match, id)).join(' and ')}.` : ` And ${nameOf(match, victim)} was found dead.`;
  }
  if (saved) line += ' Someone was attacked, but the Medic saved them.';
  events.push(say(line));

  if (g.hull <= 0) return [...events, ...finish(match, 'saboteurs', 'The hull broke apart. Nobody made it home.')];
  if (g.repaired.length >= REPAIRS_TO_WIN) return [...events, ...finish(match, 'crew', 'The ship is repaired and limping home.')];
  if (sabsAlive(g).length >= crewAlive(g).length) return [...events, ...finish(match, 'saboteurs', 'The saboteurs now equal the crew.')];
  return events;
}

function startMeeting(match, now) {
  const g = match.game;
  g.phase = 'meeting';
  g.meetingEndsAt = now + g.meetingSeconds * 1000;
  return [{ type: 'sfx', name: 'chime' }, say('Emergency meeting. Who do you trust?')];
}

function callVote(match, by) {
  const g = match.game;
  if (g.phase !== 'meeting') return;
  g.phase = 'vote';
  g.calledBy = by;
  return [
    { type: 'sfx', name: 'buzz' },
    { type: 'flash', text: by === 'TIME' ? 'Time’s up' : by === 'BUZZER' ? 'BUZZER!' : by === 'HOST' ? 'Vote!' : `${by} calls the vote`, tone: 'red' },
    say('Vote. Who goes out of the airlock?'),
  ];
}

function resolveVote(match, rng) {
  const g = match.game;
  if (g.phase !== 'vote') return;
  const counts = {};
  for (const t of Object.values(g.votes)) counts[t] = (counts[t] ?? 0) + 1;
  const skip = counts.skip ?? 0;
  const ranked = Object.entries(counts).filter(([t]) => t !== 'skip').sort((a, b) => b[1] - a[1]);
  const clear = ranked[0] && ranked[0][1] > skip && !(ranked[1] && ranked[1][1] === ranked[0][1]);
  const events = [{ type: 'suspense', text: 'Cycling the airlock…', ms: 2400 }];
  g.phase = 'ejected';
  if (!clear) {
    g.ejected = { id: null, note: !ranked.length || skip >= ranked[0][1] ? 'skip' : 'tie', tally: counts };
    return [...events, say('Nobody was ejected.')];
  }
  const id = ranked[0][0];
  const sab = isSab(g, id);
  g.alive = g.alive.filter(x => x !== id);
  g.dead.push({ id, how: 'ejected', when: g.shift });
  g.ejected = { id, role: match.options.reveal ? g.roles[id] : null, tally: counts };
  if (sab) for (const [voter, target] of Object.entries(g.votes)) if (target === id && !isSab(g, voter)) gain(match, voter, SCORE.sharpVote);
  const who = nameOf(match, id);
  events.push({ type: 'sfx', name: 'whisper' }, say(match.options.reveal ? `${who} was ejected. ${who} was ${sab ? 'a Saboteur' : 'not a Saboteur'}.` : `${who} was ejected into the void.`));
  if (!sabsAlive(g).length) return [...events, ...finish(match, 'crew', 'Every saboteur is gone.')];
  if (sabsAlive(g).length >= crewAlive(g).length) return [...events, ...finish(match, 'saboteurs', 'The saboteurs now equal the crew.')];
  return events;
}

function finish(match, winner, reason) {
  const g = match.game;
  g.phase = 'over';
  for (const p of match.players) {
    const sab = isSab(g, p.id);
    if (winner === 'crew' && !sab) gain(match, p.id, SCORE.crewWin + (g.alive.includes(p.id) ? SCORE.survivor : 0));
    if (winner === 'saboteurs' && sab) gain(match, p.id, SCORE.sabWin);
  }
  g.result = { winner, reason };
  return [
    { type: 'ambience', on: false },
    { type: 'sfx', name: winner === 'crew' ? 'win' : 'lose' },
    say(winner === 'crew' ? `The crew wins. ${reason}` : `The saboteurs win. ${reason}`),
  ];
}

export function act(match, pid, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a || !(pid in g.roles)) return;
  const alive = g.alive.includes(pid);
  switch (a.type) {
    case 'seen':
      if (g.phase !== 'brief' || g.seen.includes(pid)) return;
      g.seen.push(pid);
      return Object.keys(g.roles).every(id => g.seen.includes(id)) ? startShift(match, { rng }) : [];
    case 'ack':
      g.inbox[pid] = g.inbox[pid].filter(m => m.id !== a.id);
      return [];
    case 'lock':
      return lock(match, pid, a, rng);
    case 'call':
      return alive ? callVote(match, nameOf(match, pid)) : undefined;
    case 'vote': {
      const ok = a.target === 'skip' || (g.alive.includes(a.target) && a.target !== pid);
      if (g.phase !== 'vote' || !alive || !ok || pid in g.votes) return;
      g.votes[pid] = a.target;
      return g.alive.every(id => id in g.votes) ? resolveVote(match, rng) : [];
    }
  }
}

export function hostAct(match, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a) return;
  switch (a.type) {
    case 'skipBrief': return g.phase === 'brief' ? startShift(match, { rng }) : undefined;
    case 'resolveShift': return g.phase === 'shift' ? resolveShift(match, rng) : undefined;
    case 'continue':
      if (g.phase === 'report') return startMeeting(match, now);
      if (g.phase === 'ejected') return startShift(match, { rng });
      return;
    case 'call': return callVote(match, 'HOST');
    case 'buzzer': return callVote(match, 'BUZZER');
    case 'count': return resolveVote(match, rng);
  }
}

export function tick(match, { now = Date.now() } = {}) {
  const g = match.game;
  if (g?.phase === 'meeting' && now >= g.meetingEndsAt) return callVote(match, 'TIME');
  return null;
}

export function pending(match) {
  const g = match.game;
  if (!g) return [];
  const everyone = Object.keys(g.roles);
  if (g.phase === 'brief') return everyone.filter(id => !g.seen.includes(id));
  if (g.phase === 'shift') return everyone.filter(id => !(id in g.locks));
  if (g.phase === 'vote') return g.alive.filter(id => !(id in g.votes));
  return [];
}

// Saboteurs plot in their own channel; the dead talk among themselves.
export function chatChannels(match, pid) {
  const g = match.game;
  if (!g || g.phase === 'over' || !(pid in g.roles)) return [];
  const channels = [];
  if (isSab(g, pid) && g.alive.includes(pid) && sabsAlive(g).length >= 2) {
    channels.push({ id: 'saboteurs', label: 'Saboteurs', tone: 'bad', quick: ['Who do we kill?', 'I’ll sabotage this shift', 'You sabotage, I’ll cover', 'Vote with me', 'Lie low'] });
  }
  if (!g.alive.includes(pid)) {
    channels.push({ id: 'ghosts', label: 'Ghosts', tone: 'ghost', quick: ['It was them!', 'I knew it', 'Keep repairing!', 'Boo 👻'] });
  }
  return channels;
}

function common(match) {
  const g = match.game;
  return {
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    phase: g.phase, gameNo: g.no, shift: g.shift,
    hull: g.hull, hullMax: g.hullMax, repaired: g.repaired, systemOrder: g.systemOrder, needed: REPAIRS_TO_WIN,
    system: g.system, target: g.target, killsOn: g.killsOn, frenzy: g.frenzy,
    alive: g.alive,
    dead: g.dead.map(d => ({ id: d.id, how: d.how, role: d.how === 'ejected' && match.options.reveal ? g.roles[d.id] : null })),
    sabsLeft: match.options.reveal ? sabsAlive(g).length : null,
    report: ['report', 'meeting', 'vote', 'ejected', 'over'].includes(g.phase) ? g.report : null,
    meetingEndsAt: g.meetingEndsAt, meetingSeconds: g.meetingSeconds,
    ejected: g.phase === 'ejected' || g.phase === 'over' ? g.ejected : null,
  };
}

function overInfo(match, v) {
  const g = match.game;
  if (g.phase === 'over') Object.assign(v, { result: g.result, roles: g.roles, gains: g.gains });
  return v;
}

export function publicView(match) {
  const g = match.game;
  const v = common(match);
  v.seen = g.seen.length;
  v.total = Object.keys(g.roles).length;
  v.locked = g.phase === 'shift' ? Object.keys(g.locks).length : 0;
  v.voted = g.phase === 'vote' ? Object.keys(g.votes) : [];
  v.handoffLabel = { brief: 'Your secret role', shift: 'Your shift', vote: 'Secret vote' }[g.phase] ?? 'Secret message';
  return overInfo(match, v);
}

export function playerView(match, pid) {
  const g = match.game;
  const role = g.roles[pid];
  const alive = g.alive.includes(pid);
  const v = common(match);
  const mates = isSab(g, pid) ? Object.keys(g.roles).filter(id => id !== pid && isSab(g, id)) : [];
  Object.assign(v, { isAlive: alive, role: { key: role, ...ROLE_INFO[role], mates }, inbox: g.inbox[pid] });
  if (g.phase === 'brief') {
    v.seen = g.seen.includes(pid);
    if (v.seen) Object.assign(v, { seenCount: g.seen.length, total: Object.keys(g.roles).length });
  }
  if (g.phase === 'shift') {
    v.hand = g.hands[pid];
    v.myLock = g.locks[pid] ?? null;
    if (v.myLock) Object.assign(v, { lockedCount: Object.keys(g.locks).length, total: Object.keys(g.roles).length });
    if (alive && role === 'saboteur' && g.killsOn) {
      v.mateKills = Object.fromEntries(mates.filter(id => g.alive.includes(id)).map(id => [id, g.locks[id] ? [g.locks[id].kill, g.locks[id].kill2].filter(k => k !== 'none') : null]));
    }
    if (alive && role === 'medic') v.lastShield = g.lastShield;
  }
  if (g.phase === 'vote') {
    v.myVote = g.votes[pid] ?? null;
    if (v.myVote) Object.assign(v, { votedCount: Object.keys(g.votes).length, voters: g.alive.length });
  }
  return overInfo(match, v);
}

// Tips for the waiting screens.
export const tips = [
  'Every negative card in a repair came from a saboteur. Count them.',
  'Saboteurs’ cards recharge every other shift: a clean shift doesn’t mean a clean crew.',
  'When in doubt, skip the vote. Ejecting crew is exactly what the saboteurs want.',
  'The Engineer sees two players’ cards, but not who played which. Share what you saw, carefully.',
  'The dead still play a card each shift, so a ghost can still save the ship.',
];
