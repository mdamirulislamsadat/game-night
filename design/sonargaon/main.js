// SONARGAON: How to Play. A playable walkthrough of the whole game on the 3D
// delta board, with a Skip button on every step and an Exit to the menu.
// Created by S.A.D.A.T.
import { THREE, stage, callouts, tween, toon, cyl, mesh, group } from '../../platform/web/three/toy.js';
import { build, die, DIE_UP, touching, cornerPos, hexPos, TOP, RES_COLOR, R, hut } from '../../platform/web/three/delta3d.js';
import { HEXES, ROUTE, defaultFields } from '../../platform/web/art/delta.js';
import { PORTS, COASTS, COST, GOOD_NAME, toll, SIGNAL_START, SIGNAL_AFTER } from './rules.js';
import { composer, offerCard, applyTrade, canPay, total } from '../../platform/web/trade.js';

const $ = id => document.getElementById(id);
await Promise.all([document.fonts.load('64px "DotGothic16"'), document.fonts.load('700 20px "Hind Siliguri"', 'বাংলা')]).catch(() => {});
const LINES = await (await fetch('../voice/lines.json', { cache: 'no-store' })).json().catch(() => []);

// ---------------------------------------------------------------------------
// Pixel icons.
const PAL = { k: '#1d1722', g: '#5cc27e', G: '#2f7a46', y: '#f0c24a', Y: '#c89a22', b: '#5ec8f0', B: '#2a7fb0', r: '#e0643a', R: '#a3442a', w: '#fff6e6', o: '#ff9a3a', s: '#c8a060' };
const ICONS = {
  gold: ['..yyyy..', '.yYYYYy.', 'yYyyyyYy', 'yYyYYyYy', 'yYyYYyYy', 'yYyyyyYy', '.yYYYYy.', '..yyyy..'],
  rice: ['...g....', '..gGg...', '.g.G.g..', '...G..g.', '.g.G.gG.', '..gGg...', '...G....', '..sss...'],
  jute: ['.y.y.y..', '.Y.Y.Y..', '.g.g.g..', '.g.g.g..', '.g.g.g..', '.g.g.g..', '.ggggg..', '........'],
  fish: ['........', '..bbb..b', '.bBbbbbB', 'bkbbbbbB', '.bBbbbbB', '..bbb..b', '........', '........'],
  bricks: ['........', 'rrrRrrrR', 'RRRRRRRR', 'rRrrrRrr', 'RRRRRRRR', 'rrrRrrrR', 'RRRRRRRR', '........'],
  tea: ['....G...', '...gG...', '..ggG...', '.gggGg..', '.ggGgg..', '..gGg...', '...G....', '...G....'],
};
const pix = name => `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${ICONS[name].map((row, y) => [...row].map((c, x) => (PAL[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>` : '')).join('')).join('')}</svg>`;
const chip = (k, v) => `<span class="res" title="${k}">${pix(k)}${v}</span>`;
const costChips = c => Object.entries(c).map(([k, v]) => chip(k, v)).join('');

// ---------------------------------------------------------------------------
// The board and the people at the table.
const PLAYERS = {
  rafiq: { name: 'Rafiq', color: 0xe04848, css: '#e04848' },
  nusrat: { name: 'Nusrat', color: 0x3d8bff, css: '#3d8bff' },
  joya: { name: 'Joya', color: 0x2fbf71, css: '#2fbf71' },
};
const fields = defaultFields(5);
const centers = HEXES.map(h => hexPos(h));
const countAt = p => centers.filter(c => [0, 1, 2, 3, 4, 5].some(k => cornerPos(c, k).distanceTo(p) < 0.05)).length;
const coastal = p => countAt(p) < 3;
const ways = n => (n ? 6 - Math.abs(7 - n) : 0);
const allCorners = [];
centers.forEach((c, i) => { for (let k = 0; k < 6; k++) { const p = cornerPos(c, k); if (!allCorners.some(q => q.p.distanceTo(p) < 0.05)) allCorners.push({ p, hex: i, corner: k }); } });

// Opening villages, placed so no two sit side by side.
const taken = [];
const free = p => taken.every(q => q.distanceTo(p) > R * 1.05);
const spotOn = (hex, wantCoast) => {
  const options = [0, 1, 2, 3, 4, 5].map(k => ({ k, p: cornerPos(centers[hex], k) })).filter(o => free(o.p) && coastal(o.p) === wantCoast);
  options.sort((a, b) => (Math.hypot(b.p.x, b.p.z) - Math.hypot(a.p.x, a.p.z)) * (wantCoast ? 1 : -1));
  const o = options[0] ?? { k: 0, p: cornerPos(centers[hex], 0) };
  taken.push(o.p);
  return o.k;
};
const eights = fields.map((f, i) => (f.n === 8 ? i : -1)).filter(i => i >= 0);
const startHuts = [
  { owner: 'rafiq', hex: eights[0], corner: spotOn(eights[0], true) },
  { owner: 'rafiq', hex: 3, corner: spotOn(3, false) },
  { owner: 'nusrat', hex: eights[1], corner: spotOn(eights[1], true), city: true },
  { owner: 'nusrat', hex: 5, corner: spotOn(5, false) },
  { owner: 'joya', hex: 12, corner: spotOn(12, true) },
  { owner: 'joya', hex: 1, corner: spotOn(1, false) },
].map(h => ({ ...h, color: PLAYERS[h.owner].color }));

const st = stage($('scene'), { view: 13.5, target: [0, 0, 1.1] });
st.camera.position.set(11, 13.5, 16);
const portColors = Object.fromEntries(Object.entries(PORTS).map(([i, p]) => [i, COASTS[p.coast].color]));
const B = build(st, {
  fields, tiger: 0, portColors, huts: startHuts,
  boats: [{ at: 0, color: PLAYERS.rafiq.color, owner: 'rafiq' }, { at: 1, color: PLAYERS.nusrat.color, owner: 'nusrat' }, { at: 12, color: PLAYERS.joya.color, owner: 'joya' }],
});
const boatOf = pid => B.boats.find(b => b.owner === pid);

// Dice raft.
const raft = group();
for (let i = 0; i < 7; i++) raft.add(cyl(0.085, 0.085, 1.6, 0xd9b46a, { y: 0.12, z: -0.51 + i * 0.17, rz: Math.PI / 2, seg: 8 }));
raft.position.set(0, 0, 5.6);
st.scene.add(raft);
st.onTick(t => { raft.position.y = Math.sin(t * 1.5) * 0.025; });
const d1 = die(), d2 = die(), restY = 0.48;
d1.position.set(-0.34, restY, 5.6); d2.position.set(0.34, restY, 5.6);
d1.rotation.set(...DIE_UP[5]); d2.rotation.set(...DIE_UP[3]);
st.scene.add(d1, d2);

// Labels.
const co = callouts(st, $('overlay'), { padTop: 112 });
const anchorAt = (x, y, z, parent = st.scene) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
co.add(B.tiger, 'THE TIGER', { auto: true, dist: 100 });
co.add(anchorAt(0, 0.9, 0, boatOf('rafiq').mesh), 'YOUR BOAT', { auto: true, cls: 'mine', dist: 70 });
co.add(anchorAt(0, 0.45, 5.6), 'DICE', { auto: true, dist: 60 });
if (window.innerWidth < 700) { $('overlay').classList.add('hidden-callouts'); $('labels').classList.remove('on'); }

// ---------------------------------------------------------------------------
// Game state for the lesson.
const S = {
  gold: { rafiq: 8, nusrat: 6, joya: 6 },
  goods: { rafiq: { rice: 7, jute: 4, fish: 4, bricks: 6, tea: 0 }, nusrat: { rice: 2, jute: 1, fish: 2, bricks: 2, tea: 3 }, joya: { rice: 2, jute: 2, fish: 1, bricks: 1, tea: 1 } },
  owners: {}, warehouses: {}, signal: SIGNAL_START,
  boatAt: { rafiq: 0, nusrat: 1, joya: 12 },
  tigerOn: 0,
  huts: B.huts.map(h => ({ ...h, gone: false })),
};
const myPort = () => Number(Object.keys(S.owners).find(i => S.owners[i] === 'rafiq'));
const glory = pid => {
  let g = 0;
  for (const h of S.huts) if (h.owner === pid && !h.gone) g += h.city ? 2 : 1;
  const mine = Object.keys(S.owners).filter(i => S.owners[i] === pid).map(Number);
  g += mine.length;
  for (const c of Object.keys(COASTS)) { const pair = Object.keys(PORTS).filter(i => PORTS[i].coast === c).map(Number); if (pair.every(i => S.owners[i] === pid)) g += 1; }
  g += mine.reduce((t, i) => t + (S.warehouses[i] ?? 0), 0);
  return g;
};

// ---------------------------------------------------------------------------
// The panel.
function drawRace() {
  const gs = Object.keys(PLAYERS).map(pid => [pid, glory(pid)]);
  const top = Math.max(...gs.map(([, g]) => g));
  $('race').innerHTML = gs.map(([pid, g]) => `<div class="r${g === top ? ' lead' : ''}" style="--c:${PLAYERS[pid].css}"><span style="color:${PLAYERS[pid].css}">${PLAYERS[pid].name.toUpperCase()}</span><span class="track">${Array.from({ length: 10 }, (_, i) => `<i class="${i < g ? 'on' : ''}"></i>`).join('')}</span><span class="n">${g}</span></div>`).join('');
}
function drawPurse(pops = []) {
  const p = S.goods.rafiq;
  $('purse').innerHTML = `<div class="row">${[chip('gold', S.gold.rafiq), ...Object.keys(GOOD_NAME).map(k => chip(k, p[k]))].join('')}</div>`;
  pops.forEach(k => $('purse').querySelector(`[title="${k}"]`)?.classList.add('pop'));
  if (pops.length) setTimeout(() => document.querySelectorAll('.res.pop').forEach(e => e.classList.remove('pop')), 700);
}
function drawOdds(now = null) {
  $('odds').innerHTML = Array.from({ length: 11 }, (_, i) => { const s = i + 2; return `<div class="${s === now ? 'now' : s === 6 || s === 8 ? 'hot' : ''}" style="height:${(ways(s) / 6) * 100}%"><span>${s}</span></div>`; }).join('');
}
const setLed = () => { $('sig').textContent = String(S.signal).padStart(2, '0'); };
function setTurn(pid, beat) {
  $('turnChip').style.background = PLAYERS[pid].css;
  $('turnWho').textContent = `${PLAYERS[pid].name.toUpperCase()}'S TURN`;
  document.querySelectorAll('[data-beat]').forEach(b => b.classList.toggle('on', b.dataset.beat === beat));
}
const todo = t => { $('todo').textContent = t; };
const note = h => { $('note').innerHTML = h; $('note').hidden = !h; };
let bannerTimer = null;
function banner(big, small = '', ms = 1800) {
  const b = $('banner');
  b.innerHTML = `<div>${big}${small ? `<small>${small}</small>` : ''}</div>`;
  b.hidden = false;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { b.hidden = true; }, ms);
}
const refresh = pops => { drawRace(); drawPurse(pops); setLed(); };

// ---------------------------------------------------------------------------
// Narrator with subtitles.
let lang = 'bn', voice = null;
function speak(id) {
  const line = LINES.find(l => l.id === id);
  if (!line) return;
  voice?.pause();
  const el = $('sub');
  el.classList.toggle('bn', lang === 'bn');
  const words = line[lang].split(' ');
  el.innerHTML = words.map(w => `<span class="w${w.includes('*') ? ' k' : ''}">${w.replace(/\*/g, '').replace(/f(?=[il])/g, 'f‌')}</span>`).join(' ');
  el.classList.add('on');
  const spans = [...el.querySelectorAll('.w')];
  // The narrator is the owner's own voice (deep, dark, calm); the button only picks the subtitles.
  const a = voice = new Audio(`../voice/lines/my-${id}.mp3`);
  const tick = () => {
    const n = Math.ceil(Math.min(1, (a.currentTime / Math.max(0.5, (a.duration || 4) - 0.5)) * 1.08) * spans.length);
    spans.forEach((s, i) => s.classList.toggle('shown', i < n));
    if (!a.paused && !a.ended) requestAnimationFrame(tick);
  };
  a.addEventListener('ended', () => { spans.forEach(s => s.classList.add('shown')); setTimeout(() => { if (voice === a) el.classList.remove('on'); }, 1800); });
  a.play().then(() => requestAnimationFrame(tick)).catch(() => { spans.forEach(s => s.classList.add('shown')); setTimeout(() => { if (voice === a) el.classList.remove('on'); }, 4500); });
}
document.querySelectorAll('.lang').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  document.querySelectorAll('.lang').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  speak('turn');
}));

// ---------------------------------------------------------------------------
// Animations. Every one takes `fast`: when a step is skipped, it just happens.
const wait = (ms, fast) => (fast ? Promise.resolve() : new Promise(r => setTimeout(r, ms)));
const go = (ms, fn, fast, ease) => (fast ? (fn(1, 1), Promise.resolve()) : tween(st, ms, fn, ease));
async function toss(a, b, fast) {
  await Promise.all([[d1, a, -0.34, 0], [d2, b, 0.34, 1]].map(([d, v, x, i]) => {
    const end = new THREE.Vector3(x, restY, 5.6), start = new THREE.Vector3(x + 3, 3.4, 3.2 + i * 0.4);
    const fin = DIE_UP[v], spin = [(3 + i) * Math.PI * 2, (2 - i) * Math.PI * 1.5, (1 + i) * Math.PI * 2];
    return go(1150 + i * 140, (e, t) => {
      d.position.lerpVectors(start, end, t);
      d.position.y = restY + (start.y - restY) * (1 - t) * (1 - t) + Math.abs(Math.sin(t * Math.PI * 3)) * 0.7 * (1 - t);
      d.rotation.set(fin[0] + spin[0] * (1 - e), fin[1] + spin[1] * (1 - e), fin[2] + spin[2] * (1 - e));
    }, fast, t => 1 - Math.pow(1 - t, 3));
  }));
}
const glowTiles = (tiles, fast) => go(1600, (e, t) => { const k = Math.abs(Math.sin(t * Math.PI * 3)); tiles.forEach(tl => tl.top.emissive.setRGB(0.55 * k, 0.45 * k, 0.12 * k)); }, fast, t => t).then(() => tiles.forEach(tl => tl.top.emissive.setRGB(0, 0, 0)));
async function fly(from, to, color, fast) {
  if (fast) return;
  const tok = cyl(0.15, 0.15, 0.07, color, { seg: 18 });
  st.scene.add(tok);
  await tween(st, 900, (e, t) => { tok.position.lerpVectors(from, to, e); tok.position.y += Math.sin(Math.PI * t) * 1.7; tok.rotation.x = t * 7; });
  st.scene.remove(tok);
}
const bounce = (obj, fast) => go(420, (e, t) => obj.scale.setScalar(1 + Math.sin(Math.PI * t) * 0.35), fast, t => t).then(() => obj.scale.setScalar(1));
const above = (v, y = 0.45) => new THREE.Vector3(v.x, v.y + y, v.z);
const dockSpot = i => new THREE.Vector3(B.docks[i].p.x * 1.12, 0.04, B.docks[i].p.z * 1.12);
async function sail(pid, n, fast) {
  const boat = boatOf(pid).mesh;
  for (let k = 0; k < n; k++) {
    S.boatAt[pid] = (S.boatAt[pid] + 1) % ROUTE.length;
    if (S.boatAt[pid] === 0) S.gold[pid] += 2;
    const d = B.docks[S.boatAt[pid]], from = boat.position.clone(), to = dockSpot(S.boatAt[pid]);
    const r0 = boat.rotation.y, r1 = -d.a;
    await go(270, (e, t) => {
      boat.position.lerpVectors(from, to, e);
      boat.position.y = 0.04 + Math.sin(Math.PI * t) * 0.4;
      boat.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * e;
    }, fast);
  }
  return S.boatAt[pid];
}
function setFlag(i, pid) { B.docks[i].group.userData.flag.material = toon(PLAYERS[pid].color); }
function placeHut(h) {
  if (h.mesh) B.root.remove(h.mesh);
  h.mesh = hut(PLAYERS[h.owner].color, { city: h.city, wall: h.wall });
  h.mesh.position.copy(h.p);
  h.mesh.lookAt(h.p.x * 2, h.p.y, h.p.z * 2);
  B.root.add(h.mesh);
  return h.mesh;
}
function pay(pid, cost) { for (const [k, v] of Object.entries(cost)) { if (k === 'gold') S.gold[pid] -= v; else S.goods[pid][k] -= v; } }
const bestSpots = (n = 3) => allCorners.filter(c => S.huts.every(h => h.gone || h.p.distanceTo(c.p) > R * 1.05))
  .map(c => ({ ...c, score: touching(B.tiles, c.p).reduce((t, tl) => t + ways(tl.n), 0) }))
  .sort((a, b) => b.score - a.score).slice(0, n);

// The cyclone funnel.
function cycloneMesh() {
  const g = group();
  for (let i = 0; i < 9; i++) g.add(mesh(new THREE.TorusGeometry(0.18 + i * 0.15, 0.05 + i * 0.012, 8, 30), toon(i % 2 ? 0xdfe6f2 : 0xaab4c8), { y: 0.15 + i * 0.36, rx: Math.PI / 2, shadow: false }));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(0.55, 10, 8), toon(0x6f7890), { x: Math.cos(a) * 1.1, y: 3.5, z: Math.sin(a) * 1.1, s: [1.3, 0.6, 1.3], shadow: false })); }
  const rm = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.7 });
  const rain = Array.from({ length: 140 }, () => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.35, 0.015), rm); r.position.set((Math.random() - 0.5) * 6, Math.random() * 3.5, (Math.random() - 0.5) * 6); g.add(r); return r; });
  const spin = (t, dt) => { g.rotation.y += dt * 5; rain.forEach(r => { r.position.y -= dt * 7; if (r.position.y < 0) r.position.y = 3.5; }); };
  st.onTick(spin);
  g.userData.stop = () => st.offTick(spin);
  return g;
}

// ---------------------------------------------------------------------------
// The walkthrough.
let busy = false, spokeTurn = false;
const btn = (label, fn, cls = '') => ({ label, fn, cls });
function actions(list) {
  $('actions').innerHTML = '';
  for (const b of list) {
    const el = document.createElement('button');
    el.type = 'button'; el.className = `act ${b.cls}`; el.textContent = b.label;
    el.addEventListener('click', () => runStepAction(b.fn));
    $('actions').appendChild(el);
  }
}
function setBusy(on) { document.querySelectorAll('#actions .act').forEach(b => { b.disabled = on; }); $('skip').disabled = on || (step === STEPS.length - 1 && done.has(step)); }
async function runStepAction(fn) { if (busy) return; busy = true; setBusy(true); try { await fn(false); } finally { busy = false; setBusy(false); } }

const STEPS = [
  {
    title: 'WELCOME TO SONARGAON', beat: null, turn: 'rafiq', todo: 'Press START',
    text: '<b>The golden age of river trade.</b> Three merchant families race to become the richest in Bengal. Harvest the fields, sail the rivers, buy ports, build villages. <b>First to 10 glory wins.</b> You are <b style="color:#c0332a">Rafiq</b>, in red.',
    play: async fast => { if (!fast) { speak('sonargaon-intro'); banner('SONARGAON', 'FIRST TO 10 GLORY WINS', 2600); } },
    button: 'START',
  },
  {
    title: 'THE LAND', beat: null, turn: 'rafiq', todo: 'Look at the fields',
    text: 'Every field makes one good: <b>paddy gives Rice, jute fields give Jute, ponds give Fish, kilns give Bricks, tea gardens give Tea.</b> Each field has a <b>number</b>. The Sundarbans in the middle make nothing: the tiger lives there.',
    play: async fast => {
      for (const [kind, label] of [['paddy', 'PADDY → RICE'], ['jute', 'JUTE → JUTE'], ['fish', 'PONDS → FISH'], ['kiln', 'KILNS → BRICKS'], ['tea', 'TEA GARDENS → TEA']]) {
        if (fast) break;
        note(`<b>${label}</b>`);
        await glowTiles(B.tiles.filter(t => t.kind === kind), false);
      }
      note('Five goods. You need all of them to build, so <b>trading</b> matters.');
    },
    button: 'SHOW ME THE FIELDS',
  },
  {
    title: 'YOUR VILLAGES', beat: null, turn: 'rafiq', todo: 'Find your red huts',
    text: 'Villages sit on the <b>corners</b> where fields meet. When a field\'s number is rolled, <b>every village touching it earns 1 good. A city earns 2.</b> Build next to 6s and 8s: they come up most.',
    play: async fast => {
      const mine = S.huts.filter(h => h.owner === 'rafiq');
      const tiles = [...new Set(mine.flatMap(h => touching(B.tiles, h.p)))];
      await Promise.all([glowTiles(tiles, fast), ...mine.map(h => bounce(h.mesh, fast))]);
      note(`Your two villages touch <b>${tiles.filter(t => t.n).map(t => `${t.res} ${t.n}`).join(', ')}</b>.`);
    },
    button: 'SHOW MY VILLAGES',
  },
  {
    title: 'BEAT 1 · ROLL', beat: 'roll', turn: 'rafiq', todo: 'Roll the dice',
    text: 'Your turn has three beats: <b>ROLL · SAIL · BUILD</b>. First, roll two dice. Every field showing the total pays out <b>to everyone beside it</b>, even on your turn, so nobody is ever just waiting.',
    play: async fast => {
      if (!spokeTurn && !fast) { spokeTurn = true; speak('turn'); }
      await toss(5, 3, fast); drawOdds(8);
      const lit = B.tiles.filter(t => t.n === 8 && t.i !== S.tigerOn);
      await glowTiles(lit, fast);
      const pays = [];
      for (const h of S.huts) if (!h.gone) for (const t of touching(lit, h.p)) pays.push({ t, h, n: h.city ? 2 : 1 });
      await Promise.all(pays.map(({ t, h }, i) => wait(i * 200, fast).then(() => fly(above(new THREE.Vector3(t.c.x, TOP, t.c.z), 0.3), above(h.p), RES_COLOR[t.res], fast))));
      const pops = [];
      for (const { t, h, n } of pays) { const g = t.res.toLowerCase(); S.goods[h.owner][g] += n; if (h.owner === 'rafiq') pops.push(g); }
      refresh(pops);
      const mine = pays.filter(p => p.h.owner === 'rafiq'), hers = pays.filter(p => p.h.owner === 'nusrat');
      note(`<b>5 + 3 = 8.</b> You earn ${mine.map(p => `+${p.n} ${p.t.res}`).join(', ') || 'nothing'}. ${hers.length ? `Nusrat's <b>city</b> earns ${hers.map(p => `+${p.n} ${p.t.res}`).join(', ')}: cities earn double, <b>even on your roll</b>.` : ''}`);
    },
    button: 'ROLL THE DICE',
  },
  {
    title: 'BEAT 2 · SAIL', beat: 'sail', turn: 'rafiq', todo: 'Pick a die to sail by',
    text: 'Now your boat sails round the river route. <b>You choose ONE of your two dice</b>, so you decide where you land. Both dice land on a free port this time.',
    choices: () => [5, 3].map(n => { const at = (S.boatAt.rafiq + n) % ROUTE.length; return btn(`SAIL ${n} → ${ROUTE[at].name.toUpperCase()}`, f => sailAndBuy(n, f)); }),
    play: fast => sailAndBuy(3, fast),
  },
  {
    title: 'TOLLS AND COASTS', beat: 'sail', turn: 'nusrat', todo: "Watch Nusrat's turn",
    text: 'Every rival who lands on your port <b>pays you a toll</b>. The coloured stripe on a ghat shows its <b>coast</b>. Own <b>both ports</b> of a coast and its toll doubles, plus <b>1 bonus glory</b>.',
    play: async fast => {
      const port = myPort();
      setTurn('nusrat', 'sail');
      const dist = (port - S.boatAt.nusrat + ROUTE.length) % ROUTE.length;
      await sail('nusrat', dist, fast);
      const due = toll(port, 'rafiq', S);
      S.gold.nusrat -= due; S.gold.rafiq += due;
      await fly(above(dockSpot(port), 0.5), above(new THREE.Vector3(0, 0.3, 5.6), 0.2), 0xf0c24a, fast);
      refresh(['gold']);
      if (!fast) { banner(`TOLL +${due}`, `NUSRAT PAYS RAFIQ AT ${PORTS[port].name.toUpperCase()}`, 2000); await wait(2200, fast); }
      const pair = Number(Object.keys(PORTS).find(i => Number(i) !== port && PORTS[i].coast === PORTS[port].coast));
      setTurn('rafiq', 'sail');
      S.owners[pair] = 'rafiq'; S.gold.rafiq -= PORTS[pair].price; setFlag(pair, 'rafiq');
      await bounce(B.docks[pair].group, fast);
      refresh(['gold']);
      if (!fast) banner('FULL COAST!', `${COASTS[PORTS[port].coast].name.toUpperCase()} · +1 GLORY`, 2200);
      note(`Nusrat landed on ${PORTS[port].name} and paid you <b>${due} gold</b>. A few turns later you bought <b>${PORTS[pair].name}</b> too: you own the whole <b>${COASTS[PORTS[port].coast].name}</b>. Its toll is now <b>${toll(port, 'rafiq', S)} gold</b>.`);
    },
    button: "WATCH NUSRAT'S TURN",
  },
  {
    title: 'SELLING AT PORTS', beat: 'sail', turn: 'rafiq', todo: 'Sell at your port',
    text: () => { const p = PORTS[S.boatAt.rafiq] ?? PORTS[myPort()]; return `Every port <b>buys one local good</b> for gold. <b>${p.name}</b> buys ${GOOD_NAME[p.buys]} for <b>${p.pays} gold</b> each. ${p.fact}`; },
    play: async fast => {
      const i = PORTS[S.boatAt.rafiq] ? S.boatAt.rafiq : myPort(), p = PORTS[i];
      const n = Math.min(2, S.goods.rafiq[p.buys]);
      S.goods.rafiq[p.buys] -= n; S.gold.rafiq += n * p.pays;
      for (let k = 0; k < n; k++) await fly(above(dockSpot(i), 0.4), above(new THREE.Vector3(0, 0.3, 5.6), 0.2), 0xf0c24a, fast);
      refresh(['gold', p.buys]);
      note(`Sold ${n} ${GOOD_NAME[p.buys]} for <b>${n * p.pays} gold</b>. Gold buys ports and warehouses; goods build villages.`);
    },
    buttonFn: () => { const p = PORTS[S.boatAt.rafiq] ?? PORTS[myPort()]; return `SELL 2 ${GOOD_NAME[p.buys].toUpperCase()} · +${2 * p.pays} GOLD`; },
  },
  {
    title: 'BEAT 3 · BUILD', beat: 'build', turn: 'rafiq', todo: 'Tap a glowing ring',
    text: `A <b>village</b> costs <span class="cost">${costChips(COST.village)}</span> and is worth <b>1 glory</b>. Build it on a free corner, never right next to another village. <b>Tap a glowing ring on the board</b>, or let me pick the best one.`,
    enter: () => { bestSpots(3).forEach(s => B.addMarker(s.p, { spot: s })); },
    play: async (fast, spot) => {
      spot ??= bestSpots(1)[0];
      B.clearMarkers();
      pay('rafiq', COST.village);
      const h = { owner: 'rafiq', hex: spot.hex, corner: spot.corner, p: spot.p, city: false, wall: false, gone: false };
      S.huts.push(h);
      const m = placeHut(h);
      if (!fast) { m.position.y += 2; await tween(st, 500, e => { m.position.y = h.p.y + 2 * (1 - e); }, t => t * t); await bounce(m, false); banner('+1 GLORY', 'NEW VILLAGE', 1600); }
      refresh(Object.keys(COST.village));
      const touches = touching(B.tiles, h.p).filter(t => t.n).map(t => `${t.res} ${t.n}`).join(', ');
      note(`Built! Your new village touches <b>${touches}</b>.`);
    },
    button: 'BUILD AT THE BEST SPOT',
  },
  {
    title: 'TRADING', beat: 'build', turn: 'rafiq', todo: 'Make an offer for Tea',
    text: `A <b>city</b> earns double and is worth <b>2 glory</b>. It costs <span class="cost">${costChips(COST.city)}</span>, and you have no Tea. On your turn you can <b>trade with anyone</b>: build any offer, it pops up on everyone's phone, you haggle out loud, and the first to accept gets the deal. (Nobody may trade behind the active player's back.)`,
    enter: () => openComposer(),
    play: fast => quickTrade(fast),
    button: 'JUST DO A FAIR TRADE FOR ME',
  },
  {
    title: 'THE TIGER', beat: 'roll', turn: 'joya', todo: "Watch Joya's roll",
    text: 'On a <b>7</b>, nobody harvests. Instead the tiger leaves the Sundarbans and <b>hunts the glory leader</b>: it sits on their best field (no more harvest there) and steals one of their goods. Leading makes you the target.',
    play: async fast => {
      setTurn('joya', 'roll');
      if (!fast) speak('tiger');
      await toss(4, 3, fast); drawOdds(7);
      const leader = Object.keys(PLAYERS).sort((a, b) => glory(b) - glory(a))[0];
      const theirs = S.huts.filter(h => h.owner === leader && !h.gone);
      const target = [...new Set(theirs.flatMap(h => touching(B.tiles, h.p)))].filter(t => t.n && t.i !== S.tigerOn).sort((a, b) => ways(b.n) - ways(a.n))[0];
      const from = B.tiger.position.clone(), to = new THREE.Vector3(target.c.x - 0.25, TOP, target.c.z - 0.2);
      B.tiger.lookAt(to.x, TOP, to.z);
      await go(1000, (e, t) => { B.tiger.position.lerpVectors(from, to, e); B.tiger.position.y = TOP + Math.sin(Math.PI * t) * 1.4; }, fast);
      S.tigerOn = target.i;
      target.top.color.lerp(new THREE.Color(0x9a958a), 0.6);
      const stolen = Object.keys(GOOD_NAME).sort((a, b) => S.goods[leader][b] - S.goods[leader][a])[0];
      S.goods[leader][stolen] -= 1; S.goods.joya[stolen] += 1;
      await fly(above(theirs[0].p), above(dockSpot(S.boatAt.joya)), RES_COLOR[GOOD_NAME[stolen]], fast);
      setTurn('rafiq', 'build');
      refresh([stolen]);
      if (!fast) banner('THE TIGER HUNTS THE LEADER', `${PLAYERS[leader].name.toUpperCase()} LOSES 1 ${GOOD_NAME[stolen].toUpperCase()}`, 2400);
      note(`You lead with <b>${glory('rafiq')} glory</b>, so the tiger sat on your best field (<b>${target.res} ${target.n}</b>) and Joya took 1 ${GOOD_NAME[stolen]} from you. Every 7 slows the leader down, so games stay close.`);
    },
    button: "WATCH JOYA'S ROLL",
  },
  {
    title: 'THE CYCLONE', beat: 'build', turn: 'rafiq', todo: 'Build a wall, then raise the signal',
    text: `Red-flag <b>Signal</b> ghats raise the danger signal (top right). <b>At 10 the cyclone makes landfall</b>: every coastal village or city without an <b>embankment</b> washes away. A wall costs <span class="cost">${costChips(COST.embankment)}</span>.`,
    enter: () => setCycloneButtons(),
    play: async fast => { if (!wallBuilt()) await buildWall(fast); for (let k = 0; k < 10; k++) if (await raise(fast)) break; },
  },
  {
    title: 'WINNING', beat: null, turn: 'rafiq', todo: 'Fast-forward to the end',
    text: 'Glory comes from <b>villages (1), cities (2), ports (1), full coasts (+1) and warehouses (+1)</b>. A warehouse on your port also raises its toll by 2. Let\'s jump ahead a few turns…',
    play: async fast => {
      const port = myPort();
      const newVillage = () => { const s = bestSpots(1)[0]; const h = { owner: 'rafiq', hex: s.hex, corner: s.corner, p: s.p, city: false, wall: false, gone: false }; S.huts.push(h); placeHut(h); };
      const moves = [
        ['+1 WAREHOUSE', () => { S.warehouses[port] = 1; B.addWarehouse(port, PLAYERS.rafiq.color); }],
        ['+1 VILLAGE', newVillage],
        ['+1 PORT', () => { const i = Number(Object.keys(PORTS).find(k => !S.owners[k])); S.owners[i] = 'rafiq'; setFlag(i, 'rafiq'); }],
      ];
      for (const [label, fn] of moves) { if (glory('rafiq') >= 10) break; fn(); refresh(); if (!fast) { banner(label, `RAFIQ · ${glory('rafiq')} GLORY`, 1100); await wait(1300, fast); } }
      while (glory('rafiq') < 10) { newVillage(); refresh(); }
      if (!fast) { speak('win'); banner('RAFIQ WINS!', '10 GLORY · THE RICHEST FAMILY IN BENGAL', 4000); }
      note('<b>That\'s the whole game.</b> Roll, sail, build; trade every turn; watch the tiger and the signal. Ready to play for real.');
    },
    button: 'FAST-FORWARD TO THE END',
  },
];

async function sailAndBuy(n, fast) {
  const at = await sail('rafiq', n, fast);
  const p = PORTS[at];
  setTurn('rafiq', 'sail');
  note(`You landed on <b>${p.name}</b>, a free port. ${p.fact}`);
  if (!fast) { actions([btn(`BUY ${p.name.toUpperCase()} · ${p.price} GOLD`, f => buy(at, f))]); todo(`Buy ${p.name}?`); return 'wait'; }
  await buy(at, true);
  return 'wait';
}
async function buy(i, fast) {
  S.owners[i] = 'rafiq'; S.gold.rafiq -= PORTS[i].price; setFlag(i, 'rafiq');
  await bounce(B.docks[i].group, fast);
  refresh(['gold']);
  if (!fast) banner('+1 GLORY', `${PORTS[i].name.toUpperCase()} IS YOURS`, 1800);
  note(`<b>${PORTS[i].name} is yours.</b> Its flag flies your colour, and the <b>${COASTS[PORTS[i].coast].name}</b> stripe shows its partner port.`);
  completeStep();
}
const GOODS = Object.keys(GOOD_NAME);
const box = () => $('tradebox');
function openComposer(preset = { give: { jute: 1 }, want: { tea: 1 } }) {
  box().hidden = false;
  box().innerHTML = '';
  box().append(composer({
    goods: GOODS, have: S.goods.rafiq, from: 'rafiq', icon: pix, name: k => GOOD_NAME[k], preset,
    players: [{ id: 'nusrat', name: 'Nusrat' }, { id: 'joya', name: 'Joya' }],
    onSend: offer => answers(offer),
  }));
  note('Try asking for <b>1 Tea</b>. Offer more if you’re in a hurry, less if you like haggling.');
}
// How the others react: Nusrat prizes her Tea, Joya only wants Fish.
function reply(pid, offer) {
  const theirs = S.goods[pid];
  if (!canPay(theirs, offer.want)) return { kind: 'no', note: `${PLAYERS[pid].name}: "I don’t have that."` };
  if (pid === 'nusrat') {
    const tea = offer.want.tea ?? 0;
    if (total(offer.give) >= 2 * Math.max(1, tea)) return { kind: 'yes', note: 'Nusrat: "Deal. Pleasure doing business."' };
    if (tea) return { kind: 'counter', offer: { from: 'nusrat', give: { tea }, want: { rice: 2 * tea } }, note: 'Nusrat: "Tea is precious. Two Rice for each and it’s yours."' };
    return { kind: 'yes', note: 'Nusrat: "Fine by me."' };
  }
  if ((offer.give.fish ?? 0) >= 1 && total(offer.give) >= total(offer.want)) return { kind: 'yes', note: 'Joya: "Fish! Yes, deal."' };
  return { kind: 'no', note: 'Joya: "Only if there’s Fish in it."' };
}
function answers(offer) {
  const who = offer.to === 'all' ? ['nusrat', 'joya'] : offer.to;
  box().innerHTML = '';
  const title = el => { const h = document.createElement('p'); h.className = 'small'; h.innerHTML = el; return h; };
  box().append(title(`You offered <b>${Object.entries(offer.give).filter(([, n]) => n).map(([k, n]) => `${n} ${GOOD_NAME[k]}`).join(' + ')}</b> for <b>${Object.entries(offer.want).filter(([, n]) => n).map(([k, n]) => `${n} ${GOOD_NAME[k]}`).join(' + ')}</b>. Their phones buzz…`));
  for (const pid of who) {
    const r = reply(pid, offer);
    const deal = r.kind === 'counter' ? r.offer : { from: pid, give: offer.want, want: offer.give };
    box().append(offerCard({
      offer: deal, title: `${PLAYERS[pid].name.toUpperCase()} ${r.kind === 'counter' ? 'COUNTERS' : r.kind === 'yes' ? 'ACCEPTS' : 'SAYS NO'}`, icon: pix, name: k => GOOD_NAME[k], note: r.note,
      onAccept: r.kind === 'no' ? null : () => runStepAction(f => doTrade(pid, deal, f)),
      onDecline: () => { box().querySelectorAll('.offer-card')[who.indexOf(pid)]?.remove(); if (!box().querySelector('.offer-card')) openComposer(); },
    }));
  }
  const again = document.createElement('button');
  again.type = 'button'; again.className = 'trade-send'; again.textContent = 'MAKE A DIFFERENT OFFER';
  again.onclick = () => openComposer();
  box().append(again);
}
async function doTrade(pid, deal, fast) {
  applyTrade(deal, S.goods[pid], S.goods.rafiq);
  box().hidden = true;
  refresh(Object.keys({ ...deal.give, ...deal.want }));
  if (!fast) banner('DEAL!', `WITH ${PLAYERS[pid].name.toUpperCase()}`, 1400);
  if (!canPay(S.goods.rafiq, COST.city)) { note('Deal done, but you still can’t afford a city. Make another offer.'); openComposer({ give: {}, want: Object.fromEntries(Object.entries(COST.city).filter(([k, n]) => (S.goods.rafiq[k] ?? 0) < n).map(([k, n]) => [k, n - (S.goods.rafiq[k] ?? 0)])) }); return 'wait'; }
  note(`Deal done with <b>${PLAYERS[pid].name}</b>. You have everything for a city now.`);
  if (!fast) { actions([btn('UPGRADE TO A CITY', f => upgrade(f))]); todo('Upgrade to a city'); return 'wait'; }
  await upgrade(true);
  return 'wait';
}
async function quickTrade(fast) {
  await doTrade('nusrat', { from: 'nusrat', give: { tea: 1 }, want: { jute: 1, fish: 1 } }, fast);
  if (!fast) await upgrade(false);
  return 'wait';
}
async function upgrade(fast) {
  const h = S.huts.find(x => x.owner === 'rafiq' && !x.city && coastal(x.p)) ?? S.huts.find(x => x.owner === 'rafiq' && !x.city);
  pay('rafiq', COST.city);
  h.city = true;
  const m = placeHut(h);
  await bounce(m, fast);
  refresh(Object.keys(COST.city));
  if (!fast) banner('+1 GLORY', 'VILLAGE → CITY', 1600);
  note('Your village is now a <b>city</b>: it earns <b>2</b> of every harvest and is worth <b>2 glory</b>.');
  completeStep();
}
const myCoastHut = () => S.huts.find(h => h.owner === 'rafiq' && !h.gone && coastal(h.p));
const wallBuilt = () => Boolean(myCoastHut()?.wall);
async function buildWall(fast) {
  const h = myCoastHut();
  pay('rafiq', COST.embankment);
  h.wall = true;
  await bounce(placeHut(h), fast);
  refresh(['bricks']);
  note('A brick <b>embankment</b> now guards your coastal city. Nusrat and Joya didn\'t build one.');
  if (!fast) setCycloneButtons();
}
function setCycloneButtons() {
  actions(wallBuilt()
    ? [btn(S.signal < 9 ? `RAISE THE SIGNAL (${S.signal} → ${S.signal + 1})` : 'RAISE IT TO 10', f => raise(f))]
    : [btn('BUILD AN EMBANKMENT · 2 BRICKS', f => buildWall(f))]);
}
async function raise(fast) {
  S.signal += 1; setLed();
  if (!fast) { $('led').classList.remove('alarm'); void $('led').offsetWidth; $('led').classList.add('alarm'); }
  if (S.signal < 10) { note(`Danger signal <b>${S.signal}</b>. ${S.signal >= 9 ? 'One more…' : 'The sky darkens over the Bay.'}`); if (!fast) setCycloneButtons(); return false; }
  if (!fast) { speak('cyclone'); document.body.classList.add('storm'); tween(st, 1500, e => { st.hemi.intensity = 1.6 - e * 0.85; st.sun.intensity = 2.4 - e * 1.5; }); }
  const victims = S.huts.filter(h => !h.gone && !h.wall && coastal(h.p));
  const c = fast ? null : cycloneMesh();
  if (c) {
    const target = victims[0]?.p ?? new THREE.Vector3(4, 0, 0);
    const dir = target.clone().setY(0).normalize(), start = dir.clone().multiplyScalar(12.5), hit = target.clone().setY(0);
    st.scene.add(c);
    await tween(st, 3000, e => c.position.lerpVectors(start, hit, e));
  }
  await Promise.all(victims.map(h => { const p0 = h.mesh.position.clone(), dir = p0.clone().setY(0).normalize(); return go(1300, (e, t) => { h.mesh.rotation.z = e * 1.6; h.mesh.position.set(p0.x + dir.x * e * 1.6, p0.y - e * 1.2 + Math.sin(Math.PI * t) * 0.6, p0.z + dir.z * e * 1.6); }, fast); }));
  victims.forEach(h => { h.gone = true; h.mesh.visible = false; });
  if (c) { const from = c.position.clone(); await tween(st, 1300, e => { c.position.lerpVectors(from, from.clone().multiplyScalar(0.3), e); c.scale.setScalar(1 - e); }); c.userData.stop(); st.scene.remove(c); document.body.classList.remove('storm'); tween(st, 1500, e => { st.hemi.intensity = 0.75 + e * 0.85; st.sun.intensity = 0.9 + e * 1.5; }); }
  S.signal = SIGNAL_AFTER; setLed(); refresh();
  const lost = [...new Set(victims.map(h => PLAYERS[h.owner].name))];
  note(`<b>Landfall.</b> ${lost.join(' and ') || 'Nobody'} lost ${victims.length === 1 ? 'a coastal home' : 'their coastal homes'}: no embankment. Your walled city stood. The signal drops back to ${SIGNAL_AFTER}.`);
  completeStep();
  return true;
}

// Step machinery.
let step = 0;
const done = new Set();
function enterStep(i) {
  step = i;
  const s = STEPS[i];
  $('phone').hidden = true; $('tradebox').hidden = true; B.clearMarkers();
  setTurn(s.turn, s.beat);
  $('stepNo').textContent = `STEP ${i + 1} OF ${STEPS.length}`;
  $('stepTitle').textContent = s.title;
  $('stepText').innerHTML = typeof s.text === 'function' ? s.text() : s.text;
  todo(s.todo);
  note('');
  $('tLabel').textContent = `STEP ${i + 1} OF ${STEPS.length} · ${s.title}`;
  drawDots();
  $('count').textContent = `${i + 1}/${STEPS.length}`;
  $('skip').textContent = 'SKIP THIS STEP ›';
  $('skip').disabled = false;
  if (s.choices) actions(s.choices());
  else if (s.enter && !s.button) actions([]);
  else actions([btn(s.buttonFn ? s.buttonFn() : s.button, async f => { const r = await s.play(f); if (r !== 'wait') completeStep(); })]);
  s.enter?.();
}
function drawDots() {
  $('dots').innerHTML = STEPS.map((_, k) => `<i class="${done.has(k) ? 'done' : k === step ? 'now' : ''}"></i>`).join('');
  $('bar').style.width = `${(done.size / STEPS.length) * 100}%`;
}
function completeStep() {
  if (done.has(step)) return;
  done.add(step);
  drawDots();
  B.clearMarkers();
  if (step < STEPS.length - 1) { actions([btn('NEXT STEP ›', () => enterStep(step + 1))]); todo('Next step ›'); $('skip').textContent = 'NEXT STEP ›'; }
  else { actions([btn('PLAY THE LESSON AGAIN', () => location.reload()), btn('BACK TO THE MENU', () => { location.href = '../'; }, 'ghost')]); todo('Lesson complete'); $('skip').disabled = true; }
}
$('skip').addEventListener('click', async () => {
  if (busy) return;
  if (!done.has(step)) { busy = true; setBusy(true); try { const r = await STEPS[step].play(true); if (r !== 'wait' || !done.has(step)) completeStep(); } finally { busy = false; setBusy(false); } }
  if (step < STEPS.length - 1) enterStep(step + 1);
});

// Tap a glowing ring to build there.
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
st.renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
st.renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !B.markers.length || busy) return;
  const r = st.renderer.domElement.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, st.camera);
  const hit = ray.intersectObjects(B.markers)[0];
  if (hit) runStepAction(async f => { await STEPS[step].play(f, hit.object.userData.spot); completeStep(); });
});

// View controls and tabs.
const orbit = deg => {
  const off = st.camera.position.clone().sub(st.controls.target), from = Math.atan2(off.x, off.z), r = Math.hypot(off.x, off.z), y = off.y, to = from + (deg * Math.PI) / 180;
  tween(st, 500, e => { const a = from + (to - from) * e; st.camera.position.set(st.controls.target.x + Math.sin(a) * r, st.controls.target.y + y, st.controls.target.z + Math.cos(a) * r); });
};
$('rotL').addEventListener('click', () => orbit(-45));
$('rotR').addEventListener('click', () => orbit(45));
const zoom = k => { st.camera.zoom = Math.min(3.2, Math.max(0.6, st.camera.zoom * k)); st.camera.updateProjectionMatrix(); };
$('zoomIn').addEventListener('click', () => zoom(1.2));
$('zoomOut').addEventListener('click', () => zoom(1 / 1.2));
$('labels').addEventListener('click', e => { const off = $('overlay').classList.toggle('hidden-callouts'); e.currentTarget.classList.toggle('on', !off); e.currentTarget.setAttribute('aria-pressed', String(!off)); });
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === b.dataset.tab));
  document.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.tab; });
}));
$('rules').innerHTML = `
  <h2>THE RULES</h2>
  <p><b>Goal:</b> first to <b>10 glory</b> wins. About 45 minutes, 2 to 4 players.</p>
  <h3>YOUR TURN: ROLL · SAIL · BUILD</h3>
  <ul>
    <li><b>Roll</b> two dice. Every field showing the total pays each village touching it <b>1 good</b> (a city <b>2</b>). Everyone harvests.</li>
    <li><b>On a 7</b> nobody harvests. The <b>tiger</b> goes onto a field of the glory leader; it stops that field and steals 1 good from them.</li>
    <li><b>Sail</b> your boat round the route by <b>one die of your choice</b>. Pass Sonargaon: +2 gold.</li>
    <li><b>Trade</b> any mix of goods and gold with anyone: offers pop up on their phones and the first to accept gets the deal. On someone's turn, every trade must include them.</li>
    <li><b>Build</b> as much as you can afford, then pass the dice.</li>
  </ul>
  <h3>THE GHATS</h3>
  <ul>
    <li><b>Free port:</b> buy it (3 to 5 gold). <b>Rival's port:</b> pay the toll: 1 gold, 2 if they own the whole coast, +2 per warehouse. Can't pay? Pay in goods. Nobody is ever knocked out.</li>
    <li><b>Any port:</b> sell the good it buys (Chandpur buys Fish, Barishal Rice, Chattogram Tea…).</li>
    <li><b>Haat:</b> trade with the bank, 2 for 1. <b>Signal:</b> the danger signal +1. <b>Omen:</b> turn an omen card. <b>Harmad pirates:</b> pay 1 good, or roll 4+ to drive them off and take 2 gold.</li>
  </ul>
  <h3>BUILDING</h3>
  <ul>
    <li><b>Village</b> (Rice, Jute, Fish, Bricks): 1 glory. Never next to another village.</li>
    <li><b>City</b> (2 Rice, 2 Bricks, 1 Tea): upgrades a village, earns double, 2 glory.</li>
    <li><b>Warehouse</b> (2 Bricks, 2 gold) on your port: +2 toll, 1 glory.</li>
    <li><b>Embankment</b> (2 Bricks) on a coastal village: survives the cyclone.</li>
  </ul>
  <h3>THE CYCLONE</h3>
  <p>The signal starts at ${SIGNAL_START}. At 10, every coastal village and city without an embankment washes away, then the signal drops to ${SIGNAL_AFTER}.</p>
  <p class="small">Created by S.A.D.A.T.</p>`;

refresh(); drawOdds();
enterStep(0);
