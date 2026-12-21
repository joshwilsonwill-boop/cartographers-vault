// Tiny WebAudio synth for clicks, clunks and the win chime.
// No audio files. The context is created on the first user gesture,
// so nothing sounds before the player interacts.
let ctx = null;

function ensure() {
  if (typeof window === 'undefined') return null; // headless logic tests
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, lowpass) {
  const ac = ensure();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  click() { tone(1400, 0.05, 'square', 0.03, 900); },
  pickup() { tone(880, 0.12, 'sine', 0.06, 1320); },
  unlock() { noiseBurst(0.08, 0.12, 900); tone(220, 0.18, 'triangle', 0.09, 160); },
  clunk() { noiseBurst(0.16, 0.22, 420); tone(96, 0.28, 'sine', 0.16, 58); },
  thunk() { noiseBurst(0.12, 0.16, 300); tone(80, 0.2, 'sine', 0.12, 52); },
  ratchet() { noiseBurst(0.05, 0.08, 2400); tone(640, 0.05, 'square', 0.025, 480); },
  stud() { tone(523, 0.16, 'sine', 0.07); tone(1046, 0.12, 'sine', 0.04); },
  chime() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.07), i * 130));
  },
};
