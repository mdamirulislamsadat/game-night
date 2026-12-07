// Synthesized sound effects, so games ship no audio files. Browsers only allow
// audio after a tap, so unlock() runs on the first touch or key press.
let ctx = null;
let ambient = null;

export function unlock() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* no audio on this device; games still work */ }
}

function tone(freq, dur, { type = 'sine', gain = 0.2, at = 0, slide = null } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, { gain = 0.3, freq = 800, q = 0.7, type = 'lowpass', at = 0, attack = 0.02 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  src.buffer = buffer;
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

export function vibrate(pattern) {
  try { navigator.vibrate?.(pattern); } catch { /* iOS has no vibration API */ }
}

export const sfx = {
  tap() { tone(660, 0.05, { type: 'triangle', gain: 0.08 }); },
  beat() {
    tone(62, 0.18, { gain: 0.55, slide: 40 });
    tone(56, 0.2, { gain: 0.4, at: 0.22, slide: 38 });
    vibrate([40, 180, 40]);
  },
  reveal() {
    tone(220, 0.7, { type: 'sawtooth', gain: 0.1, slide: 110 });
    tone(330, 0.7, { type: 'sawtooth', gain: 0.07, slide: 165 });
    vibrate(120);
  },
  buzz() {
    tone(140, 0.55, { type: 'square', gain: 0.18 });
    tone(147, 0.55, { type: 'square', gain: 0.18 });
    vibrate(400);
  },
  drum() {
    for (let i = 0; i < 16; i++) tone(90 + i * 4, 0.06, { type: 'square', gain: 0.03 + i * 0.006, at: i * 0.11 });
  },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', gain: 0.15, at: i * 0.12 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: 'triangle', gain: 0.15, at: i * 0.16 })); },
  twist() { [440, 554, 659, 880].forEach((f, i) => tone(f, 0.12, { type: 'square', gain: 0.06, at: i * 0.07 })); },
  chime() {
    tone(880, 1.6, { gain: 0.12 });
    tone(1320, 1.2, { gain: 0.06 });
    tone(1760, 0.8, { gain: 0.03 });
  },
  thunder() {
    noise(2.4, { gain: 0.5, freq: 300, attack: 0.05 });
    noise(1.2, { gain: 0.25, freq: 900, at: 0.1, attack: 0.01 });
    vibrate([60, 60, 200]);
  },
  whisper() { noise(0.9, { gain: 0.12, freq: 2400, q: 3, type: 'bandpass', attack: 0.2 }); },
  scream() {
    tone(900, 0.9, { type: 'sawtooth', gain: 0.1, slide: 300 });
    tone(1200, 0.9, { type: 'sawtooth', gain: 0.06, slide: 500, at: 0.05 });
    vibrate(500);
  },
  creak() { tone(140, 0.8, { type: 'sawtooth', gain: 0.05, slide: 95 }); },

  // 8-bit chip sounds (square waves, like an old cartridge).
  blip() { tone(990, 0.03, { type: 'square', gain: 0.035 }); },
  select() { tone(660, 0.06, { type: 'square', gain: 0.06 }); tone(990, 0.08, { type: 'square', gain: 0.06, at: 0.06 }); },
  hit() {
    noise(0.16, { gain: 0.35, freq: 1800, attack: 0.004 });
    tone(190, 0.14, { type: 'square', gain: 0.12, slide: 55 });
    vibrate(60);
  },
  coin() { tone(988, 0.07, { type: 'square', gain: 0.06 }); tone(1319, 0.28, { type: 'square', gain: 0.06, at: 0.07 }); },
  powerup() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.09, { type: 'square', gain: 0.05, at: i * 0.06 })); },
  step() { noise(0.05, { gain: 0.25, freq: 420, attack: 0.002 }); },
  chiproll() { for (let i = 0; i < 9; i++) tone(180 + Math.random() * 260, 0.03, { type: 'square', gain: 0.04, at: i * 0.055 }); },
  fall() { [784, 659, 523, 392, 262, 196].forEach((f, i) => tone(f, 0.08, { type: 'square', gain: 0.05, at: i * 0.07 })); },

  // Wired Ink sounds: switches, plugs and current.
  click() { noise(0.025, { gain: 0.4, freq: 3200, type: 'highpass', attack: 0.001 }); tone(1800, 0.02, { type: 'square', gain: 0.03 }); },
  snap() { noise(0.07, { gain: 0.45, freq: 1500, q: 1.2, type: 'bandpass', attack: 0.002 }); tone(130, 0.12, { gain: 0.3, slide: 60 }); vibrate(30); },
  zap() { noise(0.25, { gain: 0.18, freq: 4200, type: 'highpass', attack: 0.004 }); tone(2200, 0.2, { type: 'sawtooth', gain: 0.03, slide: 500 }); },
  hum() { tone(110, 0.7, { type: 'sawtooth', gain: 0.035 }); tone(220, 0.7, { gain: 0.03 }); },
  tick() { tone(1400, 0.015, { type: 'square', gain: 0.045 }); },
};

// A low, uneasy drone for night scenes. ambience(true) starts it, false fades it.
export function ambience(on) {
  if (!ctx) return;
  if (on && !ambient) {
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.13;
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain).connect(filter.frequency);
    const oscs = [55, 58.3, 82.4].map(f => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(filter);
      o.start();
      return o;
    });
    filter.connect(out).connect(ctx.destination);
    lfo.start();
    ambient = { out, oscs: [...oscs, lfo] };
  } else if (!on && ambient) {
    const { out, oscs } = ambient;
    ambient = null;
    out.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
    oscs.forEach(o => o.stop(ctx.currentTime + 1.6));
  }
}

// Night cover for the TV's speaker: wind and crickets loud enough that nobody
// hears who is tapping their phone while eyes are closed. nightSounds(false) fades it.
let night = null;
export function nightSounds(on) {
  if (!ctx) return;
  if (on && !night) {
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 2.5);
    out.connect(ctx.destination);
    // Wind: four seconds of noise, looped, through a slowly sweeping band.
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5; }
    const wind = ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 420;
    band.Q.value = 0.6;
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.07;
    depth.gain.value = 260;
    lfo.connect(depth).connect(band.frequency);
    wind.connect(band).connect(out);
    wind.start();
    lfo.start();
    // Crickets: short high chirps at uneven times.
    const chirp = () => {
      if (!night) return;
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) tone(4300 + Math.random() * 300, 0.035, { gain: 0.025, at: i * 0.07 });
      night.timer = setTimeout(chirp, 500 + Math.random() * 1600);
    };
    night = { out, nodes: [wind, lfo], timer: null };
    chirp();
  } else if (!on && night) {
    const { out, nodes, timer } = night;
    night = null;
    clearTimeout(timer);
    out.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
    nodes.forEach(n => n.stop(ctx.currentTime + 1.6));
  }
}
