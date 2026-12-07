// A tiny local server for design previews (no dependencies). Serves the
// game-night folder on http://localhost:3017, to this computer only.
// Close the window to stop it. Created by S.A.D.A.T.
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 3017;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webm': 'audio/webm', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const ALLOWED = ['design', 'platform/web'];

// Voice takes recorded on design/record/ are saved here.
const TAKES = path.join(ROOT, 'design', 'voice', 'takes');
const MAX_TAKE = 15 * 1024 * 1024;

async function saveTake(req, res, url) {
  const name = url.searchParams.get('name') ?? '';
  if (!/^[a-z0-9-]{1,60}$/.test(name)) { res.writeHead(400); return res.end('Bad name'); }
  const chunks = [];
  let size = 0;
  for await (const c of req) { size += c.length; if (size > MAX_TAKE) { res.writeHead(413); return res.end('Too big'); } chunks.push(c); }
  await mkdir(TAKES, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '').replace('T', '-');
  const file = `${name}-${stamp}.webm`;
  await writeFile(path.join(TAKES, file), Buffer.concat(chunks));
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ saved: `design/voice/takes/${file}` }));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (req.method === 'POST' && url.pathname === '/design/save-take') return await saveTake(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    if (!rel) { res.writeHead(302, { Location: '/design/' }); return res.end(); }
    let file = path.resolve(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || !ALLOWED.some(a => rel === a || rel.startsWith(a + '/'))) { res.writeHead(404); return res.end('Not found'); }
    if ((await stat(file)).isDirectory()) {
      if (!rel.endsWith('/')) { res.writeHead(302, { Location: `/${rel}/` }); return res.end(); }
      file = path.join(file, 'index.html');
    }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Design preview: http://localhost:${PORT}/design/  (close this window to stop)`));
