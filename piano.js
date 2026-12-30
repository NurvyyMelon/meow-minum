/**
 * MeowMinum v9.0.0 — Mini-Game #5: Interactive Meow Piano (8-Key Rainbow Cat Synth + 3 Songs!)
 */

const NOTES = [
  { id: 'C', label: 'Do', freq: 523.25, color: '#fb7185' },
  { id: 'D', label: 'Re', freq: 587.33, color: '#fb923c' },
  { id: 'E', label: 'Mi', freq: 659.25, color: '#facc15' },
  { id: 'F', label: 'Fa', freq: 698.46, color: '#4ade80' },
  { id: 'G', label: 'Sol', freq: 783.99, color: '#38bdf8' },
  { id: 'A', label: 'La', freq: 880.0, color: '#818cf8' },
  { id: 'B', label: 'Si', freq: 987.77, color: '#c084fc' },
  { id: 'C2', label: 'Do+', freq: 1046.5, color: '#f472b6' },
];

export const PIANO_SONGS = [
  {
    id: 'twinkle',
    name: '⭐ Bintang Kecil',
    seq: ['C', 'C', 'G', 'G', 'A', 'A', 'G', 'F', 'F', 'E', 'E', 'D', 'D', 'C'],
  },
  {
    id: 'sakura',
    name: '🌸 Sakura Melody',
    seq: ['E', 'E', 'G', 'E', 'E', 'G', 'E', 'G', 'A', 'G', 'E', 'D', 'C'],
  },
  {
    id: 'happy',
    name: '🎂 Happy Meow Day',
    seq: ['C', 'C', 'D', 'C', 'F', 'E', 'C', 'C', 'D', 'C', 'G', 'F'],
  },
];

let pianoCtx = null;
function playPitchedMeowNote(freq) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!pianoCtx) pianoCtx = new Ctx();
  if (pianoCtx.state === 'suspended') pianoCtx.resume().catch(() => {});

  const now = pianoCtx.currentTime;
  const osc1 = pianoCtx.createOscillator();
  const osc2 = pianoCtx.createOscillator();
  const filter = pianoCtx.createBiquadFilter();
  const env = pianoCtx.createGain();

  osc1.type = 'triangle';
  osc2.type = 'sine';
  osc1.frequency.setValueAtTime(freq * 0.94, now);
  osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.05);
  osc1.frequency.exponentialRampToValueAtTime(freq * 0.98, now + 0.38);

  osc2.frequency.setValueAtTime(freq * 2, now);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq * 2.1, now);
  filter.Q.setValueAtTime(2.0, now);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.22, now + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  const g2 = pianoCtx.createGain();
  g2.gain.value = 0.25;
  osc1.connect(filter);
  osc2.connect(g2);
  g2.connect(filter);
  filter.connect(env);
  env.connect(pianoCtx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.45);
  osc2.stop(now + 0.45);
}

export function createMeowPiano(keysContainer, songBarEl, statusEl, { onKeyPress, onSongComplete } = {}) {
  let activeSong = PIANO_SONGS[0];
  let stepIdx = 0;

  function render() {
    const targetNote = activeSong ? activeSong.seq[stepIdx] : null;
    statusEl.textContent = activeSong
      ? `${activeSong.name} • Nada ${stepIdx + 1}/${activeSong.seq.length} (Tap tombol bersinar!)`
      : 'Mode Bebas — Tap tuts warna buat main musik bareng kucing!';

    songBarEl.innerHTML = '';
    for (const song of PIANO_SONGS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `tp-chip${activeSong?.id === song.id ? ' is-active' : ''}`;
      b.textContent = song.name;
      b.addEventListener('click', () => {
        activeSong = song;
        stepIdx = 0;
        render();
      });
      songBarEl.appendChild(b);
    }

    keysContainer.innerHTML = '';
    for (const note of NOTES) {
      const isGuide = targetNote === note.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `piano-key${isGuide ? ' is-guide' : ''}`;
      btn.style.setProperty('--key-col', note.color);
      btn.innerHTML = `<strong>${note.label}</strong><span>${note.id}</span>`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        playPitchedMeowNote(note.freq);
        btn.classList.add('is-pressed');
        setTimeout(() => btn.classList.remove('is-pressed'), 160);
        if (typeof onKeyPress === 'function') onKeyPress(note);

        if (activeSong && note.id === activeSong.seq[stepIdx]) {
          stepIdx++;
          if (stepIdx >= activeSong.seq.length) {
            const finished = activeSong;
            stepIdx = 0;
            if (typeof onSongComplete === 'function') onSongComplete(finished);
          }
          render();
        }
      });
      keysContainer.appendChild(btn);
    }
  }

  render();
  return { render };
}
