/**
 * MeowMinum v4.0.0 — Expressive Web Audio Synthesizer
 * - 4 selectable feline meow voice styles (kitten, soft, sassy, purr)
 * - Water sip, snack crunch, mini-game catch, and level-up fanfare
 * - Zero-file Ambient Focus Audio (gentle rain & flowing stream)
 */

let audioCtx = null;
let currentMeowVoice = 'kitten';
let ambientNodes = null;
let currentAmbientMode = 'off';

export const MEOW_VOICES = [
  { id: 'kitten', emoji: '🐣', name: 'Anak Kucing', desc: 'Ceria, tinggi & imut' },
  { id: 'soft', emoji: '🌸', name: 'Meong Lembut', desc: 'Halus & menenangkan' },
  { id: 'sassy', emoji: '😼', name: 'Galak Lucu', desc: 'Tegas biar nggak lupa minum' },
  { id: 'purr', emoji: '💤', name: 'Purr Santai', desc: 'Dengkuran lembut & hangat' },
];

export function setMeowVoice(voiceId) {
  if (MEOW_VOICES.some((v) => v.id === voiceId)) {
    currentMeowVoice = voiceId;
  }
}

export function getMeowVoice() {
  return currentMeowVoice;
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  getAudioContext();
}

function synthMeowVoice(ctx, startTime, {
  baseFreq = 580,
  peakFreq = 860,
  endFreq = 500,
  duration = 0.42,
  gain = 0.16,
  wave = 'triangle',
} = {}) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();

  osc1.type = wave;
  osc2.type = 'sine';

  osc1.frequency.setValueAtTime(baseFreq, startTime);
  osc1.frequency.exponentialRampToValueAtTime(peakFreq, startTime + duration * 0.34);
  osc1.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

  osc2.frequency.setValueAtTime(baseFreq * 2, startTime);
  osc2.frequency.exponentialRampToValueAtTime(peakFreq * 2.01, startTime + duration * 0.34);
  osc2.frequency.exponentialRampToValueAtTime(endFreq * 1.98, startTime + duration);

  filter.type = 'bandpass';
  filter.Q.setValueAtTime(3.0, startTime);
  filter.frequency.setValueAtTime(1100, startTime);
  filter.frequency.exponentialRampToValueAtTime(2150, startTime + duration * 0.32);
  filter.frequency.exponentialRampToValueAtTime(950, startTime + duration);

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gain, startTime + 0.045);
  env.gain.exponentialRampToValueAtTime(gain * 0.72, startTime + duration * 0.65);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  const mix2 = ctx.createGain();
  mix2.gain.value = 0.32;

  osc1.connect(filter);
  osc2.connect(mix2);
  mix2.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + duration + 0.03);
  osc2.stop(startTime + duration + 0.03);
}

function getVoiceParams(voice = currentMeowVoice) {
  switch (voice) {
    case 'soft':
      return { mult: 0.86, durMult: 1.18, wave: 'sine', gainMult: 0.85 };
    case 'sassy':
      return { mult: 0.76, durMult: 0.9, wave: 'sawtooth', gainMult: 0.65 };
    case 'purr':
      return { mult: 0.68, durMult: 1.25, wave: 'sine', gainMult: 0.8 };
    case 'kitten':
    default:
      return { mult: 1.08, durMult: 0.95, wave: 'triangle', gainMult: 1.0 };
  }
}

export function playMeow(style = 'remind', voiceOverride = null) {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.02;
  const vp = getVoiceParams(voiceOverride || currentMeowVoice);

  if (style === 'remind') {
    synthMeowVoice(ctx, now, {
      baseFreq: 560 * vp.mult,
      peakFreq: 860 * vp.mult,
      endFreq: 620 * vp.mult,
      duration: 0.28 * vp.durMult,
      gain: 0.2 * vp.gainMult,
      wave: vp.wave,
    });
    synthMeowVoice(ctx, now + 0.34, {
      baseFreq: 600 * vp.mult,
      peakFreq: 930 * vp.mult,
      endFreq: 510 * vp.mult,
      duration: 0.48 * vp.durMult,
      gain: 0.22 * vp.gainMult,
      wave: vp.wave,
    });
    return true;
  }

  if (style === 'happy') {
    synthMeowVoice(ctx, now, {
      baseFreq: 640 * vp.mult,
      peakFreq: 1020 * vp.mult,
      endFreq: 760 * vp.mult,
      duration: 0.3 * vp.durMult,
      gain: 0.16 * vp.gainMult,
      wave: vp.wave,
    });
    return true;
  }

  synthMeowVoice(ctx, now, {
    baseFreq: 520 * vp.mult,
    peakFreq: 760 * vp.mult,
    endFreq: 590 * vp.mult,
    duration: 0.26 * vp.durMult,
    gain: 0.13 * vp.gainMult,
    wave: vp.wave,
  });
  return true;
}

export function playSip() {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.01;
  const notes = [
    { start: 0, f0: 420, f1: 780, dur: 0.11, gain: 0.12 },
    { start: 0.1, f0: 580, f1: 1040, dur: 0.14, gain: 0.13 },
  ];
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.f0, now + n.start);
    osc.frequency.exponentialRampToValueAtTime(n.f1, now + n.start + n.dur);
    env.gain.setValueAtTime(0.0001, now + n.start);
    env.gain.linearRampToValueAtTime(n.gain, now + n.start + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now + n.start);
    osc.stop(now + n.start + n.dur + 0.02);
  }
  return true;
}

export function playSnack() {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.01;
  // Cute happy "nom-nom-nom!" arpeggio
  [523, 659, 784, 1046].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.07);
    env.gain.setValueAtTime(0.0001, now + i * 0.07);
    env.gain.linearRampToValueAtTime(0.11, now + i * 0.07 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.12);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.14);
  });
  return true;
}

export function playCatch(isBonus = false, isBad = false) {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.005;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = isBad ? 'sawtooth' : 'sine';
  if (isBad) {
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);
  } else if (isBonus) {
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(1318, now + 0.16);
  } else {
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.1);
  }
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(isBad ? 0.1 : 0.12, now + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.19);
  return true;
}

/* ------------------------------------------------------------------ */
/* Focus Ambient Audio (Gentle Rain & Flowing Stream — 100% Offline)   */
/* ------------------------------------------------------------------ */

export function stopAmbient() {
  currentAmbientMode = 'off';
  if (!ambientNodes) return;
  try {
    ambientNodes.gain.gain.setTargetAtTime(0.0001, ambientNodes.ctx.currentTime, 0.12);
    const old = ambientNodes;
    setTimeout(() => {
      try { old.src.stop(); } catch {}
      try { old.lfo?.stop(); } catch {}
      try { old.src.disconnect(); } catch {}
      try { old.gain.disconnect(); } catch {}
    }, 300);
  } catch {
    // Ignore cleanup errors
  }
  ambientNodes = null;
}

export function setAmbientMode(mode = 'off') {
  if (mode === 'off' || (mode !== 'rain' && mode !== 'stream')) {
    stopAmbient();
    return 'off';
  }
  const ctx = getAudioContext();
  if (!ctx) return 'off';
  stopAmbient();

  // Create 3-second looping pink-ish noise buffer
  const sampleRate = ctx.sampleRate;
  const len = sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
    b6 = white * 0.115926;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);

  let lfo = null;
  if (mode === 'rain') {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, ctx.currentTime);
    master.gain.setTargetAtTime(0.28, ctx.currentTime, 0.35);
  } else {
    // Flowing stream: warm bandpass with gentle LFO sweep
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    filter.Q.setValueAtTime(0.85, ctx.currentTime);
    lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.22, ctx.currentTime);
    lfoGain.gain.setValueAtTime(220, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    master.gain.setTargetAtTime(0.32, ctx.currentTime, 0.35);
  }

  src.connect(filter);
  filter.connect(master);
  master.connect(ctx.destination);
  src.start();

  currentAmbientMode = mode;
  ambientNodes = { ctx, src, filter, gain: master, lfo };
  return mode;
}

export function getAmbientMode() {
  return currentAmbientMode;
}

export function vibrate(pattern = [160, 80, 160]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported browsers
  }
}
