// Emberfall Reliquary — synthesized WebAudio: no audio files, everything is oscillators.
let ctx = null, muted = false, musicTimer = null, step = 0;
export function setMuted(m) { muted = m; if (m) stopMusic(); }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.15, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur = 0.12, vol = 0.1, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const g = a.createGain(); g.gain.value = vol;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  card() { noise(0.07, 0.06); tone(520, 0.08, 'triangle', 0.05, 760); },
  hit() { noise(0.13, 0.14); tone(150, 0.14, 'square', 0.07, 70); },
  block() { tone(300, 0.1, 'triangle', 0.09, 240); tone(450, 0.08, 'sine', 0.06, null, 0.03); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); },
  flare() { noise(0.45, 0.16); tone(180, 0.5, 'sawtooth', 0.07, 880); tone(880, 0.4, 'sine', 0.08, 1320, 0.08); },
  coin() { tone(990, 0.09, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, null, 0.07); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.18, 'sine', 0.07, null, i * 0.09)); },
  death() { tone(392, 0.5, 'triangle', 0.1, 98); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.16)); },
  click() { tone(700, 0.05, 'triangle', 0.05); },
  turn() { tone(440, 0.09, 'sine', 0.05, 330); },
};
// Slow drowned-bell arpeggio in D minor; intensity raises tempo in combat.
const NOTES = [146.83, 220, 293.66, 349.23, 440, 349.23, 293.66, 220];
export function startMusic(intense = false) {
  stopMusic(); if (muted) return;
  const tick = () => {
    tone(NOTES[step % NOTES.length], 0.9, 'sine', 0.035);
    if (step % 4 === 0) tone(73.42, 1.6, 'sine', 0.05);
    step++;
  };
  tick();
  musicTimer = setInterval(tick, intense ? 620 : 940);
}
export function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
