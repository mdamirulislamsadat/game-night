// Plays hundreds of complete PATALPURI runs with sensible simulated heroes
// and checks the rules hold: every run ends, HP stays in range, the Cursed
// hero stays secret, and the difficulty settings feel different.
import assert from 'node:assert/strict';
import * as D from './game.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const classes = Object.keys(D.CLASSES);
const results = {};
let purges = 0;
let mimics = 0;
for (let seed = 1; seed <= 1200; seed++) {
  const rng = seeded(seed);
  const n = 2 + (seed % 7);
  const difficulty = seed % 3 === 0 ? 'brutal' : 'normal';
  const length = seed % 2 ? 'short' : 'long';
  const cursed = seed % 5 === 0;
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const m = D.newMatch(ids.map(id => ({ id, name: id.toUpperCase() })), { length, difficulty, cursed });
  const c = () => ({ rng });
  D.startGame(m, c());
  const g = m.game;
  for (const id of ids) {
    assert.ok(!JSON.stringify(D.playerView(m, id)).includes('"cursed":"'), 'nobody learns the Cursed during the game');
    D.act(m, id, { type: 'class', cls: classes[Math.floor(rng() * classes.length)] }, c());
  }
  assert.notEqual(g.phase, 'muster');
  if (cursed && n >= 4) assert.ok(g.cursed && g.inbox[g.cursed].length === 1, 'the Cursed hero is told in secret');
  assert.ok(!JSON.stringify(D.publicView(m)).includes('"cursed":"'), 'the shared screen never names the Cursed');

  let steps = 0;
  while (g.phase !== 'over') {
    assert.ok(++steps < 3000, 'every run ends');
    for (const id of ids) for (const msg of [...g.inbox[id]]) D.act(m, id, { type: 'ack', id: msg.id }, c());
    if (g.phase === 'loot') { D.hostAct(m, { type: 'continue' }, c()); continue; }
    if (g.phase === 'event') {
      const ev = D.EVENTS.find(e => e.id === g.rooms[g.room].event);
      for (const id of [...ids]) if (g.phase === 'event' && g.heroes[id].hp > 0) D.act(m, id, { type: 'eventVote', option: ev.options[Math.floor(rng() * 2)].id }, c());
      if (g.phase === 'turn' && g.monster.name === 'Mimic') mimics++;
      continue;
    }
    if (g.phase === 'purge') {
      const living = ids.filter(id => g.heroes[id].hp > 0 && !g.heroes[id].banished);
      for (const id of living) {
        const others = living.filter(x => x !== id);
        const t = id !== g.cursed && others.includes(g.cursed) && rng() < 0.5 ? g.cursed : others[Math.floor(rng() * others.length)];
        D.act(m, id, { type: 'purgeVote', target: t }, c());
      }
      if (g.purgeResult?.cursed) purges++;
      continue;
    }
    // A turn: heal the hurt, use powers sometimes, otherwise attack. Spirits guide.
    if (cursed && g.turn === 2 && rng() < 0.3) { D.hostAct(m, { type: 'purge' }, c()); if (g.phase === 'purge') continue; }
    const living = ids.filter(id => g.heroes[id].hp > 0 && !g.heroes[id].banished);
    for (const id of ids) {
      if (g.phase !== 'turn') break;
      const h = g.heroes[id];
      if (h.banished) continue;
      if (h.hp <= 0) { if (living.length) D.act(m, id, { type: 'act', action: { type: 'guide', target: living[0] } }, c()); continue; }
      const hurt = living.find(x => g.heroes[x].hp < g.heroes[x].maxHp * 0.35);
      let action;
      if (!h.abilityUsed && rng() < 0.35) action = { type: 'ability' };
      else if (hurt && (h.cls === 'alchemist' || h.cls === 'bard' || rng() < 0.25)) action = { type: 'heal', target: hurt };
      else if (h.cls === 'warlord' && rng() < 0.25) action = { type: 'defend' };
      else action = { type: 'attack', sabotage: id === g.cursed && rng() < 0.6 };
      D.act(m, id, { type: 'act', action }, c());
    }
    for (const h of Object.values(g.heroes)) assert.ok(h.hp >= 0 && h.hp <= h.maxHp, `hero HP out of range ${h.hp}/${h.maxHp}`);
    if (g.monster) assert.ok(g.monster.hp >= 0 || g.phase !== 'turn');
  }
  const key = `${difficulty}/${length}${g.cursed ? '/cursed' : ''}`;
  (results[key] ??= { party: 0, dungeon: 0 })[g.result.winner]++;
  assert.equal(m.players.reduce((t, p) => t + p.score, 0), Object.values(g.gains).reduce((t, x) => t + x, 0));
  assert.ok(D.publicView(m).cursed === g.cursed, 'the Cursed is revealed at the end');
}

const rates = Object.fromEntries(Object.entries(results).map(([k, r]) => [k, Math.round((100 * r.party) / (r.party + r.dungeon))]));
if (process.env.VERBOSE) console.log(rates);
assert.ok(rates['normal/short'] >= 45 && rates['normal/short'] <= 85, `normal runs should usually be survivable: ${rates['normal/short']}%`);
assert.ok(rates['brutal/long'] < rates['normal/short'], 'brutal and long is harder');
assert.ok(purges > 0 && mimics > 0);
console.log('doom ok', { partyWinPercent: rates, cursedPurged: purges, mimicsSprung: mimics });
