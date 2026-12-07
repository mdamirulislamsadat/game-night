// Plays hundreds of complete BONRAJ tournaments with simulated tamers and
// checks the rules hold: drafts fill every team, battles always end, HP stays
// in range, beasts evolve, scores add up, and no species is broken.
import assert from 'node:assert/strict';
import * as B from './game.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// The element wheel: everyone beats exactly two and loses to exactly two.
for (const a of B.WHEEL) {
  assert.equal(B.WHEEL.filter(b => B.beats(a, b)).length, 2);
  assert.equal(B.WHEEL.filter(b => B.beats(b, a)).length, 2);
}

const speciesRecord = Object.fromEntries(B.SPECIES.map(s => [s.name, { w: 0, l: 0 }]));
let evolutions = 0;
let longest = 0;
for (let seed = 1; seed <= 500; seed++) {
  const rng = seeded(seed);
  const n = 2 + (seed % 7);
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const m = B.newMatch(ids.map(id => ({ id, name: id.toUpperCase() })), { ...B.defaultOptions(), rounds: 2 + (seed % 3), wildLevel: seed % 2 ? 'tame' : 'feral' });
  const c = () => ({ now: 0, rng });
  B.startGame(m, c());
  const g = m.game;

  // Draft: only the player on the clock can pick.
  while (g.phase === 'draft') {
    const turn = B.pending(m)[0];
    const other = ids.find(x => x !== turn);
    assert.equal(B.act(m, other, { type: 'draft', index: 0 }, c()), undefined, 'picking out of turn is ignored');
    B.act(m, turn, { type: 'draft', index: Math.floor(rng() * g.pool.length) }, c());
  }
  for (const id of ids) {
    assert.equal(g.teams[id].length, 3, 'everyone drafts three beasts');
    assert.equal(new Set(g.teams[id].map(b => b.uid)).size, 3);
  }
  const startTeams = Object.fromEntries(ids.map(id => [id, g.teams[id].map(b => b.name)]));

  let steps = 0;
  while (g.phase !== 'over') {
    assert.ok(++steps < 2000, 'tournament must end');
    if (g.phase === 'standings') { B.hostAct(m, { type: 'continue' }, c()); continue; }
    if (g.phase === 'final') {
      for (const id of ids) if (id !== g.final.a && id !== g.final.b && g.battles[0].exchange === 0) B.act(m, id, { type: 'bet', winner: rng() < 0.5 ? g.final.a : g.final.b }, c());
    }
    const who = B.pending(m);
    if (!who.length) { B.hostAct(m, { type: 'hurry' }, c()); continue; }
    for (const id of who) {
      const v = B.playerView(m, id);
      const mine = v.battle.sides.find(s => s.owner === id);
      const alive = mine.beasts.map((b, i) => i).filter(i => mine.beasts[i].hp > 0);
      const beast = alive[Math.floor(rng() * alive.length)];
      const action = B.ACTIONS[Math.floor(rng() * 4)];
      B.act(m, id, { type: 'choose', beast, action }, c());
    }
    for (const battle of g.battles) {
      longest = Math.max(longest, battle.exchange);
      assert.ok(battle.exchange <= B.MAX_EXCHANGES);
      for (const [si, s] of battle.sides.entries()) {
        for (const [i, b] of s.beasts.entries()) {
          const team = s.owner === 'wild' ? battle.wild : g.teams[s.owner];
          const stats = team.find(x => x.uid === b.uid);
          assert.ok(b.hp >= 0 && b.hp <= stats.maxHp, `HP out of range: ${b.hp}/${stats.maxHp}`);
        }
      }
      if (battle.done && !battle.counted && battle.winner !== 'draw') {
        battle.counted = true;
        for (const s of battle.sides) {
          if (s.owner === 'wild') continue;
          for (const name of g.teams[s.owner].map(b => B.SPECIES.find(x => x.id === b.species).name)) {
            speciesRecord[name][battle.winner === s.owner ? 'w' : 'l']++;
          }
        }
      }
    }
  }
  assert.ok(ids.includes(g.result.champion), 'a player is champion');
  evolutions += ids.reduce((t, id) => t + g.teams[id].filter(b => b.evolved).length, 0);
  for (const id of ids) for (const b of g.teams[id]) if (b.evolved) assert.ok(b.xp >= B.EVOLVE_AT && b.name !== startTeams[id][g.teams[id].indexOf(b)]);
  assert.equal(m.players.reduce((t, p) => t + p.score, 0), Object.values(g.gains).reduce((t, x) => t + x, 0), 'scores match gains');
}

// No beast should be a must-pick or a dud.
const rates = Object.fromEntries(Object.entries(speciesRecord).map(([k, r]) => [k, Math.round((100 * r.w) / (r.w + r.l))]));
if (process.env.VERBOSE) console.log(rates);
for (const [name, rate] of Object.entries(rates)) assert.ok(rate >= 35 && rate <= 65, `${name} wins ${rate}% of battles`);
assert.ok(evolutions > 50, 'beasts evolve');
console.log('beastbound ok', { evolutions, longestBattle: longest, speciesWinRange: `${Math.min(...Object.values(rates))}–${Math.max(...Object.values(rates))}%` });
