// SONARGAON's board: the Bengal delta as a tilted toy diorama. Hex fields
// are inked prisms; a trade route of ports and river ghats rings the land.
// Returns the SVG plus the geometry, so a page can animate boats and payouts.
// Created by S.A.D.A.T.
import { svg, shade, seeded, esc } from './svg.js';
import { INK } from './toon.js';

export const FIELDS = {
  paddy: { name: 'Paddy', res: 'Rice', top: '#86c64e', side: '#4f8a2e' },
  jute: { name: 'Jute', res: 'Jute', top: '#d8b545', side: '#9a7a22' },
  fish: { name: 'Fish pond', res: 'Fish', top: '#43a9cf', side: '#256f8d' },
  kiln: { name: 'Brick kiln', res: 'Bricks', top: '#cf6a42', side: '#8c3d22' },
  tea: { name: 'Tea garden', res: 'Tea', top: '#36905e', side: '#1f5c3b' },
  mangrove: { name: 'Sundarbans', res: null, top: '#2f5e40', side: '#1a3a27' },
};

export const HEXES = [[0, 0], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [2, -2], [2, -1], [2, 0], [1, 1], [0, 2], [-1, 2], [-2, 2], [-2, 1], [-2, 0], [-1, -1], [0, -2], [1, -2]];

export const ROUTE = [
  { k: 'start', name: 'Sonargaon' }, { k: 'port', name: 'Narayanganj' }, { k: 'omen', name: 'Omen' }, { k: 'port', name: 'Chandpur' }, { k: 'signal', name: 'Signal' },
  { k: 'port', name: 'Barishal' }, { k: 'pirate', name: 'Harmad' }, { k: 'port', name: 'Bhola' }, { k: 'market', name: 'Haat' }, { k: 'port', name: 'Mongla' },
  { k: 'signal', name: 'Signal' }, { k: 'port', name: 'Khulna' }, { k: 'omen', name: 'Omen' }, { k: 'port', name: "Cox's Bazar" }, { k: 'pirate', name: 'Harmad' },
  { k: 'port', name: 'Chattogram' }, { k: 'market', name: 'Haat' }, { k: 'port', name: 'Teknaf' }, { k: 'signal', name: 'Signal' }, { k: 'port', name: 'Saint Martin' },
];

export function defaultFields(seed = 5) {
  const rng = seeded(seed);
  const kinds = ['paddy', 'paddy', 'paddy', 'paddy', 'jute', 'jute', 'jute', 'jute', 'fish', 'fish', 'fish', 'kiln', 'kiln', 'kiln', 'tea', 'tea', 'tea', 'tea'];
  const nums = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  sh(kinds); sh(nums);
  return [{ kind: 'mangrove' }, ...kinds.map((k, i) => ({ kind: k, n: nums[i] }))];
}

const W = 760, H = 560, S = 58, SQ = 0.6, DEPTH = 18, CX = W / 2, CY = H / 2 - 4;
const hexCentre = ([q, r]) => [CX + S * Math.sqrt(3) * (q + r / 2), CY + S * 1.5 * r * SQ];
const corner = (x, y, i) => { const a = (Math.PI / 180) * (60 * i - 90); return [x + S * Math.cos(a), y + S * Math.sin(a) * SQ]; };
const P = pts => pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');

function marks(kind, x, y, rng) {
  const ink = `stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  if (kind === 'paddy') {
    let o = '';
    for (let i = -2; i <= 2; i++) o += `<path d="M${x - 30} ${y + i * 6 - 4} L${x + 30} ${y + i * 6 - 4}" stroke="#5f9e36" stroke-width="2.4"/>`;
    for (let i = 0; i < 7; i++) { const px = x - 24 + i * 8, py = y - 10 + (i % 2) * 8; o += `<path d="M${px} ${py} l-2 -6 M${px} ${py} l2 -6 M${px} ${py} l0 -7" stroke="#2f6a1e" stroke-width="1.6" stroke-linecap="round"/>`; }
    return o;
  }
  if (kind === 'jute') {
    let o = '';
    for (let i = 0; i < 9; i++) { const px = x - 26 + i * 6.5, h = 14 + (i % 3) * 3; o += `<path d="M${px} ${y + 6} L${px} ${y + 6 - h}" stroke="#7a6a1a" stroke-width="2"/><circle cx="${px}" cy="${y + 6 - h}" r="2.4" fill="#6f9a2a" stroke="${INK}" stroke-width="1"/>`; }
    return o;
  }
  if (kind === 'fish') return `<ellipse cx="${x}" cy="${y - 2}" rx="30" ry="12" fill="#5cc3e6" stroke="${INK}" stroke-width="2"/><path d="M${x - 10} ${y - 2} q8 -7 16 0 q-8 7 -16 0 Z M${x + 6} ${y - 2} l6 -4 l0 8 Z" fill="#e8f6ff" ${ink}/>`;
  if (kind === 'kiln') return `<path d="M${x - 8} ${y + 4} L${x - 6} ${y - 30} L${x + 6} ${y - 30} L${x + 8} ${y + 4} Z" fill="#9a4528" ${ink}/><path d="M${x - 6} ${y - 22} L${x + 6} ${y - 22} M${x - 7} ${y - 12} L${x + 7} ${y - 12}" stroke="${INK}" stroke-width="1.4"/><circle class="smoke" cx="${x + 4}" cy="${y - 38}" r="6" fill="#d8d2cc" ${ink}/><circle class="smoke s2" cx="${x + 12}" cy="${y - 47}" r="4.5" fill="#d8d2cc" ${ink}/>${[0, 1, 2].map(i => `<rect x="${x - 26 + i * 9}" y="${y + 2}" width="7" height="4" fill="#e08a5c" stroke="${INK}" stroke-width="1"/>`).join('')}`;
  if (kind === 'tea') {
    let o = '';
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) { const px = x - 22 + i * 15 + (row % 2) * 6, py = y - 12 + row * 9; o += `<ellipse cx="${px}" cy="${py}" rx="7" ry="4.5" fill="#4fb57a" stroke="${INK}" stroke-width="1.6"/>`; }
    return o;
  }
  if (kind === 'mangrove') {
    let o = '';
    for (let i = 0; i < 4; i++) {
      const px = x - 24 + i * 16, py = y + 2 - (i % 2) * 6;
      o += `<path d="M${px - 6} ${py + 6} Q${px} ${py - 4} ${px + 6} ${py + 6} M${px} ${py} L${px} ${py - 12}" stroke="${INK}" stroke-width="1.8" fill="none"/><ellipse cx="${px}" cy="${py - 16}" rx="9" ry="7" fill="#3f8a52" stroke="${INK}" stroke-width="1.8"/>`;
    }
    return o;
  }
  return '';
}

function token(n, x, y) {
  const hot = n === 6 || n === 8;
  const pips = 6 - Math.abs(7 - n);
  return `<g class="num" data-n="${n}"><ellipse cx="${x}" cy="${y + 3}" rx="15" ry="9" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="#f6ecd2" stroke="${INK}" stroke-width="2.2"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="14" fill="${hot ? '#c0262c' : INK}">${n}</text>${Array.from({ length: pips }, (_, i) => `<circle cx="${x + (i - (pips - 1) / 2) * 3}" cy="${y + 6.6}" r=".9" fill="${hot ? '#c0262c' : INK}"/>`).join('')}</g>`;
}

export function hut(x, y, color, { city = false, cls = '', wall = false } = {}) {
  const w = city ? 15 : 11;
  const bank = wall ? `<path d="M${x - w - 10} ${y + 8} L${x + w + 10} ${y + 8} L${x + w + 10} ${y + 1} L${x - w - 10} ${y + 1} Z" fill="#cf6a42" stroke="${INK}" stroke-width="2"/><path d="M${x - w - 2} ${y + 1} L${x - w - 2} ${y + 8} M${x} ${y + 1} L${x} ${y + 8} M${x + w + 2} ${y + 1} L${x + w + 2} ${y + 8} M${x - w - 10} ${y + 4.5} L${x + w + 10} ${y + 4.5}" stroke="${INK}" stroke-width="1.2"/>` : '';
  return `<g class="hut ${cls}">${bank}<path d="M${x - w} ${y} L${x - w} ${y - 10} L${x + w} ${y - 10} L${x + w} ${y} Z" fill="#f1e4c8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M${x - 3} ${y} L${x - 3} ${y - 6} L${x + 3} ${y - 6} L${x + 3} ${y} Z" fill="${INK}"/><path d="M${x - w - 4} ${y - 9} L${x - w + 4} ${y - 22} L${x + w - 4} ${y - 22} L${x + w + 4} ${y - 9} Z" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${city ? `<path d="M${x + 4} ${y - 22} L${x + 4} ${y - 32} L${x + 12} ${y - 32} L${x + 12} ${y - 20}" fill="${shade(color, -0.2)}" stroke="${INK}" stroke-width="2"/>` : ''}</g>`;
}

export function boat(color) {
  return `<g class="boat"><path d="M-16 0 Q0 9 16 0 L12 -4 L-12 -4 Z" fill="${color}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-1 -4 L-1 -26 L12 -8 Z" fill="#f6ecd2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-1 -26 L-1 -4" stroke="${INK}" stroke-width="2"/></g>`;
}

const ICON = {
  start: '<path d="M-7 4 L-7 -8 L7 -2 L-7 4" fill="#ffd36b" stroke="#1d1722" stroke-width="1.8" stroke-linejoin="round"/>',
  port: '<path d="M0 -9 L0 6 M-6 1 Q0 9 6 1 M-4 -6 L4 -6" stroke="#1d1722" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  omen: '<path d="M0 -9 L8 6 L-8 6 Z" fill="#c9a6ff" stroke="#1d1722" stroke-width="1.8" stroke-linejoin="round"/><circle cx="0" cy="2" r="1.8" fill="#1d1722"/>',
  signal: '<path d="M-5 8 L-5 -9 M-5 -9 L7 -5 L-5 -1" stroke="#1d1722" stroke-width="2" fill="#ff5a4a" stroke-linejoin="round"/>',
  pirate: '<circle cx="0" cy="-1" r="7" fill="#f6ecd2" stroke="#1d1722" stroke-width="1.8"/><circle cx="-2.5" cy="-2" r="1.6" fill="#1d1722"/><circle cx="2.5" cy="-2" r="1.6" fill="#1d1722"/><path d="M-6 8 L6 4 M-6 4 L6 8" stroke="#1d1722" stroke-width="1.8"/>',
  market: '<path d="M-8 -2 L8 -2 L6 7 L-6 7 Z M-5 -2 Q0 -10 5 -2" fill="#7fe0a8" stroke="#1d1722" stroke-width="1.8" stroke-linejoin="round"/>',
};

/**
 * deltaBoard({ fields, huts: [{hex, corner, color, city}], owners: {space: color},
 *              boats: [{at, color}], tiger: hexIndex })
 * Returns { svg, hexes: [{x, y, n, kind}], spaces: [{x, y, ...}] }
 */
export function deltaBoard(state = {}) {
  const fields = state.fields ?? defaultFields();
  const rng = seeded(9);
  const o = [];
  o.push(`<rect width="${W}" height="${H}" fill="#2a7a9a"/>`);
  o.push(`<ellipse cx="${CX}" cy="${CY + 22}" rx="${W * 0.47}" ry="${H * 0.44}" fill="#3a92b0"/>`);
  for (let i = 0; i < 34; i++) { const x = rng() * W, y = rng() * H; o.push(`<path d="M${x} ${y} q6 -4 12 0 t12 0" stroke="#bfe8f5" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>`); }

  // The route: an oval ring of river ghats around the land.
  const spaces = ROUTE.map((sp, i) => {
    const a = Math.PI / 2 + (i / ROUTE.length) * Math.PI * 2;
    return { ...sp, i, x: CX + Math.cos(a) * W * 0.44, y: CY + 18 + Math.sin(a) * H * 0.41 };
  });
  o.push(`<ellipse cx="${CX}" cy="${CY + 18}" rx="${W * 0.44}" ry="${H * 0.41}" fill="none" stroke="#f6ecd2" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".7"/>`);
  for (const sp of spaces) {
    const owner = state.owners?.[sp.i];
    o.push(`<g class="space" data-space="${sp.i}" transform="translate(${sp.x.toFixed(1)} ${sp.y.toFixed(1)})">
      <path d="M-30 4 L-24 14 L24 14 L30 4 Z" fill="${INK}"/>
      <path d="M-30 -10 L30 -10 L30 4 L-30 4 Z" fill="${owner ?? (sp.k === 'start' ? '#ffd36b' : '#f6ecd2')}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <g transform="translate(-18 -3) scale(.85)">${ICON[sp.k]}</g>
      <text x="7" y="0.5" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="${sp.name.length > 9 ? 6.6 : 7.6}" fill="${INK}">${esc(sp.name)}</text></g>`);
  }

  // Fields, back to front so nearer prisms overlap farther ones.
  const hexes = HEXES.map((h, i) => { const [x, y] = hexCentre(h); return { i, x, y, ...fields[i] }; });
  for (const hx of [...hexes].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const F = FIELDS[hx.kind];
    const c = [0, 1, 2, 3, 4, 5].map(k => corner(hx.x, hx.y, k));
    const down = ([px, py]) => [px, py + DEPTH];
    o.push(`<g class="field" data-hex="${hx.i}" data-n="${hx.n ?? ''}">`);
    o.push(`<polygon points="${P([c[1], c[2], down(c[2]), down(c[1])])}" fill="${shade(F.side, -0.15)}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
    o.push(`<polygon points="${P([c[2], c[3], down(c[3]), down(c[2])])}" fill="${F.side}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
    o.push(`<polygon points="${P([c[3], c[4], down(c[4]), down(c[3])])}" fill="${shade(F.side, 0.08)}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
    o.push(`<polygon class="top" points="${P(c)}" fill="${F.top}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
    o.push(`<polygon points="${P(c.map(([px, py]) => [hx.x + (px - hx.x) * 0.86, hx.y + (py - hx.y) * 0.86]))}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`);
    o.push(marks(hx.kind, hx.x, hx.y - 4, rng));
    if (hx.n) o.push(token(hx.n, hx.x, hx.y + 18));
    o.push(`</g>`);
  }
  if (state.tiger != null) {
    const t = hexes[state.tiger];
    o.push(`<g class="tiger" transform="translate(${t.x + 22} ${t.y - 6})"><ellipse cx="0" cy="14" rx="14" ry="5" fill="#000" opacity=".3"/><path d="M-12 12 C-14 -2 -8 -12 0 -12 C8 -12 14 -2 12 12 Z" fill="#f08a24" stroke="${INK}" stroke-width="2.2"/><path d="M-10 -8 L-12 -16 L-5 -11 M10 -8 L12 -16 L5 -11" fill="#f08a24" stroke="${INK}" stroke-width="2"/><path d="M-9 0 L-4 2 M9 0 L4 2 M-8 6 L-3 6 M8 6 L3 6 M0 -12 L0 -6" stroke="${INK}" stroke-width="2"/><circle cx="-4" cy="-4" r="1.8" fill="${INK}"/><circle cx="4" cy="-4" r="1.8" fill="${INK}"/><path d="M-3 4 Q0 7 3 4" stroke="${INK}" stroke-width="1.6" fill="none"/></g>`);
  }
  const vertex = (hexI, k) => corner(hexes[hexI].x, hexes[hexI].y, k);
  for (const h of state.huts ?? []) {
    const [x, y] = vertex(h.hex, h.corner);
    o.push(hut(x, y, h.color, { city: h.city, wall: h.wall, cls: `owner-${h.owner ?? ''}` }));
  }
  for (const b of state.boats ?? []) {
    const sp = spaces[b.at];
    o.push(`<g class="boat-token" data-owner="${b.owner ?? ''}" transform="translate(${sp.x.toFixed(1)} ${(sp.y - 16).toFixed(1)})">${boat(b.color)}</g>`);
  }
  return {
    svg: svg(`0 0 ${W} ${H}`, o.join(''), { cls: 'delta', label: state.label ?? 'The Bengal delta board' }),
    hexes: hexes.map(({ i, x, y, n, kind }) => ({ i, x, y, n, kind })),
    spaces: spaces.map(({ i, x, y, k, name }) => ({ i, x, y, k, name })),
    vertex,
  };
}
