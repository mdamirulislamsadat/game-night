// Pushes everything to its limits and prints what it found:
//   1. the relay with a full room of 16 phones, floods of messages and taps
//   2. every game fuzzed with thousands of garbage actions (nothing may crash)
//   3. how long the host takes to update every phone at max players
//   4. marathon sessions: does saved data keep growing game after game?
//
//   npm run stress
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkChannels } from './chat-rules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const report = {};

// ---------------------------------------------------------------------------
// 1. Relay load
// ---------------------------------------------------------------------------
async function relayLoad() {
  const PORT = 3600 + Math.floor(Math.random() * 100);
  const BASE = `http://127.0.0.1:${PORT}`;
  const server = spawn(process.execPath, [path.join(ROOT, 'platform/server/relay.js')], { env: { ...process.env, PORT: String(PORT), NO_BEACON: '1' }, stdio: 'ignore' });
  const post = (p, body, text) => fetch(BASE + p, { method: 'POST', headers: { 'Content-Type': text ? 'text/plain' : 'application/json' }, body: text ? body : JSON.stringify(body ?? {}) }).then(r => r.json().then(j => ({ status: r.status, ...j })));
  function listen(p, onData) {
    const ctrl = new AbortController();
    fetch(BASE + p, { signal: ctrl.signal }).then(async res => {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, i);
          buf = buf.slice(i + 2);
          if (/^event:/m.test(block)) continue;
          const data = /^data: (.+)$/m.exec(block)?.[1];
          if (data) onData(JSON.parse(data));
        }
      }
    }).catch(() => {});
    return () => ctrl.abort();
  }
  try {
    let info;
    for (let i = 0; i < 50 && !info; i++) {
      info = await fetch(`${BASE}/relay/info`).then(r => r.json()).catch(() => null);
      if (!info) await new Promise(r => setTimeout(r, 100));
    }
    const key = info.hostKey;
    await post(`/relay/host?key=${key}&game=tell&title=BHAN`);
    const hostGot = [];
    const stopHost = listen(`/relay/host-events?key=${key}`, m => hostGot.push({ m, at: performance.now() }));
    const players = [];
    for (let i = 0; i < 16; i++) players.push(await post(`/relay/join?name=Player${i}`));
    const full = await post('/relay/join?name=TooMany');
    assert.equal(full.status, 409, 'the 17th phone is turned away');
    const got = players.map(() => []);
    const stops = players.map((p, i) => listen(`/relay/events?pid=${p.pid}`, m => got[i].push({ m, at: performance.now() })));
    const until = async (check, ms = 10000) => {
      const end = Date.now() + ms;
      while (Date.now() < end && !check()) await new Promise(r => setTimeout(r, 10));
      assert.ok(check(), 'timed out');
    };
    await until(() => hostGot.filter(x => x.m.type === 'roster').at(-1)?.m.players.every(p => p.online));

    // 300 rounds of "everyone gets a fresh 3 KB screen", as fast as possible.
    const view = { kind: 'view', view: { blob: 'x'.repeat(3000) } };
    const t0 = performance.now();
    for (let r = 0; r < 300; r++) {
      await post(`/relay/send?key=${key}`, players.map(p => `${p.pid}\t${JSON.stringify({ ...view, r })}`).join('\n'), true);
    }
    await until(() => got.every(g => g.filter(x => x.m.r != null).length >= 300), 30000);
    const sendMs = performance.now() - t0;

    // Every phone taps 50 times, all at once.
    const t1 = performance.now();
    await Promise.all(players.map(p => Promise.all(Array.from({ length: 50 }, (_, k) => post(`/relay/act?pid=${p.pid}`, { type: 'tap', k })))));
    await until(() => hostGot.filter(x => x.m.type === 'act').length >= 800, 30000);
    const tapMs = performance.now() - t1;

    // Round trip: a tap reaches the host, the host answers, the phone sees it.
    const trips = [];
    for (let k = 0; k < 40; k++) {
      const p = players[k % 16];
      const i = k % 16;
      const before = got[i].length;
      const start = performance.now();
      await post(`/relay/act?pid=${p.pid}`, { type: 'ping', k });
      await until(() => hostGot.some(x => x.m.type === 'act' && x.m.data.k === k && x.m.data.type === 'ping'));
      await post(`/relay/send?key=${key}`, `${p.pid}\t${JSON.stringify({ kind: 'pong', k })}`, true);
      await until(() => got[i].length > before && got[i].some(x => x.m.kind === 'pong' && x.m.k === k));
      trips.push(performance.now() - start);
    }
    trips.sort((a, b) => a - b);
    report.relay = {
      phones: 16,
      seventeenthTurnedAway: true,
      screensDelivered: 300 * 16,
      screensPerSecond: Math.round((300 * 16) / (sendMs / 1000)),
      tapsDelivered: 800,
      tapsPerSecond: Math.round(800 / (tapMs / 1000)),
      roundTripMs: { median: +trips[20].toFixed(1), worst: +trips.at(-1).toFixed(1) },
    };
    stops.forEach(s => s());
    stopHost();
  } finally {
    server.kill();
  }
}

// ---------------------------------------------------------------------------
// 2–4. Every game: fuzzing, speed at max players, marathon sessions
// ---------------------------------------------------------------------------
function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const JUNK = [undefined, null, 0, -1, 1e9, NaN, '', 'skip', 'none', 'nobody', '<script>', 'x'.repeat(5000), [], {}, [1, 2], { a: 1 }, true];
const TYPES = ['seen', 'ack', 'call', 'vote', 'bet', 'guess', 'dare', 'scan', 'hunt', 'plant', 'read', 'protect', 'search', 'sleep', 'sign', 'lock',
  'draft', 'choose', 'orders', 'class', 'act', 'eventVote', 'callPurge', 'purgeVote', 'chat', 'nonsense'];
const HOST = ['call', 'buzzer', 'skipReveal', 'count', 'continue', 'dareDone', 'dareSkip', 'skipIntro', 'endNight', 'skipBrief', 'resolveShift', 'hurry', 'resolve', 'purge', 'nonsense'];

// Who shares the hidden team's secret chat in each game that has one.
const TEAM = { bhan: 'blind', bhootbari: 'possessed', nashkota: 'saboteur' };

async function gameLimits(id) {
  const G = await import(pathToFileURL(path.join(ROOT, 'games', id, 'game.js')).href);
  const n = G.meta.maxPlayers;
  const ids = Array.from({ length: n }, (_, i) => `p${i}`);
  const r = { maxPlayers: n };

  // Fuzz: 30 games of pure chaos at max players. Nothing may throw, views must always work.
  let actions = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const rng = seeded(seed);
    const m = G.newMatch(ids.map(p => ({ id: p, name: p })), G.defaultOptions());
    G.startGame(m, { now: 0, rng });
    let now = 0;
    for (let k = 0; k < 2000; k++) {
      now += 1000 * rng();
      const ctx = { now, rng };
      const who = rng() < 0.05 ? 'intruder' : ids[Math.floor(rng() * n)];
      const pickJunk = () => (rng() < 0.6 ? ids[Math.floor(rng() * n)] : JUNK[Math.floor(rng() * JUNK.length)]);
      const a = {
        type: TYPES[Math.floor(rng() * TYPES.length)], target: pickJunk(), word: pickJunk(), id: Math.floor(rng() * 20),
        index: Math.floor(rng() * 30) - 3, card: Math.floor(rng() * 5) - 1, beast: Math.floor(rng() * 5) - 1,
        action: rng() < 0.5 ? ['strike', 'guard', 'charge', 'special', 'attack', 'defend', 'heal', 'ability', 'guide'][Math.floor(rng() * 9)] : { type: ['attack', 'defend', 'heal', 'ability', 'guide'][Math.floor(rng() * 5)], target: pickJunk() },
        kill: pickJunk(), kill2: pickJunk(), shield: pickJunk(), monitor: [pickJunk(), pickJunk()], room: ['Attic', 'Cellar', 'Library', 'Garden', 'Moon'][Math.floor(rng() * 5)],
        cat: ['item', 'mark', 'scent', 'nope'][Math.floor(rng() * 4)], value: ['lantern', 'mud', 'rain', 'x'][Math.floor(rng() * 4)], on: rng() < 0.5,
        cls: ['warlord', 'bard', 'ranger', 'nope'][Math.floor(rng() * 4)], option: ['offer', 'leave', 'run', 'open', 'drink', 'weapons', 'x'][Math.floor(rng() * 7)],
        winner: pickJunk(), orders: rng() < 0.5 ? [{ type: 'farm' }, { type: 'mine' }] : [{ type: 'raid', target: pickJunk() }, { type: pickJunk() }],
      };
      if (rng() < 0.15) G.hostAct(m, { type: HOST[Math.floor(rng() * HOST.length)] }, ctx);
      else G.act(m, who, rng() < 0.03 ? JUNK[Math.floor(rng() * JUNK.length)] : a, ctx);
      G.tick(m, ctx);
      G.publicView(m);
      for (const p of G.pending(m)) assert.ok(ids.includes(p), `pending named a stranger: ${p}`);
      if (k % 25 === 0) for (const p of ids) G.playerView(m, p);
      // The chats never overlap, however garbled the taps.
      if (G.chatChannels) checkChannels(G, m, p => m.game.roles[p] === TEAM[id]);
      actions++;
      if (m.game.phase === 'over') G.startGame(m, ctx);
    }
  }
  r.fuzzActionsSurvived = actions;

  // Speed: one full update (shared screen + every phone) at max players, mid-game.
  const rng = seeded(99);
  const m = G.newMatch(ids.map(p => ({ id: p, name: `Player ${p}` })), G.defaultOptions());
  G.startGame(m, { now: 0, rng });
  for (let k = 0; k < 400; k++) {
    G.act(m, ids[k % n], { type: TYPES[k % TYPES.length], target: ids[(k + 1) % n], card: 0, beast: 0, action: 'strike', index: 0, cls: 'warlord', orders: [{ type: 'farm' }, { type: 'mine' }] }, { now: k * 500, rng });
    if (k % 7 === 0) G.hostAct(m, { type: 'continue' }, { now: k * 500, rng });
  }
  const t = performance.now();
  let bytes = 0;
  const loops = 200;
  for (let k = 0; k < loops; k++) {
    bytes = JSON.stringify(G.publicView(m)).length;
    for (const p of ids) bytes = Math.max(bytes, JSON.stringify(G.playerView(m, p)).length);
  }
  r.updateAllPhonesMs = +((performance.now() - t) / loops).toFixed(3);
  r.biggestScreenKB = +(bytes / 1024).toFixed(1);
  // What one phone receives in a party: its own view plus the table (the public
  // view). Each line must fit in one relay request (64 KB, sent in 48 KB pieces),
  // and a full house goes out in a few pieces at most.
  const line = p => JSON.stringify({ kind: 'view', view: G.playerView(m, p), table: G.publicView(m) }).length;
  const phoneBytes = Math.max(...ids.map(line));
  r.phoneMessageKB = +(phoneBytes / 1024).toFixed(1);
  r.fullHousePieces = Math.ceil((phoneBytes * ids.length) / (48 * 1024));
  assert.ok(phoneBytes < 40 * 1024, `${id}: one phone's update is ${r.phoneMessageKB} KB, too close to the relay's 64 KB limit`);

  // Marathon: 60 games in a row in one session; saved data must not keep growing.
  const mm = G.newMatch(ids.slice(0, Math.max(G.meta.minPlayers, 4)).map(p => ({ id: p, name: p })), G.defaultOptions());
  const sizes = [];
  for (let gNo = 0; gNo < 60; gNo++) {
    G.startGame(mm, { now: 0, rng });
    sizes.push(JSON.stringify(mm.carry).length);
  }
  r.savedCarryBytes = { after10: sizes[9], after60: sizes[59] };
  assert.ok(sizes[59] < 20000, `${id} keeps growing its saved data (${sizes[59]} bytes after 60 games)`);
  return r;
}

await relayLoad();
for (const id of readdirSync(path.join(ROOT, 'games')).filter(d => existsSync(path.join(ROOT, 'games', d, 'game.js')))) {
  report[id] = await gameLimits(id);
}
console.log(JSON.stringify(report, null, 2));
console.log('stress ok');
