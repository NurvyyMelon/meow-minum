/**
 * MeowMinum v6.0.0 — Studio Offline Audio Engine
 * - 5 seamlessly looping 44.1kHz stereo WAV studio tracks (Lo-Fi Rhodes Rain,
 *   Sakura Music Box, Window Rain, Ocean Waves, Cozy Cat Purr) with volume control
 * - Juicy studio WAV SFX (water pour, gacha fanfare, level-up jingle, cat chirp, pop)
 * - 4 selectable feline meow voice styles via expressive Web Audio synthesis
 */
import { AMBIENT_TRACK_BY_ID } from './features-v6.js';

let audioCtx = null;
let currentMeowVoice = 'kitten';
let currentAmbientMode = 'off';
let ambientAudioEl = null;
let ambientVolume = 0.55;

const sfxCache = new Map();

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

function playStudioSfx(src, volume = 0.72) {
  if (typeof Audio === 'undefined') return false;
  try {
    let base = sfxCache.get(src);
    if (!base) {
      base = new Audio(src);
      base.preload = 'auto';
      sfxCache.set(src, base);
    }
    const inst = base.cloneNode(true);
    inst.volume = Math.max(0, Math.min(1, volume));
    inst.play().catch(() => {});
    return true;
  } catch {
    return false;
  }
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
  if (style === 'pet' && !voiceOverride && currentMeowVoice === 'kitten') {
    playStudioSfx('./assets/audio/sfx-chirp.wav', 0.65);
    return true;
  }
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
  if (playStudioSfx('./assets/audio/sfx-pour.wav', 0.72)) return true;
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.01;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.12, now + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
  return true;
}

export function playGacha() {
  return playStudioSfx('./assets/audio/sfx-gacha.wav', 0.78);
}

export function playLevelUp() {
  return playStudioSfx('./assets/audio/sfx-levelup.wav', 0.78);
}

export function playPop() {
  return playStudioSfx('./assets/audio/sfx-pop.wav', 0.55);
}

export function playSnack() {
  if (playStudioSfx('./assets/audio/sfx-levelup.wav', 0.58)) return true;
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.01;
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
/* Studio Offline Lo-Fi & Nature Audio Player                          */
/* ------------------------------------------------------------------ */

export function stopAmbient() {
  currentAmbientMode = 'off';
  if (ambientAudioEl) {
    try {
      ambientAudioEl.pause();
      ambientAudioEl.currentTime = 0;
    } catch {}
  }
}

export function setAmbientVolume(vol = 0.55) {
  ambientVolume = Math.max(0.05, Math.min(1, Number(vol) || 0.55));
  if (ambientAudioEl) {
    ambientAudioEl.volume = ambientVolume;
  }
  return ambientVolume;
}

export function getAmbientVolume() {
  return ambientVolume;
}

export function setAmbientMode(trackId = 'off') {
  const track = AMBIENT_TRACK_BY_ID[trackId];
  if (!track || !track.src || trackId === 'off') {
    stopAmbient();
    return 'off';
  }
  if (typeof Audio === 'undefined') return 'off';

  stopAmbient();
  try {
    ambientAudioEl = new Audio(track.src);
    ambientAudioEl.loop = true;
    ambientAudioEl.volume = ambientVolume;
    ambientAudioEl.play().catch(() => {});
    currentAmbientMode = track.id;
    return track.id;
  } catch {
    currentAmbientMode = 'off';
    return 'off';
  }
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
