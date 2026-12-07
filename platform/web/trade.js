// Player-to-player trading for any Game Night game. The haggling happens out
// loud at the table; this only builds the offer, shows it on the other phones,
// and checks it is fair to carry out. Created by S.A.D.A.T.
//
//   offer = { from, to: 'all' | [ids], give: { good: n }, want: { good: n } }
//   Catan's rule applies: on someone's turn, trades must involve that player.

export const total = bag => Object.values(bag ?? {}).reduce((t, n) => t + n, 0);
export const canPay = (have, bag) => Object.entries(bag ?? {}).every(([k, n]) => (have[k] ?? 0) >= n);
export function validTrade(offer, haveFrom, haveTo) {
  if (!total(offer.give) && !total(offer.want)) return 'An empty offer';
  if (!canPay(haveFrom, offer.give)) return 'They don’t have what they offered';
  if (!canPay(haveTo, offer.want)) return 'You don’t have what they want';
  return null;
}
export function applyTrade(offer, haveFrom, haveTo) {
  for (const [k, n] of Object.entries(offer.give)) { haveFrom[k] -= n; haveTo[k] = (haveTo[k] ?? 0) + n; }
  for (const [k, n] of Object.entries(offer.want)) { haveTo[k] -= n; haveFrom[k] = (haveFrom[k] ?? 0) + n; }
}
export const describe = (bag, name = k => k) => Object.entries(bag).filter(([, n]) => n).map(([k, n]) => `${n} ${name(k)}`).join(' + ') || 'nothing';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/**
 * composer({ goods, have, players: [{id, name}], icon(k), name(k), preset, onSend(offer) })
 * Returns an element: give/want steppers, who to send to, and the offer button.
 */
export function composer({ goods, have, players = [], icon = () => '', name = k => k, preset = {}, onSend, from = 'me' }) {
  const give = Object.fromEntries(goods.map(k => [k, preset.give?.[k] ?? 0]));
  const want = Object.fromEntries(goods.map(k => [k, preset.want?.[k] ?? 0]));
  let to = 'all';
  const root = el('div', 'trade');
  const draw = () => {
    root.innerHTML = '';
    root.append(el('h4', 'trade-title', 'MAKE AN OFFER'));
    const cols = el('div', 'trade-cols');
    for (const [label, bag, cap] of [['YOU GIVE', give, k => have[k] ?? 0], ['YOU WANT', want, () => 9]]) {
      const col = el('div', 'trade-col');
      col.append(el('span', 'trade-label', label));
      for (const k of goods) {
        const row = el('div', `trade-row${bag[k] ? ' on' : ''}`);
        row.append(el('span', 'trade-good', `${icon(k)}<span>${name(k)}</span>${label === 'YOU GIVE' ? `<small>have ${have[k] ?? 0}</small>` : ''}`));
        const minus = el('button', 'trade-step', '−'); minus.type = 'button'; minus.setAttribute('aria-label', `Less ${name(k)}`);
        const plus = el('button', 'trade-step', '+'); plus.type = 'button'; plus.setAttribute('aria-label', `More ${name(k)}`);
        minus.disabled = bag[k] <= 0; plus.disabled = bag[k] >= cap(k);
        minus.onclick = () => { bag[k] = Math.max(0, bag[k] - 1); draw(); };
        plus.onclick = () => { bag[k] = Math.min(cap(k), bag[k] + 1); if (bag === give) want[k] = 0; else give[k] = 0; draw(); };
        row.append(minus, el('b', 'trade-n', String(bag[k])), plus);
        col.append(row);
      }
      cols.append(col);
    }
    root.append(cols);
    const who = el('div', 'trade-who');
    who.append(el('span', 'trade-label', 'SEND TO'));
    for (const p of [{ id: 'all', name: 'Anyone' }, ...players]) {
      const b = el('button', `trade-chip${(to === 'all' ? p.id === 'all' : to.includes(p.id)) ? ' on' : ''}`, p.name); b.type = 'button';
      b.onclick = () => { to = p.id === 'all' ? 'all' : to === 'all' ? [p.id] : to.includes(p.id) ? to.filter(x => x !== p.id) : [...to, p.id]; if (Array.isArray(to) && !to.length) to = 'all'; draw(); };
      who.append(b);
    }
    root.append(who);
    const summary = el('p', 'trade-sum', `${describe(give, name)} &nbsp;⇄&nbsp; ${describe(want, name)}`);
    root.append(summary);
    const send = el('button', 'trade-send', 'OFFER IT'); send.type = 'button';
    send.disabled = !total(give) || !total(want);
    send.onclick = () => onSend?.({ from, to, give: { ...give }, want: { ...want } });
    root.append(send);
  };
  draw();
  return root;
}

/** offerCard({ offer, title, icon, name, onAccept, onCounter, onDecline }) */
export function offerCard({ offer, title, icon = () => '', name = k => k, onAccept, onCounter, onDecline, note = '' }) {
  const card = el('div', 'offer-card');
  const side = (label, bag) => `<div class="offer-side"><span>${label}</span>${Object.entries(bag).filter(([, n]) => n).map(([k, n]) => `<b>${n} ${icon(k)} ${name(k)}</b>`).join('') || '<b>nothing</b>'}</div>`;
  card.innerHTML = `<h4>${title}</h4><div class="offer-sides">${side('THEY GIVE', offer.give)}<span class="offer-arrow">⇄</span>${side('THEY WANT', offer.want)}</div>${note ? `<p class="offer-note">${note}</p>` : ''}`;
  const row = el('div', 'offer-btns');
  for (const [label, fn, cls] of [['ACCEPT', onAccept, 'yes'], ['COUNTER', onCounter, 'mid'], ['NO', onDecline, 'no']]) {
    if (!fn) continue;
    const b = el('button', cls, label); b.type = 'button'; b.onclick = fn; row.append(b);
  }
  card.append(row);
  return card;
}
