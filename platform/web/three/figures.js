// Toy figures for card art (BONRAJ and friends), rendered with the same
// cel shading and ink outlines as the 3D boards, then baked into images.
// Created by S.A.D.A.T.
import { THREE, toon, box, cyl, cone, ball, group, mesh } from './toy.js';
import { tiger, villager } from './delta3d.js';

const no = { outline: false };

export function dolphin() {
  const pink = 0xd9a0a8, g = group(
    ball(0.32, pink, { s: [1.9, 0.75, 0.8], y: 0.45 }),
    cone(0.07, 0.42, pink, { x: 0.78, y: 0.42, rz: -Math.PI / 2, seg: 10 }),
    cone(0.16, 0.24, pink, { y: 0.74, x: -0.05, seg: 4, s: [1, 1, 0.35] }),
    cone(0.18, 0.3, pink, { x: -0.66, y: 0.5, rz: Math.PI / 2, seg: 4, s: [1, 1, 0.3] }),
    ball(0.035, 0x1d1722, { x: 0.38, y: 0.55, z: 0.2, ...no }),
  );
  const wave = mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 30, Math.PI), toon(0x5ec8f0), { y: 0.12, rx: 0, rz: 0 });
  g.add(wave);
  return g;
}

export function doel() {
  const g = group(
    ball(0.26, 0x1d1d24, { y: 0.5, s: [1.3, 1, 1] }),
    ball(0.2, 0xf4f0e8, { y: 0.4, x: 0.08, z: 0.05, s: [1.1, 0.9, 0.9] }),
    ball(0.15, 0x1d1d24, { x: 0.26, y: 0.75 }),
    cone(0.04, 0.14, 0x3a3020, { x: 0.43, y: 0.74, rz: -Math.PI / 2, seg: 6 }),
    box(0.42, 0.06, 0.16, 0x1d1d24, { x: -0.38, y: 0.72, rz: 0.9 }),
    box(0.3, 0.05, 0.08, 0xf4f0e8, { x: -0.1, y: 0.56, z: 0.2, rz: 0.3, ...no }),
    ball(0.025, 0xffffff, { x: 0.33, y: 0.79, z: 0.12, ...no }),
    cyl(0.015, 0.015, 0.2, 0x8a6a4a, { x: 0.02, y: 0.18 }), cyl(0.015, 0.015, 0.2, 0x8a6a4a, { x: 0.12, y: 0.18 }),
    cyl(0.03, 0.03, 0.9, 0x6a4a30, { y: 0.07, rz: Math.PI / 2 }),
  );
  return g;
}

export function shial() {
  const fur = 0xc98a4a, g = group(
    ball(0.26, fur, { y: 0.42, s: [1.5, 0.9, 0.9] }),
    ball(0.2, fur, { x: 0.38, y: 0.7 }),
    cone(0.09, 0.22, fur, { x: 0.58, y: 0.66, rz: -Math.PI / 2, seg: 8 }),
    ball(0.035, 0x1d1722, { x: 0.69, y: 0.66, ...no }),
    cone(0.07, 0.18, fur, { x: 0.32, y: 0.92, z: 0.09, seg: 4 }), cone(0.07, 0.18, fur, { x: 0.32, y: 0.92, z: -0.09, seg: 4 }),
    cone(0.1, 0.5, fur, { x: -0.5, y: 0.45, rz: Math.PI / 2.4, seg: 8 }),
    ...[[-0.2, 0.12], [0.2, 0.12], [-0.2, -0.12], [0.2, -0.12]].map(([x, z]) => cyl(0.045, 0.045, 0.26, fur, { x, y: 0.13, z })),
  );
  // Shial Pondit, the scholar jackal of the folk tales, wears spectacles.
  for (const z of [0.08, -0.08]) g.add(mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16), toon(0x1d1722), { x: 0.48, y: 0.74, z, ry: Math.PI / 2 }));
  g.add(box(0.2, 0.03, 0.15, 0x8a2a2a, { x: 0.15, y: 0.73, z: 0.25, rx: 0.3 }));
  return g;
}

export function kalnagini() {
  const black = 0x1f1a24, gold = 0xe8c15a, g = group();
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.TorusGeometry(0.5 - i * 0.12, 0.13, 10, 30), toon(black), { y: 0.13 + i * 0.2, rx: Math.PI / 2 }));
  g.add(cyl(0.1, 0.13, 0.7, black, { x: 0.18, y: 0.9, rz: -0.25 }));
  g.add(ball(0.32, black, { x: 0.28, y: 1.32, s: [1, 1.1, 0.35] }));
  g.add(ball(0.13, black, { x: 0.32, y: 1.32, z: 0.12, s: [1.2, 0.8, 1] }));
  for (const z of [0.18, -0.06]) g.add(ball(0.035, 0xff3b3b, { x: 0.4, y: 1.38, z, ...no }));
  for (let i = 0; i < 6; i++) g.add(ball(0.035, gold, { x: 0.28 + Math.cos(i) * 0.18, y: 1.3 + Math.sin(i) * 0.2, z: 0.12, ...no }));
  g.add(cone(0.02, 0.12, 0xff5a6a, { x: 0.52, y: 1.22, z: 0.06, rz: -Math.PI / 2, seg: 4 }));
  return g;
}

export function bede() {
  const g = villager({ shirt: 0xe0558a, lower: 0x2f6a4f, skin: 0x8a5a3a, hat: null });
  g.add(cyl(0.085, 0.09, 0.07, 0xf0c24a, { y: 0.41 }), ball(0.05, 0xe8574a, { y: 0.46, z: 0.06 }));
  g.add(cone(0.06, 0.12, 0xc8a060, { x: 0.12, y: 0.3, z: 0.1, rx: -1.2, seg: 8 }));
  const basket = group(cyl(0.12, 0.09, 0.1, 0xc8a060, { y: 0.05 }), cone(0.12, 0.08, 0xc8a060, { y: 0.14 }));
  basket.position.set(0.28, 0, 0.12);
  g.add(basket);
  g.scale.setScalar(2.1);
  return g;
}

export function lathi() { return group(cyl(0.04, 0.04, 1.6, 0xd9b26a, { y: 0.8, rz: 0.5 }), ...[0.4, 0.8, 1.2].map(h => cyl(0.05, 0.05, 0.03, 0x8a6a3a, { x: -Math.sin(0.5) * h, y: Math.cos(0.5) * h, rz: 0.5, ...no }))); }
export function lantern() {
  return group(cyl(0.18, 0.2, 0.08, 0x5a4630, { y: 0.04 }), ball(0.2, 0xffd36b, { y: 0.3, s: [1, 1.2, 1], emissive: 0x9a6a10 }), cyl(0.12, 0.18, 0.08, 0x5a4630, { y: 0.56 }), mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 18, Math.PI), toon(0x5a4630), { y: 0.62 }));
}
export function shackle() {
  return group(mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 24), toon(0x7a5a4a), { y: 0.35 }), mesh(new THREE.TorusGeometry(0.12, 0.05, 6, 16), toon(0x8a6a5a), { x: 0.36, y: 0.12, ry: Math.PI / 2 }), mesh(new THREE.TorusGeometry(0.12, 0.05, 6, 16), toon(0x8a6a5a), { x: 0.56, y: 0.02 }));
}

export const FIGURES = { tiger, dolphin, doel, shial, kalnagini, bede, lathi, lantern, shackle };

// Bake a figure into an image, framed on a blueprint card background.
// A fresh renderer per figure keeps each picture clean.
export function bake(name, { w = 300, h = 236, bg = '#f1e7d2', tint = null, yaw = -0.55 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(2);
  renderer.setSize(w, h, false);
  renderer.setClearColor(new THREE.Color(bg), 1);
    const scene = new THREE.Scene();
  const fig = FIGURES[name]();
  fig.rotation.y = yaw;
  scene.add(fig);
  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);
  fig.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(fig), size = bb.getSize(new THREE.Vector3()), mid = bb.getCenter(new THREE.Vector3());
  const floor = mesh(new THREE.CircleGeometry(Math.max(size.x, size.z) * 0.9 + 0.3, 40), toon(tint ?? 0xe6d9bd, { outline: false }), { rx: -Math.PI / 2, x: mid.x, z: mid.z, y: bb.min.y - 0.001 });
  floor.receiveShadow = true;
  scene.add(floor);
  fig.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // Ink: a dark shell pushed out along the normals, drawn from behind.
  const ink = new THREE.MeshBasicMaterial({ color: 0x1d1722, side: THREE.BackSide });
  ink.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * 0.022;'); };
  const shells = [];
  fig.traverse(o => { if (o.isMesh && o.material?.userData?.outlineParameters?.visible !== false && !Array.isArray(o.material)) shells.push(o); });
  for (const o of shells) { const sh = new THREE.Mesh(o.geometry, ink); sh.castShadow = false; o.add(sh); }
  const span = Math.max(size.x, size.z, size.y * 1.1) * 0.62 + 0.18;
  const cam = new THREE.OrthographicCamera(-span * (w / h), span * (w / h), span, -span, -20, 40);
  cam.position.set(mid.x + 3.2, mid.y + 2.4, mid.z + 4.2);
  cam.lookAt(mid);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL('image/png');
  renderer.dispose();
  renderer.forceContextLoss();
  return url;
}
