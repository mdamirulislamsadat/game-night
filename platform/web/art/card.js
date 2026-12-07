// Playing cards: one frame for heroes, beasts, monsters, spells and items.
// Returns an HTML string; the look lives in art/cards.css.
// Created by S.A.D.A.T.
import { esc } from './svg.js';

const ICON = {
  hp: '<path d="M12 21 C5 15 2 11.5 2 7.8 C2 5 4.2 3 6.8 3 C8.7 3 10.6 4.1 12 6 C13.4 4.1 15.3 3 17.2 3 C19.8 3 22 5 22 7.8 C22 11.5 19 15 12 21 Z"/>',
  atk: '<path d="M14.5 3 L21 3 L21 9.5 L10 20.5 L7.5 18 L5 20.5 L3.5 19 L6 16.5 L3.5 14 Z"/>',
  def: '<path d="M12 2 L20 5 L20 11 C20 16 16.6 19.6 12 22 C7.4 19.6 4 16 4 11 L4 5 Z"/>',
  roll: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.7" fill="#000"/><circle cx="16" cy="16" r="1.7" fill="#000"/><circle cx="12" cy="12" r="1.7" fill="#000"/>',
  cost: '<path d="M12 2 L14.6 8.8 L22 9.3 L16.3 14 L18.2 21.2 L12 17.2 L5.8 21.2 L7.7 14 L2 9.3 L9.4 8.8 Z"/>',
};
export const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name] ?? ''}</svg>`;

/**
 * card({ kind: 'hero'|'beast'|'monster'|'spell'|'item', name, type, art,
 *        color, stats: [[icon, value, label]], text, flavor, corner, game })
 */
export function card(c) {
  const stats = (c.stats ?? []).map(([ic, v, label]) => `<span class="gcard-stat" title="${esc(label ?? '')}">${icon(ic)}<b>${esc(v)}</b></span>`).join('');
  return `<article class="gcard gcard--${c.kind ?? 'hero'}" style="--c:${c.color ?? '#ff5a2a'}" aria-label="${esc(c.name)} card"><div class="gcard-frame">
    <div class="gcard-inner">
      <header class="gcard-head"><span class="gcard-name">${esc(c.name)}</span>${c.corner ? `<span class="gcard-corner">${esc(c.corner)}</span>` : ''}</header>
      <div class="gcard-art">${c.art ?? ''}</div>
      <div class="gcard-type">${esc(c.type ?? '')}</div>
      ${stats ? `<div class="gcard-stats">${stats}</div>` : ''}
      <div class="gcard-text">${c.text ?? ''}${c.flavor ? `<i>${esc(c.flavor)}</i>` : ''}</div>
      <footer class="gcard-foot"><span>${esc(c.game ?? 'Game Night')}</span></footer>
    </div>
  </div></article>`;
}
