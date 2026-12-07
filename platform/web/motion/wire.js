// WIRED INK effects: the board behaves like a live circuit diagram.
// Current charges along ink wires and pulses travel on them, goods ride the
// wires, plugs snap into sockets with a spark, knife switches close, gauge
// needles swing with a little overshoot, digits roll like an odometer and
// technical callouts draw themselves in. Works on inline SVG plus HTML labels.
// Needs motion.css. Created by S.A.D.A.T.
import { sfx } from '../fx.js';

export const sleep = ms => new Promise(r => setTimeout(r, ms));
const NS = 'http://www.w3.org/2000/svg';
export const INK = { ink: '#1d1722', teal: '#13867f', amber: '#f0a23a', red: '#d9483b', paper: '#fbf5e8', green: '#2f8f4e' };
export const svgEl = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
};
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const tween = (ms, fn, e = ease) => new Promise(done => {
  const t0 = performance.now();
  const f = now => { const t = Math.min(1, (now - t0) / ms); fn(e(t)); t < 1 ? requestAnimationFrame(f) : done(); };
  requestAnimationFrame(f);
});

/** Draw a path, line or shape in as if inked by hand. */
export function drawIn(el, { ms = 600, delay = 0 } = {}) {
  const L = el.getTotalLength();
  el.style.strokeDasharray = `${L} ${L}`;
  return el.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' }).finished
    .then(() => { el.style.strokeDasharray = ''; });
}

/**
 * Send current down a wire: a teal charge spreads from start to end, then
 * bright pulses race along it. The wire stays lit (class "live") until unlit().
 */
export async function flow(path, { ms = 700, pulses = 3, color = INK.teal, reverse = false, sound = true } = {}) {
  const svg = path.ownerSVGElement;
  const d = path.getAttribute('d'), L = path.getTotalLength();
  const live = svgEl('path', { d, class: 'wi-live', stroke: color }, svg);
  path.after(live);
  path.classList.add('live');
  live.style.strokeDasharray = `${L} ${L}`;
  if (sound) sfx.hum();
  await live.animate([{ strokeDashoffset: reverse ? -L : L }, { strokeDashoffset: 0 }], { duration: ms * 0.55, easing: 'ease-in', fill: 'forwards' }).finished;
  live.style.strokeDasharray = '';
  live.getAnimations().forEach(a => a.cancel());
  path._live = live;
  const dots = Array.from({ length: pulses }, () => svgEl('circle', { r: 4, class: 'wi-pulse' }, svg));
  await tween(ms, t => dots.forEach((c, i) => {
    const k = Math.max(0, Math.min(1, t * 1.6 - i * 0.3)), p = path.getPointAtLength((reverse ? 1 - k : k) * L);
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.style.opacity = k > 0 && k < 1 ? 1 : 0;
  }), t => t);
  dots.forEach(c => c.remove());
}
export const unlit = path => { path._live?.remove(); path._live = null; path.classList.remove('live'); };

/** Move a <g> along a wire (a sack of rice, a coin, a boat). */
export function ride(path, g, { ms = 900, reverse = false, turn = false } = {}) {
  const L = path.getTotalLength();
  return tween(ms, t => {
    const k = reverse ? 1 - t : t, p = path.getPointAtLength(k * L);
    let rot = '';
    if (turn) { const q = path.getPointAtLength(Math.min(L, k * L + 1)); rot = ` rotate(${Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI})`; }
    g.setAttribute('transform', `translate(${p.x} ${p.y})${rot}`);
  });
}

/** Ink spark: short strokes flying out of a point, plus a flash ring. */
export function spark(svg, x, y, { n = 9, r = 22, color = INK.amber } = {}) {
  sfx.zap();
  const g = svgEl('g', { class: 'wi-spark' }, svg);
  const ring = svgEl('circle', { cx: x, cy: y, r: 4, fill: 'none', stroke: color, 'stroke-width': 3 }, g);
  const lines = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, l = svgEl('line', { x1: x, y1: y, x2: x, y2: y, stroke: i % 2 ? INK.ink : color, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    return { l, a, k: 0.7 + Math.random() * 0.5 };
  });
  return tween(420, t => {
    ring.setAttribute('r', 4 + t * r); ring.style.opacity = 1 - t;
    for (const { l, a, k } of lines) {
      const r0 = r * k * (0.3 + t * 0.8), r1 = r * k * (0.3 + t * 0.8) + 9 * (1 - t);
      l.setAttribute('x1', x + Math.cos(a) * r0); l.setAttribute('y1', y + Math.sin(a) * r0);
      l.setAttribute('x2', x + Math.cos(a) * r1); l.setAttribute('y2', y + Math.sin(a) * r1);
      l.style.opacity = 1 - t * t;
    }
  }, t => 1 - (1 - t) ** 3).then(() => g.remove());
}

/** Slide something to a new spot with a springy overshoot (a plug into its socket). */
export function snapTo(el, dx, dy, { ms = 520 } = {}) {
  return el.animate([
    { transform: 'translate(0, 0)' },
    { transform: `translate(${dx * 1.06}px, ${dy * 1.06}px)`, offset: 0.7 },
    { transform: `translate(${dx * 0.98}px, ${dy * 0.98}px)`, offset: 0.85 },
    { transform: `translate(${dx}px, ${dy}px)` },
  ], { duration: ms, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished;
}

/** Rotate a lever, needle or dial to an angle with a mechanical wobble. */
export function swing(el, to, { ms = 650, wobble = 0.12 } = {}) {
  const from = Number(el.dataset.angle ?? 0), over = (to - from) * wobble;
  el.dataset.angle = to;
  return el.animate([
    { transform: `rotate(${from}deg)` },
    { transform: `rotate(${to + over}deg)`, offset: 0.6 },
    { transform: `rotate(${to - over * 0.45}deg)`, offset: 0.82 },
    { transform: `rotate(${to}deg)` },
  ], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished;
}

/** A lamp or node lights up (or goes dark). */
export function lamp(el, on = true) {
  el.classList.toggle('wi-on', on);
  if (on) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 320 });
}

/** HTML number that rolls to a new value like an odometer, one digit-turn per step. */
export async function odometer(el, to, { ms = 520, sound = sfx.tick } = {}) {
  const from = Number(el.dataset.v ?? el.textContent) || 0;
  if (from === to) return;
  const dir = Math.sign(to - from), steps = Math.abs(to - from);
  el.classList.add('wi-odo');
  for (let i = 1; i <= steps; i++) {
    const next = from + dir * i, prev = next - dir;
    // Up: the old number slides up and away. Down: the new number drops in from above.
    const [top, bottom] = dir > 0 ? [prev, next] : [next, prev];
    const moves = dir > 0 ? ['translateY(0)', 'translateY(-50%)'] : ['translateY(-50%)', 'translateY(0)'];
    el.innerHTML = `<span class="wi-roll"><b>${top}</b><b>${bottom}</b></span>`;
    sound?.();
    await el.firstChild.animate(moves.map(transform => ({ transform })), { duration: Math.max(90, ms / steps), easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' }).finished;
  }
  el.dataset.v = to;
  el.textContent = to;
}

/** A change tag (+2 RICE) pops out of a spot and drifts up. */
export function tag(host, x, y, text, { good = true, ms = 1300 } = {}) {
  const t = Object.assign(document.createElement('span'), { className: `wi-tag ${good ? 'up' : 'down'}`, textContent: text });
  Object.assign(t.style, { left: `${x}%`, top: `${y}%` });
  host.append(t);
  return t.animate([
    { transform: 'translate(-50%, -30%) scale(.6)', opacity: 0 },
    { transform: 'translate(-50%, -60%) scale(1.06)', opacity: 1, offset: 0.18 },
    { transform: 'translate(-50%, -70%) scale(1)', opacity: 1, offset: 0.7 },
    { transform: 'translate(-50%, -120%) scale(1)', opacity: 0 },
  ], { duration: ms, easing: 'ease-out' }).finished.then(() => t.remove());
}

/** Radar or sonar rings spreading from a point. */
export function ping(svg, x, y, { rings = 3, r = 60, color = INK.teal, ms = 1100 } = {}) {
  sfx.chime?.();
  const cs = Array.from({ length: rings }, () => svgEl('circle', { cx: x, cy: y, r: 2, fill: 'none', stroke: color, 'stroke-width': 2 }, svg));
  return tween(ms, t => cs.forEach((c, i) => {
    const k = Math.max(0, Math.min(1, t * 1.5 - i * 0.25));
    c.setAttribute('r', 2 + k * r); c.style.opacity = k > 0 ? 1 - k : 0; c.setAttribute('stroke-width', 3 - k * 2.4);
  }), t => t).then(() => cs.forEach(c => c.remove()));
}

/** Reshape a wire to a new route (both paths need the same commands). */
export function morph(path, d, { ms = 600 } = {}) {
  const from = path.getAttribute('d');
  return path.animate([{ d: `path("${from}")` }, { d: `path("${d}")` }], { duration: ms, easing: 'cubic-bezier(.6,0,.3,1)' }).finished.then(() => path.setAttribute('d', d));
}

/** Type text into an HTML label at a steady technical pace. */
export async function typeIn(el, text, { cps = 45 } = {}) {
  el.textContent = '';
  for (const ch of text) { el.textContent += ch; await sleep(1000 / cps); }
}
