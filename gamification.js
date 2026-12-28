/**
 * MeowMinum v3.0.0 — Gamification Engine
 * - Cat Level & XP progression with Indonesian titles
 * - Water Coins economy
 * - Pixel-art 24x24 wearable accessories (head, eyes, neck) + Sanctuary Room Decor
 * - 12 Unlockable Achievement Badges (+25 coins each)
 */

export const LEVEL_TITLES = [
  { min: 1, title: 'Anak Kucing' },
  { min: 3, title: 'Kucing Segar' },
  { min: 6, title: 'Sahabat Air' },
  { min: 10, title: 'Penjaga Hidrasi' },
  { min: 15, title: 'Master Hidrasi' },
  { min: 22, title: 'Dewa Air Putih' },
  { min: 30, title: 'Kaisar Meow' },
];

export function xpForLevel(level) {
  return 80 + (level - 1) * 45;
}

export function getLevelInfo(totalXp = 0) {
  let xp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (xp >= xpForLevel(level) && level < 99) {
    xp -= xpForLevel(level);
    level++;
  }
  const needed = xpForLevel(level);
  let title = LEVEL_TITLES[0].title;
  for (const t of LEVEL_TITLES) {
    if (level >= t.min) title = t.title;
  }
  return {
    level,
    title,
    currentXp: xp,
    neededXp: needed,
    pct: Math.min(100, Math.round((xp / needed) * 100)),
  };
}

/**
 * Pixel-art accessory overlays on the 24x24 cat grid.
 * Symbols are resolved using each item's `colors` map.
 * `rows` is an array of [rowIndex, colIndex, patternString].
 * Designed specifically for BASE_SEATED (crown at row 5, eyes at rows 8-9, collar at row 13).
 */
export const SHOP_ITEMS = [
  // --- HEADWEAR ---
  {
    id: 'acc-bow',
    slot: 'head',
    name: 'Pita Sakura',
    emoji: '🎀',
    price: 30,
    desc: 'Pita pink manis di telinga kanan',
    colors: { O: '#4a1c2e', P: '#ff6b9d', L: '#ffb3cf', C: '#ff3b7d' },
    rows: [
      [1, 14, '.OO.OO.'],
      [2, 13, 'OPPOPPO'],
      [3, 13, 'OLPCPPO'],
      [4, 14, '.OO.OO.'],
    ],
  },
  {
    id: 'acc-sprout',
    slot: 'head',
    name: 'Tunas Daun',
    emoji: '🌱',
    price: 40,
    desc: 'Tunas hijau segar di kepala Mochi',
    colors: { O: '#1f4d28', G: '#4ade80', L: '#bbf7d0', S: '#16a34a' },
    rows: [
      [0, 8, '.OO...OO.'],
      [1, 7, 'OLGO.OGSO'],
      [2, 8, 'OOGOOGOO'],
      [3, 11, 'OS'],
      [4, 11, 'OS'],
    ],
  },
  {
    id: 'acc-beret',
    slot: 'head',
    name: 'Topi Beret',
    emoji: '🎨',
    price: 60,
    desc: 'Topi seniman Prancis warna berry',
    colors: { O: '#3b1526', B: '#c93b6b', L: '#f4729f', S: '#932349' },
    rows: [
      [1, 11, 'OO'],
      [2, 8, '.OOOOOOO.'],
      [3, 6, 'OLLBBBBBSO'],
      [4, 6, 'OBBBBBSSSO'],
      [5, 7, '.OOOOOOO.'],
    ],
  },
  {
    id: 'acc-crown',
    slot: 'head',
    name: 'Mahkota Raja',
    emoji: '👑',
    price: 80,
    desc: 'Mahkota emas berkilau dengan permata',
    colors: { O: '#5c3c09', Y: '#fbbf24', L: '#fef08a', R: '#ef4444', B: '#38bdf8' },
    rows: [
      [1, 8, 'O..OO..O'],
      [2, 8, 'OYOYYOYO'],
      [3, 8, 'OLLYLLYO'],
      [4, 8, 'OYBRRBYO'],
      [5, 8, 'OOOOOOOO'],
    ],
  },
  {
    id: 'acc-straw',
    slot: 'head',
    name: 'Topi Jerami',
    emoji: '👒',
    price: 90,
    desc: 'Topi santai liburan pantai',
    colors: { O: '#5c3d12', Y: '#f6c967', L: '#fde69e', R: '#e11d48' },
    rows: [
      [1, 9, 'OOOOOO'],
      [2, 8, 'OLLYLLYO'],
      [3, 8, 'ORRRRRRO'],
      [4, 5, 'OYYYYYYYYYYYYO'],
      [5, 5, '.OOOOOOOOOOOO.'],
    ],
  },
  {
    id: 'acc-tophat',
    slot: 'head',
    name: 'Topi Sulap',
    emoji: '🎩',
    price: 110,
    desc: 'Topi pesulap elegan berkelas',
    colors: { O: '#0f101a', B: '#2a2e45', L: '#4a5073', R: '#e11d48' },
    rows: [
      [0, 9, 'OOOOOO'],
      [1, 8, 'OLBBBBBO'],
      [2, 8, 'OLBBBBBO'],
      [3, 8, 'ORRRRRRO'],
      [4, 6, 'OOOOOOOOOOOO'],
    ],
  },

  // --- EYEWEAR ---
  {
    id: 'acc-glasses',
    slot: 'eyes',
    name: 'Kacamata Pintar',
    emoji: '👓',
    price: 45,
    desc: 'Kacamata bulat estetik buat belajar',
    colors: { O: '#3b2820', G: '#bae6fd99', L: '#ffffffcc' },
    rows: [
      [7, 6, 'OOOO....OOOO'],
      [8, 5, 'O.LG.OOOO.LG.O'],
      [9, 5, 'O.GG.O..O.GG.O'],
      [10, 6, 'OOOO....OOOO'],
    ],
  },
  {
    id: 'acc-shades',
    slot: 'eyes',
    name: 'Kacamata Hitam',
    emoji: '🕶️',
    price: 55,
    desc: 'Biar Mochi kelihatan super keren!',
    colors: { O: '#11131d', D: '#1f2937', L: '#93c5fd' },
    rows: [
      [7, 5, 'OOOOOO..OOOOOO'],
      [8, 5, 'OLDDDDOOOLDDDDO'],
      [9, 6, 'ODDDDO..ODDDDO'],
      [10, 7, 'OOOO....OOOO'],
    ],
  },
  {
    id: 'acc-starshades',
    slot: 'eyes',
    name: 'Kacamata Bintang',
    emoji: '🤩',
    price: 85,
    desc: 'Gaya superstar warna pink-emas',
    colors: { O: '#831843', P: '#f472b6', Y: '#fde047' },
    rows: [
      [7, 6, 'OOOO....OOOO'],
      [8, 5, 'OPYPPPOOPYPPPO'],
      [9, 6, 'OPPPPO..OPPPPO'],
      [10, 7, 'OOOO....OOOO'],
    ],
  },

  // --- NECKWEAR ---
  {
    id: 'acc-bowtie',
    slot: 'neck',
    name: 'Dasi Kupu-kupu',
    emoji: '🎀',
    price: 45,
    desc: 'Dasi mungil rapi di kerah Mochi',
    colors: { O: '#1e3a8a', B: '#3b82f6', L: '#93c5fd' },
    rows: [
      [13, 9, 'OO.OO.OO'],
      [14, 9, 'OLBOBBLO'],
      [15, 9, 'OO.OO.OO'],
    ],
  },
  {
    id: 'acc-scarf',
    slot: 'neck',
    name: 'Syal Hangat',
    emoji: '🧣',
    price: 60,
    desc: 'Syal rajut merah-krem super cozy',
    colors: { O: '#7f1d1d', R: '#ef4444', L: '#fca5a5', W: '#fef3c7' },
    rows: [
      [12, 6, 'OOOOOOOOOOOO'],
      [13, 5, 'ORWLRRWLRRWRO'],
      [14, 6, 'OOOOOOORWROO'],
      [15, 13, 'ORRO'],
      [16, 13, 'OWWO'],
      [17, 13, 'OOOO'],
    ],
  },

  // --- SANCTUARY ROOM DECOR ---
  {
    id: 'decor-plant',
    slot: 'decor',
    name: 'Tanaman Monstera',
    emoji: '🪴',
    price: 50,
    desc: 'Pot tanaman hijau segar di kamar Mochi',
  },
  {
    id: 'decor-fish',
    slot: 'decor',
    name: 'Bantal Ikan',
    emoji: '🐟',
    price: 65,
    desc: 'Bantal ikan empuk di samping Mochi',
  },
  {
    id: 'decor-lantern',
    slot: 'decor',
    name: 'Lampion Hangat',
    emoji: '🏮',
    price: 75,
    desc: 'Lampion bercahaya lembut di sudut kamar',
  },
  {
    id: 'decor-rainbow',
    slot: 'decor',
    name: 'Pelangi Mini',
    emoji: '🌈',
    price: 110,
    desc: 'Pelangi pastel cantik di langit Sanctuary',
  },
];

export const SHOP_BY_ID = Object.fromEntries(SHOP_ITEMS.map((item) => [item.id, item]));

export function renderDecorSvg(decorId) {
  switch (decorId) {
    case 'decor-plant':
      return `<svg class="decor-svg decor-left" viewBox="0 0 64 76" fill="none" aria-hidden="true">
        <path d="M22 52h20l-2.5 18a3 3 0 01-3 2.5h-9a3 3 0 01-3-2.5L22 52z" fill="#d97742" stroke="#7c3a19" stroke-width="2.2"/>
        <rect x="19" y="47" width="26" height="6" rx="2.5" fill="#ea905a" stroke="#7c3a19" stroke-width="2"/>
        <path d="M32 47V28" stroke="#166534" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M32 36C20 34 14 24 18 16c8-1 14 6 14 14" fill="#4ade80" stroke="#166534" stroke-width="2"/>
        <path d="M32 32c12-2 18-12 14-20-8-1-14 6-14 14" fill="#22c55e" stroke="#166534" stroke-width="2"/>
        <path d="M32 24c-4-9 0-17 6-18 5 4 4 12-6 18z" fill="#86efac" stroke="#166534" stroke-width="1.8"/>
      </svg>`;
    case 'decor-fish':
      return `<svg class="decor-svg decor-right" viewBox="0 0 76 48" fill="none" aria-hidden="true">
        <path d="M14 26c6-12 22-16 36-10l12-8-3 14 5 12-14-4c-14 7-30 5-36-4z" fill="#7dd3fc" stroke="#0369a1" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="2.6" fill="#0369a1"/>
        <path d="M33 17c2 5 2 11 0 16M41 18c2 4 2 10 0 14" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      </svg>`;
    case 'decor-lantern':
      return `<svg class="decor-svg decor-top-right" viewBox="0 0 56 84" fill="none" aria-hidden="true">
        <line x1="28" y1="0" x2="28" y2="20" stroke="#78350f" stroke-width="2.2"/>
        <rect x="19" y="19" width="18" height="5" rx="2" fill="#451a03"/>
        <ellipse cx="28" cy="43" rx="18" ry="20" fill="#fb7185" stroke="#881337" stroke-width="2"/>
        <ellipse cx="28" cy="43" rx="10" ry="17" fill="#fef08a" opacity="0.48"/>
        <path d="M12 36h32M12 50h32" stroke="#881337" stroke-width="1.4" opacity="0.4"/>
        <rect x="20" y="61" width="16" height="5" rx="2" fill="#451a03"/>
        <path d="M28 66v12" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;
    case 'decor-rainbow':
      return `<svg class="decor-svg decor-arc" viewBox="0 0 180 96" fill="none" aria-hidden="true">
        <path d="M18 86a72 72 0 01144 0" stroke="#fda4af" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
        <path d="M28 86a62 62 0 01124 0" stroke="#fde047" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
        <path d="M38 86a52 52 0 01104 0" stroke="#86efac" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
        <path d="M48 86a42 42 0 0184 0" stroke="#7dd3fc" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
      </svg>`;
    default:
      return '';
  }
}

export const BADGES = [
  {
    id: 'first-sip',
    emoji: '💧',
    name: 'Tegukan Pertama',
    desc: 'Catat minuman pertamamu',
    reward: 25,
    check: (ctx) => ctx.totalDrinksEver >= 1,
  },
  {
    id: 'goal-1',
    emoji: '🎯',
    name: 'Target Pertama',
    desc: 'Capai 100% target minum harian',
    reward: 30,
    check: (ctx) => ctx.goalDaysCount >= 1 || ctx.todayPct >= 100,
  },
  {
    id: 'super-hydro',
    emoji: '🌊',
    name: 'Super Hidrasi',
    desc: 'Penuhi target minimal 2,5 L sehari',
    reward: 35,
    check: (ctx) => (ctx.todayMl || 0) >= 2500 && ctx.todayPct >= 100,
  },
  {
    id: 'streak-3',
    emoji: '🔥',
    name: 'Streak 3 Hari',
    desc: 'Capai target 3 hari berturut-turut',
    reward: 40,
    check: (ctx) => ctx.bestStreak >= 3,
  },
  {
    id: 'streak-7',
    emoji: '🏆',
    name: 'Juara Mingguan',
    desc: 'Capai target 7 hari berturut-turut',
    reward: 75,
    check: (ctx) => ctx.bestStreak >= 7,
  },
  {
    id: 'early-bird',
    emoji: '🌅',
    name: 'Pagi Segar',
    desc: 'Minum air sebelum jam 09:00 pagi',
    reward: 25,
    check: (ctx) => ctx.hasEarlyDrink,
  },
  {
    id: 'cat-lover',
    emoji: '🐾',
    name: 'Penyayang Kucing',
    desc: 'Elus kucingmu minimal 10 kali',
    reward: 25,
    check: (ctx) => ctx.petCount >= 10,
  },
  {
    id: 'first-shop',
    emoji: '🛍️',
    name: 'Fashionista',
    desc: 'Beli aksesoris kucing pertamamu',
    reward: 25,
    check: (ctx) => ctx.ownedCount >= 1,
  },
  {
    id: 'collector',
    emoji: '👑',
    name: 'Kolektor Gaya',
    desc: 'Miliki 4 aksesoris atau dekor',
    reward: 50,
    check: (ctx) => ctx.ownedCount >= 4,
  },
  {
    id: 'custom-bottle',
    emoji: '🧴',
    name: 'Ahli Botol',
    desc: 'Tambahkan botol minum custom',
    reward: 25,
    check: (ctx) => ctx.hasCustomBottle,
  },
  {
    id: 'level-5',
    emoji: '⭐',
    name: 'Kucing Level 5',
    desc: 'Naikkan level kucing ke Lv. 5',
    reward: 50,
    check: (ctx) => ctx.level >= 5,
  },
  {
    id: 'reminder-pro',
    emoji: '⏰',
    name: 'Disiplin Jadwal',
    desc: 'Selesaikan pengingat jadwal minum',
    reward: 25,
    check: (ctx) => ctx.completedReminders >= 1,
  },
];

export function evaluateNewBadges(unlockedIds = [], ctx) {
  const owned = new Set(unlockedIds);
  const newlyUnlocked = [];
  for (const b of BADGES) {
    if (!owned.has(b.id) && b.check(ctx)) {
      newlyUnlocked.push(b);
    }
  }
  return newlyUnlocked;
}
