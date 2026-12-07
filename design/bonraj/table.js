// BONRAJ table preview: play beasts from your fanned hand onto your mat,
// equip items, curse a rival, roll bonds, hunt a Titan. Created by S.A.D.A.T.
import { bake } from '../../platform/web/three/figures.js';

const $ = id => document.getElementById(id);
await document.fonts.load('20px "DotGothic16"').catch(() => {});

const SEASON = {
  grishmo: { name: 'GRISHMO', color: '#d9483b' }, borsha: { name: 'BORSHA', color: '#2a7fb0' }, shorot: { name: 'SHOROT', color: '#5a6aa8' },
  hemonto: { name: 'HEMONTO', color: '#b8861a' }, sheet: { name: 'SHEET', color: '#4a7a8a' }, boshonto: { name: 'BOSHONTO', color: '#3a9a5a' },
};
const CARDS = {
  tiger: { no: 1, kind: 'beast', name: 'Royal Bengal Tiger', bn: 'বাঘ', season: 'grishmo', bond: 8, fig: 'tiger', kw: 'POUNCE', line: 'Destroy one beast in a rival’s pack.' },
  shushuk: { no: 2, kind: 'beast', name: 'Shushuk', bn: 'শুশুক', season: 'borsha', bond: 6, fig: 'dolphin', kw: 'DIVE', line: 'Draw 2 cards.' },
  doel: { no: 3, kind: 'beast', name: 'Doel', bn: 'দোয়েল', season: 'shorot', bond: 5, fig: 'doel', kw: 'DAWN CALL', line: 'Look at the top 3 cards. Keep 1.' },
  shial: { no: 4, kind: 'beast', name: 'Shial Pondit', bn: 'শিয়াল পণ্ডিত', season: 'hemonto', bond: 7, fig: 'shial', kw: 'CLEVER TRICK', line: 'Steal 1 card from a rival’s hand.' },
  lathi: { no: 11, kind: 'item', name: 'Bamboo Lathi', bn: 'বাঁশের লাঠি', fig: 'lathi', badge: '+1', kw: 'STEADY HAND', line: 'Its beast gets +1 on every roll.' },
  lantern: { no: 12, kind: 'item', name: 'Hurricane Lantern', bn: 'হারিকেন', fig: 'lantern', kw: 'SAFE LIGHT', line: 'Its beast can’t be stolen or destroyed.' },
  shackle: { no: 13, kind: 'cursed', name: 'Rusted Shackle', bn: 'মরচে শিকল', fig: 'shackle', badge: '−2', kw: 'DEAD WEIGHT', line: 'Put it under a rival’s beast: −2 on its rolls.' },
  kalnagini: { no: 21, kind: 'titan', name: 'Kalnagini', bn: 'কালনাগিনী', season: 'sheet', roll: 9, need: 2, fig: 'kalnagini', win: 'Tame her. One Titan down.', lose: 'She swallows one of your beasts.' },
  bede: { no: 31, kind: 'leader', name: 'The Bede', bn: 'বেদে', fig: 'bede', badge: '+1', kw: 'SNAKE CHARMER', line: '+1 on every Titan hunt.' },
};
const IMG = {};
for (const id of new Set(Object.values(CARDS).map(c => c.fig))) IMG[id] = bake(id, { yaw: id === 'tiger' ? -0.9 : -0.55 });

let uid = 0;
const inst = id => ({ uid: ++uid, id });
const S = {
  ap: 3,
  hand: ['tiger', 'doel', 'shial', 'lathi', 'shackle'].map(inst),
  pack: Array.from({ length: 6 }, () => ({ beast: null, item: null })),
  leader: inst('bede'),
  slain: [],
  wilds: [inst('kalnagini'), null, null],
  discard: [],
  rivals: [
    { name: 'NUSRAT', leader: 'bede', pack: [{ beast: inst('doel'), curse: null }, { beast: inst('tiger'), curse: null }], titans: 1 },
    { name: 'JOYA', leader: 'bede', pack: [{ beast: inst('shushuk'), curse: null }], titans: 0 },
  ],
  picked: null,
  deck: ['shushuk', 'doel', 'lantern', 'shial', 'lathi', 'tiger'],
};
S.pack[0] = { beast: inst('shushuk'), item: inst('lantern') };

function cardHTML(c, { back = false, cls = '', key = '' } = {}) {
  if (back) return `<div class="wcard back ${cls}"><div class="wc"></div></div>`;
  const d = CARDS[c.id];
  const s = d.season ? SEASON[d.season] : null;
  const color = { item: '#13867f', cursed: '#8a1f24', titan: '#1f1a24', leader: '#b8861a' }[d.kind] ?? s.color;
  const type = { beast: 'BEAST', titan: 'TITAN', leader: 'LEADER', cursed: 'CURSE', item: 'ITEM' }[d.kind];
  const badge = (n, label, tone = '') => `<span class="wc-roll ${tone}"><b>${n}</b><i>${label}</i></span>`;
  const body = d.kind === 'titan'
    ? `<div class="wc-need">NEEDS ${d.need} BEASTS</div><div class="wc-eff">${badge(`${d.roll}+`, 'WIN', 'g')}<p>${d.win}</p></div><div class="wc-eff">${badge(`${d.roll - 1}−`, 'LOSE', 'r')}<p>${d.lose}</p></div>`
    : `<div class="wc-eff">${d.kind === 'beast' ? badge(`${d.bond}+`, 'ROLL') : d.badge ? badge(d.badge, type) : ''}<p><b>${d.kw}</b>${d.line}</p></div>`;
  return `<div class="wcard ${d.kind} ${cls}" data-uid="${c.uid}" data-key="${key}" data-id="${c.id}" style="--c:${color}"><div class="wc">
    <div class="wc-top"><span>${type}</span>${s ? `<span class="wc-season">${s.name}</span>` : ''}</div>
    <div class="wc-name"><span class="bn">${d.bn}</span>${d.name.toUpperCase()}</div>
    <div class="wc-art"><img src="${IMG[d.fig]}" alt="${d.name}"></div>
    <div class="wc-body">${body}</div></div></div>`;
}

// Cards on the table are small: hover one (mouse) or press and hold it (touch) to read it big.
let holdTimer = 0;
const showZoom = el => { if (!el?.dataset.id) return; $('zoom').innerHTML = cardHTML({ uid: 0, id: el.dataset.id }); $('zoom').hidden = false; };
const hideZoom = () => { $('zoom').hidden = true; };
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest('.wcard:not(.back)');
  if (el && !el.closest('#zoom')) showZoom(el); else hideZoom();
});
document.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  clearTimeout(holdTimer);
  const el = e.target.closest('.wcard:not(.back)');
  if (el) holdTimer = setTimeout(() => showZoom(el), 380);
});
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => { clearTimeout(holdTimer); if (e.pointerType !== 'mouse') hideZoom(); });
document.addEventListener('contextmenu', e => { if (e.target.closest('.wcard')) e.preventDefault(); });

const log = html => { $('log').insertAdjacentHTML('afterbegin', `<p>${html}</p>`); };
const hint = t => { $('hint').textContent = t; };

function render() {
  // Rivals.
  $('rivals').innerHTML = S.rivals.map((r, ri) => `<div class="rival"><div class="who"><span>${r.name}</span><small>TITANS ${r.titans}/3 · ${r.pack.length} BEASTS</small></div>
    <div class="cards">${cardHTML(inst(r.leader))}${r.pack.map((p, pi) => `<div style="position:relative">${cardHTML(p.beast, { cls: S.picked && CARDS[S.picked.id].kind === 'cursed' && !p.curse ? 'target' : '', key: `r${ri}-${pi}` })}${p.curse ? `<div style="position:absolute;left:8%;right:8%;bottom:-14%;z-index:-1">${cardHTML(p.curse)}</div>` : ''}</div>`).join('')}</div></div>`).join('');
  // Wilds.
  $('wilds').innerHTML = S.wilds.map(c => (c ? cardHTML(c, { cls: canHunt() ? 'huntable' : '', key: 'titan' }) : cardHTML(null, { back: true }))).join('');
  $('deck').innerHTML = [0, 1, 2].map(i => `<div style="transform:translate(${i * 2}px,${-i * 2}px)">${cardHTML(null, { back: true })}</div>`).join('');
  $('discard').innerHTML = S.discard.length ? cardHTML(S.discard.at(-1)) : '<div class="slot"><span class="slbl">EMPTY</span></div>';
  // Your mat.
  document.querySelector('[data-slot="leader"]').innerHTML = `<span class="slbl">LEADER</span>${cardHTML(S.leader)}`;
  const picked = S.picked && CARDS[S.picked.id];
  $('pack').innerHTML = S.pack.map((p, i) => {
    const open = picked?.kind === 'beast' && !p.beast;
    const target = picked?.kind === 'item' && p.beast && !p.item;
    return `<div class="col${p.item ? ' has-item' : ''}"><div class="slot mine${open ? ' open' : ''}${target ? ' target' : ''}" data-pack="${i}"><span class="slbl">PACK ${i + 1}</span>${p.beast ? cardHTML(p.beast, { key: `p${i}` }) : ''}</div>${p.item ? `<div class="tuck">${cardHTML(p.item)}</div>` : ''}${p.beast && !picked ? `<button type="button" class="mini bond" data-bond="${i}" ${S.ap < 1 ? 'disabled' : ''}>ROLL BOND</button>` : ''}</div>`;
  }).join('');
  document.querySelectorAll('.slain .slot').forEach((el, i) => { el.innerHTML = S.slain[i] ? cardHTML(S.slain[i]) : ''; });
  $('titans').textContent = `${S.slain.length}/3`;
  // Actions left.
  document.querySelectorAll('.ap i').forEach((el, i) => el.classList.toggle('used', i >= S.ap));
  $('draw').disabled = S.ap < 1 || !S.deck.length;
  // Hand, fanned.
  const W = $('hand').clientWidth || 600, n = S.hand.length, spread = Math.min(46, n * 9) * Math.min(1, W / 640);
  const cw = innerWidth <= 1100 ? 120 : 160, room = W - cw - 24;
  const step = Math.min(104, room / Math.max(1, n - 1));
  $('hand').innerHTML = `<div class="fan">${S.hand.map((c, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1), a = -spread / 2 + spread * t, x = (i - (n - 1) / 2) * step, y = Math.abs(a) * 1.4;
    return cardHTML(c, { cls: `${S.picked?.uid === c.uid ? 'picked' : ''}${S.picked && S.picked.uid !== c.uid ? ' dim' : ''}`, key: 'hand' }).replace('style="', `style="--x:${x}px;--y:${y}px;--a:${a}deg;`);
  }).join('')}</div>`;
}
const canHunt = () => S.ap >= 2 && S.pack.filter(p => p.beast).length >= 2 && S.wilds[0];

function spend(n = 1) {
  S.ap -= n;
  if (S.ap <= 0) {
    hint('Out of actions. Your turn is over.');
    log('<b>Turn over.</b> Pass the table to Nusrat. (In this preview, press New turn.)');
    $('draw').insertAdjacentHTML('afterend', '<button type="button" class="mini" id="newturn" style="margin-top:6px">NEW TURN</button>');
    $('newturn').addEventListener('click', () => { S.ap = 3; $('newturn').remove(); hint('Pick a card from your hand'); render(); });
  }
}
const dropIn = sel => requestAnimationFrame(() => document.querySelector(sel)?.animate([{ transform: 'translateY(-60px) scale(1.25)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1.2)' }));

async function rollDice(target, mods, label) {
  const box = $('dice');
  box.hidden = false; box.className = 'dice';
  const modTxt = mods.map(([v, why]) => `${v > 0 ? '+' : ''}${v} ${why}`).join(' · ');
  for (let k = 0; k < 12; k++) {
    box.innerHTML = `<span>${label}</span><div class="faces"><div class="face">${1 + Math.floor(Math.random() * 6)}</div><div class="face">${1 + Math.floor(Math.random() * 6)}</div></div>`;
    await new Promise(r => setTimeout(r, 70));
  }
  const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
  const total = a + b + mods.reduce((t, [v]) => t + v, 0), ok = total >= target;
  box.className = `dice ${ok ? 'ok' : 'bad'}`;
  box.innerHTML = `<span>${label}</span><div class="faces"><div class="face">${a}</div><div class="face">${b}</div></div><span>${a} + ${b}${modTxt ? ` ${modTxt}` : ''} = ${total} · NEED ${target}+</span><span style="color:${ok ? '#5cf2a6' : '#ff8a7a'}">${ok ? 'SUCCESS!' : 'FAILED'}</span>`;
  return ok;
}

document.addEventListener('click', async e => {
  const handCard = e.target.closest('.hand .wcard');
  if (handCard) {
    if (S.ap < 1) return hint('Out of actions. Press New turn.');
    const c = S.hand.find(x => x.uid === Number(handCard.dataset.uid));
    S.picked = S.picked?.uid === c.uid ? null : c;
    const k = S.picked && CARDS[S.picked.id].kind;
    hint(!S.picked ? 'Pick a card from your hand' : k === 'beast' ? 'Tap an empty pack slot to play it' : k === 'item' ? 'Tap one of your beasts to equip it' : 'Tap a rival\'s beast to curse it');
    return render();
  }
  const slot = e.target.closest('.slot.mine');
  if (slot && S.picked) {
    const i = Number(slot.dataset.pack), d = CARDS[S.picked.id];
    if (d.kind === 'beast' && !S.pack[i].beast) {
      S.pack[i].beast = S.picked;
      S.hand = S.hand.filter(x => x.uid !== S.picked.uid);
      log(`You played <b>${d.name}</b> into pack ${i + 1}. <i>(${SEASON[d.season].name.toLowerCase()} season)</i>`);
    } else if (d.kind === 'item' && S.pack[i].beast && !S.pack[i].item) {
      S.pack[i].item = S.picked;
      S.hand = S.hand.filter(x => x.uid !== S.picked.uid);
      log(`You gave the <b>${d.name}</b> to your <b>${CARDS[S.pack[i].beast.id].name}</b>.`);
    } else return;
    S.picked = null; spend(); hint('Pick a card from your hand'); render(); dropIn(`[data-pack="${i}"] .wcard`);
    return;
  }
  const rivalCard = e.target.closest('.rival .wcard.target');
  if (rivalCard && S.picked) {
    const [ri, pi] = rivalCard.dataset.key.slice(1).split('-').map(Number);
    S.rivals[ri].pack[pi].curse = S.picked;
    S.hand = S.hand.filter(x => x.uid !== S.picked.uid);
    log(`You slipped the <b>${CARDS[S.picked.id].name}</b> under ${S.rivals[ri].name}'s <b>${CARDS[S.rivals[ri].pack[pi].beast.id].name}</b>. Its bond rolls now take −2.`);
    S.picked = null; spend(); hint('Pick a card from your hand'); render();
    return;
  }
  const bond = e.target.closest('[data-bond]');
  if (bond && S.ap >= 1) {
    const i = Number(bond.dataset.bond), p = S.pack[i], d = CARDS[p.beast.id];
    spend(); render();
    const mods = p.item?.id === 'lathi' ? [[1, 'lathi']] : [];
    const ok = await rollDice(d.bond, mods, `${d.name.toUpperCase()} · BOND ${d.bond}+`);
    if (ok && p.beast.id === 'shushuk') { const got = S.deck.splice(0, 2).map(inst); S.hand.push(...got); log(`<b>River song!</b> The Shushuk's bond worked: you drew <b>${got.map(g => CARDS[g.id].name).join(' and ')}</b>.`); }
    else if (ok) log(`<b>${d.name}</b>'s bond worked. <b>${d.kw}:</b> ${d.line}`);
    else log(`<b>${d.name}</b>'s bond failed. The action is still spent.`);
    render();
    return;
  }
  const titan = e.target.closest('.titans .wcard.huntable');
  if (titan) {
    spend(2); render();
    const ok = await rollDice(CARDS.kalnagini.roll, [[1, 'the Bede']], 'HUNT · KALNAGINI 9+');
    if (ok) { S.slain.push(S.wilds[0]); S.wilds[0] = null; log('<b>You tamed Kalnagini!</b> One Titan down, two to go.'); }
    else { const k = S.pack.findIndex(p => p.beast && !(p.item?.id === 'lantern')); if (k >= 0) { S.discard.push(S.pack[k].beast); log(`<b>The hunt failed.</b> Kalnagini swallowed your <b>${CARDS[S.pack[k].beast.id].name}</b>.`); S.pack[k] = { beast: null, item: null }; } }
    render();
  }
});
$('draw').addEventListener('click', () => {
  if (S.ap < 1 || !S.deck.length) return;
  const c = inst(S.deck.shift());
  S.hand.push(c); spend(); log(`You drew <b>${CARDS[c.id].name}</b>.`); render();
});

addEventListener('resize', () => render());
log('Your turn: <b>3 actions</b>. Try playing the <b>Tiger</b> into an empty slot, the <b>Lathi</b> onto a beast, and the <b>Shackle</b> onto a rival\'s beast. With 2 beasts and 2 actions left, hunt <b>Kalnagini</b>.');
render();
