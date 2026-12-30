/**
 * MeowMinum v6.0.0 — Studio Flagship Feature Pack
 * 1. Studio Offline Lo-Fi & Nature Audio Catalog
 * 2. Interactive Cozy Cat Room Toys & Furniture Actions
 * 3. 7-Day & 30-Day Hydration Challenges with milestone coin/XP rewards
 * 4. HD Illustrated Theme Backdrop Paths & Palette Sync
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

export const AMBIENT_TRACKS = [
  {
    id: 'off',
    emoji: '🔇',
    name: 'Mati',
    desc: 'Tanpa musik latar',
    weather: 'off',
    src: null,
  },
  {
    id: 'lofi-rain',
    emoji: '🎹',
    name: 'Lo-Fi Rhodes & Hujan',
    desc: 'Musik chill piano hangat + gerimis jendela',
    weather: 'rain',
    src: './assets/audio/lofi-rain.wav',
  },
  {
    id: 'lofi-sakura',
    emoji: '🌸',
    name: 'Sakura Music Box',
    desc: 'Kotak musik Jepang lembut buat santai',
    weather: 'stream',
    src: './assets/audio/lofi-sakura.wav',
  },
  {
    id: 'lofi-cafe',
    emoji: '☕',
    name: 'Matcha Café Jazz',
    desc: 'Bossa lo-fi hangat serasa di kafe Tokyo',
    weather: 'off',
    src: './assets/audio/lofi-cafe.wav',
  },
  {
    id: 'nature-rain',
    emoji: '🌧️',
    name: 'Hujan Jendela Studio',
    desc: 'Rintik hujan stereo jernih untuk fokus',
    weather: 'rain',
    src: './assets/audio/nature-rain.wav',
  },
  {
    id: 'nature-ocean',
    emoji: '🌊',
    name: 'Ombak Pantai Senja',
    desc: 'Deburan ombak pelan bikin pikiran tenang',
    weather: 'stream',
    src: './assets/audio/nature-ocean.wav',
  },
  {
    id: 'nature-forest',
    emoji: '🌿',
    name: 'Hutan Ghibli & Sungai',
    desc: 'Gemericik sungai pagi + kicau burung halus',
    weather: 'stream',
    src: './assets/audio/nature-forest.wav',
  },
  {
    id: 'cat-purr',
    emoji: '🐱',
    name: 'Dengkuran Kucing (Purr)',
    desc: 'Suara purr kucing hangat & bikin rileks',
    weather: 'off',
    src: './assets/audio/cat-purr.wav',
  },
];

export const AMBIENT_TRACK_BY_ID = Object.fromEntries(AMBIENT_TRACKS.map((t) => [t.id, t]));

export const ROOM_TOYS = [
  {
    id: 'yarn',
    emoji: '🧶',
    name: 'Benang Wol',
    pose: 'paw',
    particle: 'star',
    mood: 8,
    xp: 10,
    line: (n) => `${n} asyik banget ngejar bola benang wol! Mrrrrow~ 🧶`,
  },
  {
    id: 'laser',
    emoji: '🔴',
    name: 'Laser Pointer',
    pose: 'paw',
    particle: 'star',
    mood: 10,
    xp: 12,
    line: (n) => `Wushh! ${n} lincah banget ngejar titik merah laser! ⚡`,
  },
  {
    id: 'nap',
    emoji: '🛏️',
    name: 'Bantal Empuk',
    pose: 'sleep',
    particle: 'heart',
    mood: 12,
    xp: 8,
    line: (n) => `Purrrrr~ ${n} rebahan santai di bantal empuknya. Nyaman banget 💤`,
  },
  {
    id: 'tree',
    emoji: '🪵',
    name: 'Pohon Kucing',
    pose: 'purr',
    particle: 'heart',
    mood: 9,
    xp: 10,
    line: (n) => `${n} manjat ke menara kucing sambil ngintip jendela~ 🌤️`,
  },
];

export const HYDRATION_CHALLENGES = [
  {
    id: 'ch-3day',
    days: 3,
    emoji: '🌱',
    title: 'Tantangan 3 Hari Awal',
    desc: 'Capai target 100% selama 3 hari total',
    rewardCoins: 45,
    rewardXp: 60,
  },
  {
    id: 'ch-7day',
    days: 7,
    emoji: '🔥',
    title: 'Tantangan 7 Hari Segar',
    desc: 'Capai target 100% selama 7 hari total',
    rewardCoins: 100,
    rewardXp: 150,
  },
  {
    id: 'ch-14day',
    days: 14,
    emoji: '💎',
    title: 'Pejuang Hidrasi 14 Hari',
    desc: 'Capai target 100% selama 14 hari total',
    rewardCoins: 180,
    rewardXp: 260,
  },
  {
    id: 'ch-30day',
    days: 30,
    emoji: '👑',
    title: 'Master Hidrasi 30 Hari',
    desc: 'Capai target 100% selama 30 hari total',
    rewardCoins: 400,
    rewardXp: 500,
  },
];

/**
 * Resize a user-selected drink photo into a compact JPEG data URL
 * so Cat Diary photo memories stay super lightweight in localStorage.
 */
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
