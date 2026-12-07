// BHOOTBARI screens: the shared table (narration, evidence board, the cast) and
// each player's phone (role, night actions, ghost signs).
import { h, holdCard, card, pickGrid, progress, scoreboard, timer, mount, signature } from '../../platform/web/kit.js';
import { TRAITS, CATS, ROOMS, SCORE, traitText, traitIcon, clueText } from './game.js';

const ROLE = {
  possessed: ['Possessed', 'bad'],
  medium: ['Medium', 'good'],
  guardian: ['Guardian', 'good'],
  investigator: ['Investigator', ''],
};
const pill = role => h('span', { class: `role-pill ${ROLE[role][1]}` }, ROLE[role][0]);
const traitsLine = c => CATS.map(cat => `${traitIcon(cat, c[cat])} ${traitText(cat, c[cat])}`).join(' · ');
const cap = s => s[0].toUpperCase() + s.slice(1);

// How many clues (evidence and ghost signs) point at this character.
const matches = (v, id) => [...v.evidence, ...v.signs].filter(e => v.chars[id][e.cat] === e.value).length;

function castBoard(v, nameOf) {
  const dead = new Map(v.dead.map(d => [d.id, d]));
  return h('div', { class: 'cast' }, v.players.map(p => {
    const c = v.chars[p.id];
    const d = dead.get(p.id);
    const n = matches(v, p.id);
    return h('div', { class: `cast-card${d ? ' gone' : ''}` },
      h('div', { class: 'cast-top' },
        h('span', { class: 'cast-name' }, p.name),
        d ? pill(d.role) : n > 0 && h('span', { class: 'clue-dots', title: `${n} clue${n > 1 ? 's' : ''} point here` }, '●'.repeat(Math.min(n, 5)))),
      h('div', { class: 'cast-title' }, cap(c.title)),
      h('div', { class: 'cast-traits' }, CATS.map(cat => h('span', { title: traitText(cat, c[cat]) }, traitIcon(cat, c[cat])))),
      d && h('div', { class: 'hint' }, d.how === 'taken' ? 'taken in the night' : 'cast out'));
  }));
}

function evidenceBoard(v) {
  if (!v.evidence.length && !v.signs.length) return h('p', { class: 'hint' }, 'No evidence yet. The house is keeping its secrets.');
  return h('ul', { class: 'evidence' },
    v.evidence.map(e => h('li', {}, h('span', { class: 'ev-icon' }, traitIcon(e.cat, e.value)), h('span', {}, clueText(e.cat, e.value)), h('small', { class: 'dim' }, `night ${e.night}`))),
    v.signs.map(s => h('li', { class: 'sign' }, h('span', { class: 'ev-icon' }, traitIcon(s.cat, s.value)), h('span', {}, `A ghost’s sign: ${traitText(s.cat, s.value)}`), h('small', { class: 'dim' }, `day ${s.day}`))));
}

function dawnBlock(v, nameOf) {
  const d = v.dawn;
  return [
    h('p', { class: 'dim' }, `Dawn of day ${v.day + 1}`),
    d.victim
      ? [h('h1', { class: 'accent' }, nameOf(d.victim)), h('p', { class: 'big-line' }, `${cap(v.chars[d.victim].title)} was taken in the night. They were `, pill(v.dead.find(x => x.id === d.victim).role), '.')]
      : d.saved ? [h('h1', {}, 'Saved'), h('p', { class: 'big-line' }, 'Something came for someone… but a guardian’s candle burned until morning.')]
        : d.calm ? [h('h1', {}, 'Everyone wakes'), h('p', { class: 'big-line' }, 'Something watched you sleep. It did not strike. Not yet.')]
          : [h('h1', {}, 'Everyone wakes'), h('p', { class: 'big-line' }, 'Somehow, the whole house survived the night.')],
    d.evidence && card('The house remembers', `${traitIcon(d.evidence.cat, d.evidence.value)} ${clueText(d.evidence.cat, d.evidence.value)}`, null, 'event'),
  ];
}

function verdictBlock(v, nameOf) {
  const vd = v.verdict;
  if (!vd.id) {
    return [h('h1', {}, 'Nobody is cast out'), h('p', { class: 'big-line' }, vd.note === 'skip' ? 'Most of you chose to wait.' : 'The vote was tied.')];
  }
  const spirit = vd.role === 'possessed';
  return [
    h('p', { class: 'dim' }, 'The house casts out'),
    h('h1', { class: spirit ? 'good' : 'accent' }, nameOf(vd.id)),
    h('p', { class: 'big-line' }, spirit ? 'The spirit shrieks as it is torn away. They were ' : 'The house laughs. They were only ', pill(vd.role), spirit ? '!' : '.'),
  ];
}

function roleFace(v) {
  const r = v.role;
  const c = v.chars[v.me];
  return [
    h('div', { class: 'role-tag' }, `You are ${r.key === 'investigator' ? 'an' : 'the'} ${r.name}`),
    c && h('div', { class: 'cat' }, cap(c.title)),
    h('p', { class: 'card-hint' }, r.note),
    r.mates.length > 0 && h('p', { class: 'card-hint accent' }, `Possessed with you: ${r.mates.map(v.nameOf).join(', ')}`),
  ];
}

function overBlock(v, nameOf) {
  const humansWon = v.result.winner === 'humans';
  return [
    h('div', { class: `outcome ${humansWon ? 'crew' : 'faker'}` }, h('h1', {}, humansWon ? 'The living win' : 'The house wins'), h('p', {}, v.result.reason)),
    v.planted.length > 0 && h('p', { class: 'center-text big-line' }, `The evidence from night ${v.planted.join(' & ')} was planted by the Possessed!`),
    h('h3', {}, 'Who was who'),
    h('ul', { class: 'roles' }, v.players.map(p => h('li', { class: v.alive.includes(p.id) ? '' : 'out' },
      h('span', {}, p.name, h('small', { class: 'dim' }, ` · ${v.chars[p.id].title}`)), pill(v.roles[p.id])))),
    v.result.loserDare && h('div', { class: 'dare' }, h('div', { class: 'dare-label' }, `The ${v.result.loserTeam}’ dare`), h('div', { class: 'dare-text' }, v.result.loserDare)),
    h('h3', {}, 'Scores'),
    scoreboard(v.players, v.gains),
  ];
}

const dayClock = v => (v.dare
  ? h('div', { class: 'timer' }, h('div', { class: 't-num dim' }, 'Paused'), h('p', { class: 'hint center-text' }, 'The clock waits while the dare happens.'))
  : timer(v.dayEndsAt, v.daySeconds * 1000));

// ---------------------------------------------------------------------------
// The shared table screen
// ---------------------------------------------------------------------------
export function host(v, ctx) {
  const { nameOf } = ctx;
  const pass = ctx.mode === 'pass';
  const chooser = (title, ids, onPick) => mount(h('main', {},
    h('button', { class: 'back', type: 'button', onclick: () => mount(host(v, ctx)) }, '← Back'),
    h('h2', {}, title),
    pickGrid(ids.map(id => ({ value: id, label: nameOf(id) })), onPick)));
  const tagline = h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · ${v.spiritsLeft} Possessed remain`);

  switch (v.phase) {
    case 'intro':
      return h('main', { class: 'wide' },
        h('div', { class: 'center-text' }, h('h1', { class: 'logo small' }, 'BHOOTBARI'), h('p', { class: 'big-line' }, 'Check your phones: your role, and the face you wear.')),
        progress(v.seen, v.alive.length),
        h('h3', {}, 'The household'),
        castBoard(v, nameOf),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'skipIntro' }) }, 'Don’t wait, let night fall'));

    case 'night':
      return h('main', { class: 'center wide night' },
        h('div', { class: 'moon', 'aria-hidden': 'true' }),
        h('h1', {}, `Night ${v.night}`),
        h('p', { class: 'big-line' }, 'Everyone, take your secret turn. Tap quietly.'),
        progress(v.acted, v.alive.length),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'endNight' }) }, 'End the night now'));

    case 'dawn':
      return h('main', { class: 'center wide' }, ...dawnBlock(v, nameOf),
        h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) }, `Begin day ${v.day + 1}`));

    case 'day':
      return h('main', { class: 'wide split' },
        h('div', {},
          tagline,
          h('h2', {}, `Day ${v.day}`),
          v.dare
            ? h('div', { class: 'dare' },
                h('div', { class: 'dare-label' }, `${nameOf(v.dare.pid)}’s dare`),
                h('div', { class: 'dare-text' }, v.dare.text),
                h('p', { class: 'hint' }, 'Do it to earn a secret clue. The table decides.'),
                h('div', { class: 'row' },
                  h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'dareDone' }) }, 'Done! 👏'),
                  h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'dareSkip' }) }, 'Too scared')))
            : dayClock(v),
          h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'call' }) }, 'Ring the bell: vote now'),
          pass && h('div', { class: 'row' },
            v.daresOn && !v.dare && h('button', { class: 'ghost', type: 'button', onclick: () => chooser('Who’s taking a dare?', v.alive, id => ctx.actAs(id, { type: 'dare' })) }, 'Stuck? Take a dare'),
            v.dead.length > 0 && h('button', { class: 'ghost', type: 'button', onclick: () => chooser('Which ghost?', v.dead.map(d => d.id), id => ctx.secretTurn(id)) }, 'A ghost’s turn')),
          h('h3', {}, 'Evidence'),
          evidenceBoard(v),
          h('div', { class: 'row-between' }, h('span'), ctx.narratorToggle())),
        h('div', {}, h('h3', {}, 'The household'), castBoard(v, nameOf)));

    case 'vote':
      return h('main', { class: 'center wide' },
        tagline,
        h('h1', {}, 'Cast one out'),
        h('p', { class: 'big-line' }, 'Vote on your phones. Or Skip, and risk another night.'),
        progress(v.voted.length, v.alive.length),
        h('p', { class: 'dim' }, `Waiting for ${v.alive.filter(id => !v.voted.includes(id)).map(nameOf).join(', ') || 'nobody'}`),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'count' }) }, 'Count the votes now'));

    case 'verdict':
      return h('main', { class: 'center wide' },
        ...verdictBlock(v, nameOf),
        h('p', { class: 'dim' }, `${v.spiritsLeft} Possessed remain.`),
        h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) }, 'Let night fall'));

    case 'over':
      return h('main', { class: 'wide' },
        ...overBlock(v, nameOf),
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
  v.me = me;
  v.nameOf = nameOf;
  const mine = v.chars[me];
  const head = h('div', { class: 'me-bar' }, h('span', {}, nameOf(me)), h('span', { class: 'dim' }, cap(mine.title)));
  const doneBtn = ctx.manual && h('button', { class: 'ghost', type: 'button', onclick: ctx.done }, 'Done, hide my screen');
  const peek = () => holdCard(roleFace(v), { small: true, cta: 'Hold to see your role' });
  const myFace = h('p', { class: 'hint center-text' }, `Your face: ${traitsLine(mine)}`);

  if (v.inbox.length) {
    const m = v.inbox[0];
    return h('main', { class: 'center' }, head,
      h('div', { class: 'inbox' }, h('div', { class: 'inbox-label' }, m.label), h('div', { class: 'inbox-text' }, m.text)),
      h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'ack', id: m.id }) }, 'Got it'));
  }

  switch (v.phase) {
    case 'intro': {
      if (v.seen) return h('main', { class: 'center' }, head, holdCard(roleFace(v)), myFace, h('p', { class: 'dim' }, 'Waiting for the others…'), progress(v.seenCount, v.total));
      const ready = h('button', { class: 'primary', type: 'button', disabled: true, onclick: () => ctx.act({ type: 'seen' }) }, 'I’m ready');
      return h('main', { class: 'center' }, head, holdCard(roleFace(v), { onPeek: () => { ready.disabled = false; } }), myFace, ready);
    }

    case 'night': {
      if (!v.isAlive) return h('main', { class: 'center night' }, head, h('div', { class: 'moon', 'aria-hidden': 'true' }), h('h2', {}, 'You drift through the halls'), h('p', { class: 'dim' }, 'Ghosts don’t sleep. Wait for dawn.'));
      if (v.slept) return h('main', { class: 'center night' }, head, h('div', { class: 'moon', 'aria-hidden': 'true' }), h('h2', {}, 'You sleep…'), h('p', { class: 'dim' }, 'Dawn will come. Probably.'));
      const sleep = h('button', { class: 'primary', type: 'button', disabled: !v.ready, onclick: () => ctx.act({ type: 'sleep' }) }, 'Go back to sleep');
      return h('main', { class: 'night' }, head, h('h2', {}, `Night ${v.night}`), ...nightAction(v, ctx), sleep);
    }

    case 'dawn':
      return h('main', { class: 'center' }, head, ...dawnBlock(v, nameOf), h('p', { class: 'dim' }, 'The day begins from the main screen.'));

    case 'day':
      if (!v.isAlive) return h('main', {}, head, h('div', { class: 'ghost-banner' }, 'You are a ghost 👻. No talking! But you may send one sign each day.'), ...ghostSign(v, ctx), h('h3', {}, 'Evidence'), evidenceBoard(v), doneBtn);
      return h('main', {}, head,
        h('h2', {}, `Day ${v.day}`),
        dayClock(v),
        v.dare && h('div', { class: 'dare' }, h('div', { class: 'dare-label' }, `${nameOf(v.dare.pid)}’s dare`), h('div', { class: 'dare-text' }, v.dare.text)),
        peek(),
        myFace,
        h('h3', {}, 'Evidence'),
        evidenceBoard(v),
        v.canDare && h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'dare' }) }, `Stuck? Take a dare for a secret clue (${v.daresLeft} left)`),
        ctx.mode === 'party' && h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'call' }) }, 'Ring the bell: vote now'),
        doneBtn);

    case 'vote':
      if (!v.isAlive) return h('main', { class: 'center' }, head, h('h2', {}, 'The living are voting'), h('p', { class: 'dim' }, 'Ghosts can only watch.'));
      if (v.myVote) {
        return h('main', { class: 'center' }, head,
          h('h2', {}, 'Vote cast'),
          h('p', {}, v.myVote === 'skip' ? 'You chose to wait another night.' : `You voted to cast out ${nameOf(v.myVote)}.`),
          v.votedCount != null && progress(v.votedCount, v.voters));
      }
      return h('main', {}, head,
        h('h2', {}, 'Who do we cast out?'),
        pickGrid([
          ...v.alive.filter(id => id !== me).map(id => ({ value: id, label: nameOf(id), sub: v.chars[id].title })),
          { value: 'skip', label: 'Skip', sub: 'Wait another night', cls: 'skip' },
        ], target => ctx.act({ type: 'vote', target })),
        peek());

    case 'verdict':
      return h('main', { class: 'center' }, head, ...verdictBlock(v, nameOf));

    case 'over': {
      const spirit = v.roles[me] === 'possessed';
      const won = spirit ? v.result.winner === 'spirits' : v.result.winner === 'humans';
      return h('main', {}, head,
        h('div', { class: `you ${won ? 'won' : 'lost'}` }, won ? 'You win' : 'You lose', h('small', {}, `You were ${spirit ? '' : 'the '}${ROLE[v.roles[me]][0]}`)),
        ...overBlock(v, nameOf));
    }
  }
  return h('main', { class: 'center' }, head, h('p', { class: 'dim' }, 'Waiting…'));
}

function nightAction(v, ctx) {
  const { nameOf, me } = ctx;
  const others = v.alive.filter(id => id !== me);
  switch (v.role.key) {
    case 'possessed': {
      const prey = v.alive.filter(id => id !== me && !v.role.mates.includes(id));
      const mine = v.picks?.[me];
      return [
        h('p', {}, v.calm ? 'Tonight you only watch. Choose who to stalk. Tomorrow night, you strike.' : 'Choose who the house takes tonight. Agree with the other Possessed.'),
        v.role.mates.length > 0 && h('p', { class: 'hint' }, v.role.mates.map(id => `${nameOf(id)} wants: ${v.picks?.[id] ? nameOf(v.picks[id]) : '…'}`).join(' · ')),
        pickGrid(prey.map(id => ({ value: id, label: nameOf(id), sub: v.chars[id].title, cls: id === mine ? 'chosen' : '' })), id => ctx.act({ type: 'hunt', target: id })),
        v.canPlant && h('label', { class: 'chip' },
          h('input', { type: 'checkbox', checked: v.plantTonight, onchange: e => ctx.act({ type: 'plant', on: e.target.checked }) }),
          h('span', {}, 'Plant false evidence tonight (once per game)')),
      ];
    }
    case 'medium':
      return v.read
        ? [h('p', {}, `You read ${nameOf(v.read)}’s soul tonight.`)]
        : [h('p', {}, 'Choose a soul to read. You’ll learn if they are Possessed.'), pickGrid(others.map(id => ({ value: id, label: nameOf(id), sub: v.chars[id].title })), id => ctx.act({ type: 'read', target: id }))];
    case 'guardian':
      return [
        h('p', {}, 'Shield one person tonight. Not the same person as last night.'),
        pickGrid(v.alive.map(id => ({
          value: id, label: id === me ? 'Myself' : nameOf(id), sub: v.chars[id].title,
          disabled: id === v.lastProtect, cls: id === v.protect ? 'chosen' : '',
        })), id => ctx.act({ type: 'protect', target: id })),
      ];
    default:
      return v.searched
        ? [h('p', {}, `You searched the ${v.searched}.`)]
        : [h('p', {}, 'Search one room. If the spirits walked there tonight, you’ll find a trace.'), pickGrid(ROOMS.map(r => ({ value: r, label: r })), room => ctx.act({ type: 'search', room }))];
  }
}

function ghostSign(v, ctx) {
  if (v.signSent) return [h('p', { class: 'dim center-text' }, 'Your sign has been sent. Rest now.')];
  if (v.signOffer) {
    const { cat, value } = v.signOffer;
    return [
      card('The house shows you a truth', `${traitIcon(cat, value)} ${clueText(cat, value)}`, 'Send it as a sign? The living will only see the symbol.', 'event'),
      h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'sign', cat, value }) }, `Send ${traitIcon(cat, value)}`),
    ];
  }
  if (v.signAny) {
    return [
      h('p', {}, 'You were Possessed. Send any sign you like: the truth, or a lie to protect your kind.'),
      ...CATS.map(cat => pickGrid(TRAITS[cat].values.map(([value, text, icon]) => ({ value, label: icon, sub: text })), value => ctx.act({ type: 'sign', cat, value }))),
    ];
  }
  return [h('p', { class: 'dim center-text' }, 'No sign for you today.')];
}

export function rules() {
  return [
    h('p', {}, 'Some of you are Possessed. Everyone wears a public face: a character with three traits (what they carry, a mark, a scent). The Possessed choose victims at night. The living must work out who the Possessed are from the evidence, and cast them out.'),
    h('ol', {},
      h('li', {}, h('b', {}, 'Night. '), 'Everyone takes a secret turn. The Possessed choose who the house takes. The Medium reads one soul. The Guardian shields someone. Investigators search a room: if the spirits walked there, they find a clue.'),
      h('li', {}, h('b', {}, 'Dawn. '), 'The narrator reveals who was taken (and what they were), and one piece of evidence: “One of the Possessed smells of Jasmine.” Check the household board for who matches.'),
      h('li', {}, h('b', {}, 'Day. '), 'Talk, accuse, defend. Ghosts can’t talk, but each may send one sign. Innocent ghosts send the truth; a cast-out Possessed may send a lie.'),
      h('li', {}, h('b', {}, 'Vote. '), 'Vote to cast someone out, or Skip. Most votes goes, unless Skip has as many, or there’s a tie.')),
    h('h3', {}, 'Winning'),
    h('ul', {},
      h('li', {}, 'The living win when every Possessed is cast out.'),
      h('li', {}, 'The Possessed win when they equal the living.'),
      h('li', {}, 'Once per game, the Possessed may plant false evidence. Not every clue is true!')),
    h('h3', {}, 'Dares'),
    h('p', {}, 'Stuck? Take a spooky dare. Do it, and you get a secret clue. Possessed players get a whisper about who the Medium might be. The clock pauses for dares.'),
    h('h3', {}, 'Scoring'),
    h('ul', {},
      h('li', {}, `Living win: +${SCORE.humanWin} each, +${SCORE.survivor} more if you survived.`),
      h('li', {}, `Possessed win: +${SCORE.spiritWin} each.`),
      h('li', {}, `Voting out a Possessed: +${SCORE.sharpVote}. Each Guardian save: +${SCORE.save}.`)),
  ];
}
