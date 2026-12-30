/**
 * Studio Master Offline Audio Generator for MeowMinum v9.0.0
 * Synthesizes 10 long, rich, seamlessly-looping 44.1kHz 16-bit Stereo Master WAV tracks
 * (5 Musical Lo-Fi/Cozy compositions + 5 Natural Ambient Soundscapes for Dual-Layer Mixing!)
 * plus 7 juicy studio UI/hydration/interaction SFX (~38 MB real studio audio!).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'assets', 'audio');
const SR = 44100;

function writeStereoWav(left, right) {
  const n = left.length;
  const dataSize = n * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let off = 44;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), off);
    buf.writeInt16LE(Math.round(r * 32767), off + 2);
    off += 4;
  }
  return buf;
}

function makeSeededRng(seed = 123456) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function normalizePeak(left, right, targetPeak) {
  let max = 1e-6;
  for (let i = 0; i < left.length; i++) {
    const a = Math.abs(left[i]);
    const b = Math.abs(right[i]);
    if (a > max) max = a;
    if (b > max) max = b;
  }
  const gain = targetPeak / max;
  for (let i = 0; i < left.length; i++) {
    left[i] = Math.tanh(left[i] * gain * 1.06);
    right[i] = Math.tanh(right[i] * gain * 1.06);
  }
  return { left, right };
}

function normalizeAndLoop(left, right, targetPeak = 0.74, loopFadeSec = 0.5) {
  const n = left.length;
  const fadeN = Math.min(Math.floor(loopFadeSec * SR), Math.floor(n / 6));
  for (let i = 0; i < fadeN; i++) {
    const a = i / fadeN;
    const tailIdx = n - fadeN + i;
    left[i] = left[i] * a + left[tailIdx] * (1 - a);
    right[i] = right[i] * a + right[tailIdx] * (1 - a);
  }
  return normalizePeak(left.subarray(0, n - fadeN), right.subarray(0, n - fadeN), targetPeak);
}

function midiToHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function addRhodesNote(L, R, startSec, durSec, midi, amp, pan = 0) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  const f = midiToHz(midi);
  const gL = Math.cos((pan + 1) * Math.PI * 0.25);
  const gR = Math.sin((pan + 1) * Math.PI * 0.25);
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    const env = Math.min(1, t / 0.018) * Math.exp(-t * 0.85) * (t > durSec - 0.16 ? Math.max(0, (durSec - t) / 0.16) : 1);
    const vib = 1 + 0.002 * Math.sin(2 * Math.PI * 4.4 * t);
    const tine = Math.exp(-t * 14) * 0.25 * Math.sin(2 * Math.PI * f * 3 * t);
    const body =
      Math.sin(2 * Math.PI * f * vib * t) +
      0.22 * Math.sin(2 * Math.PI * f * 2 * vib * t) * Math.exp(-t * 2.1) +
      0.06 * Math.sin(2 * Math.PI * f * 4 * t) * Math.exp(-t * 5);
    const s = (body + tine) * env * amp;
    L[idx] += s * gL;
    R[idx] += s * gR;
  }
}

function addMusicBoxNote(L, R, startSec, durSec, midi, amp, pan = 0) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  const f = midiToHz(midi);
  const gL = Math.cos((pan + 1) * Math.PI * 0.25);
  const gR = Math.sin((pan + 1) * Math.PI * 0.25);
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    const env = Math.min(1, t / 0.006) * Math.exp(-t * 2.1);
    const shimmer = 0.22 * Math.sin(2 * Math.PI * f * 2.756 * t) * Math.exp(-t * 7);
    const s = (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t) + shimmer) * env * amp;
    L[idx] += s * gL;
    R[idx] += s * gR;
  }
}

function addPadChord(L, R, startSec, durSec, midis, amp = 0.055) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    const env = Math.sin(Math.min(1, t / durSec) * Math.PI) * amp;
    let sL = 0, sR = 0;
    for (let k = 0; k < midis.length; k++) {
      const f = midiToHz(midis[k]);
      sL += Math.sin(2 * Math.PI * f * t + k * 0.35) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t);
      sR += Math.sin(2 * Math.PI * f * 1.0025 * t + k * 0.8) + 0.18 * Math.sin(2 * Math.PI * f * 1.998 * t);
    }
    L[idx] += sL * env;
    R[idx] += sR * env;
  }
}

function addSoftKick(L, R, startSec, amp = 0.28) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(0.24 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    phase += (2 * Math.PI * (48 + 92 * Math.exp(-t * 28))) / SR;
    const s = Math.sin(phase) * Math.min(1, t / 0.004) * Math.exp(-t * 15) * amp;
    L[idx] += s;
    R[idx] += s;
  }
}

function addSoftBrushSnare(L, R, startSec, rng, amp = 0.12) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(0.16 * SR);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    lp = lp * 0.72 + (rng() * 2 - 1) * 0.28;
    const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 32) * 0.38;
    const s = (lp * 0.75 + tone) * Math.min(1, t / 0.004) * Math.exp(-t * 22) * amp;
    L[idx] += s * 0.92;
    R[idx] += s * 1.06;
  }
}

function addRainBed(L, R, rng, amp = 0.14, addDrops = true) {
  const n = L.length;
  let b0L = 0, b1L = 0, b2L = 0, b0R = 0, b1R = 0, b2R = 0;
  for (let i = 0; i < n; i++) {
    const wL = rng() * 2 - 1;
    const wR = rng() * 2 - 1;
    b0L = 0.996 * b0L + wL * 0.04;
    b1L = 0.96 * b1L + wL * 0.12;
    b2L = 0.78 * b2L + wL * 0.22;
    b0R = 0.996 * b0R + wR * 0.04;
    b1R = 0.96 * b1R + wR * 0.12;
    b2R = 0.78 * b2R + wR * 0.22;
    const sway = 0.88 + 0.12 * Math.sin((2 * Math.PI * i) / (SR * 5.5));
    L[i] += (b0L * 0.5 + b1L * 0.35 + b2L * 0.22) * amp * sway;
    R[i] += (b0R * 0.5 + b1R * 0.35 + b2R * 0.22) * amp * (1.02 - 0.06 * sway);
  }
  if (addDrops) {
    const dropCount = Math.floor((n / SR) * 10);
    for (let d = 0; d < dropCount; d++) {
      const start = Math.floor(rng() * (n - 3200));
      const pan = rng() * 1.6 - 0.8;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);
      const f0 = 850 + rng() * 1750;
      const a = (0.018 + rng() * 0.032) * (amp / 0.2);
      const len = Math.floor(0.055 * SR);
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const s = Math.sin(2 * Math.PI * f0 * (1 + 0.45 * (t / 0.055)) * t) * Math.exp(-t * 65) * a;
        L[start + i] += s * gL;
        R[start + i] += s * gR;
      }
    }
  }
}

/* 1. Lo-Fi Rhodes & Rain (24s 6-bar evolving jazz loop) */
function buildLofiRain() {
  const dur = 24.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(101);
  addRainBed(L, R, rng, 0.11, true);

  const chords = [
    { t: 0, bass: 48, notes: [60, 64, 67, 71, 74] },
    { t: 4, bass: 45, notes: [57, 60, 64, 67, 71] },
    { t: 8, bass: 41, notes: [53, 57, 60, 64, 67] },
    { t: 12, bass: 43, notes: [55, 59, 62, 65, 69] },
    { t: 16, bass: 40, notes: [52, 55, 59, 62, 67] },
    { t: 20, bass: 43, notes: [55, 59, 62, 65, 69] },
  ];
  for (const ch of chords) {
    addRhodesNote(L, R, ch.t, 3.85, ch.bass, 0.22, -0.05);
    ch.notes.forEach((m, idx) => addRhodesNote(L, R, ch.t + idx * 0.045, 3.6, m, 0.13, -0.35 + idx * 0.17));
    addRhodesNote(L, R, ch.t + 2.5, 1.3, ch.notes[3], 0.085, 0.25);
    addRhodesNote(L, R, ch.t + 2.54, 1.3, ch.notes[4], 0.085, -0.25);
  }
  const mel = [
    [1, 79, 1.4], [2, 76, 1.2], [3.25, 74, 0.9], [5, 76, 1.5], [6.5, 72, 1.3],
    [9, 74, 1.4], [10, 72, 1.1], [11, 69, 1.1], [13, 71, 1.5], [14.5, 74, 1.4],
    [17, 76, 1.5], [18.5, 79, 1.3], [21, 81, 1.4], [22.5, 79, 1.4],
  ];
  for (const [t, m, d] of mel) addRhodesNote(L, R, t, d, m, 0.125, 0.2 * Math.sin(t));
  for (let bar = 0; bar < 6; bar++) {
    const b = bar * 4;
    addSoftKick(L, R, b + 0, 0.25);
    addSoftBrushSnare(L, R, b + 1, rng, 0.1);
    addSoftKick(L, R, b + 1.75, 0.17);
    addSoftKick(L, R, b + 2.5, 0.21);
    addSoftBrushSnare(L, R, b + 3, rng, 0.1);
  }
  return normalizeAndLoop(L, R, 0.72, 0.5);
}

/* 2. Sakura Music Box (24s dreamy Japanese lullaby) */
function buildLofiSakura() {
  const dur = 24.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const pads = [
    [0, [53, 60, 64, 69]], [4, [55, 62, 64, 71]], [8, [52, 59, 62, 67]],
    [12, [57, 60, 64, 69]], [16, [53, 57, 60, 64]], [20, [55, 59, 62, 67]],
  ];
  for (const [st, chord] of pads) addPadChord(L, R, st, 4.3, chord, 0.055);
  const seq = [
    72, 76, 79, 84, 79, 76, 74, 79, 74, 79, 83, 86, 83, 79, 76, 79,
    76, 79, 83, 84, 83, 79, 74, 76, 72, 76, 81, 84, 81, 76, 74, 72,
    76, 79, 84, 88, 84, 79, 76, 74, 72, 74, 76, 79, 81, 79, 76, 72,
  ];
  seq.forEach((midi, idx) => {
    const t = idx * 0.5;
    const pan = Math.sin(idx * 0.65) * 0.45;
    addMusicBoxNote(L, R, t, 1.9, midi, 0.19, pan);
    addMusicBoxNote(L, R, t + 0.375, 1.4, midi, 0.07, -pan * 0.8);
  });
  return normalizeAndLoop(L, R, 0.72, 0.5);
}

/* 3. Matcha Cafe Bossa Jazz (24s) */
function buildLofiCafe() {
  const dur = 24.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(606);
  addRainBed(L, R, rng, 0.045, false);

  const chords = [
    { t: 0, bass: 50, notes: [62, 66, 69, 73, 76] },
    { t: 4, bass: 47, notes: [59, 62, 66, 69, 73] },
    { t: 8, bass: 43, notes: [55, 59, 62, 66, 69] },
    { t: 12, bass: 45, notes: [57, 61, 64, 67, 71] },
    { t: 16, bass: 42, notes: [54, 57, 61, 64, 69] },
    { t: 20, bass: 45, notes: [57, 61, 64, 67, 71] },
  ];
  for (const ch of chords) {
    addRhodesNote(L, R, ch.t, 3.8, ch.bass, 0.2, 0.05);
    addRhodesNote(L, R, ch.t + 2.0, 1.8, ch.bass + 7, 0.14, -0.05);
    ch.notes.forEach((m, idx) => {
      addRhodesNote(L, R, ch.t + idx * 0.035, 2.1, m, 0.12, -0.35 + idx * 0.18);
      addRhodesNote(L, R, ch.t + 1.5 + idx * 0.03, 1.3, m, 0.09, 0.3 - idx * 0.15);
      addRhodesNote(L, R, ch.t + 3.0 + idx * 0.03, 0.9, m, 0.08, -0.2 + idx * 0.1);
    });
  }
  const mel = [
    [0.5, 81, 1.1], [1.75, 78, 0.9], [2.75, 76, 1.0], [4.5, 78, 1.2], [6.0, 74, 1.1],
    [8.5, 76, 1.2], [10.0, 74, 0.9], [11.0, 73, 0.9], [12.5, 76, 1.3], [14.25, 78, 1.2],
    [16.5, 81, 1.2], [18.0, 83, 1.1], [20.5, 78, 1.3], [22.25, 76, 1.3],
  ];
  for (const [t, m, d] of mel) addMusicBoxNote(L, R, t, d, m, 0.14, Math.cos(t) * 0.3);
  for (let bar = 0; bar < 6; bar++) {
    const b = bar * 4;
    addSoftKick(L, R, b + 0, 0.21);
    addSoftKick(L, R, b + 1.5, 0.17);
    addSoftBrushSnare(L, R, b + 1, rng, 0.09);
    addSoftBrushSnare(L, R, b + 2.5, rng, 0.095);
    addSoftKick(L, R, b + 3, 0.17);
  }
  return normalizeAndLoop(L, R, 0.72, 0.5);
}

/* 4. NEW: Midnight Galaxy Dream Pad (24s cosmic ambient synth) */
function buildLofiMidnight() {
  const dur = 24.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const chords = [
    [0, [48, 55, 59, 64, 67]],
    [6, [45, 52, 57, 60, 64]],
    [12, [41, 48, 53, 57, 60]],
    [18, [43, 50, 55, 59, 62]],
  ];
  for (const [st, ch] of chords) addPadChord(L, R, st, 6.4, ch, 0.068);
  const stars = [76, 79, 83, 88, 83, 79, 76, 72, 74, 79, 83, 86, 84, 79, 76, 74];
  stars.forEach((m, idx) => {
    const t = idx * 1.5;
    const pan = Math.sin(idx * 0.9) * 0.55;
    addMusicBoxNote(L, R, t, 2.4, m, 0.15, pan);
    addMusicBoxNote(L, R, t + 0.5, 1.8, m + 12, 0.055, -pan);
  });
  return normalizeAndLoop(L, R, 0.7, 0.5);
}

/* 5. NEW: Ghibli Meadow Cozy Waltz (24s 3/4 piano waltz!) */
function buildLofiGhibli() {
  const dur = 24.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  // 3/4 Waltz: 0.5s per beat, 1.5s per bar, 16 bars = 24s!
  const bars = [
    [53, [60, 65, 69]], [53, [60, 65, 69]], [55, [62, 67, 71]], [55, [62, 67, 71]],
    [52, [59, 64, 67]], [57, [60, 64, 69]], [50, [57, 62, 65]], [55, [59, 62, 67]],
    [53, [60, 65, 69]], [55, [62, 67, 71]], [52, [59, 64, 67]], [57, [60, 64, 69]],
    [50, [57, 62, 65]], [53, [57, 60, 65]], [55, [59, 62, 67]], [48, [60, 64, 67]],
  ];
  bars.forEach(([bass, triad], idx) => {
    const b = idx * 1.5;
    addRhodesNote(L, R, b, 1.4, bass, 0.2, -0.2);
    triad.forEach((m, k) => {
      addRhodesNote(L, R, b + 0.5, 0.85, m, 0.1, 0.1 + k * 0.12);
      addRhodesNote(L, R, b + 1.0, 0.65, m, 0.085, 0.1 + k * 0.12);
    });
  });
  const waltzMel = [
    [0, 77, 1.0], [1.0, 76, 0.5], [1.5, 74, 1.0], [2.5, 72, 0.5], [3.0, 74, 1.4], [4.5, 79, 1.4],
    [6.0, 76, 1.0], [7.0, 74, 0.5], [7.5, 72, 1.4], [9.0, 74, 1.0], [10.0, 76, 0.5], [10.5, 74, 1.4],
    [12.0, 77, 1.0], [13.0, 79, 0.5], [13.5, 81, 1.4], [15.0, 79, 1.0], [16.0, 76, 0.5], [16.5, 72, 1.4],
    [18.0, 74, 1.0], [19.0, 77, 0.5], [19.5, 76, 1.0], [20.5, 74, 0.5], [21.0, 74, 1.4], [22.5, 72, 1.5],
  ];
  for (const [t, m, d] of waltzMel) addMusicBoxNote(L, R, t, d + 0.4, m, 0.18, 0.18);
  return normalizeAndLoop(L, R, 0.72, 0.5);
}

/* 6. Window Rain (22s) */
function buildNatureRain() {
  const n = Math.floor(22.5 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  addRainBed(L, R, makeSeededRng(202), 0.55, true);
  return normalizeAndLoop(L, R, 0.65, 0.5);
}

/* 7. Ocean Waves (22s) */
function buildNatureOcean() {
  const n = Math.floor(22.6 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(303);
  let lpL = 0, lpR = 0, deepL = 0, deepR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const waveL = 0.25 + 0.75 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 7.33), 1.6);
    const waveR = 0.25 + 0.75 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * (t - 0.45)) / 7.33), 1.6);
    const wL = rng() * 2 - 1;
    const wR = rng() * 2 - 1;
    const aL = 0.04 + 0.22 * waveL;
    const aR = 0.04 + 0.22 * waveR;
    lpL = lpL * (1 - aL) + wL * aL;
    lpR = lpR * (1 - aR) + wR * aR;
    deepL = deepL * 0.992 + wL * 0.008;
    deepR = deepR * 0.992 + wR * 0.008;
    L[i] = (lpL * 1.1 + deepL * 1.8) * waveL;
    R[i] = (lpR * 1.1 + deepR * 1.8) * waveR;
  }
  return normalizeAndLoop(L, R, 0.64, 0.6);
}

/* 8. Ghibli Forest Brook & Songbirds (22s) */
function buildNatureForest() {
  const n = Math.floor(22.5 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(707);
  let lpL = 0, lpR = 0, bpL = 0, bpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const wL = rng() * 2 - 1;
    const wR = rng() * 2 - 1;
    const flow = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.35 * t) * Math.cos(2 * Math.PI * 0.17 * t);
    lpL = lpL * 0.94 + wL * 0.06;
    lpR = lpR * 0.94 + wR * 0.06;
    bpL = bpL * 0.85 + (wL - lpL) * 0.15;
    bpR = bpR * 0.85 + (wR - lpR) * 0.15;
    L[i] = (lpL * 0.7 + bpL * 0.45) * flow * 0.6;
    R[i] = (lpR * 0.7 + bpR * 0.45) * (1.12 - flow * 0.22) * 0.6;
  }
  const chirps = [1.4, 3.8, 6.2, 8.9, 11.4, 14.1, 16.8, 19.5, 20.9];
  for (const ct of chirps) {
    const pan = rng() * 1.4 - 0.7;
    const gL = Math.cos((pan + 1) * Math.PI * 0.25);
    const gR = Math.sin((pan + 1) * Math.PI * 0.25);
    const baseF = 2400 + rng() * 900;
    for (let rep = 0; rep < 2; rep++) {
      const start = Math.floor((ct + rep * 0.18) * SR);
      const len = Math.floor(0.11 * SR);
      let ph = 0;
      for (let i = 0; i < len; i++) {
        const idx = start + i;
        if (idx >= n) break;
        ph += (2 * Math.PI * (baseF + 750 * Math.sin((i / len) * Math.PI))) / SR;
        const env = Math.sin((i / len) * Math.PI) * 0.055;
        L[idx] += Math.sin(ph) * env * gL;
        R[idx] += Math.sin(ph) * env * gR;
      }
    }
  }
  return normalizeAndLoop(L, R, 0.64, 0.5);
}

/* 9. NEW: Cozy Crackling Fireplace (20s warm hearth) */
function buildNatureFire() {
  const n = Math.floor(20.5 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(909);
  let rumL = 0, rumR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const flicker = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.6 * t) * Math.sin(2 * Math.PI * 1.3 * t);
    rumL = rumL * 0.992 + (rng() * 2 - 1) * 0.008;
    rumR = rumR * 0.992 + (rng() * 2 - 1) * 0.008;
    L[i] = rumL * 5.2 * flicker;
    R[i] = rumR * 5.2 * flicker;
  }
  // Organic crackling wood pops
  const crackles = 150;
  for (let c = 0; c < crackles; c++) {
    const start = Math.floor(rng() * (n - 1200));
    const pan = rng() * 1.4 - 0.7;
    const gL = Math.cos((pan + 1) * Math.PI * 0.25);
    const gR = Math.sin((pan + 1) * Math.PI * 0.25);
    const len = Math.floor((0.006 + rng() * 0.015) * SR);
    const amp = 0.12 + rng() * 0.32;
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-i / (len * 0.28));
      const s = (rng() * 2 - 1) * env * amp;
      L[start + i] += s * gL;
      R[start + i] += s * gR;
    }
  }
  return normalizeAndLoop(L, R, 0.66, 0.5);
}

/* 10. Cozy Cat Purr (14s) */
function buildCatPurr() {
  const n = Math.floor(14.4 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(404);
  let softNoise = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const breathPhase = (t % 2.0) / 2.0;
    const breathEnv = breathPhase < 0.48
      ? 0.35 + 0.65 * Math.sin((breathPhase / 0.48) * Math.PI)
      : 0.28 + 0.52 * Math.sin(((breathPhase - 0.48) / 0.52) * Math.PI);
    const purrRate = 25.5 + 1.5 * Math.sin(2 * Math.PI * 0.5 * t);
    const rumble =
      0.55 * Math.sin(2 * Math.PI * purrRate * t) +
      0.32 * Math.sin(2 * Math.PI * purrRate * 2 * t + 0.3) +
      0.18 * Math.sin(2 * Math.PI * purrRate * 3 * t + 0.8);
    softNoise = softNoise * 0.94 + (rng() * 2 - 1) * 0.06;
    const val = (rumble * 0.65 + softNoise * 1.4 * (0.55 + 0.45 * Math.sin(2 * Math.PI * purrRate * t))) * breathEnv;
    L[i] = val * 0.98;
    R[i] = val * 1.02;
  }
  return normalizeAndLoop(L, R, 0.62, 0.4);
}

/* 7 Studio SFX Pack */
function buildSfxPour() {
  const n = Math.floor(1.05 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(505);
  for (let b = 0; b < 24; b++) {
    const start = Math.floor((b * 0.032 + rng() * 0.015) * SR);
    const f0 = (420 + rng() * 260) * (1 + (b / 24) * 1.15);
    const len = Math.floor(0.05 * SR);
    const pan = (rng() - 0.5) * 0.4;
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= n) break;
      const t = i / SR;
      const s = Math.sin(2 * Math.PI * f0 * (1 + 0.65 * (t / 0.05)) * t) * Math.sin((i / len) * Math.PI) * 0.18;
      L[idx] += s * (1 - pan * 0.3);
      R[idx] += s * (1 + pan * 0.3);
    }
  }
  addMusicBoxNote(L, R, 0.48, 0.55, 84, 0.25, -0.2);
  addMusicBoxNote(L, R, 0.56, 0.5, 88, 0.22, 0.2);
  return normalizePeak(L, R, 0.78);
}

function buildSfxGacha() {
  const n = Math.floor(1.85 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  [72, 76, 79, 83, 84, 88, 91, 96].forEach((m, i) => addMusicBoxNote(L, R, i * 0.085, 0.9, m, 0.22, -0.5 + i * 0.14));
  [72, 76, 79, 84, 88].forEach((m, i) => addRhodesNote(L, R, 0.75, 1.05, m, 0.18, -0.4 + i * 0.2));
  return normalizePeak(L, R, 0.8);
}

function buildSfxLevelUp() {
  const n = Math.floor(1.45 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  [[0, 72, 0.35], [0.13, 76, 0.35], [0.26, 79, 0.35], [0.42, 84, 0.95], [0.42, 79, 0.95], [0.42, 76, 0.95]]
    .forEach(([t, m, d]) => {
      addRhodesNote(L, R, t, d, m, 0.22, 0);
      addMusicBoxNote(L, R, t, d, m + 12, 0.12, m % 2 ? 0.3 : -0.3);
    });
  return normalizePeak(L, R, 0.8);
}

function buildSfxCatChirp() {
  const n = Math.floor(0.65 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const baseF = t < 0.22 ? 620 + (t / 0.22) * 340 : 960 - ((t - 0.22) / 0.43) * 260;
    phase += (2 * Math.PI * baseF * (1 + 0.06 * Math.sin(2 * Math.PI * 30 * t))) / SR;
    const env = Math.min(1, t / 0.03) * Math.exp(-Math.max(0, t - 0.14) * 5.8);
    const s = (Math.sin(phase) + 0.3 * Math.sin(phase * 2) + 0.1 * Math.sin(phase * 3)) * env;
    L[i] = s * 0.95;
    R[i] = s * 1.05;
  }
  return normalizePeak(L, R, 0.72);
}

function buildSfxPop() {
  const n = Math.floor(0.2 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    phase += (2 * Math.PI * (380 + 520 * Math.exp(-t * 24))) / SR;
    const s = Math.sin(phase) * Math.min(1, t / 0.005) * Math.exp(-t * 28);
    L[i] = s;
    R[i] = s;
  }
  return normalizePeak(L, R, 0.72);
}

function buildSfxBubble() {
  const n = Math.floor(0.18 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    phase += (2 * Math.PI * (520 + 1180 * (t / 0.18))) / SR;
    const s = Math.sin(phase) * Math.min(1, t / 0.008) * Math.exp(-t * 26);
    L[i] = s * 0.92;
    R[i] = s * 1.08;
  }
  return normalizePeak(L, R, 0.75);
}

function buildSfxChomp() {
  const n = Math.floor(0.55 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(808);
  for (const offset of [0.02, 0.18, 0.34]) {
    const start = Math.floor(offset * SR);
    const len = Math.floor(0.11 * SR);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 32);
      const crunch = (rng() * 2 - 1) * 0.45 + Math.sin(2 * Math.PI * 240 * t) * 0.55;
      L[start + i] += crunch * env;
      R[start + i] += crunch * env;
    }
  }
  addMusicBoxNote(L, R, 0.35, 0.2, 84, 0.2, 0);
  return normalizePeak(L, R, 0.76);
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const tracks = [
    ['lofi-rain.wav', buildLofiRain()],
    ['lofi-sakura.wav', buildLofiSakura()],
    ['lofi-cafe.wav', buildLofiCafe()],
    ['lofi-midnight.wav', buildLofiMidnight()],
    ['lofi-ghibli.wav', buildLofiGhibli()],
    ['nature-rain.wav', buildNatureRain()],
    ['nature-ocean.wav', buildNatureOcean()],
    ['nature-forest.wav', buildNatureForest()],
    ['nature-fire.wav', buildNatureFire()],
    ['cat-purr.wav', buildCatPurr()],
    ['sfx-pour.wav', buildSfxPour()],
    ['sfx-gacha.wav', buildSfxGacha()],
    ['sfx-levelup.wav', buildSfxLevelUp()],
    ['sfx-chirp.wav', buildSfxCatChirp()],
    ['sfx-pop.wav', buildSfxPop()],
    ['sfx-bubble.wav', buildSfxBubble()],
    ['sfx-chomp.wav', buildSfxChomp()],
  ];

  let totalBytes = 0;
  for (const [name, data] of tracks) {
    const wav = writeStereoWav(data.left, data.right);
    await fs.writeFile(path.join(outDir, name), wav);
    totalBytes += wav.length;
    console.log(`Generated ${name}: ${(wav.length / (1024 * 1024)).toFixed(2)} MB`);
  }
  console.log(`Total v9 studio audio pack: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
