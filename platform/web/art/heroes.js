// Backlit hero and monster scenes for card art (PATALPURI, BONRAJ).
// Each figure is a dark silhouette against coloured light, with glowing props,
// fog and embers, so it reads from across a room on a TV or tablet.
// Created by S.A.D.A.T.
import { uid, svg, radial, linear, glow, motes, seeded } from './svg.js';

// One cinematic stage shared by every figure.
export function stage(id, light, { floor = '#000', rays = true, fogColor = light, mood = '#0a0910' } = {}) {
  const rng = seeded(id.length * 97 + light.length);
  let rayPaths = '';
  if (rays) for (let i = 0; i < 5; i++) {
    const x = 60 + i * 45 + rng() * 20;
    rayPaths += `<path d="M${x} -10 L${x + 26} -10 L${x - 30 + rng() * 40} 270 L${x - 70 + rng() * 30} 270 Z" fill="${light}" opacity="${(0.04 + rng() * 0.05).toFixed(3)}"/>`;
  }
  return {
    defs: `${linear(`${id}sky`, [[0, mood], [1, '#050407']])}
      ${radial(`${id}back`, [[0, light, 0.75], [0.45, light, 0.22], [1, light, 0]], { cx: '50%', cy: '42%', r: '55%' })}
      ${radial(`${id}fog`, [[0, fogColor, 0.35], [1, fogColor, 0]], { cx: '50%', cy: '50%', r: '50%' })}
      ${radial(`${id}vig`, [[0.55, '#000', 0], [1, '#000', 0.85]], { r: '75%' })}
      ${linear(`${id}floor`, [[0, floor, 0], [1, floor, 0.92]])}
      ${glow(`${id}glow`, 2.4)}${glow(`${id}bigglow`, 6)}`,
    back: `<rect width="300" height="260" fill="url(#${id}sky)"/>${rayPaths}<ellipse cx="150" cy="118" rx="150" ry="140" fill="url(#${id}back)"/>`,
    front: `<ellipse cx="150" cy="258" rx="200" ry="40" fill="url(#${id}fog)"/><rect y="200" width="300" height="60" fill="url(#${id}floor)"/>`,
    vignette: `<rect width="300" height="260" fill="url(#${id}vig)"/>`,
    rng,
  };
}

export const INK = '#050507';
export const rim = (d, color, w = 1.6, o = 0.55) => `<path d="${d}" fill="${INK}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-opacity="${o}"/>`;

export const HERO_LIGHT = {
  bard: '#d0457f', warrior: '#ff5a2a', mage: '#8b5cff', rogue: '#28e0a0', cleric: '#ffcc5c', ranger: '#7ccf4a',
};

const FIGURES = {
  bard(id, L) {
    const amber = '#ffbe5c';
    const cloak = 'M150 50 C131 50 121 65 119 84 C117 100 112 112 103 128 C91 157 85 200 77 262 L223 262 C215 200 209 157 197 128 C188 112 183 100 181 84 C179 65 169 50 150 50 Z';
    return `${rim(cloak, L, 2)}
      <ellipse cx="150" cy="92" rx="15" ry="19" fill="#000"/>
      <g filter="url(#${id}glow)"><ellipse cx="144" cy="93" rx="3" ry="1.5" fill="${amber}"/><ellipse cx="156" cy="93" rx="3" ry="1.5" fill="${amber}"/></g>
      <g transform="rotate(-30 150 176)">
        <ellipse cx="116" cy="180" rx="37" ry="28" fill="#24160d" stroke="${amber}" stroke-opacity=".75" stroke-width="1.4"/>
        <ellipse cx="116" cy="180" rx="30" ry="22" fill="#33200f"/>
        <path d="M100 166 L108 176 L103 186 L111 196" stroke="#0b0603" stroke-width="1.6" fill="none"/>
        <circle cx="123" cy="178" r="7.5" fill="#080402" stroke="${amber}" stroke-opacity=".6"/>
        <rect x="150" y="174" width="80" height="9" fill="#170e07"/>
        <path d="M229 170 L252 165 L254 189 L229 185 Z" fill="#170e07" stroke="${amber}" stroke-opacity=".5"/>
        <g filter="url(#${id}glow)" stroke="${amber}" stroke-width=".8" opacity=".95">
          <line x1="98" y1="176" x2="250" y2="172"/><line x1="98" y1="179" x2="250" y2="176"/><line x1="98" y1="182" x2="250" y2="180"/><line x1="98" y1="185" x2="250" y2="184"/>
        </g>
      </g>
      ${rim('M172 146 C184 156 194 166 201 178 L190 187 C181 177 170 167 163 156 Z', L, 1, 0.4)}
      <g filter="url(#${id}glow)" fill="${amber}" font-family="serif">
        <text x="206" y="98" font-size="26" opacity=".85">♪</text><text x="226" y="70" font-size="20" opacity=".6">♫</text><text x="84" y="88" font-size="18" opacity=".5">♪</text>
      </g>`;
  },
  warrior(id, L) {
    const fire = '#ff7a33';
    const body = 'M150 56 C137 56 129 65 129 78 L127 92 C108 96 95 105 89 119 C83 135 87 160 91 180 L83 262 L217 262 L209 180 C213 160 217 135 211 119 C205 105 192 96 173 92 L171 78 C171 65 163 56 150 56 Z';
    return `${rim('M131 72 C116 66 105 50 103 31 C114 42 125 51 137 60 Z M169 72 C184 66 195 50 197 31 C186 42 175 51 163 60 Z', L, 1.4)}
      ${rim(body, L, 2.2)}
      ${rim('M80 118 C80 100 98 92 112 98 C120 104 120 124 110 134 C98 142 80 134 80 118 Z M220 118 C220 100 202 92 188 98 C180 104 180 124 190 134 C202 142 220 134 220 118 Z', L, 1.6)}
      <g filter="url(#${id}glow)"><rect x="139" y="76" width="22" height="3.4" rx="1.5" fill="${fire}"/></g>
      <path d="M145 122 L155 122 L157 238 L150 254 L143 238 Z" fill="#141418"/>
      <g filter="url(#${id}glow)"><path d="M155 122 L157 238 L150 254" stroke="${fire}" stroke-width="1.3" fill="none" opacity=".9"/><path d="M150 130 L150 230" stroke="${fire}" stroke-width=".6" opacity=".5"/></g>
      <rect x="126" y="114" width="48" height="8" rx="2" fill="#141418" stroke="${fire}" stroke-opacity=".6"/>
      <rect x="147" y="88" width="6" height="26" fill="#0d0d10"/><circle cx="150" cy="86" r="5.5" fill="#141418" stroke="${fire}" stroke-opacity=".7"/>
      <circle cx="141" cy="104" r="9" fill="${INK}"/><circle cx="159" cy="104" r="9" fill="${INK}"/>`;
  },
  mage(id, L) {
    const orb = '#8ee8ff';
    const robe = 'M150 24 L131 96 C111 112 103 140 97 180 L85 262 L215 262 L203 180 C197 140 189 112 169 96 Z';
    let arcs = '';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = 207 + Math.cos(a) * 26, y = 52 + Math.sin(a) * 26;
      arcs += `<path d="M207 52 L${(207 + Math.cos(a + 0.3) * 13).toFixed(1)} ${(52 + Math.sin(a + 0.3) * 13).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${orb}" stroke-width=".9" fill="none" opacity=".7"/>`;
    }
    return `<line x1="207" y1="60" x2="193" y2="262" stroke="#140e1c" stroke-width="6.5" stroke-linecap="round"/>
      ${rim(robe, L, 2)}
      <ellipse cx="150" cy="104" rx="13" ry="15" fill="#000"/>
      <g filter="url(#${id}glow)"><ellipse cx="145" cy="105" rx="2.6" ry="1.4" fill="#c9b2ff"/><ellipse cx="155" cy="105" rx="2.6" ry="1.4" fill="#c9b2ff"/></g>
      ${rim('M168 122 C182 112 194 96 200 78 L210 82 C206 104 192 124 176 136 Z', L, 1, 0.4)}
      ${rim('M132 124 C120 134 110 148 104 160 L96 154 C102 138 114 124 126 116 Z', L, 1, 0.4)}
      <g filter="url(#${id}bigglow)"><circle cx="207" cy="52" r="14" fill="${orb}" opacity=".9"/></g>
      <circle cx="207" cy="52" r="7" fill="#fff"/>${arcs}
      <g filter="url(#${id}bigglow)"><path d="M100 160 C92 150 96 136 102 128 C102 140 110 140 108 130 C116 138 116 152 106 160 Z" fill="#b48cff"/></g>`;
  },
  rogue(id, L) {
    const venom = '#5dffbe';
    const body = 'M150 90 C136 90 127 100 125 113 C108 124 96 146 92 172 C88 198 98 228 94 262 L206 262 C202 228 212 198 208 172 C204 146 192 124 175 113 C173 100 164 90 150 90 Z';
    return `${rim('M176 110 C214 120 240 170 250 262 L196 262 Z', L, 1.2, 0.4)}
      ${rim(body, L, 2)}
      <ellipse cx="150" cy="122" rx="13" ry="14" fill="#000"/><rect x="136" y="124" width="28" height="12" rx="3" fill="#0e1412"/>
      <g filter="url(#${id}glow)"><path d="M140 119 L148 121 M152 121 L160 119" stroke="${venom}" stroke-width="2.4" stroke-linecap="round"/></g>
      <g transform="rotate(-38 150 186)"><path d="M150 140 L156 186 L150 196 L144 186 Z" fill="#1a1f1d"/><rect x="141" y="196" width="18" height="4" fill="#0b0d0c"/><rect x="147" y="200" width="6" height="16" fill="#0b0d0c"/><path d="M156 186 L150 140" stroke="${venom}" stroke-width="1" filter="url(#${id}glow)"/></g>
      <g transform="rotate(38 150 186)"><path d="M150 140 L156 186 L150 196 L144 186 Z" fill="#1a1f1d"/><rect x="141" y="196" width="18" height="4" fill="#0b0d0c"/><rect x="147" y="200" width="6" height="16" fill="#0b0d0c"/><path d="M144 186 L150 140" stroke="${venom}" stroke-width="1" filter="url(#${id}glow)"/></g>`;
  },
  cleric(id, L) {
    const gold = '#ffe08a';
    const body = 'M150 62 C136 62 128 72 128 86 L126 100 C108 106 100 120 98 140 L92 262 L208 262 L202 140 C200 120 192 106 174 100 L172 86 C172 72 164 62 150 62 Z';
    let runes = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      runes += `<rect x="${(150 + Math.cos(a) * 40 - 2).toFixed(1)}" y="${(80 + Math.sin(a) * 40 - 2).toFixed(1)}" width="4" height="4" fill="${gold}" transform="rotate(45 ${(150 + Math.cos(a) * 40).toFixed(1)} ${(80 + Math.sin(a) * 40).toFixed(1)})"/>`;
    }
    return `<g filter="url(#${id}glow)"><circle cx="150" cy="80" r="34" fill="none" stroke="${gold}" stroke-width="3"/><circle cx="150" cy="80" r="40" fill="none" stroke="${gold}" stroke-width=".8" opacity=".6"/>${runes}</g>
      ${rim(body, L, 2)}
      ${rim('M174 104 C188 94 198 80 202 62 L212 66 C210 86 198 104 182 116 Z', L, 1, 0.4)}
      <g filter="url(#${id}bigglow)"><circle cx="207" cy="58" r="10" fill="${gold}"/></g><circle cx="207" cy="58" r="4" fill="#fff"/>
      <ellipse cx="150" cy="92" rx="12" ry="14" fill="#000"/>
      <g filter="url(#${id}glow)"><ellipse cx="145" cy="93" rx="2.4" ry="1.3" fill="${gold}"/><ellipse cx="155" cy="93" rx="2.4" ry="1.3" fill="${gold}"/></g>
      <g transform="rotate(-8 138 168)"><rect x="118" y="152" width="40" height="30" rx="2" fill="#1a1510" stroke="${gold}" stroke-opacity=".8"/><path d="M138 156 L138 178 M130 166 L146 166" stroke="${gold}" stroke-width="2" filter="url(#${id}glow)"/></g>`;
  },
  ranger(id, L) {
    const leaf = '#c8ff8a';
    const body = 'M170 70 C156 70 148 82 147 96 C134 108 126 130 124 158 C122 190 130 226 126 262 L222 262 C216 226 222 186 218 154 C214 126 204 106 192 96 C191 82 184 70 170 70 Z';
    return `${rim(body, L, 2)}
      <ellipse cx="170" cy="104" rx="12" ry="14" fill="#000"/>
      <g filter="url(#${id}glow)"><ellipse cx="164" cy="105" rx="2.4" ry="1.2" fill="${leaf}"/></g>
      ${rim('M150 130 L100 136 L100 144 L152 142 Z', L, 1, 0.4)}
      <path d="M96 52 C56 98 56 186 96 232" stroke="#141a10" stroke-width="5.5" fill="none" stroke-linecap="round"/>
      <path d="M96 52 C56 98 56 186 96 232" stroke="${L}" stroke-width="1" fill="none" opacity=".5"/>
      <path d="M96 52 L150 140 L96 232" stroke="#d9e6c6" stroke-width=".9" fill="none" opacity=".8"/>
      <line x1="150" y1="140" x2="38" y2="140" stroke="#1d2416" stroke-width="2.5"/>
      <g filter="url(#${id}bigglow)"><path d="M38 140 L50 134 L50 146 Z" fill="${leaf}"/></g>
      <path d="M150 140 L158 134 M150 140 L158 146" stroke="#d9e6c6" stroke-width="1.5"/>`;
  },
};

// A class portrait for a hero card.
export function hero(kind, { label = '' } = {}) {
  const id = uid('h');
  const L = HERO_LIGHT[kind] ?? '#ff5a2a';
  const s = stage(id, L);
  const fig = FIGURES[kind](id, L);
  const dust = motes(s.rng, 26, { x: 20, y: 20, w: 260, h: 220, color: L, opacity: [0.15, 0.7], r: [0.5, 1.8] });
  return svg('0 0 300 260', `<defs>${s.defs}</defs>${s.back}${dust}${fig}${s.front}${s.vignette}`, { cls: `hero-art hero-${kind}`, label, ratio: 'xMidYMid slice' });
}

export const HERO_KINDS = Object.keys(FIGURES);

// A monster for the dungeon and the hunt: the Bone Titan.
export function boneTitan({ label = 'Bone Titan' } = {}) {
  const id = uid('m');
  const L = '#5dff7a';
  const s = stage(id, '#2f8a3c', { mood: '#07100a', fogColor: '#3dff7a' });
  const bone = '#cfc4a8';
  let chains = '';
  for (let i = 0; i < 9; i++) chains += `<ellipse cx="${60 + i * 9}" cy="${190 + Math.sin(i) * 6}" rx="5" ry="3.2" fill="none" stroke="#8a8f86" stroke-width="2" transform="rotate(${i * 25} ${60 + i * 9} ${190 + Math.sin(i) * 6})"/>`;
  let ribs = '';
  for (let i = 0; i < 5; i++) ribs += `<path d="M150 ${150 + i * 16} C${126 - i * 2} ${148 + i * 16} ${108 - i * 3} ${158 + i * 16} ${104 - i * 2} ${172 + i * 16} M150 ${150 + i * 16} C${174 + i * 2} ${148 + i * 16} ${192 + i * 3} ${158 + i * 16} ${196 + i * 2} ${172 + i * 16}" stroke="${bone}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`;
  const skull = 'M150 30 C116 30 96 54 96 86 C96 104 103 116 113 123 L118 132 L182 132 L187 123 C197 116 204 104 204 86 C204 54 184 30 150 30 Z';
  const fig = `${rim('M50 262 C44 188 66 138 102 126 C120 120 180 120 198 126 C234 138 256 188 250 262 Z', L, 2, 0.4)}
    ${rim('M102 130 L80 96 L108 120 Z M198 130 L220 96 L192 120 Z M72 160 L44 136 L80 150 Z M228 160 L256 136 L220 150 Z M90 196 L62 186 L92 182 Z M210 196 L238 186 L208 182 Z', L, 1, 0.5)}
    ${ribs}<line x1="150" y1="150" x2="150" y2="244" stroke="${bone}" stroke-width="6" opacity=".9"/>
    ${chains}${chains.replace(/cx="(\d+)"/g, (m, x) => `cx="${300 - Number(x)}"`)}
    <path d="M112 44 C96 30 88 12 92 0 C100 14 110 24 124 34 Z M188 44 C204 30 212 12 208 0 C200 14 190 24 176 34 Z" fill="#2a2620" stroke="${L}" stroke-opacity=".35"/>
    <path d="M118 138 L182 138 L176 162 C166 170 134 170 124 162 Z" fill="${bone}"/><path d="M118 138 L182 138 L176 162 C166 170 134 170 124 162 Z" fill="url(#${id}shade)"/>
    <path d="M124 136 L176 136 L170 146 L130 146 Z" fill="#071008"/>
    <g filter="url(#${id}glow)"><path d="M128 140 L172 140" stroke="${L}" stroke-width="2.5" opacity=".8"/></g>
    ${[128, 137, 146, 155, 164, 173].map((x, i) => `<path d="M${x - 4} 146 L${x} ${i % 2 ? 140 : 137} L${x + 4} 146 Z" fill="#e9e1cc"/>`).join('')}
    <path d="${skull}" fill="${bone}"/><path d="${skull}" fill="url(#${id}shade)"/>
    <path d="M110 66 L132 76 M184 58 L174 72 L182 84 M150 32 L146 48 L152 58" stroke="#5a5446" stroke-width="1.6" fill="none"/>
    <path d="M108 84 L144 94 L140 110 C128 114 114 108 110 98 Z M192 84 L156 94 L160 110 C172 114 186 108 190 98 Z" fill="#070a06"/>
    <path d="M104 80 L146 90 L146 84 L108 72 Z M196 80 L154 90 L154 84 L192 72 Z" fill="#3a342a"/>
    <g filter="url(#${id}bigglow)"><circle cx="128" cy="100" r="4.5" fill="${L}"/><circle cx="172" cy="100" r="4.5" fill="${L}"/></g>
    <path d="M150 108 L143 122 L150 119 L157 122 Z" fill="#070a06"/>
    ${[124, 133, 142, 151, 160, 169, 178].map((x, i) => `<path d="M${x - 4} 126 L${x} ${i % 2 ? 133 : 136} L${x + 4} 126 Z" fill="#e9e1cc" stroke="#5a5446" stroke-width=".6"/>`).join('')}`;
  const dust = motes(s.rng, 30, { x: 10, y: 10, w: 280, h: 240, color: L, opacity: [0.1, 0.6] });
  return svg('0 0 300 260', `<defs>${s.defs}${linear(`${id}shade`, [[0, '#fff', 0.08], [0.45, '#000', 0.05], [1, '#000', 0.62]], { x1: 0, y1: 0, x2: 0.6, y2: 1 })}</defs>${s.back}${dust}${fig}${s.front}${s.vignette}`, { cls: 'hero-art monster', label, ratio: 'xMidYMid slice' });
}
