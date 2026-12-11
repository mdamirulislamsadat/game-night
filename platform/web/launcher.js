// Game Night's front door: pick a game, or join one that's already open.
import { h, mount, toast, go, signature } from './kit.js';
import * as R from './relay-client.js';
import { GAMES } from './games.js';

const app = window.Arcade ?? null; // present inside the Android app
let poll = null;

async function home() {
  clearInterval(poll);
  const metas = await Promise.all(GAMES.map(id => import(`../../games/${id}/game.js`).then(m => m.meta)));
  let info = null;
  try { info = await R.info(); } catch { /* opened as a plain file, no server */ }
  const rooms = h('div', { class: 'rooms' });

  mount(h('main', { class: 'menu launcher scrolls' }, // a list of games, like a menu: it may scroll
    h('div', { class: 'menu-head' },
      h('h1', { class: 'logo' }, 'GAME NIGHT'),
      h('p', { class: 'tagline' }, 'Party games for family and friends. One phone, or everyone’s.')),
    app && h('section', {}, h('h3', {}, 'Games open on this WiFi'), rooms),
    h('button', { class: 'big join', type: 'button', onclick: () => go('join') }, 'Join a game', h('small', {}, 'Someone else is hosting')),
    h('h3', {}, 'Play or host'),
    h('div', { class: 'game-list' }, metas.map(m => h('a', { class: `game-card tone-${m.id}`, href: `../../games/${m.id}/` },
      h('span', { class: 'game-title' }, m.title, m.titleBn && h('small', { class: 'game-bn' }, ` ${m.titleBn}`)),
      h('span', { class: 'game-tag' }, m.taglineBn ?? m.tagline),
      h('span', { class: 'game-players' }, `${m.minPlayers}–${m.maxPlayers} players`)))),
    info?.hostKey && !info.app && h('button', { class: 'link', type: 'button', onclick: stopServer }, 'Shut down the game server'),
    signature()));

  if (app) {
    const draw = () => {
      let list = [];
      try { list = JSON.parse(app.rooms()); } catch { /* bridge hiccup */ }
      rooms.replaceChildren(...(list.length
        ? list.map(r => h('a', { class: 'big', href: `http://${r.ip}:${r.port}/games/${r.game}/#play` }, r.title, h('small', {}, `Hosted at ${r.ip}. Tap to join.`)))
        : [h('p', { class: 'hint' }, 'Looking for games… When someone hosts on this WiFi, it shows up here.')]));
    };
    draw();
    poll = setInterval(draw, 1500);
  }
}

// Joining from a browser: the room (if any) lives on this same server.
async function join() {
  clearInterval(poll);
  mount(h('main', { class: 'center' },
    h('button', { class: 'back', type: 'button', onclick: () => go('') }, '← Back'),
    h('h2', {}, 'Looking for a game…'),
    h('p', { class: 'dim' }, 'Ask the host to pick a game and tap Host a party.')));
  const check = async () => {
    try {
      const info = await R.info();
      if (info.room?.game) location.href = `../../games/${info.room.game}/#play`;
    } catch {
      clearInterval(poll);
      toast('Can’t reach the game server. Are you on the same WiFi?');
    }
  };
  await check();
  poll = setInterval(check, 2000);
}

async function stopServer() {
  if (!confirm('Stop the game server on this laptop? Everyone will be disconnected.')) return;
  const info = await R.info();
  await fetch(`/relay/shutdown?key=${encodeURIComponent(info.hostKey)}`, { method: 'POST' }).catch(() => {});
  mount(h('main', { class: 'center' }, h('h2', {}, 'Server stopped'), h('p', { class: 'dim' }, 'You can close this window. Double-click Play Game Night.bat to play again.')));
}

function route() {
  (location.hash === '#join' ? join : home)();
}
addEventListener('hashchange', route);
route();
