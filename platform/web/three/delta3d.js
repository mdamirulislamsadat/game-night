// SONARGAON's board in 3D: the Bengal delta as a painted toy diorama.
// Hex fields with paddy, jute, fish ponds, brick kilns, tea gardens and the
// Sundarbans; a ring of river ghats; country boats; tin-roof villages.
// build(stage, state) returns handles a game or lesson can animate.
// Created by S.A.D.A.T.
import { THREE, toon, unique, mesh, box, cyl, cone, ball, group, textTexture, label3d } from './toy.js';
import { HEXES, ROUTE, FIELDS, defaultFields } from '../art/delta.js';

export const R = 1.15;          // hex radius
export const TOP = 0.42;         // field height above the water
const SQ3 = Math.sqrt(3);

export const hexPos = ([q, r]) => new THREE.Vector3(R * SQ3 * (q + r / 2), 0, R * 1.5 * r);
export const cornerPos = (c, k) => { const a = (Math.PI / 180) * (60 * k - 90); return new THREE.Vector3(c.x + R * Math.cos(a), TOP, c.z + R * Math.sin(a)); };

const COLORS = {
  paddy: { top: 0x93d35c, side: 0x5a8f34 }, jute: { top: 0xd6b84c, side: 0x9a7a22 }, fish: { top: 0xdcc58e, side: 0x9a7a4a },
  kiln: { top: 0xdb7b4b, side: 0x8f3f22 }, tea: { top: 0x46a06a, side: 0x2a6a44 }, mangrove: { top: 0x2f6a4a, side: 0x1d4a32 },
};
export const RES_COLOR = { Rice: 0xbfe88a, Jute: 0xffd36b, Fish: 0x7fd8ff, Bricks: 0xff9a6a, Tea: 0x6fe0a0 };

const rand = (() => { let s = 7; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();
const noOutline = { outline: false };

// --- Little people ---------------------------------------------------------
export function villager({ shirt = 0xf2efe6, lower = 0x3a5fa8, skin = 0xb07a52, hat = 'matla', basket = false } = {}) {
  const g = group(
    cyl(0.075, 0.09, 0.13, lower, { y: 0.065 }),
    cyl(0.06, 0.08, 0.17, shirt, { y: 0.2 }),
    ball(0.07, skin, { y: 0.34 }),
  );
  if (hat === 'matla') g.add(cone(0.17, 0.08, 0xe2c272, { y: 0.41, seg: 16 }));
  if (basket) g.add(cone(0.08, 0.14, 0xc8a060, { x: 0, y: 0.26, z: -0.09, rx: Math.PI, seg: 10 }));
  return g;
}

// --- Fields ----------------------------------------------------------------
export function decorate(kind, g, anim) {
  const y = TOP;
  if (kind === 'paddy') {
    for (let i = -2; i <= 2; i++) {
      const z = i * 0.3, len = Math.min(1.7, (R - Math.abs(z)) * 2.1);
      g.add(box(len, 0.02, 0.1, 0x86d4c8, { y: y + 0.01, z, ...noOutline, shadow: false }));
      for (let x = -len / 2 + 0.12; x < len / 2 - 0.05; x += 0.16) g.add(cone(0.035, 0.15, 0x3c8a26, { x, y: y + 0.075, z: z + 0.12, ...noOutline, seg: 5 }));
    }
    const f = villager({ lower: 0x2f6fb8 });
    f.position.set(0.32, y, 0.32);
    g.add(f);
    anim.push(t => { f.rotation.x = Math.sin(t * 1.6) * 0.25; });
  }
  if (kind === 'jute') {
    for (let i = 0; i < 30; i++) {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 0.62, h = 0.45 + rand() * 0.25;
      const x = Math.cos(a) * r - 0.15, z = Math.sin(a) * r;
      g.add(cyl(0.016, 0.02, h, 0x5f8f2a, { x, y: y + h / 2, z, seg: 5, ...noOutline }));
      g.add(cone(0.06, 0.12, 0x6fae32, { x, y: y + h + 0.04, z, seg: 5, ...noOutline }));
    }
    for (const x of [0.38, 0.78]) g.add(cyl(0.025, 0.025, 0.55, 0xc8a060, { x, y: y + 0.27, z: 0.35 }));
    g.add(cyl(0.02, 0.02, 0.48, 0xc8a060, { x: 0.58, y: y + 0.52, z: 0.35, rz: Math.PI / 2 }));
    for (let i = 0; i < 6; i++) g.add(box(0.04, 0.3, 0.025, 0xf3d27a, { x: 0.43 + i * 0.065, y: y + 0.36, z: 0.35, ...noOutline }));
  }
  if (kind === 'fish') {
    g.add(cyl(R * 0.72, R * 0.72, 0.03, 0x3fb3dc, { y: y + 0.01, seg: 6, ry: 0 }));
    for (const [x, z] of [[-0.35, 0.2], [0.3, -0.3], [-0.1, -0.45]]) g.add(cyl(0.09, 0.09, 0.012, 0x4fa85a, { x, y: y + 0.03, z, ...noOutline }));
    const fish = group(ball(0.07, 0xff9a3a, { s: [1.6, 0.75, 0.7] }), cone(0.06, 0.1, 0xff9a3a, { x: -0.14, rz: Math.PI / 2, seg: 4 }));
    g.add(fish);
    anim.push(t => {
      const k = (t % 3.2) / 1.1;
      fish.visible = k < 1;
      if (k < 1) { fish.position.set(-0.3 + k * 0.6, y + Math.sin(Math.PI * k) * 0.45, 0.05); fish.rotation.z = (0.5 - k) * 2.2; }
    });
    g.add(cyl(0.02, 0.02, 0.6, 0xc8a060, { x: 0.62, y: y + 0.3, z: 0.25 }));
    g.add(cone(0.16, 0.22, 0xe8e2d4, { x: 0.62, y: y + 0.5, z: 0.25, rx: Math.PI, opacity: 0.6, seg: 8 }));
  }
  if (kind === 'kiln') {
    g.add(box(0.85, 0.26, 0.55, 0xb8532f, { x: -0.1, y: y + 0.13, z: 0.05 }));
    g.add(cyl(0.12, 0.17, 1.15, 0xa3442a, { x: -0.1, y: y + 0.58, z: 0.05 }));
    for (const h of [0.55, 0.95]) g.add(cyl(0.18, 0.18, 0.05, 0x6a2a18, { x: -0.1, y: y + h, z: 0.05, ...noOutline }));
    for (const [sx, sz] of [[0.48, 0.3], [0.48, -0.25], [0.15, 0.55]]) {
      for (let l = 0; l < 3; l++) for (let i = 0; i < 3; i++) g.add(box(0.12, 0.055, 0.06, 0xe08a5c, { x: sx + (i - 1) * 0.07 * (l % 2 ? 1 : 0), y: y + 0.03 + l * 0.058, z: sz + (i - 1) * 0.07 * (l % 2 ? 0 : 1), ry: l % 2 ? 0 : Math.PI / 2, ...noOutline }));
    }
    const puffs = [0, 1, 2, 3].map(i => { const p = ball(0.13, 0xece6de, { opacity: 0.92 }); g.add(p); return { p, o: i / 4 }; });
    anim.push(t => puffs.forEach(({ p, o }) => {
      const k = (t * 0.35 + o) % 1;
      p.position.set(-0.1 + k * 0.35, y + 1.2 + k * 1.1, 0.05 - k * 0.15);
      p.scale.setScalar(0.6 + k * 1.3);
      p.material.opacity = 0.95 * (1 - k);
    }));
    puffs.forEach(({ p }) => { p.material = p.material.clone(); p.material.userData = { outlineParameters: { thickness: 0.003, color: [0.114, 0.09, 0.133], alpha: 0.5, visible: true } }; });
  }
  if (kind === 'tea') {
    for (const [z, n, lift] of [[-0.48, 4, 0.0], [-0.1, 6, 0.06], [0.3, 6, 0.12]]) {
      g.add(box(R * 1.5 - Math.abs(z) * 0.6, lift + 0.02, 0.28, 0x3a8a5a, { y: y + lift / 2, z, ...noOutline }));
      for (let i = 0; i < n; i++) g.add(ball(0.12, 0x5cc27e, { x: (i - (n - 1) / 2) * 0.24, y: y + lift + 0.08, z, s: [1, 0.72, 1], seg: 9 }));
    }
    g.add(cyl(0.035, 0.04, 0.6, 0x6a4a30, { x: 0.55, y: y + 0.3, z: 0.55 }));
    g.add(ball(0.28, 0x2f7a4a, { x: 0.55, y: y + 0.66, z: 0.55, s: [1, 0.55, 1] }));
    const picker = villager({ shirt: 0xe0558a, lower: 0xe0558a, skin: 0x8a5a3a, hat: null, basket: true });
    picker.position.set(-0.45, y + 0.12, 0.55);
    g.add(picker);
    anim.push(t => { picker.rotation.y = Math.sin(t * 0.8) * 0.6; });
  }
  if (kind === 'mangrove') {
    for (const [x, z, w] of [[-0.6, 0.1, 0.9], [0.3, -0.5, 0.7], [0.4, 0.45, 0.8]]) g.add(box(w, 0.02, 0.12, 0x2f6f9a, { x, y: y + 0.01, z, ry: rand(), ...noOutline }));
    for (const [x, z, s] of [[-0.45, -0.4, 1], [0.5, -0.1, 0.85], [-0.55, 0.45, 0.9], [0.1, 0.6, 0.8], [0.05, -0.7, 0.75]]) {
      const tree = group(cyl(0.04, 0.05, 0.5, 0x5a4030, { y: 0.35 }));
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; tree.add(cyl(0.015, 0.015, 0.32, 0x5a4030, { x: Math.cos(a) * 0.09, y: 0.12, z: Math.sin(a) * 0.09, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5, seg: 4, ...noOutline })); }
      tree.add(ball(0.26, 0x3f8a52, { y: 0.66, s: [1, 0.7, 1], seg: 10 }), ball(0.2, 0x2f7a46, { x: 0.14, y: 0.74, z: 0.05, s: [1, 0.7, 1], seg: 10 }), ball(0.18, 0x4f9a5e, { x: -0.12, y: 0.78, z: -0.06, s: [1, 0.7, 1], seg: 10 }));
      tree.position.set(x, y, z); tree.scale.setScalar(s);
      g.add(tree);
    }
  }
}

export function tiger() {
  const orange = 0xf08a24;
  const body = ball(0.22, orange, { s: [1.65, 0.85, 0.9], y: 0.22 });
  const stripes = [-0.18, -0.05, 0.08, 0.2].map(x => box(0.04, 0.2, 0.36, 0x1d1722, { x, y: 0.26, ...noOutline }));
  const head = group(ball(0.16, orange, { s: [1, 0.95, 1] }), cone(0.05, 0.08, orange, { x: -0.07, y: 0.14, seg: 4 }), cone(0.05, 0.08, orange, { x: 0.07, y: 0.14, seg: 4 }), ball(0.08, 0xfff0d8, { y: -0.05, z: 0.1, s: [1.2, 0.8, 0.8], ...noOutline }), ball(0.022, 0x1d1722, { x: -0.06, y: 0.04, z: 0.14, ...noOutline }), ball(0.022, 0x1d1722, { x: 0.06, y: 0.04, z: 0.14, ...noOutline }));
  head.position.set(0, 0.38, 0.34);
  const tail = cyl(0.03, 0.025, 0.42, orange, { x: 0, y: 0.32, z: -0.42, rx: -0.9 });
  const legs = [[-0.2, 0.15], [0.2, 0.15], [-0.2, -0.15], [0.2, -0.15]].map(([x, z]) => cyl(0.05, 0.05, 0.16, orange, { x: z, y: 0.08, z: x }));
  const t = group(body, ...stripes.map(s => { s.rotation.y = Math.PI / 2; return s; }), head, tail, ...legs);
  t.userData = { head, tail };
  return t;
}

// A painted Bengali country boat with a patchwork sail and a bamboo canopy.
export function nouka(color) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.62, 0.24);
  shape.quadraticCurveTo(-0.45, -0.07, 0, -0.07);
  shape.quadraticCurveTo(0.45, -0.07, 0.64, 0.26);
  shape.lineTo(0.52, 0.22);
  shape.quadraticCurveTo(0, 0.06, -0.5, 0.2);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 10 });
  geo.translate(0, 0, -0.14);
  const hull = mesh(geo, toon(color));
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d');
  const patches = ['#e8574a', '#f0c24a', '#3d8bff', '#3ddc97', '#f6ecd2', '#b18cff'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = patches[(i * 3 + j * 5 + color) % patches.length]; x.fillRect(i * 16, j * 16, 16, 16); }
  x.strokeStyle = '#1d1722'; x.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 64); x.moveTo(0, i * 16); x.lineTo(64, i * 16); x.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
  const sail = mesh(new THREE.BoxGeometry(0.42, 0.5, 0.012), toon(0xffffff, { map: tex }), { x: 0.08, y: 0.62, z: 0, ry: 0.15 });
  const mast = cyl(0.018, 0.018, 0.72, 0x7a5a3a, { x: 0.08, y: 0.46 });
  const canopy = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 12, 1, true, 0, Math.PI), toon(0xd9b46a, { side: THREE.DoubleSide }), { x: -0.28, y: 0.2, rx: 0, rz: Math.PI / 2, ry: Math.PI / 2 });
  return group(hull, mast, sail, canopy);
}

export function hut(color, { city = false, wall = false } = {}) {
  const w = city ? 0.46 : 0.34, h = city ? 0.36 : 0.24, d = city ? 0.36 : 0.28;
  const g = group(
    box(w, h, d, 0xe2c69a, { y: h / 2 }),
    box(0.08, 0.13, 0.02, 0x3a2a22, { y: 0.065, z: d / 2 + 0.005, ...noOutline }),
    box(w * 0.78, w * 0.78, d + 0.12, color, { y: h, rz: Math.PI / 4, s: [1, 1, 1] }),
  );
  if (city) g.add(cyl(0.012, 0.012, 0.5, 0x5a4030, { x: w / 2 - 0.05, y: h + 0.45, z: 0 }), box(0.18, 0.11, 0.01, color, { x: w / 2 + 0.04, y: h + 0.62, z: 0, ...noOutline }));
  if (wall) for (let i = -2; i <= 2; i++) g.add(box(0.2, 0.16, 0.1, 0xc8603a, { x: i * 0.21, y: 0.08, z: d / 2 + 0.22 }));
  return g;
}

// A die with pips painted on canvas.
export function die(color = '#fff6e6', pip = '#1d1722') {
  const face = n => {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = color; g.fillRect(0, 0, 96, 96);
    g.fillStyle = pip;
    const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
    for (const [i, j] of P) { g.beginPath(); g.arc(24 + i * 24, 24 + j * 24, 9, 0, Math.PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return toon(0xffffff, { map: t });
  };
  // +x, -x, +y, -y, +z, -z
  return mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), [face(3), face(4), face(1), face(6), face(2), face(5)]);
}
export const DIE_UP = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0] };

export function numberToken(n) {
  const hot = n === 6 || n === 8;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = hot ? '#c0262c' : '#1d1722';
  g.font = '64px "DotGothic16", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 64, 56);
  g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeText(String(n), 64, 56);
  const pips = 6 - Math.abs(7 - n);
  for (let i = 0; i < pips; i++) g.fillRect(64 + (i - (pips - 1) / 2) * 12 - 3, 94, 6, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const side = toon(0xf6ecd2);
  return mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 24), [side, toon(0xffffff, { map: t }), side]);
}

function dock(sp, angle) {
  const g = group();
  g.add(box(1.0, 0.07, 0.48, 0xb98a5a, { y: 0.16 }));
  for (let i = -1; i <= 1; i++) g.add(box(0.02, 0.075, 0.48, 0x8a6a4a, { x: i * 0.25, y: 0.165, ...noOutline }));
  for (const [x, z] of [[-0.42, -0.18], [0.42, -0.18], [-0.42, 0.18], [0.42, 0.18]]) g.add(cyl(0.03, 0.03, 0.34, 0x6a4a30, { x, y: 0.0, z, seg: 6 }));
  const post = (h, c = 0x6a4a30) => cyl(0.025, 0.025, h, c, { x: 0.32, y: 0.2 + h / 2, z: -0.12, seg: 6 });
  if (sp.k === 'port') { g.add(post(0.7)); g.userData.flag = box(0.28, 0.18, 0.015, 0xf6ecd2, { x: 0.47, y: 0.8, z: -0.12 }); g.add(g.userData.flag); }
  if (sp.k === 'signal') { g.add(post(0.9)); g.add(cone(0.1, 0.32, 0xe8483b, { x: 0.47, y: 0.96, z: -0.12, rz: -Math.PI / 2, seg: 3 })); }
  if (sp.k === 'omen') { g.add(post(0.55)); g.add(box(0.14, 0.18, 0.14, 0xb18cff, { x: 0.32, y: 0.84, z: -0.12, emissive: 0x3a2060 })); }
  if (sp.k === 'pirate') { g.add(post(0.8, 0x2a2a2a)); g.add(box(0.3, 0.2, 0.015, 0x1d1722, { x: 0.48, y: 0.88, z: -0.12 })); g.add(ball(0.04, 0xf6ecd2, { x: 0.48, y: 0.89, z: -0.11, ...noOutline })); }
  if (sp.k === 'market') { g.add(box(0.42, 0.2, 0.3, 0x8a6a4a, { x: 0.1, y: 0.3 })); g.add(box(0.5, 0.05, 0.38, 0x3ddc97, { x: 0.1, y: 0.48, rz: 0.12 })); for (const [x, c] of [[-0.02, 0xff9a3a], [0.12, 0xf0c24a], [0.24, 0xe8574a]]) g.add(ball(0.05, c, { x, y: 0.43, z: 0.1, ...noOutline })); }
  if (sp.k === 'start') { for (const x of [-0.38, 0.38]) g.add(cyl(0.04, 0.04, 0.8, 0xe8c15a, { x, y: 0.6 })); g.add(box(0.9, 0.1, 0.1, 0xe8c15a, { y: 1.0 })); }
  g.rotation.y = -angle + Math.PI / 2;
  return g;
}

/**
 * build(stage, { fields, huts: [{hex, corner, color, owner, city, wall}], boats: [{at, color, owner}], tiger: hexIndex })
 */
export function build(st, state = {}) {
  const fields = state.fields ?? defaultFields(5);
  const anim = [];
  const root = group();
  st.scene.add(root);

  // The board: a round painted sea on a thick base.
  root.add(cyl(9.9, 10.1, 0.5, 0x1f5f7a, { y: -0.3, seg: 64 }));
  root.add(cyl(9.7, 9.7, 0.06, 0x3fa3c8, { y: -0.02, seg: 64 }));
  for (let i = 0; i < 4; i++) root.add(mesh(new THREE.RingGeometry(9.1 - i * 0.02, 9.14 - i * 0.02, 64), toon(0xf6ecd2, { outline: false }), { y: 0.02 + i * 0.001, rx: -Math.PI / 2, shadow: false }));
  const ripples = [];
  for (let i = 0; i < 14; i++) {
    const r = mesh(new THREE.RingGeometry(0.28, 0.33, 24), new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.6 }), { y: 0.03, rx: -Math.PI / 2, shadow: false });
    const a = rand() * Math.PI * 2, d = 5 + rand() * 3.6;
    r.position.x = Math.cos(a) * d; r.position.z = Math.sin(a) * d;
    r.userData.o = rand();
    root.add(r); ripples.push(r);
  }
  anim.push(t => ripples.forEach(r => { const k = (t * 0.25 + r.userData.o) % 1; r.scale.setScalar(0.6 + k * 1.8); r.material.opacity = 0.65 * (1 - k); }));

  // Fields.
  const tiles = HEXES.map((h, i) => {
    const c = hexPos(h);
    const f = fields[i];
    const col = COLORS[f.kind];
    const top = unique(col.top), side = toon(col.side);
    const prism = mesh(new THREE.CylinderGeometry(R * 0.96, R * 1.0, TOP + 0.12, 6), [side, top, side], { x: c.x, y: (TOP - 0.12) / 2, z: c.z });
    root.add(prism);
    const deco = group();
    deco.position.set(c.x, 0, c.z);
    decorate(f.kind, deco, anim);
    root.add(deco);
    let token = null;
    if (f.n) { token = numberToken(f.n); token.position.set(c.x, TOP + 0.04, c.z + R * 0.5); root.add(token); }
    return { i, c, n: f.n, kind: f.kind, res: FIELDS[f.kind].res, top, prism, deco, token };
  });

  // Route of river ghats.
  const docks = ROUTE.map((sp, i) => {
    const a = Math.PI / 2 + (i / ROUTE.length) * Math.PI * 2;
    const p = new THREE.Vector3(Math.cos(a) * 7.4, 0, Math.sin(a) * 7.1);
    const d = dock(sp, a);
    d.position.copy(p);
    if (state.portColors?.[i] != null) d.add(box(1.0, 0.09, 0.1, state.portColors[i], { y: 0.17, z: 0.26 }));
    root.add(d);
    if (sp.k === 'port' || sp.k === 'start') {
      const lab = label3d(sp.name.toUpperCase(), { scale: 0.62, bg: sp.k === 'start' ? '#ffd36b' : '#f6ecd2' });
      lab.position.set(p.x, 1.35, p.z);
      root.add(lab);
    }
    return { ...sp, i, p, a, group: d };
  });

  // Tiger in the Sundarbans.
  const tig = tiger();
  const tigerHome = tiles[state.tiger ?? 0].c;
  tig.position.set(tigerHome.x + 0.15, TOP, tigerHome.z + 0.05);
  root.add(tig);
  anim.push(t => { tig.userData.head.rotation.y = Math.sin(t * 0.7) * 0.5; tig.userData.tail.rotation.z = Math.sin(t * 2.2) * 0.4; });

  // Villages.
  const huts = (state.huts ?? []).map(h => {
    const p = cornerPos(tiles[h.hex].c, h.corner);
    const m = hut(h.color, h);
    m.position.copy(p);
    m.lookAt(p.x * 2, p.y, p.z * 2);
    root.add(m);
    return { ...h, p, mesh: m };
  });

  // Boats.
  const boats = (state.boats ?? []).map(b => {
    const m = nouka(b.color);
    const d = docks[b.at];
    m.position.set(d.p.x * 1.12, 0.02, d.p.z * 1.12);
    m.rotation.y = -d.a;
    root.add(m);
    const o = { ...b, mesh: m };
    anim.push(t => { m.position.y = 0.04 + Math.sin(t * 1.8 + b.at) * 0.03; m.rotation.z = Math.sin(t * 1.3 + b.at) * 0.05; });
    return o;
  });

  st.onTick(t => anim.forEach(f => f(t)));

  // A warehouse beside a port: a little godown with the owner's roof.
  const addWarehouse = (i, color) => {
    const d = docks[i];
    const w = group(box(0.5, 0.3, 0.36, 0xd9c29a, { y: 0.15 }), box(0.56, 0.05, 0.42, color, { y: 0.33 }), box(0.16, 0.18, 0.02, 0x3a2a22, { y: 0.09, z: 0.19, outline: false }));
    w.position.set(d.p.x * 0.9, 0.06, d.p.z * 0.9);
    w.rotation.y = -d.a + Math.PI / 2;
    root.add(w);
    return w;
  };
  // Glowing rings on corners where a village may be built.
  const markers = [];
  const addMarker = (p, data) => {
    const m = mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 24), toon(0xfff3b0, { emissive: 0x6a5a10 }), { x: p.x, y: p.y + 0.05, z: p.z, rx: Math.PI / 2, shadow: false });
    m.userData = { ...data, marker: true };
    root.add(m);
    markers.push(m);
    return m;
  };
  anim.push(t => markers.forEach((m, k) => { m.scale.setScalar(1 + Math.sin(t * 4 + k) * 0.15); m.position.y = TOP + 0.08 + Math.sin(t * 3 + k) * 0.04; }));
  const clearMarkers = () => { markers.forEach(m => root.remove(m)); markers.length = 0; };
  return { root, tiles, docks, huts, boats, tiger: tig, anim, addWarehouse, addMarker, clearMarkers, markers };
}

// Which fields touch a corner (for payouts and the coast).
export function touching(tiles, p) {
  return tiles.filter(t => [0, 1, 2, 3, 4, 5].some(k => cornerPos(t.c, k).distanceTo(p) < 0.05));
}
