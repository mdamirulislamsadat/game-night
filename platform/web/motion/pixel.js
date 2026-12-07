// 8-BIT TALES effects: everything moves in hard steps and snaps to a pixel
// grid, like an old cartridge game. Square particles, white hit-flashes,
// floating damage numbers, typewriter text, dithered wipes and sprites that
// crumble into blocks. Each effect returns a promise, so moves can be chained.
// Needs motion.css. Created by S.A.D.A.T.
import { sfx } from '../fx.js';

export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const STEP = { easing: 'steps(1, end)' };
export const COLORS = { red: '#ff5a6a', gold: '#ffd36b', cream: '#f4e9c8', sky: '#8fd1ff', green: '#6fe07a', navy: '#0e1030', white: '#ffffff', violet: '#b28cff' };

// Where a point inside `host` is, given an element or {x, y} in host pixels.
export function spot(host, target) {
  if (!(target instanceof Element)) return target;
  const h = host.getBoundingClientRect(), r = target.getBoundingClientRect();
  return { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2 };
}

/** Shake in hard jumps that settle. */
export function shake(el, { px = 6, ms = 320, steps = 8 } = {}) {
  if (reduced()) return Promise.resolve();
  const frames = Array.from({ length: steps }, (_, i) => {
    const k = 1 - i / steps, j = () => Math.round(rnd(-px, px) * k);
    return { transform: `translate(${j()}px, ${j()}px)`, ...STEP };
  });
  return el.animate([...frames, { transform: 'none' }], { duration: ms }).finished;
}

/** A sprite blinks pure white for two frames, the classic hit flash. */
export function flashSprite(el, { times = 2, ms = 70 } = {}) {
  const frames = [];
  for (let i = 0; i < times; i++) frames.push({ filter: 'brightness(0) invert(1)', ...STEP }, { filter: 'none', ...STEP });
  return el.animate([...frames, { filter: 'none' }], { duration: ms * times * 2 }).finished;
}

/** The whole stage flashes a colour. */
export function flashScreen(host, { color = '#fff', ms = 160 } = {}) {
  const d = Object.assign(document.createElement('div'), { className: 'px-flash' });
  d.style.background = color;
  host.append(d);
  return d.animate([{ opacity: 0.9, ...STEP }, { opacity: 0.4, ...STEP }, { opacity: 0 }], { duration: ms }).finished.then(() => d.remove());
}

/** Square particles thrown out with gravity, moving in 10 hard steps. */
export function burst(host, at, { n = 18, colors = [COLORS.gold, COLORS.cream, COLORS.red], size = 6, speed = 90, lift = 60, gravity = 220, ms = 720 } = {}) {
  if (reduced()) return Promise.resolve();
  const { x, y } = spot(host, at);
  const jobs = Array.from({ length: n }, () => {
    const p = Object.assign(document.createElement('i'), { className: 'px-part' });
    const s = size * pick([1, 1, 1.5, 2]);
    Object.assign(p.style, { width: `${s}px`, height: `${s}px`, background: pick(colors) });
    host.append(p);
    const a = rnd(0, Math.PI * 2), v = rnd(0.4, 1) * speed, vx = Math.cos(a) * v, vy = Math.sin(a) * v - lift;
    const frames = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      const px = Math.round((x + vx * t) / 2) * 2, py = Math.round((y + vy * t + gravity * t * t) / 2) * 2;
      return { transform: `translate(${px - s / 2}px, ${py - s / 2}px)`, opacity: t > 0.75 ? 0 : 1, ...STEP };
    });
    return p.animate(frames, { duration: ms * rnd(0.8, 1.15) }).finished.then(() => p.remove());
  });
  return Promise.all(jobs);
}

/** A number or word rises in steps and blinks out, like damage in an RPG. */
export function floatText(host, at, text, { color = COLORS.red, size = 26, rise = 34, ms = 900 } = {}) {
  const { x, y } = spot(host, at);
  const t = Object.assign(document.createElement('span'), { className: 'px-float', textContent: text });
  Object.assign(t.style, { left: `${x}px`, top: `${y}px`, color, fontSize: `${size}px` });
  host.append(t);
  const at4 = i => `translate(-50%, calc(-50% - ${Math.round((rise * Math.min(i, 4)) / 4)}px))`;
  const frames = [0, 1, 2, 3, 4, 5].map(i => ({ transform: at4(i), opacity: 1, ...STEP }));
  frames.push({ transform: at4(4), opacity: 0, ...STEP }, { transform: at4(4), opacity: 1, ...STEP }, { transform: at4(4), opacity: 0 });
  return t.animate(frames, { duration: ms }).finished.then(() => t.remove());
}

/** Text types itself out with a chip blip, the way RPG dialogue does. */
export async function typewriter(el, text, { cps = 34, sound = true, signal } = {}) {
  el.textContent = '';
  let n = 0;
  for (const ch of text) {
    if (signal?.aborted) { el.textContent = text; return; }
    el.textContent += ch;
    if (sound && ch.trim() && n++ % 2 === 0) sfx.blip();
    await sleep(/[.,!?—]/.test(ch) ? 1000 / cps * 6 : 1000 / cps);
  }
}

/** A counter clicks up or down one step at a time. */
export async function countTo(el, from, to, { ms = 600, sound = sfx.blip } = {}) {
  const n = Math.abs(to - from), dir = Math.sign(to - from);
  for (let i = 1; i <= n; i++) {
    el.textContent = from + dir * i;
    sound?.();
    el.animate([{ transform: 'translateY(-3px)', ...STEP }, { transform: 'none' }], { duration: 80 });
    await sleep(ms / Math.max(1, n));
  }
}

/** Letters hop one after another and cycle through the palette. */
export function bounceLetters(el, text, { colors = [COLORS.gold, COLORS.red, COLORS.sky, COLORS.green], ms = 900 } = {}) {
  el.innerHTML = [...text].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  const spans = [...el.children];
  return Promise.all(spans.map((s, i) => s.animate([
    { transform: 'translateY(0)', color: colors[0], ...STEP },
    { transform: 'translateY(-14px)', color: colors[1 % colors.length], ...STEP },
    { transform: 'translateY(-6px)', color: colors[2 % colors.length], ...STEP },
    { transform: 'translateY(0)', color: colors[3 % colors.length], ...STEP },
    { transform: 'translateY(0)', color: colors[0] },
  ], { duration: ms * 0.5, delay: i * 55, iterations: 2 }).finished));
}

// A 4x4 Bayer matrix: the ordered-dither pattern old consoles used to fade.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Dithered wipe. close=true covers the stage, close=false uncovers it. */
export function ditherWipe(host, { close = true, color = COLORS.navy, cell = 10, ms = 520 } = {}) {
  let c = host.querySelector(':scope > canvas.px-wipe');
  if (!c) { c = Object.assign(document.createElement('canvas'), { className: 'px-wipe' }); host.append(c); }
  const w = (c.width = Math.ceil(host.clientWidth / cell)), h = (c.height = Math.ceil(host.clientHeight / cell));
  const g = c.getContext('2d');
  g.fillStyle = color;
  return new Promise(done => {
    let level = 0;
    const id = setInterval(() => {
      level++;
      g.clearRect(0, 0, w, h);
      const k = close ? level : 16 - level;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (BAYER[(y % 4) * 4 + (x % 4)] < k) g.fillRect(x, y, 1, 1);
      if (level >= 16) { clearInterval(id); if (!close) c.remove(); done(); }
    }, ms / 16);
  });
}

/** A sprite crumbles into pixel blocks that fall away. */
export function dissolve(host, img, { block = 6, ms = 1100 } = {}) {
  const h = host.getBoundingClientRect(), r = img.getBoundingClientRect();
  const cols = Math.max(4, Math.round(r.width / block)), rows = Math.max(4, Math.round(r.height / block));
  const src = Object.assign(document.createElement('canvas'), { width: cols, height: rows });
  const sg = src.getContext('2d');
  sg.imageSmoothingEnabled = true;
  sg.drawImage(img, 0, 0, cols, rows);
  let data;
  try { data = sg.getImageData(0, 0, cols, rows).data; } catch { img.style.visibility = 'hidden'; return Promise.resolve(); }
  const c = Object.assign(document.createElement('canvas'), { className: 'px-wipe', width: host.clientWidth, height: host.clientHeight });
  host.append(c);
  const g = c.getContext('2d'), bw = r.width / cols, bh = r.height / rows, ox = r.left - h.left, oy = r.top - h.top;
  const blocks = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4;
    if (data[i + 3] < 40) continue;
    blocks.push({ x: ox + x * bw, y: oy + y * bh, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, d: (rows - y) / rows * 0.45 + Math.random() * 0.25, vx: rnd(-40, 40) });
  }
  img.style.visibility = 'hidden';
  return new Promise(done => {
    const t0 = performance.now();
    const frame = now => {
      const t = (now - t0) / ms;
      g.clearRect(0, 0, c.width, c.height);
      for (const b of blocks) {
        const k = Math.max(0, t - b.d) * 1.6;
        if (k > 1) continue;
        g.globalAlpha = 1 - k;
        g.fillStyle = b.c;
        g.fillRect(Math.round(b.x + b.vx * k), Math.round(b.y + 260 * k * k), Math.ceil(bw), Math.ceil(bh));
      }
      if (t < 1.7) requestAnimationFrame(frame); else { c.remove(); done(); }
    };
    requestAnimationFrame(frame);
  });
}

/** Flip a card edge-on in three steps, swap its face, flip back. */
export async function stepFlip(el, swap, { ms = 300 } = {}) {
  await el.animate([{ transform: 'scaleX(1)', ...STEP }, { transform: 'scaleX(.6)', ...STEP }, { transform: 'scaleX(.25)', ...STEP }, { transform: 'scaleX(0)' }], { duration: ms / 2, fill: 'forwards' }).finished;
  swap();
  await el.animate([{ transform: 'scaleX(0)', ...STEP }, { transform: 'scaleX(.25)', ...STEP }, { transform: 'scaleX(.6)', ...STEP }, { transform: 'scaleX(1)' }], { duration: ms / 2, fill: 'forwards' }).finished;
}

/** RGB-split glitch for a moment, for reveals and sabotage. */
export async function glitch(el, ms = 520) {
  el.classList.add('px-glitch');
  await sleep(ms);
  el.classList.remove('px-glitch');
}

// Dice drawn as chunky pixel blocks.
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
export const dieHTML = v => `<div class="px-die" data-v="${v}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[v].includes(i) ? ' class="on"' : ''}></i>`).join('')}</div>`;
const setDie = (el, v) => { el.dataset.v = v; [...el.children].forEach((p, i) => p.classList.toggle('on', PIPS[v].includes(i))); };

/** Tumble a pixel die in quarter turns along a hop, then land with a squash. */
export async function rollDie(el, final, { frames = 9, hop = 26, ms = 620 } = {}) {
  for (let i = 0; i < frames; i++) {
    setDie(el, 1 + Math.floor(Math.random() * 6));
    const t = i / (frames - 1), y = -Math.round(Math.sin(t * Math.PI) * hop / 4) * 4;
    el.style.transform = `translateY(${y}px) rotate(${(i % 4) * 90}deg)`;
    await sleep(ms / frames);
  }
  setDie(el, final);
  el.style.transform = '';
  await el.animate([{ transform: 'scale(1.2, .75)', ...STEP }, { transform: 'scale(.9, 1.12)', ...STEP }, { transform: 'none' }], { duration: 180 }).finished;
}

/** Hearts for health. hearts(el, now, max) draws; loseHearts blinks the lost ones out. */
export const hearts = (el, now, max = now) => { el.innerHTML = Array.from({ length: max }, (_, i) => `<i class="px-heart${i < now ? '' : ' gone'}"></i>`).join(''); };
export async function loseHearts(el, k) {
  const full = [...el.querySelectorAll('.px-heart:not(.gone)')].slice(-k);
  await Promise.all(full.map(h => h.animate([{ opacity: 0, ...STEP }, { opacity: 1, ...STEP }, { opacity: 0, ...STEP }, { opacity: 1, ...STEP }, { opacity: 1 }], { duration: 420 }).finished));
  full.forEach(h => h.classList.add('gone'));
}

/** Move an element to a target in N hard steps along an arc (cards, tokens). */
export function hopTo(el, dx, dy, { steps = 6, arc = 40, ms = 420 } = {}) {
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return { transform: `translate(${Math.round(dx * t)}px, ${Math.round(dy * t - Math.sin(t * Math.PI) * arc)}px)`, ...STEP };
  });
  return el.animate(frames, { duration: ms, fill: 'forwards' }).finished;
}
