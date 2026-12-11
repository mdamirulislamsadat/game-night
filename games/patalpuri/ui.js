// PATALPURI screens: the monster, the party and the dice log on the shared
// screen; each hero's actions on their phone. In one-device mode without a
// Cursed hero, nothing is secret, so the shared screen takes everyone's actions.
import { h, pickGrid, progress, resultList, mount, signature, card } from '../../platform/web/kit.js';
import { CLASSES, SCORE } from './game.js';

const hpBar = (hp, max) => {
  const pct = Math.max(0, (100 * hp) / max);
  return h('div', { class: 'hp' }, h('div', { class: `hp-bar${pct < 30 ? ' low' : ''}`, style: `width:${pct}%` }), h('span', {}, `${Math.max(0, hp)}/${max}`));
};

const picks = new Map();
const pickFor = (me, v) => {
  const k = `${me}:${v.gameNo}:${v.room}:${v.turn}`;
  if (!picks.has(k)) picks.set(k, { sabotage: false, whisper: null });
  return picks.get(k);
};

function monsterPanel(m) {
  return h('div', { class: `monster${m.boss ? ' boss' : ''}` },
    h('div', { class: 'monster-name' }, m.boss ? '👑 ' : '', m.name),
    hpBar(m.hp, m.maxHp),
    h('div', { class: 'hint' }, `Armour ${m.ac} · hits for ${m.atk}+${m.aoe ? ` · sweeps everyone every ${m.aoe} turns` : ''}`));
}

function partyPanel(v, nameOf, acted = []) {
  return h('div', { class: 'party' }, v.players.map(p => {
    const hero = v.heroes[p.id];
    if (!hero) return h('div', { class: 'hero' }, h('b', {}, p.name), h('span', { class: 'dim' }, ' choosing…'));
    const c = CLASSES[hero.cls];
    const down = hero.hp <= 0;
    return h('div', { class: `hero${down ? ' down' : ''}` },
      h('div', { class: 'hero-top' }, h('span', {}, `${c.icon} ${p.name}`), h('small', { class: 'dim' }, hero.banished ? 'purged' : down ? '👻 spirit' : c.name), acted.includes(p.id) && h('span', { class: 'good' }, ' ✓')),
      !hero.banished && hpBar(hero.hp, hero.maxHp),
      (hero.bonus || hero.dmg) ? h('small', { class: 'dim' }, `${hero.bonus ? `${hero.bonus > 0 ? '+' : ''}${hero.bonus} rolls ` : ''}${hero.dmg ? `+${hero.dmg} dmg` : ''}`) : null);
  }));
}

const logBlock = v => v.log.length > 0 && h('ul', { class: 'dice-log' }, v.log.map(l => h('li', {}, l)));

function overBlock(v, nameOf) {
  const won = v.result.winner === 'party';
  return [
    h('div', { class: `outcome ${won ? 'crew' : 'faker'}` }, h('h1', {}, won ? 'Victory' : 'The dungeon feeds'), h('p', {}, v.result.reason)),
    v.cursed && h('p', { class: 'center-text big-line' }, `${nameOf(v.cursed)} was the Cursed hero${won ? ', and failed.' : ', and got their wish.'}`),
    v.mvp && h('p', { class: 'center-text' }, `MVP: ${nameOf(v.mvp)} with ${v.damage[v.mvp]} damage.`),
    // Heroes and scores in one list, so the end fits a phone.
    h('h3', {}, 'The party · Scores'),
    resultList(v.players, {
      role: id => v.heroes[id] && h('span', { class: 'dim' }, `${CLASSES[v.heroes[id].cls].icon} ${CLASSES[v.heroes[id].cls].name}`),
      sub: id => (v.heroes[id]?.banished ? 'purged' : v.heroes[id]?.hp <= 0 ? 'spirit' : null),
      out: id => (v.heroes[id]?.hp ?? 1) <= 0,
      gains: v.gains,
    }),
  ];
}

// The action buttons, used on phones and (one-device, no Cursed) on the shared screen.
function actionButtons(v, pid, nameOf, send, opts = {}) {
  const hero = v.heroes[pid];
  const c = CLASSES[hero.cls];
  const living = v.living;
  if (hero.hp <= 0) {
    return [h('p', { class: 'hint' }, 'Spirits guide a living hero: +3 to their roll.'),
      pickGrid(living.map(id => ({ value: id, label: `Guide ${nameOf(id)}` })), id => send({ type: 'guide', target: id }))];
  }
  const s = opts.state ?? {};
  const wounded = [...living].sort((a, b) => v.heroes[a].hp / v.heroes[a].maxHp - v.heroes[b].hp / v.heroes[b].maxHp)[0];
  const extra = () => ({ ...(s.whisper ? { whisper: s.whisper } : {}) });
  return [
    h('div', { class: 'grid moves' },
      h('button', { class: 'pick', type: 'button', onclick: () => send({ type: 'attack', sabotage: s.sabotage, ...extra() }) }, '⚔️ Attack', h('small', {}, `d20 +${c.bonus + hero.bonus} vs armour ${v.monster.ac}`)),
      h('button', { class: 'pick', type: 'button', onclick: () => send({ type: 'defend', ...extra() }) }, '🛡️ Defend', h('small', {}, 'Draw attacks, take half damage')),
      h('button', { class: 'pick', type: 'button', onclick: () => send({ type: 'heal', target: opts.healTarget ?? wounded, ...extra() }) }, '✚ Heal', h('small', {}, opts.healTarget ? `Heal ${nameOf(opts.healTarget)}` : `Heal ${nameOf(wounded)} (most hurt)`)),
      h('button', { class: 'pick', type: 'button', disabled: hero.abilityUsed, onclick: () => send({ type: 'ability', ...extra() }) }, `✨ ${c.ability.name}`, h('small', {}, hero.abilityUsed ? 'Used this room' : c.ability.text))),
  ];
}

// ---------------------------------------------------------------------------
// Shared screen
// ---------------------------------------------------------------------------
export function host(v, ctx) {
  const { nameOf } = ctx;
  const pass = ctx.mode === 'pass';
  const tag = h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · Room ${v.room + 1} of ${v.rooms}`);
  switch (v.phase) {
    case 'muster':
      return h('main', { class: 'center wide' }, h('h1', { class: 'logo small' }, 'PATALPURI'),
        h('p', { class: 'big-line' }, 'Choose your heroes.'),
        progress(Object.values(v.heroes).filter(Boolean).length, v.players.length),
        partyPanel(v, nameOf));
    case 'turn': {
      const shared = pass && !v.cursedMode;
      return h('main', { class: 'wide split' },
        h('div', {}, tag, monsterPanel(v.monster),
          logBlock(v),
          shared
            ? sharedTurn(v, ctx)
            : [h('p', { class: 'big-line' }, `Turn ${v.turn}: choose your actions on your phones.`), progress(v.acted.length, v.living.length)],
          h('div', { class: 'row' },
            h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'resolve' }) }, 'Roll now (skip anyone still deciding)'),
            v.canPurge && h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'purge' }) }, 'Call a purge')),
          h('div', { class: 'row-between' }, h('span'), ctx.narratorToggle())),
        h('div', {}, h('h3', {}, 'The party'), partyPanel(v, nameOf, v.acted)));
    }
    case 'event':
      return h('main', { class: 'wide' }, tag,
        card('Something stirs', v.event.name, v.event.text, 'event'),
        h('div', { class: 'grid moves' }, v.event.options.map(o => h(pass ? 'button' : 'div', {
          class: 'pick', type: pass ? 'button' : null,
          onclick: pass ? () => v.living.forEach(id => ctx.actAs(id, { type: 'eventVote', option: o.id })) : null,
        }, o.label, h('small', {}, o.text)))),
        pass ? h('p', { class: 'hint' }, 'Talk it over, then tap the party’s choice.') : [h('p', { class: 'big-line' }, 'Vote on your phones.'), progress(v.voted.length, v.living.length)],
        !pass && h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'resolve' }) }, 'Decide now'),
        partyPanel(v, nameOf));
    case 'purge':
      return h('main', { class: 'center wide' }, tag, h('h1', {}, 'Purge'),
        h('p', { class: 'big-line' }, 'Who is Cursed? Vote in secret. An innocent loses half their life.'),
        progress(v.voted.length, v.living.length),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'resolve' }) }, 'Count the votes now'));
    case 'loot':
      return h('main', { class: 'wide' }, tag,
        v.eventResult ? card('The party chose', v.event?.name ?? 'Event', v.eventResult.text, 'good') : card('Victory', `${v.monster?.name ?? 'The foe'} is dead`, 'The heroes search the bodies.', 'good'),
        logBlock(v),
        v.loot.length > 0 && h('ul', { class: 'roles' }, v.loot.map(l => h('li', {}, h('span', {}, nameOf(l.id)), h('span', { class: 'good' }, `found ${l.text}`)))),
        partyPanel(v, nameOf),
        h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) }, v.room + 2 === v.rooms ? 'Face the final chamber' : 'Onward'));
    case 'over':
      return h('main', { class: 'wide' }, ...overBlock(v, nameOf),
        h('div', { class: 'row' },
          h('button', { class: 'primary', type: 'button', onclick: ctx.again }, 'New dungeon'),
          h('button', { class: 'ghost', type: 'button', onclick: ctx.lobby }, pass ? 'Change players' : 'Back to lobby')),
        signature());
  }
  return h('main', { class: 'center' }, h('p', { class: 'dim' }, 'Loading…'));
}

// One device, no Cursed hero: everyone picks right here, one hero at a time.
function sharedTurn(v, ctx) {
  const { nameOf } = ctx;
  const next = [...v.living.filter(id => !v.acted.includes(id))];
  if (!next.length) return h('p', { class: 'dim' }, 'Rolling…');
  const id = next[0];
  return [
    h('h3', {}, `${CLASSES[v.heroes[id].cls].icon} ${nameOf(id)}, what do you do?`),
    ...actionButtons(v, id, nameOf, a => ctx.actAs(id, { type: 'act', action: a })),
    h('p', { class: 'hint' }, `${next.length - 1} more hero${next.length - 1 === 1 ? '' : 'es'} to go this turn.`),
  ];
}

// ---------------------------------------------------------------------------
// One hero's screen
// ---------------------------------------------------------------------------
export function player(v, ctx) {
  const { nameOf, me } = ctx;
  const hero = v.me;
  const head = h('div', { class: 'me-bar' }, h('span', {}, nameOf(me)), h('span', { class: 'dim' }, hero ? `${CLASSES[hero.cls].icon} ${CLASSES[hero.cls].name}` : 'Choose a hero'));
  const doneBtn = ctx.manual && h('button', { class: 'ghost', type: 'button', onclick: ctx.done }, 'Done, hide my screen');

  if (v.inbox.length) {
    const m = v.inbox[0];
    return h('main', { class: 'center' }, head,
      h('div', { class: 'inbox' }, h('div', { class: 'inbox-label' }, m.label), h('div', { class: 'inbox-text' }, m.text)),
      h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'ack', id: m.id }) }, 'Got it'));
  }

  switch (v.phase) {
    case 'muster':
      if (hero) return h('main', { class: 'center' }, head, h('h2', {}, `${CLASSES[hero.cls].icon} ${CLASSES[hero.cls].name}`), h('p', { class: 'dim' }, 'Waiting for the rest of the party…'), partyPanel(v, nameOf));
      return h('main', {}, head, h('h2', {}, 'Choose your hero'),
        h('div', { class: 'grid moves' }, Object.entries(CLASSES).map(([key, c]) => h('button', { class: 'pick', type: 'button', onclick: () => ctx.act({ type: 'class', cls: key }) },
          `${c.icon} ${c.name}`, h('small', {}, `${c.hp} HP · +${c.bonus} to rolls`), h('small', {}, `${c.ability.name}: ${c.ability.text}`)))));
    case 'turn': {
      if (v.myAction) return h('main', { class: 'center' }, head, h('h2', {}, 'Action chosen'), v.actedCount != null && progress(v.actedCount, v.total), h('p', { class: 'dim' }, 'Waiting for the party…'), monsterPanel(v.monster), doneBtn);
      if (hero.banished) return h('main', { class: 'center' }, head, h('h2', {}, 'Purged'), h('p', { class: 'dim' }, 'The party cast you out. Watch them struggle.'));
      const s = pickFor(me, v);
      const redraw = () => mount(player(v, ctx));
      return h('main', {}, head,
        monsterPanel(v.monster),
        hero.hp > 0 && h('div', { class: 'me-hero' }, h('b', {}, 'You'), hpBar(hero.hp, hero.maxHp)),
        logBlock(v),
        ...actionButtons(v, me, nameOf, a => ctx.act({ type: 'act', action: a }), { state: s }),
        v.amCursed && hero.hp > 0 && h('div', { class: 'cursed-tools' },
          h('label', { class: 'chip' }, h('input', { type: 'checkbox', checked: s.sabotage, onchange: e => { s.sabotage = e.target.checked; } }), h('span', {}, 'Sabotage my attack (shows a fake miss, the monster hits harder)')),
          !v.whisperUsed && [h('p', { class: 'hint' }, 'Whisper (once per dungeon): steer the monster at…'),
            pickGrid(v.living.filter(id => id !== me).map(id => ({ value: id, label: nameOf(id), cls: s.whisper === id ? 'chosen' : '' })), id => { s.whisper = s.whisper === id ? null : id; redraw(); })]),
        v.canPurge && ctx.mode === 'party' && hero.hp > 0 && h('button', { class: 'danger', type: 'button', onclick: () => ctx.act({ type: 'callPurge' }) }, 'Call a purge'),
        doneBtn);
    }
    case 'event':
      if (!v.living.includes(me)) return h('main', { class: 'center' }, head, h('h2', {}, v.event.name), h('p', { class: 'dim' }, 'The living decide.'));
      if (v.myVote) return h('main', { class: 'center' }, head, h('h2', {}, 'Vote cast'), h('p', { class: 'dim' }, 'Waiting for the party…'));
      return h('main', {}, head, card('Something stirs', v.event.name, v.event.text, 'event'),
        pickGrid(v.event.options.map(o => ({ value: o.id, label: o.label, sub: o.text })), option => ctx.act({ type: 'eventVote', option })));
    case 'purge':
      if (!v.living.includes(me)) return h('main', { class: 'center' }, head, h('h2', {}, 'Purge'), h('p', { class: 'dim' }, 'The living are voting.'));
      if (v.myVote) return h('main', { class: 'center' }, head, h('h2', {}, 'Vote cast'));
      return h('main', {}, head, h('h2', {}, 'Who is Cursed?'),
        pickGrid([...v.living.filter(id => id !== me).map(id => ({ value: id, label: nameOf(id) })), { value: 'skip', label: 'Nobody', cls: 'skip' }], target => ctx.act({ type: 'purgeVote', target })));
    case 'loot':
      return h('main', { class: 'center' }, head,
        v.eventResult ? h('p', { class: 'big-line' }, v.eventResult.text) : h('h2', {}, 'Victory!'),
        v.loot.find(l => l.id === me) && h('p', { class: 'good big-line' }, `You found ${v.loot.find(l => l.id === me).text}.`),
        partyPanel(v, nameOf));
    case 'over':
      return h('main', {}, head, ...overBlock(v, nameOf), signature());
  }
  return h('main', { class: 'center' }, head, h('p', { class: 'dim' }, 'Waiting…'));
}

export function rules() {
  return [
    h('p', {}, 'The app is your dungeon master. Choose a hero, fight through rooms of monsters and strange events, and kill the boss in the final chamber.'),
    h('h3', {}, 'Heroes'),
    h('ul', {}, Object.values(CLASSES).map(c => h('li', {}, h('b', {}, `${c.icon} ${c.name}`), ` (${c.hp} HP, +${c.bonus} to rolls): ${c.ability.name}, ${c.ability.text.charAt(0).toLowerCase()}${c.ability.text.slice(1)} Once per room.`))),
    h('h3', {}, 'A turn'),
    h('ol', {},
      h('li', {}, 'Everyone chooses: Attack (roll a d20 plus your bonus against the monster’s armour), Defend (the monster comes for you, but you take half), Heal, or your class power.'),
      h('li', {}, 'A natural 20 is a critical hit for double damage. A natural 1 hurts you.'),
      h('li', {}, 'Then the monster strikes back: once per three heroes, and some sweep the whole party.'),
      h('li', {}, 'Fallen heroes become spirits and can guide a living hero: +3 to their roll.')),
    h('h3', {}, 'The Cursed (optional, 4+ heroes)'),
    h('p', {}, 'One hero secretly serves the dungeon. Their sabotaged attacks show a fake miss and make the monster hit harder, and once they can whisper to steer an attack. Once per room the party can call a purge: purge the Cursed and everyone heals 10; purge an innocent and they lose half their life.'),
    h('h3', {}, 'Scoring'),
    h('ul', {},
      h('li', {}, `Victory: +${SCORE.victory} each, +${SCORE.survivor} if alive, +${SCORE.mvp} for the hero who dealt the most damage.`),
      h('li', {}, `The Cursed wins if the party falls: +${SCORE.cursedWin}. Purging the Cursed: +${SCORE.purge} to each voter.`)),
  ];
}
