// Talks to the relay: a dumb message switch that runs on the laptop (Node) or
// inside the Android app (Java). The host's screen runs the game; the relay
// only passes messages between the host and the phones. See platform/README.md.

async function post(path, body = '', text = false) {
  const r = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': text ? 'text/plain' : 'application/json' },
    body: text ? body : JSON.stringify(body ?? {}),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error ?? `HTTP ${r.status}`);
  return data;
}

// Both relays refuse a request over 64 KB; batches are split well below that.
export const CHUNK = 48 * 1024;

const qs = obj => new URLSearchParams(Object.entries(obj).filter(([, v]) => v != null)).toString();

export const info = () => fetch('/relay/info', { cache: 'no-store' }).then(r => {
  if (!r.ok) throw new Error('no relay');
  return r.json();
});

// The host side. onEvent receives { type: 'roster' | 'act' | 'hw', ... }.
export function host({ key, game, title, onEvent, onDown }) {
  let es = null;
  const open = async () => {
    await post(`/relay/host?${qs({ key, game, title })}`);
    es = new EventSource(`/relay/host-events?${qs({ key })}`);
    es.onmessage = e => { try { onEvent(JSON.parse(e.data)); } catch { /* ignore bad frames */ } };
    es.addEventListener('gone', () => { es.close(); onDown?.(); });
  };
  return {
    ready: open(),
    // batch: [[pid | '*', data], ...], one line each. Both relays refuse a
    // request over 64 KB, so a big batch (a full house, with the table) goes
    // in pieces of at most CHUNK bytes.
    send(batch) {
      const lines = batch.map(([to, data]) => `${to}\t${JSON.stringify(data)}`);
      const sends = [];
      let part = [];
      let size = 0;
      for (const line of lines) {
        const n = new TextEncoder().encode(line).length + 1;
        if (part.length && size + n > CHUNK) { sends.push(part.join('\n')); part = []; size = 0; }
        part.push(line);
        size += n;
      }
      if (part.length) sends.push(part.join('\n'));
      return Promise.all(sends.map(body => post(`/relay/send?${qs({ key })}`, body, true).catch(() => {})));
    },
    kick: pid => post(`/relay/kick?${qs({ key, pid })}`).catch(() => {}),
    closeRoom: () => post(`/relay/close?${qs({ key })}`).catch(() => {}),
    shutdown: () => post(`/relay/shutdown?${qs({ key })}`).catch(() => {}),
    close() { es?.close(); },
  };
}

// The player side.
export const join = (name, pid) => post(`/relay/join?${qs({ name, pid })}`);

export function listen(pid, { onMessage, onRoom, onGone }) {
  const es = new EventSource(`/relay/events?${qs({ pid })}`);
  es.onmessage = e => { try { onMessage(JSON.parse(e.data)); } catch { /* ignore bad frames */ } };
  es.addEventListener('room', e => { try { onRoom(JSON.parse(e.data)); } catch { /* ignore */ } });
  es.addEventListener('gone', () => { es.close(); onGone(); });
  return { close: () => es.close() };
}

export const send = (pid, data) => post(`/relay/act?${qs({ pid })}`, data).catch(() => {});
