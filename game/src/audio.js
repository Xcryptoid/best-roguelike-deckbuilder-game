// All sound is synthesised with WebAudio — no audio files, no network.
// Short warm blips for cards, a low thud for hits, a chime for rewards.
let context = null;
function ensureContext() {
  if (!context) {
    try { context = new (window.AudioContext || window.webkitAudioContext)(); } catch { context = null; }
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}
function tone(freq, seconds, type = 'sine', gain = 0.08, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + seconds);
}
export const sfx = {
  card: () => tone(620, 0.12, 'triangle', 0.07, 920),
  hit: () => tone(160, 0.18, 'sawtooth', 0.09, 70),
  guard: () => tone(340, 0.16, 'sine', 0.08, 480),
  ignite: () => { tone(220, 0.3, 'sawtooth', 0.1, 880); tone(1100, 0.2, 'triangle', 0.05); },
  hurt: () => tone(110, 0.25, 'square', 0.07, 60),
  reward: () => { tone(660, 0.15, 'triangle'); setTimeout(() => tone(990, 0.22, 'triangle'), 110); },
  turn: () => tone(440, 0.1, 'triangle', 0.05),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 140)),
};
