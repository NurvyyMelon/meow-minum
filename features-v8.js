/**
 * MeowMinum v8.0.0 — Hyper-Alive Cat World Feature Pack
 * 1. 6 Interactive Room Furniture pieces (multi-equippable animated SVGs in Kamar Kucing!)
 * 2. Do-Not-Disturb (Sleep Hours) schedule filter helper
 * 3. Cat Sultan Evolution Titles & ID Card metadata
 */

export const ROOM_FURNITURE = [
  {
    id: 'furn-aquarium',
    slot: 'roomDecor',
    name: 'Aquarium Mini',
    emoji: '🐠',
    price: 65,
    desc: 'Ikan badut berenang & gelembung hidup di kamar!',
  },
  {
    id: 'furn-moonlamp',
    slot: 'roomDecor',
    name: 'Lampu Bulan Neon',
    emoji: '🌙',
    price: 55,
    desc: 'Lampu lantai bulan sabit hangat bercahaya lembut',
  },
  {
    id: 'furn-bonsai',
    slot: 'roomDecor',
    name: 'Bonsai Sakura',
    emoji: '🎋',
    price: 50,
    desc: 'Pohon bonsai sakura Jepang mini di jendela',
  },
  {
    id: 'furn-cushion',
    slot: 'roomDecor',
    name: 'Bantal Sakura',
    emoji: '🌸',
    price: 45,
    desc: 'Bantal bunga sakura super empuk di lantai',
  },
  {
    id: 'furn-rug',
    slot: 'roomDecor',
    name: 'Karpet Paw Pastel',
    emoji: '🌈',
    price: 60,
    desc: 'Karpet pelangi motif tapak kucing estetik',
  },
  {
    id: 'furn-clock',
    slot: 'roomDecor',
    name: 'Jam Dinding Kucing',
    emoji: '🕰️',
    price: 70,
    desc: 'Jam dinding lucu dengan ekor kucing berayun',
  },
];

export const ROOM_FURNITURE_BY_ID = Object.fromEntries(ROOM_FURNITURE.map((f) => [f.id, f]));

export function renderRoomFurnitureSvg(equippedIds = []) {
  const set = new Set(Array.isArray(equippedIds) ? equippedIds : []);
  let out = '';

  if (set.has('furn-rug')) {
    out += `<svg class="furn-item furn-rug" viewBox="0 0 180 44" aria-hidden="true">
      <ellipse cx="90" cy="24" rx="84" ry="16" fill="#fbcfe8" opacity="0.88"/>
      <ellipse cx="90" cy="24" rx="68" ry="12" fill="#fde68a" opacity="0.85"/>
      <ellipse cx="90" cy="24" rx="50" ry="8.5" fill="#bae6fd" opacity="0.9"/>
      <circle cx="90" cy="25" r="4.5" fill="#ffffff" opacity="0.9"/>
      <circle cx="82" cy="21" r="2" fill="#ffffff" opacity="0.9"/>
      <circle cx="90" cy="19" r="2" fill="#ffffff" opacity="0.9"/>
      <circle cx="98" cy="21" r="2" fill="#ffffff" opacity="0.9"/>
    </svg>`;
  }

  if (set.has('furn-aquarium')) {
    out += `<svg class="furn-item furn-aquarium" viewBox="0 0 74 58" aria-hidden="true">
      <rect x="6" y="10" width="62" height="40" rx="8" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
      <rect x="10" y="16" width="54" height="30" rx="5" fill="#38bdf8" opacity="0.55"/>
      <path d="M12 42 Q26 37 40 42 T62 42 L62 46 L12 46 Z" fill="#fde68a"/>
      <g class="fish-swim">
        <ellipse cx="34" cy="30" rx="8" ry="4.5" fill="#fb923c"/>
        <polygon points="26,30 20,26 20,34" fill="#f97316"/>
        <circle cx="38" cy="29" r="1.2" fill="#1e293b"/>
      </g>
      <circle class="aq-bubble" cx="49" cy="34" r="2.2" fill="#ffffff" opacity="0.85"/>
      <circle class="aq-bubble b2" cx="24" cy="25" r="1.8" fill="#ffffff" opacity="0.8"/>
      <rect x="4" y="6" width="66" height="6" rx="3" fill="#0369a1"/>
      <rect x="12" y="50" width="50" height="5" rx="2.5" fill="#78350f"/>
    </svg>`;
  }

  if (set.has('furn-moonlamp')) {
    out += `<svg class="furn-item furn-moonlamp" viewBox="0 0 56 84" aria-hidden="true">
      <circle cx="28" cy="26" r="20" fill="#fef08a" opacity="0.32" class="twinkle"/>
      <path d="M33 11 A14 14 0 1 0 33 39 A10.5 10.5 0 1 1 33 11 Z" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/>
      <rect x="26" y="40" width="4" height="34" rx="2" fill="#d97706"/>
      <ellipse cx="28" cy="76" rx="14" ry="4.5" fill="#92400e"/>
    </svg>`;
  }

  if (set.has('furn-bonsai')) {
    out += `<svg class="furn-item furn-bonsai" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M16 46 L48 46 L44 58 L20 58 Z" fill="#9a3412" stroke="#7c2d12" stroke-width="2"/>
      <path d="M32 46 C32 36 24 34 26 24 C28 19 36 22 38 18" fill="none" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="23" cy="22" r="10" fill="#fbcfe8"/>
      <circle cx="38" cy="18" r="11" fill="#f9a8d4"/>
      <circle cx="32" cy="14" r="9" fill="#fce7f3"/>
      <circle cx="44" cy="26" r="7.5" fill="#f472b6"/>
    </svg>`;
  }

  if (set.has('furn-cushion')) {
    out += `<svg class="furn-item furn-cushion" viewBox="0 0 62 42" aria-hidden="true">
      <ellipse cx="31" cy="26" rx="27" ry="12" fill="#f472b6"/>
      <ellipse cx="31" cy="22" rx="24" ry="10" fill="#fbcfe8"/>
      <circle cx="31" cy="22" r="4.5" fill="#fde047"/>
      <circle cx="24" cy="20" r="3" fill="#ffffff" opacity="0.6"/>
      <circle cx="38" cy="20" r="3" fill="#ffffff" opacity="0.6"/>
    </svg>`;
  }

  if (set.has('furn-clock')) {
    out += `<svg class="furn-item furn-clock" viewBox="0 0 54 74" aria-hidden="true">
      <path class="clock-tail" d="M27 48 Q35 60 29 70" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
      <polygon points="12,18 16,6 24,14" fill="#334155"/>
      <polygon points="42,18 38,6 30,14" fill="#334155"/>
      <circle cx="27" cy="29" r="18" fill="#ffffff" stroke="#334155" stroke-width="3"/>
      <line x1="27" y1="29" x2="27" y2="18" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="27" y1="29" x2="35" y2="31" stroke="#0ea5e9" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="27" cy="29" r="2.2" fill="#ec4899"/>
    </svg>`;
  }

  return out;
}

export function isTimeInDnd(hhmm, dndStart = '22:00', dndEnd = '06:00') {
  const toMin = (s) => {
    const [h, m] = String(s || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };
  const t = toMin(hhmm);
  const start = toMin(dndStart);
  const end = toMin(dndEnd);
  if (start === end) return false;
  if (start > end) {
    // Overnight window e.g. 22:00 -> 06:00
    return t >= start || t < end;
  }
  return t >= start && t < end;
}

export function getSultanRank(level = 1, lifetimeLiters = 0) {
  if (level >= 12 || lifetimeLiters >= 80) return '👑 Dewa Hidrasi Abadi';
  if (level >= 8 || lifetimeLiters >= 40) return '💎 Sultan Air Legendaris';
  if (level >= 5 || lifetimeLiters >= 18) return '🌟 Penjaga Mata Air';
  if (level >= 3 || lifetimeLiters >= 6) return '🐾 Kucing Hidrasi Pro';
  return '🌱 Kucing Pemula Segar';
}
