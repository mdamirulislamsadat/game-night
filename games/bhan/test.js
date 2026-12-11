// Plays hundreds of complete BHAN games with random players and checks the
// rules never break: fair Faker picks, games always end, no secret leaks.
import assert from 'node:assert/strict';
import * as T from './game.js';
import { PACKS } from './words.js';
import { checkChannels } from '../../platform/test/chat-rules.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

for (const pack of PACKS) {
  for (const lang of ['en', 'bn']) {
    const words = pack.pairs.flat().map(w => w[lang]);
    assert.ok(words.every(Boolean), `a word in ${pack.name.en} has no ${lang}`);
    assert.equal(new Set(words).size, words.length, `duplicate ${lang} word in ${pack.name.en}`);
    assert.ok(words.length >= 8, `${pack.name.en} needs 8+ words for the last-chance list`);
  }
  for (const f of pack.families) assert.ok(f.length >= 8, `a family in ${pack.name.en} has fewer than 8 words`);
}

assert.deepEqual([3, 4, 5, 6, 8, 9, 12].map(n => T.fakerCount(n, 'auto')), [1, 1, 1, 2, 2, 3, 3]);
assert.equal(T.fakerCount(3, 3), 1, 'never more Fakers than half minus one');

// Fairness: over an evening of 24 games with 4 players, everyone fakes a similar amount.
{
  const rng = seeded(7);
  const m = T.newMatch(['A', 'B', 'C', 'D'].map(id => ({ id, name: id })), { ...T.defaultOptions(), roles: false });
  const times = { A: 0, B: 0, C: 0, D: 0 };
  let repeats = 0;
  let last = null;
  for (let i = 0; i < 24; i++) {
    T.startGame(m, { rng });
    const f = Object.keys(m.game.roles).find(id => m.game.roles[id] === 'blind');
    times[f]++;
    if (f === last) repeats++;
    last = f;
  }
  assert.ok(Math.max(...Object.values(times)) - Math.min(...Object.values(times)) <= 2, `uneven Faker picks: ${JSON.stringify(times)}`);
  assert.ok(repeats <= 2, `same Faker twice in a row ${repeats} times`);
}

// Hints read naturally in both languages: a Bangla "letter" is a whole grapheme.
{
  const m = T.newMatch(['a', 'b', 'c'].map(id => ({ id, name: id })), { ...T.defaultOptions(), mode: 'blind', dares: true });
  const rng = seeded(3);
  T.startGame(m, { rng });
  const g = m.game;
  g.word = { en: 'Fuchka', bn: 'ফুচকা' };
  const faker = Object.keys(g.roles).find(id => g.roles[id] === 'blind');
  for (const id of g.alive) T.act(m, id, { type: 'seen' }, { now: 1, rng });
  g.inbox[faker] = [];
  for (let i = 0; i < 3; i++) { T.act(m, faker, { type: 'dare' }, { now: 2, rng }); T.hostAct(m, { type: 'dareDone' }, { now: 3, rng }); }
  const hints = g.inbox[faker].map(x => x.text);
  assert.ok(hints[0].bn.includes('“ফু”') && hints[0].en.includes('“F”'), JSON.stringify(hints[0]));
  assert.ok(hints[1].bn.includes('“কা”') && hints[1].en.includes('“a”'), JSON.stringify(hints[1]));
}

const outcomes = { crew: 0, fakers: 0 };
let steals = 0;
let skips = 0;
for (let seed = 1; seed <= 400; seed++) {
  const rng = seeded(seed);
  const n = 3 + (seed % 10);
  const mode = ['blind', 'mirage', 'mixed'][seed % 3];
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const m = T.newMatch(ids.map(id => ({ id, name: id.toUpperCase() })), { ...T.defaultOptions(), mode });
  let now = 1000;
  const c = () => ({ now: (now += 50), rng });
  T.startGame(m, c());
  const g = m.game;
  const fakers = ids.filter(id => ['blind', 'mirage'].includes(g.roles[id]));
  assert.equal(fakers.length, T.fakerCount(n, 'auto'));

  // Secrets stay secret on the shared screen and on crew phones.
  const pub = JSON.stringify(T.publicView(m));
  assert.ok(!pub.includes(`"${g.word.en}"`) && !pub.includes(`"${g.word.bn}"`) && !pub.includes('"roles"'), 'public view leaked');
  for (const id of ids) {
    const card = T.playerView(m, id).card;
    if (g.roles[id] === 'blind') assert.equal(card.word, null);
    else if (g.roles[id] === 'mirage') { assert.equal(card.word, g.decoy); assert.equal(card.role, null); }
    else assert.equal(card.word, g.word);
  }

  // Every text on the cards comes in both languages.
  for (const id of ids) { const cd = T.playerView(m, id).card; assert.ok(cd.note.bn && cd.note.en && cd.category.bn); }
  for (const id of ids) T.act(m, id, { type: 'seen' }, c());
  assert.equal(g.phase, 'clues');
  assert.ok(g.roles[g.order[0]] !== 'blind', 'blind Faker never opens the round');

  // Only Blind Fakers know they're Fakers, so only they share a chat.
  const chats = () => checkChannels(T, m, id => g.roles[id] === 'blind');
  chats();
  let rounds = 0;
  while (g.phase !== 'over') {
    assert.ok(++rounds <= 40, 'game must end');
    chats();
    if (g.phase === 'clues') {
      if (rng() < 0.3) {
        T.act(m, g.alive[0], { type: 'dare' }, c());
        T.hostAct(m, { type: rng() < 0.7 ? 'dareDone' : 'dareSkip' }, c());
      }
      for (const id of ids) for (const msg of [...g.inbox[id]]) T.act(m, id, { type: 'ack', id: msg.id }, c());
      now = g.clueEndsAt;
      T.tick(m, c());
      assert.equal(g.phase, 'vote', 'clock runs out into the vote');
    }
    if (g.phase === 'vote') {
      // Mostly vote for someone (sometimes the Faker), sometimes skip.
      for (const id of [...g.alive]) {
        const others = g.alive.filter(x => x !== id);
        const fake = others.find(x => ['blind', 'mirage'].includes(g.roles[x]));
        const target = rng() < 0.15 ? 'skip' : fake && rng() < 0.5 ? fake : others[Math.floor(rng() * others.length)];
        T.act(m, id, { type: 'vote', target }, c());
      }
      for (const dead of ids.filter(x => !g.alive.includes(x))) T.act(m, dead, { type: 'bet', target: g.alive[0] }, c());
    }
    if (g.phase === 'lastchance') {
      // The list is the word's own family: the look-alike is always there.
      assert.equal(g.choices.length, 8);
      assert.ok(g.choices.includes(g.word) && g.choices.includes(g.decoy));
      const fam = PACKS.find(p => p.id === g.packId).families[g.family];
      assert.ok(g.choices.every(w => fam.includes(w)), 'a word from outside the family');
      const right = rng() < 0.25;
      if (right) steals++;
      T.act(m, g.guesser, { type: 'guess', word: right ? g.word.en : g.choices.find(w => w.en !== g.word.en).en }, c());
    }
    if (g.phase === 'out') {
      if (!g.lastOut.length) skips++;
      T.hostAct(m, { type: 'continue' }, c());
    }
  }

  chats();
  for (const msgs of Object.values(g.inbox)) for (const msg of msgs) assert.ok(msg.text.bn && msg.text.en && msg.label.bn, 'a message without Bangla');
  if (g.result.loserDare) assert.ok(g.result.loserDare.bn && g.result.loserDare.en, 'a dare without Bangla');
  outcomes[g.result.winner]++;
  const left = g.alive.filter(id => fakers.includes(id)).length;
  if (g.result.winner === 'crew') assert.equal(left, 0, 'crew only wins when every Faker is out');
  else assert.ok(left >= g.alive.length - left || g.stolen, 'Fakers win by parity or a steal');
  const total = m.players.reduce((t, p) => t + p.score, 0);
  assert.equal(total, Object.values(g.gains).reduce((t, x) => t + x, 0), 'scores match this game’s gains');
}

assert.ok(outcomes.crew > 20 && outcomes.fakers > 20, `both sides should win sometimes: ${JSON.stringify(outcomes)}`);
assert.ok(steals > 0 && skips > 0);
console.log('tell ok', { ...outcomes, steals, skippedRounds: skips });
