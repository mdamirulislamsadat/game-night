// SHONAKTO screens, Bangla first (English is each device's setting).
//   host(view)   the TV / table: both walls, the last question, the reveal.
//   player(view) your side's wall, your guest (press and hold), and, when you
//                are the asker, the questions and the "name the killer" button.
// Created by S.A.D.A.T.
import { h, sfx, holdCard, fillGrid } from '../../platform/web/kit.js';
import { tr, num, lang, setLang } from '../../platform/web/i18n.js';
import { portrait } from '../../platform/web/art/portrait.js';
import { QUESTIONS, TEAMS, MOTIVES, BN_NAMES, wallFor } from './game.js';

// The view carries the wall's seed; the guests are rebuilt here, identically.
const withGuests = view => ({ ...view, guests: wallFor(view.wallSeed) });

const B = (bn, en) => tr({ bn, en });
const nameOf = t => B(BN_NAMES[t.name] ?? t.name, t.name);
const teamName = t => B(TEAMS[t].bn, TEAMS[t].en);
const langToggle = () => h('button', { class: 'chip-btn', type: 'button', onclick: () => setLang(lang() === 'bn' ? 'en' : 'bn') }, lang() === 'bn' ? 'EN' : 'বাং');
const art = (t, cls = '') => { const d = document.createElement('div'); d.className = `sk-art ${cls}`; d.innerHTML = portrait(t, { label: t.name }); return d; };
const qText = id => { const q = QUESTIONS.find(x => x.id === id); return B(q.bn, q.en); };

// One guest on a wall: standing, flipped down, or cleared by an alibi.
function guestCard(view, side, i, { onPick = null, onCross = null, mark = null } = {}) {
  const t = view.guests[i];
  const down = view.teams[side].down.includes(i);
  const alibi = (view.alibis ?? []).includes(i) && side !== view.first;
  const cls = ['sk-guest', down && 'down', mark].filter(Boolean).join(' ');
  const kids = [art(t), h('span', { class: 'sk-name' }, nameOf(t)), down && h('span', { class: 'sk-stamp' }, alibi ? B('অ্যালিবাই', 'ALIBI') : '✕')];
  if (onPick && !down) return h('button', { class: `${cls} pick`, type: 'button', 'data-en': `name ${t.name}`, onclick: () => { sfx.tap(); onPick(i); } }, kids);
  // Crossing out by hand (not a .pick: tapping a guest is a note, not a move).
  if (onCross && !alibi) return h('button', { class: `${cls} sk-cross`, type: 'button', 'aria-pressed': String(down), 'aria-label': `${nameOf(t)}${down ? ' ✕' : ''}`, onclick: () => onCross(i) }, kids);
  return h('div', { class: cls }, kids);
}

// A wall fills the space the screen leaves it: the faces size themselves to fit, never scroll.
function wall(view, side, opts = {}) {
  const left = view.guests.length - view.teams[side].down.length;
  const grid = h('div', { class: `sk-grid${opts.onPick ? ' grid' : ''}` }, view.guests.map((_, i) => guestCard(view, side, i, { onPick: opts.onPick, onCross: opts.onCross, mark: opts.mark?.(i) })));
  fillGrid(grid, view.guests.length, { aspect: 1 / 1.05, extra: 26, gap: 6 });
  return h('section', { class: `sk-wall team-${side} fill-grow` },
    opts.title && h('div', { class: 'sk-wall-head' }, h('b', {}, opts.title), h('small', {}, B(`${num(left)}জন বাকি`, `${left} left`))),
    grid);
}

function lastLine(view, ctx) {
  const L = view.last;
  if (!L) return null;
  if (L.q) return h('p', { class: `sk-last ${L.yes ? 'yes' : 'no'}` }, h('small', {}, `${ctx.nameOf(L.by)} · ${teamName(L.team)}`), h('b', {}, `“${qText(L.q)}”`), h('span', { class: 'sk-answer' }, L.yes ? B('হ্যাঁ', 'YES') : B('না', 'NO')), h('small', {}, B(`${num(L.flipped)}জন বাদ পড়ল`, `${L.flipped} flipped down`)));
  return h('p', { class: `sk-last ${L.right ? 'yes' : 'no'}` }, h('small', {}, `${ctx.nameOf(L.by)} · ${teamName(L.team)}`), h('b', {}, B(`নাম বলল: ${nameOf(view.guests[L.guess])}`, `Named: ${nameOf(view.guests[L.guess])}`)), h('span', { class: 'sk-answer' }, L.right ? B('ঠিক!', 'RIGHT!') : B('ভুল!', 'WRONG!')));
}

function turnLine(view, ctx) {
  if (view.phase === 'over') return B(`${teamName(view.over.winner)} জিতল!`, `${teamName(view.over.winner)} wins!`);
  return B(`${teamName(view.turn)}-এর প্রশ্ন · জিজ্ঞেস করবে ${ctx.nameOf(view.teams[view.turn].asker)}`, `${teamName(view.turn)} to ask · ${ctx.nameOf(view.teams[view.turn].asker)} asks`);
}

// The reveal: the losing side's guest was the killer, on the roof, with a knife.
function reveal(view, ctx) {
  const o = view.over;
  const killer = view.guests[o.secrets[1 - o.winner]];
  const other = view.guests[o.secrets[o.winner]];
  const motive = MOTIVES[o.motive ?? 0];
  return h('section', { class: 'sk-reveal' },
    h('p', { class: 'sk-kicker' }, B('খুনি', 'THE KILLER')),
    art(killer, 'big'),
    h('div', { class: 'sk-reveal-text' },
    h('h2', {}, nameOf(killer)),
    h('p', { class: 'sk-scene' }, B('বিয়েবাড়ির ছাদে, ছুরি হাতে।', 'On the wedding-house roof, knife in hand.')),
    h('p', { class: 'sk-motive' }, h('b', {}, B('কারণ: ', 'Why: ')), B(motive.bn, motive.en)),
    h('p', { class: 'dim optional' }, o.reason === 'wrong'
      ? B(`${teamName(1 - o.winner)} ভুল নাম বলেছিল। ${teamName(o.winner)}-এর অতিথি ছিল ${nameOf(other)}: নির্দোষ।`, `${teamName(1 - o.winner)} named the wrong guest. ${teamName(o.winner)}’s guest was ${nameOf(other)}: innocent.`)
      : B(`${teamName(o.winner)} ঠিক চিনে ফেলেছে। তাদের নিজেদের অতিথি ${nameOf(other)}: নির্দোষ।`, `${teamName(o.winner)} named them right. Their own guest, ${nameOf(other)}, was innocent.`))));
}

// ---------------------------------------------------------------------------
// The table / TV
// ---------------------------------------------------------------------------
export function host(view, ctx) {
  view = withGuests(view);
  const over = view.phase === 'over';
  return h('main', { class: 'sk wide fill' },
    h('div', { class: 'sk-top' },
      h('div', {}, h('h1', { class: 'logo small' }, B('শনাক্ত', 'SHONAKTO')), h('p', { class: 'sk-turn' }, turnLine(view, ctx))),
      !ctx.viewer && h('div', { class: 'chips' }, ctx.mode === 'pass' && langToggle(), ctx.narratorToggle?.())),
    over ? reveal(view, ctx) : lastLine(view, ctx),
    h('div', { class: 'sk-walls' }, [0, 1].map(t => h('div', { class: 'sk-side' },
      h('p', { class: `sk-badge team-${t}` }, teamName(t), h('small', {}, ` · ${view.teams[t].members.map(ctx.nameOf).join(', ')}`)),
      wall(view, t, { title: B(`${teamName(t)} খুঁজছে`, `${teamName(t)} is hunting`), mark: i => (over && view.over.secrets[1 - t] === i ? 'secret' : null) })))),
    over && h('div', { class: 'row' },
      h('button', { class: 'primary', type: 'button', 'data-en': 'Play again', onclick: () => ctx.again() }, B('আবার খেলো', 'Play again')),
      ctx.mode === 'party' && h('button', { class: 'ghost', type: 'button', 'data-en': 'Back to lobby', onclick: () => ctx.lobby() }, B('লবিতে ফেরো', 'Back to lobby'))),
    h('ol', { class: 'sk-log optional' }, [...view.log].reverse().slice(0, 6).map(e => h('li', { class: e.kind ?? '' }, tr(e)))));
}

// ---------------------------------------------------------------------------
// Your screen
// ---------------------------------------------------------------------------
const P = { game: null, naming: false };

export function player(view, ctx) {
  view = withGuests(view);
  if (P.game !== view.gameNo) Object.assign(P, { game: view.gameNo, naming: false });
  P.naming = false;
  const root = h('main', { class: 'sk sk-player fill' });
  const draw = () => root.replaceChildren(...parts(view, ctx, draw).filter(Boolean));
  draw();
  return root;
}

function parts(view, ctx, draw) {
  const me = view.me;
  const t = me.team;
  const side = view.teams[t];
  const standing = view.guests.map((_, i) => i).filter(i => !side.down.includes(i));
  const title = view.phase === 'over' ? turnLine(view, ctx)
    : me.asker ? (P.naming ? B('খুনির নাম বলো', 'Name the killer') : view.spoken ? B('তোমার প্রশ্ন! মুখে জিজ্ঞেস করো', 'Your question! Ask it out loud') : B('তোমার প্রশ্ন! বাছাই করো', 'Your question! Pick one'))
      : view.turn === t ? B(`${ctx.nameOf(side.asker)} প্রশ্ন করছে…`, `${ctx.nameOf(side.asker)} is asking…`)
        : view.spoken ? B('অন্য পক্ষ প্রশ্ন করছে: সত্যি উত্তর দাও, হ্যাঁ বা না', 'The other side is asking: answer truthfully, yes or no')
          : B('অন্য পক্ষ প্রশ্ন করছে…', 'The other side is asking…');
  const head = h('div', { class: 'sk-top' },
    h('div', {}, h('p', { class: `sk-badge team-${t}` }, teamName(t)), h('h2', {}, title)),
    h('div', { class: 'chips' }, langToggle()));
  const secret = view.guests[me.secret];
  const myGuest = view.phase !== 'over' && holdCard(h('div', { class: 'sk-mine' }, art(secret), h('b', {}, nameOf(secret)), h('small', {}, B('অন্য পক্ষ এই অতিথিকে খুঁজছে। মুখ সামলে!', 'The other side is hunting this guest. Keep a straight face!'))),
    { small: true, cta: B('তোমাদের অতিথি · চেপে ধরে দেখো', 'Your guest · press and hold') });
  // While you ask, your own guest doesn't matter: it goes first if the screen is short.
  if (myGuest && me.asker) myGuest.classList.add('optional');

  let action = null;
  if (me.asker && P.naming) {
    action = h('div', { class: 'sk-naming fill-grow' }, h('p', { class: 'dim' }, B('ভুল নাম বললে হেরে যাবে। নিশ্চিত?', 'A wrong name loses the game. Sure?')),
      wall(view, t, { onPick: i => ctx.act({ type: 'guess', guest: i }) }),
      h('button', { class: 'ghost', type: 'button', onclick: () => { P.naming = false; draw(); } }, B('← প্রশ্নে ফিরে যাও', '← Back to the questions')));
  } else if (me.asker && view.spoken) {
    action = h('div', { class: 'sk-ask' },
      h('div', { class: 'sk-spoken' },
        h('p', {}, h('b', {}, '১ · '), B('যেকোনো হ্যাঁ-না প্রশ্ন জোরে জিজ্ঞেস করো, ছবিতে যা দেখা যায় তা নিয়ে।', 'Ask any yes-or-no question out loud, about what you can see.')),
        h('p', {}, h('b', {}, '২ · '), B('অন্য পক্ষ মুখে উত্তর দেবে।', 'The other side answers out loud.')),
        h('p', {}, h('b', {}, '৩ · '), B('যারা উত্তরের সাথে মেলে না, নিচে তাদের ছুঁয়ে কেটে দাও। ভুল হলে আবার ছুঁয়ে ফেরাও।', 'Tap the guests who don’t fit to cross them out. Tap again to undo.'))),
      h('div', { class: 'grid sk-one' }, h('button', { class: 'pick', type: 'button', 'data-en': 'End our turn', onclick: () => ctx.act({ type: 'endturn' }) }, B('কাটা শেষ, পালা দাও', 'Done crossing: end our turn'))),
      standing.length >= 1 && h('button', { class: 'ghost sk-name-btn', type: 'button', onclick: () => { P.naming = true; draw(); } }, B('খুনির নাম বলো', 'Name the killer')));
  } else if (me.asker) {
    const open = QUESTIONS.filter(q => !side.asked.includes(q.id));
    action = h('div', { class: 'sk-ask' },
      standing.length === 1 && h('div', { class: 'grid sk-one' }, h('button', { class: 'pick', type: 'button', 'data-en': 'Name them', onclick: () => ctx.act({ type: 'guess', guest: standing[0] }) }, B(`বাকি শুধু ${nameOf(view.guests[standing[0]])}: নাম বলো!`, `Only ${nameOf(view.guests[standing[0]])} is left: name them!`))),
      open.length ? h('div', { class: 'grid sk-questions' }, open.map(q => h('button', { class: 'pick', type: 'button', 'data-en': q.en, onclick: () => { sfx.tap(); ctx.act({ type: 'ask', q: q.id }); } }, B(q.bn, q.en))))
        : h('p', { class: 'dim' }, B('সব প্রশ্ন করা শেষ। এবার নাম বলো।', 'Every question is asked. Time to name them.')),
      standing.length > 1 && h('button', { class: 'ghost sk-name-btn', type: 'button', onclick: () => { P.naming = true; draw(); } }, B('প্রশ্ন না করে খুনির নাম বলো', 'Name the killer instead of asking')));
  }
  return [
    head,
    view.phase === 'over' ? reveal(view, ctx) : lastLine(view, ctx),
    action,
    !(me.asker && P.naming) && wall(view, t, {
      title: B('তোমাদের দেয়াল', 'Your wall'),
      onCross: view.phase !== 'over' && view.spoken !== false && view.turn === t ? i => ctx.act({ type: 'cross', guest: i }) : null,
      mark: i => (view.phase === 'over' && view.over.secrets[1 - t] === i ? 'secret' : null),
    }),
    myGuest,
    side.asked.length > 0 && h('section', { class: 'sk-asked optional' }, h('h3', {}, B('তোমাদের প্রশ্ন', 'Your questions')),
      h('ul', {}, side.asked.map(id => h('li', {}, qText(id))))),
  ];
}

// ---------------------------------------------------------------------------
// How to play
// ---------------------------------------------------------------------------
// How to play: a numbered turn, what you can and can't ask, examples and tips.
// ---------------------------------------------------------------------------
export function rules() {
  const li = (bn, en) => h('li', {}, B(bn, en));
  const sec = (id, title, ...kids) => h('section', { id, class: 'sk-rule' }, h('h3', {}, title), ...kids);
  // A worked example on a real wall: six guests, "Glasses?" answered "No".
  const sample = wallFor(20261203).slice(0, 6);
  const example = h('div', { class: 'sk-example' },
    h('p', {}, h('b', {}, B('প্রশ্ন: “চশমা পরা?” · উত্তর: না', 'Question: “Do they wear glasses?” · Answer: No')), B(' — তাই চশমা পরা সবাই নেমে যায়।', ' so everyone in glasses flips down.')),
    h('div', { class: 'sk-grid sk-mini' }, sample.map(t => h('div', { class: `sk-guest${t.glasses ? ' down' : ''}` }, art(t), h('span', { class: 'sk-name' }, nameOf(t)), t.glasses && h('span', { class: 'sk-stamp' }, '✕')))));
  const TYPES = [
    [B('চেহারা', 'Looks'), ['woman', 'old', 'smile', 'scar']],
    [B('চুল', 'Hair'), ['longhair', 'bald', 'hair-black', 'hair-grey', 'hair-brown', 'hair-dyed']],
    [B('মুখ', 'Face'), ['facial', 'eyes-light']],
    [B('পোশাক আর সাজ', 'Clothes and things they wear'), ['saree', 'panjabi', 'glasses', 'earring', 'hat']],
  ];
  const LINKS = [['sk-win', B('জেতা', 'Winning')], ['sk-turn', B('এক পালা', 'A turn')], ['sk-can', B('কী জিজ্ঞেস করা যায়', 'What you can ask')], ['sk-cant', B('কী যায় না', 'What you can’t')], ['sk-tips', B('কৌশল', 'Tips')], ['sk-end', B('শেষে', 'The end')]];
  return h('div', { class: 'sk-rules' },
    h('p', { class: 'big-line' }, B('পুরান ঢাকার বিয়েবাড়ি, চব্বিশজন অতিথি, আর তাদের একজন আজ রাতে খুন করেছে।', 'An Old Dhaka wedding, twenty-four guests, and one of them has killed someone tonight.')),
    h('nav', { class: 'sk-jump', 'aria-label': B('বিভাগ', 'Sections') }, LINKS.map(([id, label]) => h('a', { href: `#rules`, onclick: e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); } }, label))),
    sec('sk-win', B('কীভাবে জিতবে', 'How to win'), h('ul', {},
      li('দুই পক্ষ: কনেপক্ষ আর বরপক্ষ (দুজন খেললে একজন বনাম একজন)। প্রত্যেক পক্ষ গোপনে একজন অতিথি পায়: চেপে ধরে দেখো, কাউকে দেখিও না।', 'Two sides: the bride’s side and the groom’s side (one against one with two players). Each side secretly gets one guest: press and hold to see it, and show no one.'),
      li('অন্য পক্ষের অতিথিকে আগে চিনে নাম বললে জিতবে।', 'Name the other side’s guest first and you win.'))),
    sec('sk-turn', B('এক পালা, তিন ধাপে', 'A turn, in three steps'), h('ol', {},
      li('প্রশ্ন বাছো: তালিকা থেকে একটা হ্যাঁ-না প্রশ্ন।', 'Pick a question: one yes-or-no question from the list.'),
      li('উত্তর শোনো: অ্যাপ অন্য পক্ষের অতিথিকে দেখে সত্যি উত্তর দেয়, সবাই শুনতে পায়।', 'Hear the answer: the app looks at the other side’s guest and answers truthfully, out loud for everyone.'),
      li('দেয়াল দেখো: যারা উত্তরের সাথে মেলে না, তারা নিজে থেকে নেমে যায়। যারা দাঁড়িয়ে থাকে, তাদের মধ্যেই খুনি।', 'Watch the wall: everyone who doesn’t fit the answer flips down by themselves. The killer is among those still standing.')),
      h('p', {}, B('প্রশ্নের বদলে চাইলে নাম বলতে পারো। ঠিক হলে জিতবে, ভুল হলে সঙ্গে সঙ্গে হারবে (সেটিংসে “পালা হারাবে” করা যায়)।', 'Instead of asking, you may name a guest. Right and you win; wrong and you lose on the spot (or just lose your turn, in the settings).')),
      example),
    sec('sk-can', B('কী জিজ্ঞেস করা যায়', 'What you can ask'),
      h('p', {}, B('শুধু ছবিতে যা দেখা যায়, আর যার উত্তর হ্যাঁ বা না। প্রশ্নগুলো এই চার রকমের:', 'Only what you can see in the picture, and only what has a yes-or-no answer. The questions come in four kinds:')),
      h('div', { class: 'sk-types' }, TYPES.map(([title, ids]) => h('div', { class: 'sk-type' }, h('b', {}, title), h('ul', {}, ids.map(id => h('li', {}, qText(id)))))))),
    sec('sk-cant', B('কী জিজ্ঞেস করা যায় না', 'What you can’t ask'), h('ul', { class: 'sk-no' },
      li('নাম ধরে: “এ কি রফিক?” সেটা প্রশ্ন নয়, নাম বলা; ভুল হলে হার।', 'A name: “Is it Rafiq?” That isn’t a question, it’s a guess, and a wrong one loses.'),
      li('ছবিতে যা নেই: পেশা, সম্পর্ক, বয়স কত, “সে কি খুনি?”', 'Anything not in the picture: their job, who they’re related to, their exact age, “Did they do it?”'),
      li('দুটো একসাথে: “চশমা আর টুপি দুটোই?” একবারে একটা প্রশ্ন।', 'Two at once: “Glasses and a hat?” One question at a time.'),
      li('একই প্রশ্ন দুবার: করা প্রশ্ন তালিকা থেকে চলে যায়।', 'The same question twice: once asked, it leaves the list.'))),
    sec('sk-tips', B('কৌশল', 'Tips'), h('ul', {},
      li('সেরা প্রশ্ন দেয়ালকে মাঝখান থেকে ভাগ করে। “অতিথি কি নারী?” বারোজনকে নামায়; “মুখে কাটা দাগ?” হয়তো দুজনকে।', 'The best question splits the wall in half. “Is it a woman?” flips twelve; “A scar?” maybe two.'),
      li('প্রতি প্রশ্নে প্রশ্নকর্তা বদলায়; বাকিরা পরামর্শ দাও, কিন্তু আস্তে, অন্য পক্ষ শুনছে।', 'The asker changes every question; teammates can advise, quietly. The other side is listening.'),
      li('যে পক্ষ পরে প্রশ্ন করে, সে শুরু করে ছয়জনকে বাদ দিয়ে: নাচের মঞ্চে থাকায় তাদের অ্যালিবাই আছে।', 'The side that asks second starts with six guests cleared: they were on the dance stage, so they have alibis.'))),
    sec('sk-end', B('শেষে', 'The end'), h('ul', {},
      li('হেরে যাওয়া পক্ষের অতিথিই খুনি: বিয়েবাড়ির ছাদে, ছুরি হাতে। কারণটা দেখা যায় শেষ পর্দায়।', 'The losing side’s guest turns out to be the killer: on the wedding-house roof, knife in hand. The reason is on the final screen.'),
      li('এক ডিভাইসে: প্রতি প্রশ্নে ডিভাইস প্রশ্নকর্তার হাতে যায়। পার্টিতে: প্রত্যেকের ফোনে নিজের দেয়াল; টিভিতে দুই দেয়াল আর প্রতিটা প্রশ্নোত্তর।', 'One device: it goes to the asker each question. A party: every phone shows its side’s wall; the TV shows both walls and every question and answer.'))));
}
