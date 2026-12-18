// EMBER LEDGER sound: tiny WebAudio synth, no audio files. Starts only
// after the first user gesture, so the console stays clean.
let ctx = null, master = null, musicTimer = null, step = 0;
const NOTES = [220, 261.63, 329.63, 392, 329.63, 261.63, 196, 261.63];

export function unlockAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.16; master.connect(ctx.destination);
    startMusic();
  } catch (e) { ctx = null; }
}
function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || !master) return;
  const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.5, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.02);
}
function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (!ctx || ctx.state !== "running") return;
    tone(NOTES[step % NOTES.length], 0.9, "triangle", 0.10);
    if (step % 4 === 0) tone(NOTES[step % NOTES.length] / 2, 1.6, "sine", 0.14);
    step++;
  }, 620);
}
export const sfx = {
  play() { tone(520, 0.16, "triangle", 0.4, 780); },
  burn() { tone(300, 0.4, "sawtooth", 0.16, 90); tone(880, 0.25, "sine", 0.2, 1320); },
  hit() { tone(140, 0.22, "square", 0.32, 60); },
  counter() { tone(740, 0.18, "sine", 0.4); setTimeout(() => tone(1108, 0.28, "sine", 0.4), 90); },
  heal() { tone(523, 0.3, "sine", 0.3, 784); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, "triangle", 0.42), i * 140)); },
  lose() { [392, 329, 261, 196].forEach((f, i) => setTimeout(() => tone(f, 0.6, "triangle", 0.36), i * 180)); },
  click() { tone(660, 0.07, "sine", 0.22); },
};
export function setMuted(muted) { if (master) master.gain.value = muted ? 0 : 0.16; }
