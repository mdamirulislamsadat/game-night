// The in-game menu: pause, remove a player, end the game. The runtime puts its
// button on whichever device runs the game (the passed device, the TV, the
// host's phone, or the phone passed round a TV) and supplies the actions.
// Created by S.A.D.A.T.
import { h, toast } from './kit.js';
import { L } from './i18n.js';

const btn = (cls, en, bn, onclick, extra = {}) => h('button', { class: cls, type: 'button', 'data-en': en, onclick, ...extra }, L(en, bn));

let veil = null;
export function closeGameMenu() { veil?.remove(); veil = null; }

// a = { paused, players: [{id,name}], min, me?, pause(), resume(), remove(id), end(), exit? }
export function openGameMenu(a) {
  closeGameMenu();
  const card = h('div', { class: 'invite-card gm-card', role: 'dialog', 'aria-label': L('Game menu', 'খেলার মেনু') });
  veil = h('div', { class: 'invite-veil gm-veil', onclick: e => { if (e.target === veil) closeGameMenu(); } }, card);
  const show = (...kids) => card.replaceChildren(...kids.filter(Boolean));
  const cancel = () => btn('ghost', 'Cancel', 'থাক', closeGameMenu);

  const main = () => show(
    h('h2', {}, L('Game menu', 'খেলার মেনু')),
    a.paused
      ? btn('primary', '▶ Resume', '▶ আবার চালাও', () => { closeGameMenu(); a.resume(); })
      : btn('primary', '⏸ Pause', '⏸ বিরতি', () => { closeGameMenu(); a.pause(); }),
    btn('ghost', 'Remove a player', 'একজনকে বাদ দাও', removeList),
    btn('ghost', 'End this game', 'এই খেলা শেষ করো', () => confirm(
      L('End this game?', 'খেলাটা শেষ করবে?'),
      L('Nobody wins this one. Scores so far are kept.', 'এই খেলায় কেউ জিতবে না। এখন পর্যন্ত স্কোর থাকবে।'),
      'End game', 'শেষ করো', a.end)),
    a.exit && btn('ghost', 'Exit to menu', 'মেনুতে ফেরো', () => confirm(
      L('Exit to the menu?', 'মেনুতে ফিরবে?'),
      L('This game ends. Scores so far are kept.', 'খেলাটা শেষ হবে। এখন পর্যন্ত স্কোর থাকবে।'),
      'Exit', 'ফেরো', a.exit)),
    btn('link', 'Close', 'বন্ধ করো', closeGameMenu));

  const removeList = () => show(
    h('h2', {}, L('Who’s leaving?', 'কে চলে যাচ্ছে?')),
    h('p', { class: 'dim' }, L('This game starts again without them. Scores are kept.', 'তাকে ছাড়া খেলাটা আবার শুরু হবে। স্কোর থাকবে।')),
    h('div', { class: 'grid gm-players' }, a.players.filter(p => p.id !== a.me).map(p => h('button', {
      class: 'pick', type: 'button',
      onclick: () => {
        if (a.players.length - 1 < a.min) return toast(L(`You need at least ${a.min} players.`, `অন্তত ${a.min} জন লাগবে।`));
        confirm(L(`Remove ${p.name}?`, `${p.name}-কে বাদ দেবে?`), L('This game starts again without them.', 'তাকে ছাড়া খেলাটা আবার শুরু হবে।'), 'Remove', 'বাদ দাও', () => a.remove(p.id));
      },
    }, p.name))),
    btn('ghost', '← Back', '← ফিরে যাও', main));

  const confirm = (title, text, en, bn, go) => show(
    h('h2', {}, title), h('p', { class: 'dim' }, text),
    btn('danger', en, bn, () => { closeGameMenu(); go(); }),
    btn('ghost', '← Back', '← ফিরে যাও', main));

  main();
  document.body.append(veil);
}

// The corner button that opens the menu.
export const menuButton = open => h('button', { class: 'gm-fab', type: 'button', 'aria-label': L('Game menu', 'খেলার মেনু'), 'data-en': 'Game menu', onclick: open }, '☰');

// The paused screen. `resume` is given only to the device that runs the game.
export function pausedScreen(resume, open) {
  return h('main', { class: 'center gm-paused' },
    h('div', { class: 'gm-icon' }, '⏸'),
    h('h1', {}, L('Paused', 'বিরতি')),
    h('p', { class: 'dim' }, resume ? L('Timers are stopped. Nobody can play until you resume.', 'সময় থেমে আছে। আবার চালানো পর্যন্ত কেউ খেলতে পারবে না।') : L('The game is paused. Hang on.', 'খেলা থেমে আছে। একটু অপেক্ষা করো।')),
    resume && btn('primary', '▶ Resume', '▶ আবার চালাও', resume),
    open && menuButton(open));
}
