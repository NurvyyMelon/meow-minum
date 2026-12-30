/**
 * MeowMinum v4.0.0 — Core Feature Pack
 * 1. Drink Types & effective hydration score (Water, Tea, Milk, Electrolyte, Juice, Coffee)
 * 2. 3 Cat Dialogue Personalities (Santai "Cuy", Jepang "Nyaa~", Imut Manja)
 * 3. Tamagotchi Cat Snacks (feed Mochi to boost Mood/Energy + XP)
 * 4. 3 Daily Quests + 7-Day Daily Check-In Login Rewards
 * 5. Hydration Weight Calculator (kg + activity -> recommended daily ml)
 * 6. Interval Schedule Generator (wake, sleep, interval -> schedule array)
 */

export const DRINK_TYPES = [
  { id: 'water', emoji: '💧', name: 'Air Putih', factor: 1.0, badge: '100%' },
  { id: 'electrolyte', emoji: '⚡', name: 'Elektrolit', factor: 1.15, badge: '115%' },
  { id: 'milk', emoji: '🥛', name: 'Susu', factor: 1.1, badge: '110%' },
  { id: 'tea', emoji: '🍵', name: 'Teh', factor: 0.95, badge: '95%' },
  { id: 'juice', emoji: '🍊', name: 'Jus Buah', factor: 0.9, badge: '90%' },
  { id: 'coffee', emoji: '☕', name: 'Kopi', factor: 0.8, badge: '80%' },
];

export const DRINK_TYPE_BY_ID = Object.fromEntries(DRINK_TYPES.map((d) => [d.id, d]));

export const SNACKS = [
  { id: 'snack-fish', emoji: '🐟', name: 'Ikan Teri', price: 15, mood: 22, xp: 25, desc: 'Cemilan renyah favorit Mochi' },
  { id: 'snack-milk', emoji: '🥛', name: 'Susu Hangat', price: 20, mood: 32, xp: 35, desc: 'Hangat & bikin purr makin kenceng' },
  { id: 'snack-catnip', emoji: '🌿', name: 'Catnip Segar', price: 30, mood: 45, xp: 55, desc: 'Bikin Mochi super semangat!' },
  { id: 'snack-sushi', emoji: '🍣', name: 'Sushi Salmon', price: 45, mood: 65, xp: 85, desc: 'Hidangan mewah ala Tokyo!' },
];

export const CHECKIN_REWARDS = [
  { day: 1, coins: 15, xp: 15, emoji: '💧' },
  { day: 2, coins: 20, xp: 20, emoji: '🐟' },
  { day: 3, coins: 30, xp: 30, emoji: '✨' },
  { day: 4, coins: 35, xp: 35, emoji: '🎀' },
  { day: 5, coins: 45, xp: 45, emoji: '🌟' },
  { day: 6, coins: 55, xp: 55, emoji: '🍣' },
  { day: 7, coins: 100, xp: 100, emoji: '👑' },
];

export const PERSONALITIES = [
  { id: 'cuy', emoji: '😎', name: 'Santai ("Cuy")', desc: 'Akrab, asyik & santai' },
  { id: 'jp', emoji: '🌸', name: 'Jepang ("Nyaa~")', desc: 'Kawaii ala anime Jepang' },
  { id: 'manja', emoji: '🥺', name: 'Imut Manja', desc: 'Penuh sayang & penyemangat' },
];

export function getPersonalityLine(personalityId, kind, { name = 'Mochi', ml = 250, pct = 0, time = '', remaining = 0 } = {}) {
  const p = personalityId || 'cuy';
  const fmt = (n) => new Intl.NumberFormat('id-ID').format(Math.round(n));

  if (p === 'jp') {
    const map = {
      pet: [
        `Nyaa~ Arigatou! ${name} ureshii desu! Jangan lupa mizu o nomu ne 💧`,
        `Purrrr~ Sugoi! Elusannya enak banget nyaa~ 🐾`,
        `Kyaa~ ${name} daisuki! Ayo jaga hidrasi bareng nyaa~ 🌸`,
      ],
      drink: [
        `Oishii nyaa~! +${fmt(ml)} ml masuk! ${name} senang sekali desu! 💙`,
        `Sugoi! +${fmt(ml)} ml tercatat~ Ganbatte ne! ✨`,
      ],
      goal: `YATTA!! Target 100% tercapai desu! ${name} super bangga nyaa~! 🎉🌸`,
      snack: `Mogu-mogu~ Oishii!! Arigatou udah kasih snack nyaa~! 🐟💕`,
      due: `Nyaa! Jam ${time} desu! Ayo minum ${fmt(ml)} ml dulu ya~ 💧`,
      sleep: `Oyasumi... Zzz... ${name} bobo dulu nyaa~ Besok minum lagi ya 🌙`,
      thirsty: `Nyaa... ${name} agak haus desu (${pct}%). Minum segelas yuk! 💧`,
      idle: pct >= 50
        ? `Subarashii! Udah ${pct}% desu, ganbatte dikit lagi nyaa~! ✨`
        : `Ohayou / Konnichiwa! ${name} siap ngingetin jadwal minummu nyaa~ 🐾`,
    };
    const v = map[kind];
    return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
  }

  if (p === 'manja') {
    const map = {
      pet: [
        `Hehe makasih udah elus ${name}~ Peluk erat dulu yuk, habis itu minum ya! 💕`,
        `Nyaa~ Kakak baik banget sih, ${name} jadi makin sayang deh 🐾`,
        `Purrr~ Jangan lupa minum air biar kakak selalu sehat buat ${name} ya 💙`,
      ],
      drink: [
        `Yeayy kakak minum +${fmt(ml)} ml! ${name} bangga banget sama kakak! 💕`,
        `Pintar banget sih +${fmt(ml)} ml~ Peluk jauh dari ${name}! ✨`,
      ],
      goal: `HOREEE!! Kakak hebat banget udah 100%! ${name} sayang kakak poll! 🎉💕`,
      snack: `Mmm enak banget snack-nya!! Makasih kakak kesayangan ${name}~ 🐟💖`,
      due: `Kakaaak~ Jam ${time} nih, minum ${fmt(ml)} ml dulu yuk biar ${name} tenang 💧`,
      sleep: `Zzz... Selamat malam kakak, ${name} bobo nyenyak dulu ya~ 🌙💕`,
      thirsty: `Kakak jangan lupa minum ya, baru ${pct}% nih... ${name} khawatir 🥺💧`,
      idle: pct >= 50
        ? `Asyik udah ${pct}%! Semangat sedikit lagi ya kakak kesayangan ✨`
        : `Halo kakak! ${name} siap nemenin & ngingetin kakak minum hari ini 💕`,
    };
    const v = map[kind];
    return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
  }

  // Default: 'cuy'
  const map = {
    pet: [
      `Purrrr~ ${name} seneng dielus! Jangan lupa minum juga ya cuy 💙`,
      `Meong~ Makasih elusannya! ${name} jagain jadwal minummu terus 🐾`,
      `Hehe geli cuy~ Yuk minum air biar sama-sama seger! 💧`,
    ],
    drink: [
      `Mantap cuy! +${fmt(ml)} ml masuk~ ${name} bangga banget! 💙`,
      `Segerrr! +${fmt(ml)} ml berhasil dicatat. Purrrr~ ✨`,
      `Gokil! +${fmt(ml)} ml lagi, badan makin fit nih! 🐾`,
    ],
    goal: `YEAAAY! Pas 100%! ${name} super bangga cuy! 🎉💧`,
    snack: `Nyam nyam~ Enak banget cuy! Mood ${name} langsung naik! 🐟✨`,
    due: `Meong! Jam ${time} nih, ayo minum ${fmt(ml)} ml dulu cuy! 💧`,
    sleep: `Zzz... Udah malam cuy, ${name} bobo dulu. Besok lanjut minum lagi ya~`,
    thirsty: `Meong... baru ${pct}% nih (kurang ${fmt(remaining)} ml). Yuk minum segelas dulu cuy!`,
    idle: pct >= 50
      ? `Mantap cuy! Udah ${pct}%, lanjut terus biar makin seger! ✨`
      : `Meong! ${name} siap ngingetin jam minummu hari ini. Jangan sampai dehidrasi ya! 💧`,
  };
  const v = map[kind];
  return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
}

/* ------------------------------------------------------------------ */
/* Daily Quests (3 missions per day)                                   */
/* ------------------------------------------------------------------ */

export function getDailyQuests(ctx) {
  return [
    {
      id: 'q-drinks-3',
      emoji: '💧',
      title: 'Catat minum 3 kali hari ini',
      progress: Math.min(3, ctx.todayDrinkCount || 0),
      goal: 3,
      coins: 20,
      xp: 25,
    },
    {
      id: 'q-half-target',
      emoji: '🎯',
      title: 'Capai 50% target hidrasi harian',
      progress: Math.min(50, ctx.todayPct || 0),
      goal: 50,
      unit: '%',
      coins: 25,
      xp: 30,
    },
    {
      id: 'q-care',
      emoji: '🐾',
      title: 'Elus Mochi 3x atau main 1x Mini-Game',
      progress: Math.min(3, (ctx.todayPets || 0) + (ctx.todayGames || 0) * 3),
      goal: 3,
      coins: 25,
      xp: 30,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Hydration Weight Calculator                                         */
/* ------------------------------------------------------------------ */

export function calculateRecommendedMl(weightKg = 60, activity = 'moderate') {
  const w = Math.max(30, Math.min(160, Number(weightKg) || 60));
  const bonus = activity === 'high' ? 600 : activity === 'moderate' ? 300 : 0;
  const raw = w * 33 + bonus;
  const rounded = Math.round(raw / 100) * 100;
  return Math.max(1500, Math.min(4500, rounded));
}

/* ------------------------------------------------------------------ */
/* Interval Schedule Generator                                         */
/* ------------------------------------------------------------------ */

export function generateIntervalSchedules({
  wakeTime = '07:00',
  sleepTime = '21:00',
  intervalMin = 120,
  ml = 250,
} = {}) {
  const [wh, wm] = String(wakeTime).split(':').map(Number);
  const [sh, sm] = String(sleepTime).split(':').map(Number);
  const start = (Number.isFinite(wh) ? wh : 7) * 60 + (Number.isFinite(wm) ? wm : 0);
  const end = (Number.isFinite(sh) ? sh : 21) * 60 + (Number.isFinite(sm) ? sm : 0);
  const step = Math.max(30, Math.min(240, Number(intervalMin) || 120));
  const amount = Math.max(50, Math.min(1000, Number(ml) || 250));

  if (end <= start) return [];

  const result = [];
  let idx = 1;
  for (let t = start; t <= end && result.length < 18; t += step) {
    const hh = String(Math.floor(t / 60)).padStart(2, '0');
    const mm = String(t % 60).padStart(2, '0');
    const time = `${hh}:${mm}`;
    let label = `Interval #${idx}`;
    if (idx === 1) label = 'Mulai pagi segar';
    else if (t + step > end) label = 'Minum terakhir sebelum tidur';
    result.push({
      id: `si-${hh}${mm}-${idx}`,
      time,
      ml: amount,
      label,
      enabled: true,
    });
    idx++;
  }
  return result;
}
