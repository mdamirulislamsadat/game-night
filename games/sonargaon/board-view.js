// The 3D board inside SONARGAON's screens. Each slot ('table', 'me', 'peek')
// keeps one canvas for the whole evening: screens re-render around it, and only
// the pieces that moved are redrawn. A phone never makes a new 3D context per
// tap, and turning or zooming the board survives every update.
// Created by S.A.D.A.T.
import { stage } from '../../platform/web/three/toy.js';
import { buildSonargaon, CAMERA } from '../../platform/web/three/sonar3d.js';
import { tr } from '../../platform/web/i18n.js';

const slots = {};
const fontsReady = (async () => {
  try { await Promise.all([document.fonts.load('700 54px "Hind Siliguri"'), document.fonts.load('500 20px "Hind Siliguri"')]); } catch { /* draw anyway */ }
})();

const lite = navigator.webdriver; // automated tests: draw rarely
const phone = matchMedia('(pointer: coarse)').matches;

function freeRoot(st, root) {
  st.scene.remove(root);
  root.traverse(o => o.geometry?.dispose?.());
}

// Two views: the 3D table (default), or straight down like a printed map. The
// top view keeps the same direction, so the names on the ring stay upright.
const TOP_VIEW = [CAMERA[0] * 0.25, 30, CAMERA[2] * 0.25];
function aim(s) {
  if (!s.st) return;
  const c = s.st.controls;
  c.minPolarAngle = s.top ? 0.02 : 0.35;
  s.st.camera.position.set(...(s.top ? TOP_VIEW : CAMERA));
  s.st.camera.zoom = s.top ? 1.05 : s.slot !== 'table' && innerWidth < 700 ? 1.18 : 1;
  s.st.camera.updateProjectionMatrix();
  c.target.set(0, 0, 0);
  c.update();
  s.st.poke();
}

async function build(s) {
  await fontsReady;
  try {
    if (!s.st) {
      s.st = stage(s.canvasBox, { view: 21, zoom: 1, fps: lite ? 4 : s.slot === 'table' ? 45 : phone ? 20 : 30 });
      s.st.camera.position.set(...CAMERA);
      // Phones start a little closer so the names on the ring are bigger; pinch for more.
      if (s.slot !== 'table' && innerWidth < 700) { s.st.camera.zoom = 1.18; s.st.camera.updateProjectionMatrix(); }
    }
    const sig = JSON.stringify(s.state.layout ?? null);
    if (!s.board || sig !== s.layoutSig) {
      if (s.board) freeRoot(s.st, s.board.root);
      s.board = buildSonargaon(s.st, s.state);
      s.layoutSig = sig;
      s.board.onPick(p => s.onPick?.(p));
    } else {
      s.board.update(s.state);
    }
    s.st.poke();
    s.el.classList.remove('no-3d');
  } catch (e) {
    s.el.classList.add('no-3d');
    s.fallback.textContent = tr({ bn: 'এই ডিভাইসে ৩D বোর্ড দেখানো যাচ্ছে না।', en: 'This device can’t show the 3D board.' });
  }
}

const viewLabel = s => (s.top ? tr({ bn: '৩D দেখো', en: '3D view' }) : tr({ bn: 'উপর থেকে দেখো', en: 'Top view' }));

/**
 * boardEl(slot, state, { onPick, caption }) returns the board's element for this
 * slot, updated to state (see sonar3d.js for its shape, plus layout).
 */
export function boardEl(slot, state, { onPick = null, caption = null } = {}) {
  let s = slots[slot];
  if (!s) {
    const el = document.createElement('div');
    el.className = `sg-board slot-${slot}`;
    const canvasBox = document.createElement('div');
    canvasBox.className = 'sg-canvas';
    const fallback = document.createElement('p');
    fallback.className = 'sg-fallback dim';
    const cap = document.createElement('div');
    cap.className = 'sg-caption';
    const hint = document.createElement('div');
    hint.className = 'sg-hint';
    const view = document.createElement('button');
    view.type = 'button';
    view.className = 'sg-view';
    el.append(canvasBox, fallback, cap, hint, view);
    s = slots[slot] = { slot, el, canvasBox, fallback, cap, hint, view, top: false, st: null, board: null, layoutSig: null, state: null, onPick: null, busy: null };
    view.addEventListener('click', () => { s.top = !s.top; aim(s); view.textContent = viewLabel(s); });
  }
  s.state = state;
  s.onPick = onPick;
  s.view.textContent = viewLabel(s);
  s.cap.textContent = caption ?? '';
  s.cap.hidden = !caption;
  s.hint.textContent = tr({ bn: 'টেনে ঘোরাও · দুই আঙুলে জুম', en: 'Drag to turn · pinch to zoom' });
  // Builds queue up: the newest state always wins.
  s.busy = (s.busy ?? Promise.resolve()).then(() => build(s));
  return s.el;
}
