// NOUJUDDHO (নৌযুদ্ধ) rules. Two fleets hide in the Bay of Bengal, then take
// turns firing at squares. A cyclone is forecast along one of four rows; at
// round 6 it makes landfall on one of them, on both seas: every ship square in
// that row is hit, and the lightning shows the enemy every ship square in the
// two rows beside it. Sink the whole enemy fleet first.
//
//   place (each side hides its fleet) -> fire -> fire -> ... -> over
// Pure state changes, no DOM, no network. Created by S.A.D.A.T.
import { random, shuffle } from '../../platform/web/fair.js';
import { bnDigits } from '../../platform/web/i18n.js';

export const meta = {
  id: 'noujuddho',
  title: 'NOUJUDDHO',
  titleBn: 'নৌযুদ্ধ',
  tagline: 'Hide your fleet, hunt theirs, and watch the cyclone coming.',
  taglineBn: 'বহর লুকাও, শত্রুকে খোঁজো, আর ঘূর্ণিঝড়ের দিকে চোখ রাখো।',
  minPlayers: 2,
  maxPlayers: 12,
  theme: 'noujuddho',
  bangla: true,
};

export const SIZE = 8;
export const ROWS = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ'];
export const SHIPS = [
  { id: 'padma', bn: 'পদ্মা', en: 'Padma', len: 4 },
  { id: 'meghna', bn: 'মেঘনা', en: 'Meghna', len: 3 },
  { id: 'jamuna', bn: 'যমুনা', en: 'Jamuna', len: 3 },
  { id: 'karnaphuli', bn: 'কর্ণফুলী', en: 'Karnaphuli', len: 2 },
  { id: 'teesta', bn: 'তিস্তা', en: 'Teesta', len: 2 },
];
export const ISLANDS = [{ bn: 'সেন্ট মার্টিন', en: 'Saint Martin' }, { bn: 'কুতুবদিয়া', en: 'Kutubdia' }, { bn: 'সন্দ্বীপ', en: 'Sandwip' }];
export const TEAMS = [{ bn: 'লাল বহর', en: 'Red Fleet' }, { bn: 'নীল বহর', en: 'Blue Fleet' }];

export const options = [
  { key: 'landfall', label: { bn: 'ঘূর্ণিঝড় আঘাত হানবে', en: 'Cyclone landfall' }, type: 'seg', choices: [[6, { bn: '৬ নম্বর পালায়', en: 'Round 6' }], [9, { bn: '৯ নম্বর পালায়', en: 'Round 9' }], [0, { bn: 'ঘূর্ণিঝড় নেই', en: 'No cyclone' }]] },
  { key: 'again', label: { bn: 'আঘাত লাগলে', en: 'After a hit' }, type: 'seg', choices: [['no', { bn: 'পালা বদল', en: 'Turn passes' }], ['yes', { bn: 'আবার গোলা', en: 'Fire again' }]], hint: { bn: 'ক্লাসিক নিয়মে আঘাত লাগলে একই ক্যাপ্টেন আবার ছোড়ে, যতক্ষণ না জলে পড়ে।', en: 'The classic rule: a hit lets the same captain fire again, until a miss.' } },
  { key: 'reveal', label: { bn: 'ডোবা জাহাজ', en: 'Sunk ships' }, type: 'seg', choices: [['shape', { bn: 'পুরো আকার দেখাও', en: 'Show the whole shape' }], ['hits', { bn: 'শুধু লাগা ঘর', en: 'Only the hit squares' }]] },
];
export const defaultOptions = () => ({ landfall: 6, reveal: 'shape', again: 'no' });
export const SCORE = { win: 1 };

const T = (bn, en) => ({ bn, en });
const key = (r, c) => `${r},${c}`;
const cellName = (r, c) => T(`${ROWS[r]}${bnDigits(c + 1)}`, `${'ABCDEFGH'[r]}${c + 1}`);
const nm = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const say = (g, clip, core = false) => { const first = core && !g.said[clip]; if (core) g.said[clip] = true; return { type: 'say', clip, core: first }; };
const sfx = name => ({ type: 'sfx', name });

// ---------------------------------------------------------------------------
// Ships and seas
// ---------------------------------------------------------------------------
export const shipCells = ({ r, c, dir }, len) => Array.from({ length: len }, (_, i) => (dir === 'down' ? [r + i, c] : [r, c + i]));

// A fleet is valid when every ship is on the sea, off the islands, and apart.
export function validFleet(ships, islands) {
  if (!Array.isArray(ships) || ships.length !== SHIPS.length) return null;
  const used = new Set(islands.map(([r, c]) => key(r, c)));
  const out = [];
  for (const def of SHIPS) {
    const s = ships.find(x => x?.id === def.id);
    if (!s || !Number.isInteger(s.r) || !Number.isInteger(s.c) || !['right', 'down'].includes(s.dir)) return null;
    const cells = shipCells(s, def.len);
    for (const [r, c] of cells) {
      if (r < 0 || c < 0 || r >= SIZE || c >= SIZE || used.has(key(r, c))) return null;
      used.add(key(r, c));
    }
    out.push({ id: def.id, len: def.len, cells });
  }
  return out;
}

export function randomFleet(islands, rng = random) {
  for (;;) {
    const ships = [];
    const used = new Set(islands.map(([r, c]) => key(r, c)));
    let ok = true;
    for (const def of SHIPS) {
      let placed = false;
      for (let t = 0; t < 200 && !placed; t++) {
        const dir = rng() < 0.5 ? 'right' : 'down';
        const r = Math.floor(rng() * (dir === 'down' ? SIZE - def.len + 1 : SIZE));
        const c = Math.floor(rng() * (dir === 'right' ? SIZE - def.len + 1 : SIZE));
        const cells = shipCells({ r, c, dir }, def.len);
        if (cells.some(([a, b]) => used.has(key(a, b)))) continue;
        cells.forEach(([a, b]) => used.add(key(a, b)));
        ships.push({ id: def.id, r, c, dir });
        placed = true;
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return ships;
  }
}

// ---------------------------------------------------------------------------
// Match and game
// ---------------------------------------------------------------------------
export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...defaultOptions(), ...options },
    carry: { ...(carry ?? {}) },
    game: null,
    gameNo: 0,
  };
}

export function startGame(match, { rng = random } = {}) {
  match.gameNo += 1;
  // Two sides as even as possible, mixed up each game.
  const ids = shuffle(match.players.map(p => p.id), rng);
  const teams = [0, 1].map(t => ({
    members: ids.filter((_, i) => i % 2 === t), captain: 0, fleet: null, shots: {}, spotted: [], sunk: [],
  }));
  // Three islands, the same on both seas, never in a corner.
  const islands = [];
  while (islands.length < 3) {
    const r = 1 + Math.floor(rng() * (SIZE - 2)), c = 1 + Math.floor(rng() * (SIZE - 2));
    if (!islands.some(([a, b]) => Math.abs(a - r) + Math.abs(b - c) < 3)) islands.push([r, c]);
  }
  // The forecast: four rows the cyclone may cross; one of them is where it lands.
  const forecast = shuffle([...Array(SIZE).keys()], rng).slice(0, 4).sort((a, b) => a - b);
  const first = Math.floor(rng() * 2);
  const g = {
    phase: 'place', teams, islands, forecast, landfallRow: forecast[Math.floor(rng() * 4)],
    landfallRound: match.options.landfall, landed: false,
    turn: 0, first: 0, round: 1, hits: {}, last: null, winner: null, log: [], seq: 0, said: {},
  };
  g.turn = g.first = first;
  match.game = g;
  log(g, T('দুই বহর বঙ্গোপসাগরে। জাহাজ লুকাও!', 'Two fleets in the Bay of Bengal. Hide your ships!'));
  return [say(g, 'tide-stations', true), sfx('drum')];
}

function log(g, t, extra = {}) {
  g.log.push({ seq: ++g.seq, ...t, ...extra });
  if (g.log.length > 40) g.log.splice(0, g.log.length - 40);
}

export const teamOf = (g, pid) => g.teams.findIndex(t => t.members.includes(pid));
const captainOf = (g, t) => g.teams[t].members[g.teams[t].captain % g.teams[t].members.length];

export function pending(match) {
  const g = match.game;
  if (!g || g.phase === 'over') return [];
  if (g.phase === 'place') return g.teams.filter(t => !t.fleet).map(t => t.members[0]);
  return [captainOf(g, g.turn)];
}

// ---------------------------------------------------------------------------
// Shots, sinking, the cyclone
// ---------------------------------------------------------------------------
const shipAt = (team, r, c) => team.fleet.find(s => s.cells.some(([a, b]) => a === r && b === c));
const isSunk = (team, ship) => ship.cells.every(([r, c]) => team.shots[key(r, c)] === 'hit');
const afloat = team => team.fleet.filter(s => !team.sunk.includes(s.id));

function checkSinks(match, t, events) {
  const g = match.game;
  const team = g.teams[t];
  for (const ship of team.fleet) {
    if (team.sunk.includes(ship.id) || !isSunk(team, ship)) continue;
    team.sunk.push(ship.id);
    const def = SHIPS.find(s => s.id === ship.id);
    log(g, T(`${TEAMS[t].bn}-এর ${def.bn} ডুবে গেল!`, `${TEAMS[t].en}’s ${def.en} goes down!`), { kind: 'sunk' });
    events.push(ship.id === 'padma' ? say(g, 'hit', true) : say(g, 'kit-bravo'), sfx('fall'), { type: 'flash', text: T(`${def.bn} ডুবল!`, `${def.en} sunk!`), tone: 'red' });
  }
}

function checkWin(match, events) {
  const g = match.game;
  const dead = g.teams.map(t => afloat(t).length === 0);
  if (!dead[0] && !dead[1]) return false;
  g.phase = 'over';
  g.winner = dead[0] && dead[1] ? 'draw' : dead[0] ? 1 : 0;
  if (g.winner !== 'draw') for (const id of g.teams[g.winner].members) match.players.find(p => p.id === id).score += SCORE.win;
  log(g, g.winner === 'draw'
    ? T('দুই বহরই সাগরের তলায়। কেউ জিতল না!', 'Both fleets lie on the seabed. Nobody wins!')
    : T(`${TEAMS[g.winner].bn} জিতল! সাগর তাদের।`, `${TEAMS[g.winner].en} wins! The sea is theirs.`), { kind: 'win' });
  events.push(sfx('win'), say(g, 'kit-laugh-evil'), { type: 'flash', text: g.winner === 'draw' ? T('কেউ জিতল না', 'A draw') : T(`${TEAMS[g.winner].bn} জিতল!`, `${TEAMS[g.winner].en} wins!`), tone: 'gold' });
  return true;
}

// Landfall: every ship square in the row is hit; lightning shows the rows beside it.
function landfall(match, events) {
  const g = match.game;
  g.landed = true;
  const row = g.landfallRow;
  log(g, T(`ঘূর্ণিঝড় আঘাত হানল সারি ${ROWS[row]}-তে! বিদ্যুতের আলোয় পাশের সারির জাহাজ দেখা যাচ্ছে।`, `The cyclone makes landfall on row ${'ABCDEFGH'[row]}! Lightning shows the ships in the rows beside it.`), { kind: 'cyclone' });
  events.push(say(g, 'cyclone', true), sfx('thunder'), { type: 'flash', text: T('ঘূর্ণিঝড়!', 'CYCLONE!'), tone: 'violet' }, { type: 'vibrate', pattern: [300, 100, 300] });
  g.teams.forEach((team, t) => {
    for (const ship of team.fleet) for (const [r, c] of ship.cells) {
      if (r === row) team.shots[key(r, c)] = 'hit';
      else if (Math.abs(r - row) === 1 && !team.shots[key(r, c)] && !team.spotted.includes(key(r, c))) team.spotted.push(key(r, c));
    }
    checkSinks(match, t, events);
  });
  checkWin(match, events);
}

export function act(match, pid, a, { rng = random } = {}) {
  const g = match.game;
  if (!g || g.phase === 'over' || !a || typeof a !== 'object') return null;
  const t = teamOf(g, pid);
  if (t < 0) return null;
  const events = [];

  if (g.phase === 'place') {
    if (a.type !== 'fleet' || g.teams[t].fleet) return null;
    const fleet = validFleet(a.ships, g.islands);
    if (!fleet) return null;
    g.teams[t].fleet = fleet;
    log(g, T(`${TEAMS[t].bn} জাহাজ লুকিয়ে ফেলেছে।`, `${TEAMS[t].en} has hidden its ships.`));
    events.push(sfx('snap'));
    if (g.teams.every(x => x.fleet)) {
      g.phase = 'fire';
      log(g, T(`যুদ্ধ শুরু! প্রথমে গোলা ছুড়বে ${TEAMS[g.turn].bn}।`, `Battle begins! ${TEAMS[g.turn].en} fires first.`));
      events.push(sfx('reveal'));
    }
    return events;
  }

  // Fire: only the side whose turn it is, and only its captain this shot.
  if (a.type !== 'fire' || t !== g.turn || captainOf(g, t) !== pid) return null;
  const r = Number(a.r), c = Number(a.c);
  const enemy = g.teams[1 - t];
  if (!(r >= 0 && r < SIZE && c >= 0 && c < SIZE) || enemy.shots[key(r, c)] || g.islands.some(([x, y]) => x === r && y === c)) return null;
  const ship = shipAt(enemy, r, c);
  enemy.shots[key(r, c)] = ship ? 'hit' : 'miss';
  enemy.spotted = enemy.spotted.filter(k => k !== key(r, c));
  g.last = { team: t, by: pid, r, c, hit: Boolean(ship) };
  log(g, ship
    ? T(`${nm(match, pid)} গোলা ছুড়ল ${cellName(r, c).bn}-তে: আঘাত!`, `${nm(match, pid)} fires at ${cellName(r, c).en}: a hit!`)
    : T(`${nm(match, pid)} গোলা ছুড়ল ${cellName(r, c).bn}-তে: শুধু জল।`, `${nm(match, pid)} fires at ${cellName(r, c).en}: just water.`), { kind: ship ? 'hit' : 'miss' });
  if (ship) g.hits[pid] = (g.hits[pid] ?? 0) + 1;
  events.push({ type: 'suspense', text: T('গোলা ছুটছে…', 'Shell away…'), ms: 900 }, sfx(ship ? 'hit' : 'tap'), ship ? say(g, 'kit-gasp') : say(g, 'tide-miss'));
  if (ship) events.push({ type: 'flash', text: T('আঘাত!', 'HIT!'), tone: 'red' }, { type: 'vibrate', pattern: [120, 60, 120], to: enemy.members });
  checkSinks(match, 1 - t, events);
  if (checkWin(match, events)) return events;
  // A hit fires again, if the table plays that way: same captain, same side.
  if (ship && match.options.again === 'yes') { log(g, T('আবার গোলা!', 'Fire again!')); return events; }
  // Next side; the captaincy moves on so everyone gets to call a shot.
  g.teams[t].captain += 1;
  g.turn = 1 - t;
  // A round is one shot from each side; the cyclone comes at the start of its round.
  if (t !== g.first) {
    g.round += 1;
    if (!g.landed && g.landfallRound && g.round >= g.landfallRound) landfall(match, events);
  }
  return events;
}

export const hostAct = () => null;
export const tick = () => null;

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------
// What anyone may see of a sea: shots, lightning sightings, and sunk ships.
function seaPublic(match, t) {
  const g = match.game;
  const team = g.teams[t];
  const sunk = team.fleet ? team.fleet.filter(s => team.sunk.includes(s.id)) : [];
  return {
    shots: { ...team.shots }, spotted: [...team.spotted],
    sunk: sunk.map(s => ({ id: s.id, cells: match.options.reveal === 'shape' ? s.cells : s.cells.filter(([r, c]) => team.shots[key(r, c)]) })),
    left: team.fleet ? afloat(team).length : SHIPS.length,
  };
}

export function publicView(match) {
  const g = match.game;
  return {
    phase: g.phase, round: g.round, turn: g.turn, landfallRound: g.landfallRound, landed: g.landed,
    forecast: g.forecast, landfallRow: g.landed ? g.landfallRow : null, islands: g.islands,
    teams: g.teams.map((team, t) => ({ members: team.members, captain: captainOf(g, t), placed: Boolean(team.fleet), sea: seaPublic(match, t) })),
    last: g.last, winner: g.winner, log: g.log.slice(-8), gameNo: match.gameNo,
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    fleets: g.phase === 'over' ? g.teams.map(team => team.fleet) : null,
    handoffLabel: g.phase === 'place' ? T('তোমার বহর লুকাও', 'Hide your fleet') : T('গোলা ছোড়ার পালা', 'Your shot'),
  };
}

export function playerView(match, pid) {
  const g = match.game;
  const view = publicView(match);
  const t = teamOf(g, pid);
  if (t < 0) return view;
  return {
    ...view,
    me: {
      id: pid, team: t, fleet: g.teams[t].fleet, captain: g.phase === 'fire' && g.turn === t && captainOf(g, t) === pid,
      place: g.phase === 'place' && !g.teams[t].fleet,
    },
  };
}

// The TV recap: the sharpest shooter.
export function recap(match) {
  const g = match.game;
  if (!g || g.phase !== 'over') return [];
  const best = Object.entries(g.hits).sort((a, b) => b[1] - a[1])[0];
  return best ? [{ title: 'সেরা গোলন্দাজ · SHARPEST GUNNER', name: nm(match, best[0]), line: `${best[1]} hits` }] : [];
}

export const _internal = { captainOf, afloat };

// Tips for the waiting screens.
export const tips = [
  { bn: 'আবহাওয়া বার্তার চারটে সারির একটায় ঝড় নামবে। ওখানে লুকাবে, নাকি শত্রু যেখানে আগে খুঁজবে সেখানে?', en: 'The cyclone hits one of the four forecast rows. Hide there, or where the enemy searches first?' },
  { bn: 'বিদ্যুতের আলো ঝড়ের সারির দুই পাশের জাহাজ দেখিয়ে দেয়।', en: 'The lightning shows ships in the rows beside the storm.' },
  { bn: 'একটা আঘাত পেলে তার চারপাশে খোঁজো: জাহাজ সোজা লম্বা।', en: 'After a hit, search around it: ships lie in straight lines.' },
  { bn: 'দ্বীপে জাহাজ থাকে না; দ্বীপের গা ঘেঁষে লুকানো যায়।', en: 'No ship sits on an island, but one can hide right beside it.' },
];

// A practice bot: hides its fleet at random, then hunts: next to a hit, then a
// lit-up square, then anywhere.
export function bot(match, pid, rng = random) {
  const g = match.game;
  if (!g || g.phase === 'over') return null;
  const t = teamOf(g, pid);
  if (t < 0) return null;
  if (g.phase === 'place') return !g.teams[t].fleet && g.teams[t].members[0] === pid ? { type: 'fleet', ships: randomFleet(g.islands, rng) } : null;
  if (g.turn !== t || captainOf(g, t) !== pid) return null;
  const enemy = g.teams[1 - t];
  const isle = new Set(g.islands.map(([r, c]) => key(r, c)));
  const free = (r, c) => r >= 0 && c >= 0 && r < SIZE && c < SIZE && !enemy.shots[key(r, c)] && !isle.has(key(r, c));
  const sunk = new Set(enemy.fleet.filter(s => enemy.sunk.includes(s.id)).flatMap(s => s.cells.map(([r, c]) => key(r, c))));
  for (const k of Object.keys(enemy.shots)) {
    if (enemy.shots[k] !== 'hit' || sunk.has(k)) continue;
    const [r, c] = k.split(',').map(Number);
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (free(r + dr, c + dc)) return { type: 'fire', r: r + dr, c: c + dc };
  }
  const lit = enemy.spotted.map(k => k.split(',').map(Number)).find(([r, c]) => free(r, c));
  if (lit) return { type: 'fire', r: lit[0], c: lit[1] };
  for (;;) { const r = Math.floor(rng() * SIZE), c = Math.floor(rng() * SIZE); if (free(r, c)) return { type: 'fire', r, c }; }
}
