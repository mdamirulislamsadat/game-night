// The laptop's game server. It serves the games and relays messages between
// the host screen (which runs the game) and the players' phones. No
// dependencies. The Android app has a Java twin of this file with the same
// protocol; see platform/README.md before changing either.
//
//   node platform/server/relay.js      (or double-click start.bat)
import http from 'node:http';
import dgram from 'node:dgram';
import { readFile, stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT) || 3000;
// Started by a test (platform/test/server.js)? Then stop when the test goes, even if it was killed outright.
if (process.send) process.on('disconnect', () => process.exit(0));
const BEACON_PORT = 47777;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SERVED = ['platform/web', 'games'].map(d => path.join(ROOT, d));
const HOST_KEY = randomBytes(12).toString('hex');
const MAX_PLAYERS = 16;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

let room = null;                 // { game, title } once a host opens a game
let hostStream = null;           // the host screen's event stream
const roster = new Map();        // pid -> name
const streams = new Map();       // pid -> Set of open player streams

function ownAddresses() {
  const out = [];
  for (const list of Object.values(networkInterfaces())) {
    for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal) out.push(a);
  }
  // Home WiFi ranges first; virtual adapters (WSL, Hyper-V, VPNs) usually sit elsewhere.
  const rank = ip => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
  return out.sort((a, b) => rank(a.address) - rank(b.address));
}

// Only the machine running the server may host, so phones can't press host buttons.
function isLocal(req) {
  const ip = (req.socket.remoteAddress ?? '').replace(/^::ffff:/, '');
  return ip === '127.0.0.1' || ip === '::1' || ownAddresses().some(a => a.address === ip);
}

const sse = (res, event, data) => {
  try { res.write(`${event ? `event: ${event}\n` : ''}data: ${data}\n\n`); } catch { /* closed */ }
};

function openSse(res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.write('retry: 2000\n\n');
  const ping = setInterval(() => res.write(': ping\n\n'), 15000);
  res.on('close', () => clearInterval(ping));
}

const rosterJson = () => JSON.stringify({
  type: 'roster',
  players: [...roster].map(([pid, name]) => ({ pid, name, online: (streams.get(pid)?.size ?? 0) > 0 })),
});

const toHost = data => { if (hostStream) sse(hostStream, null, data); };
const roomJson = () => JSON.stringify(room);

function toPlayers(pid, event, data) {
  const targets = pid === '*' ? [...streams.values()] : [streams.get(pid) ?? new Set()];
  for (const set of targets) for (const res of set) sse(res, event, data);
}

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > limit) { reject(new Error('Too much data')); req.destroy(); }
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

function cleanName(name) {
  const clean = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!clean) throw new Error('Pick a name');
  return clean;
}

async function serveStatic(res, pathname) {
  if (pathname === '/' || pathname === '/join') {
    res.writeHead(302, { Location: pathname === '/join' ? '/platform/web/#join' : '/platform/web/' });
    return res.end();
  }
  let file = path.join(ROOT, decodeURIComponent(pathname));
  if (!SERVED.some(dir => file === dir || file.startsWith(dir + path.sep))) return json(res, 404, { error: 'Not found' });
  try {
    if ((await stat(file)).isDirectory()) {
      // Relative links inside a game only work with the trailing slash.
      if (!pathname.endsWith('/')) {
        res.writeHead(302, { Location: `${pathname}/` });
        return res.end();
      }
      file = path.join(file, 'index.html');
    }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  } catch {
    json(res, 404, { error: 'Not found' });
  }
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const q = Object.fromEntries(url.searchParams);
  const isHost = q.key === HOST_KEY;
  const p = url.pathname;

  if (req.method === 'GET' && p === '/relay/info') {
    return json(res, 200, {
      urls: ownAddresses().map(a => `http://${a.address}:${PORT}`),
      hostKey: isLocal(req) ? HOST_KEY : null,
      room,
      app: false,
    });
  }

  if (req.method === 'GET' && p === '/relay/host-events') {
    if (!isHost) return json(res, 403, { error: 'Only the host screen can do that' });
    if (hostStream) { sse(hostStream, 'gone', '{}'); hostStream.end(); }
    openSse(res);
    hostStream = res;
    res.on('close', () => { if (hostStream === res) hostStream = null; });
    return toHost(rosterJson());
  }

  if (req.method === 'GET' && p === '/relay/events') {
    openSse(res);
    if (!roster.has(q.pid)) { sse(res, 'gone', '{}'); return res.end(); }
    if (!streams.has(q.pid)) streams.set(q.pid, new Set());
    streams.get(q.pid).add(res);
    sse(res, 'room', roomJson());
    res.on('close', () => {
      streams.get(q.pid)?.delete(res);
      toHost(rosterJson());
    });
    return toHost(rosterJson());
  }

  if (req.method === 'POST') {
    const body = await readBody(req);
    switch (p) {
      case '/relay/join': {
        let pid = q.pid;
        if (!pid || !roster.has(pid)) {
          if (roster.size >= MAX_PLAYERS) return json(res, 409, { error: `The room is full (${MAX_PLAYERS} players)` });
          pid = randomBytes(6).toString('hex');
        }
        const want = cleanName(q.name);
        const taken = new Set([...roster].filter(([id]) => id !== pid).map(([, n]) => n.toLowerCase()));
        let name = want;
        for (let i = 2; taken.has(name.toLowerCase()); i++) name = `${want} ${i}`;
        roster.set(pid, name);
        toHost(rosterJson());
        return json(res, 200, { pid, name, room });
      }
      case '/relay/act': {
        if (!roster.has(q.pid)) return json(res, 404, { error: 'Unknown player, join again' });
        // Re-serialize: rejects garbage and strips line breaks that would split the event stream.
        const data = JSON.stringify(JSON.parse(body || '{}'));
        toHost(`{"type":"act","pid":${JSON.stringify(q.pid)},"data":${data}}`);
        return json(res, 200, { ok: true });
      }
      case '/api/hw': {
        const data = JSON.stringify(JSON.parse(body || '{}'));
        toHost(`{"type":"hw","data":${data}}`);
        return json(res, 200, { ok: true, forwarded: Boolean(hostStream) });
      }
    }
    if (!isHost) return json(res, 403, { error: 'Only the host screen can do that' });
    switch (p) {
      case '/relay/host':
        room = { game: String(q.game ?? ''), title: String(q.title ?? q.game ?? '') };
        toPlayers('*', 'room', roomJson());
        return json(res, 200, { ok: true });
      case '/relay/close':
        room = null;
        toPlayers('*', 'room', 'null');
        return json(res, 200, { ok: true });
      case '/relay/send':
        for (const line of body.split('\n')) {
          const tab = line.indexOf('\t');
          if (tab > 0) toPlayers(line.slice(0, tab), null, line.slice(tab + 1));
        }
        return json(res, 200, { ok: true });
      case '/relay/kick':
        roster.delete(q.pid);
        for (const r of streams.get(q.pid) ?? []) { sse(r, 'gone', '{}'); r.end(); }
        streams.delete(q.pid);
        toHost(rosterJson());
        return json(res, 200, { ok: true });
      case '/relay/shutdown':
        json(res, 200, { ok: true });
        console.log('\n  Shut down from the host screen. Bye!\n');
        return setTimeout(() => process.exit(0), 200);
    }
  }

  if (req.method === 'GET') return serveStatic(res, p);
  json(res, 404, { error: 'Not found' });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(err => json(res, 400, { error: err.message }));
});

// "A room is open here" beacons, so the phone app lists laptop games without typing.
function startBeacons() {
  if (process.env.NO_BEACON) return;
  const sock = dgram.createSocket('udp4');
  sock.on('error', () => {});
  sock.bind(() => {
    sock.setBroadcast(true);
    setInterval(() => {
      if (!room) return;
      const msg = Buffer.from(JSON.stringify({ t: 'gamenight', v: 1, game: room.game, title: room.title, port: PORT }));
      const targets = new Set(['255.255.255.255']);
      for (const a of ownAddresses()) {
        const ip = a.address.split('.').map(Number);
        const mask = a.netmask.split('.').map(Number);
        targets.add(ip.map((b, i) => (b | (~mask[i] & 255))).join('.'));
      }
      for (const t of targets) sock.send(msg, BEACON_PORT, t, () => {});
    }, 1500);
  });
}

server.on('error', err => {
  if (err.code === 'EADDRINUSE') console.error(`\n  Port ${PORT} is busy. Game Night may already be running: run stop.bat first.\n`);
  else console.error(err);
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  const urls = ownAddresses().map(a => `http://${a.address}:${PORT}`);
  console.log('\n  Game Night is running. Keep this window open while you play.\n');
  console.log(`  On this laptop:     http://localhost:${PORT}`);
  for (const u of urls) console.log(`  Phones join at:     ${u.replace('http://', '')}`);
  console.log(`  ESP32 buzzer posts: ${urls[0] ?? `http://<laptop-ip>:${PORT}`}/api/hw`);
  console.log('\n  To stop: close this window, run stop.bat, or use "Shut down" on the host screen.\n');
  startBeacons();
});
