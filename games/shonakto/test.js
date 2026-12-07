// Plays hundreds of SHONAKTO games at every table size with smart askers.
// Checks: every answer matches the portrait, flips are right (the secret guest
// never flips down), games end, both sides win, secrets stay out of the
// public view, the asker rotates, scores add up. Created by S.A.D.A.T.
import assert from 'node:assert/strict';
import * as S from './game.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// A smart asker picks the question that splits the guests still standing most evenly;
// a sloppy one asks at random, and sometimes guesses early.
function move(view, t, style, rng) {
  const me = view.teams[t];
  const up = view.guests.map((g, i) => i).filter(i => !me.down.includes(i));
  if (up.length === 1) return { type: 'guess', guest: up[0] };
  if (style === 'sloppy' && up.length <= 4 && rng() < 0.5) return { type: 'guess', guest: up[Math.floor(rng() * up.length)] };
  const open = S.QUESTIONS.filter(q => !me.asked.includes(q.id));
  if (!open.length) return { type: 'guess', guest: up[Math.floor(rng() * up.length)] };
  if (style === 'sloppy') return { type: 'ask', q: open[Math.floor(rng() * open.length)].id };
  const score = q => { const yes = up.filter(i => q.test(view.guests[i])).length; return Math.min(yes, up.length - yes); };
  return { type: 'ask', q: [...open].sort((a, b) => score(b) - score(a))[0].id };
}

function play(n, seed, styles = ['smart', 'smart'], options = {}) {
  const rng = seeded(seed);
  const ctx = { rng };
  const players = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));
  const m = S.newMatch(players, { ...S.defaultOptions(), questions: 'list', ...options });
  S.startGame(m, ctx);
  const g = m.game;
  assert.equal(g.guests.length, S.GUESTS);
  assert.deepEqual(S.wallFor(g.wallSeed), g.guests, 'the seed does not rebuild the same wall');
  assert.notEqual(g.teams[0].secret, g.teams[1].secret);
  const askers = new Set();
  let steps = 0;
  while (g.phase !== 'over') {
    assert.ok(++steps < 200, 'game did not end');
    const [pid] = S.pending(m);
    const t = S.teamOf(g, pid);
    askers.add(pid);
    // Only the asker of the side whose turn it is may act.
    assert.equal(S.act(m, g.teams[1 - t].members[0], { type: 'ask', q: 'old' }, ctx), null);
    const v = { ...S.publicView(m), guests: S.wallFor(S.publicView(m).wallSeed) };
    // Secrets: no side's guest is in the public view until the end.
    assert.equal(v.over, null);
    assert.ok(!JSON.stringify(v).includes('"secret"'), 'a secret guest leaks into the public view');
    const mine = S.playerView(m, pid);
    assert.equal(mine.me.secret, g.teams[t].secret);
    assert.ok(S.act(m, pid, move(v, t, styles[t], rng), ctx), 'a legal move was refused');
    // The guest being hunted never flips down on the hunting side's wall.
    for (const [tt, team] of g.teams.entries()) assert.ok(!team.down.includes(g.teams[1 - tt].secret) || g.phase === 'over' || m.options.wrong === 'skip', 'the secret guest flipped down');
  }
  // Every recorded answer matches the portrait.
  // Every guest still standing gives the same answers as the hidden guest.
  for (const [tt, team] of g.teams.entries()) {
    const secret = g.guests[g.teams[1 - tt].secret];
    for (const [i, guest] of g.guests.entries()) {
      if (team.down.includes(i)) continue;
      for (const qid of team.asked) { const q = S.QUESTIONS.find(x => x.id === qid); assert.equal(q.test(guest), q.test(secret), `guest ${i} should have flipped on ${qid}`); }
    }
  }
  if (n >= 4) assert.ok(askers.size >= 3, 'the asker did not rotate');
  const scored = m.players.reduce((a, p) => a + p.score, 0);
  assert.equal(scored, g.teams[g.winner].members.length);
  assert.ok(S.publicView(m).over.secrets.length === 2);
  return g;
}

let games = 0;
const wins = [0, 0];
const reasons = {};
let firstWins = 0;
for (let n = 2; n <= 12; n++) {
  const byTeam = [0, 0];
  for (let i = 0; i < 60; i++) {
    const g = play(n, 700 * n + i);
    games++;
    wins[g.winner]++;
    byTeam[g.winner]++;
    reasons[g.reason] = (reasons[g.reason] ?? 0) + 1;
    if (g.winner === g.first) firstWins++;
  }
  assert.ok(byTeam[0] > 12 && byTeam[1] > 12, `one side always wins at ${n}: ${byTeam}`);
}
// Going first is an edge, but not a sure thing.
assert.ok(firstWins / games < 0.68, `the first side wins too often: ${firstWins}/${games}`);
// A sloppy side still wins sometimes; a smart side wins more.
let smartWins = 0;
for (let i = 0; i < 200; i++) if (play(4, 30000 + i, i % 2 ? ['smart', 'sloppy'] : ['sloppy', 'smart']).winner === (i % 2 ? 0 : 1)) smartWins++;
assert.ok(smartWins > 100 && smartWins < 195, `smart vs sloppy: ${smartWins}/200`);
for (let i = 0; i < 60; i++) play(3, 40000 + i, ['sloppy', 'sloppy'], { wrong: 'skip' });
// Out loud (the default): the asker ends the turn, and each side crosses guests out by hand.
{
  const m = S.newMatch([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], S.defaultOptions());
  S.startGame(m, { rng: seeded(5) });
  const g = m.game;
  const [pid] = S.pending(m);
  const t = S.teamOf(g, pid);
  assert.equal(S.act(m, pid, { type: 'ask', q: 'old' }), null, 'the list is off when questions are spoken');
  const before = g.teams[t].down.length;
  const free = g.guests.map((x, i) => i).find(i => !g.teams[t].down.includes(i));
  assert.ok(S.act(m, pid, { type: 'cross', guest: free }));
  assert.equal(g.teams[t].down.length, before + 1, 'crossing out works');
  assert.ok(S.act(m, pid, { type: 'cross', guest: free }));
  assert.equal(g.teams[t].down.length, before, 'tapping again uncrosses');
  assert.ok(S.act(m, pid, { type: 'endturn' }));
  assert.equal(g.turn, 1 - t, 'the turn passes');
  assert.equal(S.publicView(m).spoken, true);
  // Against a side of bots, the list comes back (a bot can't hear you).
  const mb = S.newMatch([{ id: 'a', name: 'A' }, { id: 'bot:1', name: 'Bot 1' }], S.defaultOptions());
  S.startGame(mb, { rng: seeded(6) });
  assert.equal(S.publicView(mb).spoken, false);
}
console.log('shonakto ok', { games, wins, reasons, firstSideWins: `${firstWins}/${games}`, smartBeatsSloppy: `${smartWins}/200` });
