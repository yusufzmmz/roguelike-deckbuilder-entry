// Tiny WebAudio synth: card snaps, hits, coins. No audio files, no
// network — every sound is an oscillator envelope made on the spot.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slide) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  card: () => tone(660, 0.08, 'triangle', 0.12, 990),
  hit: () => tone(160, 0.14, 'sawtooth', 0.14, 70),
  block: () => tone(240, 0.1, 'square', 0.08, 180),
  coin: () => { tone(1180, 0.07, 'sine', 0.1); setTimeout(() => tone(1560, 0.1, 'sine', 0.1), 60); },
  hurt: () => tone(110, 0.2, 'sawtooth', 0.16, 55),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.12), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.12), i * 140)),
  click: () => tone(880, 0.05, 'sine', 0.07),
};
