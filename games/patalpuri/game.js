// PATALPURI rules. The app is the dungeon master: heroes fight through
// rooms of monsters and events to a boss, rolling d20s for everything. Fallen
// heroes become spirits who guide the living. Optional: one hero is secretly
// Cursed and works for the dungeon; the party can purge them by vote.
//
//   muster -> turn -> (loot | event | purge) -> turn -> ... -> over
// Pure state changes, no DOM, no network.
import { random, pick, shuffle, fairPick } from '../../platform/web/fair.js';

export const meta = {
  id: 'patalpuri',
  title: 'PATALPURI',
  titleBn: 'পাতালপুরী',
  tagline: 'The dungeon is hungry. Roll well, or feed it.',
  minPlayers: 2,
  maxPlayers: 8,
  theme: 'doom',
};

export const options = [
  { key: 'length', label: 'Dungeon', type: 'seg', choices: [['short', 'Short (5 rooms)'], ['long', 'Long (8 rooms)']] },
  { key: 'difficulty', label: 'Difficulty', type: 'seg', choices: [['normal', 'Normal'], ['brutal', 'Brutal']], hint: 'Brutal monsters have 20% more health and hit harder.' },
  { key: 'cursed', label: 'Cursed hero', type: 'seg', choices: [[false, 'Off'], [true, 'On']], hint: 'With 4+ heroes, one secretly serves the dungeon. Their sabotaged attacks show fake rolls. Purge them by vote, once per room.' },
];

export const defaultOptions = () => ({ length: 'short', difficulty: 'normal', cursed: false });

export const SCORE = { victory: 4, survivor: 2, mvp: 2, cursedWin: 6, purge: 1 };

export const CLASSES = {
  warlord: { name: 'Warlord', icon: '🪓', hp: 30, bonus: 4, ability: { id: 'cleave', name: 'Cleave', text: 'An attack that deals +8 damage.' } },
  hexblade: { name: 'Hexblade', icon: '🗡️', hp: 24, bonus: 3, ability: { id: 'hex', name: 'Hex', text: 'An attack, and the monster deals half damage this turn.' } },
  ranger: { name: 'Ranger', icon: '🏹', hp: 22, bonus: 4, ability: { id: 'volley', name: 'Volley', text: 'Two attack rolls.' } },
  alchemist: { name: 'Alchemist', icon: '⚗️', hp: 22, bonus: 2, ability: { id: 'elixir', name: 'Elixir', text: 'Heal every living hero 8.' } },
  bard: { name: 'Bard', icon: '🪕', hp: 20, bonus: 3, ability: { id: 'inspire', name: 'Inspire', text: 'Every hero adds +5 to their rolls this turn.' } },
  necromancer: { name: 'Necromancer', icon: '💀', hp: 18, bonus: 4, ability: { id: 'raise', name: 'Raise Dead', text: 'Bring a fallen hero back with 10 HP (once per dungeon). With nobody to raise, drain 8 from the monster.' } },
};

const MONSTERS = [
  [
    { name: 'Goblin Cutthroats', hp: 14, ac: 9, atk: 3 },
    { name: 'Rat Swarm', hp: 12, ac: 8, atk: 3, aoe: 3 },
    { name: 'Bone Archer', hp: 12, ac: 11, atk: 4 },
  ],
  [
    { name: 'Cave Troll', hp: 24, ac: 10, atk: 6 },
    { name: 'Gelatinous Horror', hp: 22, ac: 8, atk: 4, aoe: 2 },
    { name: 'Wraith', hp: 18, ac: 13, atk: 5 },
    { name: 'Cultist Pyromancer', hp: 16, ac: 11, atk: 5, aoe: 3 },
  ],
  [
    { name: 'Ogre Butcher', hp: 32, ac: 11, atk: 7 },
    { name: 'Basilisk', hp: 26, ac: 13, atk: 6 },
    { name: 'Shadow Knight', hp: 30, ac: 14, atk: 6 },
  ],
];
const BOSSES = [
  { name: 'The Ash Lich', hp: 60, ac: 13, atk: 7, aoe: 2, boss: true },
  { name: 'The Hungering Wyrm', hp: 70, ac: 12, atk: 8, aoe: 3, boss: true },
  { name: 'The Hollow King', hp: 64, ac: 14, atk: 7, aoe: 3, boss: true },
];

export const EVENTS = [
  {
    id: 'shrine', name: 'Shrine of Blood', text: 'A shrine drips with old blood. It hungers.',
    options: [{ id: 'offer', label: 'Offer blood', text: 'Every hero loses 6 HP but gains +2 to all rolls.' }, { id: 'leave', label: 'Walk past', text: 'Nothing happens.' }],
  },
  {
    id: 'bridge', name: 'The Rotten Bridge', text: 'A rope bridge over a black chasm.',
    options: [{ id: 'run', label: 'Run across', text: 'Each hero rolls; anyone under 10 falls and takes 8.' }, { id: 'climb', label: 'Climb down and around', text: 'Everyone loses 4 HP.' }],
  },
  {
    id: 'chest', name: 'A Suspicious Chest', text: 'Gold glints through the lock. Something breathes inside.',
    options: [{ id: 'open', label: 'Open it', text: 'Half the time: weapons for everyone (+2 damage). Otherwise: a mimic attacks!' }, { id: 'leave', label: 'Leave it', text: 'Safe and boring.' }],
  },
  {
    id: 'healer', name: 'The Pale Healer', text: 'A woman with no shadow offers you tea.',
    options: [{ id: 'drink', label: 'Drink', text: 'Everyone heals 12, but one random hero is cursed: −2 to rolls.' }, { id: 'refuse', label: 'Refuse', text: 'She smiles and fades away.' }],
  },
  {
    id: 'armory', name: 'A Fallen Hero’s Armoury', text: 'Their gear is still good.',
    options: [{ id: 'weapons', label: 'Take weapons', text: 'Every hero deals +2 damage.' }, { id: 'armor', label: 'Take armour', text: 'Every hero gains +6 max HP and heals 6.' }],
  },
];
const MIMIC = { name: 'Mimic', hp: 20, ac: 10, atk: 5 };

const LOOT = [
  { id: 'bonus', text: '+1 to all rolls' },
  { id: 'dmg', text: '+2 damage' },
  { id: 'hp', text: '+5 max HP' },
  { id: 'potion', text: 'a healing draught (+10 HP)' },
];

const say = text => ({ type: 'say', text });
const nameOf = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const d = (sides, rng) => 1 + Math.floor(rng() * sides);
// Heroes are null until their player picks a class.
const living = g => Object.keys(g.heroes).filter(id => g.heroes[id] && g.heroes[id].hp > 0 && !g.heroes[id].banished);
const spirits = g => Object.keys(g.heroes).filter(id => g.heroes[id] && g.heroes[id].hp <= 0 && !g.heroes[id].banished);

export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...options },
    carry: { cursedTimes: {}, lastCursed: [], ...(carry ?? {}) },
    gameNo: 0,
    game: null,
  };
}

function buildDungeon(match, rng) {
  const plan = match.options.length === 'long'
    ? ['fight1', 'event', 'fight2', 'fight2', 'event', 'fight3', 'fight3', 'boss']
    : ['fight1', 'event', 'fight2', 'fight3', 'boss'];
  const events = shuffle(EVENTS, rng);
  return plan.map(kind => {
    if (kind === 'event') return { kind: 'event', event: events.pop().id };
    if (kind === 'boss') return { kind: 'fight', monster: pick(BOSSES, rng) };
    return { kind: 'fight', monster: pick(MONSTERS[Number(kind.slice(-1)) - 1], rng) };
  });
}

function spawn(match, base) {
  const n = match.players.length;
  const brutal = match.options.difficulty === 'brutal';
  const hp = Math.round(base.hp * (0.55 + 0.45 * n) * (brutal ? 1.2 : 1));
  return { ...base, hp, maxHp: hp, atk: base.atk + (brutal ? 1 : 0), turn: 0 };
}

export function startGame(match, { rng = random } = {}) {
  const { players, options, carry } = match;
  const ids = players.map(p => p.id);
  let cursed = null;
  if (options.cursed && ids.length >= 4) {
    [cursed] = fairPick(ids, 1, carry.cursedTimes, carry.lastCursed, rng);
    carry.cursedTimes[cursed] = (carry.cursedTimes[cursed] ?? 0) + 1;
    carry.lastCursed = [cursed];
  }
  match.gameNo += 1;
  match.game = {
    no: match.gameNo,
    phase: 'muster',
    heroes: Object.fromEntries(ids.map(id => [id, null])),
    cursed,
    rooms: buildDungeon(match, rng),
    room: -1,
    monster: null,
    turn: 0,
    actions: {},
    log: [],
    eventVotes: {},
    eventResult: null,
    loot: [],
    purgeUsed: false,
    purgeVotes: {},
    purgeResult: null,
    raiseUsed: false,
    damage: Object.fromEntries(ids.map(id => [id, 0])),
    inbox: Object.fromEntries(ids.map(id => [id, []])), msgSeq: 0,
    gains: Object.fromEntries(ids.map(id => [id, 0])),
    result: null,
  };
  return [{ type: 'sfx', name: 'creak' }, say('Torches flicker at the mouth of the dungeon. Choose your heroes.')];
}

function gain(match, id, pts) {
  match.game.gains[id] += pts;
  match.players.find(p => p.id === id).score += pts;
}

function enterRoom(match, rng) {
  const g = match.game;
  g.room += 1;
  if (g.room >= g.rooms.length) return finish(match, 'party', 'The dungeon’s master is dead. The heroes walk out into daylight.');
  const room = g.rooms[g.room];
  for (const h of Object.values(g.heroes)) h.abilityUsed = false;
  Object.assign(g, { actions: {}, eventVotes: {}, eventResult: null, loot: [], purgeUsed: false, purgeVotes: {}, purgeResult: null, log: [] });
  if (room.kind === 'event') {
    g.phase = 'event';
    g.monster = null;
    const ev = EVENTS.find(e => e.id === room.event);
    return [{ type: 'sfx', name: 'creak' }, say(`${ev.name}. ${ev.text} What will you do?`)];
  }
  return startFight(match, room.monster);
}

function startFight(match, base) {
  const g = match.game;
  g.phase = 'turn';
  g.monster = spawn(match, base);
  g.turn = 1;
  g.actions = {};
  return [
    { type: 'sfx', name: base.boss ? 'thunder' : 'buzz' },
    { type: 'flash', text: g.monster.name, tone: base.boss ? 'red' : 'gold' },
    say(base.boss ? `The final chamber. ${g.monster.name} rises. This is it.` : `${g.monster.name} attack!`),
  ];
}

function validAction(g, pid, a) {
  const h = g.heroes[pid];
  if (!h) return null;
  const alive = h.hp > 0 && !h.banished;
  if (!alive) {
    if (h.banished || a.type !== 'guide' || !living(g).includes(a.target)) return null;
    return { type: 'guide', target: a.target };
  }
  const out = { type: a.type };
  if (a.type === 'attack') { if (pid === g.cursed && a.sabotage) out.sabotage = true; }
  else if (a.type === 'defend') { /* nothing to check */ }
  else if (a.type === 'heal') {
    if (!living(g).includes(a.target)) return null;
    out.target = a.target;
  } else if (a.type === 'ability') {
    if (h.abilityUsed) return null;
  } else return null;
  if (pid === g.cursed && typeof a.whisper === 'string' && living(g).includes(a.whisper) && !g.whisperUsed) out.whisper = a.whisper;
  return out;
}

// Every attack roll also goes to the shared screen as a big d20 (rollSink is
// the turn's event list while a turn resolves).
let rollSink = null;
function attackRoll(match, pid, bonus, rng, extraDamage = 0, sabotage = false) {
  const r = attackRollRaw(match, pid, bonus, rng, extraDamage, sabotage);
  rollSink?.push({ type: 'dice', sides: 20, values: [r.natural], total: r.natural + (sabotage ? 0 : bonus), who: nameOf(match, pid), label: r.natural === 20 ? 'Natural 20! Critical!' : r.natural === 1 ? 'Fumble!' : r.dmg ? `Hit for ${r.dmg}` : 'Miss' });
  return r;
}

function attackRollRaw(match, pid, bonus, rng, extraDamage = 0, sabotage = false) {
  const g = match.game;
  const h = g.heroes[pid];
  const m = g.monster;
  const natural = d(20, rng);
  if (sabotage) {
    // The Cursed hero's sabotage shows a believable miss.
    const fake = 2 + Math.floor(rng() * 5);
    return { text: `${nameOf(match, pid)} rolls ${fake}${bonus ? ` +${bonus}` : ''}: miss.`, dmg: 0, natural: fake };
  }
  const total = natural + bonus;
  if (natural === 1) {
    h.hp = Math.max(0, h.hp - 3);
    return { text: `${nameOf(match, pid)} rolls a 1: fumble! Takes 3.`, dmg: 0, natural };
  }
  if (natural !== 20 && total < m.ac) return { text: `${nameOf(match, pid)} rolls ${natural}+${bonus} = ${total}: miss.`, dmg: 0, natural };
  let dmg = 5 + d(6, rng) + h.dmg + extraDamage;
  if (natural === 20) dmg *= 2;
  return { text: `${nameOf(match, pid)} rolls ${natural === 20 ? 'a NATURAL 20' : `${natural}+${bonus} = ${total}`}: hits for ${dmg}${natural === 20 ? ' (critical!)' : ''}.`, dmg, natural };
}

function resolveTurn(match, rng) {
  const g = match.game;
  if (g.phase !== 'turn') return;
  const m = g.monster;
  const log = [];
  const events = [];
  rollSink = events;
  const startAlive = living(g);
  const order = Object.keys(g.heroes).filter(id => g.heroes[id] && id in g.actions);

  // Spirits and the Bard go first: they make everyone else’s rolls better.
  const guide = {};
  for (const id of order) {
    const a = g.actions[id];
    if (a.type === 'guide') { guide[a.target] = (guide[a.target] ?? 0) + 3; log.push(`The spirit of ${nameOf(match, id)} guides ${nameOf(match, a.target)} (+3).`); }
  }
  const inspired = order.some(id => g.actions[id].type === 'ability' && g.heroes[id].cls === 'bard');
  if (inspired) log.push('The Bard plays a battle hymn: everyone +5!');
  let hexed = false;
  const defenders = [];
  let whisper = null;

  for (const id of order) {
    const h = g.heroes[id];
    const a = g.actions[id];
    if (a.type === 'guide' || h.hp <= 0) continue;
    if (a.whisper) { whisper = a.whisper; g.whisperUsed = true; }
    const bonus = CLASSES[h.cls].bonus + h.bonus + (guide[id] ?? 0) + (inspired ? 5 : 0);
    if (a.type === 'attack') {
      const r = attackRoll(match, id, bonus, rng, 0, a.sabotage);
      m.hp -= r.dmg; g.damage[id] += r.dmg; log.push(r.text);
      if (a.sabotage) m.enraged = true;
    } else if (a.type === 'defend') {
      defenders.push(id);
      log.push(`${nameOf(match, id)} raises their guard.`);
    } else if (a.type === 'heal') {
      const t = g.heroes[a.target];
      const amount = 5 + d(6, rng) + Math.floor(bonus / 2);
      t.hp = Math.min(t.maxHp, t.hp + amount);
      log.push(`${nameOf(match, id)} heals ${a.target === id ? 'themselves' : nameOf(match, a.target)} for ${amount}.`);
    } else if (a.type === 'ability') {
      h.abilityUsed = true;
      const ab = CLASSES[h.cls].ability;
      if (ab.id === 'cleave' || ab.id === 'hex') {
        const r = attackRoll(match, id, bonus, rng, ab.id === 'cleave' ? 8 : 0);
        m.hp -= r.dmg; g.damage[id] += r.dmg; log.push(`${ab.name}! ${r.text}`);
        if (ab.id === 'hex') hexed = true;
      } else if (ab.id === 'volley') {
        for (let i = 0; i < 2; i++) { const r = attackRoll(match, id, bonus, rng); m.hp -= r.dmg; g.damage[id] += r.dmg; log.push(`Volley! ${r.text}`); }
      } else if (ab.id === 'elixir') {
        for (const x of living(g)) g.heroes[x].hp = Math.min(g.heroes[x].maxHp, g.heroes[x].hp + 8);
        log.push(`${nameOf(match, id)} throws an Elixir: everyone heals 8.`);
      } else if (ab.id === 'inspire') {
        // already applied above
      } else if (ab.id === 'raise') {
        const fallen = spirits(g).filter(x => x !== id);
        if (fallen.length && !g.raiseUsed) {
          const t = pick(fallen, rng);
          g.raiseUsed = true;
          g.heroes[t].hp = 10;
          log.push(`${nameOf(match, id)} raises ${nameOf(match, t)} from the dead!`);
          events.push({ type: 'sfx', name: 'chime' });
        } else {
          m.hp -= 8; g.damage[id] += 8;
          log.push(`${nameOf(match, id)} drains 8 life from ${m.name}.`);
        }
      }
    }
  }
  if (m.hp <= 0) {
    m.hp = 0;
    log.push(`${m.name} is slain!`);
    g.log = log;
    return [...events, { type: 'sfx', name: 'win' }, { type: 'flash', text: `${m.name} slain!`, tone: 'gold' }, ...afterKill(match, rng)];
  }

  // The monster strikes back: defenders first, then whoever the whisper points at, then anyone.
  m.turn += 1;
  const alive = living(g);
  const half = hexed;
  const enraged = m.enraged ? 3 : 0;
  m.enraged = false;
  if (m.aoe && m.turn % m.aoe === 0) {
    for (const id of alive) {
      let dmg = Math.ceil((m.atk + d(4, rng)) / 2) + enraged;
      if (defenders.includes(id)) dmg = Math.ceil(dmg / 2);
      if (half) dmg = Math.ceil(dmg / 2);
      g.heroes[id].hp = Math.max(0, g.heroes[id].hp - dmg);
    }
    log.push(`${m.name} unleashes a sweeping attack on everyone!`);
    events.push({ type: 'sfx', name: 'thunder' });
  } else if (alive.length) {
    // Monsters strike once per three heroes, so big parties still feel the danger.
    const strikes = Math.ceil(match.players.length / 3);
    for (let s = 0; s < strikes; s++) {
      const standing = alive.filter(x => g.heroes[x].hp > 0);
      if (!standing.length) break;
      const guards = defenders.filter(x => standing.includes(x));
      const target = guards.length ? pick(guards, rng) : s === 0 && whisper && standing.includes(whisper) ? whisper : pick(standing, rng);
      let dmg = m.atk + d(4, rng) + enraged;
      if (defenders.includes(target)) dmg = Math.ceil(dmg / 2);
      if (half) dmg = Math.ceil(dmg / 2);
      g.heroes[target].hp = Math.max(0, g.heroes[target].hp - dmg);
      log.push(`${m.name} hits ${nameOf(match, target)} for ${dmg}.`);
    }
    events.push({ type: 'sfx', name: 'beat' });
  }
  for (const id of startAlive) {
    if (g.heroes[id].hp <= 0 && !g.heroes[id].banished) {
      log.push(`☠ ${nameOf(match, id)} has fallen. Their spirit lingers.`);
      events.push({ type: 'sfx', name: 'scream' });
    }
  }
  g.log = log;
  g.turn += 1;
  g.actions = {};
  const humans = living(g).filter(id => id !== g.cursed);
  if (!humans.length) return [...events, ...finish(match, 'dungeon', 'Every hero has fallen. The dungeon feeds.')];
  return [...events, say(log.slice(-2).join(' '))];
}

function afterKill(match, rng) {
  const g = match.game;
  if (g.monster.boss) return finish(match, 'party', `${g.monster.name} is dead. The heroes walk out into daylight.`);
  // Loot for every living hero. (A mimic fight clears the chest's message.)
  g.eventResult = null;
  g.loot = [];
  for (const id of living(g)) {
    const item = pick(LOOT, rng);
    const h = g.heroes[id];
    if (item.id === 'bonus') h.bonus += 1;
    if (item.id === 'dmg') h.dmg += 2;
    if (item.id === 'hp') { h.maxHp += 5; h.hp += 5; }
    if (item.id === 'potion') h.hp = Math.min(h.maxHp, h.hp + 10);
    g.loot.push({ id, text: item.text });
  }
  g.phase = 'loot';
  return [say(`Victory! The heroes search the bodies for loot.`)];
}

function resolveEvent(match, rng) {
  const g = match.game;
  const ev = EVENTS.find(e => e.id === g.rooms[g.room].event);
  const counts = {};
  for (const o of Object.values(g.eventVotes)) counts[o] = (counts[o] ?? 0) + 1;
  const top = Math.max(0, ...Object.values(counts));
  const choice = top ? pick(Object.keys(counts).filter(k => counts[k] === top), rng) : ev.options[ev.options.length - 1].id;
  const alive = living(g);
  const heroes = alive.map(id => g.heroes[id]);
  let text;
  switch (`${ev.id}:${choice}`) {
    case 'shrine:offer': heroes.forEach(h => { h.hp = Math.max(1, h.hp - 6); h.bonus += 2; }); text = 'Blood for power. Everyone −6 HP, +2 to all rolls.'; break;
    case 'bridge:run': {
      const fell = alive.filter(id => d(20, rng) + CLASSES[g.heroes[id].cls].bonus < 10);
      fell.forEach(id => { g.heroes[id].hp = Math.max(1, g.heroes[id].hp - 8); });
      text = fell.length ? `${fell.map(id => nameOf(match, id)).join(', ')} slipped and took 8.` : 'Everyone made it across!';
      break;
    }
    case 'bridge:climb': heroes.forEach(h => { h.hp = Math.max(1, h.hp - 4); }); text = 'A long, bloody climb. Everyone −4 HP.'; break;
    case 'chest:open':
      if (rng() < 0.5) { heroes.forEach(h => { h.dmg += 2; }); text = 'Weapons! Everyone deals +2 damage.'; }
      else { g.eventResult = { choice, text: 'The chest has teeth. A MIMIC attacks!' }; return [{ type: 'sfx', name: 'scream' }, ...startFight(match, MIMIC)]; }
      break;
    case 'healer:drink': {
      heroes.forEach(h => { h.hp = Math.min(h.maxHp, h.hp + 12); });
      const unlucky = pick(alive, rng);
      g.heroes[unlucky].bonus -= 2;
      text = `Warm and bitter. Everyone heals 12… and ${nameOf(match, unlucky)} feels a curse settle in (−2 to rolls).`;
      break;
    }
    case 'armory:weapons': heroes.forEach(h => { h.dmg += 2; }); text = 'Everyone deals +2 damage.'; break;
    case 'armory:armor': heroes.forEach(h => { h.maxHp += 6; h.hp += 6; }); text = 'Everyone gains +6 max HP.'; break;
    default: text = 'You move on.';
  }
  g.eventResult = { choice, text };
  g.phase = 'loot';
  g.loot = [];
  return [{ type: 'sfx', name: 'chime' }, say(text)];
}

function resolvePurge(match, rng) {
  const g = match.game;
  const counts = {};
  for (const t of Object.values(g.purgeVotes)) counts[t] = (counts[t] ?? 0) + 1;
  const skip = counts.skip ?? 0;
  const ranked = Object.entries(counts).filter(([t]) => t !== 'skip').sort((a, b) => b[1] - a[1]);
  const clear = ranked[0] && ranked[0][1] > skip && !(ranked[1] && ranked[1][1] === ranked[0][1]);
  g.phase = 'turn';
  if (!clear) { g.purgeResult = { id: null }; return [say('The party could not agree. Nobody is purged.')]; }
  const id = ranked[0][0];
  const h = g.heroes[id];
  if (id === g.cursed) {
    h.banished = true;
    h.hp = 0;
    for (const x of living(g)) g.heroes[x].hp = Math.min(g.heroes[x].maxHp, g.heroes[x].hp + 10);
    for (const [voter, t] of Object.entries(g.purgeVotes)) if (t === id) gain(match, voter, SCORE.purge);
    g.purgeResult = { id, cursed: true };
    g.cursedPurged = true;
    return [{ type: 'sfx', name: 'scream' }, { type: 'flash', text: 'The Cursed is purged!', tone: 'gold' }, say(`${nameOf(match, id)} was the Cursed! The darkness leaves them screaming. Everyone heals 10.`)];
  }
  h.hp = Math.max(1, Math.floor(h.hp / 2));
  g.purgeResult = { id, cursed: false };
  return [{ type: 'sfx', name: 'lose' }, say(`${nameOf(match, id)} was innocent. The purge burned half their life away.`)];
}

function finish(match, winner, reason) {
  const g = match.game;
  g.phase = 'over';
  const ids = Object.keys(g.heroes);
  if (winner === 'party') {
    for (const id of ids) if (id !== g.cursed) gain(match, id, SCORE.victory + (g.heroes[id].hp > 0 ? SCORE.survivor : 0));
    const mvp = ids.filter(id => id !== g.cursed).sort((a, b) => g.damage[b] - g.damage[a])[0];
    if (mvp) { gain(match, mvp, SCORE.mvp); g.mvp = mvp; }
  } else if (g.cursed) gain(match, g.cursed, SCORE.cursedWin);
  g.result = { winner, reason };
  return [{ type: 'sfx', name: winner === 'party' ? 'win' : 'lose' }, say(reason)];
}

export function act(match, pid, a, { rng = random } = {}) {
  const g = match.game;
  if (!g || !a || !(pid in g.heroes)) return;
  const h = g.heroes[pid];
  switch (a.type) {
    case 'class': {
      if (g.phase !== 'muster' || h || !(a.cls in CLASSES)) return;
      const c = CLASSES[a.cls];
      g.heroes[pid] = { cls: a.cls, hp: c.hp, maxHp: c.hp, bonus: 0, dmg: 0, abilityUsed: false, banished: false };
      if (Object.values(g.heroes).every(Boolean)) {
        if (g.cursed) g.inbox[g.cursed].push({ id: ++g.msgSeq, label: 'You are Cursed', text: 'You secretly serve the dungeon. When you attack, you may sabotage: the roll shows a fake miss and the monster hits harder. Once per dungeon, whisper to steer a monster at someone. You win if every other hero falls. If the party purges you, you lose.', urgent: false });
        return [{ type: 'sfx', name: 'reveal' }, ...enterRoom(match, rng)];
      }
      return [{ type: 'sfx', name: 'tap' }];
    }
    case 'ack':
      g.inbox[pid] = g.inbox[pid].filter(x => x.id !== a.id);
      return [];
    case 'act': {
      if (g.phase !== 'turn' || pid in g.actions) return;
      const clean = validAction(g, pid, a.action ?? {});
      if (!clean) return;
      g.actions[pid] = clean;
      // Spirits' guidance is optional; the turn rolls once every living hero has chosen.
      return living(g).every(id => id in g.actions) ? resolveTurn(match, rng) : [{ type: 'sfx', name: 'tap' }];
    }
    case 'eventVote': {
      if (g.phase !== 'event' || !living(g).includes(pid) || pid in g.eventVotes) return;
      const ev = EVENTS.find(e => e.id === g.rooms[g.room].event);
      if (!ev.options.some(o => o.id === a.option)) return;
      g.eventVotes[pid] = a.option;
      return living(g).every(id => id in g.eventVotes) ? resolveEvent(match, rng) : [];
    }
    case 'callPurge':
      return living(g).includes(pid) ? startPurge(match) : undefined;
    case 'purgeVote': {
      if (g.phase !== 'purge' || !living(g).includes(pid) || pid in g.purgeVotes) return;
      if (a.target !== 'skip' && (!living(g).includes(a.target) || a.target === pid)) return;
      g.purgeVotes[pid] = a.target;
      return living(g).every(id => id in g.purgeVotes) ? resolvePurge(match, rng) : [];
    }
  }
}

function startPurge(match) {
  const g = match.game;
  if (g.phase !== 'turn' || !g.cursed || g.cursedPurged || g.purgeUsed || living(g).length < 3) return;
  g.purgeUsed = true;
  g.phase = 'purge';
  g.purgeVotes = {};
  return [{ type: 'sfx', name: 'buzz' }, { type: 'flash', text: 'PURGE!', tone: 'red' }, say('A purge is called. Who among you is Cursed?')];
}

export function hostAct(match, a, { rng = random } = {}) {
  const g = match.game;
  if (!g || !a) return;
  switch (a.type) {
    case 'continue': return g.phase === 'loot' ? enterRoom(match, rng) : undefined;
    case 'resolve':
    case 'buzzer':
      if (g.phase === 'turn') return resolveTurn(match, rng);
      if (g.phase === 'event') return resolveEvent(match, rng);
      if (g.phase === 'purge') return resolvePurge(match, rng);
      return;
    case 'purge': return startPurge(match);
  }
}

export const tick = () => null;

// In one-device mode without a Cursed hero, nothing is secret: the shared
// screen collects everyone's action, so the device never needs passing.
export function pending(match) {
  const g = match.game;
  if (!g) return [];
  const mail = Object.keys(g.inbox).filter(id => g.inbox[id].length);
  if (g.phase === 'muster') return Object.keys(g.heroes).filter(id => !g.heroes[id]);
  if (!g.cursed) return [];
  if (g.phase === 'turn') return [...new Set([...mail, ...living(g).filter(id => !(id in g.actions))])];
  if (g.phase === 'purge') return living(g).filter(id => !(id in g.purgeVotes));
  return mail;
}

function common(match) {
  const g = match.game;
  const room = g.rooms[g.room];
  return {
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    phase: g.phase, gameNo: g.no, room: g.room, rooms: g.rooms.length,
    roomKind: room?.kind ?? null,
    heroes: g.heroes,
    monster: g.monster,
    turn: g.turn,
    log: g.log,
    event: room?.kind === 'event' ? EVENTS.find(e => e.id === room.event) : null,
    eventResult: g.eventResult,
    loot: g.loot,
    cursedMode: Boolean(g.cursed),
    canPurge: Boolean(g.cursed) && !g.cursedPurged && !g.purgeUsed && g.phase === 'turn' && living(g).length >= 3,
    purgeResult: g.purgeResult,
    living: living(g),
    damage: g.damage,
  };
}

export function publicView(match) {
  const g = match.game;
  const v = common(match);
  v.acted = g.phase === 'turn' ? living(g).filter(id => id in g.actions) : [];
  // Without a Cursed hero there are no secrets, so the shared screen can show the choices.
  if (!g.cursed && g.phase === 'turn') v.actions = g.actions;
  v.voted = g.phase === 'event' ? Object.keys(g.eventVotes) : g.phase === 'purge' ? Object.keys(g.purgeVotes) : [];
  v.handoffLabel = { muster: 'Choose your hero', turn: 'Your turn', purge: 'Secret purge vote' }[g.phase] ?? 'Secret message';
  if (g.phase === 'over') Object.assign(v, { result: g.result, cursed: g.cursed, gains: g.gains, mvp: g.mvp });
  return v;
}

export function playerView(match, pid) {
  const g = match.game;
  const v = common(match);
  v.inbox = g.inbox[pid];
  v.me = g.heroes[pid];
  v.amCursed = g.cursed === pid;
  v.whisperUsed = Boolean(g.whisperUsed);
  if (g.phase === 'turn') {
    v.myAction = g.actions[pid] ?? null;
    if (v.myAction) Object.assign(v, { actedCount: living(g).filter(id => id in g.actions).length, total: living(g).length });
  }
  if (g.phase === 'event') v.myVote = g.eventVotes[pid] ?? null;
  if (g.phase === 'purge') v.myVote = g.purgeVotes[pid] ?? null;
  if (g.phase === 'over') Object.assign(v, { result: g.result, cursed: g.cursed, gains: g.gains, mvp: g.mvp });
  return v;
}

// Tips for the waiting screens.
export const tips = [
  'A natural 20 hits for double damage; a natural 1 hurts you.',
  'Each class power works once per room. Use it before the boss, not after.',
  'Fallen heroes become spirits who guide the living: +3 to a roll.',
  'Defend when the monster is about to sweep the whole party.',
  'With a Cursed hero in the party, watch for misses that come right when it matters.',
];

// A practice bot hero: picks a class, attacks (heals a hurt friend now and then),
// votes the first way on events, and never calls a purge.
export function bot(match, pid, rng = random) {
  const g = match.game;
  if (!g || !(pid in g.heroes)) return null;
  if (g.inbox[pid]?.length) return { type: 'ack', id: g.inbox[pid][0].id };
  const h = g.heroes[pid];
  if (g.phase === 'muster') return h ? null : { type: 'class', cls: pick(Object.keys(CLASSES), rng) };
  if (!living(g).includes(pid)) return null;
  if (g.phase === 'turn' && !(pid in g.actions)) {
    const hurt = living(g).find(id => g.heroes[id].hp < g.heroes[id].maxHp * 0.35);
    if (hurt && rng() < 0.4) return { type: 'act', action: { type: 'heal', target: hurt } };
    if (!h.abilityUsed && rng() < 0.25) return { type: 'act', action: { type: 'ability' } };
    return { type: 'act', action: { type: 'attack' } };
  }
  if (g.phase === 'event' && !(pid in g.eventVotes)) {
    const ev = EVENTS.find(e => e.id === g.rooms[g.room].event);
    return ev ? { type: 'eventVote', option: ev.options[0].id } : null;
  }
  if (g.phase === 'purge' && !(pid in g.purgeVotes)) return { type: 'purgeVote', target: 'skip' };
  return null;
}
