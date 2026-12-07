// NOUJUDDHO's fleet, seen from above, and the ocean grid they fight on.
// Created by S.A.D.A.T.
import { uid, svg, radial, linear, glow, seeded } from './svg.js';

export const FLEET = {
  dreadnought: { len: 5, name: 'Dreadnought' },
  carrier: { len: 4, name: 'Carrier' },
  cruiser: { len: 3, name: 'Cruiser' },
  submarine: { len: 3, name: 'Submarine' },
  corvette: { len: 2, name: 'Corvette' },
};

// Draws one ship pointing right, in a box len*C wide and C tall, at (x, y).
function hull(kind, x, y, C, id, { sunk = false } = {}) {
  const L = FLEET[kind].len * C;
  const h = C * 0.78, top = y + (C - h) / 2, mid = y + C / 2;
  const steel = sunk ? `url(#${id}wreck)` : `url(#${id}steel)`;
  const deck = sunk ? '#2a2420' : '#6f7d88';
  const p = [];
  if (kind === 'submarine') {
    p.push(`<path d="M${x + 4} ${mid} C${x + 4} ${top + 4} ${x + 18} ${top + 6} ${x + 30} ${top + 6} L${x + L - 26} ${top + 6} C${x + L - 8} ${top + 6} ${x + L - 2} ${mid - 4} ${x + L - 2} ${mid} C${x + L - 2} ${mid + 4} ${x + L - 8} ${top + h - 6} ${x + L - 26} ${top + h - 6} L${x + 30} ${top + h - 6} C${x + 18} ${top + h - 6} ${x + 4} ${top + h - 4} ${x + 4} ${mid} Z" fill="${sunk ? steel : '#1e2a33'}" stroke="#0b1116" stroke-width="1.2"/>`);
    p.push(`<rect x="${x + L * 0.45}" y="${mid - 6}" width="${C * 0.7}" height="12" rx="6" fill="#2d3b46" stroke="#0b1116"/>`);
    p.push(`<line x1="${x + L * 0.45 + 6}" y1="${mid}" x2="${x + L * 0.45 + C * 0.7 + 10}" y2="${mid}" stroke="#9fb1bf" stroke-width="1.4"/>`);
    p.push(`<path d="M${x + 4} ${mid} L${x - 6} ${mid - 7} L${x - 6} ${mid + 7} Z" fill="#1e2a33"/>`);
    return p.join('');
  }
  // Surface ships: pointed bow at the right, square stern at the left.
  p.push(`<path d="M${x + 3} ${top + 4} Q${x + 3} ${top} ${x + 8} ${top} L${x + L - C * 0.9} ${top} C${x + L - C * 0.35} ${top} ${x + L - 4} ${mid - 3} ${x + L - 1} ${mid} C${x + L - 4} ${mid + 3} ${x + L - C * 0.35} ${top + h} ${x + L - C * 0.9} ${top + h} L${x + 8} ${top + h} Q${x + 3} ${top + h} ${x + 3} ${top + h - 4} Z" fill="${steel}" stroke="#0d1217" stroke-width="1.3"/>`);
  p.push(`<path d="M${x + 9} ${top + 5} L${x + L - C * 0.95} ${top + 5} C${x + L - C * 0.5} ${top + 5} ${x + L - 12} ${mid - 2} ${x + L - 10} ${mid} C${x + L - 12} ${mid + 2} ${x + L - C * 0.5} ${top + h - 5} ${x + L - C * 0.95} ${top + h - 5} L${x + 9} ${top + h - 5} Z" fill="${deck}" opacity=".55"/>`);
  const turret = (tx, dir = 1) => `<g><circle cx="${tx}" cy="${mid}" r="${C * 0.2}" fill="#3b4650" stroke="#11171c"/><rect x="${dir > 0 ? tx : tx - C * 0.42}" y="${mid - 3.5}" width="${C * 0.42}" height="2.6" fill="#11171c"/><rect x="${dir > 0 ? tx : tx - C * 0.42}" y="${mid + 0.9}" width="${C * 0.42}" height="2.6" fill="#11171c"/></g>`;
  if (kind === 'carrier') {
    p.push(`<rect x="${x + 8}" y="${top + 3}" width="${L - C * 1.1}" height="${h - 6}" fill="#3a4148"/>`);
    p.push(`<line x1="${x + 12}" y1="${mid}" x2="${x + L - C * 1.2}" y2="${mid}" stroke="#e9e2c9" stroke-width="1.2" stroke-dasharray="6 5"/>`);
    p.push(`<rect x="${x + L * 0.55}" y="${top - 2}" width="${C * 0.55}" height="${C * 0.22}" fill="#56616b" stroke="#11171c"/>`);
    for (let i = 0; i < 3; i++) {
      const px = x + 22 + i * C * 0.75, py = mid - 4;
      p.push(`<path d="M${px} ${py} L${px + 12} ${py + 4} L${px} ${py + 8} L${px + 3} ${py + 4} Z M${px + 4} ${py - 3} L${px + 7} ${py + 4} L${px + 4} ${py + 11} Z" fill="#b7c2cb"/>`);
    }
  } else {
    const towers = { dreadnought: [0.1, 0.32, 0.7, 0.84], cruiser: [0.15, 0.72], corvette: [0.66] }[kind] ?? [];
    towers.forEach(f => p.push(turret(x + L * f, f > 0.5 ? 1 : -1)));
    const bx = x + L * (kind === 'corvette' ? 0.28 : 0.45);
    p.push(`<rect x="${bx}" y="${mid - C * 0.2}" width="${C * (kind === 'dreadnought' ? 0.9 : 0.6)}" height="${C * 0.4}" rx="3" fill="#56616b" stroke="#11171c"/>`);
    p.push(`<circle cx="${bx + C * 0.18}" cy="${mid}" r="${C * 0.1}" fill="#1a1f24"/>`);
  }
  if (!sunk) p.push(`<path d="M${x + 3} ${top + 6} L${x - C * 0.5} ${top - 2} M${x + 3} ${top + h - 6} L${x - C * 0.5} ${top + h + 2}" stroke="#d8f1ff" stroke-opacity=".35" stroke-width="2"/>`);
  return p.join('');
}

function fire(x, y, C, id, rng) {
  const s = C * 0.5;
  return `<g filter="url(#${id}glow)"><circle cx="${x}" cy="${y}" r="${s * 0.75}" fill="url(#${id}fire)"/>
    <path d="M${x - s * 0.35} ${y + s * 0.2} Q${x - s * 0.2} ${y - s * 0.9} ${x + (rng() - 0.5) * 4} ${y - s * 1.1} Q${x + s * 0.25} ${y - s * 0.6} ${x + s * 0.35} ${y + s * 0.2} Z" fill="#ffd36b"/></g>
    <circle cx="${x + 3}" cy="${y - s * 1.2}" r="${s * 0.45}" fill="#1b1b1f" opacity=".55"/><circle cx="${x + 7}" cy="${y - s * 1.6}" r="${s * 0.35}" fill="#1b1b1f" opacity=".35"/>`;
}

const splash = (x, y, C) => `<circle cx="${x}" cy="${y}" r="${C * 0.3}" fill="none" stroke="#e6f6ff" stroke-opacity=".75" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${C * 0.14}" fill="#e6f6ff" opacity=".85"/>`;

/**
 * oceanGrid({ size, ships: [{kind, x, y, dir:'h'|'v', sunk}], shots: [{x, y, hit}],
 *             showShips, sonar: {x, y}, cell })
 */
export function oceanGrid({ size = 10, ships = [], shots = [], showShips = true, sonar = null, cell = 40, label = 'Ocean grid' } = {}) {
  const id = uid('o');
  const C = cell, pad = C * 0.7, W = pad + size * C + 6;
  const rng = seeded(size * 13 + shots.length);
  const p = [`<defs>
    ${radial(`${id}sea`, [[0, '#123a4f'], [1, '#06141d']], { cx: '40%', cy: '35%', r: '80%' })}
    ${linear(`${id}steel`, [[0, '#8d9aa5'], [0.5, '#5d6a75'], [1, '#36414b']])}
    ${linear(`${id}wreck`, [[0, '#4a3a30'], [1, '#1c1512']])}
    ${radial(`${id}fire`, [[0, '#fff2b0'], [0.4, '#ff8a2a'], [1, '#c8261b', 0]])}
    ${radial(`${id}ping`, [[0, '#5dffb0', 0.35], [1, '#5dffb0', 0]])}
    ${glow(`${id}glow`, 2.2)}
    <pattern id="${id}waves" width="${C}" height="${C / 2}" patternUnits="userSpaceOnUse"><path d="M0 ${C / 4} Q${C / 4} ${C / 8} ${C / 2} ${C / 4} T${C} ${C / 4}" stroke="#9fd8ff" stroke-opacity=".07" fill="none"/></pattern>
  </defs>`];
  p.push(`<rect x="${pad}" y="${pad}" width="${size * C}" height="${size * C}" rx="6" fill="url(#${id}sea)"/><rect x="${pad}" y="${pad}" width="${size * C}" height="${size * C}" fill="url(#${id}waves)"/>`);
  for (let i = 0; i <= size; i++) {
    p.push(`<line x1="${pad + i * C}" y1="${pad}" x2="${pad + i * C}" y2="${pad + size * C}" stroke="#7fd4ff" stroke-opacity=".14"/><line x1="${pad}" y1="${pad + i * C}" x2="${pad + size * C}" y2="${pad + i * C}" stroke="#7fd4ff" stroke-opacity=".14"/>`);
  }
  for (let i = 0; i < size; i++) {
    p.push(`<text x="${pad + i * C + C / 2}" y="${pad - 8}" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="${C * 0.42}" fill="#8fc7e6">${'ABCDEFGHIJKL'[i]}</text>`);
    p.push(`<text x="${pad - 10}" y="${pad + i * C + C * 0.64}" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="${C * 0.42}" fill="#8fc7e6">${i + 1}</text>`);
  }
  if (sonar) p.push(`<circle cx="${pad + (sonar.x + 0.5) * C}" cy="${pad + (sonar.y + 0.5) * C}" r="${C * 1.6}" fill="url(#${id}ping)"/><circle cx="${pad + (sonar.x + 0.5) * C}" cy="${pad + (sonar.y + 0.5) * C}" r="${C * 1.5}" fill="none" stroke="#5dffb0" stroke-opacity=".6" stroke-dasharray="4 4"/>`);
  if (showShips) for (const s of ships) {
    const len = FLEET[s.kind].len;
    const x = pad + s.x * C, y = pad + s.y * C;
    const body = hull(s.kind, x, y, C, id, { sunk: s.sunk });
    p.push(s.dir === 'v' ? `<g transform="rotate(90 ${x + C / 2} ${y + C / 2})">${body}</g>` : body);
    void len;
  }
  for (const s of shots) {
    const cx = pad + (s.x + 0.5) * C, cy = pad + (s.y + 0.5) * C;
    p.push(s.hit ? fire(cx, cy, C, id, rng) : splash(cx, cy, C));
  }
  return svg(`0 0 ${W} ${W}`, p.join(''), { cls: 'ocean', label });
}

// One ship on its own, for the fleet roster and the rules.
export function shipArt(kind, { cell = 40, sunk = false } = {}) {
  const id = uid('s');
  const L = FLEET[kind].len * cell;
  return svg(`-12 -4 ${L + 16} ${cell + 8}`, `<defs>${linear(`${id}steel`, [[0, '#8d9aa5'], [0.5, '#5d6a75'], [1, '#36414b']])}${linear(`${id}wreck`, [[0, '#4a3a30'], [1, '#1c1512']])}</defs>${hull(kind, 0, 0, cell, id, { sunk })}`, { cls: 'ship', label: FLEET[kind].name });
}
