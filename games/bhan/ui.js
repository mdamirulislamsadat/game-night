// BHAN screens. host() draws the shared table screen, player() draws one
// player's phone (or the passed device during their secret turn).
import { h, holdCard, card, orderList, pickGrid, progress, scoreboard, timer, mount, signature } from '../../platform/web/kit.js';
import { SCORE } from './game.js';

const KIND = {
  crew: ['Crew', ''],
  detective: ['Detective', 'good'],
  joker: ['Joker', 'wild'],
  blind: ['Faker', 'bad'],
  mirage: ['Faker (Mirage)', 'bad'],
};
const pill = kind => h('span', { class: `role-pill ${KIND[kind][1]}` }, KIND[kind][0]);
const isFaker = kind => kind === 'blind' || kind === 'mirage';
const tag = v => h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · Round ${v.round} · ${v.category}`);

function stats(v, nameOf) {
  return h('div', { class: 'stat-row' },
    h('span', { class: 'stat' }, h('b', {}, String(v.fakersLeft)), v.fakersLeft === 1 ? 'Faker left' : 'Fakers left'),
    h('span', { class: 'stat' }, h('b', {}, String(v.alive.length)), 'still in'),
    ...v.out.map(o => h('span', { class: 'stat' }, `${nameOf(o.id)} `, pill(o.kind))));
}

function faceOf(c) {
  return [
    c.role && h('div', { class: 'role-tag' }, c.role === 'Faker' ? 'You are a Faker' : `You are the ${c.role}`),
    h('div', { class: 'cat' }, c.category),
    h('div', { class: 'word' }, c.word ?? '???'),
    h('p', { class: 'card-hint' }, c.note),
  ];
}

const twistCards = v => [
  card('This round', v.style.name, v.style.rule),
  v.event && card('Twist!', v.event.name, v.event.rule, 'event'),
];

function clock(v) {
  return v.dare
    ? h('div', { class: 'timer' }, h('div', { class: 't-num dim' }, 'Paused'), h('p', { class: 'hint center-text' }, 'The clock waits while the dare happens.'))
    : timer(v.clueEndsAt, v.roundSeconds * 1000);
}

function outcomeBlock(v, nameOf) {
  const crewWon = v.result.winner === 'crew';
  return [
    h('div', { class: `outcome ${crewWon ? 'crew' : 'faker'}` },
      h('h1', {}, crewWon ? 'Crew wins' : 'Fakers win'),
      h('p', {}, v.result.reason)),
    v.guessNote && h('p', { class: 'center-text big-line' }, v.guessNote),
    h('div', { class: 'facts' },
      h('div', {}, h('small', {}, 'The word'), h('strong', {}, v.word)),
      v.decoy && h('div', {}, h('small', {}, 'Mirage word'), h('strong', { class: 'red' }, v.decoy))),
    h('h3', {}, 'Who was who'),
    h('ul', { class: 'roles' }, v.players.map(p => h('li', { class: v.alive.includes(p.id) ? '' : 'out' },
      h('span', {}, p.name, !v.alive.includes(p.id) && h('small', { class: 'dim' }, ' · out')), pill(v.roles[p.id])))),
    Object.keys(v.bets ?? {}).length > 0 && h('p', { class: 'hint' },
      `Ghost bets: ${Object.entries(v.bets).map(([g, t]) => `${nameOf(g)} → ${nameOf(t)}${isFaker(v.roles[t]) ? ' ✓' : ''}`).join(', ')}`),
    v.result.loserDare && h('div', { class: 'dare' },
      h('div', { class: 'dare-label' }, `The ${v.result.loserTeam}’ dare`),
      h('div', { class: 'dare-text' }, v.result.loserDare)),
    h('h3', {}, 'Scores'),
    scoreboard(v.players, v.gains),
  ];
}

function outBlock(v, nameOf) {
  if (!v.lastOut.length) {
    return [
      h('p', { class: 'dim' }, 'The votes are in'),
      h('h1', {}, 'Nobody goes'),
      h('p', { class: 'big-line' }, v.outNote === 'skip' ? 'Skip got the most votes.' : 'The vote was tied.'),
    ];
  }
  return [
    h('p', { class: 'dim' }, v.lastOut.length > 1 ? 'Thrown out' : 'The table throws out'),
    ...v.lastOut.map(o => h('div', { class: 'center-text' },
      h('h1', { class: isFaker(o.kind) ? 'red' : '' }, nameOf(o.id)),
      h('p', { class: 'big-line' }, isFaker(o.kind) ? '…was a FAKER!' : o.kind === 'joker' ? `…was the JOKER! +${SCORE.joker} for fooling you.` : o.kind === 'detective' ? '…was the Detective. Ouch.' : '…was innocent crew.'))),
    v.guessNote && h('p', { class: 'big-line' }, v.guessNote),
  ];
}

// ---------------------------------------------------------------------------
// The shared table screen
// ---------------------------------------------------------------------------
export function host(v, ctx) {
  const { nameOf } = ctx;
  const pass = ctx.mode === 'pass';

  // One-device helpers: choose who takes a dare or a secret turn.
  const chooser = (title, ids, onPick) => mount(h('main', {},
    h('button', { class: 'back', type: 'button', onclick: () => mount(host(v, ctx)) }, '← Back'),
    h('h2', {}, title),
    pickGrid(ids.map(id => ({ value: id, label: nameOf(id) })), onPick)));

  switch (v.phase) {
    case 'reveal':
      return h('main', { class: 'center wide' },
        h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · ${v.category}`),
        h('h1', {}, 'Check your phones'),
        h('p', { class: 'big-line' }, 'Press and hold to see your secret card, then tap Ready.'),
        progress(v.seen, v.alive.length),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'skipReveal' }) }, 'Don’t wait, start the clues'));

    case 'clues':
      return h('main', { class: 'wide split' },
        h('div', {},
          tag(v),
          ...twistCards(v),
          v.dare
            ? h('div', { class: 'dare' },
                h('div', { class: 'dare-label' }, `${nameOf(v.dare.pid)}’s dare`),
                h('div', { class: 'dare-text' }, v.dare.text),
                h('p', { class: 'hint' }, 'Do it and earn a secret hint. The table decides.'),
                h('div', { class: 'row' },
                  h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'dareDone' }) }, 'Done! 👏'),
                  h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'dareSkip' }) }, 'Chickened out')))
            : clock(v),
          h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'call' }) }, 'Call the vote'),
          pass && h('div', { class: 'row' },
            v.daresOn && !v.dare && h('button', { class: 'ghost', type: 'button', onclick: () => chooser('Who’s taking a dare?', v.alive, id => ctx.actAs(id, { type: 'dare' })) }, 'Stuck? Take a dare'),
            h('button', { class: 'ghost', type: 'button', onclick: () => chooser('Whose secret turn?', v.players.map(p => p.id), id => ctx.secretTurn(id)) }, 'Secret turn')),
          h('p', { class: 'hint' }, pass
            ? 'Secret turn: peek at your card, Detective scans, ghost bets. Buzzer key: B.'
            : 'Anyone can buzz from their phone, or with the ESP32 button.')),
        h('div', {},
          h('h3', {}, 'Clue order'),
          orderList(v.order, nameOf),
          stats(v, nameOf),
          h('div', { class: 'row-between' }, h('span'), ctx.narratorToggle())));

    case 'vote':
      return h('main', { class: 'center wide' },
        tag(v),
        h('h1', {}, 'Vote now'),
        h('p', { class: 'big-line' }, v.event?.id === 'blackout' ? 'Blackout vote: not a single word!' : 'Secretly, on your phones. Who’s faking? You can also Skip.'),
        progress(v.voted.length, v.alive.length),
        h('p', { class: 'dim' }, `Waiting for ${v.alive.filter(id => !v.voted.includes(id)).map(nameOf).join(', ') || 'nobody'}`),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'count' }) }, 'Count the votes now'));

    case 'lastchance':
      return h('main', { class: 'center wide' },
        tag(v),
        h('p', { class: 'dim' }, 'The table caught'),
        h('h1', { class: 'red' }, nameOf(v.guesser)),
        h('p', { class: 'big-line' }, `…a Faker! ${nameOf(v.guesser)} can still steal the win by guessing the word.`),
        h('div', { class: 'grid words muted' }, v.choices.map(w => h('div', { class: 'pick' }, w))));

    case 'out':
      return h('main', { class: 'center wide' },
        tag(v),
        ...outBlock(v, nameOf),
        stats(v, nameOf),
        h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) }, `Start round ${v.round + 1}`));

    case 'over':
      return h('main', { class: 'wide' },
        h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · ${v.round} round${v.round === 1 ? '' : 's'}`),
        ...outcomeBlock(v, nameOf),
        h('div', { class: 'row' },
          h('button', { class: 'primary', type: 'button', onclick: ctx.again }, 'Play again'),
          h('button', { class: 'ghost', type: 'button', onclick: ctx.lobby }, pass ? 'Change players' : 'Back to lobby')),
        signature());
  }
  return h('main', { class: 'center' }, h('p', { class: 'dim' }, 'Loading…'));
}

// ---------------------------------------------------------------------------
// One player's screen
// ---------------------------------------------------------------------------
export function player(v, ctx) {
  const { nameOf, me } = ctx;
  const head = h('div', { class: 'me-bar' }, h('span', {}, nameOf(me)), h('span', { class: 'dim' }, v.round ? `Round ${v.round}` : v.category));
  const doneBtn = ctx.manual && h('button', { class: 'ghost', type: 'button', onclick: ctx.done }, 'Done, hide my screen');
  const peek = () => holdCard(faceOf(v.card), { small: true });

  // Private messages come first: hints, scans, the Detective's Lens.
  if (v.inbox.length) {
    const m = v.inbox[0];
    return h('main', { class: 'center' }, head,
      h('div', { class: 'inbox' },
        h('div', { class: 'inbox-label' }, m.label),
        h('div', { class: 'inbox-text' }, m.text),
        h('p', { class: 'hint' }, 'Keep it to yourself… or use it cleverly.')),
      h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'ack', id: m.id }) }, 'Got it'));
  }

  const ghost = !v.isAlive && v.phase !== 'over';
  const ghostTools = () => [
    h('div', { class: 'ghost-banner' }, 'You’re out, so you’re a ghost 👻. No talking about the word! You can still bet on a Faker.'),
    v.canBet
      ? [h('h3', {}, `Bet on a Faker (+${SCORE.ghostBet} if right)`), pickGrid(v.alive.map(id => ({ value: id, label: nameOf(id) })), id => ctx.act({ type: 'bet', target: id }))]
      : v.bet && h('p', { class: 'dim center-text' }, `Your bet: ${nameOf(v.bet)}`),
    peek(),
  ];

  switch (v.phase) {
    case 'reveal': {
      if (v.seen) {
        return h('main', { class: 'center' }, head,
          holdCard(faceOf(v.card)),
          h('p', { class: 'dim' }, 'Ready. Waiting for everyone…'),
          progress(v.seenCount, v.total));
      }
      const ready = h('button', { class: 'primary', type: 'button', disabled: true, onclick: () => ctx.act({ type: 'seen' }) }, 'Ready');
      return h('main', { class: 'center' }, head,
        holdCard(faceOf(v.card), { onPeek: () => { ready.disabled = false; } }),
        ready);
    }

    case 'clues':
      if (ghost) return h('main', {}, head, ...twistCards(v), clock(v), ghostTools(), doneBtn);
      return h('main', {}, head,
        ...twistCards(v),
        clock(v),
        h('h3', {}, 'Clue order'),
        orderList(v.order, nameOf, me),
        peek(),
        v.dare && h('div', { class: 'dare' }, h('div', { class: 'dare-label' }, `${nameOf(v.dare.pid)}’s dare`), h('div', { class: 'dare-text' }, v.dare.text)),
        v.canDare && h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'dare' }) }, `Stuck? Take a dare for a secret hint (${v.daresLeft} left)`),
        v.canScan && scanTool(v, ctx),
        ctx.mode === 'party' && h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'call' }) }, 'Buzz: call the vote'),
        doneBtn);

    case 'vote':
      if (ghost) return h('main', {}, head, h('h2', {}, 'The living are voting'), ghostTools(), doneBtn);
      if (v.myVote) {
        return h('main', { class: 'center' }, head,
          h('h2', {}, 'Vote locked'),
          h('p', {}, v.myVote === 'skip' ? 'You voted to skip.' : `You voted for ${nameOf(v.myVote)}.`),
          v.votedCount != null && progress(v.votedCount, v.voters),
          doneBtn);
      }
      return h('main', {}, head,
        h('h2', {}, 'Who’s faking?'),
        v.event?.id === 'blackout' && h('p', { class: 'red' }, 'Blackout vote: not a word!'),
        pickGrid([
          ...v.alive.filter(id => id !== me).map(id => ({ value: id, label: nameOf(id) })),
          { value: 'skip', label: 'Skip', sub: 'Nobody this round', cls: 'skip' },
        ], target => ctx.act({ type: 'vote', target })),
        v.canScan && scanTool(v, ctx),
        peek());

    case 'lastchance':
      if (v.guesser === me) {
        return h('main', {}, head,
          h('h2', { class: 'red' }, 'Caught! Last chance'),
          h('p', {}, 'Guess the secret word to steal the win.'),
          pickGrid(v.choices.map(w => ({ value: w, label: w })), word => ctx.act({ type: 'guess', word }), { cls: 'words' }));
      }
      return h('main', { class: 'center' }, head,
        h('h2', {}, `${nameOf(v.guesser)} was a Faker!`),
        h('p', { class: 'dim' }, 'They’re guessing the word now…'));

    case 'out':
      return h('main', { class: 'center' }, head, ...outBlock(v, nameOf), stats(v, nameOf), h('p', { class: 'dim' }, 'Next round starts from the main screen.'));

    case 'over': {
      const faker = isFaker(v.myKind);
      // The Joker plays for themselves: they win by getting voted out.
      const won = v.myKind === 'joker' ? v.out.some(o => o.id === me)
        : faker ? v.result.winner === 'fakers' : v.result.winner === 'crew';
      return h('main', {}, head,
        h('div', { class: `you ${won ? 'won' : 'lost'}` },
          won ? 'You win' : 'You lose',
          h('small', {}, `You were ${KIND[v.myKind][0] === 'Crew' ? 'crew' : `the ${KIND[v.myKind][0]}`}`)),
        ...outcomeBlock(v, nameOf));
    }
  }
  return h('main', { class: 'center' }, head, h('p', { class: 'dim' }, 'Waiting…'));
}

function scanTool(v, ctx) {
  const box = h('div', { class: 'field' });
  const open = () => box.replaceChildren(
    h('h3', {}, 'Scan whose word?'),
    pickGrid(v.alive.filter(id => id !== ctx.me).map(id => ({ value: id, label: ctx.nameOf(id) })), id => ctx.act({ type: 'scan', target: id })));
  box.append(h('button', { class: 'ghost', type: 'button', onclick: open }, 'Detective: scan someone (once per game)'));
  return box;
}

export function rules() {
  return [
    h('ol', {},
      h('li', {}, h('b', {}, 'Peek. '), 'Press and hold your card. The crew sees the secret word. Fakers don’t: Blind Fakers see only the category, Mirage Fakers get a similar word and don’t even know they’re Fakers.'),
      h('li', {}, h('b', {}, 'Clue. '), 'Go down the list, one clue each, following the round’s style (whisper, sound effects, point at something…). Sometimes a twist event hits the round too.'),
      h('li', {}, h('b', {}, 'Vote. '), 'When the clock runs out or someone buzzes, everyone votes in secret, or votes Skip. The player with the most votes goes out, unless Skip got as many votes or there’s a tie.'),
      h('li', {}, h('b', {}, 'Keep going. '), 'Rounds repeat with the same word. The crew wins when every Faker is out. The Fakers win when they equal everyone else.'),
      h('li', {}, h('b', {}, 'Last chance. '), 'A Faker who gets voted out can still steal the win by picking the word from a list.')),
    h('h3', {}, 'Special roles'),
    h('ul', {},
      h('li', {}, h('b', {}, 'Detective: '), 'once per game, secretly scan a player to learn if their word matches yours.'),
      h('li', {}, h('b', {}, 'Joker: '), `has the real word but wants to get voted out. Scores +${SCORE.joker} if it works.`),
      h('li', {}, h('b', {}, 'Ghosts: '), 'players who are out bet on who the Faker is. No talking about the word!')),
    h('h3', {}, 'Dares'),
    h('p', {}, 'Stuck? Take a dare (sing, act, a funny voice…). If the table says you did it, you get a secret hint: Fakers learn something about the word, everyone else gets a “clean read” on a player. The clock pauses during dares. The losing side gets a dare at the end too.'),
    h('h3', {}, 'Scoring'),
    h('ul', {},
      h('li', {}, `Crew wins: +${SCORE.crewWin} each, +${SCORE.survivor} more if you’re still in.`),
      h('li', {}, `Voting out a Faker: +${SCORE.sharpVote} for everyone who voted for them.`),
      h('li', {}, `Fakers win: +${SCORE.fakerWin} each. Stealing with the right guess: +${SCORE.steal} more.`),
      h('li', {}, `Ghost bet on a real Faker: +${SCORE.ghostBet}.`)),
  ];
}
