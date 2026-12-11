// Secret chat for people who can't talk out loud (a hidden team that knows
// each other, the dead). Games declare channels with chatChannels(match, pid);
// the runtime stores messages on the host and sends each phone only its own
// channels. This file draws the floating chat button and drawer on phones.
//
// A chat lasts one game. When the game ends, every message is deleted and the
// drawer disappears: nothing is revealed, nothing carries into the next game.
import { h, sfx } from './kit.js';
import { vibrate } from './fx.js';
import { L, tr } from './i18n.js';

export const CHAT_MAX = 240;

// One drawer per phone, kept outside #app so game re-renders never touch it.
export function createChatOverlay(onSend) {
  const root = h('div', { class: 'chat-root', hidden: true });
  document.body.append(root);
  let channels = [];
  let open = false;
  let active = null;
  let seen = {}; // channel id -> last message id read
  let me = null;
  let lastTotal = null;

  const button = h('button', { class: 'chat-fab', type: 'button', 'aria-label': 'Open secret chat', onclick: () => toggle(true) });
  const panel = h('section', { class: 'chat-panel', role: 'dialog', 'aria-label': 'Secret chat' });
  root.append(button, panel);

  // One text box for the drawer's whole life, so incoming messages never wipe
  // what someone is halfway through typing.
  const input = h('input', { maxlength: CHAT_MAX, enterkeyhint: 'send', autocomplete: 'off' });
  const send = text => {
    const t = (text ?? input.value).trim();
    if (!t || !active) return;
    sfx.tap();
    onSend(active, t.slice(0, CHAT_MAX));
    if (text == null) input.value = '';
  };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  const sendRow = h('div', { class: 'chat-send' }, input, h('button', { class: 'primary', type: 'button', onclick: () => send() }, L('Send', 'পাঠাও')));

  function toggle(state) {
    open = state;
    root.classList.toggle('open', open);
    if (open) markSeen();
    draw();
    if (open) input.focus();
  }

  function markSeen() {
    const ch = channels.find(c => c.id === active);
    if (ch?.messages.length) seen[ch.id] = ch.messages.at(-1).id;
  }

  const unread = ch => ch.messages.filter(m => m.id > (seen[ch.id] ?? 0) && m.from !== me).length;

  function draw() {
    const total = channels.reduce((t, c) => t + unread(c), 0);
    button.replaceChildren(...[h('span', { 'aria-hidden': 'true' }, '💬'), total > 0 && h('span', { class: 'chat-badge' }, String(total))].filter(Boolean));
    if (!open) return;
    const ch = channels.find(c => c.id === active);
    if (!ch) return;
    const label = tr(ch.label);
    const list = h('div', { class: 'chat-list', role: 'log' },
      ch.messages.length
        ? ch.messages.map(m => h('div', { class: `chat-msg${m.from === me ? ' mine' : ''}` },
          h('span', { class: 'chat-who' }, m.name), h('span', { class: 'chat-text' }, m.text)))
        : h('p', { class: 'hint center-text' }, ch.tone === 'ghost'
          ? L('Only the dead can read this. Nobody has said anything yet.', 'শুধু মৃতরা এটা পড়তে পারে। এখনো কেউ কিছু বলেনি।')
          : L(`Only the ${label} can read this. Nobody has said anything yet.`, `শুধু ${label} এটা পড়তে পারে। এখনো কেউ কিছু বলেনি।`)));
    input.placeholder = L(`Message ${label}…`, `${label}-কে লেখো…`);
    input.setAttribute('aria-label', `Message ${label}`);
    const hadFocus = document.activeElement === input;
    panel.replaceChildren(
      h('div', { class: 'chat-head' },
        h('div', { class: 'chat-tabs', role: 'tablist' }, channels.map(c => h('button', {
          type: 'button', role: 'tab', class: `chat-tab ${c.tone ?? ''}${c.id === ch.id ? ' on' : ''}`, 'aria-selected': String(c.id === ch.id),
          onclick: () => { if (c.id !== active) input.value = ''; active = c.id; markSeen(); draw(); },
        }, tr(c.label), unread(c) > 0 && c.id !== ch.id && h('span', { class: 'chat-badge' }, String(unread(c)))))),
        h('button', { class: 'chat-close', type: 'button', 'aria-label': 'Close chat', onclick: () => toggle(false) }, '×')),
      list,
      ch.quick?.length > 0 && h('div', { class: 'chat-quick' }, ch.quick.map(q => h('button', { type: 'button', class: 'chip-btn', onclick: () => send(tr(q)) }, tr(q)))),
      sendRow);
    list.scrollTop = list.scrollHeight;
    if (hadFocus) input.focus();
  }

  return {
    update(next, myId) {
      me = myId;
      channels = next ?? [];
      const ids = new Set(channels.map(c => c.id));
      // A chat this phone just lost (the game ended, or this player died and
      // left their team) is gone for good, along with anything half-typed for
      // it, so a team message can never land in the ghost chat.
      seen = Object.fromEntries(Object.entries(seen).filter(([id]) => ids.has(id)));
      if (!ids.has(active)) {
        if (open && active) toggle(false);
        input.value = '';
        active = channels[0]?.id ?? null;
      }
      root.hidden = channels.length === 0;
      document.body.classList.toggle('has-chat', channels.length > 0);
      if (!channels.length) {
        panel.replaceChildren(); // nothing left on the page to read
        lastTotal = null;
        if (open) toggle(false);
        return draw();
      }
      if (open) markSeen();
      const total = channels.reduce((t, c) => t + unread(c), 0);
      if (lastTotal !== null && total > lastTotal) vibrate(60);
      lastTotal = total;
      draw();
    },
    hide() { this.update([], me); },
  };
}
