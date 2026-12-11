// Plays every game for real in Chrome, start to finish: one-device mode and a
// phone party (host screen + separate phones). Along the way it rotates
// screens between tablet and phone sizes, checks that nothing ever spills off
// the side of the screen, and tests the secret chat. Fails on any page error.
//
//   npm run e2e                 (needs Google Chrome or Edge installed)
//   GAMES=nashkota npm run e2e   (just one game)
// Screenshots go to SHOTS (default: a temp folder, printed at the end).
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startRelay } from './server.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOTS = process.env.SHOTS ?? path.join(tmpdir(), 'game-night-shots');
const ONLY = process.env.GAMES?.split(',');
const PORT = 3700 + Math.floor(Math.random() * 100);
const BASE = `http://localhost:${PORT}`;
const BROWSERS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
// Galaxy Tab S10 FE-ish tablet in both orientations, and a phone both ways.
const VIEW = {
  tabletLand: { width: 1280, height: 800, deviceScaleFactor: 1.5, hasTouch: true },
  tabletPort: { width: 800, height: 1280, deviceScaleFactor: 1.5, hasTouch: true },
  phonePort: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  phoneLand: { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const END_BUTTONS = ['Play again', 'New tournament', 'New war', 'New dungeon'];
const NAMES = ['Rafi', 'Nusrat', 'Tanvir', 'Mim', 'Arif', 'Sara', 'Kabir', 'Lamia'];
const LONG = 'Maximilian 🔥 Bad'; // 16 characters with an emoji: the longest name allowed

mkdirSync(SHOTS, { recursive: true });
const server = startRelay(PORT); // stops with this test, however it ends
await new Promise(r => setTimeout(r, 700));
// Muted: tests must never play narration or sounds through the owner's speakers.
const browser = await puppeteer.launch({ executablePath: BROWSERS.find(existsSync), headless: true, args: ['--mute-audio'] });
const errors = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let shotNo = 0;

async function page(label, view, isolated = true) {
  const ctx = isolated ? await browser.createBrowserContext() : browser.defaultBrowserContext();
  const p = await ctx.newPage();
  p.label = label;
  p.on('pageerror', e => errors.push(`${label}: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !m.text().includes('favicon')) errors.push(`${label} console: ${m.text()}`); });
  await p.setViewport(view);
  // SHONAKTO's real game is spoken (people ask aloud); the test bot can't speak,
  // so its games use the question list. Spoken play is checked in test.js.
  if (label.startsWith('shonakto')) await p.evaluateOnNewDocument(() => { try { localStorage.setItem('arcade.shonakto.options', JSON.stringify({ wrong: 'lose', questions: 'list' })); } catch {} });
  return p;
}
const shot = (p, name) => p.screenshot({ path: path.join(SHOTS, `${String(++shotNo).padStart(3, '0')}-${name}.png`) }).catch(() => {});

// Nothing may spill off the side: no sideways scrolling on any screen.
// Game screens never scroll: they fit the window, shrinking if they must
// (kit.js fitScreen). Every check records how far each screen had to shrink, so
// crowded screens can be trimmed; a game screen that still scrolls is an error.
const FIT_WARN = 0.8;
const fits = new Map(); // 'game · page · screen' → smallest fit seen
async function checkFit(p, where) {
  const r = await p.evaluate(() => (window.gnFit?.(), {
    fit: Number(document.body.dataset.fit ?? 1), on: document.body.classList.contains('fit'),
    over: document.documentElement.scrollHeight - innerHeight,
    head: ([...document.querySelectorAll('#app h1, #app h2, #app h3, #app .phase-tag')].find(e => !e.closest('.help-panel'))?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 40),
  })).catch(() => null);
  if (!r || !r.on) return;
  if (r.over > 2) { errors.push(`${p.label} scrolls (${r.over}px too tall) at ${where}: ${r.head}`); await shot(p, `SCROLLS-${p.label}`); }
  const key = `${p.label} · ${p.viewport().width}×${p.viewport().height} · ${r.head}`;
  if (r.fit < FIT_WARN && !fits.has(key)) await shot(p, `TIGHT-${p.label}-${String(r.fit.toFixed(2)).slice(2)}`);
  if (r.fit < (fits.get(key) ?? 9)) fits.set(key, r.fit);
}

async function checkLayout(p, where) {
  await checkFit(p, where);
  const bad = await p.evaluate(() => {
    const w = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= w + 1) return null;
    const culprit = [...document.querySelectorAll('body *')].find(el => el.getBoundingClientRect().right > w + 1 && getComputedStyle(el).position !== 'fixed');
    return culprit ? `${culprit.tagName.toLowerCase()}.${culprit.className} "${culprit.innerText?.slice(0, 40)}"` : 'unknown element';
  }).catch(() => null);
  if (bad) {
    errors.push(`${p.label} overflows sideways at ${where}: ${bad}`);
    await shot(p, `OVERFLOW-${p.label}`);
  }
}

// Buttons are read by their English (data-en) when a Bangla game shows Bangla.
const buttons = p => p.evaluate(() => [...document.querySelectorAll('#app button, #app a.big')].filter(b => !b.disabled).map(b => (b.dataset.en ?? b.innerText).trim()));
const text = p => p.evaluate(() => document.getElementById('app')?.innerText ?? '');
async function click(p, label, { exact = false } = {}) {
  const ok = await p.evaluate((t, exact) => {
    const b = [...document.querySelectorAll('#app button, #app a.big')].find(x => { const s = (x.dataset.en ?? x.innerText).trim(); return !x.disabled && (exact ? s === t : s.startsWith(t)); });
    if (b) b.click();
    return Boolean(b);
  }, label, exact);
  if (ok) await sleep(80);
  return ok;
}
async function peek(p) {
  const el = await p.$('.hold-card:not(.small)');
  if (!el) return '';
  const box = await el.boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 200));
  await p.mouse.down();
  await sleep(100);
  const face = await p.$eval('.hold-card:not(.small) .card-face', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
  await p.mouse.up();
  await sleep(60);
  return face;
}

// A bot that can play any of the games by reading the screen. memo keeps what
// it learned (its secret role) so it can vote sensibly.
async function playerStep(p, memo) {
  const t = await text(p);
  const bs = await buttons(p);
  if (bs.includes('Got it')) return click(p, 'Got it', { exact: true });
  const im = bs.find(b => b.startsWith('I’m ') && b !== 'I’m ready');
  if (im) return click(p, im, { exact: true });
  // A secret card waiting to be peeked at, with its confirm button still locked.
  const locked = await p.evaluate(() => [...document.querySelectorAll('#app button.primary')].some(b => b.disabled));
  if (await p.$('.hold-card:not(.small)') && locked) {
    memo.card = await peek(p);
    return p.evaluate(() => { const b = [...document.querySelectorAll('#app button.primary')].find(x => !x.disabled); b?.click(); return Boolean(b); });
  }
  // Choice screens with a confirm button: fill every choice, then confirm.
  // Bangla games keep a confirm button's English in data-en.
  const primaries = await p.evaluate(() => [...document.querySelectorAll('#app button.primary')].map(b => b.dataset.en ?? ''));
  const confirm = ['Lock it in', 'Seal my orders', 'Go back to sleep'].find(c => t.includes(c) || primaries.includes(c));
  if (confirm) {
    for (let i = 0; i < 6; i++) {
      const filled = await p.evaluate(c => [...document.querySelectorAll('#app button.primary')].some(b => (b.dataset.en ?? b.innerText).trim() === c && !b.disabled), confirm);
      if (filled) break;
      const did = await p.evaluate(() => {
        const card = document.querySelector('.hand .energy-card:not(.chosen)');
        if (card && !document.querySelector('.hand .energy-card.chosen')) { card.click(); return true; }
        // The first grid that still has no choice made gets its first available option.
        for (const grid of document.querySelectorAll('#app .grid')) {
          const chosen = grid.querySelectorAll('.chosen').length;
          const multi = grid.previousElementSibling?.innerText?.includes('/2)');
          if (chosen && !(multi && chosen < 2)) continue;
          const opt = [...grid.querySelectorAll('button.pick, button.beast, button.slot')].find(b => !b.disabled && !b.classList.contains('chosen'));
          if (opt) { opt.click(); return true; }
        }
        return false;
      });
      if (!did) break;
      await sleep(80);
    }
    return click(p, confirm, { exact: true });
  }
  // Votes: skip yourself, prefer someone your secret card says to suspect.
  if (memo.suspect && bs.includes(memo.suspect)) return click(p, memo.suspect, { exact: true });
  const pickable = await p.evaluate(() => {
    const b = [...document.querySelectorAll('#app .grid button.pick, #app .grid button.beast')].find(x => !x.disabled && !x.classList.contains('skip'));
    if (b) b.click();
    return Boolean(b);
  });
  if (pickable) { await sleep(80); return true; }
  return false;
}

const HOST_BUTTONS = [
  'Start game', 'Start next game', 'Begin day', 'Let night fall', 'Emergency meeting', 'Start shift', 'Start round', 'Next round', 'Round ',
  'Grand final', 'Next battle', 'Onward', 'Face the final chamber', 'Age ', 'Call the vote', 'Ring the bell: vote now',
];
async function hostStep(p) {
  const bs = await buttons(p);
  for (const label of HOST_BUTTONS) {
    const hit = bs.find(b => b.startsWith(label));
    if (hit) return click(p, hit, { exact: true });
  }
  return false;
}

const over = async p => (await buttons(p)).some(b => END_BUTTONS.includes(b));

// ---------------------------------------------------------------------------
// One device: the bot plays every seat on a tablet, rotating halfway through.
// ---------------------------------------------------------------------------
// Bangla-first games play their one-device game in English, to test the language switch.
const BANGLA = ['sonargaon', 'noujuddho', 'shonakto', 'bhan'];
const banglaShare = p => p.evaluate(() => { const t = document.getElementById('app')?.innerText ?? ''; const bn = (t.match(/[ঀ-৿]/g) ?? []).length; const all = (t.match(/[A-Za-zঀ-৿]/g) ?? []).length; return all ? bn / all : 0; });

async function onDevice(game, count) {
  const p = await page(`${game}-device`, VIEW.tabletLand);
  if (BANGLA.includes(game)) await p.evaluateOnNewDocument(() => { try { localStorage.setItem('arcade.lang', JSON.stringify('en')); } catch {} });
  await p.goto(`${BASE}/games/${game}/#pass`, { waitUntil: 'domcontentloaded' });
  await sleep(400);
  for (let i = 0; i < count; i++) {
    const rows = await p.$$('.name-row input');
    if (i >= rows.length) await click(p, '+ Add player');
    const all = await p.$$('.name-row input');
    await all[i].click({ clickCount: 3 });
    await all[i].type(i === 1 ? LONG : NAMES[i]);
  }
  await shot(p, `${game}-device-setup`);
  await click(p, 'Start', { exact: true });
  const memo = {};
  let idle = 0;
  for (let step = 0; step < 2500; step++) {
    if (step === 30) { await p.setViewport(VIEW.tabletPort); await sleep(200); await shot(p, `${game}-device-portrait`); }
    if (step === 12 && BANGLA.includes(game)) { const share = await banglaShare(p); if (share > 0.08) errors.push(`${game}: English was chosen but ${Math.round(share * 100)}% of the screen is still Bangla`); }
    if (step % 10 === 0) await checkLayout(p, `step ${step}`); else await checkFit(p, `step ${step}`);
    if (await over(p)) { await checkLayout(p, 'game over'); await shot(p, `${game}-device-over`); await p.close(); return; }
    const acted = (await playerStep(p, memo)) || (await hostStep(p));
    if (acted) { idle = 0; continue; }
    if (++idle > 40) { await shot(p, `${game}-device-STUCK`); throw new Error(`${game} one-device game got stuck: ${(await text(p)).slice(0, 200)}`); }
    await sleep(250); // a suspense pause
  }
  throw new Error(`${game} one-device game did not finish`);
}

// ---------------------------------------------------------------------------
// A party: host on a landscape tablet, phones of both shapes.
// ---------------------------------------------------------------------------
async function party(game, count, extra = async () => {}) {
  const host = await page(`${game}-host`, VIEW.tabletLand, false);
  await host.goto(`${BASE}/games/${game}/#host`, { waitUntil: 'domcontentloaded' });
  await sleep(300);
  await checkLayout(host, 'host choice');
  if (!(await click(host, 'Yes, it’s the TV'))) throw new Error('no TV choice on the host screen');
  await sleep(600);
  // Players from an earlier party are still in the room; clear them out.
  while (await host.evaluate(() => { const x = document.querySelector('button[aria-label^="Remove "]'); x?.click(); return Boolean(x); })) await sleep(150);
  const phones = [];
  for (let i = 0; i < count; i++) {
    const ph = await page(`${game}-${NAMES[i]}`, i % 3 === 2 ? VIEW.phoneLand : VIEW.phonePort);
    await ph.goto(`${BASE}/games/${game}/#play`, { waitUntil: 'domcontentloaded' });
    await sleep(250);
    await ph.type('input', i === 1 ? LONG : NAMES[i]);
    await click(ph, 'Join the game');
    phones.push({ page: ph, memo: {}, name: i === 1 ? LONG : NAMES[i] });
  }
  await sleep(700);
  await checkLayout(host, 'lobby');
  await shot(host, `${game}-party-lobby`);
  await click(host, 'Start game');
  await sleep(600);
  let idle = 0;
  for (let step = 0; step < 1500; step++) {
    if (step === 20) { await host.setViewport(VIEW.tabletPort); await phones[0].page.setViewport(VIEW.phoneLand); await sleep(200); }
    for (const p of [host, ...phones.map(x => x.page)]) await (step % 8 === 0 ? checkLayout : checkFit)(p, `step ${step}`);
    if (step === 6) { await shot(host, `${game}-party-host`); await shot(phones[0].page, `${game}-party-phone`); await tableCheck(phones[0].page, game); }
    if (await over(host)) {
      await sleep(300);
      await checkLayout(host, 'game over');
      await shot(host, `${game}-party-over`);
      await sleep(7600); // the TV turns to the recap page
      if (!(await host.$('.recap'))) errors.push(`${game}: no recap on the TV at the end`);
      await shot(host, `${game}-party-recap`);
      await extra({ host, phones, phase: 'over' });
      for (const p of [host, ...phones.map(x => x.page)]) await p.close();
      return;
    }
    await extra({ host, phones, phase: 'play', step });
    let acted = false;
    for (const ph of phones) acted = (await playerStep(ph.page, ph.memo)) || acted;
    acted = (await hostStep(host)) || acted;
    if (acted) { idle = 0; continue; }
    if (++idle > 40) {
      await shot(host, `${game}-party-STUCK`);
      for (const ph of phones) await shot(ph.page, `${game}-party-STUCK-${ph.name.slice(0, 5)}`);
      throw new Error(`${game} party got stuck: ${(await text(host)).slice(0, 200)}`);
    }
    await sleep(250);
  }
  throw new Error(`${game} party did not finish`);
}

// ---------------------------------------------------------------------------
// TV + one passed phone: the TV shows the table; one phone scans the code, takes
// everyone's names and goes round the table like one-device play.
// ---------------------------------------------------------------------------
async function tvPassed(game, count) {
  const tv = await page(`${game}-tvpass`, VIEW.tabletLand, false);
  await tv.goto(`${BASE}/games/${game}/#host`, { waitUntil: 'domcontentloaded' });
  await sleep(300);
  if (!(await click(tv, 'TV + one phone passed around'))) throw new Error('no passed-phone choice on the host screen');
  await sleep(600);
  while (await tv.evaluate(() => { const x = document.querySelector('button[aria-label^="Remove "]'); x?.click(); return Boolean(x); })) await sleep(150);
  const ph = await page(`${game}-passed`, VIEW.phonePort);
  await ph.goto(`${BASE}/games/${game}/#shared`, { waitUntil: 'domcontentloaded' });
  try { await ph.waitForSelector('.name-row input', { timeout: 10000 }); } catch {
    await shot(ph, `${game}-tvpass-NO-NAMES`); await shot(tv, `${game}-tvpass-NO-NAMES-tv`);
    throw new Error(`the passed phone never showed the names screen: ${(await text(ph)).replace(/\s+/g, ' ').slice(0, 160)}`);
  }
  for (let i = 0; i < count; i++) {
    const rows = await ph.$$('.name-row input');
    if (i >= rows.length) await click(ph, '+ Add player');
    const all = await ph.$$('.name-row input');
    await all[i].click({ clickCount: 3 });
    await all[i].type(NAMES[i]);
  }
  for (let left = (await ph.$$('.name-row input')).length; left > count; left--) await ph.evaluate(() => [...document.querySelectorAll('.name-row .x')].at(-1)?.click());
  await shot(ph, `${game}-tvpass-names`);
  await click(ph, 'Start', { exact: true });
  await sleep(1200);
  const memo = {};
  let idle = 0;
  for (let step = 0; step < 2500; step++) {
    if (step === 8) { await shot(tv, `${game}-tvpass-tv`); await shot(ph, `${game}-tvpass-phone`); }
    for (const x of [ph, tv]) await (step % 10 === 0 ? checkLayout : checkFit)(x, `step ${step}`);
    if ((await over(ph)) || (await over(tv))) { await shot(tv, `${game}-tvpass-over`); await tv.close(); await ph.close(); return; }
    const acted = (await playerStep(ph, memo)) || (await hostStep(ph));
    if (acted) { idle = 0; continue; }
    const now = await text(ph);
    if (now !== memo.lastText) { memo.lastText = now; idle = 0; }
    if (++idle > 60) {
      await shot(ph, `${game}-tvpass-STUCK`);
      await shot(tv, `${game}-tvpass-STUCK-tv`);
      throw new Error(`${game} passed-phone game got stuck: ${now.replace(/\s+/g, ' ').slice(0, 200)}`);
    }
    await sleep(250);
  }
  throw new Error(`${game} passed-phone game did not finish`);
}

// The Table drawer on a phone: the shared screen, read only, with no buttons
// to press and nothing spilling off the side.
async function tableCheck(p, game) {
  const fab = await p.$('.peek-root:not([hidden]) .peek-fab');
  if (!fab) return errors.push(`${game}: a phone has no TABLE button during the game`);
  await fab.click();
  await sleep(250);
  const got = await p.evaluate(() => ({
    text: document.querySelector('.peek-body')?.innerText.trim() ?? '',
    buttons: [...document.querySelectorAll('.peek-body button')].filter(b => getComputedStyle(b).display !== 'none').length,
  }));
  if (!got.text || got.text.includes('can’t be shown')) errors.push(`${game}: the phone's table is empty or failed`);
  if (got.buttons) errors.push(`${game}: the phone's table shows ${got.buttons} buttons`);
  await checkLayout(p, 'table drawer');
  await shot(p, `${game}-party-phone-table`);
  await p.evaluate(() => [...document.querySelectorAll('.peek-head button')].find(b => b.innerText.trim() === 'Close')?.click());
  await sleep(120);
}

// The host plays on their own device: they join in the lobby, then switch
// between My screen and the Table (where the host buttons are).
async function hostPlays(game, count) {
  const host = await page(`${game}-hostplays`, VIEW.tabletPort);
  await host.goto(`${BASE}/games/${game}/#host`, { waitUntil: 'domcontentloaded' });
  await sleep(300);
  await click(host, 'No, I’m playing on it');
  await sleep(600);
  while (await host.evaluate(() => { const x = document.querySelector('button[aria-label^="Remove "]'); x?.click(); return Boolean(x); })) await sleep(150);
  const input = await host.$('.me-join input');
  if (input) {
    await input.click({ clickCount: 3 });
    await input.type('Host Ma');
    await click(host, 'Join as a player');
    await sleep(500);
  }
  const phones = [];
  for (let i = 0; i < count - 1; i++) {
    const ph = await page(`${game}-hp-${NAMES[i]}`, i % 2 ? VIEW.phoneLand : VIEW.phonePort);
    await ph.goto(`${BASE}/games/${game}/#play`, { waitUntil: 'domcontentloaded' });
    await sleep(250);
    await ph.type('input', NAMES[i]);
    await click(ph, 'Join the game');
    phones.push({ page: ph, memo: {} });
  }
  await sleep(800);
  const lobby = await text(host);
  if (!lobby.includes('Host Ma')) errors.push(`${game} host plays: the host is not in the player list`);
  await checkLayout(host, 'host-plays lobby');
  await shot(host, `${game}-hostplays-lobby`);
  await click(host, 'Start game');
  await sleep(600);
  const memo = {};
  let idle = 0;
  for (let step = 0; step < 3000; step++) {
    for (const p of [host, ...phones.map(x => x.page)]) await (step % 8 === 0 ? checkLayout : checkFit)(p, `host plays step ${step}`);
    if (step === 4) await shot(host, `${game}-hostplays-me`);
    if (await over(host)) {
      await sleep(1600);
      await checkLayout(host, 'host plays over');
      await shot(host, `${game}-hostplays-over`);
      for (const p of [host, ...phones.map(x => x.page)]) await p.close();
      return;
    }
    let acted = false;
    for (const ph of phones) acted = (await playerStep(ph.page, ph.memo)) || acted;
    // Switch to My screen only when on the Table: pressing it again redraws the
    // screen and would cancel a half-made choice (like picking where a road goes).
    await host.evaluate(() => { const b = document.querySelector('.host-tabs [data-tab=me]'); if (b && !b.disabled && !b.classList.contains('on')) b.click(); });
    await sleep(60);
    acted = (await playerStep(host, memo)) || acted;
    if (!acted) {
      await click(host, 'Table', { exact: true });
      acted = await hostStep(host);
    }
    if (acted) { idle = 0; continue; }
    if (++idle > 40) {
      await shot(host, `${game}-hostplays-STUCK`);
      throw new Error(`${game} host-plays party got stuck: ${(await text(host)).slice(0, 200)}`);
    }
    await sleep(250);
  }
  await shot(host, `${game}-hostplays-TOOLONG`);
  throw new Error(`${game} host-plays party did not finish: ${(await text(host)).replace(/\s+/g, ' ').slice(0, 300)}`);
}

// Practice: one person and a bot on one device. The bot must play its own turns.
async function practice(game) {
  const p = await page(`${game}-practice`, VIEW.phonePort);
  await p.goto(`${BASE}/games/${game}/#pass`, { waitUntil: 'domcontentloaded' });
  await sleep(400);
  const rows = await p.$$('.name-row input');
  for (const [i, row] of rows.entries()) { await row.click({ clickCount: 3 }); await p.keyboard.press('Backspace'); if (i === 0) await row.type('Rafi'); }
  if (!(await click(p, '+ Add a bot'))) throw new Error('no Add a bot button');
  await sleep(150);
  await shot(p, `${game}-practice-setup`);
  await click(p, 'Start', { exact: true });
  const memo = {};
  let idle = 0;
  for (let step = 0; step < 2500; step++) {
    if (await over(p)) { await checkLayout(p, 'practice over'); await shot(p, `${game}-practice-over`); await p.close(); return; }
    const acted = (await playerStep(p, memo)) || (await hostStep(p));
    if (acted) { idle = 0; continue; }
    // A bot taking its time still changes the screen; stuck means nothing moves.
    const now = await text(p);
    if (now !== memo.lastText) { memo.lastText = now; idle = 0; }
    if (++idle > 60) { await shot(p, `${game}-practice-STUCK`); throw new Error(`${game} practice got stuck: ${(await text(p)).replace(/\s+/g, ' ').slice(0, 200)}`); }
    await sleep(250); // the bot plays a beat after each move
  }
  throw new Error(`${game} practice did not finish`);
}

// The secret chat: in NASHKOTA with 7 players there are 2 saboteurs.
const SECRET = 'Kill the medic tonight';
const SPY = 'crew spy message';

async function chatCheck({ host, phones, phase }) {
  if (phase === 'play' && !chatCheck.done) {
    const withChat = [];
    for (const ph of phones) if (await ph.page.$('.chat-root:not([hidden])')) withChat.push(ph);
    const sabs = phones.filter(ph => ph.memo.card?.includes('Saboteur'));
    if (sabs.length < 2) return;
    // Only the saboteurs see the chat button while everyone is alive.
    if (withChat.length !== sabs.length || withChat.some(ph => !sabs.includes(ph))) {
      if (!chatCheck.warned) { chatCheck.warned = true; return; } // give a render a moment
      errors.push(`chat visible to the wrong people: ${withChat.map(x => x.name)} vs saboteurs ${sabs.map(x => x.name)}`);
    }
    const [a, b] = sabs;
    await a.page.click('.chat-fab');
    await sleep(150);
    await a.page.type('.chat-send input', SECRET);
    await a.page.keyboard.press('Enter');
    await sleep(600);
    await shot(a.page, 'chat-sender');
    const badge = await b.page.$eval('.chat-fab', el => el.innerText).catch(() => '');
    if (!badge.includes('1')) errors.push(`the other saboteur got no unread badge (saw "${badge}")`);
    await b.page.click('.chat-fab');
    await sleep(200);
    const seen = await b.page.$eval('.chat-list', el => el.innerText).catch(() => '');
    if (!seen.includes(SECRET)) errors.push('the other saboteur never received the message');
    await shot(b.page, 'chat-receiver');
    await b.page.click('.chat-close');
    await a.page.click('.chat-close');
    const crew = phones.find(ph => !sabs.includes(ph));
    if (await crew.page.$('.chat-root:not([hidden])')) errors.push('a crew phone can see the saboteur chat');
    // A crew phone that fakes a message into the saboteur (or ghost) chat is ignored by the host.
    await crew.page.evaluate(async text => {
      const pid = JSON.parse(localStorage.getItem('arcade.pid'));
      for (const channel of ['saboteurs', 'ghosts']) {
        await fetch(`/relay/act?pid=${encodeURIComponent(pid)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'chat', channel, text }) });
        await new Promise(r => setTimeout(r, 350));
      }
    }, SPY);
    await sleep(500);
    for (const ph of phones) {
      if ((await ph.page.content()).includes(SPY)) errors.push(`a crew phone got a message into a secret chat (${ph.name} saw it)`);
    }
    chatCheck.done = true;
  }
  if (phase === 'over' && chatCheck.done) {
    // The chat dies with the game: nothing on the TV, on any phone, or in saved data.
    await sleep(400);
    const leaks = async where => {
      const page = where.page ?? where;
      const html = await page.content();
      const saved = await page.evaluate(() => Object.values(localStorage).join('\n'));
      return html.includes(SECRET) || saved.includes(SECRET);
    };
    if (await host.$('.chat-reveal')) errors.push('the game-over screen still reveals the secret chat');
    if (await leaks(host)) errors.push('the secret chat is still on the host after the game ended');
    for (const ph of phones) {
      if (await ph.page.$('.chat-root:not([hidden])')) errors.push(`${ph.name} still has a chat button after the game ended`);
      if (await leaks(ph)) errors.push(`${ph.name} can still read the secret chat after the game ended`);
    }
    // New game, new chat: the next game's chats start empty.
    await click(host, 'Play again');
    await sleep(1200);
    if (await leaks(host)) errors.push('the old chat came back in the next game (host)');
    for (const ph of phones) {
      if (await leaks(ph)) errors.push(`the old chat came back in the next game (${ph.name})`);
      if (await ph.page.$('.chat-root:not([hidden])')) {
        await ph.page.click('.chat-fab');
        await sleep(200);
        const list = await ph.page.$eval('.chat-list', el => el.innerText).catch(() => '');
        if (list.includes(SECRET)) errors.push(`the old chat came back in the next game (${ph.name})`);
        await shot(ph.page, 'chat-next-game');
        await ph.page.click('.chat-close');
      }
    }
    chatCheck.cleared = true;
  }
}

// ---------------------------------------------------------------------------
const PLAN = [
  ['bhan', 5, 5], ['bhootbari', 6, 5], ['nashkota', 6, 7], ['bonraj', 4, 5], ['sonargaon', 2, 3], ['noujuddho', 2, 5], ['shonakto', 2, 4], ['patalpuri', 3, 4],
];
// Every game is also played with the host playing on their own device.
const HOST_PLAYS = PLAN.map(([id]) => id);
// Games with practice bots (export bot()): one person plus a bot.
const PRACTICE = ['sonargaon', 'noujuddho', 'shonakto', 'bonraj', 'patalpuri'];
try {
  const launcher = await page('launcher', VIEW.phonePort);
  await launcher.goto(BASE, { waitUntil: 'domcontentloaded' });
  await sleep(700);
  const t = await text(launcher);
  for (const title of ['BHAN', 'BHOOTBARI', 'NASHKOTA', 'BONRAJ', 'SONARGAON', 'NOUJUDDHO', 'SHONAKTO', 'PATALPURI']) if (!t.includes(title)) errors.push(`launcher is missing ${title}`);
  await checkLayout(launcher, 'launcher');
  await shot(launcher, 'launcher-phone');
  await launcher.setViewport(VIEW.tabletLand);
  await sleep(200);
  await checkLayout(launcher, 'launcher tablet');
  await shot(launcher, 'launcher-tablet');
  await launcher.close();

  for (const [game, deviceCount, partyCount] of PLAN) {
    if (ONLY && !ONLY.includes(game)) continue;
    // How to play opens, with its text and section links, on a phone.
    {
      const r = await page(`${game}-rules`, VIEW.phonePort);
      await r.goto(`${BASE}/games/${game}/#rules`, { waitUntil: 'domcontentloaded' });
      await sleep(500);
      const len = (await text(r)).length;
      if (len < 400) errors.push(`${game}: How to play did not open (${len} characters on screen)`);
      await checkLayout(r, 'rules');
      await r.close();
    }
    const runs = [['one device', () => onDevice(game, deviceCount)], ['TV party', () => party(game, partyCount, game === 'nashkota' ? chatCheck : undefined)]];
    if (HOST_PLAYS.includes(game)) runs.push(['host plays', () => hostPlays(game, partyCount)]);
    runs.push(['TV + passed phone', () => tvPassed(game, Math.min(deviceCount, 5))]);
    if (PRACTICE.includes(game)) runs.push(['practice with a bot', () => practice(game)]);
    for (const [mode, run] of runs) {
      const started = Date.now();
      try {
        await run();
        console.log(`  ✓ ${game} ${mode} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
      } catch (e) {
        errors.push(`${game} ${mode}: ${e.message}`);
        console.log(`  ✗ ${game} ${mode}`);
      }
    }
  }
  if (!ONLY || ONLY.includes('nashkota')) {
    if (!chatCheck.done) errors.push('the chat test never ran (no two saboteurs found)');
    else if (!chatCheck.cleared) errors.push('the end-of-game chat wipe was never checked');
  }
} catch (e) {
  errors.push(`SCRIPT: ${e.stack}`);
} finally {
  await browser.close();
  server.kill();
}
const tight = [...fits].filter(([, f]) => f < FIT_WARN).sort((a, b) => a[1] - b[1]);
if (tight.length) console.log(`\nScreens shrunk to fit (below ${FIT_WARN}):\n${tight.map(([k, f]) => `  ${f.toFixed(2)}  ${k}`).join('\n')}`);
console.log(`Screenshots: ${SHOTS}`);
if (errors.length) {
  console.error(`\nERRORS:\n${errors.join('\n')}`);
  process.exit(1);
}
console.log('e2e ok');
