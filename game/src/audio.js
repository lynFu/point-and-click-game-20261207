// Original synthesized sound: harbour ambience, bell, pickups, success.
// Everything is generated with WebAudio — no audio files, no network.
let ctx = null, master = null, ambienceStarted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  startAmbience();
}
function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function startAmbience() {
  if (!ctx || ambienceStarted) return;
  ambienceStarted = true;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {           // soft brown noise = distant waves
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
}
export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.07),
  step: () => tone(140 + Math.random() * 40, 0.06, 'sine', 0.025),
  pickup: () => { tone(587, 0.14, 'triangle', 0.12); tone(880, 0.2, 'triangle', 0.12, 0.09); },
  unlock: () => { tone(392, 0.1, 'square', 0.05); tone(784, 0.22, 'triangle', 0.12, 0.1); },
  bell: () => { tone(196, 2.4, 'sine', 0.22); tone(294, 1.8, 'sine', 0.10); tone(523, 0.9, 'sine', 0.05); },
  pour: () => tone(320, 0.7, 'sine', 0.08, 0, 180),
  snip: () => { tone(1400, 0.05, 'square', 0.05); tone(1100, 0.05, 'square', 0.05, 0.14); },
  polish: () => tone(980, 0.5, 'sine', 0.05, 0, 1320),
  match: () => tone(1800, 0.25, 'sawtooth', 0.03, 0, 500),
  success: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.13, i * 0.13)),
  deny: () => tone(220, 0.18, 'triangle', 0.08, 0, 185),
};
