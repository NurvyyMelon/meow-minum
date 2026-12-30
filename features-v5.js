/**
 * MeowMinum v5.0.0 — Ultimate Feature Pack
 * 1. Legendary Gacha Mystery Box items (24x24 pixel art overlays with rarity tiers!)
 * 2. Ramadan / Fasting (2-4-2 healthy hydration pattern) & Sport schedule presets
 * 3. Cat Diary daily mood entries
 * 4. Memory Match card deck builder
 */

export const GACHA_COST = 50;
export const SECOND_CAT_COST = 120;

export const GACHA_ITEMS = [
  {
    id: 'gacha-flower',
    slot: 'head',
    rarity: 'RARE',
    name: 'Mahkota Bunga',
    emoji: '🌺',
    desc: 'Rangkaian bunga pastel langka di kepala',
    colors: { O: '#3f2e20', P: '#fb7185', Y: '#fde047', G: '#4ade80', B: '#93c5fd' },
    rows: [
      [3, 7, 'OGPYBGPYGO'],
      [4, 8, 'OPGYBGYPO'],
    ],
  },
  {
    id: 'gacha-witch',
    slot: 'head',
    rarity: 'EPIC',
    name: 'Topi Penyihir',
    emoji: '🧙',
    desc: 'Topi penyihir ungu misterius + pita emas',
    colors: { O: '#1e1033', P: '#7c3aed', L: '#a78bfa', Y: '#fbbf24' },
    rows: [
      [0, 11, 'OO.'],
      [1, 10, 'OLPO'],
      [2, 9, 'OLPPPO'],
      [3, 8, 'OYYYYYYO'],
      [4, 5, 'OPPPPPPPPPPPPO'],
      [5, 5, '.OOOOOOOOOOOO.'],
    ],
  },
  {
    id: 'gacha-headphones',
    slot: 'head',
    rarity: 'EPIC',
    name: 'Headphone Neon',
    emoji: '🎧',
    desc: 'Headphone gaming keren buat sesi fokus',
    colors: { O: '#0f172a', B: '#334155', C: '#38bdf8', P: '#f472b6' },
    rows: [
      [2, 7, '.OOOOOOOO.'],
      [3, 5, 'OO........OO'],
      [4, 4, 'O..........O'],
      [6, 2, 'OCB........BCO'],
      [7, 2, 'OPB........BPO'],
      [8, 2, 'OCB........BCO'],
    ],
  },
  {
    id: 'gacha-halo',
    slot: 'head',
    rarity: 'LEGENDARY',
    name: 'Halo Emas Suci',
    emoji: '👼',
    desc: 'Cincin cahaya emas melayang legendaris!',
    colors: { O: '#b45309', Y: '#fde047', W: '#ffffff' },
    rows: [
      [0, 8, '.OYYYYYO.'],
      [1, 7, 'OWY...YWO'],
      [2, 8, '.OYYYYYO.'],
    ],
  },
  {
    id: 'gacha-mlg',
    slot: 'eyes',
    rarity: 'LEGENDARY',
    name: 'MLG Pixel Shades',
    emoji: '😎',
    desc: 'Kacamata legendaris Deal-With-It!',
    colors: { O: '#09090b', W: '#ffffff' },
    rows: [
      [8, 4, 'OOOOOOOOOOOOOOOO'],
      [9, 5, 'OOWOOWO..OOWOOWO'],
      [10, 6, 'OOOOO....OOOOO'],
    ],
  },
  {
    id: 'gacha-wings',
    slot: 'neck',
    rarity: 'LEGENDARY',
    name: 'Sayap Malaikat',
    emoji: '🪽',
    desc: 'Sayap putih emas melayang di punggung!',
    colors: { O: '#94a3b8', W: '#ffffff', L: '#e0f2fe', Y: '#fde047' },
    rows: [
      [11, 0, '.OO..............OO.'],
      [12, 0, 'OWWO............OWWO'],
      [13, 0, 'OWLWOO........OOWLWO'],
      [14, 1, 'OWLLWO......OWLLWO'],
      [15, 2, 'OYYWO......OWYYO'],
      [16, 3, '.OO........OO.'],
    ],
  },
];

export const GACHA_BY_ID = Object.fromEntries(GACHA_ITEMS.map((item) => [item.id, item]));

export function rollGacha(ownedIds = []) {
  const owned = new Set(ownedIds);
  const unowned = GACHA_ITEMS.filter((i) => !owned.has(i.id));
  // 75% chance to pull an unowned item if any remain!
  const pool = unowned.length > 0 && Math.random() < 0.75 ? unowned : GACHA_ITEMS;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const isDuplicate = owned.has(picked.id);
  return { item: picked, isDuplicate, cashback: isDuplicate ? 25 : 0, bonusXp: isDuplicate ? 40 : 30 };
}

/* ------------------------------------------------------------------ */
/* Ramadan (2-4-2 Healthy Pattern) & Sport Schedule Modes              */
/* ------------------------------------------------------------------ */

export const RAMADAN_SCHEDULES = [
  { id: 'ram-0400', time: '04:00', ml: 250, label: 'Bangun Sahur (1/2)', enabled: true },
  { id: 'ram-0430', time: '04:30', ml: 250, label: 'Penutup Sahur (2/2)', enabled: true },
  { id: 'ram-1800', time: '18:00', ml: 250, label: 'Buka Puasa (1/4)', enabled: true },
  { id: 'ram-1830', time: '18:30', ml: 250, label: 'Setelah Maghrib (2/4)', enabled: true },
  { id: 'ram-1945', time: '19:45', ml: 250, label: 'Setelah Tarawih (3/4)', enabled: true },
  { id: 'ram-2030', time: '20:30', ml: 250, label: 'Santai Malam (4/4)', enabled: true },
  { id: 'ram-2115', time: '21:15', ml: 250, label: 'Malam Sebelum Tidur (1/2)', enabled: true },
  { id: 'ram-2200', time: '22:00', ml: 250, label: 'Penutup Malam (2/2)', enabled: true },
];

export const SPORT_SCHEDULES = [
  { id: 'sp-0630', time: '06:30', ml: 300, label: 'Pra-Olahraga Pagi', enabled: true },
  { id: 'sp-0800', time: '08:00', ml: 350, label: 'Rehidrasi Habis Olahraga', enabled: true },
  { id: 'sp-0930', time: '09:30', ml: 250, label: 'Pemulihan Pagi', enabled: true },
  { id: 'sp-1100', time: '11:00', ml: 250, label: 'Siang Terik', enabled: true },
  { id: 'sp-1230', time: '12:30', ml: 300, label: 'Makan Siang', enabled: true },
  { id: 'sp-1400', time: '14:00', ml: 250, label: 'Sore Aktif', enabled: true },
  { id: 'sp-1600', time: '16:00', ml: 300, label: 'Latihan / Aktivitas Sore', enabled: true },
  { id: 'sp-1800', time: '18:00', ml: 300, label: 'Rehidrasi Sore', enabled: true },
  { id: 'sp-2000', time: '20:00', ml: 250, label: 'Santai Malam', enabled: true },
];

/* ------------------------------------------------------------------ */
/* Cat Diary Moods                                                     */
/* ------------------------------------------------------------------ */

export const DIARY_MOODS = [
  { id: 'fresh', emoji: '😄', label: 'Segar' },
  { id: 'calm', emoji: '😌', label: 'Tenang' },
  { id: 'hyped', emoji: '🔥', label: 'Semangat' },
  { id: 'sleepy', emoji: '😴', label: 'Ngantuk' },
  { id: 'hot', emoji: '🥵', label: 'Gerah' },
];

/* ------------------------------------------------------------------ */
/* Memory Match Game Deck (6 pairs = 12 cards)                         */
/* ------------------------------------------------------------------ */

const MEMORY_SYMBOLS = ['🐱', '💧', '🌸', '🐟', '👑', '🍵'];

export function createMemoryDeck() {
  const deck = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((sym, idx) => ({
    uid: idx,
    sym,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
