// Game boards: EMPIRES OF ASH's island, NASHKOTA's deck plan and PATALPURI's
// dungeon. Each takes the game state it shows and returns an SVG string.
// Created by S.A.D.A.T.
import { uid, svg, radial, linear, glow, seeded, shade, esc } from './svg.js';

// ---------------------------------------------------------------------------
// EMPIRES OF ASH: a hex island ringed by a trade route of ports
// ---------------------------------------------------------------------------
export const TERRAIN = {
  forest: { res: 'Timber', a: '#2f5a2a', b: '#17301a' },
  quarry: { res: 'Stone', a: '#8a8a86', b: '#4a4a48' },
  fields: { res: 'Grain', a: '#c9a443', b: '#7a5f1c' },
  mines: { res: 'Iron', a: '#8a4b34', b: '#3d1f16' },
  volcano: { res: null, a: '#4a1c12', b: '#140705' },
};

// Axial hex coordinates of a radius-2 island, centre first.
export const ISLAND = [[0, 0], ...[[1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1]], ...[[2, -2], [2, -1], [2, 0], [1, 1], [0, 2], [-1, 2], [-2, 2], [-2, 1], [-2, 0], [-1, -1], [0, -2], [1, -2]]];

function terrainMarks(kind, cx, cy, s, rng) {
  let out = '';
  if (kind === 'forest') for (let i = 0; i < 6; i++) {
    const x = cx + (rng() - 0.5) * s * 1.1, y = cy + (rng() - 0.5) * s * 0.9 - s * 0.15;
    out += `<path d="M${x} ${y - s * 0.26} L${x + s * 0.14} ${y + s * 0.08} L${x - s * 0.14} ${y + s * 0.08} Z" fill="#0f2412" opacity=".85"/>`;
  }
  if (kind === 'quarry') for (let i = 0; i < 4; i++) {
    const x = cx + (rng() - 0.5) * s, y = cy + (rng() - 0.5) * s * 0.8 - s * 0.1;
    out += `<path d="M${x - s * 0.18} ${y + s * 0.1} L${x - s * 0.05} ${y - s * 0.16} L${x + s * 0.16} ${y - s * 0.06} L${x + s * 0.2} ${y + s * 0.1} Z" fill="#2e2e2c" opacity=".6"/>`;
  }
  if (kind === 'fields') for (let i = -2; i <= 2; i++) out += `<path d="M${cx - s * 0.6} ${cy - s * 0.2 + i * s * 0.14} Q${cx} ${cy - s * 0.28 + i * s * 0.14} ${cx + s * 0.6} ${cy - s * 0.2 + i * s * 0.14}" stroke="#5c4510" stroke-width="1.4" fill="none" opacity=".55"/>`;
  if (kind === 'mines') out += `<path d="M${cx - s * 0.3} ${cy + s * 0.05} Q${cx} ${cy - s * 0.45} ${cx + s * 0.3} ${cy + s * 0.05} Z" fill="#1a0b07"/><path d="M${cx - s * 0.36} ${cy + s * 0.05} L${cx + s * 0.36} ${cy + s * 0.05}" stroke="#5a3424" stroke-width="2"/>`;
  if (kind === 'volcano') out += `<path d="M${cx - s * 0.7} ${cy + s * 0.45} L${cx - s * 0.18} ${cy - s * 0.4} L${cx + s * 0.18} ${cy - s * 0.4} L${cx + s * 0.7} ${cy + s * 0.45} Z" fill="#2a0e08"/><ellipse cx="${cx}" cy="${cy - s * 0.4}" rx="${s * 0.2}" ry="${s * 0.07}" fill="#ff6a1f"/><path d="M${cx - s * 0.05} ${cy - s * 0.38} Q${cx - s * 0.2} ${cy} ${cx - s * 0.12} ${cy + s * 0.4} M${cx + s * 0.06} ${cy - s * 0.38} Q${cx + s * 0.25} ${cy - s * 0.05} ${cx + s * 0.3} ${cy + s * 0.35}" stroke="#ff7a2f" stroke-width="2.4" fill="none"/>`;
  return out;
}

function numberToken(n, x, y, s) {
  const hot = n === 6 || n === 8;
  const pips = 6 - Math.abs(7 - n);
  let dots = '';
  for (let i = 0; i < pips; i++) dots += `<circle cx="${x + (i - (pips - 1) / 2) * 3.4}" cy="${y + s * 0.2}" r="1.15" fill="${hot ? '#b3261e' : '#3a2a1a'}"/>`;
  return `<circle cx="${x}" cy="${y}" r="${s * 0.32}" fill="#efe3c6" stroke="#2a1d10" stroke-width="1.2"/><text x="${x}" y="${y + s * 0.08}" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="${s * 0.36}" fill="${hot ? '#b3261e' : '#2a1d10'}">${n}</text>${dots}`;
}

const house = (x, y, color, city) => city
  ? `<path d="M${x - 9} ${y + 7} L${x - 9} ${y - 2} L${x - 3} ${y - 8} L${x + 3} ${y - 2} L${x + 3} ${y - 4} L${x + 9} ${y - 4} L${x + 9} ${y + 7} Z" fill="${color}" stroke="#0b0a08" stroke-width="1.4"/>`
  : `<path d="M${x - 6} ${y + 5} L${x - 6} ${y - 1} L${x} ${y - 7} L${x + 6} ${y - 1} L${x + 6} ${y + 5} Z" fill="${color}" stroke="#0b0a08" stroke-width="1.4"/>`;

export const TRACK = [
  { k: 'corner', name: 'Harbor', note: 'Pass: +2 gold' }, { k: 'port', name: 'Saltreach' }, { k: 'omen', name: 'Omen' }, { k: 'port', name: 'Gullhaven' }, { k: 'tithe', name: 'Tithe' }, { k: 'port', name: 'Brinewatch' }, { k: 'market', name: 'Market' },
  { k: 'corner', name: 'Storm', note: 'Lose a move' }, { k: 'port', name: 'Ashkeep' }, { k: 'omen', name: 'Omen' }, { k: 'port', name: 'Cinderfall' }, { k: 'raid', name: 'Raiders' }, { k: 'port', name: 'Emberhold' }, { k: 'market', name: 'Market' },
  { k: 'corner', name: 'Black Market', note: 'Trade 3 for 1' }, { k: 'port', name: 'Ironmouth' }, { k: 'omen', name: 'Omen' }, { k: 'port', name: 'Rustgate' }, { k: 'tithe', name: 'Tithe' }, { k: 'port', name: 'Slagport' }, { k: 'market', name: 'Market' },
  { k: 'corner', name: 'Ash Wake', note: 'Move the Ash Lord' }, { k: 'port', name: 'Mirewick' }, { k: 'omen', name: 'Omen' }, { k: 'port', name: 'Thornbay' }, { k: 'raid', name: 'Raiders' }, { k: 'port', name: 'Hollowmere' }, { k: 'market', name: 'Market' },
];

const TRACK_ICON = {
  omen: (x, y) => `<path d="M${x} ${y - 9} L${x + 8} ${y + 7} L${x - 8} ${y + 7} Z" fill="none" stroke="#c9a6ff" stroke-width="2"/><circle cx="${x}" cy="${y + 2}" r="2.2" fill="#c9a6ff"/>`,
  tithe: (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#e6c25a" stroke="#6b4e10" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-family="Inter" font-weight="800" fill="#6b4e10">-2</text>`,
  market: (x, y) => `<path d="M${x - 9} ${y - 3} L${x + 9} ${y - 3} L${x + 6} ${y + 8} L${x - 6} ${y + 8} Z M${x - 5} ${y - 3} Q${x} ${y - 12} ${x + 5} ${y - 3}" fill="none" stroke="#7fe0a8" stroke-width="2"/>`,
  raid: (x, y) => `<path d="M${x - 8} ${y - 8} L${x + 8} ${y + 8} M${x + 8} ${y - 8} L${x - 8} ${y + 8}" stroke="#ff5a4a" stroke-width="3" stroke-linecap="round"/>`,
  port: (x, y, c) => `<path d="M${x} ${y - 9} L${x} ${y + 7} M${x - 7} ${y + 2} Q${x} ${y + 11} ${x + 7} ${y + 2} M${x - 4} ${y - 6} L${x + 4} ${y - 6}" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
};

/**
 * islandBoard({ tiles: [{kind, n}], settlements: [{hex, corner, color, city}],
 *               roads: [{hex, edge, color}], owners: {trackIndex: color},
 *               ships: [{at, color}], ashLord: hexIndex })
 */
export function islandBoard(state = {}) {
  const id = uid('i');
  const rng = seeded(41);
  const W = 640, T = 84, side = (W - 2 * T) / 6;
  const tiles = state.tiles ?? defaultTiles();
  const p = [`<defs>${radial(`${id}sea`, [[0, '#123447'], [1, '#05121b']], { r: '70%' })}${linear(`${id}track`, [[0, '#2a211a'], [1, '#17120e']])}${glow(`${id}glow`, 3)}
    ${Object.entries(TERRAIN).map(([k, t]) => radial(`${id}${k}`, [[0, t.a], [1, t.b]], { cy: '35%', r: '75%' })).join('')}</defs>`];
  p.push(`<rect width="${W}" height="${W}" rx="16" fill="#0c0907"/>`);
  p.push(`<rect x="${T}" y="${T}" width="${W - 2 * T}" height="${W - 2 * T}" fill="url(#${id}sea)"/>`);
  for (let i = 0; i < 26; i++) {
    const x = T + 10 + rng() * (W - 2 * T - 20), y = T + 10 + rng() * (W - 2 * T - 20);
    p.push(`<path d="M${x} ${y} q5 -3 10 0 t10 0" stroke="#8fd0ff" stroke-opacity=".12" fill="none"/>`);
  }

  // The island.
  const s = 47, cx0 = W / 2, cy0 = W / 2;
  const hexXY = ([q, r]) => [cx0 + s * Math.sqrt(3) * (q + r / 2), cy0 + s * 1.5 * r];
  const corner = (x, y, i) => { const a = Math.PI / 180 * (60 * i - 90); return [x + s * Math.cos(a), y + s * Math.sin(a)]; };
  p.push(`<circle cx="${cx0}" cy="${cy0}" r="${s * 4.7}" fill="#c9b487" opacity=".1"/>`);
  ISLAND.forEach((h, i) => {
    const [x, y] = hexXY(h);
    const t = tiles[i];
    const pts = [0, 1, 2, 3, 4, 5].map(k => corner(x, y, k).map(v => v.toFixed(1)).join(',')).join(' ');
    p.push(`<polygon points="${pts}" fill="url(#${id}${t.kind})" stroke="#e2cf9f" stroke-opacity=".55" stroke-width="2.2"/>`);
    p.push(terrainMarks(t.kind, x, y, s, rng));
    if (t.n) p.push(numberToken(t.n, x, y + s * 0.32, s));
    if (state.ashLord === i) p.push(`<g filter="url(#${id}glow)"><path d="M${x + s * 0.32} ${y - s * 0.55} l7 -12 l7 12 l-2 16 h-10 Z" fill="#1a0a06" stroke="#ff6a1f" stroke-width="1.5"/><circle cx="${x + s * 0.32 + 7}" cy="${y - s * 0.55 - 3}" r="2" fill="#ff6a1f"/></g>`);
  });
  for (const r of state.roads ?? []) {
    const [x, y] = hexXY(ISLAND[r.hex]);
    const [ax, ay] = corner(x, y, r.edge), [bx, by] = corner(x, y, (r.edge + 1) % 6);
    p.push(`<line x1="${ax + (bx - ax) * 0.18}" y1="${ay + (by - ay) * 0.18}" x2="${ax + (bx - ax) * 0.82}" y2="${ay + (by - ay) * 0.82}" stroke="#0b0a08" stroke-width="8" stroke-linecap="round"/><line x1="${ax + (bx - ax) * 0.18}" y1="${ay + (by - ay) * 0.18}" x2="${ax + (bx - ax) * 0.82}" y2="${ay + (by - ay) * 0.82}" stroke="${r.color}" stroke-width="5" stroke-linecap="round"/>`);
  }
  for (const st of state.settlements ?? []) {
    const [x, y] = hexXY(ISLAND[st.hex]);
    const [vx, vy] = corner(x, y, st.corner);
    p.push(house(vx, vy, st.color, st.city));
  }

  // The trade route around the edge.
  const spaces = [];
  for (let i = 0; i < 28; i++) {
    const sideNo = Math.floor(i / 7), k = i % 7;
    let x, y, w, h;
    if (sideNo === 0) { if (k === 0) [x, y, w, h] = [W - T, W - T, T, T]; else [x, y, w, h] = [W - T - k * side, W - T, side, T]; }
    if (sideNo === 1) { if (k === 0) [x, y, w, h] = [0, W - T, T, T]; else [x, y, w, h] = [0, W - T - k * side, T, side]; }
    if (sideNo === 2) { if (k === 0) [x, y, w, h] = [0, 0, T, T]; else [x, y, w, h] = [T + (k - 1) * side, 0, side, T]; }
    if (sideNo === 3) { if (k === 0) [x, y, w, h] = [W - T, 0, T, T]; else [x, y, w, h] = [W - T, T + (k - 1) * side, T, side]; }
    spaces.push({ x, y, w, h, ...TRACK[i] });
  }
  spaces.forEach((sp, i) => {
    const owner = state.owners?.[i];
    p.push(`<rect x="${sp.x + 1.5}" y="${sp.y + 1.5}" width="${sp.w - 3}" height="${sp.h - 3}" rx="5" fill="url(#${id}track)" stroke="${owner ?? '#4a3a2c'}" stroke-width="${owner ? 3 : 1.2}"/>`);
    const mx = sp.x + sp.w / 2, my = sp.y + sp.h / 2;
    if (sp.k === 'corner') {
      const words = sp.name.toUpperCase().split(' ');
      p.push(words.map((w, j) => `<text x="${mx}" y="${my - 6 - (words.length - 1 - j) * 13}" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="11.5" fill="#f3d9a0">${esc(w)}</text>`).join('') + `<text x="${mx}" y="${my + 12}" text-anchor="middle" font-family="Inter" font-size="8.5" fill="#b8a48e">${esc(sp.note)}</text>`);
    } else {
      p.push(TRACK_ICON[sp.k](mx, my - 8, owner ?? '#d9c49a'));
      p.push(`<text x="${mx}" y="${my + 20}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="8.6" fill="#d8c8ae">${esc(sp.name)}</text>`);
      if (owner) p.push(`<rect x="${sp.x + 6}" y="${sp.y + 6}" width="8" height="8" rx="2" fill="${owner}"/>`);
    }
  });
  for (const sh of state.ships ?? []) {
    const sp = spaces[sh.at];
    // Ships sail just inside the route, on the island side of their space.
    const sideNo = Math.floor(sh.at / 7);
    const inward = [[0, -1], [1, 0], [0, 1], [-1, 0]][sideNo];
    const x = sp.x + sp.w / 2 + inward[0] * (sp.w / 2 + 16) + (sh.offset ?? 0) * 14 * (inward[1] ? 1 : 0);
    const y = sp.y + sp.h / 2 + inward[1] * (sp.h / 2 + 16) + (sh.offset ?? 0) * 14 * (inward[0] ? 1 : 0);
    p.push(`<g transform="translate(${x} ${y}) scale(1.35)" filter="url(#${id}glow)"><path d="M-11 2 L11 2 L7 9 L-7 9 Z" fill="${sh.color}" stroke="#000" stroke-width="1.2"/><path d="M0 2 L0 -14 L9 -2 Z" fill="#efe6d2" stroke="#000" stroke-width="1"/></g>`);
  }
  return svg(`0 0 ${W} ${W}`, p.join(''), { cls: 'island', label: state.label ?? 'The island of Ash' });
}

export function defaultTiles(seed = 3) {
  const rng = seeded(seed);
  const kinds = ['forest', 'forest', 'forest', 'forest', 'forest', 'quarry', 'quarry', 'quarry', 'quarry', 'fields', 'fields', 'fields', 'fields', 'fields', 'mines', 'mines', 'mines', 'mines'];
  const nums = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  sh(kinds); sh(nums);
  return [{ kind: 'volcano' }, ...kinds.map((k, i) => ({ kind: k, n: nums[i] }))];
}

// ---------------------------------------------------------------------------
// NASHKOTA: the deck plan of the ship
// ---------------------------------------------------------------------------
export const DECK = {
  rooms: {
    engines: { name: 'Engines', x: 40, y: 170, w: 120, h: 140 },
    quarters: { name: 'Quarters', x: 200, y: 70, w: 130, h: 110 },
    cargo: { name: 'Cargo', x: 200, y: 300, w: 130, h: 110 },
    core: { name: 'Reactor Core', x: 350, y: 185, w: 120, h: 110 },
    medbay: { name: 'Medbay', x: 370, y: 60, w: 110, h: 95 },
    labs: { name: 'Labs', x: 370, y: 325, w: 110, h: 95 },
    comms: { name: 'Comms', x: 520, y: 90, w: 100, h: 90 },
    armory: { name: 'Armory', x: 520, y: 300, w: 100, h: 90 },
    bridge: { name: 'Bridge', x: 650, y: 185, w: 110, h: 110 },
  },
  halls: [['engines', 'quarters'], ['engines', 'cargo'], ['engines', 'core'], ['quarters', 'medbay'], ['quarters', 'core'], ['cargo', 'core'], ['cargo', 'labs'], ['core', 'bridge'], ['medbay', 'comms'], ['labs', 'armory'], ['comms', 'bridge'], ['armory', 'bridge']],
  vents: [['engines', 'medbay'], ['cargo', 'comms'], ['labs', 'bridge']],
};

const centre = r => [r.x + r.w / 2, r.y + r.h / 2];

/**
 * deckMap({ tokens: [{room, svg|color, name}], bodies: [room], vents: bool,
 *           lit: room the viewer is in, alarm: room, tasks: {room: n} })
 */
export function deckMap(state = {}) {
  const id = uid('d');
  const W = 800, H = 480;
  const p = [`<defs>${radial(`${id}bg`, [[0, '#0d1d2b'], [1, '#03070c']], { r: '75%' })}${glow(`${id}glow`, 3)}
    <pattern id="${id}floor" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#0f1a26"/><path d="M0 0 H16 V16" fill="none" stroke="#1b2c3d" stroke-width="1"/></pattern>
    <pattern id="${id}stars" width="120" height="120" patternUnits="userSpaceOnUse">${[...Array(10)].map((_, i) => `<circle cx="${(i * 47) % 120}" cy="${(i * 83) % 120}" r="${i % 3 ? 0.6 : 1.1}" fill="#cfe8ff" opacity=".5"/>`).join('')}</pattern></defs>`];
  p.push(`<rect width="${W}" height="${H}" fill="url(#${id}bg)"/><rect width="${W}" height="${H}" fill="url(#${id}stars)"/>`);
  // Hull.
  p.push(`<path d="M28 150 C28 90 60 40 160 34 L560 34 C680 34 790 150 790 240 C790 330 680 446 560 446 L160 446 C60 440 28 390 28 330 Z" fill="#081119" stroke="#2c4a63" stroke-width="3"/>`);
  p.push(`<path d="M10 200 L28 190 L28 290 L10 280 Z M14 120 L30 116 L30 150 L14 146 Z M14 330 L30 326 L30 364 L14 360 Z" fill="#ff8a3a" opacity=".55" filter="url(#${id}glow)"/>`);
  const R = DECK.rooms;
  for (const [a, b] of DECK.halls) {
    const [ax, ay] = centre(R[a]), [bx, by] = centre(R[b]);
    p.push(`<path d="M${ax} ${ay} L${(ax + bx) / 2} ${ay} L${(ax + bx) / 2} ${by} L${bx} ${by}" stroke="#16283a" stroke-width="22" fill="none" stroke-linejoin="round"/><path d="M${ax} ${ay} L${(ax + bx) / 2} ${ay} L${(ax + bx) / 2} ${by} L${bx} ${by}" stroke="#1f3a52" stroke-width="2" stroke-dasharray="3 6" fill="none"/>`);
  }
  if (state.vents) for (const [a, b] of DECK.vents) {
    const [ax, ay] = centre(R[a]), [bx, by] = centre(R[b]);
    p.push(`<path d="M${ax} ${ay} Q${(ax + bx) / 2} ${Math.min(ay, by) - 40} ${bx} ${by}" stroke="#ff4d6d" stroke-width="2" stroke-dasharray="6 6" fill="none" opacity=".7"/>`);
  }
  for (const [key, r] of Object.entries(R)) {
    const here = state.lit === key, alarm = state.alarm === key;
    p.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="10" fill="url(#${id}floor)" stroke="${alarm ? '#ff9f1c' : here ? '#3ee6ff' : '#2e5677'}" stroke-width="${here || alarm ? 3 : 2}"${alarm ? ` filter="url(#${id}glow)"` : ''}/>`);
    p.push(`<text x="${r.x + 10}" y="${r.y + 20}" font-family="'Bebas Neue', Impact, sans-serif" font-size="17" letter-spacing="1" fill="${here ? '#9ff3ff' : '#7fa6c6'}">${esc(r.name.toUpperCase())}</text>`);
    const tasks = state.tasks?.[key] ?? 0;
    for (let i = 0; i < tasks; i++) p.push(`<g transform="translate(${r.x + r.w - 16 - i * 16} ${r.y + 14})"><path d="M-5 3 L3 -5 M1 -7 L5 -3 M-6 4 L-3 7" stroke="#ffd36b" stroke-width="2" stroke-linecap="round"/></g>`);
    if (state.vents && DECK.vents.flat().includes(key)) p.push(`<rect x="${r.x + r.w - 26}" y="${r.y + r.h - 22}" width="18" height="14" rx="2" fill="#0a0f14" stroke="#ff4d6d" stroke-opacity=".8"/>${[0, 1, 2].map(i => `<line x1="${r.x + r.w - 23}" x2="${r.x + r.w - 11}" y1="${r.y + r.h - 18 + i * 4}" y2="${r.y + r.h - 18 + i * 4}" stroke="#ff4d6d" stroke-opacity=".6"/>`).join('')}`);
  }
  for (const room of state.bodies ?? []) {
    const [x, y] = centre(R[room]);
    p.push(`<g transform="translate(${x + 26} ${y + 22})"><ellipse rx="16" ry="7" fill="#5a0d14" opacity=".8"/><path d="M-9 -2 L9 2 M-4 -6 L2 6" stroke="#ff3b4f" stroke-width="3" stroke-linecap="round"/></g>`);
  }
  const byRoom = {};
  for (const t of state.tokens ?? []) (byRoom[t.room] ??= []).push(t);
  for (const [room, list] of Object.entries(byRoom)) {
    const r = R[room];
    list.forEach((t, i) => {
      const x = r.x + 22 + (i % 3) * 36, y = r.y + 46 + Math.floor(i / 3) * 36;
      p.push(`<circle cx="${x}" cy="${y}" r="17" fill="${t.color ?? '#3ee6ff'}"/>`);
      if (t.svg) p.push(t.svg.replace('<svg ', `<svg x="${x - 15}" y="${y - 15}" width="30" height="30" `).replace('class="art portrait"', 'class="art portrait" clip-path="circle(48%)"'));
      else p.push(`<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="13" fill="#03131a">${esc((t.name ?? '?').slice(0, 2).toUpperCase())}</text>`);
    });
  }
  return svg(`0 0 ${W} ${H}`, p.join(''), { cls: 'deck', label: 'Deck plan of the ship' });
}

// ---------------------------------------------------------------------------
// PATALPURI: a dungeon revealed room by room
// ---------------------------------------------------------------------------
const ROOM_ICON = {
  monster: (x, y) => `<path d="M${x} ${y - 13} C${x - 11} ${y - 13} ${x - 14} ${y - 5} ${x - 14} ${y + 1} C${x - 14} ${y + 7} ${x - 9} ${y + 9} ${x - 7} ${y + 10} L${x - 6} ${y + 15} L${x + 6} ${y + 15} L${x + 7} ${y + 10} C${x + 9} ${y + 9} ${x + 14} ${y + 7} ${x + 14} ${y + 1} C${x + 14} ${y - 5} ${x + 11} ${y - 13} ${x} ${y - 13} Z" fill="#e7dcc4"/><circle cx="${x - 5}" cy="${y}" r="3.6" fill="#1a0505"/><circle cx="${x + 5}" cy="${y}" r="3.6" fill="#1a0505"/><circle cx="${x - 5}" cy="${y}" r="1.4" fill="#ff3b3b"/><circle cx="${x + 5}" cy="${y}" r="1.4" fill="#ff3b3b"/>`,
  chest: (x, y) => `<rect x="${x - 13}" y="${y - 4}" width="26" height="15" rx="2" fill="#7a4a1e" stroke="#2a1606" stroke-width="1.4"/><path d="M${x - 13} ${y - 4} Q${x} ${y - 16} ${x + 13} ${y - 4} Z" fill="#9a5e26" stroke="#2a1606" stroke-width="1.4"/><rect x="${x - 2.5}" y="${y - 3}" width="5" height="7" fill="#ffcc4d"/>`,
  stairs: (x, y) => [0, 1, 2, 3].map(i => `<rect x="${x - 14 + i * 4}" y="${y - 12 + i * 6}" width="${28 - i * 8}" height="5" fill="#cfc6b4" opacity="${1 - i * 0.18}"/>`).join(''),
  shrine: (x, y) => `<path d="M${x - 10} ${y + 12} L${x - 7} ${y - 6} L${x + 7} ${y - 6} L${x + 10} ${y + 12} Z" fill="#3a3550"/><path d="M${x} ${y - 6} Q${x - 7} ${y - 16} ${x} ${y - 24} Q${x + 7} ${y - 16} ${x} ${y - 6} Z" fill="#7fd4ff"/>`,
  trap: (x, y) => [0, 1, 2, 3].map(i => `<path d="M${x - 14 + i * 8} ${y + 10} L${x - 10 + i * 8} ${y - 8} L${x - 6 + i * 8} ${y + 10} Z" fill="#a9a9a9" stroke="#3a3a3a"/>`).join(''),
  boss: (x, y) => `<path d="M${x - 14} ${y + 8} L${x - 14} ${y - 8} L${x - 7} ${y} L${x} ${y - 14} L${x + 7} ${y} L${x + 14} ${y - 8} L${x + 14} ${y + 8} Z" fill="#ffcc4d" stroke="#5a3a00" stroke-width="1.4"/>`,
};

/**
 * dungeonMap({ cols, rows, rooms: [{x, y, kind, seen, cleared, doors: 'nesw'}], party: {x, y}, heroes: [color] })
 */
export function dungeonMap(state = {}) {
  const id = uid('u');
  const cols = state.cols ?? 6, rows = state.rows ?? 4, C = 110, G = 26;
  const W = cols * C + (cols + 1) * G, H = rows * C + (rows + 1) * G;
  const rng = seeded(cols * 31 + rows);
  const p = [`<defs>${radial(`${id}bg`, [[0, '#17121a'], [1, '#050406']], { r: '80%' })}${radial(`${id}torch`, [[0, '#ffb35c', 0.35], [1, '#ffb35c', 0]])}${glow(`${id}glow`, 3)}
    <pattern id="${id}stone" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#2a2522"/><path d="M0 0 H22 V22 M0 11 H11 V22" stroke="#171311" stroke-width="2" fill="none"/></pattern>
    <pattern id="${id}fog" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#07060a"/><circle cx="8" cy="9" r="6" fill="#0d0b12"/><circle cx="22" cy="21" r="8" fill="#0b0a10"/></pattern></defs>`];
  p.push(`<rect width="${W}" height="${H}" rx="14" fill="url(#${id}bg)"/>`);
  const at = (x, y) => [G + x * (C + G), G + y * (C + G)];
  const rooms = state.rooms ?? [];
  // Corridors between seen rooms with a door that way.
  for (const r of rooms) {
    if (!r.seen) continue;
    const [x, y] = at(r.x, r.y);
    if (r.doors?.includes('e')) p.push(`<rect x="${x + C - 2}" y="${y + C / 2 - 12}" width="${G + 4}" height="24" fill="url(#${id}stone)" stroke="#0a0807" stroke-width="2"/>`);
    if (r.doors?.includes('s')) p.push(`<rect x="${x + C / 2 - 12}" y="${y + C - 2}" width="24" height="${G + 4}" fill="url(#${id}stone)" stroke="#0a0807" stroke-width="2"/>`);
  }
  for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
    const r = rooms.find(q => q.x === gx && q.y === gy);
    const [x, y] = at(gx, gy);
    if (!r?.seen) {
      p.push(`<rect x="${x}" y="${y}" width="${C}" height="${C}" rx="8" fill="url(#${id}fog)" stroke="#1a1620" stroke-width="2"/>`);
      if (r) p.push(`<text x="${x + C / 2}" y="${y + C / 2 + 10}" text-anchor="middle" font-family="Cinzel, serif" font-size="30" fill="#2c2636">?</text>`);
      continue;
    }
    p.push(`<rect x="${x}" y="${y}" width="${C}" height="${C}" rx="8" fill="url(#${id}stone)" stroke="#0a0807" stroke-width="5"/>`);
    p.push(`<rect x="${x + 4}" y="${y + 4}" width="${C - 8}" height="${C - 8}" rx="6" fill="none" stroke="#4a3f36" stroke-width="1.4"/>`);
    p.push(`<circle cx="${x + 12}" cy="${y + 12}" r="22" fill="url(#${id}torch)"/><circle cx="${x + 12}" cy="${y + 12}" r="2.5" fill="#ffcc6a" filter="url(#${id}glow)"/>`);
    if (r.kind && ROOM_ICON[r.kind]) p.push(`<g opacity="${r.cleared ? 0.3 : 1}"${r.kind === 'boss' ? ` filter="url(#${id}glow)"` : ''}>${ROOM_ICON[r.kind](x + C / 2, y + C / 2 + 4)}</g>`);
    if (r.cleared) p.push(`<path d="M${x + C - 30} ${y + 18} l6 6 l12 -12" stroke="#5be38a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
    for (let i = 0; i < 3; i++) p.push(`<circle cx="${x + 20 + rng() * (C - 40)}" cy="${y + 20 + rng() * (C - 40)}" r="${1 + rng() * 2}" fill="#15110f" opacity=".7"/>`);
  }
  if (state.party) {
    const [x, y] = at(state.party.x, state.party.y);
    const colors = state.heroes ?? ['#d0457f', '#ff5a2a', '#8b5cff'];
    colors.forEach((c, i) => p.push(`<circle cx="${x + 26 + i * 22}" cy="${y + C - 22}" r="10" fill="${c}" stroke="#0a0807" stroke-width="2.4"/><circle cx="${x + 26 + i * 22}" cy="${y + C - 25}" r="3.4" fill="#0a0807" opacity=".55"/>`));
  }
  return svg(`0 0 ${W} ${H}`, p.join(''), { cls: 'dungeon', label: 'Dungeon map' });
}

// ---------------------------------------------------------------------------
// Dice
// ---------------------------------------------------------------------------
export function d20(n = 20, { color = '#b8263a', label = '' } = {}) {
  const id = uid('x');
  const cx = 60, cy = 60, R = 54;
  const outer = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const inner = [0, 1, 2].map(i => { const a = (Math.PI * 2 / 3) * i - Math.PI / 2; return [cx + R * 0.56 * Math.cos(a), cy + R * 0.56 * Math.sin(a) + 6]; });
  const P = pts => pts.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ');
  const facets = [
    [outer[0], inner[0], outer[1]], [outer[1], inner[0], inner[1]], [outer[1], inner[1], outer[2]], [outer[2], inner[1], outer[3]],
    [outer[3], inner[1], inner[2]], [outer[3], inner[2], outer[4]], [outer[4], inner[2], outer[5]], [outer[5], inner[2], inner[0]], [outer[5], inner[0], outer[0]],
  ];
  const tones = [0.25, 0.05, -0.15, -0.35, -0.25, -0.4, -0.2, 0.1, 0.3];
  const body = facets.map((f, i) => `<polygon points="${P(f)}" fill="${shade(color, tones[i])}" stroke="${shade(color, -0.55)}" stroke-width="1"/>`).join('')
    + `<polygon points="${P(inner)}" fill="${shade(color, 0.12)}" stroke="${shade(color, -0.55)}" stroke-width="1"/>`
    + `<text x="${cx}" y="${cy + 15}" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="30" fill="#fff4e0" stroke="${shade(color, -0.6)}" stroke-width=".6">${n}</text>`;
  return svg('0 0 120 120', `<defs>${glow(`${id}g`, 3)}</defs><g${n === 20 ? ` filter="url(#${id}g)"` : ''}>${body}</g>`, { cls: 'die d20', label: label || `d20 showing ${n}` });
}

const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
export function d6(n = 6, { color = '#efe6d2', pip = '#1a1410' } = {}) {
  const id = uid('y');
  const dots = PIPS[n].map(([x, y]) => `<circle cx="${30 + x * 30}" cy="${30 + y * 30}" r="8" fill="${pip}"/>`).join('');
  return svg('0 0 120 120', `<defs>${linear(`${id}f`, [[0, '#fff'], [1, color]])}</defs><rect x="6" y="6" width="108" height="108" rx="22" fill="url(#${id}f)" stroke="${shade(color, -0.45)}" stroke-width="3"/>${dots}`, { cls: 'die d6', label: `d6 showing ${n}` });
}
