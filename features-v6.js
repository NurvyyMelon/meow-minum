/**
 * MeowMinum v9.0.0 — Studio Flagship Feature Pack (Updated for 10-Track Dual Audio Mixer + 6 Live Room Toys)
 */

export const THEME_BACKDROPS = {
  aqua: './assets/themes/aqua.jpg',
  sakura: './assets/themes/sakura.jpg',
  pink: './assets/themes/pink.jpg',
  kyoto: './assets/themes/kyoto.jpg',
  tokyo: './assets/themes/tokyo.jpg',
  ghibli: './assets/themes/ghibli.jpg',
  galaxy: './assets/themes/galaxy.jpg',
  berry: './assets/themes/berry.jpg',
};

export const MUSIC_TRACKS = [
  { id: 'off', emoji: '🔇', name: 'Tanpa Musik', desc: 'Hening / hanya suara alam', src: null },
  { id: 'lofi-rain', emoji: '🎹', name: 'Lo-Fi Rhodes & Hujan', desc: 'Piano jazz hangat 24dtk loop', src: './assets/audio/lofi-rain.wav' },
  { id: 'lofi-sakura', emoji: '🌸', name: 'Sakura Music Box', desc: 'Kotak musik Jepang menenangkan', src: './assets/audio/lofi-sakura.wav' },
  { id: 'lofi-cafe', emoji: '☕', name: 'Matcha Café Bossa', desc: 'Bossa nova santai kafe Tokyo', src: './assets/audio/lofi-cafe.wav' },
  { id: 'lofi-midnight', emoji: '🌌', name: 'Midnight Galaxy Pad', desc: 'Synth mimpi bintang malam', src: './assets/audio/lofi-midnight.wav' },
  { id: 'lofi-ghibli', emoji: '🎼', name: 'Meadow Cozy Waltz', desc: 'Waltz piano hangat padang rumput', src: './assets/audio/lofi-ghibli.wav' },
];

export const NATURE_TRACKS = [
  { id: 'off', emoji: '🔇', name: 'Mati', desc: 'Tanpa suara alam', weather: 'off', src: null },
  { id: 'nature-rain', emoji: '🌧️', name: 'Hujan Jendela Studio', desc: 'Rintik hujan stereo jernih', weather: 'rain', src: './assets/audio/nature-rain.wav' },
  { id: 'nature-ocean', emoji: '🌊', name: 'Ombak Pantai Senja', desc: 'Deburan ombak pelan tenang', weather: 'stream', src: './assets/audio/nature-ocean.wav' },
  { id: 'nature-forest', emoji: '🌿', name: 'Hutan Ghibli & Burung', desc: 'Sungai pagi + kicau burung', weather: 'stream', src: './assets/audio/nature-forest.wav' },
  { id: 'nature-fire', emoji: '🔥', name: 'Perapian Hangat', desc: 'Gemericik kayu perapian cozy', weather: 'off', src: './assets/audio/nature-fire.wav' },
  { id: 'cat-purr', emoji: '🐱', name: 'Dengkuran Kucing (Purr)', desc: 'Purr stereo hangat bikin rileks', weather: 'off', src: './assets/audio/cat-purr.wav' },
];

// Combined lookup for backwards compatibility
export const AMBIENT_TRACKS = [...MUSIC_TRACKS, ...NATURE_TRACKS.filter((n) => n.id !== 'off')];
export const AMBIENT_TRACK_BY_ID = Object.fromEntries(AMBIENT_TRACKS.map((t) => [t.id, t]));
export const MUSIC_BY_ID = Object.fromEntries(MUSIC_TRACKS.map((t) => [t.id, t]));
export const NATURE_BY_ID = Object.fromEntries(NATURE_TRACKS.map((t) => [t.id, t]));

export const ROOM_TOYS = [
  {
    id: 'yarn',
    emoji: '🧶',
    name: 'Lempar Bola',
    pose: 'paw',
    particle: 'star',
    mood: 8,
    xp: 10,
    line: (n) => `${n} lari ngejar bola benang wol sampai loncat-loncat! 🧶`,
  },
  {
    id: 'laser',
    emoji: '🔴',
    name: 'Laser',
    pose: 'paw',
    particle: 'star',
    mood: 10,
    xp: 12,
    line: (n) => `Wushh! ${n} lincah banget ngejar titik merah laser! ⚡`,
  },
  {
    id: 'bubbles',
    emoji: '🫧',
    name: 'Gelembung',
    pose: 'paw',
    particle: 'drop',
    mood: 9,
    xp: 10,
    line: (n) => `Tap gelembungnya cuy! ${n} ikutan mecahin gelembung sabun! 🫧`,
  },
  {
    id: 'fish',
    emoji: '🐟',
    name: 'Lempar Ikan',
    pose: 'purr',
    particle: 'heart',
    mood: 12,
    xp: 12,
    line: (n) => `Nyam nyam! ${n} langsung lari nangkep ikan goreng kesukaannya! 🐟`,
  },
  {
    id: 'nap',
    emoji: '🛏️',
    name: 'Bantal',
    pose: 'sleep',
    particle: 'heart',
    mood: 11,
    xp: 8,
    line: (n) => `Purrrrr~ ${n} jalan ke kasur empuk dan bobo siang nyaman 💤`,
  },
  {
    id: 'tree',
    emoji: '🪵',
    name: 'Pohon',
    pose: 'purr',
    particle: 'star',
    mood: 9,
    xp: 10,
    line: (n) => `${n} lompat naik ke menara pohon kucing sambil ngintip jendela~ 🌤️`,
  },
];

export const HYDRATION_CHALLENGES = [
  { id: 'ch-3day', days: 3, emoji: '🌱', title: 'Tantangan 3 Hari Awal', desc: 'Capai target 100% selama 3 hari total', rewardCoins: 45, rewardXp: 60 },
  { id: 'ch-7day', days: 7, emoji: '🔥', title: 'Tantangan 7 Hari Segar', desc: 'Capai target 100% selama 7 hari total', rewardCoins: 100, rewardXp: 150 },
  { id: 'ch-14day', days: 14, emoji: '💎', title: 'Pejuang Hidrasi 14 Hari', desc: 'Capai target 100% selama 14 hari total', rewardCoins: 180, rewardXp: 260 },
  { id: 'ch-30day', days: 30, emoji: '👑', title: 'Master Hidrasi 30 Hari', desc: 'Capai target 100% selama 30 hari total', rewardCoins: 400, rewardXp: 500 },
];

export function compressDiaryPhoto(file, maxSide = 420) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca foto'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid'));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
