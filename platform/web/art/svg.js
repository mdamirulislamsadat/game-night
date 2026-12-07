// Small helpers shared by every art module. Art functions return SVG strings,
// so the same code draws in the browser, in Node tests and in build scripts.
// Created by S.A.D.A.T.

let counter = 0;
// Gradient and filter ids must be unique when many drawings share a page.
export const uid = (p = 'g') => `${p}${(++counter).toString(36)}`;

export function svg(viewBox, body, { cls = '', label = '', ratio = 'xMidYMid meet' } = {}) {
  const a11y = label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="${ratio}" class="art ${cls}"${a11y}>${body}</svg>`;
}

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Deterministic randomness so a drawing looks the same on every device.
export function seeded(seed) {
  let a = typeof seed === 'number' ? seed : [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761), 1779033703);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = c => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export const radial = (id, stops, { cx = '50%', cy = '50%', r = '50%', fx, fy } = {}) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx ? ` fx="${fx}"` : ''}${fy ? ` fy="${fy}"` : ''}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

export const linear = (id, stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;

// A soft glow filter for lit edges, eyes and magic.
export const glow = (id, blur = 3) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

// Film grain, so flat fills read as painted rather than clip-art.
export const grain = (id, opacity = 0.18) =>
  `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 ${opacity}"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>`;

// Floating embers or dust motes.
export function motes(rng, n, { x = 0, y = 0, w = 100, h = 100, r = [0.6, 2], color = '#ffb35c', opacity = [0.25, 0.9] } = {}) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const rr = r[0] + rng() * (r[1] - r[0]);
    out += `<circle cx="${(x + rng() * w).toFixed(1)}" cy="${(y + rng() * h).toFixed(1)}" r="${rr.toFixed(2)}" fill="${color}" opacity="${(opacity[0] + rng() * (opacity[1] - opacity[0])).toFixed(2)}"/>`;
  }
  return out;
}
