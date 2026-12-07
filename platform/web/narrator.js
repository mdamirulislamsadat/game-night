// The narrator, on the host device: the owner's own recorded voice, with
// subtitles timed to it. No computer speech voice (the owner rejected it).
//  - say(text, { clip, core }) plays platform/web/voice/my-<clip>.mp3 and shows
//    its words at the bottom of the screen as they are spoken, in the device's
//    language (subtitles come from voice/lines.json).
//  - say(text) with no clip just shows the text as a subtitle for a moment.
// Three levels: 'big' (only big moments, each once a game), 'all', 'off'.
// Small lines never nag: the same one waits a few minutes before it plays
// again, and there's a breather between small lines. Created by S.A.D.A.T.
import { store } from './kit.js';
import { tr } from './i18n.js';

const LEVELS = ['big', 'all', 'off'];
let level = store.get('narrator.level', store.get('narrator.muted', false) ? 'off' : 'big');
if (!LEVELS.includes(level)) level = 'big';

export const narrator = {
  get muted() { return level === 'off'; },
  get level() { return level; },
  // Big moments → Everything → Off → Big moments.
  toggle() {
    level = LEVELS[(LEVELS.indexOf(level) + 1) % LEVELS.length];
    store.set('narrator.level', level);
    if (level === 'off') stop();
    return level === 'off';
  },
};

const SAME_CLIP_WAIT = 4 * 60e3;   // a small line doesn't repeat within four minutes
const SMALL_GAP = 20e3;            // and small lines leave twenty seconds between them
const lastPlayed = new Map();
let lastSmall = 0;

let subtitles = null;
const loadSubtitles = () => (subtitles ??= fetch(new URL('./voice/lines.json', import.meta.url).href).then(r => r.json()).catch(() => ({})));

// The queue: long lines play whole, one after another, and are never dropped;
// a dice number waits its turn. While a long line plays the narrator is
// 'busy': the game holds the next move (a sound-wave shows on screen) so
// nothing talks over anything. Tests (navigator.webdriver) skip the audio.
const queue = [];
let playing = null;
let playingLong = false;
const quietWaiters = [];
const silentTests = typeof navigator !== 'undefined' && navigator.webdriver;

export const busy = () => playingLong || queue.some(q => !q.short);
export function whenQuiet(fn) { if (!busy()) fn(); else quietWaiters.push(fn); }
function settle() {
  document.body?.classList.toggle('narrating', busy());
  if (busy()) return;
  const fns = quietWaiters.splice(0);
  for (const fn of fns) { try { fn(); } catch { /* a waiter's problem stays its own */ } }
}

// ---------------------------------------------------------------------------
// Subtitles: a bar at the bottom; words appear as they are spoken.
// ---------------------------------------------------------------------------
let bar = null;
function subtitleBar() {
  if (bar?.isConnected) return bar;
  bar = document.createElement('div');
  bar.className = 'subtitle';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');
  document.body.append(bar);
  return bar;
}
function showWords(text, shown) {
  const el = subtitleBar();
  const words = text.split(' ');
  el.replaceChildren(...words.map((w, i) => { const s = document.createElement('span'); s.textContent = w + ' '; if (i >= shown) s.className = 'later'; return s; }));
  el.classList.add('on');
}
function hideSubtitle(delay = 900) {
  clearTimeout(hideSubtitle.t);
  hideSubtitle.t = setTimeout(() => bar?.classList.remove('on'), delay);
}

function stop() {
  queue.length = 0;
  try { playing?.pause(); } catch { /* fine */ }
  playing = null;
  playingLong = false;
  hideSubtitle(0);
  settle();
}

async function next() {
  if (playing || !queue.length) { settle(); return; }
  const item = queue.shift();
  const clip = item.clip;
  playingLong = !item.short;
  settle();
  const subs = await loadSubtitles();
  try {
    const audio = playing = new Audio(new URL(`./voice/my-${clip}.mp3`, import.meta.url).href);
    // Dice numbers need no subtitle: the big dice already show them.
    const text = subs[clip] && !clip.startsWith('num-') ? tr(subs[clip]) : '';
    let raf = 0;
    const follow = () => {
      if (playing !== audio) return;
      if (text && audio.duration) {
        const words = text.split(' ').length;
        showWords(text, Math.min(words, Math.ceil((audio.currentTime / audio.duration) * words * 1.08)));
      }
      raf = requestAnimationFrame(follow);
    };
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      if (text) showWords(text, Infinity);
      hideSubtitle(1400);
      // A breath after a long line, before the game moves on.
      setTimeout(() => { playing = null; playingLong = false; next(); }, item.short ? 150 : 700);
    };
    audio.onplay = () => { if (text) showWords(text, 0); follow(); };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
    // Never hold the game forever if a clip stalls.
    setTimeout(done, 25000);
  } catch { playing = null; playingLong = false; settle(); }
}

// say(text) shows text as a subtitle; say(text, { clip, core }) plays a
// recorded clip with its subtitle (core = a big moment, played even at 'big').
// short = a one-word clip like a dice number: plays every time, at any level
// but off, never jumps the queue and never holds the game.
export function say(text, { clip = null, core = false, short = false } = {}) {
  if (level === 'off') return;
  if (!clip) {
    if (!text) return;
    showWords(tr(text), Infinity);
    hideSubtitle(Math.min(7000, 1800 + String(tr(text)).length * 60));
    return;
  }
  if (silentTests) return;
  if (short) { if (queue.filter(q => q.short).length < 2) queue.push({ clip, short: true }); return next(); }
  if (level === 'big' && !core) return;
  const now = Date.now();
  if (!core) {
    if (now - (lastPlayed.get(clip) ?? -Infinity) < SAME_CLIP_WAIT || now - lastSmall < SMALL_GAP) return;
    lastSmall = now;
  }
  lastPlayed.set(clip, now);
  queue.push({ clip, short: false });
  next();
}
