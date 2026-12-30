/**
 * MeowMinum v7.0.0 — Legendary Pet World Feature Pack
 * 1. Cat Garden (5 Magical Plants grown by watering whenever you drink!)
 * 2. World Travel Map & 6 Studio Ghibli HD Postcards
 * 3. Cat Family Trio (3rd Cat adoption)
 * 4. Photo Booth presets & Smart Hydration Coach analytics
 */

export const THIRD_CAT_COST = 200;

export const GARDEN_PLANTS = [
  {
    id: 'sakura-mini',
    name: 'Sakura Mini',
    stages: ['🌱', '🌿', '🌷', '🌸'],
    needWaters: 4,
    rewardCoins: 55,
    rewardXp: 70,
    desc: 'Pohon sakura pastel mini yang mekar harum',
  },
  {
    id: 'sunflower',
    name: 'Bunga Matahari',
    stages: ['🌱', '🌿', '🌼', '🌻'],
    needWaters: 5,
    rewardCoins: 70,
    rewardXp: 85,
    desc: 'Cerah penuh energi kayak semangat pagi!',
  },
  {
    id: 'monstera',
    name: 'Monstera Sultan',
    stages: ['🌱', '☘️', '🪴', '🌴'],
    needWaters: 6,
    rewardCoins: 85,
    rewardXp: 100,
    desc: 'Tanaman estetik wajib di kamar kucing!',
  },
  {
    id: 'cat-cactus',
    name: 'Kaktus Kucing',
    stages: ['🌱', '🪴', '🌵', '🌺'],
    needWaters: 5,
    rewardCoins: 75,
    rewardXp: 90,
    desc: 'Tahan haus tapi makin gemoy kalau disiram!',
  },
  {
    id: 'crystal-lotus',
    name: 'Teratai Kristal',
    stages: ['💧', '🌱', '💠', '🪷'],
    needWaters: 8,
    rewardCoins: 130,
    rewardXp: 160,
    desc: 'Tanaman legendaris penanda Master Hidrasi!',
  },
];

export const GARDEN_PLANT_BY_ID = Object.fromEntries(GARDEN_PLANTS.map((p) => [p.id, p]));

export const BOOTH_CAPTIONS = [
  'Jangan lupa minum air cuy! 💧',
  'Hydrated & Glowing ✨',
  'Meong dulu baru kerja 🐾',
  'Target 100% Tembus! 🔥',
  'Biar fokus, teguk dulu~ 💙',
  'Tim Minum 2 Liter/Hari! 🏆',
];

export const BOOTH_BACKGROUNDS = [
  { id: 'aqua', label: 'Aqua', src: './assets/themes/aqua.jpg' },
  { id: 'sakura', label: 'Sakura', src: './assets/themes/sakura.jpg' },
  { id: 'kyoto', label: 'Kyoto', src: './assets/themes/kyoto.jpg' },
  { id: 'tokyo', label: 'Tokyo', src: './assets/themes/tokyo.jpg' },
  { id: 'ghibli', label: 'Ghibli', src: './assets/themes/ghibli.jpg' },
  { id: 'galaxy', label: 'Galaxy', src: './assets/themes/galaxy.jpg' },
  { id: 'berry', label: 'Berry', src: './assets/themes/berry.jpg' },
  { id: 'room', label: 'Kamar', src: './assets/room/cat-room.jpg' },
];

export function computeSmartCoach({ weekDays = [], drinksToday = [], targetMl = 2000 } = {}) {
  const goalDays = weekDays.filter((d) => d.target > 0 && d.ml >= d.target).length;
  const avgPct = weekDays.length
    ? Math.round(
        weekDays.reduce((s, d) => s + Math.min(100, (d.ml / (d.target || targetMl || 2000)) * 100), 0) /
          weekDays.length,
      )
    : 0;

  let grade = 'C';
  if (avgPct >= 90 && goalDays >= 5) grade = 'S+';
  else if (avgPct >= 75) grade = 'A';
  else if (avgPct >= 50) grade = 'B';

  // Detect peak drinking hour from today's drinks
  let peakLabel = 'Pagi (07:00–11:00)';
  if (drinksToday.length > 0) {
    const buckets = { pagi: 0, siang: 0, sore: 0, malam: 0 };
    for (const d of drinksToday) {
      const h = Number(String(d.time || '12:00').split(':')[0]) || 12;
      if (h < 11) buckets.pagi += d.ml || 0;
      else if (h < 15) buckets.siang += d.ml || 0;
      else if (h < 19) buckets.sore += d.ml || 0;
      else buckets.malam += d.ml || 0;
    }
    const top = Object.entries(buckets).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (top === 'siang') peakLabel = 'Siang (11:00–15:00)';
    else if (top === 'sore') peakLabel = 'Sore (15:00–19:00)';
    else if (top === 'malam') peakLabel = 'Malam (19:00+)';
  }

  let tip = 'Mulai pagi dengan 1 gelas air hangat biar metabolisme langsung aktif!';
  if (grade === 'S+') {
    tip = 'Luar biasa! Ritme hidrasimu udah level atlet — pertahankan streak emasmu!';
  } else if (grade === 'A') {
    tip = 'Konsistensi mantap! Tambah 1 gelas lagi di sore hari biar tembus grade S+!';
  } else if (grade === 'B') {
    tip = 'Progres bagus! Coba taruh botol di meja kerja & pasang Widget +250 ml di layar utama HP.';
  }

  return { grade, avgPct, goalDays, peakLabel, tip };
}
