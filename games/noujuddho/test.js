// Plays hundreds of NOUJUDDHO games at every table size with hunting bots.
// Checks: games always end, both fleets win (neither side has an edge),
// hidden ships never leak into the public view, the cyclone hits and lights
// up the right rows, the captaincy rotates, and scores add up.
// Created by S.A.D.A.T.
import assert from 'node:assert/strict';
import * as N from './game.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// A hunter: fire next to a hit that isn't sunk yet, else at a lit-up square, else anywhere.
function shot(view, t, rng) {
  const sea = view.teams[1 - t].sea;
  const isle = new Set(view.islands.map(([r, c]) => `${r},${c}`));
  const free = (r, c) => r >= 0 && c >= 0 && r < N.SIZE && c < N.SIZE && !sea.shots[`${r},${c}`] && !isle.has(`${r},${c}`);
  const sunk = new Set(sea.sunk.flatMap(s => s.cells.map(([r, c]) => `${r},${c}`)));
  const open = Object.entries(sea.shots).filter(([k, v]) => v === 'hit' && !sunk.has(k)).map(([k]) => k.split(',').map(Number));
  for (const [r, c] of open) for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (free(r + dr, c + dc)) return [r + dr, c + dc];
  const lit = sea.spotted.map(k => k.split(',').map(Number)).find(([r, c]) => free(r, c));
  if (lit) return lit;
  for (;;) { const r = Math.floor(rng() * N.SIZE), c = Math.floor(rng() * N.SIZE); if (free(r, c)) return [r, c]; }
}

function play(n, seed, options = {}) {
  const rng = seeded(seed);
  const ctx = { rng };
  const players = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));
  const m = N.newMatch(players, { ...N.defaultOptions(), ...options });
  N.startGame(m, ctx);
  const g = m.game;
  assert.equal(g.teams[0].members.length + g.teams[1].members.length, n);
  assert.ok(Math.abs(g.teams[0].members.length - g.teams[1].members.length) <= 1, 'teams are uneven');
  // Hiding: a bad fleet is refused, a good one is taken.
  assert.equal(N.act(m, g.teams[0].members[0], { type: 'fleet', ships: [] }, ctx), null);
  for (const team of g.teams) assert.ok(N.act(m, team.members[0], { type: 'fleet', ships: N.randomFleet(g.islands, rng) }, ctx));
  assert.equal(g.phase, 'fire');
  const captains = new Set();
  let steps = 0;
  while (g.phase !== 'over') {
    assert.ok(++steps < 400, 'game did not end');
    const [pid] = N.pending(m);
    const t = N.teamOf(g, pid);
    captains.add(pid);
    // Nobody else may fire.
    const other = g.teams[1 - t].members[0];
    assert.equal(N.act(m, other, { type: 'fire', r: 0, c: 0 }, ctx), null);
    const v = N.publicView(m);
    // Hidden ships: the public view holds only shots, lightning sightings and sunk ships.
    assert.equal(v.fleets, null, 'fleets leak before the end');
    for (const [tt, team] of g.teams.entries()) {
      const sea = v.teams[tt].sea;
      assert.deepEqual(Object.keys(sea).sort(), ['left', 'shots', 'spotted', 'sunk']);
      const unseen = team.fleet.filter(sh => !team.sunk.includes(sh.id)).flatMap(sh => sh.cells).filter(([r, c]) => !sea.shots[`${r},${c}`] && !sea.spotted.includes(`${r},${c}`));
      for (const [r, c] of unseen) assert.ok(!sea.sunk.some(x => x.cells.some(([a, b]) => a === r && b === c)), 'an afloat ship shows as sunk');
      // Another team's player view never carries this fleet.
      const outsider = g.teams[1 - tt].members[0];
      assert.ok(JSON.stringify(N.playerView(m, outsider).me.fleet) !== JSON.stringify(team.fleet), 'enemy fleet leaks to a player');
    }
    const [r, c] = shot(v, t, rng);
    assert.ok(N.act(m, pid, { type: 'fire', r, c }, ctx), 'a legal shot was refused');
  }
  if (g.landfallRound) assert.ok(g.landed || g.round < g.landfallRound, 'the cyclone never came');
  if (g.landed) for (const team of g.teams) for (const ship of team.fleet) for (const [r, c] of ship.cells) if (r === g.landfallRow) assert.equal(team.shots[`${r},${c}`], 'hit');
  if (n >= 4) assert.ok(captains.size >= 3, 'the captaincy did not rotate');
  const scored = m.players.reduce((a, p) => a + p.score, 0);
  assert.equal(scored, g.winner === 'draw' ? 0 : g.teams[g.winner].members.length);
  return g;
}

const wins = { 0: 0, 1: 0, draw: 0 };
const first = { won: 0, games: 0 };
let landed = 0;
let games = 0;
for (let n = 2; n <= 12; n++) {
  let byTeam = [0, 0];
  for (let i = 0; i < 60; i++) {
    const g = play(n, 500 * n + i);
    games++;
    wins[g.winner]++;
    if (g.winner !== 'draw') { byTeam[g.winner]++; first.games++; if (g.winner === g.first) first.won++; }
    if (g.landed) landed++;
  }
  assert.ok(byTeam[0] > 10 && byTeam[1] > 10, `one fleet always wins at ${n} players: ${byTeam}`);
}
// Going first is a small edge at most.
assert.ok(first.won / first.games < 0.62, `the first side wins too often: ${first.won}/${first.games}`);
for (let i = 0; i < 40; i++) play(6, 9000 + i, { landfall: 0, reveal: 'hits' });
for (let i = 0; i < 40; i++) play(3, 9100 + i, { landfall: 9 });
// Fire again after a hit: still ends, still fair enough.
let againFirst = 0;
for (let i = 0; i < 200; i++) { const g = play(4, 9200 + i, { again: 'yes' }); if (g.winner === g.first) againFirst++; }
assert.ok(againFirst < 130, `with fire-again the first side wins too often: ${againFirst}/200`);
console.log('noujuddho ok', { games, wins, firstSideWins: `${first.won}/${first.games}`, cycloneLanded: landed });
