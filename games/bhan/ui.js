// BHAN screens. host() draws the shared table screen, player() draws one
// player's phone (or the passed device during their secret turn).
// Bangla first; buttons keep their English in data-en. Created by S.A.D.A.T.
import { h, holdCard, card, orderList, pickGrid, progress, scoreboard, timer, mount, signature } from '../../platform/web/kit.js';
import { tr, num, lang, setLang } from '../../platform/web/i18n.js';
import { SCORE } from './game.js';

const B = (bn, en) => tr({ bn, en });

const KIND = {
  crew: [B('দলের লোক', 'Crew'), ''],
  detective: [B('গোয়েন্দা', 'Detective'), 'good'],
  joker: [B('জোকার', 'Joker'), 'wild'],
  blind: [B('ভানকারী', 'Faker'), 'bad'],
  mirage: [B('ভানকারী (না-জানা)', 'Faker (Mirage)'), 'bad'],
};
const kindName = kind => tr({ crew: { bn: 'দলের লোক', en: 'Crew' }, detective: { bn: 'গোয়েন্দা', en: 'Detective' }, joker: { bn: 'জোকার', en: 'Joker' }, blind: { bn: 'ভানকারী', en: 'Faker' }, mirage: { bn: 'ভানকারী (না-জানা)', en: 'Faker (Mirage)' } }[kind]);
const pill = kind => h('span', { class: `role-pill ${KIND[kind][1]}` }, kindName(kind));
const isFaker = kind => kind === 'blind' || kind === 'mirage';
const tag = v => h('div', { class: 'phase-tag' }, B(`খেলা ${num(v.gameNo)} · দফা ${num(v.round)} · ${tr(v.category)}`, `Game ${v.gameNo} · Round ${v.round} · ${tr(v.category)}`));
const btn = (cls, bn, en, onclick, extra = {}) => h('button', { class: cls, type: 'button', 'data-en': en, onclick, ...extra }, B(bn, en));

// The language switch, top right on every BHAN screen.
const langToggle = () => h('button', {
  class: 'chip-btn bh-lang', type: 'button', 'aria-label': 'Language',
  onclick: () => setLang(lang() === 'bn' ? 'en' : 'bn'),
}, lang() === 'bn' ? 'EN' : 'বাং');

// The mask: BHAN's mark, a jatra-theatre face, half smiling, half not.
const mask = (size = 64) => h('span', { class: 'bh-mask', 'aria-hidden': 'true', style: `--s:${size}px` });

function stats(v, nameOf) {
  return h('div', { class: 'stat-row' },
    h('span', { class: 'stat' }, h('b', {}, num(v.fakersLeft)), B('জন ভানকারী বাকি', v.fakersLeft === 1 ? 'Faker left' : 'Fakers left')),
    h('span', { class: 'stat' }, h('b', {}, num(v.alive.length)), B('জন খেলায়', 'still in')),
    ...v.out.map(o => h('span', { class: 'stat' }, `${nameOf(o.id)} `, pill(o.kind))));
}

function faceOf(c) {
  const role = c.role === 'faker' ? B('তুমি ভানকারী', 'You are a Faker')
    : c.role === 'detective' ? B('তুমি গোয়েন্দা', 'You are the Detective')
      : c.role === 'joker' ? B('তুমি জোকার', 'You are the Joker') : null;
  return [
    role && h('div', { class: `role-tag ${c.role}` }, role),
    h('div', { class: 'cat' }, tr(c.category)),
    h('div', { class: `word${c.word ? '' : ' unknown'}` }, c.word ? tr(c.word) : '???'),
    h('p', { class: 'card-hint' }, tr(c.note)),
  ];
}

const twistCards = v => [
  card(B('এই দফা', 'This round'), tr(v.style.name), tr(v.style.rule)),
  v.event && card(B('চমক!', 'Twist!'), tr(v.event.name), tr(v.event.rule), 'event'),
];

// On a phone the round's rule and any twist are one line each.
const ruleStrip = v => h('div', { class: 'bh-rules' },
  h('p', { class: 'bh-rule' }, h('b', {}, tr(v.style.name)), ' · ', tr(v.style.rule)),
  v.event && h('p', { class: 'bh-rule event' }, h('b', {}, B('চমক! ', 'Twist! '), tr(v.event.name)), ' · ', tr(v.event.rule)));

function clock(v) {
  return v.dare
    ? h('div', { class: 'timer' }, h('div', { class: 't-num dim' }, B('থামানো', 'Paused')), h('p', { class: 'hint center-text' }, B('চ্যালেঞ্জ চলার সময় ঘড়ি থেমে থাকে।', 'The clock waits while the dare happens.')))
    : timer(v.clueEndsAt, v.roundSeconds * 1000);
}

// The result, the word and the losers' dare.
function outcomeHead(v, { big = true } = {}) {
  const crewWon = v.result.winner === 'crew';
  return [
    h('div', { class: `outcome ${crewWon ? 'crew' : 'faker'}` },
      big && mask(crewWon ? 56 : 72),
      h(big ? 'h1' : 'h2', {}, crewWon ? B('দল জিতল', 'Crew wins') : B('ভানকারীরা জিতল', 'Fakers win')),
      h('p', {}, tr(v.result.reason))),
    v.guessNote && h('p', { class: 'center-text big-line' }, tr(v.guessNote)),
    h('div', { class: 'facts' },
      h('div', {}, h('small', {}, B('গোপন শব্দ', 'The word')), h('strong', {}, tr(v.word))),
      v.decoy && h('div', {}, h('small', {}, B('ভুয়া শব্দ', 'Mirage word')), h('strong', { class: 'red' }, tr(v.decoy)))),
    v.result.loserDare && h('div', { class: 'dare' },
      h('div', { class: 'dare-label' }, v.result.loserTeam === 'crew' ? B('হেরে যাওয়া দলের চ্যালেঞ্জ', 'The losing crew’s dare') : B('হেরে যাওয়া ভানকারীদের চ্যালেঞ্জ', 'The Fakers’ dare')),
      h('div', { class: 'dare-text' }, tr(v.result.loserDare))),
  ];
}

// Who was who and the scores, in one list (best score first).
function resultList(v, nameOf) {
  const rows = [...v.players].sort((a, b) => b.score - a.score);
  return [
    h('h3', {}, B('কে কী ছিল · পয়েন্ট', 'Who was who · Scores')),
    h('ul', { class: 'roles bh-results' }, rows.map(p => h('li', { class: v.alive.includes(p.id) ? '' : 'out' },
      h('span', { class: 'bh-name' }, p.name, !v.alive.includes(p.id) && h('small', { class: 'dim' }, B(' · বাদ', ' · out'))),
      pill(v.roles[p.id]),
      h('span', { class: 'pts' }, num(p.score), v.gains?.[p.id] ? h('em', {}, ` +${num(v.gains[p.id])}`) : null)))),
    Object.keys(v.bets ?? {}).length > 0 && h('p', { class: 'hint' },
      B('ভূতদের বাজি: ', 'Ghost bets: '), Object.entries(v.bets).map(([g, t]) => `${nameOf(g)} → ${nameOf(t)}${isFaker(v.roles[t]) ? ' ✓' : ''}`).join(', ')),
  ];
}

function outBlock(v, nameOf) {
  if (!v.lastOut.length) {
    return [
      h('p', { class: 'dim' }, B('ভোট গোনা শেষ', 'The votes are in')),
      h('h1', {}, B('কেউ যাচ্ছে না', 'Nobody goes')),
      h('p', { class: 'big-line' }, v.outNote === 'skip' ? B('“বাদ দাও” সবচেয়ে বেশি ভোট পেয়েছে।', 'Skip got the most votes.') : B('ভোট সমান সমান।', 'The vote was tied.')),
    ];
  }
  const verdict = o => isFaker(o.kind) ? B('…ভানকারী ছিল!', '…was a FAKER!')
    : o.kind === 'joker' ? B(`…জোকার ছিল! তোমাদের বোকা বানিয়ে +${num(SCORE.joker)}।`, `…was the JOKER! +${SCORE.joker} for fooling you.`)
      : o.kind === 'detective' ? B('…গোয়েন্দা ছিল। আহা রে।', '…was the Detective. Ouch.') : B('…নির্দোষ, দলের লোক ছিল।', '…was innocent crew.');
  return [
    h('p', { class: 'dim' }, v.lastOut.length > 1 ? B('বাদ পড়ল', 'Thrown out') : B('টেবিল বাদ দিল', 'The table throws out')),
    ...v.lastOut.map(o => h('div', { class: 'center-text' },
      h('h1', { class: isFaker(o.kind) ? 'red' : '' }, nameOf(o.id)),
      h('p', { class: 'big-line' }, verdict(o)))),
    v.guessNote && h('p', { class: 'big-line' }, tr(v.guessNote)),
  ];
}

// ---------------------------------------------------------------------------
// The shared table screen
// ---------------------------------------------------------------------------
export function host(v, ctx) {
  const { nameOf } = ctx;
  const pass = ctx.mode === 'pass';
  const onePhone = pass || ctx.passPhone; // everyone shares one device
  const top = h('div', { class: 'row-between bh-top' }, h('span', { class: 'bh-brand' }, mask(30), B('ভান', 'BHAN')), langToggle());

  // One-device helpers: choose who takes a dare or a secret turn.
  const chooser = (title, ids, onPick) => mount(h('main', {},
    btn('back', '← ফিরে যাও', '← Back', () => mount(host(v, ctx))),
    h('h2', {}, title),
    pickGrid(ids.map(id => ({ value: id, label: nameOf(id) })), onPick)));

  switch (v.phase) {
    case 'reveal':
      return h('main', { class: 'center wide bh' }, top,
        h('div', { class: 'phase-tag' }, B(`খেলা ${num(v.gameNo)} · ${tr(v.category)}`, `Game ${v.gameNo} · ${tr(v.category)}`)),
        mask(96),
        h('h1', {}, onePhone ? B('গোপন কার্ড দেখার পালা', 'Time for secret cards') : B('ফোন দেখো', 'Check your phones')),
        h('p', { class: 'big-line' }, B('কার্ড চেপে ধরে গোপন শব্দটা দেখো, তারপর “তৈরি” চাপো।', 'Press and hold to see your secret card, then tap Ready.')),
        progress(v.seen, v.alive.length),
        btn('ghost', 'অপেক্ষা নয়, সূত্র শুরু করো', 'Don’t wait, start the clues', () => ctx.act({ type: 'skipReveal' })));

    case 'clues':
      return h('main', { class: 'wide split bh' },
        h('div', {},
          top,
          tag(v),
          ...twistCards(v),
          v.dare
            ? h('div', { class: 'dare' },
              h('div', { class: 'dare-label' }, B(`${nameOf(v.dare.pid)}-এর চ্যালেঞ্জ`, `${nameOf(v.dare.pid)}’s dare`)),
              h('div', { class: 'dare-text' }, tr(v.dare.text)),
              h('p', { class: 'hint' }, B('পূরণ করলে গোপন সূত্র। টেবিল ঠিক করবে।', 'Do it and earn a secret hint. The table decides.')),
              h('div', { class: 'row' },
                btn('primary', 'পূরণ হয়েছে! 👏', 'Done! 👏', () => ctx.act({ type: 'dareDone' })),
                btn('ghost', 'ভয় পেয়ে পালাল', 'Chickened out', () => ctx.act({ type: 'dareSkip' }))))
            : clock(v),
          btn('danger', 'ভোট ডাকো', 'Call the vote', () => ctx.act({ type: 'call' })),
          pass && h('div', { class: 'row' },
            v.daresOn && !v.dare && btn('ghost', 'আটকে গেছ? চ্যালেঞ্জ নাও', 'Stuck? Take a dare', () => chooser(B('কে চ্যালেঞ্জ নেবে?', 'Who’s taking a dare?'), v.alive, id => ctx.actAs(id, { type: 'dare' }))),
            btn('ghost', 'গোপন পালা', 'Secret turn', () => chooser(B('কার গোপন পালা?', 'Whose secret turn?'), v.players.map(p => p.id), id => ctx.secretTurn(id)))),
          h('p', { class: 'hint' }, pass
            ? B('গোপন পালা: কার্ড আবার দেখো, গোয়েন্দার তল্লাশি, ভূতের বাজি। বাজারের বোতাম: B।', 'Secret turn: peek at your card, Detective scans, ghost bets. Buzzer key: B.')
            : B('যে কেউ ফোন থেকে বাজাতে পারে, বা ESP32 বোতাম দিয়ে।', 'Anyone can buzz from their phone, or with the ESP32 button.'))),
        h('div', {},
          h('h3', {}, B('সূত্রের পালা', 'Clue order')),
          orderList(v.order, nameOf, null, { badge: B('শুরু', 'starts') }),
          stats(v, nameOf),
          h('div', { class: 'row-between' }, h('span'), ctx.narratorToggle())));

    case 'vote':
      return h('main', { class: 'center wide bh' }, top,
        tag(v),
        h('h1', {}, B('এখন ভোট', 'Vote now')),
        h('p', { class: 'big-line' }, v.event?.id === 'blackout' ? B('নিঃশব্দ ভোট: একটা কথাও নয়!', 'Blackout vote: not a single word!') : onePhone ? B('ফোনটা হাতে হাতে ঘুরবে, সবাই গোপনে ভোট দেবে। চাইলে “বাদ দাও”।', 'Pass the phone round: everyone votes in secret. You can also Skip.') : B('গোপনে, নিজের ফোনে। কে ভান করছে? চাইলে “বাদ দাও”।', 'Secretly, on your phones. Who’s faking? You can also Skip.')),
        progress(v.voted.length, v.alive.length),
        h('p', { class: 'dim' }, B('অপেক্ষা: ', 'Waiting for '), v.alive.filter(id => !v.voted.includes(id)).map(nameOf).join(', ') || B('কেউ না', 'nobody')),
        btn('ghost', 'এখনই ভোট গোনো', 'Count the votes now', () => ctx.act({ type: 'count' })));

    case 'lastchance':
      return h('main', { class: 'center wide bh' }, top,
        tag(v),
        h('p', { class: 'dim' }, B('টেবিল ধরে ফেলেছে', 'The table caught')),
        h('h1', { class: 'red' }, nameOf(v.guesser)),
        h('p', { class: 'big-line' }, B(`…ভানকারী! শব্দটা ঠিক বলতে পারলে ${nameOf(v.guesser)} এখনো জিতে যাবে।`, `…a Faker! ${nameOf(v.guesser)} can still steal the win by guessing the word.`)),
        h('div', { class: 'grid words muted' }, v.choices.map(w => h('div', { class: 'pick' }, tr(w)))));

    case 'out':
      return h('main', { class: 'center wide bh' }, top,
        tag(v),
        ...outBlock(v, nameOf),
        stats(v, nameOf),
        btn('primary', `দফা ${num(v.round + 1)} শুরু করো`, `Start round ${v.round + 1}`, () => ctx.act({ type: 'continue' })));

    case 'over':
      return h('main', { class: 'wide bh no-cols' }, top,
        h('div', { class: 'phase-tag' }, B(`খেলা ${num(v.gameNo)} · ${num(v.round)} দফা`, `Game ${v.gameNo} · ${v.round} round${v.round === 1 ? '' : 's'}`)),
        h('div', { class: 'bh-over' },
          h('div', { class: 'bh-over-main' }, ...outcomeHead(v),
            h('div', { class: 'row' },
              btn('primary', 'আবার খেলো', 'Play again', ctx.again),
              pass ? btn('ghost', 'খেলোয়াড় বদলাও', 'Change players', ctx.lobby) : btn('ghost', 'লবিতে ফেরো', 'Back to lobby', ctx.lobby)),
            signature()),
          h('div', { class: 'bh-over-list' }, ...resultList(v, nameOf))));
  }
  return h('main', { class: 'center' }, h('p', { class: 'dim' }, B('লোড হচ্ছে…', 'Loading…')));
}

// ---------------------------------------------------------------------------
// One player's screen
// ---------------------------------------------------------------------------
export function player(v, ctx) {
  const { nameOf, me } = ctx;
  const head = h('div', { class: 'me-bar' }, h('span', {}, nameOf(me)),
    h('span', { class: 'dim' }, v.round ? B(`দফা ${num(v.round)}`, `Round ${v.round}`) : tr(v.category)), langToggle());
  const doneBtn = ctx.manual && btn('ghost', 'শেষ, পর্দা লুকাও', 'Done, hide my screen', ctx.done);
  const peek = () => holdCard(faceOf(v.card), { small: true });

  // Private messages come first: hints, scans, the Detective's Lens.
  if (v.inbox.length) {
    const m = v.inbox[0];
    return h('main', { class: 'center bh' }, head,
      h('div', { class: 'inbox' },
        h('div', { class: 'inbox-label' }, tr(m.label)),
        h('div', { class: 'inbox-text' }, tr(m.text)),
        h('p', { class: 'hint' }, B('নিজের কাছে রাখো… নয়তো চালাকি করে কাজে লাগাও।', 'Keep it to yourself… or use it cleverly.'))),
      btn('primary', 'বুঝেছি', 'Got it', () => ctx.act({ type: 'ack', id: m.id })));
  }

  const ghost = !v.isAlive && v.phase !== 'over';
  const ghostTools = () => [
    h('div', { class: 'ghost-banner' }, B('তুমি এখন ভূত 👻: শব্দ নিয়ে একটা কথাও নয়!', 'You’re a ghost 👻: not a word about the word!')),
    v.canBet
      ? [h('h3', {}, B(`ভানকারীর ওপর বাজি (ঠিক হলে +${num(SCORE.ghostBet)})`, `Bet on a Faker (+${SCORE.ghostBet} if right)`)), pickGrid(v.alive.map(id => ({ value: id, label: nameOf(id) })), id => ctx.act({ type: 'bet', target: id }))]
      : v.bet && h('p', { class: 'dim center-text' }, B(`তোমার বাজি: ${nameOf(v.bet)}`, `Your bet: ${nameOf(v.bet)}`)),
    peek(),
  ];

  switch (v.phase) {
    case 'reveal': {
      if (v.seen) {
        return h('main', { class: 'center bh' }, head,
          holdCard(faceOf(v.card)),
          h('p', { class: 'dim' }, B('তৈরি। সবার অপেক্ষা…', 'Ready. Waiting for everyone…')),
          progress(v.seenCount, v.total));
      }
      const ready = btn('primary', 'তৈরি', 'Ready', () => ctx.act({ type: 'seen' }), { disabled: true });
      return h('main', { class: 'center bh' }, head,
        holdCard(faceOf(v.card), { onPeek: () => { ready.disabled = false; } }),
        ready);
    }

    case 'clues':
      if (ghost) return h('main', { class: 'bh' }, head, ruleStrip(v), clock(v), ghostTools(), doneBtn);
      return h('main', { class: 'bh' }, head,
        ruleStrip(v),
        clock(v),
        h('h3', { class: 'optional' }, B('সূত্রের পালা', 'Clue order')),
        orderList(v.order, nameOf, me, { badge: B('শুরু', 'starts') }),
        peek(),
        v.dare && h('div', { class: 'dare' }, h('div', { class: 'dare-label' }, B(`${nameOf(v.dare.pid)}-এর চ্যালেঞ্জ`, `${nameOf(v.dare.pid)}’s dare`)), h('div', { class: 'dare-text' }, tr(v.dare.text))),
        v.canDare && btn('ghost', `আটকে গেছ? চ্যালেঞ্জ নাও, গোপন সূত্র পাও (${num(v.daresLeft)}টা বাকি)`, `Stuck? Take a dare for a secret hint (${v.daresLeft} left)`, () => ctx.act({ type: 'dare' })),
        v.canScan && scanTool(v, ctx),
        ctx.mode === 'party' && btn('danger', 'বাজাও: ভোট ডাকো', 'Buzz: call the vote', () => ctx.act({ type: 'call' })),
        doneBtn);

    case 'vote':
      if (ghost) return h('main', { class: 'bh' }, head, h('h2', {}, B('জীবিতরা ভোট দিচ্ছে', 'The living are voting')), ghostTools(), doneBtn);
      if (v.myVote) {
        return h('main', { class: 'center bh' }, head,
          h('h2', {}, B('ভোট দেওয়া শেষ', 'Vote locked')),
          h('p', {}, v.myVote === 'skip' ? B('তুমি “বাদ দাও” ভোট দিয়েছ।', 'You voted to skip.') : B(`তুমি ভোট দিয়েছ ${nameOf(v.myVote)}-কে।`, `You voted for ${nameOf(v.myVote)}.`)),
          v.votedCount != null && progress(v.votedCount, v.voters),
          doneBtn);
      }
      return h('main', { class: 'bh' }, head,
        h('h2', {}, B('কে ভান করছে?', 'Who’s faking?')),
        v.event?.id === 'blackout' && h('p', { class: 'red' }, B('নিঃশব্দ ভোট: একটা কথাও নয়!', 'Blackout vote: not a word!')),
        pickGrid([
          ...v.alive.filter(id => id !== me).map(id => ({ value: id, label: nameOf(id) })),
          { value: 'skip', label: B('বাদ দাও', 'Skip'), sub: B('এই দফায় কেউ না', 'Nobody this round'), cls: 'skip' },
        ], target => ctx.act({ type: 'vote', target })),
        v.canScan && scanTool(v, ctx),
        peek());

    case 'lastchance':
      if (v.guesser === me) {
        return h('main', { class: 'bh' }, head,
          h('h2', { class: 'red' }, B('ধরা পড়েছ! শেষ সুযোগ', 'Caught! Last chance')),
          h('p', {}, B('গোপন শব্দটা ঠিক বলো, জয় ছিনিয়ে নাও।', 'Guess the secret word to steal the win.')),
          pickGrid(v.choices.map(w => ({ value: w.en, label: tr(w) })), word => ctx.act({ type: 'guess', word }), { cls: 'words' }));
      }
      return h('main', { class: 'center bh' }, head,
        h('h2', {}, B(`${nameOf(v.guesser)} ভানকারী ছিল!`, `${nameOf(v.guesser)} was a Faker!`)),
        h('p', { class: 'dim' }, B('এখন সে শব্দটা আন্দাজ করছে…', 'They’re guessing the word now…')));

    case 'out':
      return h('main', { class: 'center bh' }, head, ...outBlock(v, nameOf), stats(v, nameOf), h('p', { class: 'dim' }, B('পরের দফা শুরু হবে মূল পর্দা থেকে।', 'Next round starts from the main screen.')));

    case 'over': {
      const faker = isFaker(v.myKind);
      // The Joker plays for themselves: they win by getting voted out.
      const won = v.myKind === 'joker' ? v.out.some(o => o.id === me)
        : faker ? v.result.winner === 'fakers' : v.result.winner === 'crew';
      return h('main', { class: 'bh' }, head,
        h('div', { class: `you ${won ? 'won' : 'lost'}` },
          won ? B('তুমি জিতেছ', 'You win') : B('তুমি হেরেছ', 'You lose'),
          h('small', {}, B(`তুমি ছিলে: ${kindName(v.myKind)}`, `You were ${v.myKind === 'crew' ? 'crew' : `the ${kindName(v.myKind)}`}`))),
        // The phone keeps only your result; who was who and the scores are on the table.
        ...outcomeHead(v, { big: false }),
        h('p', { class: 'hint center-text' }, B('কে কী ছিল আর পয়েন্ট: টেবিলে।', 'Who was who and the scores: on the table.')));
    }
  }
  return h('main', { class: 'center bh' }, head, h('p', { class: 'dim' }, B('অপেক্ষা…', 'Waiting…')));
}

function scanTool(v, ctx) {
  const box = h('div', { class: 'field' });
  const open = () => box.replaceChildren(
    h('h3', {}, B('কার শব্দ তল্লাশি করবে?', 'Scan whose word?')),
    pickGrid(v.alive.filter(id => id !== ctx.me).map(id => ({ value: id, label: ctx.nameOf(id) })), id => ctx.act({ type: 'scan', target: id })));
  box.append(btn('ghost', 'গোয়েন্দা: একজনকে তল্লাশি করো (খেলায় একবার)', 'Detective: scan someone (once per game)', open));
  return box;
}

export function rules() {
  const li = (bn, en, bbn, ben) => h('li', {}, h('b', {}, B(bbn, ben)), ' ', B(bn, en));
  return [
    h('h3', { id: 'rules-play' }, B('কীভাবে খেলবে', 'How it goes')),
    h('ol', {},
      li('কার্ড চেপে ধরো। দলের সবাই গোপন শব্দটা দেখে। ভানকারী দেখে না: যে জানে, সে শুধু বিষয়টা দেখে; যে জানে না, সে কাছাকাছি একটা শব্দ পায় আর ভাবে সে-ও দলের।',
        'Press and hold your card. The crew sees the secret word. Fakers don’t: Blind Fakers see only the category, Mirage Fakers get a similar word and don’t even know they’re Fakers.', 'দেখো।', 'Peek.'),
      li('তালিকা ধরে প্রত্যেকে একটা করে সূত্র দাও, দফার নিয়ম মেনে (ফিসফিস, আওয়াজ, আঙুল দেখানো…)। মাঝে মাঝে একটা চমকও আসে।',
        'Go down the list, one clue each, following the round’s style (whisper, sound effects, point at something…). Sometimes a twist event hits the round too.', 'সূত্র।', 'Clue.'),
      li('ঘড়ি শেষ হলে বা কেউ বাজালে, সবাই গোপনে ভোট দেয়, নয়তো “বাদ দাও”। সবচেয়ে বেশি ভোট যার, সে বাদ, যদি না “বাদ দাও” সমান ভোট পায় বা ভোট সমান হয়।',
        'When the clock runs out or someone buzzes, everyone votes in secret, or votes Skip. The player with the most votes goes out, unless Skip got as many votes or there’s a tie.', 'ভোট।', 'Vote.'),
      li('একই শব্দে দফা চলতে থাকে। সব ভানকারী বাদ গেলে দল জেতে। ভানকারীরা বাকিদের সমান হলে তারা জেতে।',
        'Rounds repeat with the same word. The crew wins when every Faker is out. The Fakers win when they equal everyone else.', 'চলতে থাকো।', 'Keep going.'),
      li('বাদ পড়া ভানকারী তালিকা থেকে শব্দটা ঠিক বেছে নিলে এখনো জিতে যায়।',
        'A Faker who gets voted out can still steal the win by picking the word from a list.', 'শেষ সুযোগ।', 'Last chance.')),
    h('h3', { id: 'rules-roles' }, B('বিশেষ চরিত্র', 'Special roles')),
    h('ul', {},
      li('খেলায় একবার, গোপনে একজনকে তল্লাশি করে জানে তার শব্দ মেলে কি না।', 'once per game, secretly scan a player to learn if their word matches yours.', 'গোয়েন্দা:', 'Detective:'),
      li(`আসল শব্দ জানে, কিন্তু চায় টেবিল তাকে বাদ দিক। পারলে +${num(SCORE.joker)}।`, `has the real word but wants to get voted out. Scores +${SCORE.joker} if it works.`, 'জোকার:', 'Joker:'),
      li('বাদ পড়ারা বাজি ধরে কে ভানকারী। শব্দ নিয়ে কোনো কথা নয়!', 'players who are out bet on who the Faker is. No talking about the word!', 'ভূত:', 'Ghosts:')),
    h('h3', { id: 'rules-dares' }, B('চ্যালেঞ্জ', 'Dares')),
    h('p', {}, B('আটকে গেছ? একটা চ্যালেঞ্জ নাও (গান, অভিনয়, মজার গলা…)। টেবিল বললে পূরণ হয়েছে, তুমি গোপন সূত্র পাবে: ভানকারী শব্দের একটা অক্ষর জানে, বাকিরা জানে কার শব্দ তাদের সাথে মেলে। চ্যালেঞ্জের সময় ঘড়ি থামে। শেষে হেরে যাওয়া দলও একটা চ্যালেঞ্জ পায়।',
      'Stuck? Take a dare (sing, act, a funny voice…). If the table says you did it, you get a secret hint: Fakers learn something about the word, everyone else gets a “clean read” on a player. The clock pauses during dares. The losing side gets a dare at the end too.')),
    h('h3', { id: 'rules-score' }, B('পয়েন্ট', 'Scoring')),
    h('ul', {},
      h('li', {}, B(`দল জিতলে: প্রত্যেকে +${num(SCORE.crewWin)}, তখনো খেলায় থাকলে আরও +${num(SCORE.survivor)}।`, `Crew wins: +${SCORE.crewWin} each, +${SCORE.survivor} more if you’re still in.`)),
      h('li', {}, B(`ভানকারী বাদ দিলে: যারা তাকে ভোট দিয়েছে, প্রত্যেকে +${num(SCORE.sharpVote)}।`, `Voting out a Faker: +${SCORE.sharpVote} for everyone who voted for them.`)),
      h('li', {}, B(`ভানকারীরা জিতলে: প্রত্যেকে +${num(SCORE.fakerWin)}। ঠিক শব্দ বলে ছিনিয়ে নিলে আরও +${num(SCORE.steal)}।`, `Fakers win: +${SCORE.fakerWin} each. Stealing with the right guess: +${SCORE.steal} more.`)),
      h('li', {}, B(`ভূতের বাজি আসল ভানকারীর ওপর: +${num(SCORE.ghostBet)}।`, `Ghost bet on a real Faker: +${SCORE.ghostBet}.`))),
  ];
}
