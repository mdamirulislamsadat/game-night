// NOUJUDDHO screens, Bangla first (English is each device's setting).
//   host(view)   the TV / table: both seas, the cyclone forecast, the fleets.
//   player(view) hide your fleet, then fire when you're the captain.
// Created by S.A.D.A.T.
import { h, sfx, secretHint } from '../../platform/web/kit.js';
import { tr, num, lang, setLang } from '../../platform/web/i18n.js';
import { SIZE, ROWS, SHIPS, ISLANDS, TEAMS, shipCells, randomFleet } from './game.js';

const B = (bn, en) => tr({ bn, en });
const rowName = r => (lang() === 'bn' ? ROWS[r] : 'ABCDEFGH'[r]);
const shipName = id => { const s = SHIPS.find(x => x.id === id); return B(s.bn, s.en); };
const teamName = t => B(TEAMS[t].bn, TEAMS[t].en);
const langToggle = () => h('button', { class: 'chip-btn', type: 'button', onclick: () => setLang(lang() === 'bn' ? 'en' : 'bn') }, lang() === 'bn' ? 'EN' : 'বাং');

// ---------------------------------------------------------------------------
// A sea: 8×8 squares. Each square shows water, an island, a splash, fire, a
// sunk hull, your own ships, or a ship lit up by the cyclone's lightning.
// ---------------------------------------------------------------------------
function sea(view, t, { mine = null, onCell = null, extra = null, title = null } = {}) {
  const S = view.teams[t].sea;
  const isles = new Map(view.islands.map(([r, c], i) => [`${r},${c}`, i]));
  const sunk = new Set(S.sunk.flatMap(s => s.cells.map(([r, c]) => `${r},${c}`)));
  const own = new Map();
  for (const ship of mine ?? []) for (const [r, c] of ship.cells) own.set(`${r},${c}`, ship.id);
  // Each ship square knows its part (stern, deck, bow) and which way the ship lies,
  // so ships are drawn as ships, for your fleet and for sunk wrecks.
  const shape = new Map();
  for (const ship of [...(mine ?? []), ...S.sunk]) {
    const cells = ship.cells;
    const across = cells.length > 1 && cells[0][0] === cells[1][0];
    cells.forEach(([r, c], i) => shape.set(`${r},${c}`, `ship ${across ? 'across' : 'down'} ${i === 0 ? 'stern' : i === cells.length - 1 ? 'bow' : 'deck'}`));
  }
  const cells = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const k = `${r},${c}`;
      const shot = S.shots[k];
      const cls = ['cell',
        isles.has(k) && 'isle', shot === 'miss' && 'miss', shot === 'hit' && (sunk.has(k) ? 'sunk' : 'hit'),
        !shot && sunk.has(k) && 'sunk', own.has(k) && 'own', S.spotted.includes(k) && 'spot',
        view.forecast.includes(r) && !view.landed && 'storm', view.landfallRow === r && 'land',
        view.last && view.last.team !== t && view.last.r === r && view.last.c === c && 'last',
        shape.get(k), extra?.(r, c)].filter(Boolean).join(' ');
      const label = [c === 0 && h('i', { class: 'rl' }, rowName(r)), r === 0 && h('i', { class: 'cl' }, num(c + 1))];
      const can = onCell && !shot && !isles.has(k);
      cells.push(can
        ? h('button', { class: `${cls} pick`, type: 'button', 'data-en': `${'ABCDEFGH'[r]}${c + 1}`, 'aria-label': `${rowName(r)}${num(c + 1)}`, onclick: () => { sfx.tap(); onCell(r, c); } }, label)
        : h('div', { class: cls, title: isles.has(k) ? B(ISLANDS[isles.get(k)].bn, ISLANDS[isles.get(k)].en) : null }, label));
    }
  }
  return h('section', { class: `nj-sea team-${t}` },
    title && h('div', { class: 'nj-sea-head' }, h('b', {}, title), h('small', {}, B(`${num(S.left)}টা জাহাজ ভাসছে`, `${S.left} ships afloat`))),
    h('div', { class: `nj-grid${onCell ? ' grid' : ''}` }, cells));
}

function forecastNote(view) {
  if (!view.landfallRound) return h('p', { class: 'nj-weather dim' }, B('আজ সাগর শান্ত: কোনো ঘূর্ণিঝড় নেই।', 'A calm sea today: no cyclone.'));
  if (view.landed) return h('p', { class: 'nj-weather landed' }, B(`ঘূর্ণিঝড় আঘাত হেনেছে সারি ${rowName(view.landfallRow)}-তে।`, `The cyclone struck row ${rowName(view.landfallRow)}.`));
  const left = Math.max(0, view.landfallRound - view.round);
  return h('p', { class: 'nj-weather' },
    h('b', {}, B('আবহাওয়া বার্তা: ', 'Forecast: ')),
    B(`সারি ${view.forecast.map(rowName).join(', ')}-এর একটায় ঘূর্ণিঝড় আসছে, `, `a cyclone will hit one of rows ${view.forecast.map(rowName).join(', ')}, `),
    left ? B(`${num(left)} পালা পরে।`, `in ${left} round${left > 1 ? 's' : ''}.`) : B('এই পালার শেষে!', 'at the end of this round!'));
}

function fleetList(view, t, ctx) {
  const T = view.teams[t];
  return h('div', { class: `nj-fleet team-${t}` },
    h('b', {}, teamName(t)),
    h('span', { class: 'dim' }, T.members.map(id => ctx.nameOf(id) + (view.phase === 'fire' && view.turn === t && T.captain === id ? ' ⚓' : '')).join(', ')),
    h('span', { class: 'nj-ships' }, SHIPS.map(s => h('i', { class: T.sea.sunk.some(x => x.id === s.id) ? 'gone' : '', title: B(s.bn, s.en) }, '▬'.repeat(s.len)))));
}

function turnLine(view, ctx) {
  if (view.phase === 'place') return B('দুই বহর জাহাজ লুকাচ্ছে…', 'Both fleets are hiding their ships…');
  if (view.phase === 'over') return view.winner === 'draw' ? B('দুই বহরই ডুবেছে!', 'Both fleets sank!') : B(`${teamName(view.winner)} জিতল!`, `${teamName(view.winner)} wins!`);
  return B(`${teamName(view.turn)}-এর গোলা · ছুড়বে ${ctx.nameOf(view.teams[view.turn].captain)}`, `${teamName(view.turn)} to fire · ${ctx.nameOf(view.teams[view.turn].captain)} aims`);
}

function lastShot(view, ctx) {
  if (!view.last) return null;
  const L = view.last;
  return h('p', { class: `nj-last ${L.hit ? 'hit' : 'miss'}` }, B(`${ctx.nameOf(L.by)}: ${rowName(L.r)}${num(L.c + 1)} → ${L.hit ? 'আঘাত!' : 'শুধু জল'}`, `${ctx.nameOf(L.by)}: ${rowName(L.r)}${L.c + 1} → ${L.hit ? 'a hit!' : 'just water'}`));
}

// ---------------------------------------------------------------------------
// The table / TV
// ---------------------------------------------------------------------------
export function host(view, ctx) {
  const over = view.phase === 'over';
  return h('main', { class: 'nj wide' },
    h('div', { class: 'nj-top' },
      h('div', {}, h('h1', { class: 'logo small' }, B('নৌযুদ্ধ', 'NOUJUDDHO')), h('p', { class: 'nj-turn' }, turnLine(view, ctx))),
      !ctx.viewer && h('div', { class: 'chips' }, ctx.mode === 'pass' && langToggle(), ctx.narratorToggle?.())),
    view.phase !== 'place' && forecastNote(view),
    lastShot(view, ctx),
    h('div', { class: 'nj-seas' },
      [0, 1].map(t => h('div', { class: 'nj-side' }, fleetList(view, t, ctx), sea(view, t, { mine: over ? view.fleets[t] : null, title: B(`${teamName(t)}-এর সাগর`, `${teamName(t)}’s sea`) })))),
    over && h('div', { class: 'row' },
      h('button', { class: 'primary', type: 'button', 'data-en': 'Play again', onclick: () => ctx.again() }, B('আবার খেলো', 'Play again')),
      ctx.mode === 'party' && h('button', { class: 'ghost', type: 'button', 'data-en': 'Back to lobby', onclick: () => ctx.lobby() }, B('লবিতে ফেরো', 'Back to lobby'))),
    h('ol', { class: 'nj-log' }, [...view.log].reverse().slice(0, 5).map(e => h('li', { class: e.kind ?? '' }, tr(e)))));
}

// ---------------------------------------------------------------------------
// Your screen
// ---------------------------------------------------------------------------
// Where your ships are while you're hiding them (this screen only).
const P = { game: null, ships: {}, sel: 'padma', dir: 'right' };

export function player(view, ctx) {
  if (P.game !== view.gameNo) Object.assign(P, { game: view.gameNo, ships: {}, sel: 'padma', dir: 'right' });
  const root = h('main', { class: 'nj nj-player' });
  const draw = () => root.replaceChildren(...parts(view, ctx, draw).filter(Boolean));
  draw();
  return root;
}

function parts(view, ctx, draw) {
  const me = view.me;
  const t = me.team;
  const head = h('div', { class: 'nj-top' },
    h('div', {}, h('p', { class: `nj-badge team-${t}` }, teamName(t)), h('h2', {}, title(view, ctx))),
    h('div', { class: 'chips' }, langToggle()));
  if (me.place) return [head, ...placing(view, ctx, draw)];
  const enemy = 1 - t;
  return [
    head,
    view.phase !== 'place' && forecastNote(view),
    lastShot(view, ctx),
    view.phase === 'place'
      ? h('p', { class: 'dim' }, B('শত্রুরা এখনো জাহাজ লুকাচ্ছে…', 'The enemy is still hiding its ships…'))
      : sea(view, enemy, {
        title: B(`শত্রুর সাগর · ${teamName(enemy)}`, `Enemy sea · ${teamName(enemy)}`),
        mine: view.phase === 'over' ? view.fleets[enemy] : null,
        onCell: me.captain ? (r, c) => ctx.act({ type: 'fire', r, c }) : null,
      }),
    sea(view, t, { mine: me.fleet, title: B('তোমার বহর', 'Your fleet') }),
    view.phase === 'over' && h('p', { class: 'dim' }, B('আবার খেলতে টিভি বা হোস্টের পর্দা দেখো।', 'The host starts the next game.')),
  ];
}

function title(view, ctx) {
  const me = view.me;
  if (view.phase === 'over') return turnLine(view, ctx);
  if (me.place) return B('তোমার বহর লুকাও', 'Hide your fleet');
  if (view.phase === 'place') return B('অপেক্ষা করো…', 'Waiting…');
  if (me.captain) return B('তোমার গোলা! শত্রুর সাগরে একটা ঘর বাছো', 'Your shot! Pick a square on the enemy sea');
  return view.turn === me.team ? B(`${ctx.nameOf(view.teams[me.team].captain)} তাক করছে…`, `${ctx.nameOf(view.teams[me.team].captain)} is aiming…`) : B('শত্রু তাক করছে… মাথা নিচু!', 'The enemy is aiming… heads down!');
}

// Hiding: pick a ship, turn it, tap where its bow goes. Tap a ship to pick it up.
function placing(view, ctx, draw) {
  const isles = new Set(view.islands.map(([r, c]) => `${r},${c}`));
  const taken = (except) => {
    const s = new Set(isles);
    for (const [id, p] of Object.entries(P.ships)) if (id !== except) for (const [r, c] of shipCells(p, SHIPS.find(x => x.id === id).len)) s.add(`${r},${c}`);
    return s;
  };
  const fits = (id, r, c, dir) => {
    const used = taken(id);
    return shipCells({ r, c, dir }, SHIPS.find(x => x.id === id).len).every(([a, b]) => a < SIZE && b < SIZE && !used.has(`${a},${b}`));
  };
  const fleet = Object.entries(P.ships).map(([id, p]) => ({ id, cells: shipCells(p, SHIPS.find(x => x.id === id).len) }));
  const at = (r, c) => fleet.find(s => s.cells.some(([a, b]) => a === r && b === c));
  const tap = (r, c) => {
    const hit = at(r, c);
    if (hit) { delete P.ships[hit.id]; P.sel = hit.id; return draw(); }
    if (!fits(P.sel, r, c, P.dir)) { sfx.buzz(); return; }
    P.ships[P.sel] = { r, c, dir: P.dir };
    P.sel = SHIPS.find(s => !P.ships[s.id])?.id ?? P.sel;
    draw();
  };
  const done = SHIPS.every(s => P.ships[s.id]);
  const cells = [];
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    const k = `${r},${c}`;
    const ship = at(r, c);
    const cls = ['cell', isles.has(k) && 'isle', ship && 'own', ship && ship.id === P.sel && 'sel'].filter(Boolean).join(' ');
    const label = [c === 0 && h('i', { class: 'rl' }, rowName(r)), r === 0 && h('i', { class: 'cl' }, num(c + 1))];
    cells.push(isles.has(k) ? h('div', { class: cls }, label) : h('button', { class: `${cls} slot`, type: 'button', 'aria-label': `${rowName(r)}${num(c + 1)}`, onclick: () => tap(r, c) }, label));
  }
  return [
    h('p', { class: 'dim' }, B('জাহাজ বাছো, ঘোরাও, তারপর সাগরে যেখানে মাথা রাখবে সেখানে ছোঁও। ভুল হলে জাহাজটা আবার ছুঁয়ে তুলে নাও।', 'Choose a ship, turn it, then tap where its bow goes. Tap a placed ship to pick it up again.')),
    h('div', { class: 'grid nj-quick' },
      h('button', { class: 'pick', type: 'button', 'data-en': 'Random fleet', onclick: () => { P.ships = Object.fromEntries(randomFleet(view.islands).map(s => [s.id, { r: s.r, c: s.c, dir: s.dir }])); sfx.select(); draw(); } }, B('এলোমেলো সাজাও', 'Random fleet'))),
    h('div', { class: 'nj-shipbar' },
      SHIPS.map(s => h('button', { type: 'button', class: `chip-btn${P.sel === s.id ? ' on' : ''}${P.ships[s.id] ? ' placed' : ''}`, onclick: () => { P.sel = s.id; draw(); } }, `${B(s.bn, s.en)} ${'▬'.repeat(s.len)}`)),
      h('button', { type: 'button', class: 'chip-btn', onclick: () => { P.dir = P.dir === 'right' ? 'down' : 'right'; draw(); } }, P.dir === 'right' ? B('↔ আড়াআড়ি', '↔ Across') : B('↕ লম্বালম্বি', '↕ Down'))),
    h('section', { class: 'nj-sea' }, h('div', { class: 'nj-grid' }, cells)),
    h('div', { class: 'row' },
      h('button', { class: 'ghost', type: 'button', onclick: () => { P.ships = {}; P.sel = 'padma'; draw(); } }, B('মুছে ফেলো', 'Clear')),
      h('button', { class: 'primary', type: 'button', 'data-en': 'Lock it in', disabled: !done, onclick: () => ctx.act({ type: 'fleet', ships: Object.entries(P.ships).map(([id, p]) => ({ id, ...p })) }) }, B('বহর লুকিয়ে ফেলো', 'Lock it in'))),
    h('p', { class: 'nj-secret' }, secretHint()),
  ];
}

// ---------------------------------------------------------------------------
// How to play
// ---------------------------------------------------------------------------
export function rules() {
  const li = (bn, en) => h('li', {}, B(bn, en));
  return h('div', { class: 'nj-rules' },
    h('p', { class: 'big-line' }, B('দুই বহর, বঙ্গোপসাগর, আর আসন্ন ঘূর্ণিঝড়। শত্রুর সব জাহাজ আগে ডোবাও।', 'Two fleets, the Bay of Bengal, and a cyclone on the way. Sink every enemy ship first.')),
    h('h3', {}, B('শুরু', 'Setting up')),
    h('ul', {},
      li('খেলোয়াড়েরা দুই দলে ভাগ হয়: লাল বহর আর নীল বহর। দুজন হলে একজন বনাম একজন।', 'Players split into two sides: the Red Fleet and the Blue Fleet. With two players, it’s one against one.'),
      li('প্রত্যেক দল ৮×৮ সাগরে পাঁচটা জাহাজ লুকায়: পদ্মা (৪ ঘর), মেঘনা (৩), যমুনা (৩), কর্ণফুলী (২), তিস্তা (২)। তিনটে দ্বীপে জাহাজ রাখা যায় না।', 'Each side hides five ships on its 8×8 sea: Padma (4 squares), Meghna (3), Jamuna (3), Karnaphuli (2), Teesta (2). Ships can’t sit on the three islands.')),
    h('h3', {}, B('যুদ্ধ', 'The battle')),
    h('ul', {},
      li('দুই দল পালা করে একটা করে গোলা ছোড়ে। প্রতি গোলায় দলের ক্যাপ্টেন বদলায়, তাই সবাই একবার করে নিশানা পায়।', 'The sides take turns firing one shell. The captain changes every shot, so everyone gets to call one.'),
      li('আঘাত হলে আগুন, না হলে শুধু জল। একটা জাহাজের সব ঘরে লাগলে সেটা ডোবে।', 'A hit bursts into flame; a miss is just water. A ship sinks when every square of it is hit.')),
    h('h3', {}, B('ঘূর্ণিঝড়', 'The cyclone')),
    h('ul', {},
      li('শুরু থেকেই আবহাওয়া বার্তা জানায়: চারটে সারির একটায় ঘূর্ণিঝড় আসবে, কোনটায় কেউ জানে না।', 'From the start the forecast names four rows; the cyclone will hit one of them, and nobody knows which.'),
      li('৬ নম্বর পালায় সে আঘাত হানে, দুই সাগরেই: ওই সারির প্রত্যেক জাহাজ-ঘরে আঘাত লাগে, আর বিদ্যুতের আলোয় পাশের দুই সারির জাহাজ শত্রু দেখে ফেলে।', 'At round 6 it makes landfall, on both seas: every ship square in that row is hit, and the lightning shows the enemy every ship in the two rows beside it.'),
      li('তাই ভাবো: ঝড়ের সারিতে লুকিয়ে ঝুঁকি নেবে, নাকি নিরাপদ জলে ভিড় করবে, যেখানে শত্রু আগে খুঁজবে?', 'So choose: hide in the storm rows and gamble, or crowd the safe water, where the enemy will search first?')),
    h('h3', {}, B('খেলার ধরন', 'Ways to play')),
    h('ul', {},
      li('এক ডিভাইসে: প্রত্যেক দল অন্যরা চোখ সরালে জাহাজ লুকায়, তারপর প্রতি গোলায় ডিভাইস ক্যাপ্টেনের হাতে যায়।', 'One device: each side hides its ships while the other looks away; then the device goes to the captain each shot.'),
      li('পার্টিতে: প্রত্যেকের ফোনে নিজের বহর আর শত্রুর সাগর; টিভিতে দুই সাগর।', 'A party: every phone shows your fleet and the enemy sea; the TV shows both seas.')));
}
