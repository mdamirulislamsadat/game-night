// Plays hundreds of complete NASHKOTA games with simulated players and checks
// the rules hold: games end, roles never leak, the cards add up, chat goes
// only to the right people, and both sides win at every table size.
import assert from 'node:assert/strict';
import * as A from './game.js';
import { checkChannels } from '../../platform/test/chat-rules.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

assert.deepEqual([4, 6, 7, 10, 11, 12].map(n => A.saboteurCount(n, 'auto')), [1, 1, 2, 2, 3, 3]);

const bySize = {};
const why = {};
let saves = 0;
let engineerTips = 0;
for (let seed = 1; seed <= 900; seed++) {
  const rng = seeded(seed);
  const n = 4 + (seed % 9);
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const m = A.newMatch(ids.map(id => ({ id, name: id.toUpperCase() })), { ...A.defaultOptions(), reveal: seed % 3 !== 0, firstShift: seed % 4 ? 'calm' : 'deadly' });
  let now = 1000;
  const c = () => ({ now: (now += 50), rng });
  A.startGame(m, c());
  const g = m.game;
  const sabs = ids.filter(id => g.roles[id] === 'saboteur');
  assert.equal(sabs.length, A.saboteurCount(n, 'auto'));
  assert.ok(!JSON.stringify(A.publicView(m)).includes('"roles"'), 'roles leaked to the shared screen');
  for (const id of ids) {
    const v = A.playerView(m, id);
    assert.equal(v.role.key, g.roles[id]);
    if (g.roles[id] !== 'saboteur') assert.equal(v.role.mates.length, 0, 'crew never see who the saboteurs are');
    const chans = A.chatChannels(m, id).map(ch => ch.id);
    assert.equal(chans.includes('saboteurs'), g.roles[id] === 'saboteur' && sabs.length >= 2);
    assert.ok(!chans.includes('ghosts'), 'nobody is a ghost yet');
  }

  for (const id of ids) A.act(m, id, { type: 'seen' }, c());
  assert.equal(g.phase, 'shift');

  const suspects = new Set(); // what the Engineer has caught
  const chats = () => checkChannels(A, m, id => g.roles[id] === 'saboteur');
  chats();
  let rounds = 0;
  while (g.phase !== 'over') {
    assert.ok(++rounds <= 80, 'game must end');
    chats();
    if (g.phase === 'shift') {
      const before = JSON.stringify(g.repaired) + g.hull;
      let watched = null;
      for (const id of ids) {
        const v = A.playerView(m, id);
        const hand = v.hand;
        const alive = g.alive.includes(id);
        const role = g.roles[id];
        let card;
        if (role === 'saboteur') {
          const neg = hand.findIndex(x => x < 0);
          card = neg >= 0 && rng() < 0.75 ? neg : hand.indexOf(Math.max(...hand));
        } else {
          card = hand.indexOf(Math.max(...hand));
        }
        const a = { type: 'lock', card };
        if (alive && role === 'saboteur' && g.killsOn) {
          const prey = g.alive.filter(x => g.roles[x] !== 'saboteur');
          a.kill = prey[Math.floor(rng() * prey.length)];
          if (g.frenzy) a.kill2 = prey.find(x => x !== a.kill) ?? 'none';
        }
        if (alive && role === 'medic') {
          const ok = g.alive.filter(x => x !== g.lastShield);
          a.shield = ok[Math.floor(rng() * ok.length)];
        }
        if (alive && role === 'engineer') {
          const others = ids.filter(x => x !== id);
          const first = others[Math.floor(rng() * others.length)];
          a.monitor = [first, others.find(x => x !== first)];
          watched = a.monitor;
        }
        const handBefore = hand.length;
        A.act(m, id, a, c());
        if (g.phase === 'shift') assert.equal(g.hands[id].length, handBefore - 1, 'the played card leaves the hand');
      }
      assert.ok(['report', 'over'].includes(g.phase), 'everyone locked, so the shift resolves');
      const r = g.report;
      assert.equal(r.total, r.cards.reduce((t, x) => t + x, 0), 'the total matches the cards');
      assert.equal(r.ok, r.total >= r.target);
      assert.notEqual(JSON.stringify(g.repaired) + g.hull, before, 'every shift changes repairs or the hull');
      if (r.saved) saves++;
      for (const id of ids) {
        for (const msg of [...g.inbox[id]]) {
          engineerTips++;
          // A negative card means one of the two watched players is a saboteur; the crew guesses which.
          if (watched && msg.text.includes(' -')) suspects.add(watched[Math.floor(rng() * 2)]);
          A.act(m, id, { type: 'ack', id: msg.id }, c());
        }
      }
    }
    if (g.phase === 'report') A.hostAct(m, { type: 'continue' }, c());
    if (g.phase === 'meeting') {
      for (const d of g.dead) assert.ok(A.chatChannels(m, d.id).some(ch => ch.id === 'ghosts'), 'the dead get ghost chat');
      now = g.meetingEndsAt;
      A.tick(m, c());
      assert.equal(g.phase, 'vote');
    }
    if (g.phase === 'vote') {
      // The crew act on the Engineer's evidence when they have it, otherwise they guess.
      const caught = [...suspects].filter(x => g.alive.includes(x));
      for (const id of [...g.alive]) {
        const others = g.alive.filter(x => x !== id);
        let target;
        if (g.roles[id] === 'saboteur') target = others.filter(x => g.roles[x] !== 'saboteur')[0] ?? 'skip';
        else if (caught.length && rng() < 0.8) target = caught[0];
        else if (rng() < 0.2) target = 'skip';
        else {
          const sab = others.find(x => g.roles[x] === 'saboteur');
          target = sab && rng() < 0.3 ? sab : others[Math.floor(rng() * others.length)];
        }
        if (target === id) target = 'skip';
        A.act(m, id, { type: 'vote', target }, c());
      }
      assert.ok(['ejected', 'over'].includes(g.phase));
    }
    if (g.phase === 'ejected') A.hostAct(m, { type: 'continue' }, c());
  }

  const left = g.alive.filter(id => g.roles[id] === 'saboteur').length;
  if (g.result.winner === 'crew') assert.ok(left === 0 || g.repaired.length >= A.REPAIRS_TO_WIN);
  else assert.ok(g.hull <= 0 || left >= g.alive.length - left);
  assert.equal(m.players.reduce((t, p) => t + p.score, 0), Object.values(g.gains).reduce((t, x) => t + x, 0));
  chats();
  (bySize[n] ??= { crew: 0, saboteurs: 0 })[g.result.winner]++;
  ((why[n] ??= {})[g.result.reason] ??= 0);
  why[n][g.result.reason]++;
}
if (process.env.VERBOSE) for (const n of [8, 11, 12]) console.log(n, why[n]);

const shares = Object.fromEntries(Object.entries(bySize).map(([n, w]) => [n, Math.round((100 * w.crew) / (w.crew + w.saboteurs))]));
if (process.env.VERBOSE) console.log('crew win % by table size', shares);
for (const [n, s] of Object.entries(shares)) assert.ok(s >= 25 && s <= 75, `crew win ${s}% at ${n} players is unbalanced`);
assert.ok(saves > 0 && engineerTips > 0);
console.log('airlock ok', { crewWinPercentBySize: shares, medicSaves: saves, engineerTips });
