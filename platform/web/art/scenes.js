// Story scenes the narrator plays over. Parts carry class names so a page can
// animate them (windows going dark, a ghost appearing, clouds drifting).
// Created by S.A.D.A.T.
import { svg, shade } from './svg.js';
import { INK, cel, flat } from './toon.js';

// BHOOTBARI: the old zamindar bari on a monsoon night.
export function zamindarNight() {
  const o = [];
  const wall = '#c9a27a', trim = '#e6cfa8', dark = '#1a1d40';
  o.push(`<rect width="800" height="420" fill="#1b2150"/><rect y="150" width="800" height="120" fill="#232a63"/>`);
  for (const [x, y] of [[60, 40], [140, 90], [300, 30], [420, 70], [520, 26], [700, 54], [760, 110], [230, 120]]) o.push(`<path d="M${x} ${y - 4} L${x + 1.5} ${y} L${x} ${y + 4} L${x - 1.5} ${y} Z" fill="#f4f0d8" class="star"/>`);
  o.push(`<g class="moon">${flat('M610 88 A42 42 0 1 1 694 88 A42 42 0 1 1 610 88 Z', '#f6efcf', 3)}<circle cx="640" cy="78" r="7" fill="#e6dcb0"/><circle cx="668" cy="100" r="5" fill="#e6dcb0"/></g>`);
  o.push(`<g class="cloud">${flat('M560 104 C560 88 584 84 592 94 C600 80 632 80 640 96 C656 90 676 98 672 112 L560 112 Z', '#3a427a', 3)}</g>`);

  // Banana trees, left.
  for (const x of [40, 96]) o.push(`<path d="M${x} 330 L${x + 4} 200" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x} 330 L${x + 4} 200" stroke="#3d6a3a" stroke-width="5" stroke-linecap="round"/>${flat(`M${x + 4} 204 C${x - 40} 190 ${x - 60} 214 ${x - 70} 236 C${x - 40} 222 ${x - 14} 220 ${x + 4} 210 Z`, '#3f7a44', 3)}${flat(`M${x + 4} 204 C${x + 44} 182 ${x + 70} 200 ${x + 82} 222 C${x + 50} 212 ${x + 24} 214 ${x + 4} 210 Z`, '#4a8a4c', 3)}${flat(`M${x + 4} 204 C${x - 10} 170 ${x + 4} 150 ${x + 20} 140 C${x + 16} 164 ${x + 14} 184 ${x + 6} 206 Z`, '#57985a', 3)}`);

  // The mansion: veranda of pillars, arched windows, a banyan on the roof.
  o.push(cel('M170 330 L170 168 L630 168 L630 330 Z', wall, { k: 7, shadow: shade(wall, -0.3) }));
  o.push(flat('M156 168 L644 168 L644 150 L156 150 Z', trim, 3));
  for (let i = 0; i < 12; i++) o.push(flat(`M${166 + i * 40} 150 L${166 + i * 40} 136 L${186 + i * 40} 136 L${186 + i * 40} 150 Z`, trim, 2.4));
  o.push(cel('M330 150 L330 104 Q400 70 470 104 L470 150 Z', wall, { k: 5 }));
  o.push(flat('M384 118 A16 16 0 1 1 416 118 A16 16 0 1 1 384 118 Z', '#2a2f63', 2.6) + `<path d="M400 106 L400 118 L408 122" stroke="#f6efcf" stroke-width="2.4" stroke-linecap="round"/>`);
  o.push(`<path d="M600 150 C604 120 590 100 600 84" stroke="${INK}" stroke-width="8" fill="none"/><path d="M600 150 C604 120 590 100 600 84" stroke="#5a4030" stroke-width="4" fill="none"/>${flat('M560 98 C560 70 600 58 620 72 C644 64 664 84 650 104 C640 116 576 116 560 98 Z', '#2f5a3a', 3)}<path d="M582 108 L580 150 M600 110 L602 168 M620 108 L624 156" stroke="#5a4030" stroke-width="2" opacity=".9"/>`);
  // Arched windows (lit), pillars between.
  const wins = [210, 290, 370, 450, 530];
  wins.forEach((x, i) => {
    o.push(`<g class="win w${i}"><path d="M${x} 300 L${x} 214 Q${x + 26} 186 ${x + 52} 214 L${x + 52} 300 Z" fill="#ffcf5a" stroke="${INK}" stroke-width="3"/><path class="glow" d="M${x + 6} 296 L${x + 6} 216 Q${x + 26} 196 ${x + 46} 216 L${x + 46} 296 Z" fill="#ffe8a0"/><path d="M${x + 26} 200 L${x + 26} 300 M${x} 250 L${x + 52} 250" stroke="${INK}" stroke-width="3"/></g>`);
  });
  for (const x of [190, 270, 350, 430, 510, 590]) o.push(cel(`M${x - 6} 330 L${x - 6} 178 L${x + 6} 178 L${x + 6} 330 Z`, trim, { k: 3 }));
  o.push(`<path d="M240 190 l12 10 l-6 12 M560 270 l14 -6 l4 14 M300 316 l18 -4" stroke="${shade(wall, -0.45)}" stroke-width="2.4" fill="none"/>`);
  o.push(flat('M150 330 L650 330 L670 352 L130 352 Z', '#8a6a4a', 3));

  // Ghat steps down to the pond, and its reflection.
  o.push(`<rect y="352" width="800" height="68" fill="#121736"/>`);
  for (let i = 0; i < 3; i++) o.push(flat(`M${340 - i * 14} ${352 + i * 10} L${460 + i * 14} ${352 + i * 10} L${460 + i * 14} ${362 + i * 10} L${340 - i * 14} ${362 + i * 10} Z`, '#a88a6a', 2.4));
  wins.forEach((x, i) => o.push(`<rect class="win-reflect w${i}" x="${x + 10}" y="386" width="32" height="5" rx="2" fill="#ffcf5a" opacity=".45"/>`));
  o.push(`<path d="M0 396 Q200 390 400 398 T800 394" stroke="#3a427a" stroke-width="2.4" fill="none" class="ripple"/>`);

  // The tamarind tree, right, and the Petni on its branch.
  o.push(`<path d="M748 420 C744 340 752 280 730 230" stroke="${INK}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M748 420 C744 340 752 280 730 230" stroke="#3a2a24" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M736 260 C706 246 680 250 660 262" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M736 260 C706 246 680 250 660 262" stroke="#3a2a24" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  o.push(flat('M680 170 C670 140 700 120 730 128 C760 112 800 130 800 160 L800 220 C780 236 740 232 724 220 C700 232 672 214 680 196 Z', '#16301f', 3));
  o.push(`<g class="petni"><path d="M676 262 C670 300 668 330 674 352 L684 340 L690 356 L698 338 L706 354 L708 326 C712 300 710 280 704 262 Z" fill="#eef0e6" stroke="${INK}" stroke-width="3"/><path d="M678 238 C672 254 674 290 668 320 L690 300 C686 280 704 280 704 300 L716 322 C712 290 716 256 706 238 C700 226 684 226 678 238 Z" fill="#0f0c10" stroke="${INK}" stroke-width="3"/><path d="M684 248 C686 236 700 236 702 248 C702 262 696 270 692 270 C688 270 684 262 684 248 Z" fill="#cfe0c6" stroke="${INK}" stroke-width="2.4"/><circle class="eye" cx="697" cy="252" r="3.2" fill="#ff3b3b"/><path d="M686 240 C688 250 690 262 688 272" stroke="#0f0c10" stroke-width="5" fill="none"/></g>`);

  // Fog bands.
  o.push(`<g class="fog"><path d="M-40 344 Q120 326 260 344 T560 342 T860 340 L860 368 L-40 368 Z" fill="#c8d0f0" opacity=".14"/><path d="M-80 326 Q100 312 300 330 T700 324 T900 330 L900 346 L-80 346 Z" fill="#c8d0f0" opacity=".1"/></g>`);
  return svg('0 0 800 420', o.join(''), { cls: 'scene zamindar', label: 'An old zamindar mansion at night beside a pond, a ghost in the tamarind tree', ratio: 'xMidYMid slice' });
}
