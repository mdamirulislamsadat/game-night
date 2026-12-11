// Test servers. Each test starts its own relay on a spare port, and it must
// never outlive the test: it stops when the test ends, fails or is cancelled.
// If the test is killed outright, the relay notices its parent is gone (the
// IPC channel closes) and stops by itself. Created by S.A.D.A.T.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RELAY = fileURLToPath(new URL('../server/relay.js', import.meta.url));
const live = new Set();
const stopAll = () => { for (const c of live) { try { c.kill(); } catch {} } live.clear(); };
process.on('exit', stopAll);
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(sig, () => { stopAll(); process.exit(130); });

// Any child process the test starts: stopped with the test.
export function track(child) {
  live.add(child);
  child.on('exit', () => live.delete(child));
  return child;
}

// The Node relay on `port`. `pipe` keeps its output readable for the protocol test.
export function startRelay(port, { pipe = false } = {}) {
  const io = pipe ? 'pipe' : 'ignore';
  const child = spawn(process.execPath, [RELAY], { env: { ...process.env, PORT: String(port), NO_BEACON: '1' }, stdio: [io, io, io, 'ipc'] });
  // Neither the server nor its channel may keep a finished test running; when
  // the test exits, the exit handler above stops the server.
  child.unref();
  child.channel?.unref();
  return track(child);
}
