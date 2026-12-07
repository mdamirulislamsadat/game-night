// Effects preview: every demo is built from platform/web/motion, the same
// effects the real games will call. Created by S.A.D.A.T.
import { unlock, sfx } from '../../platform/web/fx.js';
import * as P from '../../platform/web/motion/pixel.js';
import * as W from '../../platform/web/motion/wire.js';

const ART = '../styles/art/';
const $ = (root, sel) => root.querySelector(sel);
const lines = await fetch('../voice/lines.json').then(r => r.json()).catch(() => []);
await Promise.all(['16px "Press Start 2P"', '16px "DotGothic16"', '20px "Bebas Neue"'].map(f => document.fonts.load(f).catch(() => {})));
addEventListener('pointerdown', unlock);
addEventListener('keydown', unlock);

const runs = { pixel: [], wire: [] };
function demo(set, { title, when, build }) {
  const fig = document.createElement('figure');
  fig.className = 'demo';
  fig.innerHTML = `<div class="screen ${set === 'pixel' ? 'pscreen' : 'wscreen'}" tabindex="0" role="button" aria-label="Play: ${title}"></div><figcaption class="cap"><b>${title}</b><span>${when}</span></figcaption>`;
  document.getElementById(`${set}-grid`).append(fig);
  const screen = fig.firstElementChild;
  const play = build(screen);
  screen.insertAdjacentHTML('beforeend', '<span class="playhint">▶ PLAY</span>');
  const run = async () => {
    if (fig.classList.contains('busy')) return;
    fig.classList.add('busy');
    try { await play(); } finally { fig.classList.remove('busy'); }
  };
  screen.addEventListener('click', () => { unlock(); run(); });
  screen.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unlock(); run(); } });
  runs[set].push(run);
}
const center = s => ({ x: s.clientWidth / 2, y: s.clientHeight / 2 });
const sprite = (name, style, cls = '') => `<img class="sprite ${cls}" src="${ART}pixel-${name}.png" alt="" style="${style}">`;

/* =============================== 8-BIT TALES =============================== */

demo('pixel', {
  title: 'ROLL THE DICE', when: 'Every bond, hunt and attack',
  build(s) {
    s.innerHTML = `<div class="stars"></div><div class="p-label" style="left:50%;top:9%;transform:translateX(-50%)">NEED 8+</div>
      <div class="p-dice">${P.dieHTML(3)}${P.dieHTML(4)}</div>
      <div class="p-sub" style="left:50%;top:76%;transform:translateX(-50%)">TOTAL <b class="tot">7</b></div>`;
    const [a, b] = s.querySelectorAll('.px-die'), tot = $(s, '.tot');
    let k = 0;
    return async () => {
      const win = k++ % 2 === 0, [x, y] = win ? [5, 4] : [2, 3];
      tot.textContent = '0';
      sfx.chiproll();
      await Promise.all([P.rollDie(a, x), P.sleep(90).then(() => P.rollDie(b, y))]);
      await P.countTo(tot, 0, x + y, { ms: 380 });
      const top = { x: s.clientWidth / 2, y: s.clientHeight * 0.24 };
      if (win) {
        sfx.coin();
        P.burst(s, $(s, '.p-dice'), { n: 24 });
        await P.floatText(s, top, 'SUCCESS!', { color: P.COLORS.green, size: 22 });
      } else {
        sfx.lose();
        P.shake($(s, '.p-dice'));
        await P.floatText(s, top, 'MISS...', { color: P.COLORS.red, size: 22 });
      }
    };
  },
});

demo('pixel', {
  title: 'A HIT LANDS', when: 'An attack in PATALPURI',
  build(s) {
    s.innerHTML = `<div class="stars"></div>${sprite('baul', 'left:7%;bottom:10%;height:60%', 'hero')}${sprite('petni', 'right:7%;bottom:10%;height:60%', 'mon')}
      <div class="p-label" style="left:7%;top:8%">BAUL</div><div class="p-hearts" style="right:7%;top:8%"></div>`;
    const hero = $(s, '.hero'), mon = $(s, '.mon'), hp = $(s, '.p-hearts');
    P.hearts(hp, 4);
    return async () => {
      P.hearts(hp, 4);
      const dx = mon.getBoundingClientRect().left - hero.getBoundingClientRect().right + 10;
      sfx.step();
      const lunge = hero.animate([0, 1, 2, 3].map(i => ({ transform: `translateX(${Math.round(dx * i / 3)}px)`, easing: 'steps(1, end)' })), { duration: 200, fill: 'forwards' });
      await lunge.finished;
      sfx.hit();
      await Promise.all([P.flashSprite(mon), P.shake(s), P.burst(s, mon, { colors: [P.COLORS.red, P.COLORS.white, P.COLORS.gold] }), P.floatText(s, mon, '-2'), P.loseHearts(hp, 2)]);
      const back = hero.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 260, easing: 'steps(4, end)', fill: 'forwards' });
      lunge.cancel();
      await back.finished;
      back.cancel();
      await P.sleep(400);
    };
  },
});

demo('pixel', {
  title: 'PLAY A CARD', when: 'A beast joins your pack',
  build(s) {
    s.innerHTML = `<div class="stars"></div><div class="p-slot"></div><div class="p-label" style="left:5%;top:9%">YOUR PACK</div>` +
      ['baul', 'tiger', 'petni'].map((n, i) => `<div class="pmini" style="left:calc(50% + ${(i - 1) * 66}px - 28px)"><img src="${ART}pixel-${n}.png" alt=""><span>${n.toUpperCase()}</span></div>`).join('');
    const slot = $(s, '.p-slot'), card = s.querySelectorAll('.pmini')[1];
    return async () => {
      card.getAnimations().forEach(a => a.cancel());
      slot.classList.remove('lit');
      const c = card.getBoundingClientRect(), t = slot.getBoundingClientRect(), h = s.getBoundingClientRect();
      sfx.select();
      await P.hopTo(card, t.left - c.left, t.top - c.top, { steps: 6, arc: 26, ms: 420 });
      sfx.step();
      slot.classList.add('lit');
      const foot = { x: t.left - h.left + t.width / 2, y: t.bottom - h.top };
      P.burst(s, foot, { n: 12, colors: ['#9a96c8', '#c9c3e6'], speed: 46, lift: 8, gravity: 40, size: 4, ms: 520 });
      await P.floatText(s, { x: foot.x, y: t.top - h.top }, '+1 BEAST', { color: P.COLORS.gold, size: 18 });
      await P.sleep(500);
      card.getAnimations().forEach(a => a.cancel());
      slot.classList.remove('lit');
    };
  },
});

demo('pixel', {
  title: 'TITAN SLAIN', when: 'A big win: level up, glory',
  build(s) {
    s.innerHTML = `<div class="stars"></div><div class="p-big">READY?</div><div class="p-sub" style="left:50%;top:70%;transform:translateX(-50%)">GLORY <b class="g">3</b></div>`;
    const big = $(s, '.p-big'), g = $(s, '.g');
    return async () => {
      g.textContent = '3';
      sfx.powerup();
      P.flashScreen(s, { color: P.COLORS.gold });
      P.burst(s, { x: s.clientWidth / 2, y: s.clientHeight * 0.3 }, { n: 36, colors: [P.COLORS.gold, P.COLORS.cream, '#c89a22'], speed: 130 });
      await P.bounceLetters(big, 'TITAN SLAIN!');
      await P.countTo(g, 3, 4, { ms: 200, sound: sfx.coin });
      P.burst(s, g, { n: 14, colors: [P.COLORS.gold], speed: 60, size: 4 });
      await P.sleep(600);
    };
  },
});

demo('pixel', {
  title: 'LEWIS SPEAKS', when: 'Narration in a dialogue box',
  build(s) {
    const line = (lines.find(l => l.id === 'turn')?.en ?? 'Your turn, my friend.').replace(/\*/g, '');
    s.innerHTML = `<div class="p-scene" style="background-image:url(${ART}pixel-tiger.png);opacity:.5"></div>
      <div class="p-box"><img src="${ART}pixel-baul.png" alt=""><div class="who">LEWIS</div><div class="say"></div><span class="more" hidden>▼</span></div>`;
    const say = $(s, '.say'), more = $(s, '.more');
    return async () => {
      more.hidden = true;
      await P.typewriter(say, line, { cps: 32 });
      more.hidden = false;
      await P.sleep(900);
    };
  },
});

demo('pixel', {
  title: 'NEXT TURN', when: 'Dithered wipe, pass the phone',
  build(s) {
    s.innerHTML = `<div class="p-scene" style="background-image:url(${ART}pixel-tiger.png)"></div><div class="p-banner" hidden>NUSRAT'S TURN<small>▶ PASS THE PHONE</small></div>`;
    const banner = $(s, '.p-banner');
    return async () => {
      sfx.step();
      await P.ditherWipe(s, { close: true });
      banner.hidden = false;
      sfx.select();
      await P.sleep(1200);
      banner.hidden = true;
      await P.ditherWipe(s, { close: false });
    };
  },
});

demo('pixel', {
  title: 'DEFEATED', when: 'A monster crumbles to pixels',
  build(s) {
    s.innerHTML = `<div class="stars"></div>${sprite('petni', 'left:calc(50% - 42px);bottom:8%;height:72%;width:84px', 'mon')}<div class="p-label" style="left:50%;top:9%;transform:translateX(-50%)" hidden>DEFEATED</div>`;
    const mon = $(s, '.mon'), label = $(s, '.p-label');
    return async () => {
      mon.style.visibility = '';
      label.hidden = true;
      sfx.hit();
      await P.flashSprite(mon, { times: 3 });
      sfx.fall();
      await P.dissolve(s, mon, { block: 5 });
      label.hidden = false;
      await P.floatText(s, center(s), '+50 XP', { color: P.COLORS.sky, size: 24 });
      await P.sleep(700);
      label.hidden = true;
      mon.style.visibility = '';
    };
  },
});

demo('pixel', {
  title: 'THE REVEAL', when: 'MAJHNODI: the saboteur',
  build(s) {
    s.innerHTML = `<div class="stars"></div><div class="p-label" style="left:50%;top:7%;transform:translateX(-50%)">WHO SANK THE FERRY?</div>
      <div class="p-card">?</div><div class="p-sub reveal" style="left:0;right:0;top:86%;text-align:center" hidden>NASIR WAS THE SABOTEUR</div>`;
    const card = $(s, '.p-card'), sub = $(s, '.reveal');
    return async () => {
      card.getAnimations().forEach(a => a.cancel());
      card.className = 'p-card';
      card.textContent = '?';
      sub.hidden = true;
      sfx.chiproll();
      await P.shake(card, { px: 3, ms: 520, steps: 10 });
      await P.stepFlip(card, () => { card.className = 'p-card red'; card.innerHTML = '<i>!</i>SABOTEUR'; });
      sfx.buzz();
      P.flashScreen(s, { color: '#ff2a3a' });
      P.shake(s);
      sub.hidden = false;
      await P.glitch(sub, 900);
      await P.sleep(700);
    };
  },
});

/* ================================ WIRED INK ================================ */

const at = (x, y) => `left:${x / 4}%;top:${y / 2.5}%`;
const sack = (svg, fill = '#e8d79b') => {
  const g = W.svgEl('g', {}, svg);
  g.innerHTML = `<circle r="7.5" fill="${fill}" stroke="#1d1722" stroke-width="2"/><path d="M-3.5 -6 L0 -10 L3.5 -6" fill="none" stroke="#1d1722" stroke-width="2"/>`;
  return g;
};
const resetCounter = (el, v) => { el.dataset.v = v; el.textContent = v; };

demo('wire', {
  title: 'HARVEST', when: 'SONARGAON: a roll pays out',
  build(s) {
    const hex = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return `${78 + 48 * Math.cos(a)},${125 + 48 * Math.sin(a)}`; }).join(' ');
    const wires = ['M126 125 H190 Q200 125 200 115 V62 Q200 52 210 52 H300', 'M126 125 H300', 'M126 125 H190 Q200 125 200 135 V188 Q200 198 210 198 H300'];
    const ys = [52, 125, 198];
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">
      ${wires.map(d => `<path class="wire" d="${d}"/>`).join('')}
      <polygon points="${hex}" fill="#e8d79b" stroke="#1d1722" stroke-width="3" stroke-linejoin="round"/>
      <g class="tok"><circle cx="78" cy="125" r="19" class="node"/><text x="78" y="134" text-anchor="middle" class="svgbig">8</text></g>
      ${ys.map((y, i) => `<g transform="translate(316 ${y})"><path class="node" d="M-15 8 V-6 L0 -18 L15 -6 V8 Z"/><rect class="lampb" x="-5" y="-5" width="10" height="10" rx="1"/>${i === 1 ? '<path class="node" d="M15 8 V-2 L24 -9 L33 -2 V8 Z"/>' : ''}</g>`).join('')}
    </svg>
    <div class="w-lbl plain" style="${at(78, 190)}">RICE FIELD</div>
    ${['RAFIQ', 'NUSRAT · CITY', 'JOYA'].map((n, i) => `<div class="w-lbl" style="${at(362, ys[i])}">${n.split(' · ')[0]}<b class="cnt">0</b></div>`).join('')}`;
    const svg = $(s, 'svg'), paths = [...s.querySelectorAll('path.wire')], lamps = [...s.querySelectorAll('.lampb')], cnts = [...s.querySelectorAll('.cnt')];
    const start = [3, 5, 1], gain = [1, 2, 1], tok = $(s, '.tok');
    cnts.forEach((c, i) => resetCounter(c, start[i]));
    return async () => {
      cnts.forEach((c, i) => resetCounter(c, start[i]));
      lamps.forEach(l => W.lamp(l, false));
      paths.forEach(W.unlit);
      sfx.chiproll();
      W.tag(s, 19.5, 26, 'ROLLED 8');
      await tok.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }).finished;
      await Promise.all(paths.map((p, i) => W.flow(p, { ms: 760, sound: i === 0 })));
      await Promise.all(paths.map(async (p, i) => {
        const g = sack(svg);
        await W.ride(p, g, { ms: 820 + i * 120 });
        g.remove();
        W.lamp(lamps[i]);
        W.tag(s, 66, ys[i] / 2.5 - 8, `+${gain[i]} RICE`);
        await W.odometer(cnts[i], start[i] + gain[i]);
      }));
      await P.sleep(700);
      paths.forEach(W.unlit);
    };
  },
});

demo('wire', {
  title: 'PLUG IN', when: 'Build a village: it goes live',
  build(s) {
    const cableA = 'M200 -12 C200 20 200 40 200 62', cableB = 'M200 -12 C200 60 200 120 200 160';
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">
      <path class="wire thin dash" d="M24 200 H376"/><path class="wire thin dash" d="M200 214 V250"/>
      <circle cx="200" cy="200" r="17" class="node"/><rect x="192" y="193" width="4" height="12" class="inkfill"/><rect x="204" y="193" width="4" height="12" class="inkfill"/>
      <path class="wire cable" d="${cableA}"/>
      <g class="plug"><rect x="185" y="60" width="30" height="34" rx="6" class="node"/><rect x="185" y="60" width="30" height="9" rx="4" fill="#1d1722"/><rect x="192" y="94" width="4" height="12" class="inkfill"/><rect x="204" y="94" width="4" height="12" class="inkfill"/></g>
      <g class="house" style="opacity:0"><path class="node hp" d="M236 214 V190 L256 172 L276 190 V214 Z"/><rect class="lampb" x="250" y="194" width="12" height="12" rx="1"/></g>
      <polyline class="wire thin lead" points="270,176 300,120 318,120" style="opacity:0"/>
    </svg>
    <div class="w-callout" style="left:79.5%;top:48%;transform:translateY(-50%)">VILLAGE BUILT<small>+1 glory, harvests now</small></div>
    <div class="w-lbl" style="${at(54, 34)}">GLORY<b class="glory">4</b></div>`;
    const svg = $(s, 'svg'), plug = $(s, '.plug'), cable = $(s, '.cable'), house = $(s, '.house'), lead = $(s, '.lead'), call = $(s, '.w-callout'), glory = $(s, '.glory');
    const lampEl = $(s, '.house .lampb');
    return async () => {
      plug.getAnimations().forEach(a => a.cancel());
      cable.setAttribute('d', cableA);
      house.style.opacity = 0; lead.style.opacity = 0; call.classList.remove('open');
      W.lamp(lampEl, false);
      resetCounter(glory, 4);
      sfx.click();
      await Promise.all([W.snapTo(plug, 0, 98, { ms: 560 }), W.morph(cable, cableB, { ms: 560 })]);
      sfx.snap();
      await W.spark(svg, 200, 200);
      house.style.opacity = 1;
      await W.drawIn($(s, '.hp'), { ms: 420 });
      W.lamp(lampEl);
      lead.style.opacity = 1;
      await W.drawIn(lead, { ms: 320 });
      call.classList.add('open');
      sfx.tick();
      await W.odometer(glory, 5);
      await P.sleep(900);
    };
  },
});

demo('wire', {
  title: 'CLOSE THE DEAL', when: 'A trade between two players',
  build(s) {
    const panel = (x, name, r, t, cls) => `<div class="w-panel ${cls}" style="left:${x}%;top:26%;width:24%;height:48%"><span class="nm">${name}</span><span class="row">RICE <b class="r">${r}</b></span><span class="row">TEA <b class="t">${t}</b></span></div>`;
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">
      <path class="wire" d="M110 125 H166"/><path class="wire" d="M234 125 H290"/>
      <path class="trp" d="M110 125 H290" fill="none" stroke="none"/>
      <circle cx="232" cy="125" r="6" class="node"/>
      <g class="lever" style="transform-origin:168px 125px"><line x1="168" y1="125" x2="238" y2="125" stroke="#1d1722" stroke-width="6" stroke-linecap="round"/><circle cx="216" cy="125" r="8" fill="#d9483b" stroke="#1d1722" stroke-width="2.5"/></g>
      <circle cx="168" cy="125" r="7" class="inkfill"/>
    </svg>
    ${panel(3, 'RAFIQ', 7, 0, 'pa')}${panel(73, 'NUSRAT', 2, 3, 'pb')}
    <div class="w-lbl plain" style="${at(200, 160)}">KNIFE SWITCH</div>
    <div class="w-stamp" style="top:80%">DEAL DONE</div>`;
    const svg = $(s, 'svg'), lever = $(s, '.lever'), trp = $(s, '.trp'), stamp = $(s, '.w-stamp');
    const [ar, at_, br, bt] = ['.pa .r', '.pa .t', '.pb .r', '.pb .t'].map(q => $(s, q));
    const setLever = a => { lever.getAnimations().forEach(x => x.cancel()); lever.style.transform = `rotate(${a}deg)`; lever.dataset.angle = a; };
    setLever(-38);
    return async () => {
      setLever(-38);
      [[ar, 7], [at_, 0], [br, 2], [bt, 3]].forEach(([e, v]) => resetCounter(e, v));
      stamp.getAnimations().forEach(x => x.cancel());
      W.unlit(trp);
      sfx.click();
      await W.swing(lever, 0, { ms: 380 });
      sfx.snap();
      W.spark(svg, 232, 125, { n: 7, r: 16 });
      await W.flow(trp, { ms: 650, pulses: 2 });
      const rice = sack(svg), tea = sack(svg, '#7fb069');
      await Promise.all([W.ride(trp, rice, { ms: 1000 }), W.ride(trp, tea, { ms: 1000, reverse: true })]);
      rice.remove(); tea.remove();
      W.tag(s, 15, 20, '−2 RICE', { good: false }); W.tag(s, 85, 20, '+2 RICE');
      await Promise.all([W.odometer(ar, 5), W.odometer(br, 4)]);
      W.tag(s, 15, 20, '+1 TEA'); W.tag(s, 85, 20, '−1 TEA', { good: false });
      await Promise.all([W.odometer(at_, 1), W.odometer(bt, 2)]);
      sfx.snap();
      await stamp.animate([{ opacity: 0, transform: 'translate(-50%, -50%) rotate(-8deg) scale(1.8)' }, { opacity: 1, transform: 'translate(-50%, -50%) rotate(-8deg) scale(1)' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' }).finished;
      await P.sleep(900);
      W.unlit(trp);
    };
  },
});

demo('wire', {
  title: 'CYCLONE SIGNAL', when: 'SONARGAON: the warning gauge',
  build(s) {
    const cx = 200, cy = 214, r = 150;
    const pt = (v, rr) => { const a = Math.PI + v / 10 * Math.PI; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
    const ticks = Array.from({ length: 11 }, (_, v) => { const [x1, y1] = pt(v, r - 14), [x2, y2] = pt(v, r), [tx, ty] = pt(v, r - 30); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1d1722" stroke-width="${v % 5 ? 2 : 3.5}"/><text x="${tx}" y="${ty + 4}" text-anchor="middle" class="svgtxt">${v}</text>`; }).join('');
    const [ax, ay] = pt(8, r), [bx, by] = pt(10, r);
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">
      <path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#1d1722" stroke-width="3"/>
      <path d="M${ax} ${ay} A${r} ${r} 0 0 1 ${bx} ${by}" fill="none" stroke="#d9483b" stroke-width="10"/>
      ${ticks}
      <g class="needle" style="transform-origin:${cx}px ${cy}px"><path d="M${cx - 5} ${cy} L${cx} ${cy - r + 26} L${cx + 5} ${cy} Z" fill="#1d1722"/></g>
      <circle cx="${cx}" cy="${cy}" r="10" class="node"/>
      <circle cx="362" cy="36" r="13" class="lampb warn"/>
    </svg>
    <div class="w-lbl" style="${at(200, 168)}">SIGNAL<b class="read">6</b></div>
    <div class="w-lbl plain" style="${at(362, 64)}">WARNING</div>`;
    const needle = $(s, '.needle'), read = $(s, '.read'), warn = $(s, '.warn');
    const setNeedle = v => { needle.getAnimations().forEach(x => x.cancel()); needle.style.transform = `rotate(${(v - 5) * 18}deg)`; needle.dataset.angle = (v - 5) * 18; };
    setNeedle(6);
    return async () => {
      setNeedle(6); resetCounter(read, 6); W.lamp(warn, false);
      for (const v of [7, 8, 9, 10]) {
        sfx.tick();
        await Promise.all([W.swing(needle, (v - 5) * 18, { ms: 520 }), W.odometer(read, v)]);
        if (v >= 8) { W.lamp(warn, v % 2 === 0); W.tag(s, 50, 30, v === 10 ? 'SIGNAL 10' : `SIGNAL ${v}`, { good: false, ms: 900 }); }
        await P.sleep(240);
      }
      s.classList.add('quake');
      sfx.thunder();
      W.tag(s, 50, 18, 'LANDFALL!', { good: false, ms: 1500 });
      for (let i = 0; i < 4; i++) { W.lamp(warn, i % 2 === 0); await P.sleep(220); }
      s.classList.remove('quake');
      W.lamp(warn, false);
      await Promise.all([W.swing(needle, 0, { ms: 900, wobble: 0.05 }), W.odometer(read, 5, { ms: 700 })]);
      W.tag(s, 50, 30, 'RESETS TO 5', { ms: 1200 });
      await P.sleep(900);
    };
  },
});

demo('wire', {
  title: 'PAY THE TOLL', when: 'SONARGAON: sailing past a port',
  build(s) {
    const r1 = 'M-14 192 C 80 140, 140 232, 220 176', r2 = 'M220 176 C 260 156, 340 118, 414 150';
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">
      <path d="M-14 192 C 80 140, 140 232, 220 176 C 260 156, 340 118, 414 150" fill="none" stroke="#cfe6ea" stroke-width="34" stroke-linecap="round"/>
      <path d="M-14 192 C 80 140, 140 232, 220 176 C 260 156, 340 118, 414 150" fill="none" stroke="#1d1722" stroke-width="1.5" stroke-dasharray="3 9"/>
      <path class="r1" d="${r1}" fill="none"/><path class="r2" d="${r2}" fill="none"/>
      <path class="wire thin branch" d="M232 140 H340 Q350 140 350 130 V72"/>
      <rect x="206" y="124" width="28" height="22" rx="4" class="node"/><path d="M204 124 L220 112 L236 124" class="node"/>
      <g class="bar" style="transform-origin:220px 146px"><line x1="220" y1="146" x2="220" y2="204" stroke="#d9483b" stroke-width="6" stroke-linecap="round"/></g>
      <circle cx="350" cy="56" r="16" class="node"/><text x="350" y="62" text-anchor="middle" style="font:700 17px var(--bangla);fill:#1d1722">৳</text>
      <g class="boat"><path d="M-16 0 Q0 11 16 0 Z" fill="#8a5a3a" stroke="#1d1722" stroke-width="2"/><path d="M0 -2 V-24 L13 -6 Z" fill="#fbf5e8" stroke="#1d1722" stroke-width="2"/></g>
    </svg>
    <div class="w-lbl" style="${at(64, 40)}">RAFIQ'S GOLD<b class="ga">12</b></div>
    <div class="w-lbl" style="${at(250, 44)}">NUSRAT'S PORT<b class="gb">8</b></div>`;
    const svg = $(s, 'svg'), boat = $(s, '.boat'), bar = $(s, '.bar'), branch = $(s, '.branch'), ga = $(s, '.ga'), gb = $(s, '.gb');
    const [p1, p2] = [$(s, '.r1'), $(s, '.r2')];
    const setBar = a => { bar.getAnimations().forEach(x => x.cancel()); bar.style.transform = `rotate(${a}deg)`; bar.dataset.angle = a; };
    const park = () => { const p = p1.getPointAtLength(0); boat.setAttribute('transform', `translate(${p.x + 30} ${p.y - 16})`); };
    park();
    return async () => {
      setBar(0); resetCounter(ga, 12); resetCounter(gb, 8); W.unlit(branch); park();
      await W.ride(p1, boat, { ms: 1300 });
      sfx.click();
      W.tag(s, 55, 40, 'TOLL 2', { good: false });
      await W.flow(branch, { ms: 480, pulses: 1, sound: false });
      await Promise.all([0, 1].map(async i => {
        await P.sleep(i * 200);
        const coin = W.svgEl('g', {}, svg);
        coin.innerHTML = '<circle r="7" fill="#f0a23a" stroke="#1d1722" stroke-width="2"/>';
        await W.ride(branch, coin, { ms: 620 });
        coin.remove();
        sfx.coin();
      }));
      await Promise.all([W.odometer(ga, 10), W.odometer(gb, 10)]);
      sfx.click();
      await W.swing(bar, -84, { ms: 520 });
      await W.ride(p2, boat, { ms: 1100 });
      W.unlit(branch);
      await P.sleep(300);
    };
  },
});

demo('wire', {
  title: 'CALLOUTS', when: 'How to Play draws its notes in',
  build(s) {
    const notes = [
      { a: [104, 92], pts: '104,92 150,44 236,44', y: 44, t: 'EYES', d: 'Sees 6× better at night' },
      { a: [146, 132], pts: '146,132 236,124', y: 124, t: 'STRIPES', d: 'Every pattern is unique' },
      { a: [86, 206], pts: '86,206 150,206 236,206', y: 206, t: 'PAWS', d: 'Silent on mangrove mud' },
    ];
    s.innerHTML = `<img class="w-img" src="${ART}ink-tiger.png" alt="" style="left:4%;top:7%;width:46%;height:86%">
      <svg viewBox="0 0 400 250" aria-hidden="true">${notes.map(n => `<polyline class="wire thin lead" points="${n.pts}" style="opacity:0"/><circle class="dot" cx="${n.a[0]}" cy="${n.a[1]}" r="5" fill="#d9483b" stroke="#fbf5e8" stroke-width="2" style="opacity:0;transform-origin:${n.a[0]}px ${n.a[1]}px"/>`).join('')}</svg>
      ${notes.map(n => `<div class="w-callout" style="left:59%;top:${n.y / 2.5}%;transform:translateY(-50%)"><span class="t"></span><small></small></div>`).join('')}`;
    const leads = [...s.querySelectorAll('.lead')], dots = [...s.querySelectorAll('.dot')], calls = [...s.querySelectorAll('.w-callout')];
    return async () => {
      leads.forEach(l => (l.style.opacity = 0)); dots.forEach(d => (d.style.opacity = 0));
      calls.forEach(c => { c.classList.remove('open'); $(c, '.t').textContent = ''; $(c, 'small').textContent = ''; });
      for (let i = 0; i < notes.length; i++) {
        dots[i].style.opacity = 1;
        sfx.tick();
        await dots[i].animate([{ transform: 'scale(0)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 260 }).finished;
        leads[i].style.opacity = 1;
        await W.drawIn(leads[i], { ms: 380 });
        calls[i].classList.add('open');
        sfx.click();
        await W.typeIn($(calls[i], '.t'), notes[i].t, { cps: 30 });
        await W.typeIn($(calls[i], 'small'), notes[i].d, { cps: 70 });
      }
      await P.sleep(900);
    };
  },
});

demo('wire', {
  title: 'SONAR PING', when: 'NOUJUDDHO: a shot hits or misses',
  build(s) {
    const ox = 60, oy = 38, c = 28, cols = 10, rows = 6;
    const grid = [...Array(cols + 1)].map((_, i) => `<line x1="${ox + i * c}" y1="${oy}" x2="${ox + i * c}" y2="${oy + rows * c}" stroke="#1d1722" stroke-opacity=".35"/>`).join('') +
      [...Array(rows + 1)].map((_, j) => `<line x1="${ox}" y1="${oy + j * c}" x2="${ox + cols * c}" y2="${oy + j * c}" stroke="#1d1722" stroke-opacity=".35"/>`).join('') +
      [...'ABCDEFGHIJ'].map((L, i) => `<text x="${ox + i * c + c / 2}" y="${oy - 8}" text-anchor="middle" class="svgtxt">${L}</text>`).join('') +
      [...Array(rows)].map((_, j) => `<text x="${ox - 12}" y="${oy + j * c + c / 2 + 4}" text-anchor="middle" class="svgtxt">${j + 1}</text>`).join('');
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true"><rect x="${ox}" y="${oy}" width="${cols * c}" height="${rows * c}" fill="#e6f1ef"/>${grid}<g class="marks"></g></svg><div class="w-lbl" style="${at(200, 234)}">TARGET <span class="tg">G3</span></div>`;
    const svg = $(s, 'svg'), marks = $(s, '.marks'), tg = $(s, '.tg');
    let k = 0;
    return async () => {
      marks.innerHTML = '';
      const hit = k++ % 2 === 0, [ci, ri] = hit ? [6, 2] : [2, 4];
      const x = ox + ci * c + c / 2, y = oy + ri * c + c / 2;
      tg.textContent = `${'ABCDEFGHIJ'[ci]}${ri + 1}`;
      const h = W.svgEl('line', { x1: ox, y1: y, x2: x, y2: y, stroke: '#13867f', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, marks);
      const v = W.svgEl('line', { x1: x, y1: oy, x2: x, y2: y, stroke: '#13867f', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, marks);
      sfx.tick();
      await Promise.all([h.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }).finished, v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }).finished]);
      await W.ping(svg, x, y, { r: 56 });
      if (hit) {
        W.svgEl('rect', { x: x - c / 2, y: y - c / 2, width: c, height: c, fill: '#d9483b', 'fill-opacity': 0.25 }, marks);
        const a = W.svgEl('line', { x1: x - 9, y1: y - 9, x2: x + 9, y2: y + 9, stroke: '#d9483b', 'stroke-width': 4, 'stroke-linecap': 'round' }, marks);
        const b = W.svgEl('line', { x1: x + 9, y1: y - 9, x2: x - 9, y2: y + 9, stroke: '#d9483b', 'stroke-width': 4, 'stroke-linecap': 'round' }, marks);
        await W.drawIn(a, { ms: 160 }); await W.drawIn(b, { ms: 160 });
        W.spark(svg, x, y, { color: '#d9483b' });
        W.tag(s, x / 4, y / 2.5 - 12, 'HIT!', { good: false });
      } else {
        const o = W.svgEl('circle', { cx: x, cy: y, r: 8, fill: 'none', stroke: '#13867f', 'stroke-width': 3 }, marks);
        await W.drawIn(o, { ms: 300 });
        sfx.whisper();
        W.tag(s, x / 4, y / 2.5 - 12, 'MISS');
      }
      await P.sleep(1300);
    };
  },
});

demo('wire', {
  title: 'REROUTE', when: 'A cyclone cuts a route: the circuit changes',
  build(s) {
    const feed = 'M56 125 H108', top = 'M120 113 V70 H300 V125 H342', low = 'M120 137 V180 H300 V125 H342';
    s.innerHTML = `<svg viewBox="0 0 400 250" aria-hidden="true">
      <path class="wire feed" d="${feed}"/><path class="wire top" d="${top}"/><path class="wire low" d="${low}"/>
      <path class="wire cut cutA" d="M120 113 V70 H196" style="opacity:0"/><path class="wire cut cutB" d="M224 70 H300 V125 H342" style="opacity:0"/>
      <path class="bolt" d="M214 52 L204 70 L214 70 L206 88" fill="none" stroke="#d9483b" stroke-width="3" stroke-linejoin="round" style="opacity:0"/>
      <circle cx="40" cy="125" r="17" class="node"/><path d="M31 125 Q35.5 116 40 125 T49 125" fill="none" stroke="#1d1722" stroke-width="2.5"/>
      <circle cx="120" cy="125" r="12" class="node"/><g class="ptr" style="transform-origin:120px 125px"><line x1="120" y1="125" x2="120" y2="111" stroke="#1d1722" stroke-width="4" stroke-linecap="round"/></g>
      <circle cx="358" cy="125" r="16" class="lampb dest"/>
    </svg>
    <div class="w-lbl plain" style="${at(40, 158)}">RAFIQ'S<br>FIELDS</div>
    <div class="w-lbl plain" style="${at(358, 158)}">CHANDPUR<br>PORT</div>
    <div class="w-lbl plain" style="${at(84, 100)}">SWITCH</div>`;
    const svg = $(s, 'svg'), [pf, pt, pl] = ['.feed', '.top', '.low'].map(q => $(s, q)), [ca, cb, bolt] = ['.cutA', '.cutB', '.bolt'].map(q => $(s, q));
    const ptr = $(s, '.ptr'), dest = $(s, '.dest');
    const setPtr = a => { ptr.getAnimations().forEach(x => x.cancel()); ptr.style.transform = `rotate(${a}deg)`; ptr.dataset.angle = a; };
    return async () => {
      [pf, pt, pl].forEach(W.unlit); setPtr(0); W.lamp(dest, false);
      pt.style.opacity = 1; ca.style.opacity = cb.style.opacity = bolt.style.opacity = 0;
      await W.flow(pf, { ms: 380, pulses: 1 });
      await W.flow(pt, { ms: 900, sound: false });
      W.lamp(dest);
      await P.sleep(500);
      sfx.thunder();
      s.classList.add('quake');
      W.spark(svg, 210, 70, { color: '#d9483b' });
      W.unlit(pt); pt.style.opacity = 0; ca.style.opacity = cb.style.opacity = bolt.style.opacity = 1;
      W.lamp(dest, false);
      W.tag(s, 52.5, 16, 'ROUTE CUT', { good: false });
      await P.sleep(800);
      s.classList.remove('quake');
      sfx.click();
      await W.swing(ptr, 180, { ms: 620 });
      await W.flow(pl, { ms: 900 });
      W.lamp(dest);
      W.tag(s, 52.5, 84, 'REROUTED');
      await P.sleep(1000);
      [pf, pl].forEach(W.unlit);
    };
  },
});

/* ============================== page controls ============================== */

document.querySelectorAll('[data-all]').forEach(b => b.addEventListener('click', async () => {
  unlock();
  if (b.disabled) return;
  b.disabled = true;
  for (const run of runs[b.dataset.all]) { await run(); await P.sleep(250); }
  b.disabled = false;
}));
const crt = document.querySelector('[data-crt]');
crt.addEventListener('click', () => {
  const on = crt.getAttribute('aria-pressed') !== 'true';
  crt.setAttribute('aria-pressed', on);
  crt.textContent = `CRT: ${on ? 'ON' : 'OFF'}`;
  document.querySelectorAll('.pscreen').forEach(s => s.classList.toggle('px-crt', on));
});
