// Plays hundreds of complete BHOOTBARI games with simulated players and checks
// the rules hold: games end, roles never leak, evidence tells the truth
// (except the one planted lie), and both sides can win.
import assert from 'node:assert/strict';
import * as H from './game.js';
import { checkChannels } from '../../platform/test/chat-rules.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

assert.deepEqual([4, 5, 6, 7, 9, 10, 12].map(n => H.spiritCount(n, 'auto')), [1, 1, 1, 2, 2, 3, 3]);

const wins = { humans: 0, spirits: 0 };
let saves = 0;
let signs = 0;
for (let seed = 1; seed <= 400; seed++) {
  const rng = seeded(seed);
  const n = 4 + (seed % 9);
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const m = H.newMatch(ids.map(id => ({ id, name: id.toUpperCase() })), { ...H.defaultOptions(), firstNight: seed % 2 ? 'calm' : 'deadly' });
  let now = 1000;
  const c = () => ({ now: (now += 50), rng });
  H.startGame(m, c());
  const g = m.game;
  const spirits = ids.filter(id => g.roles[id] === 'possessed');
  assert.equal(spirits.length, H.spiritCount(n, 'auto'));
  assert.equal(ids.filter(id => g.roles[id] === 'medium').length, 1);
  assert.equal(ids.filter(id => g.roles[id] === 'guardian').length, n >= 6 ? 1 : 0);

  // Nobody sees roles they shouldn't.
  assert.ok(!JSON.stringify(H.publicView(m)).includes('"roles"'));
  for (const id of ids) {
    const v = H.playerView(m, id);
    assert.equal(v.role.key, g.roles[id]);
    assert.ok(!JSON.stringify(v).includes('"roles"'));
    if (g.roles[id] === 'possessed') assert.deepEqual(new Set(v.role.mates), new Set(spirits.filter(s => s !== id)));
    else assert.equal(v.role.mates.length, 0);
  }

  for (const id of ids) H.act(m, id, { type: 'seen' }, c());
  assert.equal(g.phase, 'night');

  const chats = () => checkChannels(H, m, id => g.roles[id] === 'possessed');
  chats();
  let turns = 0;
  while (g.phase !== 'over') {
    assert.ok(++turns <= 60, 'game must end');
    chats();
    if (g.phase === 'night') {
      for (const id of [...g.alive]) {
        const role = g.roles[id];
        const others = g.alive.filter(x => x !== id);
        if (role === 'possessed') {
          const prey = g.alive.filter(x => g.roles[x] !== 'possessed');
          H.act(m, id, { type: 'hunt', target: prey[Math.floor(rng() * prey.length)] }, c());
          if (rng() < 0.3) H.act(m, id, { type: 'plant', on: true }, c());
        }
        if (role === 'medium') H.act(m, id, { type: 'read', target: others[Math.floor(rng() * others.length)] }, c());
        if (role === 'guardian') {
          const ok = g.alive.filter(x => x !== g.lastProtect);
          H.act(m, id, { type: 'protect', target: ok[Math.floor(rng() * ok.length)] }, c());
        }
        if (role === 'investigator') H.act(m, id, { type: 'search', room: H.ROOMS[Math.floor(rng() * 4)] }, c());
        if (g.phase === 'night') H.act(m, id, { type: 'sleep' }, c());
      }
      assert.ok(['dawn', 'over'].includes(g.phase), 'night resolves once everyone sleeps');
      if (g.dawn?.saved) saves++;
      for (const e of g.evidence) {
        const holders = g.alive.concat(g.dead.map(d => d.id)).filter(id => g.roles[id] === 'possessed' && g.chars[id][e.cat] === e.value);
        if (!e.planted) assert.ok(holders.length > 0, 'true evidence matches a Possessed');
      }
    }
    if (g.phase === 'dawn') H.hostAct(m, { type: 'continue' }, c());
    if (g.phase === 'day') {
      for (const d of g.dead) {
        const v = H.playerView(m, d.id);
        if (v.signOffer) { H.act(m, d.id, { type: 'sign', ...v.signOffer }, c()); signs++; }
        if (v.signAny) { H.act(m, d.id, { type: 'sign', cat: 'scent', value: 'rain' }, c()); signs++; }
      }
      if (rng() < 0.4) {
        H.act(m, g.alive[0], { type: 'dare' }, c());
        H.hostAct(m, { type: 'dareDone' }, c());
      }
      now = g.dayEndsAt;
      H.tick(m, c());
      assert.equal(g.phase, 'vote');
    }
    if (g.phase === 'vote') {
      // Humans lean toward the Possessed (they have clues); the Possessed vote for humans.
      for (const id of [...g.alive]) {
        const others = g.alive.filter(x => x !== id);
        const spirit = others.find(x => g.roles[x] === 'possessed');
        const humans = others.filter(x => g.roles[x] !== 'possessed');
        let target;
        if (g.roles[id] === 'possessed') target = humans[Math.floor(rng() * humans.length)];
        else target = rng() < 0.1 ? 'skip' : spirit && rng() < 0.45 ? spirit : others[Math.floor(rng() * others.length)];
        H.act(m, id, { type: 'vote', target }, c());
      }
      assert.ok(['verdict', 'over'].includes(g.phase));
    }
    if (g.phase === 'verdict') H.hostAct(m, { type: 'continue' }, c());
  }
  chats();
  wins[g.result.winner]++;
  const left = g.alive.filter(id => g.roles[id] === 'possessed').length;
  if (g.result.winner === 'humans') assert.equal(left, 0);
  else assert.ok(left >= g.alive.length - left);
  assert.equal(m.players.reduce((t, p) => t + p.score, 0), Object.values(g.gains).reduce((t, x) => t + x, 0));
}

const share = wins.humans / (wins.humans + wins.spirits);
assert.ok(share > 0.3 && share < 0.75, `balance is off: ${JSON.stringify(wins)}`);
assert.ok(saves > 0 && signs > 0);
console.log('haunt ok', { ...wins, guardianSaves: saves, ghostSigns: signs });
