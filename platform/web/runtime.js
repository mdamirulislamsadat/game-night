// Runs any game in three modes. The game supplies its rules (game.js) and its
// screens (ui.js); this file handles everything else. Contract: platform/README.md.
//
//   #pass      one device passed around the table
//   #host      asks: is this device the TV?
//   #tv        the host is a shared TV screen; everyone plays on their phones
//   #hostplay  the host plays on this device too; phones join through the relay
//   #play      a player's phone
import * as K from './kit.js';
import * as R from './relay-client.js';
import * as T from './tv.js';
import { random } from './fair.js';
import { say, narrator, busy as narrating, whenQuiet } from './narrator.js';
import { sfx, ambience, vibrate, nightSounds } from './fx.js';
import { createChatOverlay, CHAT_MAX } from './chat.js';
import { L, lang, setLang } from './i18n.js';
import { openGameMenu, closeGameMenu, menuButton, pausedScreen } from './gamemenu.js';

const { h } = K;
let G = null; // game rules module
let U = null; // game screens module

export function boot(game, ui) {
  G = game;
  U = ui;
  document.title = game.meta.title;
  if (game.meta.theme) document.body.classList.add(`theme-${game.meta.theme}`);
  if (game.meta.serif) document.body.classList.add('serif');
  if (game.meta.bangla) document.body.classList.add('bangla');
  K.setTips(game.tips, Boolean(game.ownHelp));
  PAUSE = { at: null, total: 0, ...K.store.get(key('pause'), {}) };
  K.setClockOffset(gameNow() - Date.now());
  addEventListener('gn-lang', redraw);
  addEventListener('hashchange', route);
  addEventListener('keydown', onKey);
  route();
}

// The game clock. Pausing stops it: timers, bots and countdowns all wait, and
// deadlines set before the pause still have their full time left after it.
let PAUSE = { at: null, total: 0 };
const gameNow = () => (PAUSE.at ?? Date.now()) - PAUSE.total;
const paused = () => PAUSE.at != null;
function setPaused(on) {
  if (on === paused()) return;
  if (on) PAUSE.at = Date.now();
  else { PAUSE.total += Date.now() - PAUSE.at; PAUSE.at = null; }
  K.store.set(key('pause'), PAUSE);
  K.setClockOffset(gameNow() - Date.now()); // this device's own timers read the game clock
}
const ctx = () => ({ now: gameNow(), rng: random });
const key = k => `${G.meta.id}.${k}`;
const center = (...kids) => h('main', { class: 'center' }, ...kids);
const backBtn = (label, to = '') => h('button', { class: 'back', type: 'button', onclick: () => K.go(to) }, label ?? L('← Back', '← ফিরে যাও'));

function route() {
  closeGameMenu();
  closePanel();
  stopPass();
  stopHost();
  stopPlay();
  ambience(false);
  nightSounds(false);
  T.nightCover(false);
  document.body.classList.remove('tv');
  const r = location.hash.replace(/^#\/?/, '').toLowerCase();
  ({ pass: passSetup, host: hostChoose, tv: () => hostMode('tv'), tvpass: () => hostMode('tv', true), hostplay: () => hostMode('play'), play: () => playMode(false), shared: () => playMode(true), rules: rulesScreen }[r] ?? landing)();
}

// Buzzer key on the shared screen, same as the ESP32 button.
function onKey(e) {
  if (e.key.toLowerCase() !== 'b' || e.target.closest?.('input')) return;
  if (P.match) passCommit(G.hostAct(P.match, { type: 'buzzer' }, ctx()));
  else if (H.match && !H.lobby) hostCommit(G.hostAct(H.match, { type: 'buzzer' }, ctx()));
}

// Events are what games return from act/hostAct/tick: sounds, narration, flashes.
// The host never plays an event meant for one phone (a private buzz or sound
// would give that player away), unless the host is that player.
function playEvents(events, who) {
  for (const e of events ?? []) {
    if (who === 'host' && e.to && !(H.me && e.to.includes(H.me))) continue;
    switch (e.type) {
      case 'sfx': sfx[e.name]?.(); break;
      case 'say': if (who !== 'player') say(e.text, e); break;
      case 'flash': K.flash(e.text, e.tone); if (who === 'player') vibrate([90, 50, 90]); break;
      case 'suspense': K.suspense(e.text, e.ms); break;
      // A roll, shown big on the shared screen, with the number spoken (a short clip).
      case 'dice': if (who !== 'player') { K.diceShow(e); if (e.clip) say('', { clip: e.clip, short: true }); } break;
      case 'ambience':
        if (who === 'player') break;
        ambience(e.on);
        // The TV darkens the room and covers the sound of tapping.
        if (who === 'host' && H.as === 'tv') { T.nightCover(e.on); nightSounds(e.on); }
        break;
      case 'vibrate': vibrate(e.pattern ?? 200); break;
    }
  }
}

// Narrator: big moments → everything → off.
const narratorLabel = () => ({
  big: L('Narrator: big moments', 'কথক: বড় মুহূর্ত'),
  all: L('Narrator: everything', 'কথক: সব কিছু'),
  off: L('Narrator: off', 'কথক: বন্ধ'),
})[narrator.level];
const narratorToggle = () => h('button', {
  class: 'chip-btn', type: 'button',
  onclick: e => { narrator.toggle(); e.currentTarget.textContent = narratorLabel(); },
}, narratorLabel());

// Bangla games: each device picks its language; the screen redraws in place.
const langChip = () => G.meta.bangla && h('button', {
  class: 'chip-btn lang-chip', type: 'button', 'aria-label': 'Language',
  onclick: () => setLang(lang() === 'bn' ? 'en' : 'bn'),
}, lang() === 'bn' ? 'English' : 'বাংলা');

function redraw() {
  if (P.match) return passCommit([]);
  if (H.link) { H.drawSig = null; return hostDraw(); }
  if (Y.sub && Y.last) { Y.sig = null; Y.peek?.repaint(); return K.render(() => K.mount(playerScreen(Y.last))); }
  route();
}

// ---------------------------------------------------------------------------
// Landing and rules
// ---------------------------------------------------------------------------
function landing() {
  const big = (title, sub, to, en) => h('button', { class: 'big', type: 'button', 'data-en': en, onclick: () => K.go(to) }, title, h('small', {}, sub));
  K.mount(h('main', { class: 'menu' },
    h('div', { class: 'row-between' }, h('a', { class: 'back', href: '/' }, L('← All games', '← সব খেলা')), langChip()),
    h('div', { class: 'menu-head' },
      h('h1', { class: 'logo' }, L(G.meta.title, G.meta.titleBn)),
      h('p', { class: 'tagline' }, L(G.meta.tagline, G.meta.taglineBn)),
      h('p', { class: 'dim' }, L(`${G.meta.minPlayers}–${G.meta.maxPlayers} players`, `${G.meta.minPlayers}–${G.meta.maxPlayers} জন খেলোয়াড়`))),
    big(L('One device', 'এক ডিভাইসে'), L('Pass this phone or laptop around the table', 'একটা ফোন বা ল্যাপটপ হাতে হাতে ঘুরবে'), 'pass', 'One device'),
    big(L('Host a party', 'পার্টি খোলো'), L('Use this device as the TV, or play on it too. Everyone else joins on their phone.', 'এই ডিভাইস টিভি হবে, নয়তো তুমিও এতে খেলবে। বাকিরা নিজের ফোনে যোগ দেবে।'), 'host', 'Host a party'),
    big(L('Join on this phone', 'এই ফোনে যোগ দাও'), L('When someone else is hosting', 'অন্য কেউ পার্টি খুললে'), 'play', 'Join on this phone'),
    h('button', { class: 'link', type: 'button', 'data-en': 'How to play', onclick: () => K.go('rules') }, L('How to play', 'কীভাবে খেলবে')),
    K.signature()));
}

// How to play, with jump links to each section (like Here to Slay's rules), unless
// the game draws its own.
function rulesScreen() {
  // Older games return a list of elements, newer ones a single element.
  const raw = U.rules();
  const body = raw instanceof Node ? raw : h('div', { class: 'rules-body' }, raw);
  const heads = [...body.querySelectorAll('h3')];
  const nav = heads.length >= 3 && !body.querySelector('nav') && h('nav', { class: 'rule-jump', 'aria-label': L('Sections', 'বিভাগ') }, heads.map((x, i) => {
    x.id ||= `rule-${i}`;
    return h('a', { href: '#rules', onclick: e => { e.preventDefault(); x.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, x.textContent);
  }));
  K.mount(h('main', { class: 'rules scrolls' }, h('div', { class: 'row-between' }, backBtn(), langChip()), h('h2', {}, L(`How to play ${G.meta.title}`, `${G.meta.titleBn ?? G.meta.title} কীভাবে খেলবে`)), h('p', { class: 'rule-pitch' }, L(G.meta.tagline, G.meta.taglineBn)), nav, body, K.signature()));
}

// ---------------------------------------------------------------------------
// Practice bots: they fill empty seats and play by themselves (games that
// export bot()). Ids start with "bot:", so they're never sent anything.
// ---------------------------------------------------------------------------
const isBot = id => String(id).startsWith('bot:');
const botName = k => L(`Bot ${k}`, `বট ${k}`);
let botTimer = null;
function scheduleBots(mode) {
  clearTimeout(botTimer);
  const M = mode === 'pass' ? P.match : H.match;
  if (!G.bot || !M || (mode === 'host' && H.lobby) || !M.players.some(p => isBot(p.id))) return;
  botTimer = setTimeout(() => {
    if (paused() || narrating() || K.diceShowing()) return scheduleBots(mode); // let the moment land first
    const m = mode === 'pass' ? P.match : H.match;
    if (!m || m !== M) return;
    for (const p of m.players) {
      if (!isBot(p.id)) continue;
      let a = null;
      try { a = G.bot(m, p.id, random); } catch { a = null; }
      if (!a) continue;
      const ev = G.act(m, p.id, a, ctx());
      if (ev) { if (mode === 'pass') passCommit(ev); else { T.noteAct(H.stats, p.id); hostCommit(ev); } return; }
    }
  }, 2200);
}
const addBotBtn = (count, max, onAdd) => G.bot && h('button', {
  class: 'ghost', type: 'button', 'data-en': '+ Add a bot', disabled: count >= max, onclick: onAdd,
}, L('+ Add a bot', '+ একটা বট যোগ'));

// ---------------------------------------------------------------------------
// One device
// ---------------------------------------------------------------------------
const P = { match: null, current: null, manual: false, tick: null };

function stopPass() {
  clearInterval(P.tick);
  P.tick = null;
  P.match = null;
}

function cleanNames(raw) {
  const seen = new Map();
  return raw.map(n => n.replace(/\s+/g, ' ').trim()).filter(Boolean).map(n => {
    const k = n.toLowerCase();
    seen.set(k, (seen.get(k) ?? 0) + 1);
    return seen.get(k) > 1 ? `${n} ${seen.get(k)}` : n;
  });
}

function loadOptions() {
  const saved = K.store.get(key('options'), {});
  const opts = G.defaultOptions();
  // Ignore saved values the current version no longer offers.
  for (const o of G.options) {
    const v = saved[o.key];
    if (o.type === 'multi' && Array.isArray(v)) opts[o.key] = v.filter(x => o.choices.some(([c]) => c === x));
    else if (o.choices.some(([c]) => c === v)) opts[o.key] = v;
  }
  return opts;
}

function passSetup() {
  const names = K.store.get(key('names'), Array(Math.max(4, G.meta.minPlayers)).fill(''));
  let bots = G.bot ? K.store.get(key('bots'), 0) : 0;
  const botRow = h('div', { class: 'bot-row' });
  const drawBots = () => {
    K.store.set(key('bots'), bots);
    botRow.replaceChildren(
      ...Array.from({ length: bots }, (_, i) => h('span', { class: 'chip-btn bot-chip' }, '🤖 ', botName(i + 1),
        h('button', { class: 'x', type: 'button', 'aria-label': L('Remove bot', 'বট সরাও'), onclick: () => { bots -= 1; drawBots(); } }, '×'))),
      addBotBtn(bots, G.meta.maxPlayers - 1, () => { bots += 1; drawBots(); }));
  };
  if (G.bot) drawBots();
  const options = loadOptions();
  const list = h('div', { class: 'names' });
  const draw = () => list.replaceChildren(...names.map((n, i) => h('div', { class: 'name-row' },
    h('input', { value: n, placeholder: `Player ${i + 1}`, maxlength: 16, 'aria-label': `Player ${i + 1} name`, oninput: e => { names[i] = e.target.value; } }),
    names.length > G.meta.minPlayers && h('button', { class: 'x', type: 'button', 'aria-label': 'Remove player', onclick: () => { names.splice(i, 1); draw(); } }, '×'))));
  draw();
  K.mount(h('main', { class: 'scrolls' }, // setup lists may scroll; game screens never do
    backBtn(L('← Menu', '← মেনু')),
    h('div', { class: 'row-between' }, h('h2', {}, L('Who’s playing?', 'কে কে খেলছে?')), langChip()),
    list,
    h('button', {
      class: 'ghost', type: 'button',
      onclick: () => {
        if (names.length >= G.meta.maxPlayers) return K.toast(`${G.meta.maxPlayers} players max`);
        names.push('');
        draw();
        list.lastChild.querySelector('input').focus();
      },
      'data-en': '+ Add player',
    }, L('+ Add player', '+ খেলোয়াড় যোগ')),
    G.bot && botRow,
    G.bot && h('p', { class: 'hint' }, L('Bots fill empty seats and play by themselves.', 'বট খালি আসন পূরণ করে, নিজে নিজে খেলে।')),
    K.optionsForm(G.options, options, () => {}),
    h('button', { class: 'primary', type: 'button', 'data-en': 'Start', onclick: () => passStart(names, options, bots) }, L('Start', 'শুরু'))));
}

function passStart(raw, options, bots = 0) {
  const names = cleanNames(raw);
  if (!names.length) return K.toast(L('Add at least one player.', 'অন্তত একজন খেলোয়াড় লাগবে।'));
  if (names.length + bots < G.meta.minPlayers) return K.toast(L(`You need at least ${G.meta.minPlayers} players.`, `অন্তত ${G.meta.minPlayers} জন লাগবে।`));
  if (names.length + bots > G.meta.maxPlayers) return K.toast(L(`${G.meta.maxPlayers} players max.`, `সর্বোচ্চ ${G.meta.maxPlayers} জন।`));
  K.store.set(key('names'), raw);
  K.store.set(key('options'), options);
  // Ids come from names, so scores and fairness history follow people, not seats.
  const saved = K.store.get(key('pass'), null);
  const players = names.map(name => {
    const id = `n:${name.toLowerCase()}`;
    return { id, name, score: saved?.players.find(q => q.id === id)?.score ?? 0 };
  });
  for (let k = 1; k <= bots; k++) players.push({ id: `bot:${k}`, name: botName(k), score: saved?.players.find(q => q.id === `bot:${k}`)?.score ?? 0 });
  P.match = G.newMatch(players, options, saved?.carry);
  P.current = null;
  P.manual = false;
  setPaused(false);
  passCommit(G.startGame(P.match, ctx()));
  clearInterval(P.tick);
  P.tick = setInterval(() => {
    if (!P.match || paused()) return;
    const ev = G.tick(P.match, ctx());
    if (ev) passCommit(ev);
  }, 400);
}

const pName = id => P.match?.players.find(p => p.id === id)?.name ?? '?';

function passCommit(events) {
  if (!P.match) return;
  K.store.set(key('pass'), { players: P.match.players, carry: P.match.carry });
  playEvents(events, 'pass');
  scheduleBots('pass');
  const fab = menuButton(passMenu);
  if (paused()) return K.render(() => K.mount(pausedScreen(() => { setPaused(false); passCommit([]); }, passMenu)));
  // Bots never get the device passed to them: they play by themselves.
  const pend = G.pending(P.match).filter(id => !isBot(id));
  if (P.current && !P.manual && !pend.includes(P.current)) P.current = null;
  if (!P.current && pend.length) {
    const next = pend[0];
    const label = G.publicView(P.match).handoffLabel;
    return K.render(() => K.mount(K.handoff(pName(next), label, () => { P.current = next; P.manual = false; passCommit(); }), fab));
  }
  if (P.current) {
    const pid = P.current;
    return K.render(() => K.mount(K.withHelp(U.player(G.playerView(P.match, pid), {
      mode: 'pass', me: pid, nameOf: pName, manual: P.manual,
      act: a => passCommit(G.act(P.match, pid, a, ctx())),
      done: () => { P.current = null; P.manual = false; passCommit(); },
    }), G.help?.(G.playerView(P.match, pid)) ?? []), fab));
  }
  K.render(() => K.mount(U.host(G.publicView(P.match), {
    mode: 'pass', nameOf: pName, players: P.match.players, narratorToggle,
    act: a => passCommit(G.hostAct(P.match, a, ctx())),
    actAs: (pid, a) => passCommit(G.act(P.match, pid, a, ctx())),
    secretTurn: pid => K.render(() => K.mount(K.handoff(pName(pid), 'Secret turn', () => { P.current = pid; P.manual = true; passCommit(); }), fab)),
    again: () => { P.current = null; passCommit(G.startGame(P.match, ctx())); },
    lobby: () => passEnd(passSetup),
  }), fab));
}

// The one-device game menu: pause, remove a player, end the game.
function passMenu() {
  if (!P.match) return;
  openGameMenu({
    paused: paused(), min: G.meta.minPlayers, players: P.match.players,
    pause: () => { setPaused(true); passCommit([]); },
    resume: () => { setPaused(false); passCommit([]); },
    remove: passRemove,
    end: () => passEnd(passSetup),
    exit: () => passEnd(() => K.go('')),
  });
}

function passEnd(then) {
  const m = P.match;
  setPaused(false);
  stopPass();
  if (m) K.store.set(key('pass'), { players: m.players, carry: m.carry });
  then();
}

// A player leaves mid-game: the game starts again without them, scores kept.
function passRemove(id) {
  const m = P.match;
  const gone = m?.players.find(p => p.id === id);
  if (!gone) return;
  const players = m.players.filter(p => p.id !== id);
  if (players.length < G.meta.minPlayers) return K.toast(L(`You need at least ${G.meta.minPlayers} players.`, `অন্তত ${G.meta.minPlayers} জন লাগবে।`));
  if (isBot(id)) K.store.set(key('bots'), Math.max(0, K.store.get(key('bots'), 0) - 1));
  else K.store.set(key('names'), K.store.get(key('names'), []).filter(n => n.trim().toLowerCase() !== gone.name.toLowerCase()));
  setPaused(false);
  P.match = G.newMatch(players.map(p => ({ id: p.id, name: p.name, score: p.score ?? 0 })), loadOptions(), m.carry);
  P.current = null;
  P.manual = false;
  K.toast(L(`${gone.name} left. The game starts again.`, `${gone.name} চলে গেল। খেলা আবার শুরু।`));
  passCommit(G.startGame(P.match, ctx()));
}

// ---------------------------------------------------------------------------
// Hosting a party. The host device is either the TV (a shared screen that
// shows the table, plays the narrator and never plays) or a player too.
// ---------------------------------------------------------------------------
const H = {
  as: 'tv', me: null, self: null, // 'tv' or 'play'; in 'play', me is the host's own player id
  link: null, info: null, roster: [], match: null, options: null, lobby: true, tick: null, sent: new Map(),
  chat: {}, chatSeq: 0, chatRate: new Map(), // secret chat: lives only on the host, only while a game runs
  devices: {}, arrived: new Map(), rosterSeen: false, // the join wall
  bots: [], // practice bots added in the lobby
  passPhone: false, seatsOf: {}, focus: {}, // TV + passed phone: the phone's players, and who it is showing
  stats: null, recap: null, // the end-of-game recap
  tab: 'me', drawSig: null, tableSeen: null, wasPending: false, wasOver: false, // host-plays screens
};

function hostChoose() {
  const big = (title, sub, to, en) => h('button', { class: 'big', type: 'button', 'data-en': en, onclick: () => K.go(to) }, title, h('small', {}, sub));
  K.mount(h('main', { class: 'menu' },
    h('div', { class: 'row-between' }, backBtn(L('← Menu', '← মেনু')), langChip()),
    h('div', { class: 'menu-head' },
      h('h1', { class: 'logo small' }, L(G.meta.title, G.meta.titleBn)),
      h('h2', {}, L('Is this device the TV?', 'এই ডিভাইসটা কি টিভি?'))),
    big(L('Yes, it’s the TV', 'হ্যাঁ, এটা টিভি'), L('A big shared screen for the room: the board, the scores, the narrator on the speaker. Nobody plays on it.', 'পুরো ঘরের বড় পর্দা: বোর্ড, স্কোর, স্পিকারে কথক। এতে কেউ খেলবে না।'), 'tv', 'Yes, it’s the TV'),
    big(L('TV + one phone passed around', 'টিভি + হাতে হাতে একটা ফোন'), L('This screen shows the table and plays the narrator. One phone scans the code and goes round the table, like one-device play: secrets stay on the phone.', 'এই পর্দায় টেবিল আর কথক। একটা ফোন কোড স্ক্যান করবে, তারপর হাতে হাতে ঘুরবে, এক ডিভাইসের মতো: গোপন সব থাকবে ফোনেই।'), 'tvpass', 'TV + one phone passed around'),
    big(L('No, I’m playing on it', 'না, আমি এতে খেলব'), L('Host and play on this device. Everyone else joins on their phone.', 'এই ডিভাইসে পার্টি খোলো আর খেলো। বাকিরা নিজের ফোনে যোগ দেবে।'), 'hostplay', 'No, I’m playing on it'),
    h('p', { class: 'hint' }, L('Either way, every phone can open the table to see the board and the scores.', 'যেভাবেই খেলো, প্রত্যেক ফোনে টেবিল খুলে বোর্ড আর স্কোর দেখা যাবে।'))));
}

// The secret chat belongs to one game. When it ends (or the host goes back to
// the lobby) every message is deleted for good: nothing is shown or kept.
function wipeChat() {
  H.chat = {};
  H.chatRate.clear();
}

function stopHost() {
  clearInterval(H.tick);
  H.tick = null;
  H.link?.close();
  H.link = null;
  H.self?.close();
  H.self = null;
  H.match = null;
  document.querySelector('.invite-veil')?.remove();
}

const joinBase = () => H.info?.urls[0] ?? null;
const joinUrl = () => (joinBase() ? `${joinBase()}/games/${G.meta.id}/#${H.passPhone ? 'shared' : 'play'}` : null);
const invite = () => h('button', { class: 'chip-btn', type: 'button', 'data-en': 'Invite', onclick: () => T.showInvite(joinUrl(), joinBase()) }, L('Invite', 'ডাকো'));

async function hostMode(as, passPhone = false) {
  H.as = as;
  H.passPhone = passPhone;
  H.focus = {};
  document.body.classList.toggle('tv', as === 'tv');
  K.mount(center(h('p', { class: 'dim' }, L('Connecting…', 'যুক্ত হচ্ছে…'))));
  try {
    H.info = await R.info();
  } catch {
    return K.mount(center(backBtn(L('← Menu', '← মেনু')),
      h('h2', {}, 'The game server isn’t running'),
      h('p', {}, 'On the laptop, double-click Play Game Night.bat. On a phone, open the Game Night app.')));
  }
  if (!H.info.hostKey) {
    return K.mount(center(backBtn(L('← Menu', '← মেনু')),
      h('h2', {}, 'Host from the device running the server'),
      h('p', {}, 'Hosting only works on the laptop (or phone) running the game server. Join as a player instead.'),
      h('button', { class: 'primary', type: 'button', onclick: () => K.go('play') }, 'Join as a player')));
  }
  H.options = loadOptions();
  H.devices = K.store.get('devices', {});
  H.rosterSeen = false;
  H.drawSig = null;
  const saved = K.store.get(key('host'), null);
  // A saved game resumes only in its own kind of mode: a party game never turns into a passed-phone one.
  if (saved?.match && Date.now() - saved.at < 6 * 3600e3 && Boolean(saved.passPhone) === passPhone) {
    H.match = saved.match;
    H.lobby = saved.lobby;
    // A reload mid-game keeps that game's chat; a finished game has none.
    Object.assign(H, { chat: saved.chat ?? {}, chatSeq: saved.chatSeq ?? 0, stats: saved.stats ?? null, recap: saved.recap ?? null, seatsOf: saved.seatsOf ?? {} });
  } else {
    H.match = null;
    H.lobby = true;
    H.stats = null;
    H.recap = null;
    H.seatsOf = {};
    wipeChat();
  }
  H.sent.clear();
  H.me = as === 'play' ? K.store.get('hostpid', null) : null;
  H.link = R.host({
    key: H.info.hostKey, game: G.meta.id, title: G.meta.title, onEvent: hostEvent,
    onDown: () => K.toast('Lost the connection to the game server'),
  });
  try { await H.link.ready; } catch { K.toast('Could not open the room'); }
  if (H.me) listenSelf();
  H.tick = setInterval(() => {
    if (!H.match || H.lobby || paused()) return;
    const ev = G.tick(H.match, ctx());
    // A game that ends on the clock wipes its chat right away, events or not.
    if (ev || (Object.keys(H.chat).length && G.publicView(H.match).phase === 'over')) hostCommit(ev ?? []);
  }, 400);
  hostDraw();
}

// When the host plays, the host device joins the room like a phone. Its stream
// only keeps it marked online; its screen is drawn here, straight from the game.
async function hostJoin(name) {
  try {
    const j = await R.join(name, K.store.get('hostpid', null) ?? undefined);
    H.me = j.pid;
    K.store.set('hostpid', j.pid);
    K.store.set('hostname', j.name);
    listenSelf();
  } catch (e) {
    K.toast(e.message);
  }
}

function listenSelf() {
  H.self?.close();
  H.self = R.listen(H.me, {
    onMessage() {}, onRoom() {},
    onGone: () => { H.self = null; H.me = null; K.store.del('hostpid'); hostDraw(); },
  });
}

function hostEvent(ev) {
  if (ev.type === 'roster') {
    // The join wall: a sound for each new arrival (not for everyone already here after a reload).
    for (const p of ev.players) {
      if (H.arrived.has(p.pid)) continue;
      H.arrived.set(p.pid, H.rosterSeen ? Date.now() : 0);
      if (H.rosterSeen && p.pid !== H.me) sfx.chime();
    }
    H.rosterSeen = true;
    H.roster = ev.players;
    H.sent.clear(); // anyone who just reconnected needs their screen again
    hostDraw();
    broadcast([]);
    return;
  }
  if (ev.type === 'act' && ev.data?.type === 'hello') {
    if (ev.data.shared && !H.seatsOf[ev.pid]) { H.seatsOf[ev.pid] = []; H.sent.delete(ev.pid); hostDraw(); broadcast([]); }
    const device = String(ev.data.device ?? '').slice(0, 24);
    if (device && H.devices[ev.pid] !== device) {
      H.devices[ev.pid] = device;
      K.store.set('devices', H.devices);
      if (!H.match || H.lobby) hostDraw();
    }
    return;
  }
  if (ev.type === 'act' && ev.data && typeof ev.data === 'object' && sharedEvent(ev.pid, ev.data)) return;
  if (!H.match || H.lobby) return;
  if (ev.type === 'act' && H.match.players.some(p => p.id === ev.pid) && ev.data && typeof ev.data === 'object') {
    if (ev.data.type === 'chat') return hostChat(ev.pid, ev.data);
    if (paused()) return; // nobody plays while the game is paused
    T.noteAct(H.stats, ev.pid);
    hostCommit(G.act(H.match, ev.pid, ev.data, ctx()));
  } else if (ev.type === 'hw' && typeof ev.data?.event === 'string' && !paused()) {
    hostCommit(G.hostAct(H.match, { type: ev.data.event }, ctx()));
  }
}

// A passed phone: it holds several players (its seats) and shows one at a time,
// exactly like one-device play. It tells the host who it is showing (focus).
function sharedEvent(pid, d) {
  if (d.type === 'seats') {
    if (H.match && !H.lobby) return true;
    const names = cleanNames((Array.isArray(d.names) ? d.names : []).map(n => String(n).slice(0, 16))).slice(0, G.meta.maxPlayers);
    H.seatsOf[pid] = names.map(name => ({ id: `${pid}/${name.toLowerCase()}`, name }));
    H.sent.delete(pid);
    hostDraw();
    broadcast([]);
    if (d.start) hostStart();
    return true;
  }
  const seats = H.seatsOf[pid];
  if (!seats) return false;
  const running = H.match && !H.lobby;
  const mine = id => seats.some(s => s.id === id);
  switch (d.type) {
    case 'focus':
      H.focus[pid] = d.seat && mine(d.seat) ? { seat: d.seat, manual: Boolean(d.manual) } : null;
      H.sent.delete(pid);
      broadcast([]);
      return true;
    case 'as':
      if (running && !paused() && mine(d.seat) && d.a && typeof d.a === 'object') { T.noteAct(H.stats, d.seat); hostCommit(G.act(H.match, d.seat, d.a, ctx())); }
      return true;
    case 'host':
      if (running && !paused() && d.a && typeof d.a === 'object') hostCommit(G.hostAct(H.match, d.a, ctx()));
      return true;
    case 'menu': // the passed phone runs the game, so it has the game menu too
      if (!running) return true;
      if (d.do === 'pause') hostPause(true);
      else if (d.do === 'resume') hostPause(false);
      else if (d.do === 'end') hostEnd();
      else if (d.do === 'remove' && H.match.players.some(p => p.id === d.id)) hostRemove(d.id);
      return true;
    case 'again':
      if (H.match) hostStart();
      return true;
    case 'lobby':
      if (running) { H.lobby = true; H.recap = null; hostCommit([{ type: 'ambience', on: false }]); }
      return true;
  }
  return false;
}

// What a passed phone gets: the next player to hand it to, or the player it is
// showing, or the table. Never the TV's job to show any of it.
function sharedBody(pid, seats, running, table) {
  if (!running) return { kind: 'sharedLobby', title: G.meta.title, names: seats.map(s => s.name) };
  const mine = seats.map(s => s.id).filter(id => H.match.players.some(q => q.id === id));
  if (!mine.length) return { kind: 'wait', title: G.meta.title, text: 'A game is running. You’ll be dealt in next game. Open the table to watch.', table };
  const names = Object.fromEntries(H.match.players.map(q => [q.id, q.name]));
  const pend = G.pending(H.match).filter(id => mine.includes(id));
  let f = H.focus[pid];
  if (f && (!mine.includes(f.seat) || (!f.manual && !pend.includes(f.seat)))) f = H.focus[pid] = null;
  if (f) return { kind: 'shared', names, focus: f.seat, manual: f.manual, view: G.playerView(H.match, f.seat) };
  if (pend.length) return { kind: 'shared', names, handoff: pend[0], label: table.handoffLabel ?? null };
  return { kind: 'shared', names, table };
}

const seatIds = () => Object.values(H.seatsOf).flat().map(s => s.id);

// The host's game menu: pause, remove a player, end the game.
function hostMenu() {
  if (!H.match || H.lobby) return;
  openGameMenu({
    paused: paused(), min: G.meta.minPlayers, players: H.match.players, me: H.me,
    pause: () => hostPause(true), resume: () => hostPause(false), remove: hostRemove, end: hostEnd,
  });
}
function hostPause(on) {
  setPaused(on);
  H.sent.clear(); // every phone gets the paused screen, or its game back with the new clock
  H.drawSig = null;
  hostCommit([]);
}
function hostEnd() {
  setPaused(false);
  H.lobby = true;
  H.recap = null;
  hostCommit([{ type: 'ambience', on: false }]);
}
// A player leaves mid-game: the game starts again without them, scores kept.
function hostRemove(id) {
  if (H.match.players.length - 1 < G.meta.minPlayers) return K.toast(L(`You need at least ${G.meta.minPlayers} players.`, `অন্তত ${G.meta.minPlayers} জন লাগবে।`));
  const name = hName(id);
  const phone = Object.keys(H.seatsOf).find(pid => H.seatsOf[pid].some(s => s.id === id));
  if (isBot(id)) H.bots = H.bots.filter(b => b.pid !== id);
  else if (phone) H.seatsOf[phone] = H.seatsOf[phone].filter(s => s.id !== id);
  else if (id !== H.me) { H.link.kick(id); H.roster = H.roster.filter(p => p.pid !== id); }
  K.toast(L(`${name} left. The game starts again.`, `${name} চলে গেল। খেলা আবার শুরু।`));
  hostStart();
}

function hostCommit(events) {
  const running = H.match && !H.lobby;
  const over = running && G.publicView(H.match).phase === 'over';
  if (!running || over) wipeChat();
  if (running) {
    H.stats ??= T.newStats(H.match.players);
    T.notePending(H.stats, G.pending(H.match));
    if (over && !H.stats.done) finishGame();
  }
  K.store.set(key('host'), { match: H.match, lobby: H.lobby, at: Date.now(), chat: H.chat, chatSeq: H.chatSeq, stats: H.stats, recap: H.recap, seatsOf: H.seatsOf, passPhone: H.passPhone });
  playEvents(events, 'host');
  hostDraw();
  sendWhenQuiet(events ?? []);
  scheduleBots('host');
}

// The game just ended: awards for the recap, and the winners into the Hall of Fame.
function finishGame() {
  H.stats.done = true;
  let extra = [];
  try { extra = G.recap?.(H.match) ?? []; } catch { extra = []; }
  H.recap = T.awards(H.stats, H.match.players, extra);
  T.recordWin(G.meta.id, H.recap.winners);
}

// The chats this player is in right now, as the game decides: a living
// teammate gets the team chat, a dead player gets the ghost chat, and nobody
// gets both. Each channel only ever carries its own messages.
function channelsFor(pid) {
  return (G.chatChannels?.(H.match, pid) ?? []).map(c => ({ ...c, messages: H.chat[c.id] ?? [] }));
}

function hostChat(pid, data) {
  const channel = (G.chatChannels?.(H.match, pid) ?? []).find(c => c.id === data.channel);
  const text = typeof data.text === 'string' ? data.text.replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX) : '';
  const now = Date.now();
  if (!channel || !text || now - (H.chatRate.get(pid) ?? 0) < 300) return;
  H.chatRate.set(pid, now);
  const list = (H.chat[channel.id] ??= []);
  list.push({ id: ++H.chatSeq, from: pid, name: hName(pid), text, at: now });
  if (list.length > 300) list.splice(0, list.length - 300);
  hostCommit([]);
}

const hName = id => H.match?.players.find(p => p.id === id)?.name ?? H.roster.find(p => p.pid === id)?.name ?? '?';
const mountAll = (...nodes) => K.mount(...nodes.filter(Boolean));

function hostCtx() {
  return {
    mode: 'party', passPhone: H.passPhone, nameOf: hName, players: H.match.players, narratorToggle,
    online: H.roster.filter(p => p.online).flatMap(p => H.seatsOf[p.pid]?.map(s => s.id) ?? [p.pid]),
    act: a => hostCommit(G.hostAct(H.match, a, ctx())),
    again: hostStart,
    lobby: () => { H.lobby = true; H.recap = null; hostCommit([{ type: 'ambience', on: false }]); },
  };
}

// The end of a game: the result shows first; a few seconds later the TV turns
// to the recap (the night in numbers), a page of its own so nothing scrolls.
let recapTimer = null;
function scrollToRecap() {
  clearTimeout(recapTimer);
  recapTimer = setTimeout(() => { if (H.recap && !H.lobby) { H.recapPage = true; H.drawSig = null; hostDraw(); } }, 7000);
}
const recapPage = recap => h('main', { class: 'wide center recap-page' }, recap,
  h('button', { class: 'ghost', type: 'button', 'data-en': '← Results', onclick: () => { H.recapPage = false; H.drawSig = null; hostDraw(); } }, L('← Results', '← ফলাফল')));
const recapButton = () => h('button', { class: 'ghost', type: 'button', 'data-en': 'The night in numbers', onclick: () => { H.recapPage = true; H.drawSig = null; hostDraw(); } }, L('The night in numbers →', 'রাতের হিসাব →'));

function hostDraw() {
  if (!H.match || H.lobby) { H.drawSig = null; return K.render(() => K.mount(lobbyScreen())); }
  if (paused()) { H.drawSig = null; return K.render(() => K.mount(pausedScreen(() => hostPause(false), hostMenu))); }
  const view = G.publicView(H.match);
  const recap = view.phase === 'over' && H.recap ? T.recapNode(H.recap) : null;
  if (H.as === 'play') return playDraw(view, recap);
  const online = H.roster.filter(p => p.online).length;
  if (recap && !H.recapShown) { H.recapShown = true; scrollToRecap(); }
  if (!recap) H.recapShown = H.recapPage = false;
  const bar = h('div', { class: 'tv-bar' }, h('span', { class: 'dim' }, H.passPhone
      ? (H.roster.some(p => H.seatsOf[p.pid] && p.online) ? L('The passed phone is connected', 'হাতের ফোন যুক্ত আছে') : L('The passed phone is not connected', 'হাতের ফোন যুক্ত নেই'))
      : L(`${online} of ${H.match.players.length} phones connected`, `${H.match.players.length} টা ফোনের ${online} টা যুক্ত`)), langChip(), invite());
  if (recap && H.recapPage) return K.render(() => mountAll(bar, recapPage(recap), menuButton(hostMenu)));
  K.render(() => mountAll(
    bar,
    U.host(view, hostCtx()),
    recap && recapButton(),
    menuButton(hostMenu)));
}

// The host who plays switches between their own screen and the table. Their
// screen is only redrawn when it changes, so other players' taps never rebuild
// buttons under the host's thumb; a dot on TABLE says something happened there.
function playDraw(view, recap) {
  const me = H.me;
  const inMatch = Boolean(me) && H.match.players.some(p => p.id === me);
  const pending = inMatch && G.pending(H.match).includes(me);
  const over = view.phase === 'over';
  if (pending && !H.wasPending) H.tab = 'me';
  if (over && !H.wasOver) H.tab = 'table';
  if (!inMatch) H.tab = 'table';
  H.wasPending = pending;
  H.wasOver = over;
  const mine = inMatch ? G.playerView(H.match, me) : null;
  const tableSig = JSON.stringify([view, Boolean(recap)]);
  const sig = JSON.stringify([H.tab, H.tab === 'me' ? mine : tableSig]);
  if (H.tab === 'table') H.tableSeen = tableSig;
  const fresh = H.tab === 'me' && tableSig !== H.tableSeen;
  if (sig === H.drawSig) {
    document.querySelector('.host-tabs [data-tab=table]')?.classList.toggle('new', fresh);
    return;
  }
  H.drawSig = sig;
  const tab = (id, label, en) => h('button', {
    type: 'button', 'data-tab': id, 'data-en': en, class: [H.tab === id && 'on', id === 'table' && fresh && 'new'].filter(Boolean).join(' '),
    disabled: id === 'me' && !inMatch,
    onclick: () => { H.tab = id; H.drawSig = null; hostDraw(); },
  }, label);
  const bar = h('div', { class: 'host-tabs', role: 'tablist' }, tab('me', L('My screen', 'আমার পর্দা'), 'My screen'), tab('table', L('Table', 'টেবিল'), 'Table'), invite());
  const body = H.tab === 'me'
    ? K.withHelp(U.player(mine, {
      mode: 'party', me, nameOf: hName,
      act: a => { T.noteAct(H.stats, me); hostCommit(G.act(H.match, me, a, ctx())); },
    }), G.help?.(mine) ?? [])
    : U.host(view, hostCtx());
  if (H.tab === 'table' && recap && H.recapPage) return K.render(() => mountAll(bar, recapPage(recap), menuButton(hostMenu)));
  K.render(() => mountAll(bar, body, H.tab === 'table' && recap && recapButton(), menuButton(hostMenu)));
}

// While the narrator speaks a line, the phones' next screen waits, so nobody
// races ahead of the story; events pile up and go out together.
let heldEvents = [];
let holding = false;
function sendWhenQuiet(events) {
  heldEvents.push(...events);
  if (holding) return;
  holding = true;
  whenQuiet(() => { holding = false; const ev = heldEvents; heldEvents = []; broadcast(ev); });
}

// Each phone gets only its own view, plus the table (the public view, never a
// secret). Unchanged messages aren't re-sent, so buttons don't get rebuilt
// under someone's thumb.
function broadcast(events) {
  if (!H.link) return;
  const shared = events.filter(e => !e.to && e.type !== 'say' && e.type !== 'ambience');
  const running = H.match && !H.lobby;
  const table = running ? G.publicView(H.match) : null;
  const batch = [];
  for (const p of H.roster) {
    if (!p.online || p.pid === H.me) continue;
    const seats = H.seatsOf[p.pid];
    const inMatch = running && H.match.players.some(q => q.id === p.pid);
    const body = running && paused() ? { kind: 'paused', control: Boolean(seats), names: seats ? Object.fromEntries(H.match.players.map(q => [q.id, q.name])) : undefined }
      : seats ? sharedBody(p.pid, seats, running, table) : inMatch ? { kind: 'view', view: G.playerView(H.match, p.pid), chat: channelsFor(p.pid), table }
      : running ? { kind: 'wait', title: G.meta.title, text: 'A game is running. You’ll be dealt in next game. Open the table to watch.', table }
      : { kind: 'lobby', title: G.meta.title, players: H.roster.map(r => r.name) };
    const mine = [...shared, ...events.filter(e => e.to?.some(id => id === p.pid || seats?.some(s => s.id === id)))];
    const sig = JSON.stringify(body);
    if (sig === H.sent.get(p.pid) && !mine.length) continue;
    H.sent.set(p.pid, sig);
    batch.push([p.pid, { ...body, events: mine, now: gameNow() }]);
  }
  if (batch.length) H.link.send(batch);
}

function hostStart() {
  const roster = [...H.roster.flatMap(p => H.seatsOf[p.pid]?.map(s => ({ id: s.id, name: s.name })) ?? [{ id: p.pid, name: p.name }]), ...H.bots.map(b => ({ id: b.pid, name: b.name }))];
  if (roster.length < G.meta.minPlayers) return K.toast(`You need at least ${G.meta.minPlayers} players.`);
  if (roster.length > G.meta.maxPlayers) return K.toast(`${G.meta.maxPlayers} players max. Remove someone first.`);
  setPaused(false);
  K.store.set(key('options'), H.options);
  const prev = H.match;
  const same = prev && prev.players.map(p => p.id).sort().join() === roster.map(p => p.id).sort().join();
  if (same) {
    prev.options = { ...H.options };
    for (const p of prev.players) p.name = roster.find(r => r.id === p.id).name;
  } else {
    H.match = G.newMatch(roster.map(p => ({ ...p, score: prev?.players.find(q => q.id === p.id)?.score ?? 0 })), H.options, prev?.carry);
  }
  H.lobby = false;
  H.recap = null;
  H.stats = T.newStats(H.match.players);
  H.tab = 'me';
  H.wasOver = false;
  H.drawSig = null;
  wipeChat(); // new game, new chat
  hostCommit(G.startGame(H.match, ctx()));
}

// The lobby. On the TV it is the join wall: a big code to scan and everyone
// arriving with their device. When the host plays, they join here first.
function lobbyScreen() {
  const base = joinBase();
  const tv = H.as === 'tv';
  const n = H.roster.reduce((t, p) => t + (H.seatsOf[p.pid]?.length ?? 1), 0) + H.bots.length;
  const min = G.meta.minPlayers;
  const scoreOf = pid => H.match?.players.find(p => p.id === pid)?.score ?? 0;
  const now = Date.now();
  const botCards = H.bots.map(b => T.arrivalCard({ pid: b.pid, name: b.name, online: true }, {
    device: L('Bot', 'বট'), score: scoreOf(b.pid), onRemove: () => { H.bots = H.bots.filter(x => x !== b); hostDraw(); },
  }));
  const passed = L('Passed phone', 'হাতের ফোন');
  const cards = H.roster.flatMap(p => {
    const seats = H.seatsOf[p.pid];
    if (seats?.length) return seats.map(s => T.arrivalCard({ pid: s.id, name: s.name, online: p.online }, { device: passed, score: scoreOf(s.id), onRemove: () => H.link.kick(p.pid) }));
    if (seats) return [T.arrivalCard({ ...p, name: L('Passed phone: typing names…', 'হাতের ফোন: নাম লেখা হচ্ছে…') }, { device: H.devices[p.pid], onRemove: () => H.link.kick(p.pid) })];
    const age = now - (H.arrived.get(p.pid) ?? 0);
    const card = T.arrivalCard(p, {
      device: p.pid === H.me ? T.deviceKind() : H.devices[p.pid], fresh: age < 1400, me: p.pid === H.me, score: scoreOf(p.pid),
      onRemove: p.pid === H.me ? null : () => H.link.kick(p.pid),
    });
    if (age < 1400) card.style.animationDelay = `-${age}ms`;
    return card;
  });
  let nameInput = null;
  const joinMe = () => { const v = nameInput.value.trim(); if (v) hostJoin(v); else nameInput.focus(); };
  const meRow = !tv && !H.me && h('div', { class: 'me-join' },
    h('p', { class: 'field-label' }, L('You’re playing too. Your name:', 'তুমিও খেলছ। তোমার নাম:')),
    h('div', { class: 'name-row' },
      nameInput = h('input', { value: K.store.get('hostname', ''), placeholder: L('Your name', 'তোমার নাম'), maxlength: 16, 'aria-label': 'Your name', onkeydown: e => { if (e.key === 'Enter') joinMe(); } }),
      h('button', { class: 'primary', type: 'button', 'data-en': 'Join as a player', onclick: joinMe }, L('Join as a player', 'খেলোয়াড় হিসেবে যোগ দাও'))));
  const switchTo = () => {
    if (H.me) H.link.kick(H.me);
    K.store.del('hostpid');
    K.go(tv ? 'hostplay' : 'tv');
  };
  return h('main', { class: `wide host-lobby${tv ? ' tv-lobby' : ' scrolls'}` }, // the TV's join wall fits the screen; a host's phone lobby (with settings) may scroll
    h('section', { class: 'join-panel' },
      h('h1', { class: 'logo small' }, G.meta.title),
      tv && h('p', { class: 'join-call' }, H.passPhone ? L('Scan with the phone you’ll pass around', 'যে ফোনটা হাতে হাতে ঘুরবে, সেটা দিয়ে স্ক্যান করো') : L('Scan to join', 'স্ক্যান করে যোগ দাও')),
      T.qrNode(joinUrl(), tv ? 300 : 220),
      h('p', { class: 'url' }, base ? base.replace(/^http:\/\//, '') : 'Not connected to WiFi'),
      h('p', { class: 'hint' }, H.info.app
        ? 'Phones with the Game Night app see this room by themselves. Everyone else: scan the code.'
        : 'Scan with a phone camera, or type the address and tap Join. Phones must be on the same WiFi.'),
      H.info.urls.length > 1 && h('p', { class: 'hint' }, `Other addresses: ${H.info.urls.slice(1).map(u => u.replace(/^http:\/\//, '')).join('  ')}`)),
    h('section', { class: 'lobby-side' },
      h('div', { class: 'row-between' }, backBtn(L('← Menu', '← মেনু')), h('div', { class: 'chips' }, langChip(), narratorToggle())),
      meRow,
      h('h2', {}, L(`Players (${n})`, `খেলোয়াড় (${n})`)),
      cards.length + botCards.length ? h('ul', { class: 'lobby-list arrivals' }, cards, botCards) : h('p', { class: 'dim' }, L('Nobody yet. Scan the code to join.', 'এখনো কেউ নেই। কোড স্ক্যান করে যোগ দাও।')),
      addBotBtn(n, G.meta.maxPlayers, () => { const k = (H.bots.at(-1)?.k ?? 0) + 1; H.bots.push({ pid: `bot:${k}`, k, name: botName(k) }); hostDraw(); }),
      h('button', { class: 'primary', type: 'button', disabled: n < min, onclick: hostStart, 'data-en': n < min ? 'Need more' : H.match ? 'Start next game' : 'Start game' },
        n < min ? L(`Need ${min - n} more player${min - n > 1 ? 's' : ''}`, `আরও ${min - n} জন দরকার`) : H.match ? L('Start next game', 'পরের খেলা শুরু') : L('Start game', 'খেলা শুরু')),
      // Settings, the Hall of Fame and the rarer buttons live in a panel, so the join wall fits the screen.
      h('button', { class: 'ghost', type: 'button', 'data-en': 'Settings', onclick: () => openPanel(L('Settings', 'সেটিংস'),
        K.optionsForm(G.options, H.options, () => K.store.set(key('options'), H.options)),
        T.hallNode(G.meta.id),
        h('button', { class: 'link', type: 'button', onclick: () => { closePanel(); switchTo(); } }, tv ? 'I want to play on this device instead' : 'Make this device the TV instead'),
        H.match && h('button', { class: 'link', type: 'button', onclick: () => { closePanel(); H.match = null; K.store.del(key('host')); hostDraw(); } }, 'Reset scores'),
        !H.info.app && h('button', { class: 'link', type: 'button', onclick: () => { closePanel(); shutdown(); } }, 'Shut down the game server')) }, L('⚙ Settings', '⚙ সেটিংস'))));
}

// A panel over the screen (settings and the like). It may scroll; the screen under it never does.
let panel = null;
function closePanel() { panel?.remove(); panel = null; }
function openPanel(title, ...kids) {
  closePanel();
  panel = h('div', { class: 'invite-veil sheet-veil', onclick: e => { if (e.target === panel) closePanel(); } },
    h('div', { class: 'sheet', role: 'dialog', 'aria-label': title },
      h('div', { class: 'row-between' }, h('h2', {}, title), h('button', { class: 'chip-btn', type: 'button', 'data-en': 'Close', onclick: closePanel }, L('Close', 'বন্ধ'))),
      ...kids.filter(Boolean)));
  document.body.append(panel);
}

async function shutdown() {
  if (!confirm('Close the room and stop the game server on this laptop?')) return;
  K.store.del(key('host'));
  await H.link?.closeRoom();
  await H.link?.shutdown();
  stopHost();
  K.mount(center(h('h2', {}, 'Server stopped'), h('p', { class: 'dim' }, 'You can close this window. Double-click Play Game Night.bat to play again.')));
}

// ---------------------------------------------------------------------------
// A player's phone (party)
// ---------------------------------------------------------------------------
const Y = { pid: null, sub: null, sig: null, chat: null, peek: null, hello: false, last: null, shared: false };
const pidKey = () => (Y.shared ? 'sharedpid' : 'pid');

function stopPlay() {
  Y.sub?.close();
  Y.sub = null;
  Y.chat?.hide();
  Y.peek?.hide();
}

function playMode(shared) {
  Y.shared = shared;
  Y.pid = K.store.get(pidKey(), null);
  if (Y.pid) connect();
  else if (shared) sharedJoin();
  else joinScreen();
}

// The passed phone joins the room by itself, then asks who is playing.
async function sharedJoin(message) {
  stopPlay();
  K.mount(center(h('p', { class: 'dim' }, message ?? L('Connecting…', 'যুক্ত হচ্ছে…'))));
  try {
    const j = await R.join(L('Passed phone', 'হাতের ফোন'), Y.pid ?? undefined);
    Y.pid = j.pid;
    K.store.set(pidKey(), j.pid);
    connect();
  } catch (e) {
    K.mount(center(h('h2', {}, L('Can’t reach the TV', 'টিভি পাওয়া যাচ্ছে না')), h('p', { class: 'dim' }, L('Same WiFi as the laptop?', 'ল্যাপটপের একই ওয়াইফাইতে আছ?')),
      h('button', { class: 'primary', type: 'button', 'data-en': 'Try again', onclick: () => sharedJoin() }, L('Try again', 'আবার চেষ্টা করো'))));
  }
}

function joinScreen(message) {
  stopPlay();
  const input = h('input', { value: K.store.get('name', ''), placeholder: L('Your name', 'তোমার নাম'), maxlength: 16, autocomplete: 'off', enterkeyhint: 'go', 'aria-label': 'Your name' });
  const submit = async () => {
    const name = input.value.trim();
    if (!name) return input.focus();
    try {
      const j = await R.join(name, Y.pid);
      Y.pid = j.pid;
      K.store.set(pidKey(), j.pid);
      K.store.set('name', j.name);
      connect();
    } catch (e) {
      K.toast(e.message.startsWith('HTTP') || e.message === 'Failed to fetch' ? 'Can’t reach the game. Same WiFi as the host?' : e.message);
    }
  };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  K.mount(center(
    h('div', { class: 'row-between' }, h('span'), langChip()),
    h('h1', { class: 'logo' }, L(G.meta.title, G.meta.titleBn)),
    message && h('p', {}, message),
    input,
    h('button', { class: 'primary', type: 'button', 'data-en': 'Join the game', onclick: submit }, L('Join the game', 'খেলায় যোগ দাও'))));
  input.focus();
}

// The table on a phone: the host's shared screen, read only.
function peekScreen(view) {
  const names = new Map((view.players ?? []).map(p => [p.id, p.name]));
  try {
    return U.host(view, {
      mode: 'party', viewer: true, nameOf: id => names.get(id) ?? '?', players: view.players ?? [], online: [],
      narratorToggle: () => null, act() {}, again() {}, lobby() {},
    });
  } catch {
    return h('p', { class: 'dim' }, 'The table can’t be shown on this phone right now.');
  }
}

function connect() {
  stopPlay();
  Y.sig = null;
  Y.hello = false;
  Y.chat ??= createChatOverlay((channel, text) => R.send(Y.pid, { type: 'chat', channel, text }));
  Y.peek ??= T.createTablePeek(peekScreen);
  K.mount(center(h('p', { class: 'dim' }, L('Connecting…', 'যুক্ত হচ্ছে…'))));
  // Tell the host what this device is, for the join wall.
  const hello = () => { if (!Y.hello) { Y.hello = true; R.send(Y.pid, { type: 'hello', device: T.deviceKind(), shared: Y.shared }); } };
  Y.sub = R.listen(Y.pid, {
    onRoom: room => {
      if (!room) {
        Y.sig = null;
        Y.hello = false;
        Y.peek.hide();
        K.render(() => K.mount(center(h('h2', {}, L('You’re in', 'তুমি ঢুকে গেছ')), h('p', { class: 'dim' }, L('Waiting for the host to open a game…', 'হোস্ট খেলা খোলার অপেক্ষা…')))));
      } else if (room.game !== G.meta.id) {
        location.href = `/games/${room.game}/#play`;
      } else {
        hello();
      }
    },
    onMessage: msg => {
      hello();
      Y.last = msg;
      if (typeof msg.now === 'number') K.setClockOffset(msg.now - Date.now());
      playEvents(msg.events, 'player');
      // Chat and the table live in their own drawers: they never redraw the game screen.
      Y.chat.update(msg.kind === 'view' ? msg.chat : [], Y.pid);
      Y.peek.update(msg.kind === 'shared' ? null : msg.table ?? null);
      const sig = JSON.stringify([msg.kind, msg.view, msg.players, msg.text, msg.names, msg.handoff, msg.focus, msg.manual, msg.kind === 'shared' ? msg.table : null]);
      if (sig === Y.sig) return;
      Y.sig = sig;
      K.render(() => K.mount(...[playerScreen(msg), msg.kind === 'shared' && menuButton(sharedMenu(msg))].filter(Boolean)));
    },
    onGone: () => {
      Y.pid = null;
      K.store.del(pidKey());
      if (Y.shared) return sharedJoin();
      joinScreen('You were removed, or the game restarted. Join again.');
    },
  });
}

// The passed phone's screens: who's playing (in the lobby), then one-device play.
function sharedScreen(msg) {
  const send = d => R.send(Y.pid, d);
  if (msg.kind === 'sharedLobby') {
    const names = msg.names?.length ? [...msg.names] : K.store.get(key('names'), Array(Math.max(4, G.meta.minPlayers)).fill(''));
    const list = h('div', { class: 'names' });
    const draw = () => list.replaceChildren(...names.map((n, i) => h('div', { class: 'name-row' },
      h('input', { value: n, placeholder: `Player ${i + 1}`, maxlength: 16, 'aria-label': `Player ${i + 1} name`, oninput: e => { names[i] = e.target.value; } }),
      names.length > 1 && h('button', { class: 'x', type: 'button', 'aria-label': 'Remove player', onclick: () => { names.splice(i, 1); draw(); } }, '×'))));
    draw();
    const start = () => {
      const clean = cleanNames(names);
      if (clean.length < G.meta.minPlayers) return K.toast(L(`You need at least ${G.meta.minPlayers} players.`, `অন্তত ${G.meta.minPlayers} জন লাগবে।`));
      if (clean.length > G.meta.maxPlayers) return K.toast(L(`${G.meta.maxPlayers} players max.`, `সর্বোচ্চ ${G.meta.maxPlayers} জন।`));
      K.store.set(key('names'), names);
      send({ type: 'seats', names: clean, start: true });
    };
    return h('main', { class: 'scrolls' },
      h('div', { class: 'row-between' }, h('h2', {}, L('Who’s playing?', 'কে কে খেলছে?')), langChip()),
      h('p', { class: 'hint' }, L('This phone goes round the table. The TV shows the rest. Settings are on the TV.', 'এই ফোন হাতে হাতে ঘুরবে। বাকি সব টিভিতে। সেটিংস টিভিতে।')),
      list,
      h('button', { class: 'ghost', type: 'button', 'data-en': '+ Add player', onclick: () => { if (names.length < G.meta.maxPlayers) { names.push(''); draw(); list.lastChild.querySelector('input').focus(); } } }, L('+ Add player', '+ খেলোয়াড় যোগ')),
      h('button', { class: 'primary', type: 'button', 'data-en': 'Start', onclick: start }, L('Start', 'শুরু')));
  }
  const nameOf = id => msg.names?.[id] ?? '?';
  if (msg.handoff) return K.handoff(nameOf(msg.handoff), msg.label, () => send({ type: 'focus', seat: msg.handoff }));
  if (msg.focus) {
    return K.withHelp(U.player(msg.view, {
      mode: 'pass', me: msg.focus, nameOf, manual: msg.manual,
      act: a => send({ type: 'as', seat: msg.focus, a }),
      done: () => send({ type: 'focus', seat: null }),
    }), G.help?.(msg.view) ?? []);
  }
  return U.host(msg.table, {
    mode: 'pass', nameOf, players: Object.entries(msg.names ?? {}).map(([id, name]) => ({ id, name })), narratorToggle: () => null,
    act: a => send({ type: 'host', a }),
    actAs: (seat, a) => send({ type: 'as', seat, a }),
    secretTurn: seat => K.render(() => K.mount(K.handoff(nameOf(seat), 'Secret turn', () => send({ type: 'focus', seat, manual: true })))),
    again: () => send({ type: 'again' }),
    lobby: () => send({ type: 'lobby' }),
  });
}

// The passed phone runs the game, so it gets the game menu; the TV obeys it.
const sharedMenu = msg => () => openGameMenu({
  paused: msg.kind === 'paused', min: G.meta.minPlayers,
  players: Object.entries(msg.names ?? {}).map(([id, name]) => ({ id, name })),
  pause: () => R.send(Y.pid, { type: 'menu', do: 'pause' }),
  resume: () => R.send(Y.pid, { type: 'menu', do: 'resume' }),
  remove: id => R.send(Y.pid, { type: 'menu', do: 'remove', id }),
  end: () => R.send(Y.pid, { type: 'menu', do: 'end' }),
});

function playerScreen(msg) {
  if (msg.kind === 'paused') return pausedScreen(msg.control ? () => R.send(Y.pid, { type: 'menu', do: 'resume' }) : null, msg.control ? sharedMenu(msg) : null);
  if (msg.kind === 'shared' || msg.kind === 'sharedLobby') return sharedScreen(msg);
  if (msg.kind === 'view') {
    const names = new Map((msg.view.players ?? []).map(p => [p.id, p.name]));
    return K.withHelp(U.player(msg.view, { mode: 'party', me: Y.pid, nameOf: id => names.get(id) ?? '?', act: a => R.send(Y.pid, a) }), G.help?.(msg.view) ?? []);
  }
  if (msg.kind === 'lobby') {
    return center(
      h('div', { class: 'row-between' }, h('span'), langChip()),
      h('h1', { class: 'logo small' }, L(msg.title, G.meta.titleBn)),
      h('h2', {}, L('You’re in', 'তুমি ঢুকে গেছ')),
      h('p', { class: 'dim' }, L('Waiting for the host to start.', 'হোস্ট শুরু করার অপেক্ষা।')),
      K.tipNode(),
      h('ul', { class: 'lobby-list' }, msg.players.map(n => h('li', {}, h('span', {}, n)))),
      h('button', { class: 'link', type: 'button', onclick: () => joinScreen() }, L('Change my name', 'নাম বদলাও')));
  }
  return center(h('h2', {}, L('Hang tight', 'একটু দাঁড়াও')), h('p', { class: 'dim' }, L(msg.text, 'খেলা চলছে। পরের খেলায় তুমি ঢুকবে। টেবিল খুলে দেখতে পারো।')), K.tipNode());
}
