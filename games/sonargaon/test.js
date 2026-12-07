// Plays hundreds of complete SONARGAON games with three kinds of bots:
// islanders (villages and towns), river lords (ghats and godowns) and traders
// (market, deals and loans). Checks the rules hold: games end, nothing goes
// negative, secrets stay out of the public view, scores add up, both the
// island and the river can win, and no seat or style always wins.
// Created by S.A.D.A.T.
import assert from 'node:assert/strict';
import * as S from './game.js';
import { GOODS, VERTS, LAYOUT, RING, pips } from '../../platform/web/three/sonar-data.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const siteValue = (lay, v) => VERTS[v].hexes.reduce((a, h) => a + pips(lay.nums[h]), 0);
const bestOf = (lay, list, rng) => { const top = [...list].sort((a, b) => siteValue(lay, b) - siteValue(lay, a)).slice(0, 3); return top[Math.floor(rng() * top.length)]; };
const can = (goods, cost) => Object.entries(cost).every(([k, n]) => goods[k] >= n);

// One decision for a bot, from what its own screen shows.
function bot(match, pid, style, rng) {
  const v = S.playerView(match, pid);
  const c = v.choices;
  const me = v.me;
  const best = list => bestOf(v.board.layout, list, rng);
  if (v.phase === 'setup') return c.village ? { type: 'place', vert: best(c.village) } : { type: 'road', edge: c.road[Math.floor(rng() * c.road.length)] };
  if (c.answer) {
    const O = c.answer;
    if (O.kind === 'trade' && rng() < 0.15 && me.taka >= 30) return { type: 'answer', counter: { give: { taka: 30 }, get: O.give } };
    if (O.kind === 'trade') return { type: 'answer', yes: rng() < 0.6 };
    return { type: 'answer', yes: O.kind === 'borrow' ? me.taka > O.amount + 200 && rng() < 0.7 : rng() < 0.5 };
  }
  if (c.bid) return { type: 'bid', amount: Math.min(c.bid.max, Math.floor(RING[c.bid.sq][3] * (style === 'river' ? 0.9 : rng() * 0.7))) };
  if (v.phase === 'roll') {
    if (me.jail && me.jamin) return { type: 'bail', how: 'card' };
    if (me.jail && me.taka > 300 && rng() < 0.5) return { type: 'bail', how: 'pay' };
    return { type: 'roll' };
  }
  if (v.phase === 'buy') {
    const price = RING[v.landing.sq][3];
    const keen = style === 'river' ? 1.0 : style === 'trader' ? 0.6 : 0.3;
    return me.taka >= price && (me.taka - price > 150 || rng() < keen) && rng() < keen + 0.3 ? { type: 'buy' } : { type: 'pass' };
  }
  if (v.phase !== 'act') return null;
  if (c.again) return { type: 'again' };
  // Pay the Mohajon back when possible; it blocks the crown.
  const moh = me.loans.find(l => l.lender === 'mohajon' && l.borrower === pid);
  if (moh && me.taka >= moh.owed + 50) return { type: 'repay', loan: moh.id };
  const g = me.goods;
  if (c.town.length && can(g, S.COST.town)) return { type: 'build', what: 'town', vert: c.town[0] };
  if (c.village.length && can(g, S.COST.village)) return { type: 'build', what: 'village', vert: best(c.village) };
  if (style !== 'river' && c.road.length && (me.freeRoads || (can(g, S.COST.road) && (!c.village.length || rng() < 0.3)))) return { type: 'build', what: 'road', edge: c.road[Math.floor(rng() * c.road.length)] };
  if (me.freeRoads && c.road.length) return { type: 'build', what: 'road', edge: c.road[0] };
  if (c.godown.length && me.taka > 250) return { type: 'build', what: 'godown', sq: c.godown[0] };
  if (c.deck && can(g, S.COST.scroll) && rng() < 0.5) return { type: 'build', what: 'scroll' };
  const playable = me.scrolls.find(s => !s.fresh && s.type !== 'sanad');
  if (playable && !me.played) {
    if (playable.type === 'shikari') return { type: 'play', scroll: 'shikari', hex: v.board.tiger === 9 ? 4 : 9 };
    if (playable.type === 'nobanno') return { type: 'play', scroll: 'nobanno', goods: ['moni', 'dhan'] };
    return { type: 'play', scroll: playable.type };
  }
  // The market: islanders buy what they lack, others sell surplus for taka.
  if (!v.market.closed) {
    const need = GOODS.find(k => S.COST.village[k] && !g[k]);
    if (style === 'island' && need && me.bought < S.BANK_BUYS && me.taka > v.prices.buy[need] + 100) return { type: 'bankbuy', good: need };
    const surplus = GOODS.find(k => g[k] > (style === 'island' ? 4 : 2));
    if (surplus) return { type: 'sell', good: surplus, n: 1 };
  }
  // Deals and loans, now and then.
  if (style === 'trader' && rng() < 0.15 && c.others.length) {
    const o = c.others[Math.floor(rng() * c.others.length)];
    const have = GOODS.find(k => g[k] > 0);
    if (have && o.goods > 0) return { type: 'offer', to: rng() < 0.4 ? 'all' : o.id, give: { goods: { [have]: 1 } }, get: { taka: 25 } };
  }
  if (style === 'trader' && rng() < 0.08 && c.others.length) {
    const o = c.others[Math.floor(rng() * c.others.length)];
    return rng() < 0.5 && me.taka >= 200
      ? { type: 'lend', to: o.id, amount: 100, rate: 0.1, due: 2, pledge: o.owned[0] ?? null }
      : { type: 'borrow', to: o.id, amount: 100, rate: 0.05, due: 4, pledge: me.owned[0] ?? null };
  }
  if (me.taka < 0) return { type: 'mohajon', amount: 100 };
  const mort = me.owned.find(i => !v.board.mortgaged.includes(i) && !(v.board.godowns[i] > 0));
  if (me.taka < 40 && mort != null && rng() < 0.5) return { type: 'mortgage', sq: mort };
  return { type: 'end' };
}

function play(n, seed, styles, opts = {}) {
  const rng = seeded(seed);
  const ctx = { rng };
  const players = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));
  const m = S.newMatch(players, { ...S.defaultOptions(), ...opts });
  S.startGame(m, ctx);
  const style = Object.fromEntries(players.map((p, i) => [p.id, styles[i % styles.length]]));
  let steps = 0;
  while (m.game.phase !== 'over') {
    if (++steps > 40000) throw new Error('game did not end: ' + m.game.phase + ' ' + JSON.stringify(S.publicView(m).log.slice(-6).map(e => e.en)));
    const who = S.pending(m);
    assert.ok(who.length, `nobody to act in phase ${m.game.phase}`);
    let acted = false;
    for (const pid of who) {
      const a = bot(m, pid, style[pid], rng);
      const ev = a && S.act(m, pid, a, ctx);
      if (ev) { acted = true; break; }
      // A refused action: fall back to the safe move for this phase.
      const fallback = m.game.phase === 'act' ? (m.game.again ? { type: 'again' } : { type: 'end' }) : m.game.phase === 'buy' ? { type: 'pass' } : m.game.phase === 'auction' ? { type: 'bid', amount: 0 } : m.game.phase === 'offer' ? { type: 'answer', yes: false } : m.game.phase === 'roll' ? { type: 'roll' } : null;
      if (fallback && S.act(m, pid, fallback, ctx)) { acted = true; break; }
    }
    assert.ok(acted, `stuck in ${m.game.phase}: ${JSON.stringify(S.publicView(m).log.slice(-2))}`);
    // Invariants after every step.
    const g = m.game;
    for (const id of g.order) {
      const P = g.p[id];
      for (const k of GOODS) assert.ok(P.goods[k] >= 0 && Number.isInteger(P.goods[k]), `negative goods ${k}`);
      assert.ok(Number.isFinite(P.taka), 'taka is not a number');
      assert.ok(P.taka >= 0 || g.phase === 'over', `negative taka: ${P.taka}`);
    }
    if (steps % 25 === 0 && g.phase !== 'over') {
      const pub = JSON.stringify(S.publicView(m));
      assert.ok(!pub.includes('"scrolls":['), 'scroll types leak into the public view');
      assert.ok(!pub.includes('sanad'), 'secret glory leaks into the public view: ' + pub.slice(Math.max(0, pub.indexOf('sanad') - 120), pub.indexOf('sanad') + 40));
      assert.ok(!pub.includes('"goods":{'), 'goods breakdown leaks into the public view');
      for (const id of g.order) {
        const pv = S.playerView(m, id);
        assert.ok(!JSON.stringify(pv.table).includes('"goods":{'), 'another player’s goods leak');
      }
    }
  }
  return m;
}

// --- Geometry sanity ---
assert.equal(VERTS.length, 54);

// --- Many games at every table size, mixed styles ---
const STYLES = ['island', 'river', 'trader'];
const wins = { island: 0, river: 0, trader: 0 };
const bySeat = {};
const reasons = { glory: 0, time: 0 };
const rounds = [];
const parts = { villages: 0, towns: 0, titles: 0, rivers: 0, bandars: 0, sanads: 0 };
let games = 0;
for (let n = 2; n <= 6; n++) {
  bySeat[n] = Array(n).fill(0);
  for (let i = 0; i < 60; i++) {
    const styles = [...STYLES.slice(i % 3), ...STYLES.slice(0, i % 3)];
    const m = play(n, 1000 * n + i, styles);
    const g = m.game;
    games++;
    reasons[g.reason]++;
    { const w = g.winner, c = S._internal.count(g, w); parts.villages += c.villages; parts.towns += 2 * c.towns; parts.titles += 2 * Object.values(g.titles).filter(x => x === w).length; parts.rivers += S.wholeRivers(g, w).length; parts.bandars += Object.keys(g.owner).filter(i => g.owner[i] === w && g.godowns[i] === 5).length; parts.sanads += g.p[w].scrolls.filter(x => x.type === 'sanad').length; }
    rounds.push(g.round);
    const winStyle = styles[Number(g.winner.slice(1)) % styles.length];
    wins[winStyle]++;
    bySeat[n][g.order.indexOf(g.winner)]++;
    // Scores add up: the winner gets SCORE.win, second place SCORE.second (3+ players).
    const totalScore = m.players.reduce((a, p) => a + p.score, 0);
    assert.equal(totalScore, S.SCORE.win + (n > 2 ? S.SCORE.second : 0));
    assert.ok(g.final.length === n);
  }
}

// Every style can win; none wins almost always.
for (const s of STYLES) assert.ok(wins[s] > games * 0.08, `${s} almost never wins: ${JSON.stringify(wins)}`);
for (const s of STYLES) assert.ok(wins[s] < games * 0.7, `${s} wins too often: ${JSON.stringify(wins)}`);
// Most games end by glory, not the clock.
assert.ok(reasons.glory > games * 0.5, `too many games run out of time: ${JSON.stringify(reasons)}`);
// The first seat doesn't dominate.
for (const [n, seats] of Object.entries(bySeat)) assert.ok(seats[0] < 60 * 0.6, `seat 1 wins too often at ${n}: ${seats}`);

// Fixed market and 15 glory still end.
for (let i = 0; i < 20; i++) play(4, 77 + i, STYLES, { market: 'fixed', goal: 15, fair: false, pot: false });

rounds.sort((a, b) => a - b);
console.log('sonargaon ok', { games, wins, reasons, medianRound: rounds[Math.floor(rounds.length / 2)], seats: bySeat, parts });
