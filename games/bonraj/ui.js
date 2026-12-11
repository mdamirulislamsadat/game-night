// BONRAJ screens: the draft board and live arenas on the shared screen,
// and each tamer's team and moves on their phone.
import { h, pickGrid, progress, scoreboard, signature } from '../../platform/web/kit.js';
import { ELEMENTS, WHEEL, SCORE, MAX_EXCHANGES, EVOLVE_AT, beats } from './game.js';

const icon = el => ELEMENTS[el].icon;
const ACTION_INFO = {
  strike: ['Strike', 'Hit the enemy. Element advantage ×1.5, disadvantage ×0.6.'],
  guard: ['Guard', 'Block 70% of a Strike.'],
  charge: ['Charge', 'Next Strike does double. Risky: you take 1.5× if hit.'],
};

// Choices survive re-renders (another battle finishing redraws the screen).
const picks = new Map();
const pickFor = (me, battle) => {
  const k = `${me}:${battle.id}:${battle.exchange}`;
  if (!picks.has(k)) picks.set(k, { beast: null, action: null });
  return picks.get(k);
};

function hpBar(hp, max) {
  const pct = Math.max(0, (100 * hp) / max);
  return h('div', { class: 'hp' }, h('div', { class: `hp-bar${pct < 30 ? ' low' : ''}`, style: `width:${pct}%` }), h('span', {}, `${hp}/${max}`));
}

function beastCard(b, { chosen, onclick, disabled, compact } = {}) {
  const tag = onclick ? 'button' : 'div';
  return h(tag, { class: `beast el-${b.el}${chosen ? ' chosen' : ''}${b.hp === 0 ? ' fainted' : ''}${compact ? ' compact' : ''}`, type: onclick ? 'button' : null, disabled, onclick },
    h('div', { class: 'beast-top' }, h('span', { class: 'beast-icon' }, icon(b.el)), h('span', { class: 'beast-name' }, b.name, b.evolved && ' ★')),
    b.hp != null ? hpBar(b.hp, b.maxHp) : h('div', { class: 'beast-stats' }, `HP ${b.maxHp ?? b.hp} · ATK ${b.atk}`),
    !compact && h('div', { class: 'beast-sp' }, h('b', {}, b.sp.name), ` ${b.sp.text}`),
    b.charge > 0 && h('div', { class: 'beast-charge' }, b.charge === 2 ? '⚡⚡ triple charge' : '⚡ charged'));
}

const speciesCard = (s, opts) => beastCard({ name: s.name, el: s.el, maxHp: s.hp, atk: s.atk, sp: s.sp }, opts);

function arena(v, battle, nameOf) {
  return h('div', { class: `arena${battle.done ? ' done' : ''}` },
    h('div', { class: 'arena-sides' }, battle.sides.map((s, i) => h('div', { class: 'arena-side' },
      h('div', { class: 'arena-owner' }, s.name, !battle.done && h('span', { class: s.ready ? 'good' : 'dim' }, s.ready ? ' ✓' : ' …')),
      beastCard(s.beasts[s.active], { compact: true }),
      h('div', { class: 'bench' }, s.beasts.map((b, k) => k === s.active ? null : h('span', { class: `bench-pip el-${b.el}${b.hp === 0 ? ' fainted' : ''}`, title: `${b.name} ${b.hp}/${b.maxHp}` }, icon(b.el))))))),
    battle.done
      ? h('p', { class: 'arena-result' }, battle.winner === 'draw' ? 'Draw!' : `${battle.sides.find(s => s.owner === battle.winner)?.name ?? 'Wild beasts'} wins`)
      : h('p', { class: 'hint' }, `Exchange ${battle.exchange + 1} of ${MAX_EXCHANGES} max`),
    battle.log.length > 0 && h('ul', { class: 'arena-log optional' }, battle.log.map(l => h('li', {}, l))));
}

function standingsTable(v, nameOf) {
  return h('ol', { class: 'scores' }, v.standings.map(s => h('li', {},
    h('span', {}, nameOf(s.id)),
    h('span', { class: 'dim' }, `${s.wins}W ${s.losses}L ${s.draws}D · ${s.kos} KO`))));
}

const wheelHint = () => h('p', { class: 'hint wheel optional' }, WHEEL.map(a => `${icon(a)} beats ${WHEEL.filter(b => beats(a, b)).map(icon).join('')}`).join(' · '));

// ---------------------------------------------------------------------------
// Shared screen
// ---------------------------------------------------------------------------
export function host(v, ctx) {
  const { nameOf } = ctx;
  const pass = ctx.mode === 'pass';
  switch (v.phase) {
    case 'draft':
      return h('main', { class: 'wide' },
        h('div', { class: 'phase-tag' }, `Game ${v.gameNo} · Draft pick ${v.pickNo + 1} of ${v.picks}`),
        h('h2', {}, `${nameOf(v.turn)}, pick a beast`),
        wheelHint(),
        h('div', { class: 'grid beasts board' }, v.pool.map(s => speciesCard(s))),
        h('h3', {}, 'Teams'),
        h('div', { class: 'teams board-teams' }, Object.entries(v.teams).map(([id, t]) => h('div', { class: 'team' }, h('b', {}, nameOf(id)), ' ', t.map(b => `${icon(b.el)} ${b.name}`).join(' · ') || '…'))));
    case 'battle':
    case 'final':
      return h('main', { class: 'wide' },
        h('div', { class: 'phase-tag' }, v.phase === 'final' ? 'Grand final' : `Game ${v.gameNo} · Round ${v.round} of ${v.rounds}`),
        h('h2', {}, v.phase === 'final' ? `${nameOf(v.final.a)} vs ${nameOf(v.final.b)}` : 'Battle!'),
        h('div', { class: 'arenas' }, v.battles.map(b => arena(v, b, nameOf))),
        v.phase === 'final' && Object.keys(v.bets).length > 0 && h('p', { class: 'hint' }, `Bets: ${Object.entries(v.bets).map(([who, on]) => `${nameOf(who)} → ${nameOf(on)}`).join(', ')}`),
        wheelHint(),
        h('button', { class: 'ghost', type: 'button', onclick: () => ctx.act({ type: 'hurry' }) }, 'Too slow? Auto-pick for anyone still choosing'),
        h('div', { class: 'row-between' }, h('span', { class: 'hint' }, pass ? 'Buzzer key B auto-picks too.' : 'The ESP32 buzzer auto-picks too.'), ctx.narratorToggle()));
    case 'standings':
      return h('main', { class: 'wide' },
        h('div', { class: 'phase-tag' }, `After round ${v.round} of ${v.rounds}`),
        h('h2', {}, 'Standings'),
        standingsTable(v, nameOf),
        v.evolutions.length > 0 && h('div', { class: 'twist good' }, h('div', { class: 'twist-label' }, 'Evolution!'), v.evolutions.map(e => h('div', { class: 'twist-rule' }, `${nameOf(e.owner)}’s ${e.from} became ${e.to} ★`))),
        h('div', { class: 'arenas' }, v.battles.map(b => arena(v, b, nameOf))),
        h('button', { class: 'primary', type: 'button', onclick: () => ctx.act({ type: 'continue' }) },
          v.players.length === 2 ? 'Next battle' : v.round < v.rounds ? `Round ${v.round + 1}` : 'Grand final'));
    case 'over':
      return h('main', { class: 'wide' },
        h('div', { class: 'outcome crew' }, h('h1', {}, `${nameOf(v.result.champion)} is champion`), h('p', {}, 'Beastbound crown claimed.')),
        h('h3', {}, 'Final standings'),
        standingsTable(v, nameOf),
        h('h3', {}, 'Champion’s team'),
        h('div', { class: 'grid beasts' }, v.teams[v.result.champion].map(b => beastCard(b))),
        h('h3', {}, 'Scores'),
        scoreboard(v.players, v.gains),
        h('div', { class: 'row' },
          h('button', { class: 'primary', type: 'button', onclick: ctx.again }, 'New tournament'),
          h('button', { class: 'ghost', type: 'button', onclick: ctx.lobby }, pass ? 'Change players' : 'Back to lobby')),
        signature());
  }
  return h('main', { class: 'center' }, h('p', { class: 'dim' }, 'Loading…'));
}

// ---------------------------------------------------------------------------
// One tamer's screen
// ---------------------------------------------------------------------------
export function player(v, ctx) {
  const { nameOf, me } = ctx;
  const head = h('div', { class: 'me-bar' }, h('span', {}, nameOf(me)), h('span', { class: 'dim' }, v.phase === 'draft' ? 'Draft' : v.phase === 'final' ? 'Grand final' : `Round ${v.round}`));
  // Your team as a compact strip: the full cards (with specials) are on the battle screen.
  const myTeam = () => h('div', { class: 'grid beasts team-strip' }, v.team.map(b => beastCard(b, { compact: true })));
  switch (v.phase) {
    case 'draft':
      if (!v.myTurn) return h('main', {}, head, h('h2', {}, `${v.turnName} is picking…`), progress(v.pickNo, v.picks), h('h3', {}, 'Your team'), v.team.length ? myTeam() : h('p', { class: 'dim' }, 'Nobody yet.'), wheelHint());
      return draftScreen(v, ctx, head, myTeam);
    case 'battle':
    case 'final':
      if (!v.battle) {
        return h('main', {}, head, h('h2', {}, 'Grand final'),
          v.canBet
            ? [h('p', {}, `Bet on the champion (+${SCORE.bet} if right):`), pickGrid([v.final.a, v.final.b].map(id => ({ value: id, label: nameOf(id) })), id => ctx.act({ type: 'bet', winner: id }))]
            : h('p', { class: 'dim' }, v.bet ? `Your bet: ${nameOf(v.bet)}` : 'Bets are closed.'),
          arena(v, v.finalBattle, nameOf));
      }
      return battleScreen(v, ctx, head);
    case 'standings':
      return h('main', {}, head, h('h2', {}, 'Round over'),
        v.lastBattle && arena(v, v.lastBattle, nameOf),
        h('h3', {}, 'Standings'), standingsTable(v, nameOf),
        h('h3', {}, 'Your team'), myTeam(),
        h('p', { class: 'hint optional' }, `Beasts evolve at ${EVOLVE_AT} XP: 1 per knockout, 1 for surviving a win.`));
    case 'over':
      return h('main', {}, head,
        h('div', { class: `you ${v.result.champion === me ? 'won' : 'lost'}` }, v.result.champion === me ? 'You are champion!' : `${nameOf(v.result.champion)} is champion`),
        h('h3', {}, 'Final standings'), standingsTable(v, nameOf),
        h('h3', {}, 'Your team'), myTeam(), signature());
  }
  return h('main', { class: 'center' }, head, h('p', { class: 'dim' }, 'Waiting…'));
}

function battleScreen(v, ctx, head) {
  const { nameOf, me } = ctx;
  const b = v.battle;
  const mineIdx = b.sides.findIndex(s => s.owner === me);
  const mine = b.sides[mineIdx];
  const foe = b.sides[1 - mineIdx];
  const foeBeast = foe.beasts[foe.active];
  if (b.done) return h('main', { class: 'center' }, head, h('h2', {}, b.winner === me ? 'Victory!' : b.winner === 'draw' ? 'Draw' : 'Defeated'), arena(v, b, nameOf), h('p', { class: 'dim' }, 'Waiting for the other battles…'));
  if (b.mine) return h('main', { class: 'center' }, head, h('h2', {}, 'Locked in'), h('p', { class: 'dim' }, `Waiting for ${foe.name}…`), arena(v, b, nameOf));
  const s = pickFor(me, b);
  if (s.beast == null || mine.beasts[s.beast].hp === 0) s.beast = mine.beasts[mine.active].hp > 0 ? mine.active : mine.beasts.findIndex(x => x.hp > 0);
  const chosen = mine.beasts[s.beast];
  const redraw = () => root.replaceWith(battleScreen(v, ctx, head)); // in place: the menu and help buttons stay
  const actions = [
    ...Object.entries(ACTION_INFO).map(([key, [label, text]]) => ({ key, label, text })),
    { key: 'special', label: chosen.sp.name, text: chosen.spUsed ? 'Already used this battle.' : chosen.sp.text, disabled: chosen.spUsed },
  ];
  const root = h('main', {}, head,
    h('div', { class: 'foe' }, h('div', { class: 'hint' }, `${foe.name} has out:`), beastCard(foeBeast, { compact: true })),
    b.log.length > 0 && h('ul', { class: 'arena-log optional' }, b.log.slice(-3).map(l => h('li', {}, l))),
    h('h3', {}, 'Send in'),
    // Every beast shows its matchup against the foe, right where you choose (Here to Slay's inline rules).
    h('div', { class: 'grid beasts' }, mine.beasts.map((x, i) => {
      const card = beastCard(x, {
        chosen: s.beast === i, disabled: x.hp === 0, compact: true,
        onclick: () => { s.beast = i; if (s.action === 'special' && x.spUsed) s.action = null; redraw(); },
      });
      const up = beats(x.el, foeBeast.el), down = beats(foeBeast.el, x.el);
      if (x.hp > 0 && (up || down)) card.append(h('span', { class: `matchup ${up ? 'up' : 'down'}` }, up ? 'Strong ×1.5' : 'Weak ×0.6'));
      return card;
    })),
    h('p', { class: 'hint optional' }, `${icon(chosen.el)} vs ${icon(foeBeast.el)}: ${beats(chosen.el, foeBeast.el) ? 'advantage!' : beats(foeBeast.el, chosen.el) ? 'disadvantage' : 'even'}`),
    h('h3', {}, 'Move'),
    h('div', { class: 'grid moves' }, actions.map(a => h('button', {
      type: 'button', class: `pick${s.action === a.key ? ' chosen' : ''}`, disabled: a.disabled,
      onclick: () => { s.action = a.key; redraw(); },
    }, a.label, h('small', {}, a.text)))),
    h('button', { class: 'primary', type: 'button', disabled: !s.action, onclick: () => ctx.act({ type: 'choose', beast: s.beast, action: s.action }) }, 'Lock it in'),
    wheelHint());
  return root;
}

export function rules() {
  return [
    h('p', {}, 'Draft a team of three elemental beasts, then battle the other tamers. The best record after the rounds meets the runner-up in a grand final. Everyone else bets on the champion.'),
    h('h3', {}, 'Elements'),
    h('p', {}, 'Each element beats the next two on the wheel: Ember → Frost → Gale → Spark → Tide → Stone → Ember. Advantage hits ×1.5, disadvantage ×0.6.'),
    h('h3', {}, 'A battle'),
    h('ol', {},
      h('li', {}, 'Both tamers secretly choose which beast fights (switching is free) and its move.'),
      h('li', {}, 'Strike hits. Guard blocks 70% of a Strike. Charge doubles your next Strike, but a beast caught charging takes 1.5×.'),
      h('li', {}, 'Every beast has one Special per battle: a big hit, a double strike, a drain, a freeze, a shield, a heal or an overcharge.'),
      h('li', {}, `Knock out all three enemy beasts to win. After ${MAX_EXCHANGES} exchanges, the healthier team wins.`)),
    h('h3', {}, 'Evolution'),
    h('p', {}, `Beasts earn XP for knockouts and for surviving a win. At ${EVOLVE_AT} XP they evolve: a new name, +30% HP, +25% attack.`),
    h('h3', {}, 'Scoring'),
    h('ul', {},
      h('li', {}, `Battle win +${SCORE.win}, draw +${SCORE.draw}, each knockout +${SCORE.ko}.`),
      h('li', {}, `Champion +${SCORE.champion}. Correct bet on the final +${SCORE.bet}.`)),
  ];
}

// Drafting: tap a beast to see its special, then lock it in (a tap can't draft
// the wrong beast by accident). The pool is compact so it all fits on a phone.
const draftSel = { key: null, i: null };
function draftScreen(v, ctx, head, myTeam) {
  const key = `${v.gameNo}:${v.pickNo}`;
  if (draftSel.key !== key) Object.assign(draftSel, { key, i: null });
  const redraw = () => root.replaceWith(draftScreen(v, ctx, head, myTeam));
  const pick = draftSel.i == null ? null : v.pool[draftSel.i];
  const root = h('main', { class: 'bj-draft' }, head,
    h('h2', {}, 'Your pick!'),
    wheelHint(),
    h('div', { class: 'grid beasts pool' }, v.pool.map((s, i) => speciesCard(s, { compact: true, chosen: draftSel.i === i, onclick: () => { draftSel.i = i; redraw(); } }))),
    h('div', { class: 'bj-pick' },
      pick ? speciesCard(pick) : h('p', { class: 'dim' }, 'Tap a beast to see its special move.'),
      h('button', { class: 'primary', type: 'button', disabled: !pick, onclick: () => ctx.act({ type: 'draft', index: draftSel.i }) }, 'Lock it in')),
    v.team.length > 0 && h('div', { class: 'optional' }, h('h3', {}, 'Your team'), myTeam()));
  return root;
}
