// Shared UI kit for every game: a tiny DOM helper, screens that survive
// suspense pauses and secret-card peeks, timers, and common widgets.
import { sfx, unlock } from './fx.js';
import { L, tr } from './i18n.js';

export { sfx };

addEventListener('pointerdown', unlock);
addEventListener('keydown', unlock);

export const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(`arcade.${key}`); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`arcade.${key}`, JSON.stringify(value)); } catch { /* private mode or full */ }
  },
  del(key) {
    try { localStorage.removeItem(`arcade.${key}`); } catch { /* fine */ }
  },
};

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  }
  return el;
}

export const go = route => { location.hash = route; };

// The maker's mark. Every Game Night menu, lobby and rules screen carries it.
export const signature = () => h('p', { class: 'signature' }, 'Created by ', h('b', {}, 'S.A.D.A.T.'));

// ---------------------------------------------------------------------------
// Screens. render() waits out suspense pauses and never yanks a secret card
// away from someone who is holding it.
// ---------------------------------------------------------------------------
const screen = { holding: false, pending: null, holdUntil: 0, queued: null };

export function mount(...nodes) {
  screen.pending = null;
  screen.holding = false;
  document.getElementById('app').replaceChildren(...nodes);
}

export function render(draw) {
  if (Date.now() < screen.holdUntil) { screen.queued = draw; return; }
  if (screen.holding) { screen.pending = draw; return; }
  draw();
}

export function suspense(text, ms = 2100) {
  screen.holdUntil = Date.now() + ms;
  screen.queued = null;
  mount(h('main', { class: 'center suspense' }, h('div', { class: 'sus-text' }, tr(text))));
  sfx.drum();
  setTimeout(() => {
    screen.holdUntil = 0;
    const next = screen.queued;
    screen.queued = null;
    next?.();
  }, ms);
}

export function toast(text) {
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  setTimeout(() => el.remove(), 2800);
}

export function flash(text, tone = 'red') {
  for (const old of document.querySelectorAll('.flash')) old.remove(); // a new flash replaces the last one
  const el = h('div', { class: `flash ${tone}`, role: 'alert' }, tr(text));
  document.body.append(el);
  setTimeout(() => el.remove(), 1600);
}

// ---------------------------------------------------------------------------
// Timers. Any element with data-ends counts down; the last ten seconds thump.
// ---------------------------------------------------------------------------
let clockOffset = 0;
let lastBeat = null;
export const setClockOffset = ms => { clockOffset = ms; };
export const now = () => Date.now() + clockOffset;

// Every timer on screen ticks (the game's and the one in the Table drawer); only the first one thumps.
setInterval(() => {
  document.querySelectorAll('[data-ends]').forEach((el, i) => {
    const ms = Number(el.dataset.ends) - now();
    const s = Math.max(0, Math.ceil(ms / 1000));
    el.querySelector('.t-num').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    el.querySelector('.t-bar').style.transform = `scaleX(${Math.min(1, Math.max(0, ms) / Number(el.dataset.total))})`;
    el.classList.toggle('urgent', s <= 10);
    if (i === 0 && s <= 10 && s > 0 && lastBeat !== s && el.dataset.beat === 'on') { lastBeat = s; sfx.beat(); }
  });
}, 200);

export function timer(endsAt, totalMs, { beat = true } = {}) {
  lastBeat = null;
  return h('div', { class: 'timer', 'data-ends': endsAt, 'data-total': totalMs, 'data-beat': beat ? 'on' : 'off' },
    h('div', { class: 't-num' }, '–:––'),
    h('div', { class: 't-track' }, h('div', { class: 't-bar' })));
}

// ---------------------------------------------------------------------------
// Widgets
// ---------------------------------------------------------------------------

// The warning on every secret. One device passed round (#pass) or your own phone.
export const secretHint = () => (location.hash.startsWith('#pass')
  ? L('Only you should see this. Everyone else, look away.', 'শুধু তুমি দেখবে। বাকিরা চোখ সরাও।')
  : L('Don’t show this to anyone. It will ruin the game.', 'কাউকে দেখিও না। খেলা নষ্ট হয়ে যাবে।'));

// Press and hold to peek, release to hide, so nobody sees it over your shoulder.
export function holdCard(face, { onPeek, small = false, cta } = {}) {
  let peeked = false;
  const el = h('button', { class: `hold-card${small ? ' small' : ''}`, type: 'button', 'aria-label': 'Press and hold to see your secret' },
    h('div', { class: 'card-back' },
      h('div', { class: 'card-eye', 'aria-hidden': 'true' }),
      h('div', { class: 'card-cta' }, cta ?? (small ? 'Hold to peek' : 'Press & hold')),
      !small && h('div', { class: 'card-hint' }, secretHint())),
    h('div', { class: 'card-face' }, face));
  const show = e => {
    e.preventDefault();
    screen.holding = true;
    el.classList.add('open');
    if (!peeked) { peeked = true; onPeek?.(); }
  };
  const hide = () => {
    el.classList.remove('open');
    if (!screen.holding) return;
    screen.holding = false;
    const next = screen.pending;
    screen.pending = null;
    next?.();
  };
  el.addEventListener('pointerdown', show);
  for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(t, hide);
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') show(e); });
  el.addEventListener('keyup', hide);
  return el;
}

export const card = (label, title, body, tone = '') =>
  h('div', { class: `twist ${tone}` },
    label && h('div', { class: 'twist-label' }, label),
    h('div', { class: 'twist-name' }, title),
    body && h('div', { class: 'twist-rule' }, body));

export const orderList = (ids, nameOf, me = null, { badge = 'starts' } = {}) =>
  h('ol', { class: 'order' }, ids.map((id, i) =>
    h('li', { class: [id === me && 'me', i === 0 && 'first'].filter(Boolean).join(' ') },
      nameOf(id), i === 0 && badge && h('span', { class: 'badge' }, badge))));

export function pickGrid(items, onPick, { cls = '' } = {}) {
  return h('div', { class: `grid ${cls}` }, items.map(item =>
    h('button', {
      class: `pick ${item.cls ?? ''}`, type: 'button', disabled: item.disabled,
      onclick: () => { sfx.tap(); onPick(item.value); },
    }, item.label, item.sub && h('small', {}, item.sub))));
}

export const progress = (done, total) =>
  h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': done, 'aria-valuemax': total },
    h('div', { class: 'progress-bar', style: `width:${total ? (done / total) * 100 : 0}%` }),
    h('span', {}, `${done} / ${total}`));

export function scoreboard(players, gains = {}) {
  const rows = [...players].sort((a, b) => b.score - a.score);
  return h('ol', { class: 'scores' }, rows.map(p => h('li', {},
    h('span', {}, p.name),
    h('span', { class: 'pts' }, String(p.score), gains[p.id] ? h('em', {}, ` +${gains[p.id]}`) : null))));
}

// Tips on the waiting screens, like a loading screen that teaches (a game's
// export tips: [{ bn, en } or text]). They go round in order, so none repeats
// until all have shown.
let TIPS = [];
let tipAt = 0;
let ALL_TIPS = [];
let OWN_HELP = false;
export const setTips = (list, ownHelp = false) => { ALL_TIPS = Array.isArray(list) ? list : []; TIPS = [...ALL_TIPS].sort(() => Math.random() - 0.5); tipAt = 0; OWN_HELP = ownHelp; };

// "Need help?" on every player screen: a small button under the controls that opens
// the game's short notes. A game with its own help panel (export ownHelp) skips it.
// help(view) may add "what you can do now" lines first.
export function withHelp(node, now = []) {
  if (OWN_HELP || !ALL_TIPS.length || !node) return node;
  const panel = h('section', { class: 'help-panel', hidden: true },
    h('div', { class: 'row-between' }, h('h3', {}, L('Need help?', 'সাহায্য')),
      h('button', { class: 'chip-btn', type: 'button', onclick: () => { panel.hidden = true; fab.hidden = false; } }, L('Close', 'বন্ধ'))),
    now.length ? h('h4', {}, L('What you can do now', 'এখন কী করতে পারো')) : null,
    now.length ? h('ul', {}, now.map(t => h('li', {}, tr(t)))) : null,
    h('h4', {}, L('Good to know', 'জেনে রাখো')),
    h('ul', {}, ALL_TIPS.map(t => h('li', {}, tr(t)))));
  const fab = h('button', { class: 'help-fab', type: 'button', 'aria-label': 'Need help?', onclick: () => { sfx.tap?.(); panel.hidden = false; fab.hidden = true; } }, L('Need help?', 'সাহায্য?'));
  node.append(fab, panel);
  return node;
}
export function tipNode() {
  if (!TIPS.length) return null;
  const t = TIPS[tipAt++ % TIPS.length];
  return h('p', { class: 'tip' }, h('b', {}, L('Tip: ', 'টিপস: ')), tr(t));
}

export function handoff(name, sub, onReady) {
  return h('main', { class: 'center handoff' },
    h('p', { class: 'dim' }, L('Pass the device to', 'ডিভাইসটা দাও')),
    h('h1', { class: 'who' }, name),
    sub && h('p', { class: 'dim' }, tr(sub)),
    h('p', { class: 'dim' }, L('Everyone else, look away.', 'বাকিরা চোখ সরাও।')),
    h('button', { class: 'primary', type: 'button', 'data-en': `I’m ${name}`, onclick: () => { sfx.tap(); onReady(); } }, L(`I’m ${name}`, `আমি ${name}`)),
    tipNode());
}

// Options described by a game's schema:
//   { key, label, type: 'seg' | 'multi', choices: [[value, text]], hint }
export function optionsForm(schema, values, onChange) {
  const field = opt => {
    if (opt.type === 'multi') {
      return h('div', { class: 'field' },
        h('div', { class: 'field-label' }, tr(opt.label)),
        h('div', { class: 'packs' }, opt.choices.map(([value, text]) => h('label', { class: 'chip' },
          h('input', {
            type: 'checkbox', checked: values[opt.key].includes(value),
            onchange: e => {
              values[opt.key] = e.target.checked ? [...new Set([...values[opt.key], value])] : values[opt.key].filter(x => x !== value);
              onChange();
            },
          }), h('span', {}, tr(text))))),
        opt.hint && h('p', { class: 'hint' }, tr(opt.hint)));
    }
    return h('div', { class: 'field' },
      h('div', { class: 'field-label' }, tr(opt.label)),
      h('div', { class: 'seg', role: 'group', 'aria-label': tr(opt.label) }, opt.choices.map(([value, text]) =>
        h('button', {
          type: 'button', class: values[opt.key] === value ? 'on' : '', 'aria-pressed': String(values[opt.key] === value),
          onclick: e => {
            values[opt.key] = value;
            for (const b of e.currentTarget.parentNode.children) {
              b.classList.toggle('on', b === e.currentTarget);
              b.setAttribute('aria-pressed', String(b === e.currentTarget));
            }
            onChange();
          },
        }, tr(text)))),
      opt.hint && h('p', { class: 'hint' }, tr(opt.hint)));
  };
  return h('section', { class: 'options' }, schema.map(field));
}

// ---------------------------------------------------------------------------
// Dice, shown big on the shared screen (the TV, or the one device): they
// tumble, land on the numbers, and show who rolled and the total. Rolls queue
// up so a party's rolls play one after another. Event: { type: 'dice',
// values: [a, b], sides: 6 | 20, who, label?, total? }.
// ---------------------------------------------------------------------------
const diceQueue = [];
let diceBusy = false;
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function dieFace(v, sides) {
  if (sides !== 6) return h('span', { class: `die d${sides}` }, h('b', {}, String(v)));
  return h('span', { class: 'die d6' }, [...Array(9).keys()].map(i => h('i', { class: PIPS[v]?.includes(i) ? 'on' : '' })));
}
export const diceShowing = () => diceBusy || diceQueue.length > 0;
export function diceShow(e) {
  diceQueue.push(e);
  if (!diceBusy) nextDice();
}
function nextDice() {
  const e = diceQueue.shift();
  if (!e) { diceBusy = false; return; }
  diceBusy = true;
  const sides = e.sides ?? 6;
  const total = e.total ?? e.values.reduce((a, b) => a + b, 0);
  const tray = h('div', { class: 'dice-tray' });
  const box = h('div', { class: 'dice-show', role: 'status' },
    e.who && h('div', { class: 'dice-who' }, tr(e.who)),
    tray,
    h('div', { class: 'dice-total' }, e.values.length > 1 ? `${e.values.join(' + ')} = ${total}` : String(total)),
    e.label && h('div', { class: 'dice-label' }, tr(e.label)));
  document.body.append(box);
  // Tumble: random faces for a moment, then land.
  let n = 0;
  const spin = setInterval(() => {
    tray.replaceChildren(...e.values.map(() => dieFace(1 + Math.floor(Math.random() * sides), sides)));
    tray.classList.toggle('tilt', ++n % 2 === 0);
    if (n === 1) sfx.chiproll?.();
  }, 90);
  setTimeout(() => {
    clearInterval(spin);
    tray.classList.remove('tilt');
    tray.replaceChildren(...e.values.map(v => dieFace(v, sides)));
    box.classList.add('landed');
  }, 750);
  setTimeout(() => { box.classList.add('gone'); setTimeout(() => { box.remove(); nextDice(); }, 300); }, e.values.length > 1 ? 2400 : 1900);
}
