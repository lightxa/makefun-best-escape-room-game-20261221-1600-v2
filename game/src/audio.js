// audio: tiny WebAudio synth — clicks, locks, piano notes, the gramophone tune.
// No audio files; everything is oscillators created on first user gesture.

let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { at = 0, dur = 0.35, type = 'sine', gain = 0.16, slide = 0 } = {}) {
  if (!enabled) return;
  const a = ac(), t0 = a.currentTime + at;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise({ at = 0, dur = 0.12, gain = 0.12, freq = 1800 } = {}) {
  if (!enabled) return;
  const a = ac(), t0 = a.currentTime + at;
  const len = Math.max(1, (dur * a.sampleRate) | 0);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  click() { noise({ dur: 0.05, gain: 0.06, freq: 2600 }); },
  pickup() { tone(880, { dur: 0.14, type: 'triangle' }); tone(1318, { at: 0.07, dur: 0.2, type: 'triangle' }); },
  denied() { tone(196, { dur: 0.22, type: 'square', gain: 0.05 }); tone(185, { at: 0.1, dur: 0.28, type: 'square', gain: 0.05 }); },
  dial() { noise({ dur: 0.06, gain: 0.1, freq: 1100 }); tone(520, { dur: 0.07, type: 'triangle', gain: 0.07 }); },
  unlock() {
    noise({ dur: 0.09, gain: 0.16, freq: 700 });
    tone(392, { at: 0.05, dur: 0.3, type: 'triangle' });
    tone(587, { at: 0.14, dur: 0.34, type: 'triangle' });
    tone(784, { at: 0.24, dur: 0.5, type: 'triangle' });
  },
  creak() { tone(140, { dur: 0.7, type: 'sawtooth', gain: 0.035, slide: 90 }); noise({ dur: 0.6, gain: 0.03, freq: 500 }); },
  snip() { noise({ dur: 0.07, gain: 0.18, freq: 3400 }); noise({ at: 0.12, dur: 0.07, gain: 0.18, freq: 3000 }); },
  spark() { noise({ dur: 0.16, gain: 0.14, freq: 4200 }); tone(1568, { dur: 0.25, type: 'triangle', gain: 0.08 }); },
  keypadBeep() { tone(1046, { dur: 0.09, type: 'square', gain: 0.045 }); },
  fanfare() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
      tone(f, { at: i * 0.16, dur: 0.55, type: 'triangle', gain: 0.15 }));
  },
};

export const NOTE_FREQ = { C: 261.6, D: 293.7, E: 329.6, F: 349.2, G: 392.0, A: 440.0, B: 493.9 };

export function pianoNote(note) {
  const f = NOTE_FREQ[note];
  tone(f, { dur: 1.1, type: 'triangle', gain: 0.2 });
  tone(f * 2, { dur: 0.5, gain: 0.05 });
  tone(f * 3, { dur: 0.22, gain: 0.018 });
}

export function gramophoneTune(tune) {
  // Scratchy record: soft crackle under a warbling music-box melody.
  noise({ dur: 2.6, gain: 0.016, freq: 5200 });
  tune.forEach((note, i) => {
    const f = NOTE_FREQ[note];
    tone(f, { at: 0.25 + i * 0.48, dur: 0.62, type: 'sine', gain: 0.17, slide: 6 });
    tone(f * 2, { at: 0.25 + i * 0.48, dur: 0.3, gain: 0.04 });
  });
}
