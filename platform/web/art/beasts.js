// BONRAJ's creatures: front-on, symmetrical, lit by their element.
// Created by S.A.D.A.T.
import { uid, svg, radial, linear, motes } from './svg.js';
import { stage, rim } from './heroes.js';

export const ELEMENTS = {
  ember: { light: '#ff6a1f', glow: '#ffd36b', label: 'Ember' },
  tide: { light: '#1fa8ff', glow: '#9ff0ff', label: 'Tide' },
  storm: { light: '#7a7dff', glow: '#d8f3ff', label: 'Storm' },
  grave: { light: '#3fe07a', glow: '#c9ffd6', label: 'Grave' },
  stone: { light: '#c98a4a', glow: '#ffe1b0', label: 'Stone' },
};

const mirror = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${(300 - Number(x)).toFixed(1).replace(/\.0$/, '')} ${y}`);
const both = d => `${d} ${mirror(d)}`;

function flames(id, cx, cy, n, size, color, glowC) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32;
    const x = cx + Math.cos(a) * size * 0.9, y = cy + Math.sin(a) * size * 0.9;
    const h = size * (0.7 + ((i * 37) % 10) / 22);
    const tip = [x + Math.cos(a) * h, y + Math.sin(a) * h];
    out += `<path d="M${(x - 9).toFixed(1)} ${y.toFixed(1)} Q${(x - 4).toFixed(1)} ${(y - h * 0.5).toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)} Q${(x + 4).toFixed(1)} ${(y - h * 0.5).toFixed(1)} ${(x + 9).toFixed(1)} ${y.toFixed(1)} Z" fill="url(#${id}flame)"/>`;
  }
  return `<g filter="url(#${id}glow)" opacity=".95">${out}</g>`;
}

const FIGURES = {
  emberwolf(id, E) {
    const head = 'M150 44 C126 44 108 56 100 78 C92 100 93 120 104 138 L124 170 C132 184 142 196 150 200 C158 196 168 184 176 170 L196 138 C207 120 208 100 200 78 C192 56 174 44 150 44 Z';
    return `${flames(id, 150, 70, 9, 40, E.light, E.glow)}
      ${rim('M60 262 C66 220 104 194 150 198 C196 194 234 220 240 262 Z', E.light, 2)}
      ${rim(both('M108 76 L90 14 L136 58 Z'), E.light, 1.8)}
      <path d="${both('M106 66 L96 30 L126 60 Z')}" fill="#2a0d04"/>
      ${rim(both('M102 112 L72 120 L94 132 L68 146 L98 150 L80 170 L114 162 L104 180 L130 172'), E.light, 1.4, 0.5)}
      ${rim(head, E.light, 2.2)}
      <path d="M150 98 C141 112 137 140 141 168 L150 190 L159 168 C163 140 159 112 150 98 Z" fill="#14100e"/>
      <ellipse cx="150" cy="188" rx="11" ry="7" fill="#000"/><ellipse cx="146" cy="186" rx="3" ry="1.6" fill="#fff" opacity=".25"/>
      <g filter="url(#${id}bigglow)"><path d="${both('M116 104 L142 112 L132 121 Z')}" fill="${E.glow}"/></g>
      <path d="${both('M120 108 L138 113 L131 118 Z')}" fill="#fff8e0"/>
      <path d="${both('M136 200 L140 214 L144 202 M150 206')}" stroke="#efe6d2" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  },
  stormraptor(id, E) {
    let bolts = '';
    for (const [x1, y1, x2, y2] of [[24, 66, 82, 26], [276, 66, 218, 26], [40, 150, 18, 210], [260, 150, 282, 210]]) {
      const mx = (x1 + x2) / 2 + 8, my = (y1 + y2) / 2 - 6;
      bolts += `<path d="M${x1} ${y1} L${mx} ${my} L${mx - 10} ${my + 6} L${x2} ${y2}" stroke="${E.glow}" stroke-width="1.6" fill="none"/>`;
    }
    return `${rim(both('M138 112 C108 78 64 56 14 52 L36 72 L12 80 L40 94 L16 106 L46 114 L26 130 L60 132 L44 148 L84 142 L104 158 L124 150 Z'), E.light, 1.8)}
      ${rim(both('M120 118 C96 104 72 98 46 100 L64 110 L50 118 L76 120 L64 130 L96 128'), E.light, 1, 0.35)}
      ${rim('M150 60 C134 60 124 76 124 100 C124 140 132 186 150 232 C168 186 176 140 176 100 C176 76 166 60 150 60 Z', E.light, 2)}
      ${rim(both('M138 226 L128 262 L146 236 Z'), E.light, 1.2)}
      <path d="M150 96 L141 112 L150 128 L159 112 Z" fill="#d8c27a"/><path d="M150 112 L150 128" stroke="#5c4a1a" stroke-width="1.2"/>
      <g filter="url(#${id}bigglow)"><path d="${both('M130 88 L145 94 L136 99 Z')}" fill="${E.glow}"/></g>
      <path d="${both('M134 70 L120 50 L142 64 Z')}" fill="#0a0a10" stroke="${E.light}" stroke-opacity=".5"/>
      <g filter="url(#${id}glow)">${bolts}</g>`;
  },
};

export const BEAST_KINDS = { emberwolf: 'ember', stormraptor: 'storm' };

export function beast(kind, { label = '' } = {}) {
  const id = uid('b');
  const E = ELEMENTS[BEAST_KINDS[kind] ?? 'ember'];
  const s = stage(id, E.light, { mood: '#0b0808' });
  const defs = `${s.defs}${linear(`${id}flame`, [[0, E.glow], [0.5, E.light], [1, E.light, 0]], { x1: 0, y1: 1, x2: 0, y2: 0 })}`;
  const dust = motes(s.rng, 34, { x: 10, y: 10, w: 280, h: 240, color: E.glow, opacity: [0.15, 0.8], r: [0.5, 2] });
  return svg('0 0 300 260', `<defs>${defs}</defs>${s.back}${dust}${FIGURES[kind](id, E)}${s.front}${s.vignette}`, { cls: `hero-art beast-${kind}`, label, ratio: 'xMidYMid slice' });
}
