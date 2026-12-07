// TV mode and the pieces every party shares: the join wall, the invite QR code,
// the Table view on phones, night cover, the end-of-game recap and the
// household Hall of Fame. runtime.js wires these in. Created by S.A.D.A.T.
import { h, store } from './kit.js';

// ---------------------------------------------------------------------------
// What kind of device a phone is, for the join wall. On home WiFi (plain http)
// browsers hide most model details, so this is a kind with a brand when the
// browser still tells us one: "Samsung phone", "iPhone", "Laptop".
// ---------------------------------------------------------------------------
const BRANDS = [
  [/^SM-|Galaxy|samsung/i, 'Samsung'], [/Redmi|POCO|Xiaomi|^M2\d{3}|^2\d{3}[A-Z0-9]{4,}/i, 'Xiaomi'], [/Pixel/i, 'Pixel'],
  [/^CPH|OPPO/i, 'OPPO'], [/^RMX|realme/i, 'realme'], [/vivo|^V2\d{3}/i, 'vivo'], [/Infinix/i, 'Infinix'],
  [/TECNO/i, 'Tecno'], [/moto/i, 'Motorola'], [/Nokia/i, 'Nokia'], [/OnePlus|^NE2|^LE2/i, 'OnePlus'], [/Walton|Primo/i, 'Walton'],
  [/HUAWEI|Honor/i, 'Huawei'], [/itel/i, 'itel'], [/Symphony/i, 'Symphony'],
];
export function deviceKind() {
  const ua = navigator.userAgent;
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/Android/.test(ua)) {
    const model = ua.match(/Android [\d.]+; (?:[a-z]{2}-[a-z]{2}; )?([^;)]+)/i)?.[1]?.trim() ?? '';
    const brand = BRANDS.find(([re]) => re.test(model))?.[1] ?? '';
    const kind = /Mobile/.test(ua) ? 'phone' : 'tablet';
    return brand ? `${brand} ${kind}` : `Android ${kind}`;
  }
  if (/SMART-TV|SmartTV|Tizen|Web0S|BRAVIA|AFT/i.test(ua)) return 'TV';
  if (/Windows|Macintosh|Linux|CrOS/.test(ua)) return 'Laptop';
  return 'Device';
}

// ---------------------------------------------------------------------------
// QR codes, drawn on this device (vendor/qrcode.min.js), so no internet needed.
// ---------------------------------------------------------------------------
export function qrNode(url, size = 220) {
  const el = h('div', { class: 'qr', 'aria-label': url ? `QR code for ${url}` : 'No QR code' });
  if (url && window.QRCode) new window.QRCode(el, { text: url, width: size, height: size, colorDark: '#000000', colorLight: '#ffffff' });
  return el;
}

// The Invite button opens this: the code to scan, and the address to type.
export function showInvite(url, base) {
  document.querySelector('.invite-veil')?.remove();
  const close = () => veil.remove();
  const veil = h('div', { class: 'invite-veil', role: 'dialog', 'aria-label': 'Invite players', onclick: e => { if (e.target === veil) close(); } },
    h('div', { class: 'invite-card' },
      h('h2', {}, 'Scan to join'),
      qrNode(url, Math.min(300, innerWidth - 120)),
      h('p', { class: 'url' }, base ? base.replace(/^http:\/\//, '') : 'Not connected to WiFi'),
      h('p', { class: 'hint' }, 'Same WiFi as this device. A phone that dropped out can scan again to get back in.'),
      h('button', { class: 'primary', type: 'button', onclick: close }, 'Close')));
  document.body.append(veil);
}

// ---------------------------------------------------------------------------
// The join wall: on the TV, everyone who joins slides in with their device.
// ---------------------------------------------------------------------------
const HUES = [0, 32, 52, 140, 175, 200, 225, 265, 290, 320];
const hue = name => HUES[[...name].reduce((a, c) => a + c.codePointAt(0), 0) % HUES.length];
const initial = name => [...name.trim()][0]?.toUpperCase() ?? '?';

export function arrivalCard(p, { device, fresh, me, score, onRemove }) {
  return h('li', { class: ['arrival', fresh && 'fresh', !p.online && 'off', me && 'me'].filter(Boolean).join(' '), style: `--h:${hue(p.name)}` },
    h('span', { class: 'badge-face', 'aria-hidden': 'true' }, initial(p.name)),
    h('span', { class: 'who-dev' },
      h('b', {}, p.name, me ? ' (you)' : ''),
      h('small', {}, [device ?? 'Joining…', !p.online && 'offline'].filter(Boolean).join(' · '))),
    score > 0 && h('span', { class: 'pts' }, String(score)),
    onRemove && h('button', { class: 'x', type: 'button', 'aria-label': `Remove ${p.name}`, onclick: onRemove }, '×'));
}

// ---------------------------------------------------------------------------
// The Table on a phone: the shared screen, read only, in a drawer of its own,
// so updates never rebuild the phone's own buttons.
// ---------------------------------------------------------------------------
export function createTablePeek(draw) {
  let view = null;
  let open = false;
  let seen = null;
  const root = h('div', { class: 'peek-root', hidden: true });
  const fab = h('button', { class: 'peek-fab', type: 'button', 'aria-label': 'Show the table', onclick: () => toggle(true) }, 'TABLE');
  const body = h('div', { class: 'peek-body' });
  const panel = h('section', { class: 'peek-panel', role: 'dialog', 'aria-label': 'The table' },
    h('div', { class: 'peek-head' }, h('b', {}, 'THE TABLE'), h('button', { class: 'ghost', type: 'button', onclick: () => toggle(false) }, 'Close')),
    body);
  root.append(fab, panel);
  document.body.append(root);
  const paint = () => {
    if (!open || !view) return;
    const top = body.scrollTop;
    body.replaceChildren(draw(view));
    body.scrollTop = top;
    seen = JSON.stringify(view);
    fab.classList.remove('new');
  };
  function toggle(on) {
    open = on;
    root.classList.toggle('open', on);
    if (on) paint();
  }
  return {
    update(next) {
      if (!next) { this.hide(); return; }
      const sig = JSON.stringify(next);
      view = next;
      root.hidden = false;
      document.body.classList.add('has-peek');
      if (open) { if (sig !== seen) paint(); } else if (seen !== sig) fab.classList.add('new');
    },
    repaint() { if (open) { seen = null; paint(); } },
    hide() { view = null; root.hidden = true; document.body.classList.remove('has-peek'); toggle(false); },
  };
}

// ---------------------------------------------------------------------------
// Night cover on the TV: the room goes dark when eyes close.
// ---------------------------------------------------------------------------
export function nightCover(on) {
  let el = document.querySelector('.night-cover');
  if (on && !el) {
    el = h('div', { class: 'night-cover', 'aria-hidden': 'true' }, h('div', { class: 'candle' }, h('i')));
    document.body.append(el);
    requestAnimationFrame(() => el.classList.add('on'));
  } else if (!on && el) {
    el.classList.remove('on');
    setTimeout(() => el.remove(), 1200);
  }
}

// ---------------------------------------------------------------------------
// Stats for the recap. The host notes when each player is waited on and when
// they act; games may add their own awards with an optional recap(match).
// ---------------------------------------------------------------------------
export function newStats(players) {
  return { at: Date.now(), start: Object.fromEntries(players.map(p => [p.id, p.score])), acts: {}, waits: {}, since: {}, done: false };
}

export function notePending(stats, pending, now = Date.now()) {
  if (!stats) return;
  for (const id of pending) stats.since[id] ??= now;
  for (const id of Object.keys(stats.since)) {
    if (pending.includes(id)) continue;
    (stats.waits[id] ??= []).push(now - stats.since[id]);
    delete stats.since[id];
  }
}

export function noteAct(stats, pid) {
  if (stats) stats.acts[pid] = (stats.acts[pid] ?? 0) + 1;
}

// The awards anyone can win in any game.
export function awards(stats, players, extra = []) {
  const name = id => players.find(p => p.id === id)?.name ?? '?';
  const gain = Object.fromEntries(players.map(p => [p.id, p.score - (stats.start[p.id] ?? p.score)]));
  const best = Math.max(0, ...Object.values(gain));
  const winners = best > 0 ? players.filter(p => gain[p.id] === best) : [];
  const avg = Object.entries(stats.waits).filter(([id, w]) => w.length >= 2 && players.some(p => p.id === id))
    .map(([id, w]) => [id, w.reduce((a, b) => a + b, 0) / w.length]).sort((a, b) => a[1] - b[1]);
  const acts = Object.entries(stats.acts).filter(([id]) => players.some(p => p.id === id)).sort((a, b) => b[1] - a[1]);
  const secs = ms => `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)} s`;
  const list = [];
  if (winners.length) list.push({ title: winners.length > 1 ? 'WINNERS' : 'WINNER', name: winners.map(p => p.name).join(' & '), line: `+${best} this game`, tone: 'gold' });
  list.push(...extra);
  if (avg.length >= 2) {
    list.push({ title: 'FASTEST FINGER', name: name(avg[0][0]), line: `decided in ${secs(avg[0][1])} on average` });
    const slow = avg[avg.length - 1];
    if (slow[1] > avg[0][1] * 1.3) list.push({ title: 'DEEP THINKER', name: name(slow[0]), line: `took ${secs(slow[1])} on average` });
  }
  if (acts.length >= 2 && acts[0][1] > acts[1][1]) list.push({ title: 'BUSIEST HANDS', name: name(acts[0][0]), line: `${acts[0][1]} moves` });
  const minutes = Math.max(1, Math.round((Date.now() - stats.at) / 60000));
  // A game everyone lost still gets its card: the whole table's effort.
  const moves = acts.reduce((a, [, n]) => a + n, 0);
  list.push({ title: 'THE WHOLE TABLE', name: `${moves} moves`, line: `${players.length} players, ${minutes} min` });
  return { list, winners: winners.map(p => p.name), minutes };
}

export function recapNode({ list, minutes }) {
  if (!list.length) return null;
  return h('section', { class: 'recap', 'aria-label': 'Game recap' },
    h('h2', { class: 'recap-title' }, 'THE NIGHT IN NUMBERS', h('small', {}, `${minutes} min`)),
    h('div', { class: 'recap-cards' }, list.map((a, i) => h('div', { class: `stat-card ${a.tone ?? ''}`, style: `--i:${i}` },
      h('span', { class: 'stat-title' }, a.title),
      h('b', { class: 'stat-name' }, a.name),
      a.line && h('span', { class: 'stat-line' }, a.line)))));
}

// ---------------------------------------------------------------------------
// Hall of Fame: this household's wins, kept on the host device.
// ---------------------------------------------------------------------------
export function recordWin(gameId, names) {
  const hall = store.get('hall', {});
  for (const n of names) {
    const k = n.toLowerCase();
    const row = (hall[k] ??= { name: n, wins: {}, total: 0 });
    row.name = n;
    row.wins[gameId] = (row.wins[gameId] ?? 0) + 1;
    row.total += 1;
  }
  store.set('hall', hall);
}

export function hallNode(gameId) {
  const rows = Object.values(store.get('hall', {})).filter(r => r.total > 0)
    .sort((a, b) => (b.wins[gameId] ?? 0) - (a.wins[gameId] ?? 0) || b.total - a.total).slice(0, 5);
  if (!rows.length) return null;
  return h('section', { class: 'hall' },
    h('h3', {}, 'HALL OF FAME'),
    h('ol', {}, rows.map(r => h('li', {},
      h('span', {}, r.name),
      h('span', { class: 'pts' }, `${r.wins[gameId] ?? 0}`, h('small', {}, ` here · ${r.total} all games`))))));
}
