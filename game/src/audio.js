// Tiny procedural sound for Twinlight Atelier: WebAudio chimes only,
// created on the first user gesture, mutable with M or the speaker button.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  if (ac.state === 'suspended') ac.resume();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function soundFound(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.22, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.30, 'sine', 0.11);
}
export function soundWrong() {
  tone(180, 0, 0.20, 'triangle', 0.10);
  tone(150, 0.08, 0.24, 'triangle', 0.08);
}
export function soundHint() {
  tone(990, 0, 0.18, 'sine', 0.07);
  tone(1320, 0.12, 0.22, 'sine', 0.06);
}
export function soundComplete() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.12));
}
export function soundClick() {
  tone(520, 0, 0.08, 'triangle', 0.05);
}
