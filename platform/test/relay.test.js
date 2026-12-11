// Starts the real laptop relay and checks the protocol the games depend on:
// hosting, joining, message passing both ways, kicking, the ESP32 buzzer
// path, and that phones can't act as the host or read files they shouldn't.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startRelay, track } from './server.js';

const PORT = 3800 + Math.floor(Math.random() * 100);
const BASE = `http://127.0.0.1:${PORT}`;
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
// The Android build runs this same test against the app's Java relay.
const server = process.env.RELAY_JAVA
  ? track(spawn(process.env.RELAY_JAVA, ['-cp', process.env.RELAY_JAVA_CP, 'app.gamenight.DesktopRelay', ROOT, String(PORT)], { stdio: 'pipe' }))
  : startRelay(PORT, { pipe: true }); // either way it stops with this test
// Reads the whole body: an unread body left open when the server closes the
// connection trips an assertion inside Node 24's fetch.
const getAll = async (url, opts) => { const r = await fetch(url, opts); await r.arrayBuffer(); return r; };
const which = process.env.RELAY_JAVA ? 'java relay' : 'relay';

const post = async (path, body = {}, text = false) => {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': text ? 'text/plain' : 'application/json' }, body: text ? body : JSON.stringify(body) });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};

// Minimal event-stream reader.
function listen(path) {
  const ctrl = new AbortController();
  const sub = { messages: [], events: [], close: () => ctrl.abort() };
  fetch(BASE + path, { signal: ctrl.signal }).then(async res => {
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
        const event = /^event: (.+)$/m.exec(block)?.[1];
        const data = /^data: (.+)$/m.exec(block)?.[1];
        if (data == null) continue;
        if (event) sub.events.push({ event, data: JSON.parse(data) });
        else sub.messages.push(JSON.parse(data));
      }
    }
  }).catch(() => {});
  return sub;
}

const until = async (check, label, ms = 3000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await new Promise(r => setTimeout(r, 20));
  }
  throw new Error(`timed out waiting for ${label}`);
};

try {
  let info;
  for (let i = 0; i < 50 && !info; i++) {
    info = await fetch(`${BASE}/relay/info`).then(r => r.json()).catch(() => null);
    if (!info) await new Promise(r => setTimeout(r, 100));
  }
  assert.ok(info?.hostKey, 'this machine gets the host key');
  const key = info.hostKey;

  // Static files: the launcher, games and kit are served; nothing else is.
  const home = await getAll(`${BASE}/`, { redirect: 'manual' });
  assert.equal(home.status, 302);
  assert.equal((await getAll(`${BASE}/platform/web/`)).status, 200);
  assert.equal((await getAll(`${BASE}/games/bhan/`)).status, 200);
  const bare = await getAll(`${BASE}/games/bhan`, { redirect: 'manual' });
  assert.equal(bare.headers.get('location'), '/games/bhan/', 'game folders redirect to a trailing slash');
  assert.match((await getAll(`${BASE}/platform/web/kit.js`)).headers.get('content-type'), /javascript/);
  assert.equal((await getAll(`${BASE}/platform/server/relay.js`)).status, 404, 'server code is not served');
  assert.equal((await getAll(`${BASE}/package.json`)).status, 404);
  assert.equal((await getAll(`${BASE}/games/..%2f..%2fpackage.json`)).status, 404, 'no path traversal');

  // Only the host key opens a room.
  assert.equal((await post('/relay/host?key=nope&game=tell&title=TELL')).status, 403);
  assert.equal((await post(`/relay/host?key=${key}&game=tell&title=TELL`)).status, 200);
  const host = listen(`/relay/host-events?key=${key}`);
  await until(() => host.messages.some(m => m.type === 'roster'), 'host roster');

  const a = (await post('/relay/join?name=Rafi')).body;
  const b = (await post('/relay/join?name=rafi')).body;
  assert.equal(b.name, 'rafi 2', 'duplicate names get a number');
  assert.deepEqual(a.room, { game: 'tell', title: 'TELL' });
  const phoneA = listen(`/relay/events?pid=${a.pid}`);
  const phoneB = listen(`/relay/events?pid=${b.pid}`);
  await until(() => phoneA.events.some(e => e.event === 'room' && e.data?.game === 'tell'), 'room event');
  await until(() => {
    const r = host.messages.filter(m => m.type === 'roster').at(-1);
    return r?.players.length === 2 && r.players.every(p => p.online);
  }, 'both players online');

  // Host -> one player, and host -> everyone.
  await post(`/relay/send?key=${key}`, `${a.pid}\t{"kind":"view","n":1}\n*\t{"kind":"all"}`, true);
  await until(() => phoneA.messages.some(m => m.n === 1) && phoneB.messages.some(m => m.kind === 'all'), 'messages delivered');
  assert.ok(!phoneB.messages.some(m => m.n === 1), 'private messages stay private');
  assert.equal((await post(`/relay/send?key=wrong`, `*\t{"x":1}`, true)).status, 403, 'phones cannot impersonate the host');

  // Player -> host, with line breaks stripped so the stream can't be split.
  await post(`/relay/act?pid=${a.pid}`, { type: 'vote',
    target: 'x\ny' });
  await until(() => host.messages.some(m => m.type === 'act' && m.pid === a.pid && m.data.target === 'x\ny'), 'act forwarded');
  assert.equal((await post('/relay/act?pid=ghost', { type: 'vote' })).status, 404);

  // ESP32 buzzer.
  const hw = await post('/api/hw', { event: 'buzzer' });
  assert.equal(hw.body.forwarded, true);
  await until(() => host.messages.some(m => m.type === 'hw' && m.data.event === 'buzzer'), 'buzzer forwarded');

  // Kicking tells the phone and updates the roster.
  await post(`/relay/kick?key=${key}&pid=${b.pid}`);
  await until(() => phoneB.events.some(e => e.event === 'gone'), 'kicked phone told');
  await until(() => host.messages.filter(m => m.type === 'roster').at(-1)?.players.length === 1, 'roster shrank');

  // Closing the room tells players.
  await post(`/relay/close?key=${key}`);
  await until(() => phoneA.events.some(e => e.event === 'room' && e.data === null), 'room closed');

  for (const s of [host, phoneA, phoneB]) s.close();
  console.log(`${which} ok`);
} finally {
  server.kill();
}
