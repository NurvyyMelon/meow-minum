/**
 * Cute feline meow & water sip sound synthesizer using Web Audio API.
 * Works completely offline with zero external audio files.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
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
} = {}) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();

  osc1.type = 'triangle';
  osc2.type = 'sine';

  // Pitch contour: "me-oo-ow~"
  osc1.frequency.setValueAtTime(baseFreq, startTime);
  osc1.frequency.exponentialRampToValueAtTime(peakFreq, startTime + duration * 0.34);
  osc1.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

  // Soft upper harmonic for cute kitten timbre
  osc2.frequency.setValueAtTime(baseFreq * 2, startTime);
  osc2.frequency.exponentialRampToValueAtTime(peakFreq * 2.01, startTime + duration * 0.34);
  osc2.frequency.exponentialRampToValueAtTime(endFreq * 1.98, startTime + duration);

  // Vocal formant sweep (ee -> aa -> oo)
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(3.2, startTime);
  filter.frequency.setValueAtTime(1100, startTime);
  filter.frequency.exponentialRampToValueAtTime(2150, startTime + duration * 0.32);
  filter.frequency.exponentialRampToValueAtTime(950, startTime + duration);

  // Smooth amplitude envelope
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

/**
 * Play a synthesized cat sound.
 * @param {'remind' | 'happy' | 'pet'} style
 */
export function playMeow(style = 'remind') {
  const ctx = getAudioContext();
  if (!ctx) return false;
  const now = ctx.currentTime + 0.02;

  if (style === 'remind') {
    // Eager double meow: "meong! meooong~"
    synthMeowVoice(ctx, now, {
      baseFreq: 560,
      peakFreq: 860,
      endFreq: 620,
      duration: 0.28,
      gain: 0.2,
    });
    synthMeowVoice(ctx, now + 0.34, {
      baseFreq: 600,
      peakFreq: 930,
      endFreq: 510,
      duration: 0.48,
      gain: 0.22,
    });
    return true;
  }

  if (style === 'happy') {
    // Bright cheerful kitten chirp
    synthMeowVoice(ctx, now, {
      baseFreq: 640,
      peakFreq: 1020,
      endFreq: 760,
      duration: 0.3,
      gain: 0.16,
    });
    return true;
  }

  // 'pet' — gentle affectionate meow-trill
  synthMeowVoice(ctx, now, {
    baseFreq: 520,
    peakFreq: 760,
    endFreq: 590,
    duration: 0.26,
    gain: 0.13,
  });
  return true;
}

/**
 * Play a refreshing water droplet / sip chime when logging a drink.
 */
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

export function vibrate(pattern = [160, 80, 160]) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported browsers
  }
}
