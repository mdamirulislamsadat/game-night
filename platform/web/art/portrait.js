// Character portraits drawn from traits. Every trait is drawn exactly, so a
// question like "Do they wear glasses?" always matches the picture.
// Used for SHONAKTO's suspects, BHOOTBARI's guests and NASHKOTA's crew.
// Created by S.A.D.A.T.
import { svg, shade, seeded } from './svg.js';
import { INK, cel, flat } from './toon.js';

export const SKIN = ['#f0c8a4', '#dfaa82', '#c78b62', '#a56b46', '#7c4b2f', '#58341f'];
export const HAIR = { black: '#1a1411', brown: '#5c3a22', blonde: '#d6b062', red: '#a8442a', grey: '#c8c2b8' };
export const EYES = { brown: '#5a3518', blue: '#3d80c9', green: '#3c9b59' };
export const OUTFIT = ['#2f4f7a', '#8a2f3c', '#2f6a4f', '#7a5a34', '#5a3f8a', '#2a2a32', '#b08a3a', '#a8442a', '#e8e0cc'];

// Bengali names for SHONAKTO's suspects and anyone else who needs one.
export const MALE_NAMES = ['Rafiq', 'Tanvir', 'Babul', 'Habib', 'Kamal', 'Sumon', 'Jamal', 'Arif', 'Masud', 'Rony', 'Selim', 'Polash', 'Shakil', 'Imran', 'Farhan', 'Nayeem', 'Rakib', 'Shuvo', 'Mizan', 'Tarek'];
export const FEMALE_NAMES = ['Shirin', 'Nusrat', 'Moyna', 'Rumana', 'Joya', 'Laila', 'Tithi', 'Popy', 'Shathi', 'Mitu', 'Bina', 'Keya', 'Farzana', 'Sadia', 'Rima', 'Tania', 'Lipi', 'Ruma', 'Nadia', 'Shila'];
// Kept for older callers; a cast now names each person to match who they are (t.name).
export const NAMES = MALE_NAMES.flatMap((m, i) => [m, FEMALE_NAMES[i]]);

const FACES = {
  oval: 'M80 46 C105 46 116 66 116 92 C116 121 100 140 80 140 C60 140 44 121 44 92 C44 66 55 46 80 46 Z',
  round: 'M80 48 C108 48 118 68 118 94 C118 122 101 138 80 138 C59 138 42 122 42 94 C42 68 52 48 80 48 Z',
  square: 'M80 46 C107 46 117 64 117 88 L116 110 C114 128 100 140 80 140 C60 140 46 128 44 110 L43 88 C43 64 53 46 80 46 Z',
  long: 'M80 42 C103 42 113 62 113 90 C113 124 98 146 80 146 C62 146 47 124 47 90 C47 62 57 42 80 42 Z',
};

// Hair drawn in front of the face (fringe, cap of hair).
const HAIR_FRONT = {
  short: 'M42 96 C38 58 58 40 80 40 C102 40 122 58 118 96 C116 80 112 70 104 64 C94 60 70 58 58 64 C50 70 45 80 42 96 Z',
  sidepart: 'M42 98 C38 56 60 37 84 39 C106 41 122 58 118 98 C116 78 110 66 100 61 C88 70 66 71 53 66 C47 74 44 84 42 98 Z',
  long: 'M42 100 C38 56 58 37 80 37 C102 37 122 56 118 100 C114 74 100 59 80 57 C60 59 46 74 42 100 Z',
  bun: 'M42 94 C38 58 58 41 80 41 C102 41 122 58 118 94 C114 74 100 62 80 61 C60 62 46 74 42 94 Z',
  ponytail: 'M42 94 C38 58 58 41 80 41 C102 41 122 58 118 94 C114 74 100 62 80 61 C60 62 46 74 42 94 Z',
  buzz: 'M44 90 C42 58 60 44 80 44 C100 44 118 58 116 90 C112 72 100 62 80 62 C60 62 48 72 44 90 Z',
  mohawk: 'M71 64 C68 44 74 26 80 20 C86 26 92 44 89 64 C85 59 75 59 71 64 Z',
};

const MOUTHS = {
  smile: 'M70 121 Q80 128 90 121',
  flat: 'M71 123 Q80 124.5 89 123',
  smirk: 'M71 123 Q83 125 90 118.5',
  frown: 'M71 125.5 Q80 119.5 89 125.5',
};

function curly(color) {
  let out = '';
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (0.95 + (i / 14) * 1.1);
    const x = 80 + Math.cos(a) * 40, y = 82 + Math.sin(a) * 40;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(11 + (i % 3) * 1.5).toFixed(1)}" fill="${color}"/>`;
  }
  return out + `<path d="M44 92 C42 60 60 46 80 46 C100 46 118 60 116 92 C112 74 100 64 80 64 C60 64 48 74 44 92 Z" fill="${color}"/>`;
}

/**
 * traits: { skin, face, hair, hairColor, eyes, brows, facial, glasses, hat,
 *           scar, earring, outfit, outfitColor, mouth, age, bg }
 * opts:   { lineup: draw the height-chart wall, label: accessible name,
 *           suit: 'space' for a helmet ring, era: 'victorian' for high collars }
 */
export function portrait(t, { lineup = false, label = '', suit = null } = {}) {
  const skin = SKIN[t.skin ?? 2];
  const hairC = HAIR[t.hairColor ?? 'brown'];
  const eyeC = EYES[t.eyes ?? 'brown'];
  const cloth = t.outfitColor ?? OUTFIT[0];
  const face = FACES[t.face ?? 'oval'];
  const old = t.age === 'old';
  const hood = t.hat === 'hood';
  const browC = t.hairColor === 'blonde' || t.hairColor === 'grey' ? shade(hairC, -0.4) : INK;
  const line = shade(skin, -0.45);
  const W = 2.4;
  const parts = [];
  const bg = t.bg ?? '#3a3346';

  // Flat, colour-graded wall.
  parts.push(`<rect width="160" height="200" fill="${bg}"/><rect y="150" width="160" height="50" fill="${shade(bg, -0.25)}"/>`);
  if (lineup) {
    for (let i = 0; i < 9; i++) {
      const y = 22 + i * 21;
      parts.push(`<line x1="0" x2="160" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity="${i % 2 ? 0.1 : 0.2}" stroke-width="${i % 2 ? 1 : 1.8}"/>`);
      if (i % 2 === 0) parts.push(`<text x="5" y="${y - 3}" font-size="8" font-weight="700" fill="#fff" fill-opacity=".45" font-family="Inter, sans-serif">${7 - i / 2}'</text>`);
    }
  }

  // Behind the head: hood, long hair, ponytail, bun.
  if (hood) parts.push(cel('M24 200 C18 120 30 34 80 30 C130 34 142 120 136 200 Z', cloth, { w: W }));
  if (!hood && t.hair === 'long') parts.push(flat('M38 90 C36 52 58 35 80 35 C102 35 124 52 122 90 L128 176 L32 176 Z', shade(hairC, -0.2), W));
  if (!hood && t.hair === 'ponytail') parts.push(flat('M108 66 C134 76 134 132 120 160 C114 136 112 104 100 84 Z', shade(hairC, -0.15), W));
  if (!hood && !t.hat && t.hair === 'bun') parts.push(flat('M66 36 A14 14 0 1 1 94 36 A14 14 0 1 1 66 36 Z', hairC, W));

  // Shoulders, neck, clothes.
  parts.push(cel('M8 204 C10 172 32 160 60 155 L100 155 C128 160 150 172 152 204 Z', cloth, { w: W, k: 6 }));
  parts.push(flat('M66 124 L66 160 Q80 166 94 160 L94 124 Z', shade(skin, -0.2), W));
  const outfit = suit === 'space' ? 'space' : t.outfit ?? 'coat';
  const dark = shade(cloth, -0.4);
  if (outfit === 'coat') parts.push(flat('M62 156 L80 186 L98 156 Z', shade(cloth, -0.55), W) + flat('M60 156 L80 190 L74 204 L52 204 L50 162 Z', shade(cloth, 0.1), W) + flat('M100 156 L80 190 L86 204 L108 204 L110 162 Z', shade(cloth, 0.1), W));
  if (outfit === 'suit') parts.push(flat('M64 156 L80 188 L96 156 Z', '#eeeae2', W) + flat('M77 160 L83 160 L85 186 L80 194 L75 186 Z', t.tie ?? '#9a2a2f', 2) + flat('M58 156 L80 192 L70 204 L50 204 L50 162 Z', dark, W) + flat('M102 156 L80 192 L90 204 L110 204 L110 162 Z', dark, W));
  if (outfit === 'hoodie') parts.push(flat('M48 162 C58 148 102 148 112 162 C100 176 60 176 48 162 Z', dark, W) + `<path d="M72 170 L70 190 M88 170 L90 190" stroke="#eee" stroke-width="2.2" stroke-linecap="round"/>`);
  if (outfit === 'turtleneck') parts.push(flat('M63 138 Q80 144 97 138 L99 163 Q80 170 61 163 Z', shade(cloth, 0.06), W) + `<path d="M63 147 Q80 153 97 147 M62 155 Q80 161 98 155" stroke="${INK}" stroke-width="1.4" fill="none" opacity=".5"/>`);
  if (outfit === 'panjabi') parts.push(`<path d="M70 156 L80 166 L90 156 M80 166 L80 204" stroke="${INK}" stroke-width="${W}" fill="none"/>` + [174, 184, 194].map(y => `<circle cx="80" cy="${y}" r="2.4" fill="#e8c15a" stroke="${INK}" stroke-width="1.2"/>`).join('') + flat('M66 156 Q80 152 94 156 L92 160 Q80 157 68 160 Z', shade(cloth, 0.2), 2));
  if (outfit === 'saree') parts.push(flat('M100 155 C120 158 136 170 142 204 L118 204 C114 186 100 170 70 160 Z', t.anchal ?? '#c23b3b', W) + `<path d="M104 160 C120 166 130 182 132 204" stroke="#e8c15a" stroke-width="3" fill="none"/>`);
  if (outfit === 'gamchha') parts.push(flat('M54 160 C66 152 94 152 106 160 L112 172 C96 162 64 162 48 172 Z', '#e8e2d4', W) + `<path d="M58 160 L66 170 M70 157 L78 168 M84 157 L90 167 M96 158 L102 168" stroke="#c23b3b" stroke-width="2.4"/>` + flat('M100 162 L112 200 L100 204 L92 170 Z', '#e8e2d4', W));
  if (outfit === 'space') parts.push(flat('M50 158 C60 146 100 146 110 158 L114 170 C100 160 60 160 46 170 Z', '#d3dce6', W) + flat('M70 178 L90 178 L90 188 L70 188 Z', '#1a2430', 2) + `<path d="M73 183 L87 183" stroke="${t.accent ?? '#3ee6ff'}" stroke-width="2"/>`);

  // Ears and face, inked with a hard cel shadow.
  parts.push(flat('M38 96 A6 10 0 1 1 50 96 A6 10 0 1 1 38 96 Z', shade(skin, -0.06), W) + flat('M110 96 A6 10 0 1 1 122 96 A6 10 0 1 1 110 96 Z', shade(skin, -0.2), W));
  parts.push(cel(face, skin, { w: W, k: 5 }));
  if (t.facial === 'stubble') parts.push(`<path d="M47 106 C49 130 62 143 80 143 C98 143 111 130 113 106 C108 121 98 128 80 128 C62 128 52 121 47 106 Z" fill="${hairC}" opacity=".3"/>`);
  if (old) parts.push(`<path d="M67 66 Q80 62 93 66 M69 71 Q80 68 91 71 M64 117 Q60 126 66 132 M96 117 Q100 126 94 132" stroke="${line}" stroke-opacity=".6" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  parts.push(`<path d="M58 108 l4 -3 M63 109 l4 -3 M93 108 l4 -3 M98 109 l4 -3" stroke="#e07a80" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`);

  // Big inked eyes, brows, nose, mouth.
  // Natural eyes: almond whites, a small iris, a thin lid line. No anime sparkle.
  for (const cx of [66, 94]) {
    parts.push(`<path d="M${cx - 7.5} 95 Q${cx} 89.5 ${cx + 7.5} 95 Q${cx} 99.5 ${cx - 7.5} 95 Z" fill="#f4efe6" stroke="${INK}" stroke-width="1.2"/>`);
    parts.push(`<circle cx="${cx}" cy="94.6" r="3.1" fill="${eyeC}"/><circle cx="${cx}" cy="94.6" r="1.4" fill="#0d0a08"/><circle cx="${cx + 1}" cy="93.6" r=".6" fill="#fff" opacity=".8"/>`);
    parts.push(`<path d="M${cx - 8} 94.6 Q${cx} 88.6 ${cx + 8} 94.6" stroke="${INK}" stroke-width="${old ? 1.6 : 2}" fill="none" stroke-linecap="round"/>`);
    if (old || t.mouth === 'frown') parts.push(`<path d="M${cx - 6} 98.6 Q${cx} 100.6 ${cx + 6} 98.6" stroke="${line}" stroke-opacity=".55" stroke-width="1" fill="none"/>`);
  }
  const bw = t.brows === 'thick' ? 4.4 : 2.6;
  parts.push(`<path d="M57 81 Q66 76 75 80 M85 80 Q94 76 103 81" stroke="${browC}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`);
  parts.push(`<path d="M81 103 l-2.4 6" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`);
  parts.push(`<path d="${MOUTHS[t.mouth ?? 'flat']}" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);

  // Facial hair.
  if (t.facial === 'beard') parts.push(cel('M44 100 C46 130 60 151 80 151 C100 151 114 130 116 100 C112 116 104 124 97 126 C92 131 86 133 80 133 C74 133 68 131 63 126 C56 124 48 116 44 100 Z', hairC, { w: W, k: 3 }));
  if (t.facial === 'goatee') parts.push(flat('M73 128 C75 142 85 142 87 128 C84 131 76 131 73 128 Z', hairC, W));
  if (['beard', 'mustache', 'goatee'].includes(t.facial)) parts.push(flat('M67 118 C73 112 79 114 80 116 C81 114 87 112 93 118 C87 120.5 82 120 80 119 C78 120 73 120.5 67 118 Z', hairC, 2));

  if (t.scar) parts.push(`<path d="M57 78 L70 110" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M57 78 L70 110" stroke="#d26a6a" stroke-width="2.4" stroke-linecap="round"/><path d="M59 86 L66 83 M62 94 L69 91 M65 102 L72 99" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`);

  // Hair in front.
  if (!hood) {
    if (t.hair === 'curly') parts.push(curly(hairC).replace(/fill="([^"]+)"\/>/g, `fill="$1" stroke="${INK}" stroke-width="${W}"/>`));
    else if (t.hair === 'mohawk') parts.push(`<path d="${HAIR_FRONT.buzz}" fill="${hairC}" opacity=".4"/>${t.hat ? '' : flat(HAIR_FRONT.mohawk, hairC, W)}`);
    else if (t.hair === 'buzz') parts.push(`<path d="${HAIR_FRONT.buzz}" fill="${hairC}" opacity=".75"/>`);
    else if (t.hair === 'bald') parts.push(`<path d="M64 58 Q72 52 82 53" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>${old ? flat('M44 92 C44 80 48 74 52 72 L50 96 Z', hairC, 2) + flat('M116 92 C116 80 112 74 108 72 L110 96 Z', hairC, 2) : ''}`);
    else if (HAIR_FRONT[t.hair]) parts.push(cel(HAIR_FRONT[t.hair], hairC, { w: W, k: 4, shadow: shade(hairC, -0.35) }) + `<path d="M58 54 Q68 47 80 47" stroke="#fff" stroke-opacity=".35" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
    if (t.hair === 'long') parts.push(flat('M44 92 L40 172 C46 177 54 175 58 169 L51 104 Z', hairC, W) + flat('M116 92 L120 172 C114 177 106 175 102 169 L109 104 Z', hairC, W));
  }
  if (hood) parts.push(flat('M40 112 C34 60 56 40 80 40 C104 40 126 60 120 112 C120 74 104 52 80 52 C56 52 40 74 40 112 Z', shade(cloth, 0.12), W));

  if (t.glasses) {
    const lens = t.glasses === 'round'
      ? [66, 94].map(cx => `<circle cx="${cx}" cy="95" r="10.5" fill="#cfe2ff" fill-opacity=".2" stroke="${INK}" stroke-width="2.6"/>`).join('')
      : [66, 94].map(cx => `<rect x="${cx - 11.5}" y="87.5" width="23" height="15" rx="3" fill="#cfe2ff" fill-opacity=".2" stroke="${INK}" stroke-width="2.8"/>`).join('');
    parts.push(`${lens}<path d="M76.5 94 Q80 91 83.5 94 M55.5 93 L45 91 M104.5 93 L115 91" stroke="${INK}" stroke-width="2.4" fill="none"/>`);
  }
  if (t.earring) parts.push(`<circle cx="43" cy="109" r="3.4" fill="none" stroke="${INK}" stroke-width="3.6"/><circle cx="43" cy="109" r="3.4" fill="none" stroke="#f0c75a" stroke-width="1.8"/>`);

  const hatC = t.hatColor ?? '#2a2320';
  if (t.hat === 'fedora') parts.push(cel('M50 66 C49 40 62 28 80 28 C98 28 111 40 110 66 Z', hatC, { w: W, k: 4 }) + flat('M50 56 L110 56 L110 65 L50 65 Z', '#8a2a2a', 2) + flat('M30 67 C30 61 130 61 130 67 C130 73 30 73 30 67 Z', shade(hatC, -0.1), W));
  if (t.hat === 'beanie') parts.push(cel('M42 82 C40 46 58 30 80 30 C102 30 120 46 118 82 Z', hatC, { w: W, k: 4 }) + flat('M40 70 L120 70 L120 84 L40 84 Z', shade(hatC, 0.15), W) + [52, 64, 76, 88, 100, 112].map(x => `<line x1="${x}" x2="${x}" y1="73" y2="81" stroke="${INK}" stroke-opacity=".45" stroke-width="1.4"/>`).join(''));
  if (t.hat === 'cap') parts.push(cel('M44 78 C44 46 60 34 80 34 C100 34 116 46 116 78 Z', hatC, { w: W, k: 4 }) + flat('M40 77 Q80 66 120 77 Q118 86 80 83 Q42 86 40 77 Z', shade(hatC, -0.3), W));
  if (t.hat === 'headwrap') parts.push(flat('M42 78 C38 44 58 30 80 30 C102 30 122 44 118 78 C106 68 54 68 42 78 Z', '#e8e2d4', W) + `<path d="M50 70 L58 40 M64 64 L72 34 M80 62 L86 32 M96 64 L100 36 M110 70 L112 46" stroke="#c23b3b" stroke-width="3"/>` + flat('M110 44 L130 34 L126 50 L136 58 L114 58 Z', '#e8e2d4', W));

  if (suit === 'space') parts.push(`<ellipse cx="80" cy="96" rx="60" ry="68" fill="#9fdcff" fill-opacity=".08" stroke="${INK}" stroke-width="3"/><ellipse cx="80" cy="96" rx="57" ry="65" fill="none" stroke="#e6f3ff" stroke-width="2.4" stroke-opacity=".7"/><path d="M38 64 Q48 44 66 36" stroke="#fff" stroke-opacity=".7" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);

  return svg('0 0 160 200', parts.join(''), { cls: 'portrait', label });
}

// The questions SHONAKTO can ask, each tied to a trait the drawing shows exactly.
export const QUESTIONS = [
  { id: 'glasses', ask: 'Do they wear glasses?', test: t => Boolean(t.glasses) },
  { id: 'hat', ask: 'Are they wearing a hat or hood?', test: t => Boolean(t.hat) },
  { id: 'facial', ask: 'Do they have facial hair?', test: t => Boolean(t.facial) },
  { id: 'scar', ask: 'Do they have a scar?', test: t => Boolean(t.scar) },
  { id: 'earring', ask: 'Do they wear an earring?', test: t => Boolean(t.earring) },
  { id: 'old', ask: 'Are they old?', test: t => t.age === 'old' },
  { id: 'bald', ask: 'Are they bald?', test: t => t.hair === 'bald' && !t.hat },
  { id: 'longhair', ask: 'Do they have long hair?', test: t => ['long', 'ponytail'].includes(t.hair) && t.hat !== 'hood' },
  { id: 'smile', ask: 'Are they smiling?', test: t => t.mouth === 'smile' },
  ...Object.keys(HAIR).map(c => ({ id: `hair-${c}`, ask: `Is their hair ${c}?`, test: t => t.hairColor === c && t.hair !== 'bald' && t.hat !== 'hood' })),
  ...Object.keys(EYES).map(c => ({ id: `eyes-${c}`, ask: `Are their eyes ${c}?`, test: t => t.eyes === c })),
];

// A deterministic cast of distinct people: no two share every answer.
export function cast(n, seed = 1) {
  const rng = seeded(seed);
  const pick = list => list[Math.floor(rng() * list.length)];
  const out = [];
  const seen = new Set();
  const used = new Set();
  let guard = 0;
  while (out.length < n && guard++ < 5000) {
    const old = rng() < 0.25;
    // Who they are comes first, so looks and name always agree.
    const sex = out.length % 2 === 0 ? (rng() < 0.5 ? 'm' : 'f') : out.at(-1).sex === 'm' ? 'f' : 'm';
    const man = sex === 'm';
    const t = {
      sex,
      skin: Math.floor(rng() * SKIN.length),
      face: man ? pick(['oval', 'square', 'long', 'round']) : pick(['oval', 'round', 'long']),
      hair: man ? pick(['short', 'sidepart', 'buzz', 'mohawk', 'curly', 'bald', 'short']) : pick(['long', 'long', 'bun', 'ponytail', 'curly', 'sidepart']),
      hairColor: old ? (rng() < 0.7 ? 'grey' : pick(['black', 'brown'])) : pick(['black', 'black', 'brown', 'brown', 'blonde', 'red']),
      eyes: pick(['brown', 'brown', 'blue', 'green']),
      brows: man ? (rng() < 0.6 ? 'thick' : 'thin') : (rng() < 0.2 ? 'thick' : 'thin'),
      facial: man && rng() < 0.55 ? pick(['beard', 'mustache', 'goatee', 'stubble']) : null,
      glasses: rng() < 0.3 ? pick(['round', 'square']) : null,
      hat: rng() < 0.28 ? (man ? pick(['fedora', 'beanie', 'cap', 'hood', 'headwrap']) : pick(['beanie', 'hood', 'cap'])) : null,
      scar: rng() < 0.18,
      earring: man ? rng() < 0.12 : rng() < 0.6,
      outfit: man ? pick(['coat', 'suit', 'hoodie', 'turtleneck', 'panjabi', 'panjabi', 'gamchha']) : pick(['saree', 'saree', 'coat', 'hoodie', 'turtleneck']),
      outfitColor: pick(OUTFIT),
      mouth: pick(['smile', 'flat', 'smirk', 'frown']),
      age: old ? 'old' : 'young',
      bg: pick(['#4a5a78', '#5a4a6e', '#6e5048', '#3f6458', '#6a6248']),
    };
    if (t.hat === 'hood') t.outfit = 'coat';
    const key = QUESTIONS.map(q => (q.test(t) ? 1 : 0)).join('');
    if (seen.has(key)) continue;
    seen.add(key);
    const names = (man ? MALE_NAMES : FEMALE_NAMES).filter(x => !used.has(x));
    t.name = names[Math.floor(rng() * names.length)] ?? (man ? 'Babu' : 'Moni');
    used.add(t.name);
    out.push(t);
  }
  return out;
}
