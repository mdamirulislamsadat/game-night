// NASHKOTA screens: the ship's console on the shared screen, and each player's
// hand of power cards (plus kill, shield or monitor choices) on their phone.
import { h, holdCard, card, pickGrid, progress, scoreboard, timer, mount, signature } from '../../platform/web/kit.js';
import { SCORE, SYSTEMS } from './game.js';

const ROLE = {
  crew: ['Crew', ''],
  engineer: ['Engineer', 'good'],
  medic: ['Medic', 'good'],
  saboteur: ['Saboteur', 'bad'],
};
const pill = role => h('span', { class: `role-pill ${ROLE[role][1]}` }, ROLE[role][0]);
const chip = v => h('span', { class: `energy${v < 0 ? ' neg' : ''}` }, v > 0 ? `+${v}` : String(v));

// Choices on the shift screen survive re-renders (a teammate locking in redraws it).
const picks = new Map();
const pickFor = (me, v) => {
  const k = `${me}:${v.gameNo}:${v.shift}`;
  if (!picks.has(k)) picks.set(k, { card: null, kill: null, kill2: 'none', shield: null, monitor: [] });
  return picks.get(k);
};

function shipPanel(v, nameOf) {
  const dead = new Map(v.dead.map(d => [d.id, d]));
  return h('div', { class: 'ship' },
    h('div', { class: 'hull' },
      h('div', { class: 'hull-label' }, `Hull ${v.hull}/${v.hullMax}`),
      h('div', { class: 'hull-track' }, h('div', { class: `hull-bar${v.hull <= 2 ? ' low' : ''}`, style: `width:${(100 * v.hull) / v.hullMax}%` }))),
    h('ul', { class: 'systems' }, v.systemOrder.map(s => h('li', { class: v.repaired.includes(s) ? 'done' : s === v.system ? 'now' : '' },
      h('span', {}, v.repaired.includes(s) ? '✓' : s === v.system ? '!' : '·'), s))),
    h('p', { class: 'hint' }, `Repair ${v.needed} systems to get home. ${v.repaired.length} done.`),
    h('ul', { class: 'crew-list' }, v.players.map(p => {
      const d = dead.get(p.id);
      return h('li', { class: d ? 'gone' : '' }, h('span', {}, p.name),
        d ? h('small', {}, d.how === 'killed' ? '☠ killed' : '⇱ ejected', d.role && [' · ', pill(d.role)]) : null);
    })));
}

function reportBlock(v, nameOf, big = true) {
  const r = v.report;
  return [
    h('div', { class: `outcome ${r.ok ? 'crew' : 'faker'}` },
      h(big ? 'h1' : 'h2', {}, r.ok ? `${r.system} repaired` : `${r.system} failed`),
      h('p', {}, `${r.total} power of ${r.target} needed${r.ok ? (r.bonus ? '. Overdrive: hull +1!' : '.') : '. Hull −2!'}`)),
    h('div', { class: 'energy-row', 'aria-label': 'Cards played' }, r.cards.map(chip)),
    r.cards.some(c => c < 0) && h('p', { class: 'center-text red big-line' }, `${r.cards.filter(c => c < 0).length} sabotage card${r.cards.filter(c => c < 0).length > 1 ? 's' : ''} in the repair!`),
    r.victims.length > 0 && h('p', { class: 'center-text big-line' }, `☠ ${r.victims.map(nameOf).join(' and ')} ${r.victims.length > 1 ? 'were' : 'was'} found dead.`),
    r.saved && h('p', { class: 'center-text good big-line' }, 'Someone was attacked, but the Medic saved them.'),
  ];
}

function ejectBlock(v, nameOf) {
  const e = v.ejected;
  if (!e.id) return [h('h1', {}, 'Nobody ejected'), h('p', { class: 'big-line' }, e.note === 'skip' ? 'Most of you skipped.' : 'The vote was tied.')];
  return [
    h('p', { class: 'dim' }, 'Out of the airlock'),
    h('h1', { class: e.role === 'saboteur' ? 'good' : e.role ? 'red' : '' }, nameOf(e.id)),
    h('p', { class: 'big-line' }, e.role ? [`${nameOf(e.id)} was `, pill(e.role), e.role === 'saboteur' ? '!' : '.'] : 'Were they a saboteur? Nobody will know until the end.'),
    v.sabsLeft != null && h('p', { class: 'dim' }, `${v.sabsLeft} saboteur${v.sabsLeft === 1 ? '' : 's'} left.`),
  ];
}

function overBlock(v, nameOf) {
  const crew = v.result.winner === 'crew';
  return [
    h('div', { class: `outcome ${crew ? 'crew' : 'faker'}` }, h('h1', {}, crew ? 'Crew wins' : 'Saboteurs win'), h('p', {}, v.result.reason)),
    h('h3', {}, 'Who was who'),
    h('ul', { class: 'roles' }, v.players.map(p => h('li', { class: v.alive.includes(p.id) ? '' : 'out' },
      h('span', {}, p.name, !v.alive.includes(p.id) && h('small', { class: 'dim' }, ' · dead')), pill(v.roles[p.id])))),
    h('h3', {}, 'Scores'),
    scoreboard(v.players, v.gains),
  ];
}

const roleFace = v => [
  h('div', { class: 'role-tag' }, `You are ${v.role.key === 'saboteur' ? 'a' : v.role.key === 'crew' ? '' : 'the'} ${v.role.name}`.replace('  ', ' ')),
  h('p', { class: 'card-hint' }, v.role.note),
  v.role.mates.length > 0 && h('p', { class: 'card-hint accent' }, `Saboteurs with you: ${v.role.mates.map(v.nameOf).join(', ')}`),
];

// ---------------------------------------------------------------------------
// Shared screen
// ---------------------------------------------------------------------------
export function host(v, ctx) {
  const { nameOf } = ctx;
  const pass = ctx.mode === 'pass';
  const tag = h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · Shift ${v.shift}`);
  switch (v.phase) {
    case 'brief':
      return h('main', { class: 'wide split' },
        h('div', {}, h('h1', { class: 'logo small' }, 'NASHKOTA'), h('p', { class: 'big-line' }, 'Check your phones: crew or saboteur?'),
          progress(v.seen, v.total),
          h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'skipBrief' }) }, 'Don’t wait, start the first shift')),
        h('div', {}, shipPanel(v, nameOf)));
    case 'shift':
      return h('main', { class: 'wide split' },
        h('div', {}, tag,
          card('System failure', `${v.system}: needs ${v.target} power`, 'Everyone plays one card in secret, the dead too. Sabotage cards are negative.', 'event'),
          h('p', { class: 'big-line' }, 'Take your shift on your phone.'),
          progress(v.locked, v.total),
          h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'resolveShift' }) }, 'Don’t wait, end the shift')),
        h('div', {}, shipPanel(v, nameOf)));
    case 'report':
      return h('main', { class: 'wide split' },
        h('div', {}, tag, ...reportBlock(v, nameOf),
          h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) }, 'Emergency meeting')),
        h('div', {}, shipPanel(v, nameOf)));
    case 'meeting':
      return h('main', { class: 'wide split' },
        h('div', {}, tag, h('h2', {}, 'Emergency meeting'),
          timer(v.meetingEndsAt, v.meetingSeconds * 1000),
          h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'call' }) }, 'Call the vote'),
          h('p', { class: 'hint' }, pass ? 'Argue it out. Buzzer key: B.' : 'Anyone can call the vote from their phone, or with the ESP32 buzzer.'),
          h('details', { class: 'votes' }, h('summary', {}, 'Last shift’s report'), ...reportBlock(v, nameOf, false)),
          h('div', { class: 'row-between' }, h('span'), ctx.narratorToggle())),
        h('div', {}, shipPanel(v, nameOf)));
    case 'vote':
      return h('main', { class: 'center wide' }, tag, h('h1', {}, 'Vote'),
        h('p', { class: 'big-line' }, 'Who goes out of the airlock? Or skip.'),
        progress(v.voted.length, v.alive.length),
        h('p', { class: 'dim' }, `Waiting for ${v.alive.filter(id => !v.voted.includes(id)).map(nameOf).join(', ') || 'nobody'}`),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'count' }) }, 'Count the votes now'));
    case 'ejected':
      return h('main', { class: 'center wide' }, tag, ...ejectBlock(v, nameOf),
        h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) }, `Start shift ${v.shift + 1}`));
    case 'over':
      return h('main', { class: 'wide' }, ...overBlock(v, nameOf),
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
  v.nameOf = nameOf;
  const head = h('div', { class: 'me-bar' }, h('span', {}, nameOf(me)), h('span', { class: 'dim' }, v.shift ? `Shift ${v.shift}` : 'Briefing'));
  const doneBtn = ctx.manual && h('button', { class: 'ghost', type: 'button', onclick: ctx.done }, 'Done, hide my screen');
  const peek = () => holdCard(roleFace(v), { small: true, cta: 'Hold to see your role' });

  if (v.inbox.length) {
    const m = v.inbox[0];
    return h('main', { class: 'center' }, head,
      h('div', { class: 'inbox' }, h('div', { class: 'inbox-label' }, m.label), h('div', { class: 'inbox-text' }, m.text)),
      h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'ack', id: m.id }) }, 'Got it'));
  }

  switch (v.phase) {
    case 'brief': {
      if (v.seen) return h('main', { class: 'center' }, head, holdCard(roleFace(v)), h('p', { class: 'dim' }, 'Waiting for the rest of the crew…'), progress(v.seenCount, v.total));
      const ready = h('button', { class: 'primary', type: 'button', disabled: true, onclick: () => ctx.act({ type: 'seen' }) }, 'Report for duty');
      return h('main', { class: 'center' }, head, holdCard(roleFace(v), { onPeek: () => { ready.disabled = false; } }), ready);
    }
    case 'shift':
      return shiftScreen(v, ctx, head, peek);
    case 'report':
      return h('main', {}, head, ...reportBlock(v, nameOf, false), peek(), h('p', { class: 'dim center-text' }, 'A meeting starts from the main screen.'), doneBtn);
    case 'meeting':
      return h('main', {}, head,
        h('h2', {}, 'Emergency meeting'),
        timer(v.meetingEndsAt, v.meetingSeconds * 1000),
        !v.isAlive && h('div', { class: 'ghost-banner' }, 'You’re dead 👻. No talking! Use the ghost chat.'),
        h('details', { class: 'votes' }, h('summary', {}, 'Last shift’s report'), ...reportBlock(v, nameOf, false)),
        peek(),
        v.isAlive && ctx.mode === 'party' && h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'call' }) }, 'Call the vote'),
        doneBtn);
    case 'vote':
      if (!v.isAlive) return h('main', { class: 'center' }, head, h('h2', {}, 'The living are voting'), h('p', { class: 'dim' }, 'Ghosts can only watch.'));
      if (v.myVote) {
        return h('main', { class: 'center' }, head, h('h2', {}, 'Vote locked'),
          h('p', {}, v.myVote === 'skip' ? 'You skipped.' : `You voted for ${nameOf(v.myVote)}.`),
          v.votedCount != null && progress(v.votedCount, v.voters));
      }
      return h('main', {}, head, h('h2', {}, 'Who goes out the airlock?'),
        pickGrid([...v.alive.filter(id => id !== me).map(id => ({ value: id, label: nameOf(id) })), { value: 'skip', label: 'Skip', sub: 'Nobody this time', cls: 'skip' }],
          target => ctx.act({ type: 'vote', target })),
        peek());
    case 'ejected':
      return h('main', { class: 'center' }, head, ...ejectBlock(v, nameOf));
    case 'over': {
      const sab = v.roles[me] === 'saboteur';
      const won = sab ? v.result.winner === 'saboteurs' : v.result.winner === 'crew';
      return h('main', {}, head, h('div', { class: `you ${won ? 'won' : 'lost'}` }, won ? 'You win' : 'You lose', h('small', {}, `You were ${sab ? 'a Saboteur' : ROLE[v.roles[me]][0] === 'Crew' ? 'crew' : `the ${ROLE[v.roles[me]][0]}`}`)), ...overBlock(v, nameOf));
    }
  }
  return h('main', { class: 'center' }, head, h('p', { class: 'dim' }, 'Waiting…'));
}

function shiftScreen(v, ctx, head, peek) {
  const { nameOf, me } = ctx;
  if (v.myLock) {
    return h('main', { class: 'center' }, head, h('h2', {}, 'Card played'),
      h('p', {}, 'You played ', chip(v.myLock.value), '.'),
      v.lockedCount != null && progress(v.lockedCount, v.total),
      h('p', { class: 'dim' }, 'Waiting for the rest of the shift…'));
  }
  const s = pickFor(me, v);
  const role = v.role.key;
  const others = v.alive.filter(id => id !== me);
  const needs = {
    kill: v.isAlive && role === 'saboteur' && v.killsOn,
    shield: v.isAlive && role === 'medic',
    monitor: v.isAlive && role === 'engineer',
  };
  const ready = () => s.card != null && (!needs.kill || s.kill) && (!needs.shield || s.shield) && (!needs.monitor || s.monitor.length === 2);
  const redraw = () => mount(shiftScreen(v, ctx, head, peek));
  const choose = (key, value) => { s[key] = value; redraw(); };

  const sections = [
    h('h2', {}, `${v.system}: needs ${v.target}`),
    !v.isAlive && h('div', { class: 'ghost-banner' }, 'You’re dead, but your ghost still works the repair. Play a card.'),
    h('h3', {}, 'Play one card'),
    h('div', { class: 'hand' }, v.hand.map((val, i) => h('button', {
      type: 'button', class: `energy-card${val < 0 ? ' neg' : ''}${s.card === i ? ' chosen' : ''}`, 'aria-pressed': String(s.card === i),
      onclick: () => choose('card', i),
    }, h('span', { class: 'energy-val' }, val > 0 ? `+${val}` : String(val)), h('small', {}, val < 0 ? 'SABOTAGE' : 'power')))),
  ];
  if (needs.kill) {
    const prey = others.filter(id => !v.role.mates.includes(id));
    sections.push(h('h3', {}, v.frenzy ? 'Frenzy! Choose two victims' : 'Choose a victim'),
      v.mateKills && Object.keys(v.mateKills).length > 0 && h('p', { class: 'hint' }, Object.entries(v.mateKills).map(([id, k]) => `${nameOf(id)}: ${k ? (k.length ? k.map(nameOf).join(' + ') : 'nobody') : 'deciding…'}`).join(' · ')),
      pickGrid([...prey.map(id => ({ value: id, label: nameOf(id), cls: s.kill === id ? 'chosen' : '' })), { value: 'none', label: 'Nobody', sub: 'Lie low', cls: `skip${s.kill === 'none' ? ' chosen' : ''}` }], id => choose('kill', id)));
    if (v.frenzy) {
      sections.push(h('h3', {}, 'Second victim'),
        pickGrid([...prey.filter(id => id !== s.kill).map(id => ({ value: id, label: nameOf(id), cls: s.kill2 === id ? 'chosen' : '' })), { value: 'none', label: 'Nobody', cls: `skip${s.kill2 === 'none' ? ' chosen' : ''}` }], id => choose('kill2', id)));
    }
  }
  if (needs.shield) {
    sections.push(h('h3', {}, 'Shield someone tonight'),
      pickGrid(v.alive.map(id => ({ value: id, label: id === me ? 'Myself' : nameOf(id), disabled: id === v.lastShield, sub: id === v.lastShield ? 'shielded last shift' : null, cls: s.shield === id ? 'chosen' : '' })), id => choose('shield', id)));
  }
  if (needs.monitor) {
    sections.push(h('h3', {}, `Watch two players (${s.monitor.length}/2)`),
      pickGrid(v.players.filter(p => p.id !== me).map(p => ({ value: p.id, label: p.name, cls: s.monitor.includes(p.id) ? 'chosen' : '' })), id => {
        s.monitor = s.monitor.includes(id) ? s.monitor.filter(x => x !== id) : [...s.monitor, id].slice(-2);
        redraw();
      }));
  }
  sections.push(
    h('button', {
      class: 'primary', type: 'button', disabled: !ready(),
      onclick: () => ctx.act({ type: 'lock', card: s.card, kill: needs.kill ? s.kill : undefined, kill2: needs.kill && v.frenzy ? s.kill2 : undefined, shield: s.shield ?? undefined, monitor: needs.monitor ? s.monitor : undefined }),
    }, 'Lock it in'),
    peek());
  return h('main', {}, head, ...sections);
}

export function rules() {
  return [
    h('p', {}, 'Your ship is falling apart, and some of the crew are Saboteurs who want it dead. They know each other and can plot in their own secret chat.'),
    h('ol', {},
      h('li', {}, h('b', {}, 'Shift. '), `A system is failing (${SYSTEMS.join(', ')}) and needs a target amount of power. Everyone, the dead included, secretly plays one card from their hand. Crew cards are positive. Saboteurs hold negative sabotage cards, which recharge every other shift. Saboteurs also choose who dies.`),
      h('li', {}, h('b', {}, 'Report. '), 'The cards are revealed, shuffled, so nobody knows who played what. Enough power repairs the system; too little damages the hull. Then the bodies are found.'),
      h('li', {}, h('b', {}, 'Meeting. '), 'Argue, accuse, defend. The dead can’t talk out loud, but they have a ghost chat.'),
      h('li', {}, h('b', {}, 'Vote. '), 'Throw someone out of the airlock, or skip.')),
    h('h3', {}, 'Roles (7+ players)'),
    h('ul', {},
      h('li', {}, h('b', {}, 'Engineer: '), 'each shift, watches two players and sees both their cards, but not who played which.'),
      h('li', {}, h('b', {}, 'Medic: '), 'each shift, shields one person from being killed (not the same person twice in a row).')),
    h('h3', {}, 'Winning'),
    h('ul', {},
      h('li', {}, 'Crew: repair 4 systems, or eject every Saboteur.'),
      h('li', {}, 'Saboteurs: break the hull, or equal the crew.'),
      h('li', {}, 'Frenzy: when the crew outnumber the Saboteurs 4 to 1, the Saboteurs kill twice.'),
      h('li', {}, 'Lockdown: when the crew are down to twice the Saboteurs or fewer, nobody can be killed. Saboteurs must win by wrecking the ship or fooling the vote.')),
    h('h3', {}, 'Scoring'),
    h('ul', {},
      h('li', {}, `Crew win: +${SCORE.crewWin} each, +${SCORE.survivor} if alive. Saboteurs win: +${SCORE.sabWin} each.`),
      h('li', {}, `Voting out a Saboteur: +${SCORE.sharpVote}. Each Medic save: +${SCORE.save}.`)),
  ];
}
