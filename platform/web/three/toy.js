// The Game Night 3D toy kit: boards that look like painted wooden toys on a
// blueprint table. Cel-shaded materials with ink outlines, an isometric camera
// you can rotate and zoom, soft toy shadows, and callout labels that follow
// objects. Everything loads from platform/web/vendor, so it works offline.
// Created by S.A.D.A.T.
import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { OutlineEffect } from '../vendor/three/OutlineEffect.js';

export { THREE };
export const INK = 0x1d1722;

// Three hard bands of light: the cel-shaded look.
let gradient = null;
function gradientMap() {
  if (gradient) return gradient;
  const data = new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

const mats = new Map();
export function toon(color, { outline = true, thickness = 0.0035, emissive = 0, opacity = 1, map = null, side } = {}) {
  const key = `${color}|${outline}|${thickness}|${emissive}|${opacity}|${map?.uuid ?? ''}|${side ?? ''}`;
  if (!map && mats.has(key)) return mats.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), emissive, transparent: opacity < 1, opacity, map, side: side ?? THREE.FrontSide });
  m.userData.outlineParameters = outline ? { thickness, color: [0.114, 0.09, 0.133], alpha: 1, visible: true } : { visible: false };
  if (!map) mats.set(key, m);
  return m;
}
export const unique = (color, opts) => { const m = toon(color, opts).clone(); m.userData = { ...toon(color, opts).userData }; return m; };

export function mesh(geo, mat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}
export const box = (w, h, d, color, o = {}) => mesh(new THREE.BoxGeometry(w, h, d), o.mat ?? toon(color, o), o);
export const cyl = (rt, rb, h, color, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 14), o.mat ?? toon(color, o), o);
export const cone = (r, h, color, o = {}) => mesh(new THREE.ConeGeometry(r, h, o.seg ?? 12), o.mat ?? toon(color, o), o);
export const ball = (r, color, o = {}) => mesh(new THREE.SphereGeometry(r, o.seg ?? 14, Math.max(6, (o.seg ?? 14) - 4)), o.mat ?? toon(color, o), o);
export const group = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => k && g.add(k)); return g; };

// Text painted onto a canvas: pixel font for numbers and signs. DotGothic16 has
// one weight, so a thin stroke in the same colour makes it read as bold.
export function textTexture(text, { font = '64px "DotGothic16"', color = '#1d1722', bg = null, w = 128, h = 128, border = null, weight = 2.5 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); }
  g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
  if (weight) { g.strokeStyle = color; g.lineWidth = weight; g.lineJoin = 'round'; g.strokeText(text, w / 2, h / 2 + 4); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// A flat sign that always faces the camera.
export function label3d(text, { color = '#1d1722', bg = '#f6ecd2', scale = 0.9, font = '44px "DotGothic16"', w = 256, h = 72 } = {}) {
  const tex = textTexture(text, { font, color, bg, w, h, border: '#1d1722' });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set(scale * (w / h) * 0.5, scale * 0.5, 1);
  return s;
}

/**
 * stage(el): renderer, ink outlines, isometric camera, orbit controls, lights,
 * a shadow-catching floor and a per-frame loop. Returns helpers.
 */
export function stage(el, { zoom = 1, floorY = 0, target = [0, 0, 0], view = 16, fps = 60 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  const effect = new OutlineEffect(renderer, { defaultThickness: 0.0035, defaultColor: [0.114, 0.09, 0.133] });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, -200, 400);
  camera.position.set(14, 15, 18);
  camera.zoom = zoom;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minZoom = 0.6; controls.maxZoom = 3.2;
  controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.2;
  controls.enablePan = true;
  controls.screenSpacePanning = true;

  const hemi = new THREE.HemisphereLight(0xfff6e6, 0x8a7a6a, 1.6);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-10, 22, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0008;
  scene.add(hemi, sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; floor.receiveShadow = true;
  scene.add(floor);

  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    const aspect = w / Math.max(1, h);
    camera.left = -view * aspect / 2; camera.right = view * aspect / 2;
    camera.top = view / 2; camera.bottom = -view / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
  };
  new ResizeObserver(resize).observe(el);
  resize();

  // fps caps how often an idle scene redraws (phones save battery); while
  // someone turns the board it draws every frame. Nothing draws while the page
  // is hidden or the board isn't on screen.
  const ticks = new Set();
  const clock = new THREE.Clock();
  let busy = 0;
  let last = -1;
  controls.addEventListener('change', () => { busy = 30; });
  const loop = () => {
    requestAnimationFrame(loop);
    if (document.hidden || !el.isConnected) return;
    const t = clock.getElapsedTime();
    if (busy <= 0 && t - last < 1 / fps) return;
    busy--;
    const dt = Math.min(0.05, last < 0 ? 0.016 : t - last);
    last = t;
    for (const f of ticks) f(t, dt);
    controls.update();
    effect.render(scene, camera);
  };
  requestAnimationFrame(loop);

  // Screen position of a world point, for HTML callouts.
  const v = new THREE.Vector3();
  const toScreen = obj => {
    (obj.isVector3 ? v.copy(obj) : obj.getWorldPosition(v)).project(camera);
    return { x: (v.x * 0.5 + 0.5) * el.clientWidth, y: (-v.y * 0.5 + 0.5) * el.clientHeight, behind: v.z > 1 };
  };
  return { renderer, scene, camera, controls, sun, hemi, effect, onTick: f => ticks.add(f), offTick: f => ticks.delete(f), toScreen, el, poke: () => { busy = Math.max(busy, 2); } };
}

// Pill labels with leader lines, like a technical manual.
export function callouts(st, layer, { padTop = 70 } = {}) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'leaders');
  layer.appendChild(svg);
  const items = [];
  // auto: push the label outward from the middle of the view, so labels fan out instead of piling up.
  const add = (anchor, text, { dx = 0, dy = -70, cls = '', auto = false, dist = 86 } = {}) => {
    const el = document.createElement('div');
    el.className = `callout ${cls}`;
    el.textContent = text;
    layer.appendChild(el);
    const line = document.createElementNS(svgNS, 'line');
    const dot = document.createElementNS(svgNS, 'circle');
    dot.setAttribute('r', '3.5');
    svg.append(line, dot);
    const item = { anchor, el, line, dot, dx, dy, auto, dist, hidden: false };
    items.push(item);
    return item;
  };
  st.onTick(() => {
    svg.setAttribute('width', st.el.clientWidth);
    svg.setAttribute('height', st.el.clientHeight);
    for (const it of items) {
      const p = st.toScreen(it.anchor);
      const show = !it.hidden && !p.behind;
      it.el.style.display = show ? '' : 'none';
      it.line.style.display = it.dot.style.display = show ? '' : 'none';
      if (!show) continue;
      let lx = p.x + it.dx, ly = p.y + it.dy;
      if (it.auto) {
        const cx = st.el.clientWidth / 2, cy = st.el.clientHeight / 2;
        const vx = p.x - cx, vy = p.y - cy - 40, len = Math.hypot(vx, vy) || 1;
        lx = p.x + (vx / len) * it.dist; ly = p.y + (vy / len) * it.dist * 0.8 - 18;
      }
      const W = st.el.clientWidth, H = st.el.clientHeight;
      lx = Math.min(W - 90, Math.max(90, lx)); ly = Math.min(H - 70, Math.max(padTop, ly));
      it.el.style.transform = `translate(${lx}px, ${ly}px) translate(-50%, -100%)`;
      it.line.setAttribute('x1', p.x); it.line.setAttribute('y1', p.y);
      it.line.setAttribute('x2', lx); it.line.setAttribute('y2', ly);
      it.dot.setAttribute('cx', p.x); it.dot.setAttribute('cy', p.y);
    }
  });
  return { add, items };
}

// Smooth tween helper: tween(st, ms, t => ...) resolves when done.
export function tween(st, ms, fn, ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)) {
  return new Promise(res => {
    const start = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / ms);
      fn(ease(t), t);
      if (t >= 1) { st.offTick(step); res(); }
    };
    st.onTick(step);
  });
}
