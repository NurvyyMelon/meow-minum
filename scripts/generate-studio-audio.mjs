/**
 * Studio Offline Audio Generator for MeowMinum v6.0.0
 * Synthesizes warm, musical, seamlessly-looping 44.1kHz 16-bit Stereo PCM WAV tracks
 * (Lo-Fi Rhodes Rain, Sakura Music Box, Nature Rain, Ocean Waves, Cozy Cat Purr)
 * plus juicy studio UI/hydration SFX (Water Pour, Gacha Fanfare, Level-Up, Cat Chirp, Pop).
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
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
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

function normalizeAndLoop(left, right, targetPeak = 0.78, loopFadeSec = 0.35) {
  const n = left.length;
  if (loopFadeSec > 0) {
    const fadeN = Math.min(Math.floor(loopFadeSec * SR), Math.floor(n / 6));
    for (let i = 0; i < fadeN; i++) {
      const a = i / fadeN;
      const tailIdx = n - fadeN + i;
      left[i] = left[i] * a + left[tailIdx] * (1 - a);
      right[i] = right[i] * a + right[tailIdx] * (1 - a);
    }
    const trimmedL = left.subarray(0, n - fadeN);
    const trimmedR = right.subarray(0, n - fadeN);
    return normalizePeak(trimmedL, trimmedR, targetPeak);
  }
  return normalizePeak(left, right, targetPeak);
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
    left[i] = Math.tanh(left[i] * gain * 1.08);
    right[i] = Math.tanh(right[i] * gain * 1.08);
  }
  return { left, right };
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
    const attack = Math.min(1, t / 0.018);
    const decay = Math.exp(-t * 0.95);
    const release = t > durSec - 0.14 ? Math.max(0, (durSec - t) / 0.14) : 1;
    const env = attack * decay * release;
    const vib = 1 + 0.0022 * Math.sin(2 * Math.PI * 4.5 * t);
    const tine = Math.exp(-t * 14) * 0.28 * Math.sin(2 * Math.PI * f * 3.0 * t);
    const body =
      Math.sin(2 * Math.PI * f * vib * t) +
      0.22 * Math.sin(2 * Math.PI * f * 2 * vib * t) * Math.exp(-t * 2.2) +
      0.07 * Math.sin(2 * Math.PI * f * 4 * t) * Math.exp(-t * 5.0);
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
    const env = Math.min(1, t / 0.006) * Math.exp(-t * 2.3);
    const shimmer = 0.24 * Math.sin(2 * Math.PI * f * 2.756 * t) * Math.exp(-t * 7.5);
    const s = (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t) + shimmer) * env * amp;
    L[idx] += s * gL;
    R[idx] += s * gR;
  }
}

function addSoftKick(L, R, startSec, amp = 0.34) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(0.24 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    const freq = 48 + 95 * Math.exp(-t * 28);
    phase += (2 * Math.PI * freq) / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 15);
    const s = Math.sin(phase) * env * amp;
    L[idx] += s;
    R[idx] += s;
  }
}

function addSoftBrushSnare(L, R, startSec, rng, amp = 0.14) {
  const start = Math.floor(startSec * SR);
  const len = Math.floor(0.16 * SR);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= L.length) continue;
    const t = i / SR;
    const white = rng() * 2 - 1;
    lp = lp * 0.72 + white * 0.28;
    const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 32) * 0.4;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 22);
    const s = (lp * 0.75 + tone) * env * amp;
    L[idx] += s * 0.92;
    R[idx] += s * 1.05;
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
    const dropCount = Math.floor((n / SR) * 9);
    for (let d = 0; d < dropCount; d++) {
      const start = Math.floor(rng() * (n - 3000));
      const pan = rng() * 1.6 - 0.8;
      const gL = Math.cos((pan + 1) * Math.PI * 0.25);
      const gR = Math.sin((pan + 1) * Math.PI * 0.25);
      const f0 = 900 + rng() * 1700;
      const a = (0.02 + rng() * 0.035) * (amp / 0.2);
      const len = Math.floor(0.055 * SR);
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const f = f0 * (1 + 0.45 * (t / 0.055));
        const s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 65) * a;
        L[start + i] += s * gL;
        R[start + i] += s * gR;
      }
    }
  }
}

/* 1. Lo-Fi Rain & Rhodes Study Loop (16s seamless) */
function buildLofiRain() {
  const dur = 16.4;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(101);

  addRainBed(L, R, rng, 0.13, true);

  // 4-bar cozy jazz progression at 60 BPM (4 sec per bar)
  const chords = [
    { t: 0.0, bass: 48, notes: [60, 64, 67, 71, 74] }, // Cmaj9
    { t: 4.0, bass: 45, notes: [57, 60, 64, 67, 71] }, // Am9
    { t: 8.0, bass: 41, notes: [53, 57, 60, 64, 67] }, // Fmaj9
    { t: 12.0, bass: 43, notes: [55, 59, 62, 65, 69] }, // G13
  ];

  for (const ch of chords) {
    addRhodesNote(L, R, ch.t, 3.85, ch.bass, 0.22, -0.05);
    ch.notes.forEach((m, idx) => {
      const strum = idx * 0.045;
      const pan = -0.35 + idx * 0.17;
      addRhodesNote(L, R, ch.t + strum, 3.6, m, 0.135, pan);
    });
    // Gentle syncopated re-voicing at beat 3.5
    addRhodesNote(L, R, ch.t + 2.5, 1.3, ch.notes[3], 0.085, 0.25);
    addRhodesNote(L, R, ch.t + 2.53, 1.3, ch.notes[4], 0.085, -0.25);
  }

  // Soft mellow melody plucks
  const melody = [
    [1.0, 79, 1.4], [2.0, 76, 1.2], [3.25, 74, 0.9],
    [5.0, 76, 1.5], [6.5, 72, 1.3],
    [9.0, 74, 1.4], [10.0, 72, 1.1], [11.0, 69, 1.1],
    [13.0, 71, 1.5], [14.5, 74, 1.4],
  ];
  for (const [t, m, d] of melody) {
    addRhodesNote(L, R, t, d, m, 0.12, 0.18 * Math.sin(t));
  }

  // Relaxed lo-fi drum pulse (60 BPM)
  for (let bar = 0; bar < 4; bar++) {
    const b = bar * 4.0;
    addSoftKick(L, R, b + 0.0, 0.26);
    addSoftBrushSnare(L, R, b + 1.0, rng, 0.11);
    addSoftKick(L, R, b + 1.75, 0.18);
    addSoftKick(L, R, b + 2.5, 0.22);
    addSoftBrushSnare(L, R, b + 3.0, rng, 0.11);
  }

  return normalizeAndLoop(L, R, 0.72, 0.4);
}

/* 2. Sakura Music Box & Warm Pad (16s seamless) */
function buildLofiSakura() {
  const dur = 16.4;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);

  // Warm dreamy background pad (Fmaj7 -> G6 -> Em7 -> Am7)
  const pads = [
    [0.0, [53, 60, 64, 69]],
    [4.0, [55, 62, 64, 71]],
    [8.0, [52, 59, 62, 67]],
    [12.0, [57, 60, 64, 69]],
  ];
  for (const [st, chord] of pads) {
    const start = Math.floor(st * SR);
    const len = Math.floor(4.3 * SR);
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= n) break;
      const t = i / SR;
      const env = Math.sin(Math.min(1, t / 4.3) * Math.PI) * 0.06;
      let sL = 0, sR = 0;
      chord.forEach((m, k) => {
        const f = midiToHz(m);
        sL += Math.sin(2 * Math.PI * f * t + k * 0.3);
        sR += Math.sin(2 * Math.PI * f * 1.002 * t + k * 0.7);
      });
      L[idx] += sL * env;
      R[idx] += sR * env;
    }
  }

  // Japanese pentatonic music-box arpeggio
  const seq = [
    72, 76, 79, 84, 79, 76, 74, 79,
    74, 79, 83, 86, 83, 79, 76, 79,
    76, 79, 83, 84, 83, 79, 74, 76,
    72, 76, 81, 84, 81, 76, 74, 72,
  ];
  seq.forEach((midi, idx) => {
    const t = idx * 0.5;
    const pan = Math.sin(idx * 0.7) * 0.45;
    addMusicBoxNote(L, R, t, 1.8, midi, 0.2, pan);
    // Soft dreamy echo
    addMusicBoxNote(L, R, t + 0.375, 1.4, midi, 0.075, -pan * 0.8);
  });

  return normalizeAndLoop(L, R, 0.72, 0.4);
}

/* 3. Lush Stereo Window Rain (14s seamless) */
function buildNatureRain() {
  const dur = 14.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(202);
  addRainBed(L, R, rng, 0.55, true);
  return normalizeAndLoop(L, R, 0.65, 0.5);
}

/* 4. Calming Ocean Waves (14s seamless) */
function buildNatureOcean() {
  const dur = 14.6;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(303);
  let lpL = 0, lpR = 0, deepL = 0, deepR = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SR;
    // Two gentle overlapping waves across 14s
    const waveL = 0.28 + 0.72 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 7.0), 1.6);
    const waveR = 0.28 + 0.72 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * (t - 0.45)) / 7.0), 1.6);
    const wL = rng() * 2 - 1;
    const wR = rng() * 2 - 1;
    const alphaL = 0.04 + 0.22 * waveL;
    const alphaR = 0.04 + 0.22 * waveR;
    lpL = lpL * (1 - alphaL) + wL * alphaL;
    lpR = lpR * (1 - alphaR) + wR * alphaR;
    deepL = deepL * 0.992 + wL * 0.008;
    deepR = deepR * 0.992 + wR * 0.008;
    L[i] = (lpL * 1.1 + deepL * 1.8) * waveL;
    R[i] = (lpR * 1.1 + deepR * 1.8) * waveR;
  }

  return normalizeAndLoop(L, R, 0.64, 0.6);
}

/* 5. Cozy Rhythmic Cat Purr (8s seamless) */
function buildCatPurr() {
  const dur = 8.4;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(404);
  let softNoise = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SR;
    // Breathing cycle every 2.0 seconds (4 breaths in 8s loop)
    const breathPhase = (t % 2.0) / 2.0;
    const breathEnv = breathPhase < 0.48
      ? 0.35 + 0.65 * Math.sin((breathPhase / 0.48) * Math.PI)
      : 0.28 + 0.52 * Math.sin(((breathPhase - 0.48) / 0.52) * Math.PI);
    const purrRate = 25.5 + 1.5 * Math.sin(2 * Math.PI * 0.5 * t);
    const rumble =
      0.55 * Math.sin(2 * Math.PI * purrRate * t) +
      0.32 * Math.sin(2 * Math.PI * purrRate * 2 * t + 0.3) +
      0.18 * Math.sin(2 * Math.PI * purrRate * 3 * t + 0.8) +
      0.1 * Math.sin(2 * Math.PI * purrRate * 4 * t);
    const w = rng() * 2 - 1;
    softNoise = softNoise * 0.94 + w * 0.06;
    const pulseMod = 0.55 + 0.45 * Math.sin(2 * Math.PI * purrRate * t);
    const val = (rumble * 0.65 + softNoise * 1.4 * pulseMod) * breathEnv;
    L[i] = val * 0.98;
    R[i] = val * 1.02;
  }

  return normalizeAndLoop(L, R, 0.62, 0.4);
}

/* 6. Cozy Matcha Cafe Bossa/Jazz Loop (16s seamless) */
function buildLofiCafe() {
  const dur = 16.4;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(606);

  // Soft warm cafe ambience murmur
  addRainBed(L, R, rng, 0.06, false);

  // Warm Bossa-inspired jazz chords (Dmaj9 -> Bm9 -> Gmaj9 -> A13)
  const chords = [
    { t: 0.0, bass: 50, notes: [62, 66, 69, 73, 76] },
    { t: 4.0, bass: 47, notes: [59, 62, 66, 69, 73] },
    { t: 8.0, bass: 43, notes: [55, 59, 62, 66, 69] },
    { t: 12.0, bass: 45, notes: [57, 61, 64, 67, 71] },
  ];
  for (const ch of chords) {
    addRhodesNote(L, R, ch.t, 3.8, ch.bass, 0.2, 0.05);
    addRhodesNote(L, R, ch.t + 2.0, 1.8, ch.bass + 7, 0.14, -0.05);
    ch.notes.forEach((m, idx) => {
      addRhodesNote(L, R, ch.t + idx * 0.035, 2.2, m, 0.125, -0.35 + idx * 0.18);
      addRhodesNote(L, R, ch.t + 1.5 + idx * 0.03, 1.4, m, 0.095, 0.3 - idx * 0.15);
      addRhodesNote(L, R, ch.t + 3.0 + idx * 0.03, 0.9, m, 0.085, -0.2 + idx * 0.1);
    });
  }
  const melody = [
    [0.5, 81, 1.1], [1.75, 78, 0.9], [2.75, 76, 1.0],
    [4.5, 78, 1.2], [6.0, 74, 1.1],
    [8.5, 76, 1.2], [10.0, 74, 0.9], [11.0, 73, 0.9],
    [12.5, 76, 1.3], [14.25, 78, 1.2],
  ];
  for (const [t, m, d] of melody) {
    addMusicBoxNote(L, R, t, d, m, 0.14, Math.cos(t) * 0.3);
  }
  for (let bar = 0; bar < 4; bar++) {
    const b = bar * 4.0;
    addSoftKick(L, R, b + 0.0, 0.22);
    addSoftKick(L, R, b + 1.5, 0.18);
    addSoftBrushSnare(L, R, b + 1.0, rng, 0.09);
    addSoftBrushSnare(L, R, b + 2.5, rng, 0.1);
    addSoftKick(L, R, b + 3.0, 0.18);
  }
  return normalizeAndLoop(L, R, 0.72, 0.4);
}

/* 7. Morning Ghibli Forest Stream & Gentle Songbirds (14s seamless) */
function buildNatureForest() {
  const dur = 14.5;
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(707);

  // Gentle babbling brook (warm modulated filtered noise)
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

  // Soft distant woodland songbird chirps
  const chirps = [1.4, 3.8, 6.2, 8.9, 11.4, 12.6];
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
        const t = i / SR;
        const f = baseF + 750 * Math.sin((i / len) * Math.PI);
        ph += (2 * Math.PI * f) / SR;
        const env = Math.sin((i / len) * Math.PI) * 0.055;
        L[idx] += Math.sin(ph) * env * gL;
        R[idx] += Math.sin(ph) * env * gR;
      }
    }
  }
  return normalizeAndLoop(L, R, 0.64, 0.5);
}

/* Studio SFX Pack */
function buildSfxPour() {
  const n = Math.floor(1.05 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rng = makeSeededRng(505);

  // Bubbling rising water pour droplets
  for (let b = 0; b < 24; b++) {
    const startSec = b * 0.032 + rng() * 0.015;
    const start = Math.floor(startSec * SR);
    const pitchRise = 1 + (b / 24) * 1.15;
    const f0 = (420 + rng() * 260) * pitchRise;
    const len = Math.floor(0.05 * SR);
    const pan = (rng() - 0.5) * 0.4;
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= n) break;
      const t = i / SR;
      const f = f0 * (1 + 0.65 * (t / 0.05));
      const s = Math.sin(2 * Math.PI * f * t) * Math.sin((i / len) * Math.PI) * 0.18;
      L[idx] += s * (1 - pan * 0.3);
      R[idx] += s * (1 + pan * 0.3);
    }
  }
  // Sparkling completion chime
  addMusicBoxNote(L, R, 0.48, 0.55, 84, 0.25, -0.2);
  addMusicBoxNote(L, R, 0.56, 0.5, 88, 0.22, 0.2);
  return normalizePeak(L, R, 0.78);
}

function buildSfxGacha() {
  const n = Math.floor(1.85 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const arp = [72, 76, 79, 83, 84, 88, 91, 96];
  arp.forEach((m, i) => {
    addMusicBoxNote(L, R, i * 0.085, 0.9, m, 0.22, -0.5 + i * 0.14);
  });
  [72, 76, 79, 84, 88].forEach((m, i) => {
    addRhodesNote(L, R, 0.75, 1.05, m, 0.18, -0.4 + i * 0.2);
  });
  return normalizePeak(L, R, 0.8);
}

function buildSfxLevelUp() {
  const n = Math.floor(1.45 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const notes = [
    [0.0, 72, 0.35],
    [0.13, 76, 0.35],
    [0.26, 79, 0.35],
    [0.42, 84, 0.95],
    [0.42, 79, 0.95],
    [0.42, 76, 0.95],
  ];
  for (const [t, m, d] of notes) {
    addRhodesNote(L, R, t, d, m, 0.22, 0);
    addMusicBoxNote(L, R, t, d, m + 12, 0.12, (m % 2 ? 0.3 : -0.3));
  }
  return normalizePeak(L, R, 0.8);
}

function buildSfxCatChirp() {
  const n = Math.floor(0.65 * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const tr = 1 + 0.06 * Math.sin(2 * Math.PI * 30 * t);
    const baseF = t < 0.22 ? 620 + (t / 0.22) * 340 : 960 - ((t - 0.22) / 0.43) * 260;
    phase += (2 * Math.PI * baseF * tr) / SR;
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
    const f = 380 + 520 * Math.exp(-t * 24);
    phase += (2 * Math.PI * f) / SR;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 28);
    const s = Math.sin(phase) * env;
    L[i] = s;
    R[i] = s;
  }
  return normalizePeak(L, R, 0.72);
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const tracks = [
    ['lofi-rain.wav', buildLofiRain()],
    ['lofi-sakura.wav', buildLofiSakura()],
    ['lofi-cafe.wav', buildLofiCafe()],
    ['nature-rain.wav', buildNatureRain()],
    ['nature-ocean.wav', buildNatureOcean()],
    ['nature-forest.wav', buildNatureForest()],
    ['cat-purr.wav', buildCatPurr()],
    ['sfx-pour.wav', buildSfxPour()],
    ['sfx-gacha.wav', buildSfxGacha()],
    ['sfx-levelup.wav', buildSfxLevelUp()],
    ['sfx-chirp.wav', buildSfxCatChirp()],
    ['sfx-pop.wav', buildSfxPop()],
  ];

  let totalBytes = 0;
  for (const [name, data] of tracks) {
    const wav = writeStereoWav(data.left, data.right);
    await fs.writeFile(path.join(outDir, name), wav);
    totalBytes += wav.length;
    console.log(`Generated ${name}: ${(wav.length / (1024 * 1024)).toFixed(2)} MB`);
  }
  console.log(`Total studio audio pack: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
