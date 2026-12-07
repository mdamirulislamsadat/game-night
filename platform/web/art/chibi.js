// Chibi anime characters in the Game Night ink style: big heads, big eyes,
// stick-figure limbs drawn as thick inked strokes, flat cel shading.
// Classes and monsters come from Bengali folklore and village life.
// Created by S.A.D.A.T.
import { svg, shade, uid } from './svg.js';
import { INK, cel, flat, limb, dot, eyes } from './toon.js';

const SKIN = ['#f3cfac', '#e2b088', '#c98d62', '#a96d47', '#7d4c30'];
const FACE = 'M60 70 C60 42 78 28 100 28 C122 28 140 42 140 70 C140 92 130 108 114 118 L100 126 L86 118 C70 108 60 92 60 70 Z';

const MOUTH = {
  smile: `<path d="M92 103 Q100 110 108 103" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  grin: `<path d="M89 101 Q100 116 111 101 Z" fill="#7a1f2b" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M91 102 L109 102 L107 106 L93 106 Z" fill="#fff"/>`,
  smirk: `<path d="M93 105 Q102 108 109 101" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  flat: `<path d="M94 106 L106 106" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
};

function head({ skin, eyeColor = '#5a3518', mood = 'calm', mouth = 'smile', look = 0, blush = true }) {
  return cel(FACE, skin, { k: 6 })
    + eyes(100, 80, 18, eyeColor, { mood, look })
    + `<path d="M101 91 l-2.5 5" stroke="${shade(skin, -0.45)}" stroke-width="2.2" stroke-linecap="round"/>`
    + MOUTH[mouth]
    + (blush ? `<path d="M70 96 l4 -3 M75 97 l4 -3 M121 96 l4 -3 M126 97 l4 -3" stroke="#e0707a" stroke-width="2" stroke-linecap="round"/>` : '');
}

// Shared lower body.
const legs = (color, feet = '#3a2a22') => limb('M88 196 L85 240', color, 13) + limb('M112 196 L115 240', color, 13)
  + flat('M72 244 C72 238 92 236 94 244 Z', feet, 2.6) + flat('M106 244 C108 236 128 238 128 244 Z', feet, 2.6);

// Checked gamchha cloth pattern clipped to a shape.
function check(d, base, line) {
  const id = uid('k');
  let lines = '';
  for (let i = -260; i < 260; i += 9) lines += `<path d="M${i} 0 L${i + 260} 260 M${i + 260} 0 L${i} 260" stroke="${line}" stroke-width="2.4" opacity=".75"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${cel(d, base)}<g clip-path="url(#${id})">${lines}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

const CAST = {
  // The Baul: a wandering mystic singer with an ektara.
  baul() {
    const skin = SKIN[2], hair = '#2a1d1a', robe = '#e08a2c';
    return {
      sky: ['#ffb35c', '#3a7d86'], ground: '#2b5a62',
      scene: `<circle cx="236" cy="96" r="34" fill="#ffe2a6"/><rect y="150" width="300" height="10" fill="#ffd08a" opacity=".5"/><path d="M20 158 l30 0 l-6 6 l-18 0 Z M230 164 l40 0 l-8 7 l-24 0 Z" fill="#1f3f45"/><path d="M36 158 l0 -16 l10 14 Z" fill="#1f3f45"/>`,
      body: `${flat('M56 70 C50 30 76 14 100 14 C124 14 150 30 144 70 C150 100 148 128 138 148 C128 138 126 120 124 104 L76 104 C74 120 70 138 60 148 C52 128 50 100 56 70 Z', hair)}
        ${dot(100, 14, 13, hair)}
        ${legs('#efe2c8')}
        ${cel('M76 128 C84 123 116 123 124 128 L138 236 C120 242 80 242 62 236 Z', robe)}
        <path d="M84 150 l10 8 l-8 10 M116 170 l-10 6 l8 12 M80 206 l12 4 M108 214 l12 -6" stroke="${shade(robe, -0.45)}" stroke-width="2.4" fill="none"/>
        ${flat('M96 124 L104 124 L104 132 L96 132 Z', skin, 2)}
        <g transform="rotate(-24 70 190)">
          ${cel('M50 196 C50 180 62 170 74 170 C86 170 96 180 96 196 C96 212 86 222 74 222 C62 222 50 212 50 196 Z', '#c99a4c')}
          ${flat('M58 192 C58 184 66 178 74 178 C82 178 90 184 90 192 Z', '#f3e6c4', 2.4)}
          ${limb('M66 176 L66 70', '#b8874a', 4)}${limb('M82 176 L82 70', '#b8874a', 4)}
          ${flat('M62 68 L86 68 L86 76 L62 76 Z', '#8a5a2a', 2.4)}${dot(74, 62, 5, '#8a5a2a', 2.4)}
          <path d="M74 66 L74 188" stroke="#fffaf0" stroke-width="1.6"/>
        </g>
        ${limb('M80 136 C66 150 58 128 54 112', robe, 13)}${dot(54, 110, 7.5, skin)}
        ${limb('M120 136 C126 160 112 176 96 184', robe, 13)}${dot(95, 184, 7.5, skin)}
        ${head({ skin, mood: 'closed', mouth: 'smile' })}
        ${flat('M58 74 C56 38 78 22 100 22 C122 22 144 38 142 74 C136 62 130 54 122 50 C118 60 110 64 100 58 C90 64 82 60 78 50 C70 54 64 62 58 74 Z', hair)}
        ${cel('M78 106 C80 124 92 138 100 140 C108 138 120 124 122 106 C114 115 108 119 100 119 C92 119 86 115 78 106 Z', hair, { k: 3 })}
        ${MOUTH.smile}
        <g fill="#ffe08a" stroke="${INK}" stroke-width="1.6"><path d="M158 60 l0 -16 l9 4 l0 10"/><circle cx="155" cy="61" r="4"/><path d="M176 92 l0 -14"/><circle cx="173" cy="93" r="3.5"/></g>`,
    };
  },
  // The Lathial: a village stick-fighter with a bamboo lathi.
  lathial() {
    const skin = SKIN[3], hair = '#1a1412';
    return {
      sky: ['#ffcf6b', '#a8643a'], ground: '#7a4b2a',
      scene: `<circle cx="60" cy="70" r="26" fill="#fff0bf"/><path d="M190 150 l30 -46 l30 46 Z" fill="#8a5232"/><path d="M196 150 l24 -36 l24 36 Z M204 150 l0 -10 l14 0 l0 10" fill="#6b3d24"/><path d="M0 168 Q60 158 120 168 T300 166 L300 236 L0 236 Z" fill="#8f5a33"/>`,
      body: `${flat('M58 72 C52 40 70 18 100 16 C130 18 148 40 142 72 Z', hair)}
        ${limb('M26 236 L184 24', '#d9b26a', 9)}
        ${[[60, 190], [96, 142], [132, 94], [160, 57]].map(([x, y]) => `<path d="M${x - 6} ${y - 5} L${x + 6} ${y + 5}" stroke="${INK}" stroke-width="2.6"/>`).join('')}
        ${legs(skin)}
        ${check('M72 172 L128 172 L134 222 L66 222 Z', '#e8e2d4', '#c23b3b')}
        ${cel('M74 128 C84 122 116 122 126 128 L130 176 L70 176 Z', '#3a5f8a')}
        <path d="M100 128 L100 176" stroke="${INK}" stroke-width="2"/>
        ${limb('M76 136 C62 160 70 186 84 196', skin, 14)}${dot(86, 196, 8, skin)}
        ${limb('M124 136 C140 120 146 104 146 90', skin, 14)}${dot(146, 86, 8, skin)}
        ${head({ skin, mood: 'fierce', mouth: 'grin', look: 0.5 })}
        ${flat('M56 76 L50 46 L66 52 L64 26 L82 38 L90 14 L102 32 L114 12 L120 36 L138 24 L136 50 L152 46 L144 76 C136 60 120 50 100 50 C80 50 64 60 56 76 Z', hair)}
        ${check('M58 58 Q100 44 142 58 L142 68 Q100 54 58 68 Z', '#e8e2d4', '#c23b3b')}
        ${check('M140 60 L166 52 L170 62 L160 70 L172 76 L164 84 L140 70 Z', '#e8e2d4', '#c23b3b')}`,
    };
  },
  // The Daku: a river bandit with a hurricane lantern and a curved knife.
  daku() {
    const skin = SKIN[1], hair = '#1a1412', cloth = '#2c2f4a';
    return {
      sky: ['#1f2550', '#121633'], ground: '#0d1024',
      scene: `<circle cx="240" cy="58" r="22" fill="#f4f0d8"/><circle cx="250" cy="52" r="20" fill="#1f2550"/>${[[30, 30], [70, 60], [120, 24], [180, 40], [270, 110]].map(([x, y]) => `<path d="M${x} ${y - 4} L${x + 1.5} ${y} L${x} ${y + 4} L${x - 1.5} ${y} Z" fill="#f4f0d8"/>`).join('')}<path d="M0 150 Q80 140 160 152 T300 146 L300 236 L0 236 Z" fill="#141a3a"/><path d="M0 172 L300 172" stroke="#2c3970" stroke-width="3" stroke-dasharray="14 10"/>`,
      body: `${legs('#2a2a34')}
        ${cel('M74 128 C84 122 116 122 126 128 L132 200 C118 206 82 206 68 200 Z', cloth)}
        ${flat('M70 168 L130 168 L130 176 L70 176 Z', '#a83232', 2.6)}
        ${limb('M78 136 C62 150 54 170 52 186', cloth, 13)}
        <g>${flat('M38 186 L64 186 L60 192 L42 192 Z', '#5a4630', 2.4)}${cel('M40 192 C34 204 36 222 51 226 C66 222 68 204 62 192 Z', '#ffcf6b', { shadow: '#e09a2c' })}${flat('M40 226 L62 226 L60 232 L42 232 Z', '#5a4630', 2.4)}<path d="M51 180 L51 170 M44 172 Q51 160 58 172" stroke="${INK}" stroke-width="2.4" fill="none"/></g>
        ${dot(52, 184, 7.5, skin)}
        ${limb('M122 136 C142 128 150 108 152 92', cloth, 13)}
        <g transform="rotate(20 154 80)">${cel('M150 88 C150 60 160 40 178 30 C172 48 168 66 160 88 Z', '#d6dbe6', { shadow: '#8a93a8', k: 3 })}${flat('M146 86 L166 86 L164 96 L148 96 Z', '#3a2a1e', 2.4)}</g>
        ${dot(154, 90, 7.5, skin)}
        ${head({ skin, mood: 'sly', mouth: 'flat', look: -0.6, blush: false })}
        ${cel('M62 90 Q100 82 138 90 L134 108 C126 120 112 128 100 128 C88 128 74 120 66 108 Z', '#a83232', { k: 4 })}
        ${cel('M58 70 C56 38 78 20 100 20 C122 20 144 38 142 70 C132 62 116 58 100 58 C84 58 68 62 58 70 Z', '#a83232', { k: 4 })}
        ${flat('M140 60 L170 50 L162 64 L176 72 L142 70 Z', '#a83232', 2.6)}`,
    };
  },
  // The Petni: a ghost who lives in the tamarind tree.
  petni() {
    const sari = '#eef0e6';
    return {
      sky: ['#1d3a2c', '#0e1f18'], ground: '#0a1611',
      scene: `<circle cx="70" cy="56" r="30" fill="#d9f2c9"/><path d="M180 0 C176 40 190 70 220 90 C250 110 280 104 300 96 L300 0 Z" fill="#0b1a13"/><path d="M200 74 C230 92 262 96 300 88" stroke="#0b1a13" stroke-width="10" fill="none"/>${[[214, 70], [236, 84], [262, 88], [288, 80]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="5" fill="#13281d"/>`).join('')}`,
      body: `${cel('M58 76 C50 30 76 12 100 12 C124 12 150 30 142 76 C150 120 156 160 150 200 L140 180 L132 206 L122 176 L112 200 L100 170 L88 200 L78 176 L68 206 L60 180 L50 200 C44 160 50 120 58 76 Z', '#0f0c10', { shadow: '#050406', k: 4 })}
        ${cel('M74 128 C84 122 116 122 126 128 C140 160 142 196 134 226 C124 216 120 232 108 224 C100 238 92 222 84 232 C78 218 70 226 64 230 C58 196 62 160 74 128 Z', sari, { shadow: '#b9c4b0' })}
        <path d="M74 128 C96 150 108 176 104 224" stroke="#c23b3b" stroke-width="5" fill="none"/>
        ${limb('M78 136 C58 132 40 120 30 104', '#d9e4d0', 9)}${limb('M122 136 C144 130 162 118 172 100', '#d9e4d0', 9)}
        ${[[30, 104, -1], [172, 100, 1]].map(([x, y, s]) => `<path d="M${x} ${y} l${s * -2} -12 M${x} ${y} l${s * 4} -11 M${x} ${y} l${s * 9} -7" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x} ${y} l${s * -2} -12 M${x} ${y} l${s * 4} -11 M${x} ${y} l${s * 9} -7" stroke="#d9e4d0" stroke-width="1.6" stroke-linecap="round"/>`).join('')}
        ${cel(FACE, '#cfe0c6', { k: 6 })}
        <g><clipPath id="pe"><rect x="104" y="70" width="40" height="30"/></clipPath>
        <ellipse cx="118" cy="82" rx="9" ry="10" fill="#fbf7f0"/><circle cx="118" cy="83" r="5" fill="#ff3b3b"/><circle cx="118" cy="83" r="2" fill="#120c14"/><circle cx="120" cy="80" r="1.6" fill="#fff"/>
        <path d="M108 74 Q118 68 128 74" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
        <path d="M92 104 Q100 98 112 104 Q104 112 92 104 Z" fill="#3a0d14" stroke="${INK}" stroke-width="2.4"/>
        ${cel('M56 80 C54 34 78 16 100 16 C122 16 146 34 144 74 C134 60 124 56 112 58 C114 80 108 100 104 126 C96 110 90 92 92 60 C80 60 66 66 56 80 Z', '#0f0c10', { shadow: '#050406', k: 3 })}
        <path d="M66 70 C62 100 64 130 60 160 M80 64 C76 100 82 130 76 168 M104 60 C104 90 100 110 96 140" stroke="#2a2430" stroke-width="2" fill="none"/>`,
    };
  },
};

export const CHIBI_KINDS = Object.keys(CAST);

// A card-ready scene: landscape 300x236, character centred.
export function chibi(kind, { label = '' } = {}) {
  const c = CAST[kind]();
  const horizon = 150;
  const bg = `<rect width="300" height="${horizon}" fill="${c.sky[0]}"/><rect y="${horizon * 0.55}" width="300" height="${horizon * 0.45}" fill="${c.sky[1]}" opacity=".55"/><rect y="${horizon}" width="300" height="${236 - horizon}" fill="${c.ground}"/>`;
  const shadowUnder = `<ellipse cx="150" cy="230" rx="62" ry="8" fill="#000" opacity=".28"/>`;
  return svg('0 0 300 236', `${bg}${c.scene}${shadowUnder}<g transform="translate(55 -6) scale(0.95)">${c.body}</g>`, { cls: `toon-art chibi-${kind}`, label, ratio: 'xMidYMid slice' });
}
