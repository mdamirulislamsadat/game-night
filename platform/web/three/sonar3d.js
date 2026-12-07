// SONARGAON's board in 3D: a round board of water inside a carved wooden rim.
// The island of 19 fields (rice, cows, timber, bricks, gems and the Sundarbans)
// sits in the middle; the 40-square river road circles it. Every square is
// printed like a board-game card: a big Bangla name, its price, and an inked
// symbol, so nothing ever covers the writing. The four corners jut out as
// piers carrying the only big models: the Sadarghat launch, the Thana, the
// ferry and the police checkpost. Number tokens float over the fields and
// always face you. buildSonargaon(stage, state) draws it; update(state)
// redraws only what moves. Board data: sonar-data.js. Created by S.A.D.A.T.
import { THREE, toon, unique, mesh, box, cyl, cone, ball, group } from './toy.js';
import { R, TOP, hexPos, cornerPos, decorate, tiger, nouka, hut, die } from './delta3d.js';
import { FIELD, LAYOUT, HEX19, RIVER, RING, VERTS, EDGES, SUNDARBANS, BN } from './sonar-data.js';

export { FIELD, LAYOUT, HEX19, RIVER, RING };

const no = { outline: false };
const rand = (() => { let s = 11; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();
const INKC = '#1d1722';

// The round board.
const WATER = 10.0;        // water radius
const RC = 7.6;            // centre line of the river road
const DEPTH = 1.7;         // a square, inner edge to outer edge
const WIDTH = (2 * Math.PI * RC) / 40 - 0.08;
const BOATS = RC - DEPTH / 2 - 0.42;   // boats sail just inside the road
const JETTY = RC + DEPTH / 2 + 0.42;   // godowns stand on jetties just outside
const A0 = Math.atan2(15, 12);         // Sadarghat faces the default camera
const angle = i => A0 + (i * 2 * Math.PI) / 40;
const at = (i, r) => [Math.cos(angle(i)) * r, Math.sin(angle(i)) * r];
const facing = i => Math.PI / 2 - angle(i);   // local +z points outward, +x along the road
// Names stand upright for someone looking from the front (the default camera at
// x:z = 12:15), wherever the square sits on the circle.
export const CAMERA = [9, 21, 11.25];
const UPRIGHT = Math.atan2(CAMERA[0], CAMERA[2]);

// --- Printed card faces -----------------------------------------------------
const hex6 = c => '#' + c.toString(16).padStart(6, '0');
function fitText(g, text, max, size, weight = 700) {
  g.font = `${weight} ${size}px "Hind Siliguri", sans-serif`;
  while (g.measureText(text).width > max && size > 30) { size -= 2; g.font = `${weight} ${size}px "Hind Siliguri", sans-serif`; }
  return size;
}

// Inked symbols for the special squares, drawn in a 200×200 box at (x, y).
function symbol(g, kind, x, y, dark) {
  g.save();
  g.translate(x, y);
  g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = dark ? '#ffd36b' : INKC;
  g.fillStyle = dark ? '#ffd36b' : INKC;
  if (kind === 'rail') { // a steam engine, side on
    g.strokeRect(30, 70, 110, 60); g.strokeRect(120, 40, 50, 90); g.beginPath(); g.moveTo(55, 70); g.lineTo(55, 38); g.lineTo(80, 38); g.lineTo(80, 70); g.stroke();
    for (const cx of [55, 100, 150]) { g.beginPath(); g.arc(cx, 150, 20, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(10, 178); g.lineTo(190, 178); g.stroke();
  } else if (kind === 'mill') { // a factory with a smoking chimney
    g.beginPath(); g.moveTo(20, 175); g.lineTo(20, 100); g.lineTo(65, 125); g.lineTo(65, 100); g.lineTo(110, 125); g.lineTo(110, 100); g.lineTo(130, 112); g.lineTo(130, 30); g.lineTo(160, 30); g.lineTo(160, 175); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(150, 22); g.quadraticCurveTo(170, 0, 190, 10); g.stroke();
    for (const wx of [35, 80]) g.strokeRect(wx, 140, 20, 20);
  } else if (kind === 'kopal') { // a fortune card with a star
    g.save(); g.rotate(-0.12); g.strokeRect(45, 25, 105, 150); g.restore();
    g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 22 : 48, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(98 + Math.cos(a) * r, 98 + Math.sin(a) * r); } g.closePath(); g.fill();
  } else if (kind === 'letter') { // a letter with a wax seal
    g.strokeRect(30, 55, 140, 95); g.beginPath(); g.moveTo(30, 55); g.lineTo(100, 110); g.lineTo(170, 55); g.stroke();
    g.fillStyle = '#c0262c'; g.beginPath(); g.arc(100, 120, 22, 0, Math.PI * 2); g.fill();
  } else if (kind === 'tax') { // stacked coins
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(100, 160 - k * 26, 62, 20, 0, 0, Math.PI * 2); g.stroke(); }
    g.font = '700 54px "Hind Siliguri", sans-serif'; g.textAlign = 'center'; g.fillText('৳', 100, 98);
  } else if (kind === 'go') { // an arrow round the river
    g.beginPath(); g.arc(100, 100, 62, 0.4, Math.PI * 1.75); g.stroke();
    g.beginPath(); g.moveTo(150, 40); g.lineTo(170, 85); g.lineTo(122, 78); g.closePath(); g.fill();
  } else if (kind === 'jail') { // bars
    g.strokeRect(35, 35, 130, 130); for (const bx of [68, 100, 132]) { g.beginPath(); g.moveTo(bx, 35); g.lineTo(bx, 165); g.stroke(); }
  } else if (kind === 'gojail') { // a raised hand: halt
    g.beginPath(); g.arc(100, 115, 50, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(100, 30); g.lineTo(100, 75); g.moveTo(70, 40); g.lineTo(78, 80); g.moveTo(130, 40); g.lineTo(122, 80); g.stroke();
  } else if (kind === 'free') { // a ferry boat
    g.beginPath(); g.moveTo(20, 120); g.quadraticCurveTo(100, 175, 180, 120); g.stroke(); g.beginPath(); g.moveTo(100, 125); g.lineTo(100, 40); g.lineTo(150, 100); g.closePath(); g.stroke();
  }
  g.restore();
}

// One square's printed face: the river's colour band at the island end, and
// for special squares an inked symbol in the outer half.
function face(i, aniso) {
  const [kind, , river] = RING[i];
  const corner = i % 10 === 0;
  const c = document.createElement('canvas'); c.width = 256; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = corner ? '#1d1722' : '#fbf5e8'; g.fillRect(0, 0, 256, 384);
  if (kind === 'ghat') { g.fillStyle = hex6(RIVER[river][0]); g.fillRect(0, 0, 256, 74); }
  else { g.save(); g.scale(0.62, 0.62); symbol(g, kind, 106, 400, corner); g.restore(); }
  g.strokeStyle = corner ? '#ffd36b' : INKC; g.lineWidth = 6; g.strokeRect(3, 3, 250, 378);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  return t;
}

// The name and price, upright for the viewer, floating just above the square.
function nameplate(i, aniso) {
  const [, name, , price] = RING[i];
  const corner = i % 10 === 0;
  const c = document.createElement('canvas'); c.width = 512; c.height = 324;
  const g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = corner ? '#ffd36b' : INKC;
  const two = price != null;
  fitText(g, name, 490, two ? 150 : 170, 700);
  if (!corner) { g.lineWidth = 14; g.strokeStyle = 'rgba(251, 245, 232, .95)'; g.lineJoin = 'round'; g.strokeText(name, 256, two ? 112 : 162); }
  g.fillText(name, 256, two ? 112 : 162);
  if (two) {
    g.font = '700 112px "Hind Siliguri", sans-serif';
    if (!corner) g.strokeText('৳' + BN(price), 256, 250);
    g.fillText('৳' + BN(price), 256, 250);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  plane.rotation.x = -Math.PI / 2;
  const holder = new THREE.Group();
  holder.add(plane);
  holder.rotation.y = UPRIGHT;
  return holder;
}

// Number tokens: cream discs with the number in Bangla and its odds in dots.
function numberToken(n) {
  const hot = n === 6 || n === 8;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.lineWidth = 10; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = hot ? '#c0262c' : INKC; g.font = '700 132px "Hind Siliguri", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(BN(n), 128, 116);
  const pips = 6 - Math.abs(7 - n);
  for (let k = 0; k < pips; k++) { g.beginPath(); g.arc(128 + (k - (pips - 1) / 2) * 22, 205, 8, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.renderOrder = 5;
  s.scale.setScalar(0.7);
  return s;
}

// --- Fields -----------------------------------------------------------------
function cow(coat = 0xf4efe6, patch = 0x6a4a30) {
  const g = group(
    box(0.32, 0.16, 0.15, coat, { y: 0.19 }),
    box(0.1, 0.07, 0.155, patch, { x: -0.04, y: 0.24, ...no }),
    box(0.1, 0.09, 0.09, coat, { x: 0.2, y: 0.25 }),
    box(0.04, 0.035, 0.07, 0xe8b4a0, { x: 0.26, y: 0.22, ...no }),
    cone(0.014, 0.05, 0xe8e0c8, { x: 0.19, y: 0.32, z: 0.035, rz: -0.6, seg: 4 }),
    cone(0.014, 0.05, 0xe8e0c8, { x: 0.19, y: 0.32, z: -0.035, rz: -0.6, seg: 4 }),
  );
  for (const [x, z] of [[-0.11, 0.05], [0.11, 0.05], [-0.11, -0.05], [0.11, -0.05]]) g.add(cyl(0.02, 0.02, 0.12, coat, { x, y: 0.06, z, seg: 6 }));
  return g;
}
function tree(s = 1) {
  const t = group(cyl(0.04, 0.055, 0.42, 0x6a4a30, { y: 0.21 }), cone(0.24, 0.4, 0x2f7a46, { y: 0.56, seg: 7 }), cone(0.18, 0.32, 0x3f8f52, { y: 0.8, seg: 7 }));
  t.scale.setScalar(s);
  return t;
}
function decorateField(kind, g, anim) {
  const y = TOP;
  if (kind === 'paddy') {
    // Flooded rows of rice.
    for (let i = -2; i <= 2; i++) {
      const z = i * 0.3, len = Math.min(1.7, (R - Math.abs(z)) * 2.05);
      g.add(box(len, 0.015, 0.12, 0x86d4c8, { y: y + 0.008, z, ...no, shadow: false }));
      for (let x = -len / 2 + 0.12; x < len / 2 - 0.05; x += 0.15) g.add(cone(0.032, 0.14, 0x3c8a26, { x, y: y + 0.07, z: z + 0.13, ...no, seg: 5 }));
    }
  } else if (kind === 'pasture') {
    for (let i = 0; i < 12; i++) { const a = rand() * 6.28, r = 0.2 + rand() * 0.65; g.add(cone(0.028, 0.07, 0x6aa83c, { x: Math.cos(a) * r, y: y + 0.035, z: Math.sin(a) * r, seg: 4, ...no })); }
    const herd = [[-0.38, -0.22, 0.6, 0xf4efe6], [0.34, 0.12, -2.2, 0xc98a4a], [-0.02, 0.46, 1.6, 0x3a2a22]].map(([x, z, ry, c]) => { const m = cow(c, c === 0x3a2a22 ? 0xf4efe6 : 0x6a4a30); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; });
    anim.push(t => herd.forEach((m, k) => { m.children[2].rotation.z = Math.sin(t * 1.1 + k) * 0.12; }));
  } else if (kind === 'forest') {
    for (const [x, z, s] of [[-0.45, -0.35, 1], [0.15, -0.55, 0.9], [0.5, -0.1, 1.05], [-0.55, 0.3, 0.85], [0.35, 0.45, 0.8], [-0.1, 0.55, 0.75]]) { const t = tree(s); t.position.set(x, y, z); g.add(t); }
    for (let k = 0; k < 3; k++) g.add(cyl(0.055, 0.055, 0.46, 0xb07a4a, { x: -0.05, y: y + 0.06 + (k === 2 ? 0.095 : 0), z: (k === 2 ? 0 : (k - 0.5) * 0.115), rx: Math.PI / 2, ry: Math.PI / 2 }));
  } else if (kind === 'kiln') {
    // A Bengal brick field: the long kiln, one tall chimney, stacks of fresh bricks.
    g.add(box(0.9, 0.22, 0.5, 0xb8532f, { x: -0.1, y: y + 0.11, z: 0 }));
    g.add(box(0.94, 0.04, 0.54, 0x8f3f22, { x: -0.1, y: y + 0.23, z: 0, ...no }));
    g.add(cyl(0.065, 0.1, 0.78, 0xa3442a, { x: -0.42, y: y + 0.39, z: -0.5 }));
    g.add(cyl(0.07, 0.07, 0.05, 0x2a1a14, { x: -0.42, y: y + 0.79, z: -0.5, ...no }));
    for (const [sx, sz] of [[-0.45, 0.45], [0.1, 0.5], [0.5, -0.35]]) for (let l = 0; l < 3; l++) g.add(box(0.24, 0.055, 0.16, l % 2 ? 0xe08a5c : 0xd47a4c, { x: sx, y: y + 0.03 + l * 0.058, z: sz, ry: l % 2 ? 0.2 : -0.2, ...no }));
    const wisps = [0, 1, 2].map(k => { const p = ball(0.07, 0xd8d2ca, { opacity: 0.5, ...no, shadow: false }); g.add(p); return { p, o: k / 3 }; });
    anim.push(t => wisps.forEach(({ p, o }) => { const k = (t * 0.18 + o) % 1; p.position.set(-0.42 - k * 0.2, y + 0.85 + k * 0.45, -0.5 - k * 0.15); p.scale.setScalar(0.7 + k * 1.4); p.material.opacity = 0.5 * (1 - k); }));
  } else if (kind === 'mine') {
    for (const [x, z, s] of [[-0.42, -0.3, 0.34], [0.36, -0.42, 0.28], [0.46, 0.32, 0.26], [-0.52, 0.36, 0.22]]) g.add(mesh(new THREE.DodecahedronGeometry(s), toon(0x8a8078), { x, y: y + s * 0.45, z, ry: rand() * 3 }));
    const glow = [];
    for (const [x, z, hgt, ry] of [[0, -0.05, 0.46, 0.2], [-0.15, 0.12, 0.32, 1], [0.16, 0.08, 0.36, 2]]) {
      const c = mesh(new THREE.OctahedronGeometry(0.09), toon(0x9a62e8, { emissive: 0x3a1a70 }), { x, y: y + hgt * 0.5, z, s: [0.8, hgt * 4, 0.8], ry });
      g.add(c); glow.push(c);
    }
    anim.push(t => glow.forEach((c, k) => { c.material.emissive?.setHex?.(Math.sin(t * 1.6 + k) > 0.4 ? 0x5a2aa0 : 0x3a1a70); }));
  } else if (kind === 'mangrove') {
    decorate('mangrove', g, anim);
  }
}

// --- The four corner piers ---------------------------------------------------
function launch() { // the Sadarghat steamer
  return group(
    box(0.95, 0.16, 0.36, 0xf6f2ea, { y: 0.12 }), box(0.95, 0.04, 0.37, 0xc0262c, { y: 0.07, ...no }),
    box(0.66, 0.15, 0.3, 0xf6f2ea, { y: 0.28 }), box(0.66, 0.035, 0.305, 0x2a5fa8, { y: 0.27, ...no }),
    box(0.36, 0.12, 0.24, 0xf6f2ea, { y: 0.41 }), cyl(0.035, 0.04, 0.2, 0x1d1722, { x: 0.08, y: 0.57 }), box(0.1, 0.02, 0.32, 0xc0262c, { x: -0.45, y: 0.22, ...no }));
}
function thana() { // police station with the flag
  const g = group(box(0.7, 0.36, 0.48, 0xe9dcc0, { y: 0.18 }), box(0.78, 0.06, 0.56, 0x2a4f8a, { y: 0.39 }), box(0.18, 0.24, 0.02, 0x3a2a22, { y: 0.12, z: 0.25, ...no }));
  for (let k = -2; k <= 2; k++) g.add(cyl(0.01, 0.01, 0.16, 0x1d1722, { x: 0.24 + k * 0.03, y: 0.24, z: 0.245, ...no }));
  g.add(cyl(0.014, 0.014, 0.7, 0x8a8a8a, { x: -0.42, y: 0.35, z: 0.2 }));
  const flag = group(box(0.3, 0.18, 0.01, 0x006a4e, { x: 0.15 }), cyl(0.055, 0.055, 0.012, 0xf42a41, { x: 0.13, rx: Math.PI / 2, ...no }));
  flag.position.set(-0.42, 0.62, 0.2);
  g.add(flag);
  g.userData.flag = flag;
  return g;
}
function checkpost() { // police checkpost: a sentry box and a striped barrier
  const g = group(box(0.3, 0.42, 0.3, 0xe9dcc0, { y: 0.21 }), box(0.36, 0.05, 0.36, 0x2a4f8a, { y: 0.44 }), box(0.18, 0.14, 0.01, 0x1d1722, { y: 0.28, z: 0.155, ...no }));
  g.add(cyl(0.03, 0.03, 0.26, 0x3a3a3a, { x: 0.22, y: 0.13 }));
  for (let k = 0; k < 5; k++) g.add(box(0.12, 0.05, 0.05, k % 2 ? 0xf4efe6 : 0xc0262c, { x: 0.3 + k * 0.12, y: 0.27 }));
  return g;
}

// --- Owners, godowns and markers -------------------------------------------
function godown(color, big = false) {
  if (big) return group(box(0.46, 0.34, 0.32, 0xe2c69a, { y: 0.21 }), box(0.52, 0.06, 0.38, color, { y: 0.41 }), cyl(0.012, 0.012, 0.3, 0x5a4030, { x: 0.18, y: 0.58 }), box(0.13, 0.08, 0.01, color, { x: 0.25, y: 0.69, ...no }));
  return group(box(0.16, 0.13, 0.14, 0xd9c29a, { y: 0.1 }), box(0.18, 0.035, 0.16, color, { y: 0.18 }));
}
function marker(label, tone = 0xffd36b) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = hex6(tone);
  g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
  g.lineWidth = 8; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = INKC; g.font = '700 70px "Hind Siliguri", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(label), 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.renderOrder = 10;
  s.scale.setScalar(0.62);
  return s;
}

// Turn a die so the value faces up (faces: +x 3, -x 4, +y 1, -y 6, +z 2, -z 5).
const FACE_UP = { 1: [0, 0], 2: [-Math.PI / 2, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2], 5: [Math.PI / 2, 0], 6: [Math.PI, 0] };

const vertPos = v => (v.vert != null ? new THREE.Vector3(VERTS[v.vert].x, TOP, VERTS[v.vert].z) : cornerPos(hexPos(HEX19[v.hex]), v.corner));
const edgeEnds = r => {
  if (r.edge != null && r.hex == null) { const e = EDGES[r.edge]; return [vertPos({ vert: e.a }), vertPos({ vert: e.b })]; }
  const c = hexPos(HEX19[r.hex]);
  return [cornerPos(c, r.edge), cornerPos(c, (r.edge + 1) % 6)];
};

/**
 * buildSonargaon(stage, state). state: { layout: {kinds, nums}, villages: [{vert, color, town}],
 *   roads: [{edge, color}], owners: {ringIndex: color}, godowns: {ringIndex: n (5 = Bandar)},
 *   mortgaged: [ringIndex], boats: [{at, color, turn}], tiger: hexIndex, dice: [a, b],
 *   markers: [{kind: 'vert'|'edge'|'hex'|'sq', id, label, tone}] }
 * Returns handles plus update(state) and onPick(fn) for tapped markers.
 */
export function buildSonargaon(st, state = {}) {
  const anim = [];
  const root = group();
  st.scene.add(root);
  const aniso = Math.min(8, st.renderer.capabilities.getMaxAnisotropy?.() ?? 4);

  // The round board: a carved rim, a gold inlay, and the water.
  root.add(cyl(WATER + 0.55, WATER + 0.7, 0.5, 0x5a3420, { y: -0.3, seg: 96 }));
  root.add(mesh(new THREE.TorusGeometry(WATER + 0.28, 0.05, 6, 120), toon(0xd9a441, no), { y: -0.04, rx: Math.PI / 2, shadow: false }));
  root.add(cyl(WATER, WATER, 0.08, 0x3fa3c8, { y: -0.07, seg: 96, outline: false }));
  root.add(mesh(new THREE.RingGeometry(BOATS - 0.45, JETTY + 0.4, 96), new THREE.MeshBasicMaterial({ color: 0x2f8db4, transparent: true, opacity: 0.35 }), { y: -0.025, rx: -Math.PI / 2, shadow: false }));
  const ripples = [];
  for (let k = 0; k < 14; k++) {
    const r = mesh(new THREE.RingGeometry(0.2, 0.25, 24), new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.55 }), { y: -0.02, rx: -Math.PI / 2, shadow: false });
    const a = rand() * 6.28, d = k % 2 ? 5.6 + rand() * 0.6 : JETTY + 0.25 + rand() * 0.6;
    r.position.set(Math.cos(a) * d, -0.02, Math.sin(a) * d);
    r.userData.o = rand(); root.add(r); ripples.push(r);
  }
  anim.push(t => ripples.forEach(r => { const k = (t * 0.22 + r.userData.o) % 1; r.scale.setScalar(0.6 + k * 1.5); r.material.opacity = 0.55 * (1 - k); }));

  // The island: this game's fields (state.layout), or the standard one.
  const lay = state.layout ?? LAYOUT;
  const tiles = HEX19.map((hx, i) => {
    const c = hexPos(hx);
    const kind = lay.kinds[i], n = lay.nums[i], F = FIELD[kind];
    const top = unique(F.top), side = toon(F.side);
    root.add(mesh(new THREE.CylinderGeometry(R * 0.96, R * 1.0, TOP + 0.12, 6), [side, top, side], { x: c.x, y: (TOP - 0.12) / 2, z: c.z }));
    const deco = group(); deco.position.set(c.x, 0, c.z);
    decorateField(F.deco, deco, anim);
    root.add(deco);
    let token = null;
    if (n) { token = numberToken(n); token.position.set(c.x, TOP + 1.35, c.z + 0.1); root.add(token); }
    return { i, c, kind, n, deco, token, top };
  });

  // The river road: 40 printed squares in a circle.
  const squares = RING.map(([kind, name, river, price], i) => {
    const [x, z] = at(i, RC);
    const corner = i % 10 === 0;
    const edge = toon(corner ? 0x1d1722 : 0xe9dcc0);
    const sq = mesh(new THREE.BoxGeometry(WIDTH, 0.16, DEPTH), [edge, edge, toon(0xffffff, { map: face(i, aniso), outline: false }), edge, edge, edge], { x, y: 0.02, z, ry: facing(i) });
    root.add(sq);
    const plate = nameplate(i, aniso);
    const [nx, nz] = at(i, RC + (RING[i][0] === 'ghat' ? 0.15 : -0.3));
    plate.position.set(nx, 0.115, nz);
    root.add(plate);
    // Pontoons under every square, so the road floats.
    root.add(box(WIDTH * 0.92, 0.12, DEPTH * 0.92, 0x4a3020, { x, y: -0.07, z, ry: facing(i), ...no }));
    if (corner) {
      // A pier out into the water with the corner's model on it.
      const [px, pz] = at(i, RC + DEPTH / 2 + 0.6);
      root.add(box(WIDTH * 1.1, 0.08, 1.2, 0x8a6a4a, { x: px, y: 0.0, z: pz, ry: facing(i) }));
      const m = { go: launch, jail: thana, free: () => { const b = nouka(0x9a6a3a); b.scale.setScalar(0.7); return group(b); }, gojail: checkpost }[kind]();
      m.position.set(px, 0.04, pz);
      m.rotation.y = facing(i) + (kind === 'go' || kind === 'free' ? Math.PI / 2 : Math.PI);
      root.add(m);
      if (m.userData.flag) anim.push(t => { m.userData.flag.rotation.y = Math.sin(t * 2.4) * 0.25; });
    }
    return { i, kind, name, river, price, x, z, mesh: sq };
  });

  // The tiger walks between fields; the dice sit on a little platform in the water.
  const tig = tiger();
  root.add(tig);
  anim.push(t => { tig.userData.head.rotation.y = Math.sin(t * 0.7) * 0.5; tig.userData.tail.rotation.z = Math.sin(t * 2.2) * 0.4; });
  const [dx, dz] = at(-2.2, 5.75);
  root.add(cyl(0.62, 0.66, 0.12, 0x8a6a4a, { x: dx, y: 0.0, z: dz, seg: 20 }));
  const dice = [die(), die()];
  dice.forEach((d, k) => { d.scale.setScalar(0.62); d.position.set(dx + (k - 0.5) * 0.42, 0.22, dz + (k - 0.5) * 0.1); root.add(d); });

  // Everything that changes during a game lives in one group, rebuilt on update.
  let live = null;
  let boats = [];
  let markers = [];
  let lastSig = null;
  const freeGroup = g => g.traverse(o => { o.geometry?.dispose?.(); if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } });

  function update(s = {}) {
    const sig = JSON.stringify(s);
    if (sig === lastSig) return;
    lastSig = sig;
    if (live) { root.remove(live); freeGroup(live); }
    live = group();
    root.add(live);

    // Owners: a coloured strip on the outer end of the square; godowns on a jetty beyond it.
    const mort = new Set(s.mortgaged ?? []);
    for (const [k, color] of Object.entries(s.owners ?? {})) {
      const i = Number(k);
      const [ox, oz] = at(i, RC + DEPTH / 2 - 0.1);
      live.add(box(WIDTH * 0.92, 0.035, 0.14, mort.has(i) ? 0x55505a : color, { x: ox, y: 0.11, z: oz, ry: facing(i), ...no }));
      const n = s.godowns?.[i] ?? 0;
      if (!n) continue;
      const [jx, jz] = at(i, JETTY);
      live.add(box(WIDTH * 0.9, 0.05, 0.5, 0x8a6a4a, { x: jx, y: -0.01, z: jz, ry: facing(i) }));
      const tangent = new THREE.Vector3(Math.sin(angle(i)), 0, -Math.cos(angle(i)));
      for (let j = 0; j < (n === 5 ? 1 : n); j++) {
        const gd = godown(color, n === 5);
        const off = n === 5 ? 0 : (j - (n - 1) / 2) * 0.24;
        gd.position.set(jx + tangent.x * off, 0.02, jz + tangent.z * off);
        gd.rotation.y = facing(i);
        live.add(gd);
      }
    }

    // Villages, towns and roads on the island.
    for (const v of s.villages ?? []) {
      const p = vertPos(v);
      const m = hut(v.color, { city: v.town });
      m.position.copy(p); m.lookAt(p.x * 2, p.y, p.z * 2); live.add(m);
    }
    for (const r of s.roads ?? []) {
      const [a, b] = edgeEnds(r);
      const m = box(a.distanceTo(b) * 0.72, 0.07, 0.11, r.color, { x: (a.x + b.x) / 2, y: TOP + 0.04, z: (a.z + b.z) / 2 });
      m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
      live.add(m);
    }

    // The tiger, on its field (the Sundarbans when at home).
    const home = tiles[s.tiger ?? SUNDARBANS].c;
    tig.position.set(home.x + 0.15, TOP, home.z - 0.1);

    // Boats on the water just inside the road, bows pointing round the river.
    const byAt = {};
    boats = (s.boats ?? []).map(b => {
      const k = (byAt[b.at] = (byAt[b.at] ?? -1) + 1);
      const m = nouka(b.color);
      m.scale.setScalar(b.turn ? 0.6 : 0.5);
      const [bx, bz] = at(b.at + (k ? (k % 2 ? 0.3 : -0.3) : 0), BOATS - (k > 1 ? 0.34 : 0));
      m.position.set(bx, 0.02, bz);
      m.rotation.y = -angle(b.at) - Math.PI;
      m.userData.k = k;
      live.add(m);
      return m;
    });

    // The dice show the last roll.
    if (s.dice) s.dice.forEach((v, k) => { const [rx, rz] = FACE_UP[v] ?? [0, 0]; dice[k].rotation.set(rx, 0.4 + k * 0.5, rz); });

    // Numbered markers for choosing a corner, a side, a field or a square.
    markers = (s.markers ?? []).map(mk => {
      const sp = marker(mk.label, mk.tone);
      let p;
      if (mk.kind === 'vert') p = vertPos({ vert: mk.id });
      else if (mk.kind === 'edge') { const [a, b] = edgeEnds({ edge: mk.id }); p = a.clone().add(b).multiplyScalar(0.5); }
      else if (mk.kind === 'hex') p = new THREE.Vector3(tiles[mk.id].c.x, TOP + 0.3, tiles[mk.id].c.z);
      else p = new THREE.Vector3(squares[mk.id].x, 0.1, squares[mk.id].z);
      sp.position.set(p.x, p.y + 0.42, p.z);
      sp.userData = { kind: mk.kind, id: mk.id };
      live.add(sp);
      return sp;
    });
    // Number tokens step aside while the field markers are up.
    const picking = markers.some(m => m.userData.kind === 'hex');
    tiles.forEach(t => { if (t.token) t.token.visible = !picking; });
  }
  anim.push(t => boats.forEach(m => { m.position.y = 0.02 + Math.sin(t * 1.8 + m.userData.k) * 0.02; }));
  anim.push(t => markers.forEach((m, k) => { m.scale.setScalar(0.58 + Math.sin(t * 4 + k) * 0.05); }));
  anim.push(t => tiles.forEach((tl, k) => { if (tl.token) tl.token.position.y = TOP + 1.35 + Math.sin(t * 1.3 + k) * 0.03; }));

  // Tapping a marker (a tap, not a drag to turn the board).
  const pickers = new Set();
  const ray = new THREE.Raycaster();
  let down = null;
  const el = st.renderer.domElement;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || !markers.length) return;
    const r = el.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), st.camera);
    const hit = ray.intersectObjects(markers, false)[0];
    if (hit) pickers.forEach(f => f(hit.object.userData));
  });

  update(state);
  st.onTick(t => anim.forEach(f => f(t)));
  return { root, tiles, squares, tiger: tig, dice, update, onPick: f => pickers.add(f) };
}
