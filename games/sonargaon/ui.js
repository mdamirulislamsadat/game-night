// SONARGAON screens, Bangla first (English is each device's setting).
//   host(view)   the table: the 3D board, the market, the players, the news.
//                Also the TV, and the read-only TABLE drawer on every phone.
//   player(view) your screen: the same board, what to do now, your goods and
//                taka, and tools to build, trade, lend and play scrolls.
// Created by S.A.D.A.T.
import { h, sfx } from '../../platform/web/kit.js';
import { tr, num, taka, lang, setLang } from '../../platform/web/i18n.js';
import { FIELD, GOODS, RING, RIVER, VERTS, EDGES, pips } from '../../platform/web/three/sonar-data.js';
import { SEASONS, NEWS, SCROLLS, COLORS } from './text.js';
import { COST, LOAN, BAIL, GODOWN_COST, BANK_BUYS, LIMIT } from './game.js';
import { boardEl } from './board-view.js';

const B = (bn, en) => tr({ bn, en });
const goodLabel = k => B(FIELD[k].bn, FIELD[k].en);
const sqLabel = i => B(RING[i][1], RING[i][4]);
const colorOf = (view, id) => COLORS[view.table.find(p => p.id === id)?.color ?? 0];
const dot = c => h('span', { class: 'sg-dot', style: `--c:${c.css}`, 'aria-hidden': 'true' });
const costText = cost => Object.entries(cost).map(([k, n]) => `${num(n)} ${goodLabel(k)}`).join(' + ');
const canPay = (goods, cost) => Object.entries(cost).every(([k, n]) => goods[k] >= n);
const fieldText = (layout, h) => (layout.kinds[h] === 'ban' ? B('সুন্দরবন', 'Sundarbans') : `${goodLabel(layout.kinds[h])} ${num(layout.nums[h])}`);
const vertText = (layout, v) => VERTS[v].hexes.map(x => fieldText(layout, x)).join(' · ');
const vertScore = (layout, v) => VERTS[v].hexes.reduce((a, x) => a + pips(layout.nums[x]), 0);
const edgeText = (layout, e) => EDGES[e].hexes.map(x => fieldText(layout, x)).join(' | ');

// A choice button: Bangla (or English) on screen, English in data-en for tests.
function pick(label, en, onclick, { sub = null, disabled = false, cls = '' } = {}) {
  return h('button', { class: `pick ${cls}`, type: 'button', 'data-en': en, disabled, onclick: () => { sfx.tap(); onclick(); } }, label, sub && h('small', {}, sub));
}
const grid = (...items) => h('div', { class: 'grid sg-grid' }, items);
const tool = (label, onclick, { disabled = false, sub = null, cls = '' } = {}) =>
  h('button', { class: `sg-tool ${cls}`, type: 'button', disabled, onclick: () => { sfx.tap(); onclick(); } }, label, sub && h('small', {}, sub));

function langToggle() {
  return h('button', { class: 'chip-btn', type: 'button', onclick: () => setLang(lang() === 'bn' ? 'en' : 'bn') }, lang() === 'bn' ? 'EN' : 'বাং');
}

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------
function seasonChip(view) {
  const s = SEASONS[view.season];
  const year = Math.min(view.years, Math.ceil(view.round / 6));
  return h('div', { class: `sg-season s-${s.id}` },
    h('b', {}, B(s.bn, s.en)),
    h('small', {}, B(`বছর ${num(year)}/${num(view.years)} · পালা ${num(view.round)}`, `Year ${year}/${view.years} · round ${view.round}`)));
}

function newsLine(view) {
  const n = view.market.news && NEWS.find(x => x.id === view.market.news.id);
  if (!n) return null;
  const g = view.market.news.good;
  return h('p', { class: 'sg-news' }, h('b', {}, B('খবর: ', 'News: ')), B(n.bn.replace('{g}', g ? FIELD[g].bn : ''), n.en.replace('{g}', g ? FIELD[g].en.toLowerCase() : '')));
}

function market(view, { mine = null } = {}) {
  return h('section', { class: `sg-market${view.market.closed ? ' closed' : ''}` },
    h('div', { class: 'sg-row-head' }, h('h3', {}, B('বাজার', 'Market')), view.market.closed && h('span', { class: 'sg-badge red' }, B('হরতাল: বন্ধ', 'Hartal: shut'))),
    h('div', { class: 'sg-prices' }, GOODS.map(k => h('div', { class: `sg-price g-${k}` },
      h('span', { class: 'sg-good' }, goodLabel(k)),
      h('b', {}, taka(view.market.price[k])),
      h('i', { class: `trend t${view.market.trend[k] ?? 0}`, 'aria-hidden': 'true' }, { 1: '▲', '-1': '▼' }[view.market.trend[k]] ?? '•'),
      mine && h('small', {}, B(`তোমার ${num(mine[k])}`, `you ${mine[k]}`))))),
    newsLine(view));
}

function playersTable(view, ctx) {
  const titles = view.titles;
  return h('section', { class: 'sg-players' },
    h('h3', {}, B('সওদাগরেরা', 'Merchants')),
    h('ol', {}, view.table.map(p => {
      const c = COLORS[p.color];
      const badges = [
        titles.highway === p.id && B('মহাসড়ক', 'Highway'), titles.military === p.id && B('সেনাপতি', 'Military'), titles.lord === p.id && B('নদীর রাজা', 'River Lord'),
        p.jail && B('থানায়', 'in the Thana'), p.mohajon && B('মহাজনের দেনা', 'owes the Mohajon'),
      ].filter(Boolean);
      return h('li', { class: view.current === p.id ? 'now' : '' },
        dot(c),
        h('span', { class: 'sg-name' }, ctx.nameOf(p.id), badges.length ? h('small', {}, badges.join(' · ')) : null),
        h('span', { class: 'sg-stat' }, h('b', {}, num(p.glory)), h('small', {}, B('গৌরব', 'glory'))),
        h('span', { class: 'sg-stat' }, h('b', {}, taka(p.taka)), h('small', {}, B(`${num(p.goods)} মাল`, `${p.goods} goods`))),
        h('span', { class: 'sg-stat wide-only' }, h('b', {}, num(p.ghats)), h('small', {}, B('ঘাট', 'ports'))));
    })));
}

function logList(entries, title) {
  if (!entries.length) return null;
  return h('section', { class: 'sg-log' }, title && h('h3', {}, title), h('ol', {}, [...entries].reverse().map(e => h('li', { class: e.kind ? `k-${e.kind}` : '' }, tr(e)))));
}

function diceNode(view) {
  if (!view.board.dice) return null;
  const [a, b] = view.board.dice;
  return h('div', { class: 'sg-dice', 'aria-label': `${a} + ${b}` }, h('span', {}, num(a)), h('span', {}, num(b)), h('b', {}, `= ${num(a + b)}`));
}

function turnText(view, ctx) {
  const who = view.current && ctx.nameOf(view.current);
  switch (view.phase) {
    case 'setup': return view.setup.step === 'village' ? B(`${who} প্রথম গ্রাম বসাচ্ছে…`, `${who} is placing a village…`) : B(`${who} রাস্তা বসাচ্ছে…`, `${who} is placing a road…`);
    case 'roll': return B(`${who}-এর পালা: দান ফেলার অপেক্ষা`, `${who}’s turn: waiting for the roll`);
    case 'buy': return B(`${who} ভাবছে ${sqLabel(view.landing.sq)} কিনবে কি না…`, `${who} is deciding whether to buy ${sqLabel(view.landing.sq)}…`);
    case 'auction': return B(`নিলাম: ${sqLabel(view.auction.sq)} · ${num(view.table.length - view.auction.done.length)} জনের ডাক বাকি`, `Auction: ${sqLabel(view.auction.sq)} · ${view.table.length - view.auction.done.length} bids to come`);
    case 'offer': return view.offer.to === 'all'
      ? B(`${ctx.nameOf(view.offer.from)} সবার সামনে প্রস্তাব রেখেছে: যে আগে রাজি হবে`, `${ctx.nameOf(view.offer.from)} made everyone an offer: first to accept`)
      : B(`${ctx.nameOf(view.offer.from)}-এর প্রস্তাব, ${ctx.nameOf(view.offer.to)}-এর উত্তরের অপেক্ষা`, `${ctx.nameOf(view.offer.from)} made ${ctx.nameOf(view.offer.to)} an offer: waiting for the answer`);
    case 'act': return B(`${who}-এর পালা`, `${who}’s turn`);
    default: return '';
  }
}

function finalPanel(view, ctx) {
  const o = view.over;
  const c = colorOf(view, o.winner);
  return h('section', { class: 'sg-final' },
    h('p', { class: 'sg-crown' }, B('সোনারগাঁওয়ের নতুন রাজা', 'Sonargaon’s new king')),
    h('h1', { class: 'sg-winner', style: `--c:${c.css}` }, ctx.nameOf(o.winner)),
    h('p', { class: 'dim' }, o.reason === 'glory' ? B(`${num(view.goal)} গৌরব ছুঁয়ে ফেলেছে।`, `Reached ${view.goal} glory.`) : B('সময় শেষ: সবচেয়ে বেশি গৌরব।', 'Time ran out: the most glory.')),
    h('ol', { class: 'sg-ranks' }, o.final.map((r, i) => h('li', {},
      h('span', {}, `${num(i + 1)}. `, dot(colorOf(view, r.id)), ctx.nameOf(r.id)),
      h('span', {}, B(`${num(r.glory)} গৌরব`, `${r.glory} glory`), r.sanads ? h('small', {}, B(` (গোপন সনদ ${num(r.sanads)})`, ` (${r.sanads} secret Sanad)`)) : null, h('small', {}, ` · ${taka(r.worth)}`))))));
}

// ---------------------------------------------------------------------------
// The table: the TV, the shared screen, the phones' TABLE drawer
// ---------------------------------------------------------------------------
export function host(view, ctx) {
  const slot = ctx.viewer ? 'peek' : 'table';
  const board = boardEl(slot, view.board, { caption: view.pot ? B(`খেয়াঘাটের হাঁড়ি: ${taka(view.pot)}`, `Kheya Ghat pot: ${taka(view.pot)}`) : null });
  const side = h('div', { class: 'sg-side' },
    h('div', { class: 'sg-row-head' }, seasonChip(view), !ctx.viewer && h('div', { class: 'chips' }, ctx.narratorToggle?.())),
    view.phase === 'over' ? finalPanel(view, ctx) : h('div', { class: 'sg-turn' }, view.current && dot(colorOf(view, view.current)), h('b', {}, turnText(view, ctx)), diceNode(view)),
    market(view),
    playersTable(view, ctx),
    logList(view.log.slice(-7), B('যা ঘটল', 'What happened')));
  side.querySelector('.sg-log')?.classList.add('optional');
  return h('main', { class: 'sg sg-host wide fill' },
    h('div', { class: 'sg-host-grid' }, board, side),
    view.phase === 'over' && h('div', { class: 'row' },
      h('button', { class: 'primary', type: 'button', 'data-en': 'Play again', onclick: () => ctx.again() }, B('আবার খেলো', 'Play again')),
      ctx.mode === 'party' && h('button', { class: 'ghost', type: 'button', 'data-en': 'Back to lobby', onclick: () => ctx.lobby() }, B('লবিতে ফেরো', 'Back to lobby'))));
}

// ---------------------------------------------------------------------------
// Your screen
// ---------------------------------------------------------------------------
// What you're in the middle of choosing on this screen (not part of the game).
const L = { sheet: null, money: 'loans', mode: null, tab: 'build', showAll: false, nobanno: [], hex: null, deal: null, loan: null, counter: null };

export function player(view, ctx) {
  // A new view from the game means the last choice went through: start fresh.
  L.mode = null; L.showAll = false; L.nobanno = []; L.hex = null;
  const root = h('main', { class: 'sg sg-player fill no-cols' });
  const draw = () => root.replaceChildren(...playerParts(view, ctx, draw).filter(Boolean));
  draw();
  return root;
}

function playerParts(view, ctx, draw) {
  const me = view.me;
  const c = view.choices ?? {};
  const mine = view.current === me.id;
  const layout = view.board.layout;
  const act = a => ctx.act(a);
  const color = COLORS[me.color];

  // What the board shows: numbered markers for whatever you're choosing.
  let markers = [];
  let onPick = null;
  let options = [];
  const listVerts = (verts, toAction, sort = true) => {
    const sorted = sort ? [...verts].sort((a, b) => vertScore(layout, b) - vertScore(layout, a)) : verts;
    const shown = L.showAll ? sorted : sorted.slice(0, 6); // the best six; the rest on request
    markers = shown.map((v, i) => ({ kind: 'vert', id: v, label: num(i + 1) }));
    onPick = p => { if (p.kind === 'vert') act(toAction(p.id)); };
    options = shown.map((v, i) => pick(`${num(i + 1)} · ${vertText(layout, v)}`, `site ${i + 1}`, () => act(toAction(v)), { sub: B(`${num(vertScore(layout, v))} বিন্দু`, `${vertScore(layout, v)} dots`) }));
    if (sorted.length > shown.length) options.push(pick(B('সব জায়গা দেখাও', 'Show every spot'), 'Show all', () => { L.showAll = true; draw(); }, { cls: 'skip' }));
  };
  const listEdges = (edges, toAction) => {
    markers = edges.map((e, i) => ({ kind: 'edge', id: e, label: num(i + 1) }));
    onPick = p => { if (p.kind === 'edge') act(toAction(p.id)); };
    options = edges.map((e, i) => pick(`${num(i + 1)} · ${edgeText(layout, e)}`, `road ${i + 1}`, () => act(toAction(e))));
  };

  const back = () => pick(B('← ফিরে যাও', '← Back'), 'Back', () => { L.mode = null; draw(); }, { cls: 'skip' });
  let title = '';
  let panel = null;

  if (view.phase === 'over') {
    title = B('খেলা শেষ', 'Game over');
    panel = finalPanel(view, ctx);
  } else if (view.phase === 'setup') {
    if (mine && c.village) {
      title = B('তোমার গ্রাম বসাও', 'Place your village');
      listVerts(c.village, v => ({ type: 'place', vert: v }));
      panel = h('div', {}, h('p', { class: 'dim optional' }, B('বোর্ডে নম্বর ছুঁয়ে দাও, নয়তো নিচ থেকে বেছে নাও। বেশি বিন্দু মানে বেশি ফসল।', 'Tap a number on the board or choose below. More dots, more harvests.')), grid(options));
    } else if (mine && c.road) {
      title = B('গ্রাম থেকে একটা রাস্তা বের করো', 'Run a road from your village');
      listEdges(c.road, e => ({ type: 'road', edge: e }));
      panel = grid(options);
    } else title = turnText(view, ctx);
  } else if (c.answer && L.mode === 'counter') {
    const O = c.answer;
    title = B(`${ctx.nameOf(O.from)}-কে পাল্টা প্রস্তাব`, `Counter-offer to ${ctx.nameOf(O.from)}`);
    panel = h('div', { class: 'sg-tools' }, h('div', { class: 'sg-tab-body' }, composer(view, {
      mine: O.mine, them: c.others.find(o => o.id === O.from), send: (give, get) => act({ type: 'answer', counter: { give, get } }), label: B('পাল্টা প্রস্তাব পাঠাও', 'Send the counter-offer'),
    }, draw), tool(B('← ফিরে যাও', '← Back'), () => { L.mode = null; draw(); })));
  } else if (c.answer) {
    const O = c.answer;
    title = O.counter ? B(`${ctx.nameOf(O.from)}-এর পাল্টা প্রস্তাব`, `A counter-offer from ${ctx.nameOf(O.from)}`)
      : O.to === 'all' ? B(`${ctx.nameOf(O.from)} সবার কাছে প্রস্তাব রেখেছে`, `${ctx.nameOf(O.from)} offers everyone a deal`)
        : B(`${ctx.nameOf(O.from)}-এর প্রস্তাব`, `An offer from ${ctx.nameOf(O.from)}`);
    const canTake = O.kind !== 'trade' || (O.get.taka <= O.mine.taka && GOODS.every(k => (O.get.goods[k] ?? 0) <= O.mine.goods[k]));
    panel = h('div', { class: 'sg-offer' }, offerText(O, ctx),
      O.to === 'all' && h('p', { class: 'dim' }, B('যে আগে রাজি হবে, লেনদেন তার।', 'The first to accept gets the deal.')),
      grid(
        pick(B('রাজি', 'Accept'), 'Accept', () => act({ type: 'answer', yes: true }), { disabled: !canTake }),
        pick(B('না', 'Decline'), 'Decline', () => act({ type: 'answer', yes: false }))),
      O.kind === 'trade' && tool(B('পাল্টা প্রস্তাব দাও', 'Make a counter-offer'), () => {
        L.counter = { give: { taka: O.get.taka, goods: { ...O.get.goods } }, get: { taka: O.give.taka, goods: { ...O.give.goods } } };
        L.mode = 'counter'; draw();
      }));
  } else if (c.bid) {
    const i = c.bid.sq, price = RING[i][3];
    title = B(`নিলাম: ${sqLabel(i)}`, `Auction: ${sqLabel(i)}`);
    const steps = [...new Set([0.25, 0.5, 0.75, 1, 1.25].map(f => Math.round(price * f / 10) * 10).filter(x => x > 0 && x <= c.bid.max))];
    panel = h('div', {}, squareCard(view, i), h('p', { class: 'dim' }, B(`গোপন ডাক। সবচেয়ে বড় ডাক যার, ঘাট তার। তোমার কাছে ${taka(c.bid.max)}।`, `A secret bid. The highest bid wins. You have ${taka(c.bid.max)}.`)),
      grid(pick(B('ডাক দেব না', 'No bid'), 'No bid', () => act({ type: 'bid', amount: 0 }), { cls: steps.length ? 'skip' : '' }), ...steps.map(x => pick(taka(x), `bid ${x}`, () => act({ type: 'bid', amount: x })))));
  } else if (c.waiting) {
    title = c.waiting === 'all' ? B('সবার উত্তরের অপেক্ষা…', 'Waiting for everyone’s answers…') : B(`${ctx.nameOf(c.waiting)}-এর উত্তরের অপেক্ষা…`, `Waiting for ${ctx.nameOf(c.waiting)} to answer…`);
  } else if (mine && view.phase === 'roll') {
    title = me.jail ? B('তুমি থানায়', 'You’re in the Thana') : B('তোমার পালা: দান ফেলো', 'Your turn: roll the dice');
    panel = grid(
      pick(me.jail ? B('জোড়া পড়ার আশায় দান ফেলো', 'Roll for doubles') : B('দান ফেলো', 'Roll'), 'Roll', () => act({ type: 'roll' }), { cls: 'sg-roll', sub: me.jail ? B(`চেষ্টা ${num(me.jail.tries + 1)}/৩`, `try ${me.jail.tries + 1} of 3`) : null }),
      me.jail && pick(B(`${taka(BAIL)} দিয়ে ছাড়া পাও`, `Pay ${taka(BAIL)} bail`), 'Pay bail', () => act({ type: 'bail', how: 'pay' })),
      me.jail && me.jamin > 0 && pick(B('জামিননামা দেখাও', 'Use a bail bond'), 'Use bail bond', () => act({ type: 'bail', how: 'card' })));
  } else if (mine && view.phase === 'buy') {
    const i = view.landing.sq, price = RING[i][3];
    title = B(`${sqLabel(i)} কিনবে?`, `Buy ${sqLabel(i)}?`);
    panel = h('div', {}, squareCard(view, i), grid(
      pick(B(`কিনে নাও · ${taka(price)}`, `Buy · ${taka(price)}`), 'Buy', () => act({ type: 'buy' }), { disabled: me.taka < price }),
      pick(B('নিলামে দাও', 'Send to auction'), 'Auction', () => act({ type: 'pass' }))));
  } else if (mine && view.phase === 'act') {
    ({ title, panel } = actPanel(view, ctx, draw, { listVerts, listEdges, back, get options() { return options; }, setMarkers: (m, f) => { markers = m; onPick = f; } }));
  } else {
    title = turnText(view, ctx);
  }

  const board = boardEl('me', { ...view.board, markers }, { onPick });
  const since = me.since ?? [];
  const now = h('div', { class: `sg-now${mine ? ' mine' : ''}` }, h('h2', {}, title), mine && diceNode(view));
  const acting = mine && view.phase === 'act' && !L.mode;
  // Nothing scrolls: the board fills the screen, what to do now sits in the dock,
  // and the toolbox opens as a sheet over the board (one tool at a time).
  const SHEETS = {
    build: [B('নির্মাণ', 'Build'), acting, () => buildTab(view, ctx, draw)],
    market: [B('বাজার', 'Market'), acting, () => marketTab(view, ctx)],
    scrolls: [B(`পত্র (${num(me.scrolls.length)})`, `Scrolls (${me.scrolls.length})`), acting, () => scrollTab(view, ctx, draw)],
    deal: [B('লেনদেন', 'Deal'), acting, () => dealTab(view, ctx, draw)],
    money: [B('টাকা', 'Money'), acting, () => moneyTab(view, ctx, draw)],
    river: [B('তোমার নদী', 'Your river'), me.owned.length > 0 || me.jamin > 0, () => holdings(view, ctx)],
    log: [B('কী ঘটল', 'What happened'), since.length > 0, () => logList(since.slice(-8), null)],
    help: [B('সাহায্য', 'Help'), true, () => helpPanel(view)],
  };
  if (L.mode || (L.sheet && !SHEETS[L.sheet]?.[1])) L.sheet = null;
  const open = id => { L.sheet = L.sheet === id ? null : id; draw(); };
  const tabs = Object.entries(SHEETS).filter(([id, [, show]]) => show && id !== 'help');
  // The sheet has the other tools along its top, so you can switch without closing it.
  const sheet = L.sheet && h('section', { class: `sg-sheet sheet-${L.sheet}` },
    h('div', { class: 'sg-sheet-head' },
      h('nav', { class: 'sg-sheet-tabs' }, (L.sheet === 'help' ? [['help', SHEETS.help]] : tabs).map(([id, [label]]) =>
        h('button', { type: 'button', class: `chip-btn${L.sheet === id ? ' on' : ''}`, 'data-en': id, onclick: () => { L.sheet = id; draw(); } }, label))),
      h('button', { class: 'chip-btn sg-close', type: 'button', 'data-en': 'Close', onclick: () => open(L.sheet) }, B('বন্ধ ✕', 'Close ✕'))),
    SHEETS[L.sheet][2]());
  return [
    h('header', { class: 'sg-top' },
      h('span', { class: 'sg-me' }, dot(color), h('b', {}, ctx.nameOf(me.id))),
      h('span', { class: 'sg-stat' }, h('b', {}, `${num(me.glory)}/${num(view.goal)}`), h('small', {}, B('গৌরব', 'glory'))),
      h('span', { class: 'sg-stat' }, h('b', {}, taka(me.taka)), h('small', {}, B('টাকা', 'taka'))),
      seasonChip(view),
      h('button', { class: `chip-btn sg-help-btn${L.sheet === 'help' ? ' on' : ''}`, type: 'button', onclick: () => open('help') }, B('সাহায্য?', 'Need help?')),
      langToggle()),
    h('div', { class: 'sg-stage' }, board),
    sheet,
    h('aside', { class: 'sg-dock' },
      now, panel,
      goodsRow(view),
      tabs.length > 0 && h('nav', { class: 'sg-dock-tabs' }, tabs.map(([id, [label]]) =>
        h('button', { type: 'button', class: L.sheet === id ? 'on' : '', 'data-en': id, onclick: () => open(id) }, label)))),
  ];
}

// Need help: what you can do right now, and the rules people forget.
function helpPanel(view) {
  const me = view.me, c = view.choices ?? {}, g = me.goods;
  const can = [];
  const mine = view.current === me.id;
  if (!mine) can.push(B('এখন অন্যের পালা। দেখো কী ঘটছে; প্রস্তাব এলে উত্তর দিও।', 'It’s someone else’s turn. Watch, and answer if an offer comes.'));
  else if (view.phase === 'setup') can.push(B('বেশি বিন্দুওয়ালা নম্বরের পাশে গ্রাম বসাও: ৬ আর ৮ সবচেয়ে বেশি পড়ে।', 'Settle next to numbers with more dots: 6 and 8 roll most.'));
  else if (view.phase === 'roll') can.push(me.jail ? B(`থানায় আছ: ৳৫০ দাও, জামিননামা দেখাও, বা জোড়ার আশায় দান ফেলো।`, 'In the Thana: pay ৳50, use a bail bond, or roll for doubles.') : B('দান ফেলো: ফসল আসবে, তারপর নৌকা চলবে।', 'Roll: the fields pay out, then your boat sails.'));
  else if (view.phase === 'buy') can.push(B('এই ঘর কিনলে অন্যরা নামলে তোমাকে ভাড়া দেবে। না কিনলে নিলামে উঠবে।', 'Buy it and others pay you rent when they land here. Pass, and it goes to auction.'));
  else if (view.phase === 'act') {
    if (c.village?.length && canPay(g, COST.village)) can.push(B('তুমি গ্রাম বসাতে পারো: +১ গৌরব।', 'You can found a village: +1 glory.'));
    if (c.town?.length && canPay(g, COST.town)) can.push(B('তুমি গ্রামকে শহর করতে পারো: +১ গৌরব, দ্বিগুণ ফসল।', 'You can make a town: +1 glory, double harvests.'));
    if (c.road?.length && canPay(g, COST.road)) can.push(B('রাস্তা বানিয়ে নতুন জায়গায় পৌঁছাও।', 'Build a road to reach new spots.'));
    if (GOODS.some(k => g[k] > 4)) can.push(B('৭টার বেশি মাল থাকলে সাত পড়লে অর্ধেক যাবে। কিছু বেচো বা বানাও।', 'More than 7 goods and a 7 takes half. Sell or build.'));
    if (me.loans?.some(l => l.lender === 'mohajon' && l.borrower === me.id)) can.push(B('মহাজনের দেনা থাকলে জিততে পারবে না। সুযোগ পেলেই শোধ করো।', 'You can’t win while you owe the Mohajon. Repay when you can.'));
    if (!can.length) can.push(B('কিছু বানানোর মাল নেই? বাজারে বেচো-কেনো, বা সবাইকে লেনদেনের প্রস্তাব দাও।', 'Nothing to build? Trade at the market, or offer everyone a deal.'));
  }
  const tip = (bn, en) => h('li', {}, B(bn, en));
  return h('div', { class: 'sg-help' },
    h('h4', {}, B('এখন কী করতে পারো', 'What you can do now')),
    h('ul', {}, can.map(x => h('li', {}, x))),
    h('h4', {}, B('মনে রাখো', 'Remember')),
    h('ul', {},
      tip(`খরচ: রাস্তা ${costText(COST.road)} · গ্রাম ${costText(COST.village)} · শহর ${costText(COST.town)}`, `Costs: road ${costText(COST.road)} · village ${costText(COST.village)} · town ${costText(COST.town)}`),
      tip('সাত পড়লে বাঘ বেরোয়: ৭টার বেশি মাল থাকলে অর্ধেক যায়।', 'A 7 lets the tiger out: anyone with more than 7 goods loses half.'),
      tip('পুরো একটা নদী কিনলে ভাড়া দ্বিগুণ, তখন গুদাম বানানো যায়।', 'Own a whole river: rent doubles and you can build godowns.'),
      tip('সদরঘাট পেরোলে ৳২০০। থানা থেকে বেরোতে ৳৫০, জামিননামা, বা জোড়া।', 'Pass Sadarghat: ৳200. Leave the Thana: ৳50, a bail bond, or doubles.'),
      tip(`${num(view.goal)} গৌরব হলে জিত, কিন্তু মহাজনের দেনা থাকলে নয়।`, `Reach ${view.goal} glory to win, but not while you owe the Mohajon.`)));
}

function offerText(O, ctx) {
  if (O.counter) O = { ...O };
  const side = s => [s.taka ? taka(s.taka) : null, ...GOODS.filter(k => s.goods?.[k]).map(k => `${num(s.goods[k])} ${goodLabel(k)}`)].filter(Boolean).join(', ') || B('কিছু না', 'nothing');
  if (O.kind === 'trade') {
    return h('div', { class: 'sg-deal-view' },
      h('p', {}, h('b', {}, B('তুমি পাবে: ', 'You get: ')), side(O.give)),
      h('p', {}, h('b', {}, B('তুমি দেবে: ', 'You give: ')), side(O.get)));
  }
  const lend = O.kind === 'lend';
  return h('div', { class: 'sg-deal-view' },
    h('p', {}, lend ? B(`${ctx.nameOf(O.from)} তোমাকে ধার দিতে চায় ${taka(O.amount)}।`, `${ctx.nameOf(O.from)} offers to lend you ${taka(O.amount)}.`) : B(`${ctx.nameOf(O.from)} তোমার কাছে ${taka(O.amount)} ধার চায়।`, `${ctx.nameOf(O.from)} asks to borrow ${taka(O.amount)}.`)),
    h('p', {}, B(`সুদ প্রতি ঋতুতে ${num(Math.round(O.rate * 100))}%, ফেরত ${num(O.due)} ঋতু পরে।`, `Interest ${Math.round(O.rate * 100)}% a season, due in ${O.due} seasons.`)),
    h('p', {}, O.pledge != null ? B(`বন্ধক: ${sqLabel(O.pledge)} (শোধ না হলে ঋণদাতার হবে)`, `Pledge: ${sqLabel(O.pledge)} (goes to the lender if unpaid)`) : B('কোনো বন্ধক নেই (শোধ না হলে দেনা যাবে মহাজনের খাতায়)', 'No pledge (if unpaid, the Mohajon takes over the debt)')));
}

function squareCard(view, i) {
  const [kind, , river, price] = RING[i];
  const band = kind === 'ghat' ? `#${RIVER[river][0].toString(16).padStart(6, '0')}` : '#3a3440';
  const rentLine = kind === 'ghat' ? B(`ভাড়া ${taka(Math.round(price * 0.08))}, পুরো নদী থাকলে দ্বিগুণ, গুদামে আরও বেশি`, `Rent ${taka(Math.round(price * 0.08))}, double with the whole river, far more with godowns`)
    : kind === 'rail' ? B('ভাড়া ৳২৫ থেকে ৳২০০, যত স্টেশন তোমার', 'Rent ৳25 to ৳200, by how many stations you own')
      : B('ভাড়া দানের ৪ গুণ, দুটো কল থাকলে ১০ গুণ', 'Rent 4× the dice, or 10× with both mills');
  return h('div', { class: 'sg-square', style: `--band:${band}` },
    h('div', { class: 'band' }, kind === 'ghat' ? B(RIVER[river][1], RIVER[river][2]) : kind === 'rail' ? B('রেলস্টেশন', 'Railway station') : B('কল', 'Mill')),
    h('b', {}, sqLabel(i)), h('span', { class: 'price' }, taka(price)), h('small', {}, rentLine));
}

function goodsRow(view) {
  const g = view.me.goods;
  return h('section', { class: 'sg-goods' }, GOODS.map(k => h('div', { class: `sg-good-chip g-${k}` },
    h('b', {}, num(g[k])), h('span', {}, goodLabel(k)), h('small', {}, taka(view.market.price[k])))));
}

// Your turn, after the roll: the quick choices, and what you're picking.
function actPanel(view, ctx, draw, P) {
  const me = view.me, c = view.choices, g = me.goods;
  const act = a => ctx.act(a);
  const freeRoad = me.freeRoads > 0;
  if (L.mode === 'village') { P.listVerts(c.village, v => ({ type: 'build', what: 'village', vert: v })); return { title: B('গ্রাম কোথায় বসাবে?', 'Where will the village go?'), panel: grid(P.options, P.back()) }; }
  if (L.mode === 'town') { P.listVerts(c.town, v => ({ type: 'build', what: 'town', vert: v }), false); return { title: B('কোন গ্রাম শহর হবে?', 'Which village becomes a town?'), panel: grid(P.options, P.back()) }; }
  if (L.mode === 'road') { P.listEdges(c.road, e => ({ type: 'build', what: 'road', edge: e })); return { title: B('রাস্তা কোথায়?', 'Where does the road go?'), panel: grid(P.options, P.back()) }; }
  if (L.mode === 'shikari') {
    const layout = view.board.layout;
    const hexes = layout.kinds.map((k, i) => i).filter(i => i !== view.board.tiger);
    P.setMarkers(hexes.map((x, i) => ({ kind: 'hex', id: x, label: num(i + 1), tone: 0xff8a5a })), p => { if (p.kind === 'hex') act({ type: 'play', scroll: 'shikari', hex: p.id }); });
    return {
      title: B('বাঘকে কোন মাঠে পাঠাবে?', 'Which field does the tiger go to?'),
      panel: grid(hexes.map((x, i) => pick(`${num(i + 1)} · ${fieldText(layout, x)}`, `field ${i + 1}`, () => act({ type: 'play', scroll: 'shikari', hex: x }))), P.back()),
    };
  }
  if (L.mode === 'nobanno') {
    return {
      title: B(`নবান্ন: দুটো মাল বেছে নাও (${num(L.nobanno.length)}/২)`, `Nobanno: choose two goods (${L.nobanno.length}/2)`),
      panel: grid(GOODS.map(k => pick(goodLabel(k), k, () => { L.nobanno.push(k); if (L.nobanno.length === 2) act({ type: 'play', scroll: 'nobanno', goods: L.nobanno }); else draw(); })), P.back()),
    };
  }
  const quick = [];
  if (c.again) quick.push(pick(B('জোড়া পড়েছে! আবার দান ফেলো', 'Doubles! Roll again'), 'Roll again', () => act({ type: 'again' }), { cls: 'sg-roll' }));
  else {
    if (c.village.length && canPay(g, COST.village)) quick.push(pick(B('গ্রাম বসাও', 'Build a village'), 'Build village', () => { L.mode = 'village'; draw(); }, { sub: B('+১ গৌরব', '+1 glory') }));
    if (c.town.length && canPay(g, COST.town)) quick.push(pick(B('গ্রামকে শহর করো', 'Make a town'), 'Build town', () => { L.mode = 'town'; draw(); }, { sub: B('+১ গৌরব', '+1 glory') }));
    if (c.deck && canPay(g, COST.scroll)) quick.push(pick(B('পত্র কেনো', 'Buy a scroll'), 'Buy scroll', () => act({ type: 'build', what: 'scroll' })));
    if (c.road.length && (freeRoad || canPay(g, COST.road))) quick.push(pick(freeRoad ? B('বিনা খরচে রাস্তা', 'A free road') : B('রাস্তা বানাও', 'Build a road'), 'Build road', () => { L.mode = 'road'; draw(); }));
    quick.push(pick(B('পালা শেষ', 'End turn'), 'End turn', () => act({ type: 'end' }), { cls: 'sg-end' }));
  }
  return { title: B('তোমার পালা: কী করবে?', 'Your turn: what now?'), panel: grid(quick) };
}

function buildTab(view, ctx, draw) {
  const me = view.me, c = view.choices, g = me.goods;
  const row = (label, cost, ok, onclick, note) => h('div', { class: 'sg-build' },
    h('div', {}, h('b', {}, label), h('small', {}, cost), note && h('small', { class: 'dim' }, note)),
    tool(B('বানাও', 'Build'), onclick, { disabled: !ok }));
  return h('div', { class: 'sg-tab-body' },
    row(B('রাস্তা', 'Road'), me.freeRoads ? B(`বিনা খরচে (${num(me.freeRoads)} বাকি)`, `free (${me.freeRoads} left)`) : costText(COST.road), c.road.length && (me.freeRoads || canPay(g, COST.road)), () => { L.mode = 'road'; draw(); }),
    row(B('গ্রাম (+১ গৌরব)', 'Village (+1 glory)'), costText(COST.village), c.village.length && canPay(g, COST.village), () => { L.mode = 'village'; draw(); }, !c.village.length && B('আগে রাস্তা টেনে নতুন জায়গায় পৌঁছাও', 'Run a road to an open spot first')),
    row(B('শহর (+১ গৌরব, দ্বিগুণ ফসল)', 'Town (+1 glory, double harvest)'), costText(COST.town), c.town.length && canPay(g, COST.town), () => { L.mode = 'town'; draw(); }),
    row(B('পত্র', 'Scroll'), costText(COST.scroll), c.deck && canPay(g, COST.scroll), () => ctx.act({ type: 'build', what: 'scroll' }), B(`বাকি ${num(c.deck)}টা`, `${c.deck} left`)),
    h('h4', {}, B('গুদাম আর বন্দর', 'Godowns and Bandars')),
    c.godown.length
      ? c.godown.map(i => row(`${sqLabel(i)} · ${num(view.board.godowns[i] ?? 0)}/৪`, taka(GODOWN_COST[RING[i][2]]), me.taka >= GODOWN_COST[RING[i][2]], () => ctx.act({ type: 'build', what: 'godown', sq: i }), (view.board.godowns[i] ?? 0) === 4 ? B('পরেরটা বন্দর: +২ গৌরব', 'Next is a Bandar: +2 glory') : null))
      : h('p', { class: 'dim' }, B('একটা নদীর সব ঘাট তোমার হলে সেখানে গুদাম বানাতে পারবে।', 'Own every ghat on a river to build godowns there.')));
}

function marketTab(view, ctx) {
  const me = view.me;
  if (view.market.closed) return h('div', { class: 'sg-tab-body' }, h('p', {}, B('হরতাল! এই ঋতুতে ব্যাংকের বাজার বন্ধ। খেলোয়াড়দের মধ্যে লেনদেন চলবে।', 'Hartal! The bank’s market is shut this season. Players can still deal.')));
  const left = BANK_BUYS - me.bought;
  return h('div', { class: 'sg-tab-body' },
    h('p', { class: 'dim' }, B(`ব্যাংক কেনে বাজারদরে, বেচে দেড় গুণে। এই পালায় আর ${num(left)}টা কিনতে পারবে।`, `The bank buys at the market price and sells at 1.5×. You can buy ${left} more this turn.`)),
    GOODS.map(k => h('div', { class: 'sg-build' },
      h('div', {}, h('b', {}, `${goodLabel(k)} · ${num(me.goods[k])}`), h('small', {}, B(`বেচো ${taka(view.prices.sell[k])} · কেনো ${taka(view.prices.buy[k])}`, `sell ${taka(view.prices.sell[k])} · buy ${taka(view.prices.buy[k])}`))),
      h('div', { class: 'chips' },
        tool(B('বেচো', 'Sell'), () => ctx.act({ type: 'sell', good: k, n: 1 }), { disabled: me.goods[k] < 1 }),
        tool(B('কেনো', 'Buy'), () => ctx.act({ type: 'bankbuy', good: k }), { disabled: left < 1 || me.taka < view.prices.buy[k] })))));
}

function stepper(value, set, max, step = 1) {
  return h('span', { class: 'sg-step' },
    h('button', { type: 'button', 'aria-label': '−', disabled: value <= 0, onclick: () => set(Math.max(0, value - step)) }, '−'),
    h('b', {}, num(value)),
    h('button', { type: 'button', 'aria-label': '+', disabled: value + step > max, onclick: () => set(value + step) }, '+'));
}

// The deal composer: what you give and what you want, valued at market prices.
function composer(view, { mine, them, send, label, D = L.counter }, draw) {
  // One row per good: what you give and what you get side by side (half the height of two lists).
  const row = (label, give, get) => h('div', { class: 'sg-deal-row' }, h('span', {}, label), give, get);
  const table = h('div', { class: 'sg-deal' },
    row('', h('h4', {}, B('তুমি দেবে', 'You give')), h('h4', {}, B('তুমি চাও', 'You get'))),
    GOODS.map(k => row(goodLabel(k),
      stepper(D.give.goods[k] ?? 0, v => { D.give.goods[k] = v; draw(); }, mine.goods[k]),
      stepper(D.get.goods[k] ?? 0, v => { D.get.goods[k] = v; draw(); }, 9))),
    row(B('টাকা', 'Taka'),
      stepper(D.give.taka, v => { D.give.taka = v; draw(); }, mine.taka, 25),
      stepper(D.get.taka, v => { D.get.taka = v; draw(); }, them?.taka ?? 500, 25)));
  const worth = s => s.taka + GOODS.reduce((a, k) => a + (s.goods[k] ?? 0) * view.market.price[k], 0);
  const a = worth(D.give), b = worth(D.get);
  const empty = !a && !b;
  const unfair = Math.max(a, b) > 3 * Math.max(1, Math.min(a, b));
  return [
    table,
    h('p', { class: 'dim' }, B(`বাজারদরে: তুমি দিচ্ছ ${taka(a)}, পাচ্ছ ${taka(b)}।`, `At market prices: you give ${taka(a)}, you get ${taka(b)}.`), unfair && !empty ? h('b', { class: 'warn-text' }, B(' ন্যায্য বাণিজ্যের সীমা ছাড়িয়েছে।', ' Over the fair-trade limit.')) : null),
    tool(label, () => send(D.give, D.get), { disabled: empty, cls: 'go' }),
  ];
}

function dealTab(view, ctx, draw) {
  const me = view.me, others = view.choices.others;
  L.deal ??= { to: 'all', give: { taka: 0, goods: {} }, get: { taka: 0, goods: {} } };
  const D = L.deal;
  if (D.to !== 'all' && !others.some(o => o.id === D.to)) D.to = 'all';
  const them = others.find(o => o.id === D.to);
  return h('div', { class: 'sg-tab-body' },
    h('div', { class: 'chips' },
      h('button', { type: 'button', class: `chip-btn${D.to === 'all' ? ' on' : ''}`, onclick: () => { D.to = 'all'; draw(); } }, B('সবাই', 'Everyone')),
      others.map(o => h('button', { type: 'button', class: `chip-btn${o.id === D.to ? ' on' : ''}`, onclick: () => { D.to = o.id; draw(); } }, dot(colorOf(view, o.id)), ` ${o.name}`))),
    h('p', { class: 'dim' }, them ? B(`${them.name}-এর আছে ${num(them.goods)}টা মাল, ${taka(them.taka)}।`, `${them.name} has ${them.goods} goods and ${taka(them.taka)}.`) : B('সবাই দেখবে; যে আগে রাজি হবে, লেনদেন তার। যে কেউ পাল্টা প্রস্তাবও দিতে পারে।', 'Everyone sees it; the first to accept gets it. Anyone can counter.')),
    composer(view, { mine: me, them: them ?? { taka: Math.max(0, ...others.map(o => o.taka)) }, D, label: B('প্রস্তাব পাঠাও', 'Send the offer'), send: (give, get) => { ctx.act({ type: 'offer', to: D.to, give, get }); L.deal = null; } }, draw));
}

function moneyTab(view, ctx, draw) {
  const me = view.me, others = view.choices.others;
  const loans = me.loans;
  L.loan ??= { dir: 'lend', to: others[0]?.id, amount: 100, rate: 0.1, due: 4, pledge: null };
  const F = L.loan;
  if (!others.some(o => o.id === F.to)) F.to = others[0]?.id;
  const seg = (vals, cur, set, label) => h('div', { class: 'chips' }, vals.map(v => h('button', { type: 'button', class: `chip-btn${v === cur ? ' on' : ''}`, onclick: () => { set(v); draw(); } }, label(v))));
  const borrowerOwned = F.dir === 'lend' ? (others.find(o => o.id === F.to)?.owned ?? []) : me.owned;
  if (F.pledge != null && !borrowerOwned.includes(F.pledge)) F.pledge = null;
  // Three parts, one at a time, so the sheet fits the screen.
  const PARTS = { loans: B('দেনা আর মহাজন', 'Loans & Mohajon'), players: B('খেলোয়াড়দের ধার', 'Player loans'), mortgage: B('বন্ধক', 'Mortgages') };
  if (!PARTS[L.money] || (L.money === 'players' && !others.length)) L.money = 'loans';
  const part = {};
  part.loans = () => [
    h('h4', {}, B('তোমার দেনা-পাওনা', 'Your loans')),
    loans.length ? loans.map(l => h('div', { class: 'sg-build' },
      h('div', {}, h('b', {}, l.borrower === me.id ? B(`দেনা ${l.lender === 'mohajon' ? 'মহাজনের কাছে' : `${ctx.nameOf(l.lender)}-এর কাছে`}: ${taka(l.owed)}`, `You owe ${l.lender === 'mohajon' ? 'the Mohajon' : ctx.nameOf(l.lender)} ${taka(l.owed)}`) : B(`${ctx.nameOf(l.borrower)} তোমার কাছে ঋণী: ${taka(l.owed)}`, `${ctx.nameOf(l.borrower)} owes you ${taka(l.owed)}`)),
        h('small', {}, l.due ? B(`ফেরত ঋতু ${num(l.due)}-এ · সুদ ${num(Math.round(l.rate * 100))}%`, `due round ${l.due} · ${Math.round(l.rate * 100)}% interest`) : B('মহাজনের সুদ প্রতি ঋতুতে ১৫%, বর্ষায় ২০%', 'Mohajon: 15% a season, 20% in the monsoon'))),
      l.borrower === me.id && tool(B('শোধ করো', 'Repay'), () => ctx.act({ type: 'repay', loan: l.id }), { disabled: me.taka < l.owed })))
      : h('p', { class: 'dim' }, B('কোনো দেনা-পাওনা নেই।', 'No loans.')),
    h('h4', {}, B('মহাজন', 'The Mohajon')),
    h('p', { class: 'dim' }, B('যে কেউ ধার পায়, সুদ সবচেয়ে চড়া। দেনা থাকলে জেতা যায় না।', 'Lends to anyone, at the steepest interest. Nobody wins while they owe him.')),
    h('div', { class: 'chips' }, [100, 200, 400].map(x => tool(B(`${taka(x)} ধার`, `Borrow ${taka(x)}`), () => ctx.act({ type: 'mohajon', amount: x }))))];
  part.players = () => [
    h('div', { class: 'sg-loan-form' },
      seg(['lend', 'borrow'], F.dir, v => { F.dir = v; }, v => (v === 'lend' ? B('আমি ধার দেব', 'I lend') : B('আমি ধার চাই', 'I borrow'))),
      h('div', { class: 'chips' }, others.map(o => h('button', { type: 'button', class: `chip-btn${o.id === F.to ? ' on' : ''}`, onclick: () => { F.to = o.id; draw(); } }, dot(colorOf(view, o.id)), ` ${o.name}`))),
      seg(LOAN.amounts, F.amount, v => { F.amount = v; }, v => taka(v)),
      seg(LOAN.rates, F.rate, v => { F.rate = v; }, v => B(`${num(v * 100)}% সুদ`, `${v * 100}% interest`)),
      seg(LOAN.dues, F.due, v => { F.due = v; }, v => B(`${num(v)} ঋতুতে ফেরত`, `due in ${v}`)),
      seg([null, ...borrowerOwned], F.pledge, v => { F.pledge = v; }, v => (v == null ? B('বন্ধক নেই', 'No pledge') : B(`বন্ধক: ${sqLabel(v)}`, `Pledge: ${sqLabel(v)}`))),
      tool(B('প্রস্তাব পাঠাও', 'Send the offer'), () => ctx.act({ type: F.dir, to: F.to, amount: F.amount, rate: F.rate, due: F.due, pledge: F.pledge }), { cls: 'go', disabled: F.dir === 'lend' && me.taka < F.amount }))];
  part.mortgage = () => [
    me.owned.length ? me.owned.map(i => {
      const mort = view.board.mortgaged.includes(i);
      return h('div', { class: 'sg-build' },
        h('div', {}, h('b', {}, sqLabel(i)), h('small', {}, mort ? B(`বন্ধকে আছে · ছাড়াতে ${taka(Math.ceil(RING[i][3] / 2 * 1.1))}`, `mortgaged · ${taka(Math.ceil(RING[i][3] / 2 * 1.1))} to clear`) : B(`বন্ধক রাখলে পাবে ${taka(RING[i][3] / 2)}`, `mortgage for ${taka(RING[i][3] / 2)}`))),
        mort ? tool(B('ছাড়াও', 'Clear'), () => ctx.act({ type: 'unmortgage', sq: i }), { disabled: me.taka < Math.ceil(RING[i][3] / 2 * 1.1) })
          : tool(B('বন্ধক', 'Mortgage'), () => ctx.act({ type: 'mortgage', sq: i }), { disabled: (view.board.godowns[i] ?? 0) > 0 }));
    }) : h('p', { class: 'dim' }, B('তোমার কোনো ঘাট নেই।', 'You own no squares yet.'))];
  return h('div', { class: 'sg-tab-body' },
    h('div', { class: 'chips sg-parts' }, Object.entries(PARTS).filter(([id]) => id !== 'players' || others.length).map(([id, label]) =>
      h('button', { type: 'button', class: `chip-btn${L.money === id ? ' on' : ''}`, onclick: () => { L.money = id; draw(); } }, label))),
    part[L.money]());
}

function scrollTab(view, ctx, draw) {
  const me = view.me;
  if (!me.scrolls.length) return h('div', { class: 'sg-tab-body' }, h('p', { class: 'dim' }, B(`পত্র কিনতে লাগে ${costText(COST.scroll)}। এক পালায় একটা খেলা যায়, কেনার পালায় নয়।`, `A scroll costs ${costText(COST.scroll)}. Play one a turn, not the turn you buy it.`)));
  return h('div', { class: 'sg-tab-body' }, me.scrolls.map(s => {
    const S = SCROLLS[s.type];
    const why = s.type === 'sanad' ? B('গোপনে রাখো: শেষে গোনা হবে', 'Kept secret: counted at the end') : s.fresh ? B('এই পালায় কেনা: পরের পালায়', 'Bought this turn: next turn') : me.played ? B('এই পালায় একটা খেলেছ', 'Already played one this turn') : null;
    const go = () => {
      if (s.type === 'shikari') { L.mode = 'shikari'; draw(); } else if (s.type === 'nobanno') { L.mode = 'nobanno'; L.nobanno = []; draw(); } else ctx.act({ type: 'play', scroll: s.type });
    };
    return h('div', { class: 'sg-build' },
      h('div', {}, h('b', {}, B(S.bn, S.en)), h('small', {}, tr(S.text)), why && h('small', { class: 'dim' }, why)),
      s.type !== 'sanad' && tool(B('খেলো', 'Play'), go, { disabled: Boolean(why) }));
  }));
}

function holdings(view, ctx) {
  const me = view.me;
  if (!me.owned.length && !me.jamin) return null;
  return h('div', { class: 'sg-holdings' },
    h('div', { class: 'chips' }, me.owned.map(i => h('span', { class: `sg-own${view.board.mortgaged.includes(i) ? ' mort' : ''}`, style: RING[i][0] === 'ghat' ? `--band:#${RIVER[RING[i][2]][0].toString(16).padStart(6, '0')}` : '' }, sqLabel(i), view.board.godowns[i] ? ` · ${view.board.godowns[i] === 5 ? B('বন্দর', 'Bandar') : num(view.board.godowns[i])}` : ''))),
    me.jamin > 0 && h('p', { class: 'dim' }, B(`জামিননামা: ${num(me.jamin)}টা`, `Bail bonds: ${me.jamin}`)));
}

// ---------------------------------------------------------------------------
// How to play
// ---------------------------------------------------------------------------
export function rules() {
  const sec = (title, ...items) => h('section', {}, h('h3', {}, title), h('ul', {}, items.map(x => h('li', {}, x))));
  return h('div', { class: 'sg-rules' },
    h('p', { class: 'big-line' }, B('সোনারগাঁও, নদী-বাণিজ্যের পুরোনো রাজধানী। মাঝখানে দ্বীপ, চারপাশে ৪০ ঘরের নদী। এক দানে দুই বোর্ড চলে।', 'Sonargaon, the old capital of the river trade. An island in the middle, a 40-square river around it. One roll works both boards.')),
    sec(B('জিতবে কীভাবে', 'How to win'),
      B('প্রথমে ১০ গৌরব (লম্বা খেলায় ১৫)। মহাজনের দেনা থাকলে মুকুট মেলে না।', 'First to 10 glory (15 in a long game). No crown while you owe the Mohajon.'),
      B('দ্বীপ: গ্রাম ১, শহর ২, মহাসড়ক (৫+ টানা রাস্তা) ২, সেনাপতি (৩+ শিকারি) ২, গোপন সনদ ১।', 'Island: village 1, town 2, Highway (5+ roads in a line) 2, Military (3+ Shikaris) 2, a secret Sanad 1.'),
      B('নদী: পুরো একটা নদী ১, প্রতিটা বন্দর ২, নদীর রাজা (৫+ ঘর) ২।', 'River: a whole river 1, each Bandar 2, River Lord (5+ squares) 2.')),
    sec(B('শুরু', 'Setting up'),
      B('দ্বীপ প্রতি খেলায় নতুন করে সাজানো হয়। সবাই সাপের মতো ক্রমে দুটো করে গ্রাম আর রাস্তা বসায়; দ্বিতীয় গ্রাম আশপাশের মাঠ থেকে একটা করে মাল দেয়।', 'The island is dealt fresh every game. Everyone places two villages and two roads, in snake order; the second village pays one good from each field around it.'),
      B(`সবাই শুরু করে ৳৫০০ নিয়ে, নৌকা সদরঘাটে।`, 'Everyone starts with ৳500, boats at Sadarghat.')),
    sec(B('তোমার পালা', 'Your turn'),
      B('দান ফেলো। ওই নম্বরের প্রতিটা মাঠ তার চারপাশের গ্রামকে মাল দেয় (শহরকে দুটো), সবার জন্য। তারপর তোমার নৌকা তত ঘর এগোয়।', 'Roll. Every field with that number pays its goods to the villages around it (two to a town), for everyone. Then your boat sails that many squares.'),
      B('খালি ঘাট, স্টেশন বা কলে নামলে কিনতে পারো, নয়তো সেটা গোপন নিলামে ওঠে। অন্যের ঘরে নামলে ভাড়া দাও।', 'Land on an unowned ghat, station or mill: buy it, or it goes to a secret auction. Land on someone else’s: pay rent.'),
      B('তারপর যত খুশি বানাও, বেচো-কেনো, লেনদেন করো, ধার দাও-নাও, একটা পত্র খেলো। জোড়া পড়লে আবার দান।', 'Then build, buy and sell, deal, lend and borrow, and play one scroll, as much as you like. Doubles: roll again.')),
    sec(B('খরচ', 'What things cost'),
      B(`রাস্তা: ${costText(COST.road)} · গ্রাম: ${costText(COST.village)} · শহর: ${costText(COST.town)} · পত্র: ${costText(COST.scroll)}`, `Road: ${costText(COST.road)} · Village: ${costText(COST.village)} · Town: ${costText(COST.town)} · Scroll: ${costText(COST.scroll)}`),
      B('একটা নদীর সব ঘাট তোমার হলে ভাড়া দ্বিগুণ, আর সেখানে গুদাম বানাতে পারো (সমান করে, চারটে পর্যন্ত), তারপর বন্দর।', 'Own every ghat on a river and its rent doubles, and you can build godowns there (evenly, up to four), then a Bandar.')),
    sec(B('সাত আর বাঘ', 'Seven and the tiger'),
      B('সাত পড়লে কোনো মাঠ ফসল দেয় না। যার ৭টার বেশি মাল, সে অর্ধেক হারায়। বাঘ সবচেয়ে এগিয়ে থাকা জনের সেরা মাঠে বসে (সেখানে ফসল বন্ধ), আর যে দান ফেলল সে তার একটা মাল নেয়।', 'On a 7 no field pays. Anyone with more than 7 goods loses half. The tiger sits on the leader’s best field (no harvest there), and the roller takes one of their goods.'),
      B('শিকারি পত্র খেললে বাঘকে যেখানে খুশি পাঠাও।', 'Play a Shikari scroll to send the tiger anywhere.')),
    sec(B('থানা', 'The Thana'),
      B('“থানায় যাও” ঘরে নামলে, পরপর তিনবার জোড়া পড়লে, বা কার্ডে বললে সোজা থানায়, সদরঘাট পেরিয়ে টাকা পাবে না।', 'Land on Go to Thana, roll three doubles in a row, or draw the card: straight to the Thana, without passing Sadarghat.'),
      B(`ছাড়া পেতে: দান ফেলার আগে ৳৫০ দাও, জামিননামা দেখাও, বা জোড়া ফেলো। তিনবার না পারলে ৳৫০ দিয়ে বেরোও। থানায় থেকেও ভাড়া আর ফসল পাবে, বানাতে-বেচতে পারবে।`, 'To get out: pay ৳50 before you roll, use a bail bond, or roll doubles. After three tries, pay ৳50 and go. Inside, you still collect rent and goods, and can build and trade.')),
    sec(B('বাজার আর ঋতু', 'The market and the seasons'),
      B('প্রতি পালার শেষে ঋতু বদলায়: গ্রীষ্ম, বর্ষা, শরৎ, হেমন্ত, শীত, বসন্ত। প্রত্যেকটার নিজের নিয়ম আছে, আর প্রতি ঋতুতে একটা খবর আসে: ঈদ, হরতাল, বন্যা, ঘূর্ণিঝড়, বিদেশি জাহাজ…', 'The season turns every round: summer, monsoon, autumn, harvest, winter, spring. Each has its own rule, and each brings news: Eid, a hartal, a flood, a cyclone, an import ship…'),
      B('দাম ওঠানামা করে জোগান, চাহিদা, ঋতু, খবর, মজুতদারি আর মুদ্রাস্ফীতিতে। ব্যাংক বাজারদরে কেনে, দেড় গুণে বেচে (এক পালায় ৩টা)।', 'Prices move with supply, demand, the season, the news, hoarding and inflation. The bank buys at the market price and sells at 1.5× (three a turn).')),
    sec(B('ধার আর মহাজন', 'Loans and the Mohajon'),
      B('নিজের পালায় অন্যকে ধার দাও বা ধার চাও: অঙ্ক, সুদ, কবে ফেরত, আর বন্ধক। শোধ না হলে বন্ধকি ঘর ঋণদাতার হয়ে যায়।', 'On your turn, lend or ask for a loan: amount, interest, when it’s due, and a pledge. If it isn’t repaid, the pledged square goes to the lender.'),
      B('কেউ দেউলিয়া হয় না: টাকা কম পড়লে মহাজন ধার দেয়, চড়া সুদে।', 'Nobody goes bankrupt: when you’re short, the Mohajon lends, at a steep rate.')),
    sec(B('খেলার ধরন', 'Ways to play'),
      B('এক ডিভাইসে: যার পালা, ডিভাইস তার হাতে। সে দেখে পুরো বোর্ড, তার শেষ পালার পর কী ঘটল, আর নিজের মাল-টাকা।', 'One device: it passes to whoever’s turn it is. They see the whole board, what happened since their last turn, and their own goods and taka.'),
      B('পার্টিতে: সবাই নিজের ফোনে, বোর্ড প্রত্যেকের ফোনে আর টিভিতে।', 'A party: everyone on their own phone, with the board on every phone and on the TV.')));
}
