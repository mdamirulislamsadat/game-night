// SONARGAON rules. One roll works two boards: every field with that number pays
// goods to the villages around it, then your boat sails that far round the
// 40-square river ring. Goods build the island (roads, villages, towns,
// scrolls); taka buys the river (ghats, stations, mills, godowns, a Bandar).
// The market turns one into the other at prices that move with the seasons,
// news and supply. First to 10 glory (15 in a long game) wins.
//
//   setup (two villages and roads each) -> roll -> [buy | auction] -> act -> roll ...
//   offer (a trade or loan waits on its answer) and over.
// Pure state changes, no DOM, no network. Created by S.A.D.A.T.
import { random, shuffle, bagPick, fairPick, pick } from '../../platform/web/fair.js';
import { GOODS, LAYOUT, SUNDARBANS, RIVER, RING, JAIL, OWNABLE, VERTS, EDGES, HEX_VERTS, pips } from '../../platform/web/three/sonar-data.js';
import { bnDigits } from '../../platform/web/i18n.js';
import { SEASONS, NEWS, KOPAL, LETTERS, SCROLLS, SCROLL_DECK, COLORS } from './text.js';

export const meta = {
  id: 'sonargaon',
  title: 'SONARGAON',
  titleBn: 'সোনারগাঁও',
  tagline: 'Build the island, buy the river, ride the market.',
  taglineBn: 'দ্বীপ গড়ো, নদী কেনো, বাজারের ঢেউয়ে চড়ো।',
  minPlayers: 2,
  maxPlayers: 6,
  theme: 'sonargaon',
  bangla: true,
};

export const options = [
  { key: 'goal', label: { bn: 'জেতার গৌরব', en: 'Glory to win' }, type: 'seg', choices: [[10, { bn: '১০', en: '10' }], [15, { bn: '১৫ (লম্বা খেলা)', en: '15 (long game)' }]] },
  { key: 'years', label: { bn: 'সর্বোচ্চ সময়', en: 'Time limit' }, type: 'seg', choices: [[4, { bn: '৪ বছর', en: '4 years' }], [6, { bn: '৬ বছর', en: '6 years' }], [8, { bn: '৮ বছর', en: '8 years' }]], hint: { bn: 'প্রতি পালার শেষে ঋতু বদলায়; ৬ ঋতুতে এক বছর। সময় ফুরোলে সবচেয়ে বেশি গৌরব যার, সে জেতে।', en: 'The season turns every round; six seasons make a year. When time runs out, the most glory wins.' } },
  { key: 'market', label: { bn: 'বাজার', en: 'Market' }, type: 'seg', choices: [['moving', { bn: 'ওঠানামা করে', en: 'Moving' }], ['fixed', { bn: 'স্থির দাম', en: 'Fixed prices' }]] },
  { key: 'fair', label: { bn: 'ন্যায্য বাণিজ্য', en: 'Fair-trade guard' }, type: 'seg', choices: [[true, { bn: 'চালু', en: 'On' }], [false, { bn: 'বন্ধ', en: 'Off' }]], hint: { bn: 'চালু থাকলে এক দিকে তিন গুণের বেশি দামের লেনদেন চলবে না।', en: 'On: no trade where one side is worth more than three times the other.' } },
  { key: 'pot', label: { bn: 'খেয়াঘাটের হাঁড়ি', en: 'Kheya Ghat pot' }, type: 'seg', choices: [[true, { bn: 'চালু', en: 'On' }], [false, { bn: 'বন্ধ', en: 'Off' }]], hint: { bn: 'চালু থাকলে খাজনা আর জরিমানা হাঁড়িতে জমে; খেয়াঘাটে যে নামবে সে সব পাবে।', en: 'On: taxes and fines pile up in a pot for whoever lands on Kheya Ghat.' } },
];

export const defaultOptions = () => ({ goal: 10, years: 6, market: 'moving', fair: true, pot: true });

export const SCORE = { win: 3, second: 1 };
export const START_TAKA = 500;
export const SALARY = 200;
export const BAIL = 50;
export const COST = {
  road: { kath: 1, int: 1 },
  village: { kath: 1, int: 1, dhan: 1, goru: 1 },
  town: { dhan: 2, moni: 3 },
  scroll: { goru: 1, dhan: 1, moni: 1 },
};
export const LIMIT = { roads: 15, villages: 5, towns: 4 };
export const BASE_PRICE = { dhan: 20, goru: 30, kath: 20, int: 25, moni: 40 };
export const BUY_MARKUP = 1.5;      // the bank sells goods at half again the price
export const BANK_BUYS = 3;         // goods you can buy from the bank each turn
export const GODOWN_COST = { buriganga: 50, turag: 50, shitalakshya: 100, meghna: 100, padma: 150, jamuna: 150, karnaphuli: 200, sundarbans: 200 };
export const GODOWN_RENT = [1, 4, 10, 22, 32, 42]; // × base rent, by godowns (5 = Bandar)
export const RAIL_RENT = [0, 25, 50, 100, 200];
export const MOHAJON_RATE = 0.15;
export const LOAN = { amounts: [50, 100, 200, 300, 500], rates: [0, 0.05, 0.1, 0.2], dues: [2, 4, 6] };

const T = (bn, en) => ({ bn, en });
const say = (g, clip, core = false) => {
  // A big moment plays once a game at the "big moments" level; repeats only at "everything".
  const first = core && !g.said[clip];
  if (core) g.said[clip] = true;
  return { type: 'say', clip, core: first };
};
const sfx = name => ({ type: 'sfx', name });
const total = goods => GOODS.reduce((a, k) => a + (goods[k] ?? 0), 0);
const nm = (match, id) => match.players.find(p => p.id === id)?.name ?? '?';
const sq = i => RING[i];
const sqName = i => T(RING[i][1], RING[i][4]);
const goodName = k => T({ dhan: 'ধান', goru: 'গরু', kath: 'কাঠ', int: 'ইট', moni: 'মণি' }[k], { dhan: 'rice', goru: 'cows', kath: 'timber', int: 'bricks', moni: 'gems' }[k]);
const tk = n => T(`৳${bnDigits(n)}`, `৳${n}`);

// A new island every game: the fields and number discs are shuffled round the
// Sundarbans, and the hot numbers (6 and 8) never sit side by side.
const NEIGHBOURS = (() => {
  const n = LAYOUT.kinds.map(() => new Set());
  for (const e of EDGES) if (e.hexes.length === 2) { n[e.hexes[0]].add(e.hexes[1]); n[e.hexes[1]].add(e.hexes[0]); }
  return n.map(x => [...x]);
})();
export function dealIsland(rng = random) {
  const fields = LAYOUT.kinds.filter(k => k !== 'ban');
  const discs = LAYOUT.nums.filter(Boolean);
  for (let tries = 0; ; tries++) {
    const kinds = shuffle(fields, rng), nums = shuffle(discs, rng);
    kinds.splice(SUNDARBANS, 0, 'ban');
    nums.splice(SUNDARBANS, 0, null);
    const hot = h => nums[h] === 6 || nums[h] === 8;
    if (tries < 500 && nums.some((n, h) => hot(h) && NEIGHBOURS[h].some(hot))) continue;
    return { kinds, nums };
  }
}

// ---------------------------------------------------------------------------
// Match and game
// ---------------------------------------------------------------------------
export function newMatch(players, options, carry) {
  return {
    players: players.map(p => ({ id: String(p.id), name: p.name, score: p.score ?? 0 })),
    options: { ...defaultOptions(), ...options },
    carry: { starts: {}, lastStart: [], usedNews: [], usedKopal: [], usedLetters: [], ...(carry ?? {}) },
    game: null,
    gameNo: 0,
  };
}

export function startGame(match, { rng = random } = {}) {
  match.gameNo += 1;
  const ids = match.players.map(p => p.id);
  // Who starts goes round fairly from game to game.
  const [first] = fairPick(ids, 1, match.carry.starts, match.carry.lastStart, rng);
  match.carry.starts[first] = (match.carry.starts[first] ?? 0) + 1;
  match.carry.lastStart = [first];
  const order = [first, ...shuffle(ids.filter(id => id !== first), rng)];
  const p = {};
  order.forEach((id, i) => {
    p[id] = {
      color: i, goods: Object.fromEntries(GOODS.map(k => [k, 0])), taka: START_TAKA, at: 0, jail: null, jamin: 0,
      scrolls: [], shikaris: 0, freeRoads: 0, bought: 0, played: false, seen: 0,
    };
  });
  const g = {
    phase: 'setup', order, turn: 0, round: 1, season: 0, seq: 0, log: [],
    p, vert: {}, town: {}, edge: {}, owner: {}, godowns: {}, mortgaged: [],
    tiger: SUNDARBANS, dice: null, doubles: 0, again: false, landing: null, auction: null, offer: null,
    setup: { queue: [...order, ...[...order].reverse()], step: 'village', vert: null, round: 1 },
    market: { price: { ...BASE_PRICE }, trend: {}, closed: false, news: null, boom: null },
    builds: 0, loans: [], loanSeq: 0, pot: 0,
    titles: { highway: null, military: null, lord: null },
    deck: shuffle(SCROLL_DECK, rng), diceUsed: [], said: {}, winner: null, reason: null, final: null,
    layout: dealIsland(rng),
  };
  match.game = g;
  log(g, T('সোনারগাঁওয়ের ঘাটে নতুন মৌসুম। সবাই দুটো করে গ্রাম আর রাস্তা বসাও।', 'A new season at Sonargaon’s ghats. Everyone places two villages and two roads.'));
  return [say(g, 'sonargaon-intro', true), sfx('reveal')];
}

function log(g, t, extra = {}) {
  g.log.push({ seq: ++g.seq, ...t, ...extra });
  if (g.log.length > 80) g.log.splice(0, g.log.length - 80);
}

const current = g => (g.phase === 'setup' ? g.setup.queue[0] : g.order[g.turn]);
// Who still has to answer an offer: one player, or everyone else for an open offer.
export const responders = g => (!g.offer ? [] : g.offer.to === 'all' ? g.order.filter(id => id !== g.offer.from && !g.offer.answered.includes(id)) : [g.offer.to]);

export function pending(match) {
  const g = match.game;
  if (!g || g.phase === 'over') return [];
  if (g.phase === 'auction') return g.order.filter(id => !(id in g.auction.bids));
  if (g.phase === 'offer') return responders(g);
  return [current(g)];
}

// ---------------------------------------------------------------------------
// The island: corners, sides, who can build where
// ---------------------------------------------------------------------------
const free = (g, v) => g.vert[v] == null && VERTS[v].adj.every(a => g.vert[a] == null);
const ownsRoadAt = (g, pid, v) => VERTS[v].edges.some(e => g.edge[e] === pid);

export function villageSites(g, pid, setup = false) {
  return VERTS.filter(v => free(g, v.id) && (setup || ownsRoadAt(g, pid, v.id))).map(v => v.id);
}

export function roadSites(g, pid) {
  if (g.phase === 'setup') return VERTS[g.setup.vert].edges.filter(e => g.edge[e] == null);
  const out = [];
  for (const e of EDGES) {
    if (g.edge[e.id] != null) continue;
    const reach = [e.a, e.b].some(v => g.vert[v] === pid || (g.vert[v] == null && ownsRoadAt(g, pid, v)));
    if (reach) out.push(e.id);
  }
  return out;
}

export const townSites = (g, pid) => Object.keys(g.vert).map(Number).filter(v => g.vert[v] === pid && !g.town[v]);
const count = (g, pid) => {
  const vs = Object.keys(g.vert).filter(v => g.vert[v] === pid);
  return { villages: vs.filter(v => !g.town[v]).length, towns: vs.filter(v => g.town[v]).length, roads: Object.values(g.edge).filter(x => x === pid).length };
};

// The longest unbroken road: a depth-first walk, stopped by a rival's village.
export function longestRoad(g, pid) {
  const mine = Object.keys(g.edge).map(Number).filter(e => g.edge[e] === pid);
  let best = 0;
  const walk = (v, used, len) => {
    best = Math.max(best, len);
    if (g.vert[v] != null && g.vert[v] !== pid && len > 0) return;
    for (const e of VERTS[v].edges) {
      if (g.edge[e] !== pid || used.has(e)) continue;
      used.add(e);
      walk(EDGES[e].a === v ? EDGES[e].b : EDGES[e].a, used, len + 1);
      used.delete(e);
    }
  };
  for (const e of mine) { walk(EDGES[e].a, new Set(), 0); walk(EDGES[e].b, new Set(), 0); }
  return best;
}

// ---------------------------------------------------------------------------
// Glory
// ---------------------------------------------------------------------------
const ghatsOf = (g, pid) => Object.keys(g.owner).map(Number).filter(i => g.owner[i] === pid);
export const wholeRivers = (g, pid) => Object.keys(RIVER).filter(r => RING.every((s, i) => s[2] !== r || s[0] !== 'ghat' || g.owner[i] === pid));
const bandars = (g, pid) => ghatsOf(g, pid).filter(i => g.godowns[i] === 5).length;
const sanads = (g, pid) => g.p[pid].scrolls.filter(s => s.type === 'sanad').length;

export function glory(g, pid, secret = false) {
  const c = count(g, pid);
  return c.villages + 2 * c.towns
    + (g.titles.highway === pid ? 2 : 0) + (g.titles.military === pid ? 2 : 0) + (g.titles.lord === pid ? 2 : 0)
    + wholeRivers(g, pid).length + 2 * bandars(g, pid) + (secret ? sanads(g, pid) : 0);
}

const owesMohajon = (g, pid) => g.loans.some(l => l.borrower === pid && l.lender === 'mohajon');

// A title moves only when someone beats the holder (a tie keeps it).
function retitle(match, events) {
  const g = match.game;
  const award = (key, value, min, label) => {
    const holder = g.titles[key];
    let best = holder, top = holder ? value(holder) : min - 1;
    if (holder && top < min) { best = null; top = min - 1; }
    for (const id of g.order) { const v = value(id); if (v > top && v >= min) { best = id; top = v; } }
    if (best !== holder) {
      g.titles[key] = best;
      if (best) { log(g, T(`${nm(match, best)} পেল ${label.bn}! +২ গৌরব।`, `${nm(match, best)} takes ${label.en}! +2 glory.`)); events.push(sfx('powerup')); }
    }
  };
  award('highway', id => longestRoad(g, id), 5, T('মহাসড়ক', 'the Highway'));
  award('military', id => g.p[id].shikaris, 3, T('সেনাপতি', 'the Military'));
  award('lord', id => ghatsOf(g, id).length, 5, T('নদীর রাজা', 'River Lord'));
}

function checkWin(match, pid, events) {
  const g = match.game;
  if (g.phase === 'over' || current(g) !== pid || g.phase === 'setup') return false;
  if (glory(g, pid, true) < match.options.goal) return false;
  if (owesMohajon(g, pid)) {
    if (!g.said['owes-' + pid]) { g.said['owes-' + pid] = true; log(g, T(`${nm(match, pid)}-এর যথেষ্ট গৌরব, কিন্তু মহাজনের দেনা শোধ না করলে মুকুট মিলবে না!`, `${nm(match, pid)} has the glory, but no crown while they owe the Mohajon!`)); }
    return false;
  }
  finish(match, pid, 'glory', events);
  return true;
}

function worth(g, pid) {
  const P = g.p[pid];
  const goods = GOODS.reduce((a, k) => a + P.goods[k] * g.market.price[k], 0);
  const land = ghatsOf(g, pid).reduce((a, i) => a + (g.mortgaged.includes(i) ? sq(i)[3] / 2 : sq(i)[3]), 0);
  const debt = g.loans.filter(l => l.borrower === pid).reduce((a, l) => a + l.owed, 0) - g.loans.filter(l => l.lender === pid).reduce((a, l) => a + l.owed, 0);
  return P.taka + goods + land - debt;
}

function finish(match, winner, reason, events) {
  const g = match.game;
  g.phase = 'over';
  g.winner = winner;
  g.reason = reason;
  g.offer = null;
  g.auction = null;
  const ranked = [...g.order].sort((a, b) => glory(g, b, true) - glory(g, a, true) || worth(g, b) - worth(g, a));
  match.players.find(p => p.id === winner).score += SCORE.win;
  const second = ranked.find(id => id !== winner);
  if (second && g.order.length > 2) match.players.find(p => p.id === second).score += SCORE.second;
  g.final = ranked.map(id => ({ id, glory: glory(g, id, true), sanads: sanads(g, id), worth: Math.round(worth(g, id)) }));
  log(g, reason === 'glory'
    ? T(`${nm(match, winner)} জিতল! সোনারগাঁওয়ের নতুন রাজা।`, `${nm(match, winner)} wins! Sonargaon has a new king.`)
    : T(`সময় শেষ! সবচেয়ে বেশি গৌরব ${nm(match, winner)}-এর।`, `Time’s up! ${nm(match, winner)} has the most glory.`));
  events.push(say(g, 'win', true), sfx('win'), { type: 'flash', text: T(`${nm(match, winner)} জিতল!`, `${nm(match, winner)} wins!`), tone: 'gold' });
}

// ---------------------------------------------------------------------------
// Money: paying, the Mohajon, loans
// ---------------------------------------------------------------------------
// Nobody goes bankrupt: whoever can't pay borrows the rest from the Mohajon.
function pay(match, from, to, amount, events, { pot = false } = {}) {
  const g = match.game;
  amount = Math.max(0, Math.round(amount));
  const P = g.p[from];
  if (P.taka < amount) {
    const short = amount - P.taka;
    borrowMohajon(match, from, short, events, true);
  }
  P.taka -= amount;
  if (to) g.p[to].taka += amount;
  else if (pot && match.options.pot) g.pot += amount;
}

function borrowMohajon(match, pid, amount, events, forced = false) {
  const g = match.game;
  const loan = g.loans.find(l => l.borrower === pid && l.lender === 'mohajon');
  if (loan) loan.owed += amount;
  else g.loans.push({ id: ++g.loanSeq, lender: 'mohajon', borrower: pid, owed: amount, rate: MOHAJON_RATE, due: null, pledge: null });
  g.p[pid].taka += amount;
  log(g, forced
    ? T(`${nm(match, pid)}-এর টাকা কম, মহাজন ধার দিল ${tk(amount).bn}।`, `${nm(match, pid)} was short; the Mohajon lent ${tk(amount).en}.`)
    : T(`${nm(match, pid)} মহাজনের কাছে ${tk(amount).bn} ধার নিল।`, `${nm(match, pid)} borrowed ${tk(amount).en} from the Mohajon.`));
  events.push(say(g, 'sg-mohajon', true), sfx('coin'));
}

function transferSquare(g, i, to) {
  g.owner[i] = to;
}

// Interest, and loans that fall due, when the season turns.
function settleLoans(match, events) {
  const g = match.game;
  const season = SEASONS[g.season];
  for (const l of [...g.loans]) {
    const rate = l.lender === 'mohajon' ? (season.id === 'borsha' ? 0.2 : MOHAJON_RATE) : l.rate;
    l.owed = Math.ceil(l.owed * (1 + rate));
    if (l.due == null || g.round < l.due) continue;
    const B = g.p[l.borrower];
    g.loans.splice(g.loans.indexOf(l), 1);
    if (B.taka >= l.owed) {
      B.taka -= l.owed;
      g.p[l.lender].taka += l.owed;
      log(g, T(`${nm(match, l.borrower)} ${nm(match, l.lender)}-এর দেনা ${tk(l.owed).bn} শোধ করল।`, `${nm(match, l.borrower)} repaid ${nm(match, l.lender)} ${tk(l.owed).en}.`));
    } else if (l.pledge != null && g.owner[l.pledge] === l.borrower) {
      transferSquare(g, l.pledge, l.lender);
      log(g, T(`${nm(match, l.borrower)} দেনা শোধ করতে পারল না: বন্ধকি ${sqName(l.pledge).bn} গেল ${nm(match, l.lender)}-এর হাতে।`, `${nm(match, l.borrower)} couldn’t repay: the pledged ${sqName(l.pledge).en} goes to ${nm(match, l.lender)}.`));
      events.push(sfx('buzz'));
    } else {
      g.p[l.lender].taka += l.owed;
      log(g, T(`${nm(match, l.borrower)} শোধ করতে পারল না: মহাজন ${nm(match, l.lender)}-কে টাকা দিয়ে দেনা কিনে নিল।`, `${nm(match, l.borrower)} couldn’t repay: the Mohajon paid ${nm(match, l.lender)} and took over the debt.`));
      const moh = g.loans.find(x => x.borrower === l.borrower && x.lender === 'mohajon');
      if (moh) moh.owed += l.owed;
      else g.loans.push({ id: ++g.loanSeq, lender: 'mohajon', borrower: l.borrower, owed: l.owed, rate: MOHAJON_RATE, due: null, pledge: null });
      events.push(say(g, 'sg-mohajon', true));
    }
  }
}

// ---------------------------------------------------------------------------
// The market
// ---------------------------------------------------------------------------
function reprice(match, events = []) {
  const g = match.game;
  const m = g.market;
  const old = { ...m.price };
  if (match.options.market === 'fixed') { m.price = { ...BASE_PRICE }; m.trend = {}; return; }
  const season = SEASONS[g.season];
  const held = Object.fromEntries(GOODS.map(k => [k, g.order.reduce((a, id) => a + g.p[id].goods[k], 0)]));
  const mean = GOODS.reduce((a, k) => a + held[k], 0) / GOODS.length;
  const inflation = 1.02 ** (g.round - 1);
  for (const k of GOODS) {
    let f = (season.f?.[k] ?? 1) * (m.news?.f?.[k] ?? m.news?.f?.all ?? 1);
    if (m.news?.good === k && m.news.crash) f *= m.news.crash;
    if (m.news?.good === k && m.news.boom) f *= m.news.boom;
    f *= Math.min(1.5, Math.max(0.6, 1 + 0.035 * (mean - held[k])));             // supply
    if (k === 'kath' || k === 'int') f *= Math.min(1.4, 1 + 0.04 * g.builds);    // demand
    const hoarder = g.order.some(id => held[k] >= 6 && g.p[id].goods[k] > held[k] / 3 && g.order.length > 1);
    if (hoarder) f *= 1.15;                                                        // hoarding
    m.price[k] = Math.max(5, Math.round(BASE_PRICE[k] * f * inflation));
    m.trend[k] = m.price[k] > old[k] ? 1 : m.price[k] < old[k] ? -1 : 0;
  }
  const swings = GOODS.map(k => m.price[k] / old[k]);
  if (Math.max(...swings) > 1.4) events.push(say(g, 'sg-boom'));
  else if (Math.min(...swings) < 0.65) events.push(say(g, 'sg-crash'));
}

export const sellPrice = (g, k) => Math.round(g.market.price[k] * (SEASONS[g.season].sellBonus ?? 1));
export const buyPrice = (g, k) => Math.round(g.market.price[k] * BUY_MARKUP);

// ---------------------------------------------------------------------------
// The season turns: one round done
// ---------------------------------------------------------------------------
function newRound(match, events, rng) {
  const g = match.game;
  g.round += 1;
  if (g.round > match.options.years * 6) {
    const best = [...g.order].sort((a, b) => glory(g, b, true) - glory(g, a, true) || worth(g, b) - worth(g, a))[0];
    finish(match, best, 'time', events);
    return;
  }
  g.season = (g.round - 1) % 6;
  const season = SEASONS[g.season];
  settleLoans(match, events);
  // The news, from a bag so nothing repeats too soon.
  const pool = match.options.market === 'fixed' ? NEWS.filter(n => !n.f && !n.crash && !n.boom) : NEWS;
  const id = bagPick(pool.map(n => n.id), match.carry.usedNews, rng);
  const news = { ...NEWS.find(n => n.id === id) };
  if (news.crash || news.boom) news.good = GOODS[Math.floor(rng() * GOODS.length)];
  g.market.news = news;
  g.market.closed = Boolean(news.closed);
  const fill = s => s.replace('{g}', news.good ? (s === news.bn ? goodName(news.good).bn : goodName(news.good).en) : '');
  log(g, T(`ঋতু বদলাল: ${season.bn}। ${season.rule.bn}`, `The season turns: ${season.en}. ${season.rule.en}`), { kind: 'season' });
  log(g, T(`খবর: ${fill(news.bn)}`, `News: ${fill(news.en)}`), { kind: 'news' });
  if (news.sink) for (const pid of g.order) loseRandom(g, pid, 1, rng);
  events.push(season.clip ? say(g, season.clip, true) : say(g, 'sg-season'), sfx('chime'));
  if (news.clip) events.push(say(g, news.clip, true), sfx('thunder'));
  reprice(match, events);
  g.builds = 0;
}

function loseRandom(g, pid, n, rng) {
  const P = g.p[pid];
  const lost = [];
  for (let i = 0; i < n; i++) {
    const bag = GOODS.flatMap(k => Array(P.goods[k]).fill(k));
    if (!bag.length) break;
    const k = bag[Math.floor(rng() * bag.length)];
    P.goods[k] -= 1;
    lost.push(k);
  }
  return lost;
}

// ---------------------------------------------------------------------------
// Rolling: production, the tiger, the boat
// ---------------------------------------------------------------------------
// The dice are a shuffled deck of all 36 throws, so luck evens out over a game.
function throwDice(g, rng) {
  const i = Number(bagPick([...Array(36).keys()].map(String), g.diceUsed, rng));
  return [1 + Math.floor(i / 6), 1 + (i % 6)];
}

function produce(match, n, events) {
  const g = match.game;
  const season = SEASONS[g.season];
  const got = {};
  g.layout.nums.forEach((num, h) => {
    if (num !== n || h === g.tiger) return;
    const kind = g.layout.kinds[h];
    for (const v of HEX_VERTS[h]) {
      const pid = g.vert[v];
      if (pid == null) continue;
      const amount = (g.town[v] ? 2 : 1) * (season.double === kind ? 2 : 1);
      g.p[pid].goods[kind] += amount;
      (got[pid] ??= {})[kind] = (got[pid][kind] ?? 0) + amount;
    }
  });
  for (const [pid, gs] of Object.entries(got)) {
    const list = Object.entries(gs);
    log(g, T(`${nm(match, pid)} পেল ${list.map(([k, c]) => `${bnDigits(c)} ${goodName(k).bn}`).join(', ')}।`, `${nm(match, pid)} gets ${list.map(([k, c]) => `${c} ${goodName(k).en}`).join(', ')}.`), { kind: 'goods' });
  }
  if (Object.keys(got).length) events.push(sfx('coin'));
}

// The tiger hunts the leader: anyone with more than 7 goods loses half, then
// it sits on the leader's best field and the roller takes a good from them.
function seven(match, roller, events, rng) {
  const g = match.game;
  for (const pid of g.order) {
    const P = g.p[pid];
    const n = total(P.goods);
    if (n <= 7) continue;
    let drop = Math.floor(n / 2);
    while (drop-- > 0) { const k = [...GOODS].sort((a, b) => P.goods[b] - P.goods[a])[0]; P.goods[k] -= 1; }
    log(g, T(`${nm(match, pid)}-এর গোলা ভরা ছিল: অর্ধেক মাল বাঘের ভয়ে ফেলে দিতে হলো।`, `${nm(match, pid)} had too many goods: half are dropped in the panic.`));
  }
  const rivals = g.order.filter(id => id !== roller && Object.values(g.vert).includes(id));
  if (!rivals.length) return;
  const leader = rivals.sort((a, b) => glory(g, b) - glory(g, a) || total(g.p[b].goods) - total(g.p[a].goods))[0];
  const fields = g.layout.nums.map((n, h) => h).filter(h => h !== g.tiger && g.layout.nums[h] && HEX_VERTS[h].some(v => g.vert[v] === leader));
  if (fields.length) {
    const value = h => pips(g.layout.nums[h]) * HEX_VERTS[h].filter(v => g.vert[v] === leader).reduce((a, v) => a + (g.town[v] ? 2 : 1), 0);
    g.tiger = fields.sort((a, b) => value(b) - value(a))[0];
  }
  const [k] = loseRandom(g, leader, 1, rng);
  if (k) g.p[roller].goods[k] += 1;
  log(g, T(`সাত! বাঘ বেরিয়েছে, বসল ${nm(match, leader)}-এর সেরা মাঠে${k ? `; ${nm(match, roller)} নিল একটা ${goodName(k).bn}` : ''}।`, `Seven! The tiger is out, on ${nm(match, leader)}’s best field${k ? `; ${nm(match, roller)} takes a ${goodName(k).en}` : ''}.`), { kind: 'tiger' });
  events.push(say(g, 'tiger', true), sfx('scream'), { type: 'flash', text: T('বাঘ!', 'TIGER!'), tone: 'red' });
}

function toJail(match, pid, events) {
  const g = match.game;
  g.p[pid].at = JAIL;
  g.p[pid].jail = { tries: 0 };
  g.again = false;
  g.doubles = 0;
  log(g, T(`${nm(match, pid)} গেল থানায়।`, `${nm(match, pid)} goes to the Thana.`), { kind: 'jail' });
  events.push(say(g, 'sg-thana', true), sfx('buzz'));
}

function sail(match, pid, steps, events, rng) {
  const g = match.game;
  const P = g.p[pid];
  const from = P.at;
  P.at = (P.at + steps + 40) % 40;
  if (steps > 0 && from + steps >= 40) {
    P.taka += SALARY;
    log(g, T(`${nm(match, pid)} সদরঘাট পেরিয়ে পেল ${tk(SALARY).bn}।`, `${nm(match, pid)} passes Sadarghat: ${tk(SALARY).en}.`));
    events.push(say(g, 'sg-sadarghat'), sfx('coin'));
  }
  land(match, pid, events, rng);
}

export function rent(g, i, roll) {
  const [kind, , river, price] = sq(i);
  const owner = g.owner[i];
  if (owner == null || g.mortgaged.includes(i)) return 0;
  const season = SEASONS[g.season];
  let r;
  if (kind === 'ghat') {
    const base = Math.round(price * 0.08);
    const n = g.godowns[i] ?? 0;
    r = n ? base * GODOWN_RENT[n] : base * (wholeRivers(g, owner).includes(river) ? 2 : 1);
  } else if (kind === 'rail') {
    r = RAIL_RENT[ghatsOf(g, owner).filter(j => sq(j)[0] === 'rail').length];
  } else {
    r = roll * (ghatsOf(g, owner).filter(j => sq(j)[0] === 'mill').length === 2 ? 10 : 4);
  }
  return Math.round(r * (season.rent ?? 1));
}

function land(match, pid, events, rng, depth = 0) {
  const g = match.game;
  const P = g.p[pid];
  const i = P.at;
  const [kind, , , price] = sq(i);
  if (OWNABLE.has(kind)) {
    const owner = g.owner[i];
    if (owner == null) {
      g.landing = { sq: i };
      g.phase = 'buy';
      log(g, T(`${nm(match, pid)} ভিড়ল ${sqName(i).bn}-এ (${tk(price).bn})।`, `${nm(match, pid)} docks at ${sqName(i).en} (${tk(price).en}).`));
      return;
    }
    if (owner !== pid) {
      const due = rent(g, i, g.dice ? g.dice[0] + g.dice[1] : 7);
      if (due > 0) {
        pay(match, pid, owner, due, events);
        log(g, T(`${nm(match, pid)} ${sqName(i).bn}-এ ভাড়া দিল ${nm(match, owner)}-কে ${tk(due).bn}।`, `${nm(match, pid)} pays ${nm(match, owner)} ${tk(due).en} rent at ${sqName(i).en}.`), { kind: 'rent' });
        events.push(say(g, 'sg-rent'), sfx('coin'));
      }
    }
  } else if (kind === 'tax') {
    pay(match, pid, null, price, events, { pot: true });
    log(g, T(`${nm(match, pid)} ${sqName(i).bn} দিল ${tk(price).bn}।`, `${nm(match, pid)} pays ${sqName(i).en}: ${tk(price).en}.`));
    events.push(sfx('coin'));
  } else if (kind === 'gojail') {
    toJail(match, pid, events);
  } else if (kind === 'free' && match.options.pot && g.pot > 0) {
    P.taka += g.pot;
    log(g, T(`${nm(match, pid)} খেয়াঘাটের হাঁড়ি পেল: ${tk(g.pot).bn}!`, `${nm(match, pid)} wins the Kheya Ghat pot: ${tk(g.pot).en}!`));
    g.pot = 0;
    events.push(say(g, 'kit-bravo'), sfx('win'));
  } else if (kind === 'kopal' || kind === 'letter') {
    drawCard(match, pid, kind, events, rng, depth);
  }
  if (g.phase !== 'buy' && g.phase !== 'over') g.phase = 'act';
}

function drawCard(match, pid, kind, events, rng, depth) {
  const g = match.game;
  const P = g.p[pid];
  const deck = kind === 'kopal' ? KOPAL : LETTERS;
  const id = bagPick(deck.map(c => c.id), kind === 'kopal' ? match.carry.usedKopal : match.carry.usedLetters, rng);
  const card = deck.find(c => c.id === id);
  log(g, T(`${kind === 'kopal' ? 'কপাল' : 'জমিদারের চিঠি'}: ${card.bn}`, `${kind === 'kopal' ? 'Kopal' : 'Zamindar’s Letter'}: ${card.en}`), { kind: 'card', who: pid });
  events.push(sfx('twist'));
  switch (`${kind}:${id}`) {
    case 'kopal:go': P.at = 0; P.taka += SALARY; break;
    case 'kopal:jail': case 'letter:jail': toJail(match, pid, events); break;
    case 'kopal:bail': case 'letter:bail': P.jamin += 1; break;
    case 'kopal:race': P.taka += 100; break;
    case 'kopal:leak': pay(match, pid, null, 50, events, { pot: true }); break;
    case 'kopal:back': if (depth < 2) { P.at = (P.at + 37) % 40; land(match, pid, events, rng, depth + 1); } break;
    case 'kopal:rail': {
      if (depth >= 2) break;
      let j = P.at;
      do j = (j + 1) % 40; while (sq(j)[0] !== 'rail');
      if (j < P.at) P.taka += SALARY;
      P.at = j;
      land(match, pid, events, rng, depth + 1);
      break;
    }
    case 'kopal:rice': P.goods.dhan += 2; break;
    case 'kopal:dakat': loseRandom(g, pid, 2, rng); break;
    case 'kopal:gem': P.goods.moni += 1; break;
    case 'letter:khajna': {
      const c = count(g, pid);
      pay(match, pid, null, 20 * c.villages + 40 * c.towns, events, { pot: true });
      break;
    }
    case 'letter:feast': for (const id2 of g.order) if (id2 !== pid) pay(match, id2, pid, 25, events); break;
    case 'letter:hoard': {
      const hoarder = [...g.order].sort((a, b) => Math.max(...GOODS.map(k => g.p[b].goods[k])) - Math.max(...GOODS.map(k => g.p[a].goods[k])))[0];
      if (Math.max(...GOODS.map(k => g.p[hoarder].goods[k])) >= 4) {
        pay(match, hoarder, null, 100, events, { pot: true });
        log(g, T(`মজুতদার ${nm(match, hoarder)} জরিমানা দিল ৳১০০।`, `The hoarder, ${nm(match, hoarder)}, pays ৳100.`));
      }
      break;
    }
    case 'letter:repair': {
      const n = ghatsOf(g, pid).reduce((a, j) => a + (g.godowns[j] === 5 ? 0 : g.godowns[j] ?? 0), 0);
      pay(match, pid, null, 25 * n + 100 * bandars(g, pid), events, { pot: true });
      break;
    }
    case 'letter:inherit': P.taka += 150; break;
    case 'letter:refund': P.taka += 50; break;
    case 'letter:timber': if (P.goods.kath > 0) P.goods.kath -= 1; else pay(match, pid, null, 40, events, { pot: true }); break;
    case 'letter:road': P.freeRoads += 1; break;
  }
}

// ---------------------------------------------------------------------------
// Turns
// ---------------------------------------------------------------------------
function startTurn(match, events) {
  const g = match.game;
  const pid = current(g);
  const P = g.p[pid];
  g.phase = 'roll';
  g.again = false;
  g.doubles = 0;
  P.bought = 0;
  P.played = false;
  for (const s of P.scrolls) s.fresh = false;
  events.push({ type: 'vibrate', pattern: [60, 40, 60], to: [pid] });
}

function endTurn(match, events, rng) {
  const g = match.game;
  const pid = current(g);
  g.p[pid].seen = g.seq;
  g.turn = (g.turn + 1) % g.order.length;
  if (g.turn === 0) newRound(match, events, rng);
  if (g.phase === 'over') return;
  startTurn(match, events);
}

function roll(match, pid, events, rng, { jailRoll = false } = {}) {
  const g = match.game;
  const P = g.p[pid];
  const d = throwDice(g, rng);
  g.dice = d;
  const n = d[0] + d[1];
  const doubles = d[0] === d[1];
  log(g, T(`${nm(match, pid)} দান ফেলল: ${bnDigits(d[0])} + ${bnDigits(d[1])} = ${bnDigits(n)}${doubles ? ' (জোড়া!)' : ''}।`, `${nm(match, pid)} rolls ${d[0]} + ${d[1]} = ${n}${doubles ? ' (doubles!)' : ''}.`), { kind: 'roll' });
  events.push({ type: 'dice', values: d, sides: 6, who: nm(match, pid), clip: `num-${n}` });
  if (!g.said.turn) events.push(say(g, 'turn', true));
  if (n === 7) seven(match, pid, events, rng); else produce(match, n, events);
  if (jailRoll) {
    P.jail.tries += 1;
    if (!doubles && P.jail.tries < 3) {
      log(g, T(`${nm(match, pid)} থানাতেই রইল (${bnDigits(P.jail.tries)}/৩)।`, `${nm(match, pid)} stays in the Thana (${P.jail.tries}/3).`));
      g.phase = 'act';
      return;
    }
    if (!doubles) pay(match, pid, null, BAIL, events, { pot: true });
    P.jail = null;
    log(g, T(`${nm(match, pid)} থানা থেকে ছাড়া পেল।`, `${nm(match, pid)} walks out of the Thana.`));
    sail(match, pid, n + (SEASONS[g.season].sail ?? 0), events, rng);
    return;
  }
  if (doubles) {
    g.doubles += 1;
    if (g.doubles >= 3) { toJail(match, pid, events); g.phase = 'act'; return; }
    g.again = true;
  }
  sail(match, pid, n + (SEASONS[g.season].sail ?? 0), events, rng);
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
const can = (goods, cost) => Object.entries(cost).every(([k, n]) => goods[k] >= n);
const spend = (goods, cost) => { for (const [k, n] of Object.entries(cost)) goods[k] -= n; };

export function riverCanBuild(g, pid, i) {
  const [kind, , river] = sq(i);
  if (kind !== 'ghat' || g.owner[i] !== pid || !wholeRivers(g, pid).includes(river)) return false;
  const same = RING.map((s, j) => j).filter(j => sq(j)[2] === river && sq(j)[0] === 'ghat');
  if (same.some(j => g.mortgaged.includes(j))) return false;
  const n = g.godowns[i] ?? 0;
  return n < 5 && same.every(j => (g.godowns[j] ?? 0) >= n);
}

// Goods and taka on each side of a trade, valued at today's prices.
const value = (g, side) => (side.taka ?? 0) + GOODS.reduce((a, k) => a + (side.goods?.[k] ?? 0) * g.market.price[k], 0);
const hasSide = (P, side) => (side.taka ?? 0) <= P.taka && GOODS.every(k => (side.goods?.[k] ?? 0) <= P.goods[k]);
const cleanSide = s => ({ taka: Math.max(0, Math.floor(Number(s?.taka) || 0)), goods: Object.fromEntries(GOODS.map(k => [k, Math.max(0, Math.floor(Number(s?.goods?.[k]) || 0))])) });

export function fairTrade(g, give, get) {
  const a = value(g, give), b = value(g, get);
  if (!a && !b) return false;
  return Math.max(a, b) <= 3 * Math.max(1, Math.min(a, b));
}

export function act(match, pid, a, { rng = random } = {}) {
  const g = match.game;
  if (!g || g.phase === 'over' || !a || typeof a !== 'object') return null;
  const events = [];
  const P = g.p[pid];
  if (!P) return null;
  const me = current(g) === pid;

  // --- Setup: two villages and two roads each, in snake order ---
  if (g.phase === 'setup') {
    if (!me) return null;
    const S = g.setup;
    if (S.step === 'village' && a.type === 'place' && villageSites(g, pid, true).includes(a.vert)) {
      g.vert[a.vert] = pid;
      S.vert = a.vert;
      S.step = 'road';
      // The second village pays one of each field around it.
      if (S.queue.length <= g.order.length) for (const h of VERTS[a.vert].hexes) { const k = g.layout.kinds[h]; if (GOODS.includes(k)) P.goods[k] += 1; }
      log(g, T(`${nm(match, pid)} গ্রাম বসাল।`, `${nm(match, pid)} founds a village.`));
      events.push(sfx('snap'));
      return events;
    }
    if (S.step === 'road' && a.type === 'road' && roadSites(g, pid).includes(a.edge)) {
      g.edge[a.edge] = pid;
      S.queue.shift();
      S.step = 'village';
      S.vert = null;
      events.push(sfx('click'));
      if (!S.queue.length) {
        log(g, T('দ্বীপ তৈরি। এবার নৌকা ভাসাও!', 'The island is settled. Now, to the boats!'));
        g.turn = 0;
        g.phase = 'roll';
        startTurn(match, events);
      }
      return events;
    }
    return null;
  }

  // --- Answering a trade or a loan ---
  if (g.phase === 'offer') {
    const O = g.offer;
    if (!responders(g).includes(pid) || a.type !== 'answer') return null;
    // A counter-offer: the answer becomes a new offer back to whoever asked.
    if (a.counter && O.kind === 'trade') {
      const give = cleanSide(a.counter.give), get = cleanSide(a.counter.get);
      if (!value(g, give) && !value(g, get)) return null;
      if (!hasSide(P, give) || !hasSide(g.p[O.from], get)) return null;
      if (match.options.fair && !fairTrade(g, give, get)) return null;
      g.offer = { kind: 'trade', from: pid, to: O.from, give, get, answered: [], counter: true };
      log(g, T(`${nm(match, pid)} পাল্টা প্রস্তাব দিল ${nm(match, O.from)}-কে।`, `${nm(match, pid)} makes ${nm(match, O.from)} a counter-offer.`));
      events.push(sfx('select'), { type: 'vibrate', pattern: [80, 60, 80], to: [O.from] });
      return events;
    }
    if (!a.yes) {
      O.answered.push(pid);
      log(g, T(`${nm(match, pid)} রাজি হলো না।`, `${nm(match, pid)} says no.`));
      events.push(sfx('buzz'));
      if (O.to !== 'all' || !responders(g).length) { g.phase = 'act'; g.offer = null; }
      return events;
    }
    g.phase = 'act';
    g.offer = null;
    const partner = pid;
    const from = g.p[O.from], to = g.p[partner];
    if (O.kind === 'trade') {
      if (!hasSide(from, O.give) || !hasSide(to, O.get)) { log(g, T('লেনদেন আর সম্ভব নয়।', 'That trade is no longer possible.')); return events; }
      for (const [X, Y, side] of [[from, to, O.give], [to, from, O.get]]) {
        X.taka -= side.taka; Y.taka += side.taka;
        for (const k of GOODS) { X.goods[k] -= side.goods[k]; Y.goods[k] += side.goods[k]; }
      }
      log(g, T(`${nm(match, O.from)} আর ${nm(match, partner)}-এর লেনদেন হলো।`, `${nm(match, O.from)} and ${nm(match, partner)} make a deal.`), { kind: 'trade' });
      events.push(sfx('coin'));
    } else {
      const lender = O.kind === 'lend' ? O.from : O.to, borrower = O.kind === 'lend' ? O.to : O.from;
      if (g.p[lender].taka < O.amount) { log(g, T('ঋণদাতার কাছে আর অত টাকা নেই।', 'The lender no longer has that much.')); return events; }
      if (O.pledge != null && g.owner[O.pledge] !== borrower) return events;
      g.p[lender].taka -= O.amount;
      g.p[borrower].taka += O.amount;
      g.loans.push({ id: ++g.loanSeq, lender, borrower, owed: O.amount, rate: O.rate, due: g.round + O.due, pledge: O.pledge ?? null });
      log(g, T(`${nm(match, lender)} ${nm(match, borrower)}-কে ধার দিল ${tk(O.amount).bn}।`, `${nm(match, lender)} lends ${nm(match, borrower)} ${tk(O.amount).en}.`), { kind: 'loan' });
      events.push(sfx('coin'));
    }
    return events;
  }

  // --- Sealed-bid auction: everyone bids at once ---
  if (g.phase === 'auction') {
    if (a.type !== 'bid' || pid in g.auction.bids) return null;
    const amount = Math.max(0, Math.floor(Number(a.amount) || 0));
    if (amount > P.taka) return null;
    g.auction.bids[pid] = amount;
    events.push(sfx('tick'));
    if (g.order.every(id => id in g.auction.bids)) {
      const i = g.auction.sq;
      const ranked = [...g.order].sort((x, y) => g.auction.bids[y] - g.auction.bids[x] || g.order.indexOf(x) - g.order.indexOf(y));
      const win = ranked[0], bid = g.auction.bids[win];
      if (bid > 0) {
        g.p[win].taka -= bid;
        g.owner[i] = win;
        log(g, T(`নিলামে ${sqName(i).bn} কিনল ${nm(match, win)}, ${tk(bid).bn}-এ।`, `${nm(match, win)} wins ${sqName(i).en} at auction for ${tk(bid).en}.`), { kind: 'buy' });
        events.push(say(g, 'sg-buy'), sfx('win'));
        retitle(match, events);
      } else {
        log(g, T(`কেউ ডাক দিল না, ${sqName(i).bn} ব্যাংকেই রইল।`, `No bids: ${sqName(i).en} stays with the bank.`));
      }
      g.auction = null;
      g.phase = 'act';
      checkWin(match, current(g), events);
    }
    return events;
  }

  if (!me) return null;

  // --- Rolling, and the Thana ---
  if (g.phase === 'roll') {
    if (a.type === 'roll') { roll(match, pid, events, rng, { jailRoll: Boolean(P.jail) }); retitle(match, events); checkWin(match, pid, events); return events; }
    if (a.type === 'bail' && P.jail) {
      if (a.how === 'card' && P.jamin > 0) P.jamin -= 1;
      else if (a.how === 'pay') pay(match, pid, null, BAIL, events, { pot: true });
      else return null;
      P.jail = null;
      log(g, T(`${nm(match, pid)} জামিনে ছাড়া পেল।`, `${nm(match, pid)} makes bail.`));
      events.push(sfx('click'));
      return events;
    }
    return null;
  }

  // --- Buying what you landed on, or sending it to auction ---
  if (g.phase === 'buy') {
    const i = g.landing.sq, price = sq(i)[3];
    if (a.type === 'buy' && P.taka >= price) {
      P.taka -= price;
      g.owner[i] = pid;
      g.phase = 'act';
      g.landing = null;
      log(g, T(`${nm(match, pid)} কিনল ${sqName(i).bn}, ${tk(price).bn}-এ।`, `${nm(match, pid)} buys ${sqName(i).en} for ${tk(price).en}.`), { kind: 'buy' });
      events.push(say(g, 'sg-buy'), sfx('coin'));
      retitle(match, events);
      checkWin(match, pid, events);
      return events;
    }
    if (a.type === 'pass') {
      g.auction = { sq: i, bids: {} };
      g.landing = null;
      g.phase = 'auction';
      log(g, T(`${sqName(i).bn} উঠল নিলামে! সবাই গোপনে ডাক দাও।`, `${sqName(i).en} goes to auction! Everyone bids in secret.`));
      events.push(sfx('drum'));
      return events;
    }
    return null;
  }

  if (g.phase !== 'act') return null;

  // --- Your turn, after the roll ---
  switch (a.type) {
    case 'end':
      if (g.again) return null;
      endTurn(match, events, rng);
      return events;
    case 'again':
      if (!g.again || P.jail) return null;
      g.again = false;
      roll(match, pid, events, rng);
      retitle(match, events);
      checkWin(match, pid, events);
      return events;
    case 'build': return build(match, pid, a, events);
    case 'sell': {
      const k = a.good, n = Math.max(1, Math.min(Number(a.n) || 1, P.goods[k] ?? 0));
      if (g.market.closed || !GOODS.includes(k) || P.goods[k] < 1) return null;
      P.goods[k] -= n;
      const got = sellPrice(g, k) * n;
      P.taka += got;
      log(g, T(`${nm(match, pid)} ব্যাংকে বেচল ${bnDigits(n)} ${goodName(k).bn}, পেল ${tk(got).bn}।`, `${nm(match, pid)} sells ${n} ${goodName(k).en} to the bank for ${tk(got).en}.`), { kind: 'market' });
      events.push(sfx('coin'));
      return events;
    }
    case 'bankbuy': {
      const k = a.good;
      if (g.market.closed || !GOODS.includes(k) || P.bought >= BANK_BUYS || P.taka < buyPrice(g, k)) return null;
      P.taka -= buyPrice(g, k);
      P.goods[k] += 1;
      P.bought += 1;
      log(g, T(`${nm(match, pid)} ব্যাংক থেকে কিনল ১ ${goodName(k).bn}।`, `${nm(match, pid)} buys 1 ${goodName(k).en} from the bank.`), { kind: 'market' });
      events.push(sfx('coin'));
      return events;
    }
    case 'mortgage': {
      const i = a.sq;
      if (g.owner[i] !== pid || g.mortgaged.includes(i)) return null;
      const river = sq(i)[2];
      if (river && RING.some((s, j) => s[2] === river && (g.godowns[j] ?? 0) > 0)) return null;
      g.mortgaged.push(i);
      P.taka += sq(i)[3] / 2;
      log(g, T(`${nm(match, pid)} ${sqName(i).bn} বন্ধক রাখল।`, `${nm(match, pid)} mortgages ${sqName(i).en}.`));
      events.push(sfx('click'));
      return events;
    }
    case 'unmortgage': {
      const i = a.sq;
      const cost = Math.ceil(sq(i)[3] / 2 * 1.1);
      if (g.owner[i] !== pid || !g.mortgaged.includes(i) || P.taka < cost) return null;
      g.mortgaged = g.mortgaged.filter(j => j !== i);
      P.taka -= cost;
      log(g, T(`${nm(match, pid)} ${sqName(i).bn} ছাড়িয়ে নিল।`, `${nm(match, pid)} pays off the mortgage on ${sqName(i).en}.`));
      events.push(sfx('click'));
      return events;
    }
    case 'mohajon': {
      const amount = Number(a.amount);
      if (![100, 200, 400].includes(amount)) return null;
      borrowMohajon(match, pid, amount, events);
      return events;
    }
    case 'repay': {
      const l = g.loans.find(x => x.id === a.loan && x.borrower === pid);
      if (!l || P.taka < l.owed) return null;
      P.taka -= l.owed;
      if (l.lender !== 'mohajon') g.p[l.lender].taka += l.owed;
      g.loans.splice(g.loans.indexOf(l), 1);
      log(g, T(`${nm(match, pid)} দেনা শোধ করল (${tk(l.owed).bn})।`, `${nm(match, pid)} pays off a debt (${tk(l.owed).en}).`), { kind: 'loan' });
      events.push(sfx('coin'));
      checkWin(match, pid, events);
      return events;
    }
    case 'offer': {
      // To one player, or to 'all': everyone sees it and the first to accept gets it.
      const to = a.to;
      if (to !== 'all' && (!g.p[to] || to === pid)) return null;
      const give = cleanSide(a.give), get = cleanSide(a.get);
      if (!value(g, give) && !value(g, get)) return null;
      if (!hasSide(P, give) || (to !== 'all' && !hasSide(g.p[to], get))) return null;
      if (match.options.fair && !fairTrade(g, give, get)) return null;
      g.offer = { kind: 'trade', from: pid, to, give, get, answered: [] };
      g.phase = 'offer';
      const others = g.order.filter(id => id !== pid);
      log(g, to === 'all'
        ? T(`${nm(match, pid)} সবার সামনে একটা লেনদেনের প্রস্তাব রাখল। যে আগে রাজি হবে, সে পাবে।`, `${nm(match, pid)} offers everyone a deal. First to accept gets it.`)
        : T(`${nm(match, pid)} ${nm(match, to)}-কে একটা লেনদেনের প্রস্তাব দিল।`, `${nm(match, pid)} offers ${nm(match, to)} a deal.`));
      events.push(sfx('select'), { type: 'vibrate', pattern: [80, 60, 80], to: to === 'all' ? others : [to] });
      return events;
    }
    case 'lend': case 'borrow': {
      const to = a.to;
      const amount = Number(a.amount), rate = Number(a.rate), due = Number(a.due);
      if (!g.p[to] || to === pid || !LOAN.amounts.includes(amount) || !LOAN.rates.includes(rate) || !LOAN.dues.includes(due)) return null;
      const lender = a.type === 'lend' ? pid : to, borrower = a.type === 'lend' ? to : pid;
      if (g.p[lender].taka < amount) return null;
      const pledge = a.pledge == null ? null : Number(a.pledge);
      if (pledge != null && g.owner[pledge] !== borrower) return null;
      g.offer = { kind: a.type, from: pid, to, amount, rate, due, pledge, answered: [] };
      g.phase = 'offer';
      log(g, a.type === 'lend'
        ? T(`${nm(match, pid)} ${nm(match, to)}-কে ধার দিতে চায়।`, `${nm(match, pid)} offers ${nm(match, to)} a loan.`)
        : T(`${nm(match, pid)} ${nm(match, to)}-এর কাছে ধার চায়।`, `${nm(match, pid)} asks ${nm(match, to)} for a loan.`));
      events.push(sfx('select'), { type: 'vibrate', pattern: [80, 60, 80], to: [to] });
      return events;
    }
    case 'play': return playScroll(match, pid, a, events, rng);
  }
  return null;
}

function build(match, pid, a, events) {
  const g = match.game;
  const P = g.p[pid];
  const c = count(g, pid);
  if (a.what === 'road') {
    const freeRoad = P.freeRoads > 0;
    if ((!freeRoad && !can(P.goods, COST.road)) || c.roads >= LIMIT.roads || !roadSites(g, pid).includes(a.edge)) return null;
    if (freeRoad) P.freeRoads -= 1; else spend(P.goods, COST.road);
    g.edge[a.edge] = pid;
    g.builds += 1;
    log(g, T(`${nm(match, pid)} রাস্তা বানাল।`, `${nm(match, pid)} builds a road.`), { kind: 'build' });
    events.push(sfx('click'));
  } else if (a.what === 'village') {
    if (!can(P.goods, COST.village) || c.villages >= LIMIT.villages || !villageSites(g, pid).includes(a.vert)) return null;
    spend(P.goods, COST.village);
    g.vert[a.vert] = pid;
    g.builds += 1;
    log(g, T(`${nm(match, pid)} নতুন গ্রাম বসাল! +১ গৌরব।`, `${nm(match, pid)} founds a village! +1 glory.`), { kind: 'build' });
    events.push(sfx('snap'));
  } else if (a.what === 'town') {
    if (!can(P.goods, COST.town) || c.towns >= LIMIT.towns || !townSites(g, pid).includes(a.vert)) return null;
    spend(P.goods, COST.town);
    g.town[a.vert] = true;
    g.builds += 1;
    log(g, T(`${nm(match, pid)}-এর গ্রাম এখন শহর! +১ গৌরব।`, `${nm(match, pid)}’s village grows into a town! +1 glory.`), { kind: 'build' });
    events.push(sfx('powerup'));
  } else if (a.what === 'scroll') {
    if (!can(P.goods, COST.scroll) || !g.deck.length) return null;
    spend(P.goods, COST.scroll);
    P.scrolls.push({ type: g.deck.pop(), fresh: true });
    log(g, T(`${nm(match, pid)} একটা পত্র কিনল।`, `${nm(match, pid)} buys a scroll.`));
    events.push(sfx('select'));
  } else if (a.what === 'godown') {
    const i = a.sq;
    if (!riverCanBuild(g, pid, i)) return null;
    const cost = GODOWN_COST[sq(i)[2]];
    if (P.taka < cost) return null;
    P.taka -= cost;
    g.godowns[i] = (g.godowns[i] ?? 0) + 1;
    log(g, g.godowns[i] === 5
      ? T(`${nm(match, pid)} ${sqName(i).bn}-এ বন্দর গড়ল! +২ গৌরব।`, `${nm(match, pid)} raises a Bandar at ${sqName(i).en}! +2 glory.`)
      : T(`${nm(match, pid)} ${sqName(i).bn}-এ গুদাম বানাল।`, `${nm(match, pid)} builds a godown at ${sqName(i).en}.`), { kind: 'build' });
    events.push(sfx(g.godowns[i] === 5 ? 'powerup' : 'snap'));
  } else return null;
  retitle(match, events);
  checkWin(match, pid, events);
  return events;
}

function playScroll(match, pid, a, events, rng) {
  const g = match.game;
  const P = g.p[pid];
  if (P.played) return null;
  const idx = P.scrolls.findIndex(s => s.type === a.scroll && !s.fresh && s.type !== 'sanad');
  if (idx < 0) return null;
  const type = a.scroll;
  if (type === 'shikari') {
    const h = Number(a.hex);
    if (!(h >= 0 && h < g.layout.kinds.length) || h === g.tiger) return null;
    g.tiger = h;
    const victims = [...new Set(HEX_VERTS[h].map(v => g.vert[v]).filter(x => x != null && x !== pid && total(g.p[x].goods) > 0))];
    const victim = victims.includes(a.victim) ? a.victim : victims[0];
    let took = null;
    if (victim) { [took] = loseRandom(g, victim, 1, rng); if (took) P.goods[took] += 1; }
    P.shikaris += 1;
    log(g, T(`${nm(match, pid)}-এর শিকারি বাঘ তাড়াল${victim ? `; ${nm(match, victim)}-এর একটা মাল নিল` : ''}।`, `${nm(match, pid)}’s Shikari drives the tiger off${victim ? ` and takes a good from ${nm(match, victim)}` : ''}.`), { kind: 'tiger' });
    events.push(sfx('hit'));
  } else if (type === 'mojutdar') {
    for (const id of g.order) {
      if (id === pid) continue;
      const [k] = loseRandom(g, id, 1, rng);
      if (k) P.goods[k] += 1;
    }
    log(g, T(`${nm(match, pid)} মজুতদার খেলল: সবাই একটা করে মাল দিল।`, `${nm(match, pid)} plays Mojutdar: everyone hands over a good.`));
    events.push(sfx('coin'));
  } else if (type === 'rasta') {
    P.freeRoads += 2;
    log(g, T(`${nm(match, pid)} পেল দুটো বিনা খরচের রাস্তা।`, `${nm(match, pid)} gets two free roads.`));
    events.push(sfx('select'));
  } else if (type === 'nobanno') {
    const picks = (Array.isArray(a.goods) ? a.goods : []).filter(k => GOODS.includes(k)).slice(0, 2);
    if (picks.length !== 2) return null;
    for (const k of picks) P.goods[k] += 1;
    log(g, T(`${nm(match, pid)}-এর নবান্ন: দুটো মাল এল গোলায়।`, `${nm(match, pid)}’s Nobanno: two goods for the granary.`));
    events.push(sfx('coin'));
  } else if (type === 'nouka') {
    if (g.again) return null;
    const d = throwDice(g, rng);
    g.dice = d;
    log(g, T(`${nm(match, pid)}-এর নৌকাবাইচ: আবার পাল তুলল (${bnDigits(d[0] + d[1])})।`, `${nm(match, pid)}’s Nouka Baich: sails again (${d[0] + d[1]}).`));
    events.push({ type: 'dice', values: d, sides: 6, who: nm(match, pid), label: T('নৌকাবাইচ', 'Nouka Baich'), clip: `num-${d[0] + d[1]}` });
    P.scrolls.splice(idx, 1);
    P.played = true;
    sail(match, pid, d[0] + d[1], events, rng);
    retitle(match, events);
    checkWin(match, pid, events);
    return events;
  } else return null;
  P.scrolls.splice(idx, 1);
  P.played = true;
  retitle(match, events);
  checkWin(match, pid, events);
  return events;
}

export const hostAct = () => null;
export const tick = () => null;

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------
function boardState(g) {
  return {
    villages: Object.entries(g.vert).map(([v, id]) => ({ vert: Number(v), color: COLORS[g.p[id].color].hex, town: Boolean(g.town[v]) })),
    roads: Object.entries(g.edge).map(([e, id]) => ({ edge: Number(e), color: COLORS[g.p[id].color].hex })),
    owners: Object.fromEntries(Object.entries(g.owner).map(([i, id]) => [i, COLORS[g.p[id].color].hex])),
    godowns: { ...g.godowns }, mortgaged: [...g.mortgaged],
    boats: g.order.map(id => ({ at: g.p[id].at, color: COLORS[g.p[id].color].hex, turn: g.phase !== 'setup' && current(g) === id })),
    tiger: g.tiger, dice: g.dice, layout: g.layout,
  };
}

function publicPlayers(match) {
  const g = match.game;
  return g.order.map(id => {
    const P = g.p[id];
    return {
      id, name: nm(match, id), color: P.color, glory: glory(g, id), taka: P.taka, goods: total(P.goods), scrolls: P.scrolls.length,
      at: P.at, jail: Boolean(P.jail), ghats: ghatsOf(g, id).length, shikaris: P.shikaris, road: longestRoad(g, id),
      debt: g.loans.filter(l => l.borrower === id).reduce((a, l) => a + l.owed, 0), mohajon: owesMohajon(g, id),
    };
  });
}

export function publicView(match) {
  const g = match.game;
  const cur = current(g);
  return {
    phase: g.phase, round: g.round, season: g.season, years: match.options.years, goal: match.options.goal,
    current: g.phase === 'over' ? null : cur, gameNo: match.gameNo,
    players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
    table: publicPlayers(match),
    board: boardState(g),
    market: { price: { ...g.market.price }, trend: { ...g.market.trend }, closed: g.market.closed, news: g.market.news && { id: g.market.news.id, good: g.market.news.good ?? null } },
    titles: { ...g.titles }, pot: match.options.pot ? g.pot : null,
    setup: g.phase === 'setup' ? { step: g.setup.step } : null,
    landing: g.landing, auction: g.auction && { sq: g.auction.sq, done: Object.keys(g.auction.bids) },
    offer: g.offer && { kind: g.offer.kind, from: g.offer.from, to: g.offer.to },
    log: g.log.slice(-10),
    over: g.phase === 'over' ? { winner: g.winner, reason: g.reason, final: g.final } : null,
    handoffLabel: g.phase === 'auction' ? T('নিলামে গোপন ডাক', 'A secret bid') : g.phase === 'offer' ? T('একটা প্রস্তাব এসেছে', 'An offer for you') : T('তোমার পালা', 'Your turn'),
  };
}

export function playerView(match, pid) {
  const g = match.game;
  const P = g.p[pid];
  const view = publicView(match);
  if (!P) return view;
  const me = view.current === pid;
  const mine = {
    id: pid, color: P.color, goods: { ...P.goods }, taka: P.taka, jail: P.jail, jamin: P.jamin, freeRoads: P.freeRoads,
    scrolls: P.scrolls.map(s => ({ ...s })), bought: P.bought, played: P.played, glory: glory(g, pid, true),
    loans: g.loans.filter(l => l.borrower === pid || l.lender === pid).map(l => ({ ...l })),
    owned: ghatsOf(g, pid), since: g.log.filter(e => e.seq > P.seen).slice(-14),
  };
  const choices = {};
  if (g.phase === 'setup' && me) {
    if (g.setup.step === 'village') choices.village = villageSites(g, pid, true);
    else choices.road = roadSites(g, pid);
  }
  if (g.phase === 'act' && me) {
    const c = count(g, pid);
    choices.village = c.villages < LIMIT.villages ? villageSites(g, pid) : [];
    choices.road = c.roads < LIMIT.roads ? roadSites(g, pid) : [];
    choices.town = c.towns < LIMIT.towns ? townSites(g, pid) : [];
    choices.godown = ghatsOf(g, pid).filter(i => riverCanBuild(g, pid, i));
    choices.again = g.again && !P.jail;
    choices.deck = g.deck.length;
    choices.others = g.order.filter(id => id !== pid).map(id => ({ id, name: nm(match, id), owned: ghatsOf(g, id), goods: total(g.p[id].goods), taka: g.p[id].taka }));
  }
  if (g.phase === 'auction' && !(pid in g.auction.bids)) choices.bid = { sq: g.auction.sq, max: P.taka };
  if (g.phase === 'offer' && responders(g).includes(pid)) choices.answer = { ...g.offer, mine: { goods: { ...P.goods }, taka: P.taka } };
  if (g.phase === 'offer' && g.offer.from === pid) choices.waiting = g.offer.to;
  if (g.phase === 'offer') choices.others = g.order.filter(id => id !== pid).map(id => ({ id, name: nm(match, id), owned: ghatsOf(g, id), goods: total(g.p[id].goods), taka: g.p[id].taka }));
  return { ...view, me: mine, choices, prices: { sell: Object.fromEntries(GOODS.map(k => [k, sellPrice(g, k)])), buy: Object.fromEntries(GOODS.map(k => [k, buyPrice(g, k)])) } };
}

// End-of-game awards for the TV recap.
export function recap(match) {
  const g = match.game;
  if (!g || g.phase !== 'over') return [];
  const out = [];
  const richest = [...g.order].sort((a, b) => worth(g, b) - worth(g, a))[0];
  out.push({ title: 'সবচেয়ে ধনী · RICHEST', name: nm(match, richest), line: `৳${Math.round(worth(g, richest))}` });
  const lord = [...g.order].sort((a, b) => ghatsOf(g, b).length - ghatsOf(g, a).length)[0];
  if (ghatsOf(g, lord).length) out.push({ title: 'ঘাটের মালিক · MOST PORTS', name: nm(match, lord), line: `${ghatsOf(g, lord).length} squares` });
  const road = [...g.order].sort((a, b) => longestRoad(g, b) - longestRoad(g, a))[0];
  out.push({ title: 'লম্বা রাস্তা · LONGEST ROAD', name: nm(match, road), line: `${longestRoad(g, road)} roads` });
  return out;
}

// Exposed for tests.
export const _internal = { glory, worth, current, count, total, value };

// Tips for the waiting screens.
// SONARGAON has its own Need help panel in the header (ui.js helpPanel).
export const ownHelp = true;
export const tips = [
  { bn: '৬ আর ৮ সবচেয়ে বেশি পড়ে; লাল নম্বরের পাশে গ্রাম বসাও।', en: '6 and 8 roll most often; settle next to the red numbers.' },
  { bn: 'পুরো একটা নদী কিনলে ভাড়া দ্বিগুণ, আর তখনই গুদাম বানানো যায়।', en: 'Own a whole river and its rent doubles, and you can build godowns.' },
  { bn: '৭টার বেশি মাল হাতে রাখলে বাঘ পড়লে অর্ধেক যাবে। আগেই বেচে দাও বা বানাও।', en: 'Hold more than 7 goods and a tiger roll takes half. Sell or build first.' },
  { bn: 'সবাইকে একসাথে প্রস্তাব দাও: যে আগে রাজি, সে-ই পায়। কেউ পাল্টা প্রস্তাবও দিতে পারে।', en: 'Offer a deal to everyone: the first to accept gets it, and anyone can counter.' },
  { bn: 'মহাজনের দেনা নিয়ে জেতা যায় না। গৌরব ছোঁয়ার আগে শোধ করো।', en: 'You can’t win while you owe the Mohajon. Repay before your last glory.' },
  { bn: 'বসন্তে ব্যাংক ২০% বেশি দেয়; হেমন্তে ধানের দাম পড়ে।', en: 'In spring the bank pays 20% more; at harvest, rice gets cheap.' },
];

// A practice bot merchant: settles the best corners, buys what it can afford with
// taka to spare, builds whenever it can, sells surplus, bids modestly, pays off
// the Mohajon, and says no to deals it doesn't need.
export function bot(match, pid, rng = random) {
  const g = match.game;
  if (!g || g.phase === 'over' || !g.p[pid]) return null;
  const P = g.p[pid];
  const mine = current(g) === pid;
  const siteValue = v => VERTS[v].hexes.reduce((a, h) => a + pips(g.layout.nums[h]), 0);
  const best = list => [...list].sort((a, b) => siteValue(b) - siteValue(a))[0];
  if (g.phase === 'setup') {
    if (!mine) return null;
    return g.setup.step === 'village' ? { type: 'place', vert: best(villageSites(g, pid, true)) } : { type: 'road', edge: pick(roadSites(g, pid), rng) };
  }
  if (g.phase === 'offer') return responders(g).includes(pid) ? { type: 'answer', yes: g.offer.kind === 'trade' && rng() < 0.35 } : null;
  if (g.phase === 'auction') return pid in g.auction.bids ? null : { type: 'bid', amount: Math.min(P.taka - 100 > 0 ? P.taka - 100 : 0, Math.floor(RING[g.auction.sq][3] * (0.4 + rng() * 0.4))) };
  if (!mine) return null;
  if (g.phase === 'roll') return P.jail && P.jamin ? { type: 'bail', how: 'card' } : { type: 'roll' };
  if (g.phase === 'buy') return P.taka - RING[g.landing.sq][3] > 150 ? { type: 'buy' } : { type: 'pass' };
  if (g.phase !== 'act') return null;
  if (g.again && !P.jail) return { type: 'again' };
  const moh = g.loans.find(l => l.lender === 'mohajon' && l.borrower === pid);
  if (moh && P.taka >= moh.owed + 50) return { type: 'repay', loan: moh.id };
  const c = count(g, pid);
  const has = cost => Object.entries(cost).every(([k, n]) => P.goods[k] >= n);
  const towns = c.towns < LIMIT.towns ? townSites(g, pid) : [];
  if (towns.length && has(COST.town)) return { type: 'build', what: 'town', vert: towns[0] };
  const villages = c.villages < LIMIT.villages ? villageSites(g, pid) : [];
  if (villages.length && has(COST.village)) return { type: 'build', what: 'village', vert: best(villages) };
  const roads = c.roads < LIMIT.roads ? roadSites(g, pid) : [];
  if (roads.length && (P.freeRoads || (has(COST.road) && !villages.length))) return { type: 'build', what: 'road', edge: pick(roads, rng) };
  const gd = ghatsOf(g, pid).find(i => riverCanBuild(g, pid, i));
  if (gd != null && P.taka > GODOWN_COST[RING[gd][2]] + 200) return { type: 'build', what: 'godown', sq: gd };
  if (g.deck.length && has(COST.scroll) && rng() < 0.4) return { type: 'build', what: 'scroll' };
  const play = P.played ? null : P.scrolls.find(s => !s.fresh && s.type !== 'sanad');
  if (play) {
    if (play.type === 'shikari') return { type: 'play', scroll: 'shikari', hex: g.tiger === SUNDARBANS ? (SUNDARBANS + 1) % 19 : SUNDARBANS };
    if (play.type === 'nobanno') return { type: 'play', scroll: 'nobanno', goods: ['moni', 'dhan'] };
    if (play.type !== 'nouka' || !g.again) return { type: 'play', scroll: play.type };
  }
  if (!g.market.closed) {
    const need = GOODS.find(k => COST.village[k] && !P.goods[k]);
    if (need && P.bought < BANK_BUYS && P.taka > buyPrice(g, need) + 150) return { type: 'bankbuy', good: need };
    const surplus = GOODS.find(k => P.goods[k] > 4);
    if (surplus) return { type: 'sell', good: surplus, n: 1 };
  }
  return { type: 'end' };
}
