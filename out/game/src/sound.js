// Sound, synthesized live with WebAudio: no audio files, no network.
// A coin clink, a hammer thud, a button click and the day-end bell.

let audio = null;

function ensureAudio() {
  if (audio) return audio;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
  } catch {
    return null;
  }
  return audio;
}

function tone(freq, start, length, type, volume) {
  const ctx = ensureAudio();
  if (!ctx || ctx.state === 'suspended') return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.02);
}

export const sounds = {
  unlock() {
    const ctx = ensureAudio();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  },
  coin(muted) {
    if (muted) return;
    tone(1320, 0, 0.09, 'sine', 0.12);
    tone(1760, 0.07, 0.14, 'sine', 0.1);
  },
  build(muted) {
    if (muted) return;
    tone(180, 0, 0.12, 'triangle', 0.2);
    tone(90, 0.05, 0.16, 'sine', 0.22);
  },
  click(muted) {
    if (muted) return;
    tone(660, 0, 0.05, 'square', 0.05);
  },
  bell(muted) {
    if (muted) return;
    tone(880, 0, 0.5, 'sine', 0.14);
    tone(1174, 0.12, 0.5, 'sine', 0.1);
    tone(1568, 0.24, 0.7, 'sine', 0.08);
  },
  sad(muted) {
    if (muted) return;
    tone(220, 0, 0.25, 'sawtooth', 0.05);
    tone(174, 0.18, 0.35, 'sawtooth', 0.05);
  },
};
