// BONRAJ rules. Draft a team of three elemental beasts, then battle:
// each exchange both tamers secretly pick which beast fights and what it does.
// Beasts earn XP and evolve. Three tournament rounds, then a grand final
// everyone else bets on.
//
//   draft -> battle -> standings -> battle -> ... -> final -> over
// Pure state changes, no DOM, no network.
import { random, pick, shuffle } from '../../platform/web/fair.js';

export const meta = {
  id: 'bonraj',
  title: 'BONRAJ',
  titleBn: 'বনরাজ',
  tagline: 'Tame. Evolve. Battle. Only one tamer takes the crown.',
  minPlayers: 2,
  maxPlayers: 8,
  theme: 'beast',
};

export const options = [
  { key: 'rounds', label: 'Tournament rounds', type: 'seg', choices: [[2, '2'], [3, '3'], [4, '4']], hint: 'Then the top two meet in a grand final (3+ players).' },
  { key: 'wildLevel', label: 'Wild beasts', type: 'seg', choices: [['tame', 'Tame'], ['feral', 'Feral']], hint: 'With an odd number of tamers, someone fights a wild team each round. Feral ones hit harder.' },
];

export const defaultOptions = () => ({ rounds: 3, wildLevel: 'tame' });

export const SCORE = { win: 3, draw: 1, ko: 1, champion: 5, bet: 2 };
export const MAX_EXCHANGES = 15;
export const EVOLVE_AT = 3;

export const ELEMENTS = {
  ember: { name: 'Ember', icon: '🔥' },
  frost: { name: 'Frost', icon: '❄️' },
  gale: { name: 'Gale', icon: '🌪️' },
  spark: { name: 'Spark', icon: '⚡' },
  tide: { name: 'Tide', icon: '🌊' },
  stone: { name: 'Stone', icon: '🪨' },
};
// Each element beats the next two on the wheel and loses to the two before it.
export const WHEEL = ['ember', 'frost', 'gale', 'spark', 'tide', 'stone'];
export const beats = (a, b) => {
  const d = (WHEEL.indexOf(b) - WHEEL.indexOf(a) + 6) % 6;
  return d === 1 || d === 2;
};
export const mult = (a, b) => (beats(a, b) ? 1.5 : beats(b, a) ? 0.6 : 1);

const nuke = (power, name) => ({ kind: 'nuke', power, name, text: `${power} damage that ignores Guard and elements.` });
const double = name => ({ kind: 'double', name, text: 'Strike twice this exchange.' });
const drain = (power, name) => ({ kind: 'drain', power, name, text: `Deal ${power} and heal ${power}.` });
const freeze = name => ({ kind: 'freeze', name, text: 'The enemy’s move fails this exchange.' });
const shell = (power, name) => ({ kind: 'shell', power, name, text: power ? `Take no damage this exchange and heal ${power}.` : 'Dodge everything this exchange and charge up.' });
const heal = (power, name) => ({ kind: 'heal', power, name, text: `Heal ${power}.` });
const overcharge = name => ({ kind: 'overcharge', name, text: 'Charge to triple power for your next Strike.' });

export const SPECIES = [
  { id: 'cindercub', name: 'Cindercub', evo: 'Pyrolion', el: 'ember', hp: 30, atk: 8, sp: nuke(13, 'Inferno Fang') },
  { id: 'ashwing', name: 'Ashwing', evo: 'Infernohawk', el: 'ember', hp: 24, atk: 9, sp: double('Twin Talons') },
  { id: 'magmole', name: 'Magmole', evo: 'Volcanox', el: 'ember', hp: 36, atk: 6, sp: drain(9, 'Lava Siphon') },
  { id: 'glacipup', name: 'Glacipup', evo: 'Cryowolf', el: 'frost', hp: 30, atk: 7, sp: freeze('Deep Freeze') },
  { id: 'snowl', name: 'Snowl', evo: 'Blizzowl', el: 'frost', hp: 24, atk: 9, sp: nuke(12, 'Hailstorm') },
  { id: 'icecrab', name: 'Icecrab', evo: 'Permafrost', el: 'frost', hp: 40, atk: 5, sp: shell(8, 'Ice Shell') },
  { id: 'zephox', name: 'Zephox', evo: 'Tempestfox', el: 'gale', hp: 26, atk: 8, sp: shell(0, 'Vanish') },
  { id: 'gustling', name: 'Gustling', evo: 'Cyclonix', el: 'gale', hp: 22, atk: 9, sp: double('Cyclone') },
  { id: 'whirlboar', name: 'Whirlboar', evo: 'Typhoar', el: 'gale', hp: 36, atk: 6, sp: drain(8, 'Vortex') },
  { id: 'voltkit', name: 'Voltkit', evo: 'Thunderlynx', el: 'spark', hp: 28, atk: 8, sp: overcharge('Overcharge') },
  { id: 'zapray', name: 'Zapray', evo: 'Stormray', el: 'spark', hp: 22, atk: 10, sp: nuke(12, 'Chain Lightning') },
  { id: 'ampbull', name: 'Ampbull', evo: 'Gigavolt', el: 'spark', hp: 38, atk: 6, sp: freeze('Static Lock') },
  { id: 'splashling', name: 'Splashling', evo: 'Tsunamaw', el: 'tide', hp: 30, atk: 7, sp: drain(9, 'Riptide') },
  { id: 'coralynx', name: 'Coralynx', evo: 'Reefguard', el: 'tide', hp: 38, atk: 5, sp: shell(10, 'Coral Wall') },
  { id: 'mistray', name: 'Mistray', evo: 'Abyssal', el: 'tide', hp: 24, atk: 9, sp: double('Undertow') },
  { id: 'pebblet', name: 'Pebblet', evo: 'Golemaul', el: 'stone', hp: 40, atk: 6, sp: nuke(11, 'Quake') },
  { id: 'cragback', name: 'Cragback', evo: 'Titanshell', el: 'stone', hp: 44, atk: 4, sp: heal(14, 'Fortify') },
  { id: 'rocklaw', name: 'Rocklaw', evo: 'Obsidrake', el: 'stone', hp: 28, atk: 8, sp: overcharge('Magma Core') },
];
const speciesOf = id => SPECIES.find(s => s.id === id);
export const ACTIONS = ['strike', 'guard', 'charge', 'special'];

const say = text => ({ type: 'say', text });
const nameOf = (match, id) => (id === 'wild' ? 'Wild beasts' : match.players.find(p => p.id === id)?.name ?? '?');

export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...options },
    carry: { ...(carry ?? {}) },
    gameNo: 0,
    game: null,
  };
}

// Ids count inside the game state, so they stay unique after the host page reloads.
function makeBeast(g, speciesId, level = 0) {
  const s = speciesOf(speciesId);
  const b = { uid: `b${++g.uidSeq}`, species: s.id, name: s.name, el: s.el, maxHp: s.hp, atk: s.atk, xp: 0, evolved: false };
  if (level > 0) evolve(b);
  return b;
}

function evolve(b) {
  const s = speciesOf(b.species);
  b.evolved = true;
  b.name = s.evo;
  b.maxHp = Math.round(s.hp * 1.3);
  b.atk = Math.round(s.atk * 1.25);
}

export function startGame(match, { rng = random } = {}) {
  const ids = shuffle(match.players.map(p => p.id), rng);
  const n = ids.length;
  const pool = [];
  while (pool.length < 3 * n + 2) pool.push(...shuffle(SPECIES.map(s => s.id), rng));
  // Snake draft: 1-2-3-3-2-1-1-2-3.
  const order = [];
  for (let r = 0; r < 3; r++) order.push(...(r % 2 ? [...ids].reverse() : ids));
  match.gameNo += 1;
  match.game = {
    no: match.gameNo,
    phase: 'draft',
    pool: pool.slice(0, 3 * n + 2),
    order,
    pickNo: 0,
    teams: Object.fromEntries(ids.map(id => [id, []])),
    round: 0,
    rounds: n === 2 ? 3 : match.options.rounds,
    battles: [],
    met: Object.fromEntries(ids.map(id => [id, []])),
    stats: Object.fromEntries(ids.map(id => [id, { wins: 0, losses: 0, draws: 0, kos: 0 }])),
    evolutions: [],
    bets: {},
    final: null,
    uidSeq: 0,
    gains: Object.fromEntries(ids.map(id => [id, 0])),
    result: null,
  };
  return [{ type: 'sfx', name: 'twist' }, say(`The draft begins. ${nameOf(match, order[0])} picks first.`)];
}

function gain(match, id, pts) {
  if (id === 'wild') return;
  match.game.gains[id] += pts;
  match.players.find(p => p.id === id).score += pts;
}

function draft(match, pid, index, rng) {
  const g = match.game;
  if (g.phase !== 'draft' || g.order[g.pickNo] !== pid || !Number.isInteger(index) || index < 0 || index >= g.pool.length) return;
  const [species] = g.pool.splice(index, 1);
  g.teams[pid].push(makeBeast(g, species));
  g.pickNo += 1;
  const events = [{ type: 'sfx', name: 'reveal' }];
  if (g.pickNo >= g.order.length) return [...events, ...startRound(match, rng)];
  events.push(say(`${nameOf(match, pid)} takes ${speciesOf(species).name}. ${nameOf(match, g.order[g.pickNo])}, your pick.`));
  return events;
}

// ---------------------------------------------------------------------------
// Battles
// ---------------------------------------------------------------------------
function side(owner, team) {
  return { owner, beasts: team.map(b => ({ uid: b.uid, hp: b.maxHp, charge: 0, spUsed: false })), active: 0 };
}

function wildTeam(match, rng) {
  const level = match.options.wildLevel === 'feral' || match.game.round >= 3 ? 1 : 0;
  return shuffle(SPECIES.map(s => s.id), rng).slice(0, 3).map(id => makeBeast(match.game, id, level));
}

function newBattle(match, a, b, rng) {
  const g = match.game;
  const wild = b === 'wild' ? wildTeam(match, rng) : null;
  return {
    id: `r${g.round}:${a}:${b}`,
    sides: [side(a, g.teams[a]), side(b, wild ?? g.teams[b])],
    wild,
    choices: {},
    log: [],
    exchange: 0,
    done: false,
    winner: null,
  };
}

const beastOf = (match, battle, s, i) => {
  const uid = battle.sides[s].beasts[i].uid;
  const owner = battle.sides[s].owner;
  return (owner === 'wild' ? battle.wild : match.game.teams[owner]).find(b => b.uid === uid);
};

// Swiss pairing: similar records meet, rematches avoided when possible.
function pairings(g, rng) {
  const ids = shuffle(Object.keys(g.teams), rng).sort((x, y) => g.stats[y].wins - g.stats[x].wins || g.stats[y].kos - g.stats[x].kos);
  const pairs = [];
  const left = [...ids];
  while (left.length > 1) {
    const a = left.shift();
    let j = left.findIndex(b => !g.met[a].includes(b));
    if (j < 0) j = 0;
    pairs.push([a, left.splice(j, 1)[0]]);
  }
  if (left.length) pairs.push([left[0], 'wild']);
  return pairs;
}

function startRound(match, rng) {
  const g = match.game;
  g.round += 1;
  g.phase = 'battle';
  g.evolutions = [];
  g.battles = pairings(g, rng).map(([a, b]) => {
    g.met[a].push(b);
    if (b !== 'wild') g.met[b].push(a);
    return newBattle(match, a, b, rng);
  });
  return [{ type: 'sfx', name: 'buzz' }, { type: 'flash', text: `Round ${g.round}`, tone: 'gold' },
    say(`Round ${g.round}. ${g.battles.map(b => `${nameOf(match, b.sides[0].owner)} versus ${nameOf(match, b.sides[1].owner)}`).join('. ')}. Choose your beast and your move.`)];
}

function startFinal(match, rng) {
  const g = match.game;
  const [a, b] = standings(g).map(s => s.id);
  g.phase = 'final';
  g.final = { a, b };
  g.battles = [newBattle(match, a, b, rng)];
  g.battles[0].id = 'final';
  g.evolutions = [];
  return [{ type: 'sfx', name: 'buzz' }, { type: 'flash', text: 'GRAND FINAL', tone: 'gold' },
    say(`The grand final! ${nameOf(match, a)} versus ${nameOf(match, b)}. Everyone else, place your bets.`)];
}

export function standings(g) {
  return Object.keys(g.teams).map(id => ({ id, ...g.stats[id] }))
    .sort((x, y) => y.wins - x.wins || y.draws - x.draws || y.kos - x.kos || x.id.localeCompare(y.id));
}

// The wild side plays smart-ish: favour element advantage, heal when hurt.
function aiChoice(match, battle, s, rng) {
  const me = battle.sides[s];
  const foe = battle.sides[1 - s];
  const foeBeast = beastOf(match, battle, 1 - s, foe.active);
  const alive = me.beasts.map((b, i) => i).filter(i => me.beasts[i].hp > 0);
  const good = alive.filter(i => beats(beastOf(match, battle, s, i).el, foeBeast.el));
  let beast = me.beasts[me.active].hp > 0 && rng() < 0.5 ? me.active : pick(good.length && rng() < 0.7 ? good : alive, rng);
  const b = me.beasts[beast];
  const sp = speciesOf(beastOf(match, battle, s, beast).species).sp;
  const hurt = b.hp < beastOf(match, battle, s, beast).maxHp * 0.4;
  let action = pick(['strike', 'strike', 'strike', 'guard', 'charge'], rng);
  if (!b.spUsed && (rng() < 0.2 || (hurt && ['heal', 'shell', 'drain'].includes(sp.kind)))) action = 'special';
  if (b.charge && action === 'charge') action = 'strike';
  return { beast, action };
}

function validChoice(battle, s, c) {
  const me = battle.sides[s];
  return c && Number.isInteger(c.beast) && c.beast >= 0 && c.beast < me.beasts.length && me.beasts[c.beast].hp > 0 && ACTIONS.includes(c.action);
}

function choose(match, pid, a, rng) {
  const g = match.game;
  if (g.phase !== 'battle' && g.phase !== 'final') return;
  const battle = g.battles.find(b => !b.done && b.sides.some(s => s.owner === pid));
  if (!battle) return;
  const s = battle.sides.findIndex(x => x.owner === pid);
  const c = { beast: a.beast, action: a.action };
  if (pid in battle.choices || !validChoice(battle, s, c)) return;
  if (c.action === 'special' && battle.sides[s].beasts[c.beast].spUsed) c.action = 'strike';
  battle.choices[pid] = c;
  const foe = battle.sides[1 - s].owner;
  if (foe === 'wild') battle.choices.wild = aiChoice(match, battle, 1 - s, rng);
  if (!(foe in battle.choices)) return [{ type: 'sfx', name: 'tap' }];
  return resolveExchange(match, battle, rng);
}

function resolveExchange(match, battle, rng) {
  const g = match.game;
  const C = battle.sides.map(s => battle.choices[s.owner]);
  battle.choices = {};
  battle.exchange += 1;
  battle.sides.forEach((s, i) => { s.active = C[i].beast; });
  const B = battle.sides.map(s => s.beasts[s.active]);
  const stats = [0, 1].map(i => beastOf(match, battle, i, battle.sides[i].active));
  const act = C.map(c => c.action);
  const sp = stats.map(st => speciesOf(st.species).sp);
  const kind = [0, 1].map(i => (act[i] === 'special' ? sp[i].kind : null));
  [0, 1].forEach(i => { if (act[i] === 'special') B[i].spUsed = true; });

  // Freeze cancels the other side's move before anything happens.
  const frozen = [kind[1] === 'freeze', kind[0] === 'freeze'];
  const does = [0, 1].map(i => (frozen[i] ? 'none' : act[i]));
  const shelled = [0, 1].map(i => does[i] === 'special' && kind[i] === 'shell');

  const dmg = [0, 0]; // damage dealt TO side i
  const heals = [0, 0];
  const notes = [];
  for (const i of [0, 1]) {
    const j = 1 - i;
    const chargeMult = B[i].charge === 2 ? 3 : B[i].charge === 1 ? 2 : 1;
    let out = 0;
    let guardable = true;
    if (does[i] === 'strike' || (does[i] === 'special' && kind[i] === 'double')) {
      const hits = does[i] === 'strike' ? 1 : 2;
      out = Math.round(stats[i].atk * mult(stats[i].el, stats[j].el) * chargeMult) * hits;
      if (chargeMult > 1) B[i].charge = 0;
      if (mult(stats[i].el, stats[j].el) > 1) notes.push(`${stats[i].name}’s attack is super effective!`);
    } else if (does[i] === 'special' && kind[i] === 'nuke') {
      out = sp[i].power;
      guardable = false;
    } else if (does[i] === 'special' && kind[i] === 'drain') {
      out = sp[i].power;
      guardable = false;
    }
    if (shelled[j]) out = 0;
    else if (guardable && does[j] === 'guard') out = Math.round(out * 0.3);
    else if (does[j] === 'charge') out = Math.round(out * 1.5);
    dmg[j] += out;
    if (does[i] === 'special' && kind[i] === 'drain') heals[i] += out;
    if (does[i] === 'special' && (kind[i] === 'heal' || kind[i] === 'shell')) heals[i] += sp[i].power;
    if (does[i] === 'special' && kind[i] === 'shell' && !sp[i].power) B[i].charge = Math.max(B[i].charge, 1);
    if (does[i] === 'special' && kind[i] === 'overcharge') B[i].charge = 2;
    if (does[i] === 'charge') B[i].charge = Math.max(B[i].charge, 1);
  }
  if (does[0] === 'guard' && does[1] === 'guard') { heals[0] += 3; heals[1] += 3; }

  const words = { strike: 'strikes', guard: 'guards', charge: 'charges up', none: 'is frozen solid', special: '' };
  const line = [0, 1].map(i => `${stats[i].name} ${does[i] === 'special' ? `uses ${sp[i].name}` : words[does[i]]}${dmg[1 - i] ? ` (${dmg[1 - i]} dmg)` : ''}`).join(' · ');
  const events = [{ type: 'sfx', name: dmg[0] + dmg[1] > 0 ? 'beat' : 'tap' }];
  for (const i of [0, 1]) B[i].hp = Math.max(0, Math.min(stats[i].maxHp, B[i].hp - dmg[i] + heals[i]));

  const kos = [];
  for (const i of [0, 1]) {
    if (B[i].hp > 0 || dmg[i] === 0) continue;
    kos.push(stats[i].name);
    const killer = beastOf(match, battle, 1 - i, battle.sides[1 - i].active);
    killer.xp += 1;
    const owner = battle.sides[1 - i].owner;
    if (owner !== 'wild') {
      g.stats[owner].kos += 1;
      gain(match, owner, SCORE.ko);
    }
  }
  battle.log = [line, ...notes, ...kos.map(k => `${k} is knocked out!`)].slice(0, 4);
  if (kos.length) events.push({ type: 'flash', text: `${kos.join(' & ')} down!`, tone: 'gold' });

  const out = battle.sides.map(s => s.beasts.every(b => b.hp <= 0));
  if (out[0] || out[1] || battle.exchange >= MAX_EXCHANGES) {
    let winner;
    if (out[0] && out[1]) winner = 'draw';
    else if (out[0]) winner = battle.sides[1].owner;
    else if (out[1]) winner = battle.sides[0].owner;
    else {
      const pct = battle.sides.map((s, i) => s.beasts.reduce((t, b) => t + b.hp, 0) / s.beasts.reduce((t, b, k) => t + beastOf(match, battle, i, k).maxHp, 0));
      winner = pct[0] === pct[1] ? 'draw' : battle.sides[pct[0] > pct[1] ? 0 : 1].owner;
    }
    events.push(...endBattle(match, battle, winner));
  }
  if (g.battles.every(b => b.done)) events.push(...afterBattles(match, rng));
  return events;
}

function endBattle(match, battle, winner) {
  const g = match.game;
  battle.done = true;
  battle.winner = winner;
  const final = battle.id === 'final';
  for (const s of battle.sides) {
    if (s.owner === 'wild') continue;
    const st = g.stats[s.owner];
    if (winner === 'draw') { if (!final) { st.draws += 1; gain(match, s.owner, SCORE.draw); } }
    else if (winner === s.owner) {
      if (!final) { st.wins += 1; gain(match, s.owner, SCORE.win); }
      // Every beast still standing on the winning side learns from the fight.
      s.beasts.forEach((b, i) => { if (b.hp > 0) beastOf(match, battle, battle.sides.indexOf(s), i).xp += 1; });
    } else if (!final) st.losses += 1;
    for (const b of g.teams[s.owner]) {
      if (!b.evolved && b.xp >= EVOLVE_AT) {
        const was = b.name;
        evolve(b);
        g.evolutions.push({ owner: s.owner, from: was, to: b.name });
      }
    }
  }
  const names = battle.sides.map(s => nameOf(match, s.owner));
  return [{ type: 'sfx', name: 'win' }, say(winner === 'draw' ? `${names[0]} and ${names[1]} fight to a draw!` : `${nameOf(match, winner)} wins the battle!`)];
}

function afterBattles(match, rng) {
  const g = match.game;
  if (g.phase === 'final') {
    const w = g.battles[0].winner;
    return finish(match, w === 'draw' ? standings(g)[0].id : w, rng);
  }
  g.phase = 'standings';
  const events = [];
  if (g.evolutions.length) events.push({ type: 'sfx', name: 'chime' }, say(g.evolutions.map(e => `${e.from} evolved into ${e.to}!`).join(' ')));
  return events;
}

function finish(match, champion, rng) {
  const g = match.game;
  g.phase = 'over';
  gain(match, champion, SCORE.champion);
  for (const [bettor, choice] of Object.entries(g.bets)) if (choice === champion) gain(match, bettor, SCORE.bet);
  g.result = { champion };
  return [{ type: 'sfx', name: 'win' }, { type: 'flash', text: `${nameOf(match, champion)} is champion!`, tone: 'gold' }, say(`${nameOf(match, champion)} is the Beastbound champion!`)];
}

function next(match, rng) {
  const g = match.game;
  if (g.phase !== 'standings') return;
  const n = Object.keys(g.teams).length;
  if (n === 2) {
    const top = standings(g)[0];
    if (top.wins >= 2 || g.round >= g.rounds) return finish(match, top.id, rng);
    return startRound(match, rng);
  }
  if (g.round < g.rounds) return startRound(match, rng);
  return startFinal(match, rng);
}

export function act(match, pid, a, { now = Date.now(), rng = random } = {}) {
  const g = match.game;
  if (!g || !a || !(pid in g.teams)) return;
  switch (a.type) {
    case 'draft': return draft(match, pid, a.index, rng);
    case 'choose': return choose(match, pid, a, rng);
    case 'bet': {
      const f = g.final;
      if (g.phase !== 'final' || !f || pid === f.a || pid === f.b || pid in g.bets || ![f.a, f.b].includes(a.winner) || g.battles[0].exchange > 0) return;
      g.bets[pid] = a.winner;
      return [];
    }
  }
}

export function hostAct(match, a, { rng = random } = {}) {
  const g = match.game;
  if (!g || !a) return;
  if (a.type === 'continue') return next(match, rng);
  // The buzzer (or the host) makes slow tamers' choices for them.
  if (a.type === 'hurry' || a.type === 'buzzer') {
    if (g.phase !== 'battle' && g.phase !== 'final') return;
    const events = [];
    for (const battle of g.battles.filter(b => !b.done)) {
      for (const [s, sd] of battle.sides.entries()) {
        if (!(sd.owner in battle.choices)) battle.choices[sd.owner] = aiChoice(match, battle, s, rng);
      }
      events.push(...resolveExchange(match, battle, rng));
      if (g.phase !== 'battle' && g.phase !== 'final') break;
    }
    return [{ type: 'flash', text: 'Too slow! Auto-picked', tone: 'gold' }, ...events];
  }
}

export const tick = () => null;

export function pending(match) {
  const g = match.game;
  if (!g) return [];
  if (g.phase === 'draft') return [g.order[g.pickNo]];
  if (g.phase === 'battle' || g.phase === 'final') {
    return g.battles.filter(b => !b.done).flatMap(b => b.sides.map(s => s.owner).filter(o => o !== 'wild' && !(o in b.choices)));
  }
  return [];
}

function beastView(match, battle, s) {
  return battle.sides[s].beasts.map((b, i) => {
    const st = beastOf(match, battle, s, i);
    return { name: st.name, el: st.el, hp: b.hp, maxHp: st.maxHp, atk: st.atk, charge: b.charge, spUsed: b.spUsed, sp: speciesOf(st.species).sp, evolved: st.evolved, xp: st.xp };
  });
}

function battleView(match, battle, me = null) {
  return {
    id: battle.id,
    sides: battle.sides.map((s, i) => ({ owner: s.owner, name: nameOf(match, s.owner), active: s.active, beasts: beastView(match, battle, i), ready: s.owner === 'wild' || s.owner in battle.choices })),
    log: battle.log, exchange: battle.exchange, done: battle.done, winner: battle.winner,
    mine: me ? me in battle.choices : undefined,
  };
}

function teamView(g, pid) {
  return g.teams[pid].map(b => ({ name: b.name, el: b.el, maxHp: b.maxHp, atk: b.atk, xp: b.xp, evolved: b.evolved, sp: speciesOf(b.species).sp }));
}

function common(match) {
  const g = match.game;
  return {
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    phase: g.phase, gameNo: g.no, round: g.round, rounds: g.rounds,
    standings: standings(g), evolutions: g.evolutions, final: g.final,
  };
}

export function publicView(match) {
  const g = match.game;
  const v = common(match);
  if (g.phase === 'draft') Object.assign(v, { pool: g.pool.map(speciesOf), turn: g.order[g.pickNo], pickNo: g.pickNo, picks: g.order.length });
  v.teams = Object.fromEntries(Object.keys(g.teams).map(id => [id, teamView(g, id)]));
  v.battles = g.battles.map(b => battleView(match, b));
  v.bets = g.phase === 'final' || g.phase === 'over' ? g.bets : {};
  v.handoffLabel = g.phase === 'draft' ? 'Your draft pick' : 'Your move';
  if (g.phase === 'over') Object.assign(v, { result: g.result, gains: g.gains });
  return v;
}

export function playerView(match, pid) {
  const g = match.game;
  const v = common(match);
  v.team = teamView(g, pid);
  if (g.phase === 'draft') Object.assign(v, { myTurn: g.order[g.pickNo] === pid, pool: g.order[g.pickNo] === pid ? g.pool.map(speciesOf) : null, turnName: nameOf(match, g.order[g.pickNo]), pickNo: g.pickNo, picks: g.order.length });
  if (g.phase === 'battle' || g.phase === 'final') {
    const mine = g.battles.find(b => b.sides.some(s => s.owner === pid));
    v.battle = mine ? battleView(match, mine, pid) : null;
    if (g.phase === 'final' && !mine) Object.assign(v, { canBet: !(pid in g.bets) && g.battles[0].exchange === 0, bet: g.bets[pid] ?? null, finalBattle: battleView(match, g.battles[0]) });
  }
  if (g.phase === 'standings') v.lastBattle = battleView(match, g.battles.find(b => b.sides.some(s => s.owner === pid)) ?? g.battles[0]);
  if (g.phase === 'over') Object.assign(v, { result: g.result, gains: g.gains });
  return v;
}

// Tips for the waiting screens.
export const tips = [
  'Elements beat the next two on the wheel: Ember → Frost → Gale → Spark → Tide → Stone → Ember.',
  'Guard blocks 70% of a Strike. Guard when you expect the hit.',
  'Charge doubles your next Strike, but you take 1.5× if you’re hit first.',
  'Switching beasts is free. Send in the one with the advantage.',
  'Each beast’s Special works once per battle. Save it for the moment that matters.',
  'At 3 XP a beast evolves: +30% HP and +25% attack.',
];

// A practice bot: drafts a random beast, battles with the wild side's brain, and bets on a finalist.
export function bot(match, pid, rng = random) {
  const g = match.game;
  if (!g) return null;
  if (g.phase === 'draft') return g.order[g.pickNo] === pid ? { type: 'draft', index: Math.floor(rng() * g.pool.length) } : null;
  if (g.phase === 'battle' || g.phase === 'final') {
    const battle = g.battles.find(b => !b.done && b.sides.some(s => s.owner === pid));
    if (battle && !(pid in battle.choices)) return { type: 'choose', ...aiChoice(match, battle, battle.sides.findIndex(s => s.owner === pid), rng) };
    if (g.phase === 'final' && g.final && pid !== g.final.a && pid !== g.final.b && !(g.bets ?? {})[pid] && g.battles[0]?.exchange === 0) return { type: 'bet', winner: rng() < 0.5 ? g.final.a : g.final.b };
  }
  return null;
}
