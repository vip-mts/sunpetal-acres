// Sunpetal Acres — sounds: tiny WebAudio synth, no audio files, no network.
// Every effect is a few oscillators or filtered noise, built on first use.
let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

/** One short tone: frequency, duration, waveform, volume, optional slide. */
function tone(freq, seconds, type = 'sine', volume = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** Filtered noise burst (water splash, digging). */
function noise(seconds, filterFreq = 1200, volume = 0.1, delay = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start(start);
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.14, 300); noise(0.08, 900, 0.05); },
  water() { noise(0.35, 1600, 0.12); tone(900, 0.3, 'sine', 0.04, 500, 0.05); },
  till() { noise(0.18, 500, 0.14); tone(180, 0.1, 'triangle', 0.1, 120); },
  harvest() { tone(523, 0.12, 'triangle', 0.13); tone(659, 0.12, 'triangle', 0.13, null, 0.09); tone(784, 0.2, 'triangle', 0.13, null, 0.18); },
  coin() { tone(988, 0.1, 'sine', 0.12); tone(1319, 0.22, 'sine', 0.12, null, 0.08); },
  buy() { tone(660, 0.09, 'square', 0.05); tone(880, 0.14, 'square', 0.05, null, 0.08); },
  error() { tone(160, 0.16, 'sawtooth', 0.07, 120); },
  day() { tone(392, 0.18, 'sine', 0.1); tone(523, 0.18, 'sine', 0.1, null, 0.14); tone(659, 0.3, 'sine', 0.1, null, 0.28); },
  rain() { noise(0.5, 2200, 0.05); },
  goal() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, null, i * 0.1)); },
};
