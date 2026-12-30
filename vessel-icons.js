/**
 * Handcrafted duotone SVG drink vessels & full-bleed scenic theme backdrops
 * for MeowMinum v2.0.0. Zero generic system emoji clutter!
 */

export const VESSEL_KINDS = [
  { id: 'cup', label: 'Cangkir' },
  { id: 'glass', label: 'Gelas' },
  { id: 'bottle', label: 'Botol' },
  { id: 'flask', label: 'Sport' },
  { id: 'tumbler', label: 'Tumbler' },
  { id: 'jug', label: 'Pitcher' },
  { id: 'tea', label: 'Teh' },
  { id: 'boba', label: 'Drink' },
];

export function renderVesselSvg(kind = 'glass') {
  switch (kind) {
    case 'cup':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M8 14h15v10a6 6 0 01-6 6h-3a6 6 0 01-6-6V14z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M23 16h2.5a3.5 3.5 0 010 7H23" stroke="var(--accent-dark)" stroke-width="2" stroke-linecap="round"/>
        <path d="M10 19h11v4a4 4 0 01-4 4h-3a4 4 0 01-4-4v-4z" fill="var(--accent)" opacity="0.45"/>
        <path d="M13 10c0-1.5 1-2 1-3.5M18 10c0-1.5 1-2 1-3.5" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    case 'bottle':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="14" y="4" width="8" height="4" rx="1.5" fill="var(--accent)" stroke="var(--accent-dark)" stroke-width="1.8"/>
        <path d="M14 8h8l2.5 4.5V28a3 3 0 01-3 3h-7a3 3 0 01-3-3V12.5L14 8z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M12.5 18h11v9.5a1.5 1.5 0 01-1.5 1.5h-8a1.5 1.5 0 01-1.5-1.5V18z" fill="var(--accent)" opacity="0.5"/>
        <path d="M15 15h6" stroke="var(--accent-dark)" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>
      </svg>`;
    case 'flask':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M14 5h8v3.5h-8V5z" fill="var(--accent)" stroke="var(--accent-dark)" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="10.5" y="10" width="15" height="21" rx="4.5" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2"/>
        <path d="M11.5 19c2-1.4 4.5 1.4 6.5 0s4.5 1.4 6.5 0v7.5a3.5 3.5 0 01-3.5 3.5h-6a3.5 3.5 0 01-3.5-3.5V19z" fill="var(--accent)" opacity="0.58"/>
        <circle cx="15" cy="15" r="1.2" fill="var(--accent-dark)" opacity="0.45"/>
        <circle cx="18" cy="24" r="1.4" fill="#fff" opacity="0.7"/>
      </svg>`;
    case 'tumbler':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 3l1.5 7" stroke="var(--accent-dark)" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="9.5" y="9.5" width="17" height="3.5" rx="1.75" fill="var(--accent)" stroke="var(--accent-dark)" stroke-width="1.8"/>
        <path d="M11 13h14l-1.5 16a2.5 2.5 0 01-2.5 2.2h-6a2.5 2.5 0 01-2.5-2.2L11 13z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M12.3 19.5h11.4l-1 9.3a1.5 1.5 0 01-1.5 1.3h-6.4a1.5 1.5 0 01-1.5-1.3l-1-9.3z" fill="var(--accent)" opacity="0.56"/>
        <path d="M15 16v10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
      </svg>`;
    case 'jug':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M9 11h14l2 17a3 3 0 01-3 3H11a3 3 0 01-3-3l1-17z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M23.5 14h2.8a3.2 3.2 0 013.2 3.2v4.6a3.2 3.2 0 01-3.2 3.2H24.5" stroke="var(--accent-dark)" stroke-width="2" stroke-linecap="round"/>
        <path d="M9.6 18.5h14.4l1 9.5a2 2 0 01-2 2H11.2a2 2 0 01-2-2l.4-9.5z" fill="var(--accent)" opacity="0.55"/>
        <path d="M11 8.5h10" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    case 'tea':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M9 13h18v9a9 9 0 01-18 0v-9z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M10.5 18.5h15V22a7.5 7.5 0 01-15 0v-3.5z" fill="var(--accent)" opacity="0.5"/>
        <path d="M18 13v5m0 0l2.2 2.2m-2.2-2.2l-2.2 2.2" stroke="var(--accent-dark)" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M14 9c0-1.5 1-2 1-3M21 9c0-1.5 1-2 1-3" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    case 'boba':
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M19.5 4l-1.5 7" stroke="var(--accent-dark)" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M10 11h16l-1.8 18a2.5 2.5 0 01-2.5 2.2h-7.4a2.5 2.5 0 01-2.5-2.2L10 11z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M11.3 18h13.4l-1.2 11a1.5 1.5 0 01-1.5 1.3h-8a1.5 1.5 0 01-1.5-1.3L11.3 18z" fill="var(--accent)" opacity="0.45"/>
        <circle cx="15" cy="26.5" r="1.6" fill="var(--accent-dark)"/>
        <circle cx="19" cy="27" r="1.6" fill="var(--accent-dark)"/>
        <circle cx="21.5" cy="24.5" r="1.5" fill="var(--accent-dark)"/>
      </svg>`;
    case 'glass':
    default:
      return `<svg class="vessel-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M9.5 8h17l-2 21a2.5 2.5 0 01-2.5 2.2h-8a2.5 2.5 0 01-2.5-2.2l-2-21z" fill="var(--accent-soft)" stroke="var(--accent-dark)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M11.2 16.5c2.2-1.5 4.4 1.5 6.8 0s4.6 1.5 6.8 0l-1.2 12a1.6 1.6 0 01-1.6 1.4h-8a1.6 1.6 0 01-1.6-1.4l-1.2-12z" fill="var(--accent)" opacity="0.58"/>
        <rect x="14.5" y="19" width="4.5" height="4.5" rx="1.2" transform="rotate(-12 14.5 19)" fill="#ffffff" opacity="0.72"/>
        <path d="M13 12l.7 6" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
      </svg>`;
  }
}

export function renderThemeSceneSvg(themeId = 'aqua') {
  if (themeId === 'sakura') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sk-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffd0e2"/>
          <stop offset="55%" stop-color="#ffe9f1"/>
          <stop offset="100%" stop-color="#fff5f8"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#sk-bg)"/>
      <circle cx="330" cy="64" r="36" fill="#fff7fa" opacity="0.85"/>
      <!-- Soft distant hills -->
      <path d="M0 210 Q110 170 220 202 T420 194 L420 260 L0 260 Z" fill="#fbcfe0" opacity="0.65"/>
      <path d="M0 226 Q140 198 280 220 T420 214 L420 260 L0 260 Z" fill="#f7b7d0" opacity="0.55"/>
      <!-- Left sakura branch -->
      <path d="M-10 38 Q56 46 112 72" stroke="#8c5468" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65"/>
      <path d="M46 48 Q68 28 92 26" stroke="#8c5468" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.55"/>
      <g fill="#f98eb5" opacity="0.82">
        <circle cx="28" cy="40" r="11"/><circle cx="52" cy="36" r="9"/><circle cx="78" cy="48" r="10"/>
        <circle cx="104" cy="66" r="8"/><circle cx="90" cy="28" r="8"/><circle cx="38" cy="58" r="7"/>
      </g>
      <g fill="#fff0f6" opacity="0.85">
        <circle cx="28" cy="40" r="3.5"/><circle cx="78" cy="48" r="3.2"/><circle cx="104" cy="66" r="2.6"/>
      </g>
      <!-- Right sakura branch -->
      <path d="M430 48 Q372 60 326 84" stroke="#8c5468" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.6"/>
      <g fill="#f77ca8" opacity="0.78">
        <circle cx="394" cy="50" r="12"/><circle cx="366" cy="60" r="10"/><circle cx="338" cy="76" r="9"/>
        <circle cx="378" cy="36" r="8"/>
      </g>
      <!-- Drifting sakura petals -->
      <ellipse class="float-petal p1" cx="120" cy="110" rx="5.5" ry="3" transform="rotate(-24 120 110)" fill="#f472b6" opacity="0.75"/>
      <ellipse class="float-petal p2" cx="290" cy="118" rx="5" ry="2.8" transform="rotate(28 290 118)" fill="#fb92bf" opacity="0.8"/>
      <ellipse class="float-petal p3" cx="84" cy="158" rx="4.5" ry="2.5" transform="rotate(15 84 158)" fill="#f9a8d4" opacity="0.8"/>
      <ellipse class="float-petal p4" cx="342" cy="152" rx="5" ry="2.8" transform="rotate(-32 342 152)" fill="#f472b6" opacity="0.7"/>
      <!-- Cozy cat cushion -->
      <ellipse cx="210" cy="232" rx="84" ry="15" fill="#f49ab9" opacity="0.45"/>
    </svg>`;
  }

  if (themeId === 'kyoto') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ky-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7dfc4"/>
          <stop offset="56%" stop-color="#faf2e3"/>
          <stop offset="100%" stop-color="#edf2e2"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#ky-bg)"/>
      <!-- Rising sun -->
      <circle cx="318" cy="86" r="34" fill="#d65a3c" opacity="0.22"/>
      <circle cx="318" cy="86" r="22" fill="#d65a3c" opacity="0.28"/>
      <!-- Mt Fuji silhouette -->
      <path d="M52 214 L152 104 Q168 92 184 104 L286 214 Z" fill="#9fb294" opacity="0.42"/>
      <path d="M135 123 L152 104 Q168 92 184 104 L201 123 L187 118 L175 126 L163 117 L149 125 Z" fill="#fffdf8" opacity="0.9"/>
      <!-- Matcha hills -->
      <path d="M0 206 Q105 174 220 204 T420 194 L420 260 L0 260 Z" fill="#a8be91" opacity="0.48"/>
      <path d="M0 224 Q145 200 290 222 T420 214 L420 260 L0 260 Z" fill="#89a86e" opacity="0.42"/>
      <!-- Red Torii Gate on right -->
      <g transform="translate(292, 114)" opacity="0.82">
        <path d="M0 10 Q42 0 84 10 L81 18 Q42 10 3 18 Z" fill="#c84b31"/>
        <rect x="10" y="25" width="64" height="6" rx="2" fill="#c84b31"/>
        <rect x="38" y="14" width="8" height="14" fill="#9e3520"/>
        <rect x="18" y="16" width="8" height="72" rx="2" fill="#c84b31"/>
        <rect x="58" y="16" width="8" height="72" rx="2" fill="#c84b31"/>
      </g>
      <!-- Hanging warm lantern left -->
      <g class="sway-lantern" transform="translate(46, 0)">
        <line x1="16" y1="0" x2="16" y2="42" stroke="#6f533c" stroke-width="2"/>
        <rect x="9" y="42" width="14" height="4" rx="1.5" fill="#473325"/>
        <ellipse cx="16" cy="60" rx="13" ry="15" fill="#e06243" opacity="0.9"/>
        <ellipse cx="16" cy="60" rx="8" ry="12" fill="#ffd6a5" opacity="0.45"/>
        <rect x="10" y="74" width="12" height="4" rx="1.5" fill="#473325"/>
      </g>
      <!-- Tatami mat -->
      <ellipse cx="210" cy="233" rx="88" ry="15" fill="#77965c" opacity="0.34"/>
    </svg>`;
  }

  if (themeId === 'pink') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pk-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffc7e7"/>
          <stop offset="56%" stop-color="#ffe7f6"/>
          <stop offset="100%" stop-color="#f3e5ff"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#pk-bg)"/>
      <!-- Fluffy cotton candy clouds -->
      <g fill="#ffffff" opacity="0.82">
        <circle cx="62" cy="84" r="24"/><circle cx="88" cy="78" r="28"/><circle cx="116" cy="86" r="20"/>
        <circle cx="320" cy="96" r="22"/><circle cx="348" cy="88" r="28"/><circle cx="378" cy="96" r="22"/>
      </g>
      <!-- Pastel wave ground -->
      <path d="M0 212 Q120 176 240 208 T420 198 L420 260 L0 260 Z" fill="#f9c6e8" opacity="0.65"/>
      <path d="M0 228 Q150 202 290 224 T420 218 L420 260 L0 260 Z" fill="#e7c6ff" opacity="0.58"/>
      <!-- Cute sparkles -->
      <g fill="#ec4899" opacity="0.55">
        <path class="twinkle" d="M68 142 l3 7 7 3 -7 3 -3 7 -3-7 -7-3 7-3z"/>
        <path class="twinkle" d="M352 146 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5-6 -6-2.5 6-2.5z"/>
      </g>
      <g fill="#a855f7" opacity="0.45">
        <path class="twinkle" d="M312 60 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z"/>
      </g>
      <ellipse cx="210" cy="233" rx="84" ry="15" fill="#f472b6" opacity="0.34"/>
    </svg>`;
  }

  if (themeId === 'tokyo') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="tk-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#11142b"/>
          <stop offset="58%" stop-color="#1f234c"/>
          <stop offset="100%" stop-color="#2e2458"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#tk-bg)"/>
      <!-- Glowing crescent moon -->
      <circle cx="332" cy="70" r="24" fill="#fde68a" opacity="0.95"/>
      <circle cx="342" cy="64" r="21" fill="#181c3e"/>
      <!-- Stars -->
      <g fill="#ffffff" opacity="0.85">
        <circle cx="48" cy="54" r="1.8"/><circle cx="96" cy="36" r="1.4"/><circle cx="148" cy="64" r="1.6"/>
        <circle cx="242" cy="42" r="1.8"/><circle cx="282" cy="84" r="1.4"/><circle cx="378" cy="108" r="1.6"/>
        <circle cx="72" cy="112" r="1.5" fill="#7dd3fc"/><circle cx="308" cy="128" r="1.5" fill="#f472b6"/>
      </g>
      <!-- Cozy Tokyo skyline silhouette -->
      <g fill="#151835" opacity="0.9">
        <rect x="0" y="164" width="44" height="96"/>
        <rect x="38" y="146" width="38" height="114"/>
        <rect x="80" y="176" width="46" height="84"/>
        <rect x="292" y="168" width="42" height="92"/>
        <rect x="330" y="142" width="46" height="118"/>
        <rect x="372" y="170" width="48" height="90"/>
      </g>
      <!-- Glowing skyline windows -->
      <g fill="#38bdf8" opacity="0.65">
        <rect x="48" y="156" width="5" height="6" rx="1"/><rect x="59" y="156" width="5" height="6" rx="1"/>
        <rect x="48" y="168" width="5" height="6" rx="1"/><rect x="342" y="154" width="5" height="6" rx="1"/>
      </g>
      <g fill="#f472b6" opacity="0.72">
        <rect x="353" y="154" width="5" height="6" rx="1"/><rect x="342" y="166" width="5" height="6" rx="1"/>
        <rect x="14" y="176" width="5" height="6" rx="1"/>
      </g>
      <!-- Neon horizon glow -->
      <ellipse cx="210" cy="233" rx="92" ry="17" fill="#38bdf8" opacity="0.22"/>
    </svg>`;
  }

  if (themeId === 'ghibli') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="gh-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a8e6cf"/>
          <stop offset="56%" stop-color="#dcfce7"/>
          <stop offset="100%" stop-color="#f2fdf5"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#gh-bg)"/>
      <!-- Big fluffy Ghibli clouds -->
      <g fill="#ffffff" opacity="0.88">
        <circle cx="76" cy="70" r="28"/><circle cx="110" cy="60" r="34"/><circle cx="146" cy="74" r="24"/>
        <circle cx="316" cy="84" r="24"/><circle cx="348" cy="74" r="30"/><circle cx="380" cy="86" r="22"/>
      </g>
      <!-- Lush rolling green meadows -->
      <path d="M0 198 Q120 156 230 194 T420 182 L420 260 L0 260 Z" fill="#6ee7b7" opacity="0.58"/>
      <path d="M0 218 Q150 186 290 214 T420 206 L420 260 L0 260 Z" fill="#34d399" opacity="0.48"/>
      <!-- Cozy forest cottage silhouette on right -->
      <g transform="translate(306, 134)" opacity="0.88">
        <rect x="12" y="24" width="44" height="34" rx="4" fill="#fef3c7"/>
        <path d="M4 28 L34 4 L64 28 Z" fill="#d97706"/>
        <rect x="28" y="38" width="12" height="20" rx="3" fill="#92400e"/>
        <circle cx="21" cy="36" r="4" fill="#fde047"/>
      </g>
      <!-- Floating forest leaves -->
      <ellipse class="float-petal p1" cx="92" cy="128" rx="6" ry="3" transform="rotate(-20 92 128)" fill="#16a34a" opacity="0.72"/>
      <ellipse class="float-petal p2" cx="272" cy="112" rx="5.5" ry="2.8" transform="rotate(24 272 112)" fill="#22c55e" opacity="0.76"/>
      <ellipse cx="210" cy="233" rx="88" ry="15" fill="#10b981" opacity="0.32"/>
    </svg>`;
  }

  if (themeId === 'galaxy') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="gx-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#140b2d"/>
          <stop offset="52%" stop-color="#281657"/>
          <stop offset="100%" stop-color="#191b4b"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#gx-bg)"/>
      <!-- Nebula glow -->
      <circle cx="96" cy="94" r="76" fill="#a855f7" opacity="0.22"/>
      <circle cx="330" cy="144" r="82" fill="#38bdf8" opacity="0.18"/>
      <!-- Ringed Saturn planet -->
      <g transform="translate(324, 68)">
        <ellipse cx="0" cy="0" rx="34" ry="9" transform="rotate(-18)" fill="none" stroke="#fde047" stroke-width="3" opacity="0.75"/>
        <circle cx="0" cy="0" r="17" fill="#c084fc"/>
        <path d="M-16 -2 Q0 5 16 -2" stroke="#f0abfc" stroke-width="2.5" fill="none" opacity="0.75"/>
      </g>
      <!-- Shooting star -->
      <line x1="68" y1="42" x2="128" y2="66" stroke="#fde047" stroke-width="2" stroke-linecap="round" opacity="0.78"/>
      <circle cx="128" cy="66" r="3" fill="#ffffff"/>
      <!-- Stars -->
      <g fill="#ffffff" opacity="0.9">
        <circle cx="44" cy="84" r="1.8"/><circle cx="152" cy="36" r="1.5"/><circle cx="222" cy="52" r="2"/>
        <circle cx="272" cy="34" r="1.4"/><circle cx="378" cy="122" r="1.8"/><circle cx="72" cy="158" r="1.6"/>
        <circle cx="188" cy="108" r="1.4" fill="#7dd3fc"/><circle cx="312" cy="148" r="1.6" fill="#f472b6"/>
      </g>
      <ellipse cx="210" cy="233" rx="94" ry="17" fill="#a855f7" opacity="0.28"/>
    </svg>`;
  }

  if (themeId === 'berry') {
    return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="br-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffdce6"/>
          <stop offset="52%" stop-color="#fff4f0"/>
          <stop offset="100%" stop-color="#e3f3dc"/>
        </linearGradient>
      </defs>
      <rect width="420" height="260" fill="url(#br-bg)"/>
      <!-- Creamy strawberry-matcha layered waves -->
      <path d="M0 198 Q110 166 220 196 T420 188 L420 260 L0 260 Z" fill="#c7e6b5" opacity="0.65"/>
      <path d="M0 220 Q150 194 290 218 T420 210 L420 260 L0 260 Z" fill="#a5d68c" opacity="0.52"/>
      <!-- Cute floating strawberries & matcha leaves -->
      <g class="float-petal p1" transform="translate(62, 86)">
        <circle cx="0" cy="4" r="10" fill="#fb7185"/>
        <path d="M-6 -5 Q0 -10 6 -5 L0 0 Z" fill="#4ade80"/>
      </g>
      <g class="float-petal p2" transform="translate(348, 92)">
        <circle cx="0" cy="4" r="9" fill="#f43f5e" opacity="0.88"/>
        <path d="M-5 -4 Q0 -9 5 -4 L0 0 Z" fill="#22c55e"/>
      </g>
      <ellipse cx="210" cy="233" rx="86" ry="15" fill="#fb7185" opacity="0.28"/>
    </svg>`;
  }

  // Default 'aqua'
  return `<svg class="scene-art-svg" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="aq-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#bde9fc"/>
        <stop offset="56%" stop-color="#e3f6fe"/>
        <stop offset="100%" stop-color="#f7fcff"/>
      </linearGradient>
    </defs>
    <rect width="420" height="260" fill="url(#aq-bg)"/>
    <circle cx="332" cy="64" r="32" fill="#fff7d6" opacity="0.9"/>
    <!-- Fluffy morning clouds -->
    <g fill="#ffffff" opacity="0.86">
      <circle cx="64" cy="80" r="22"/><circle cx="90" cy="74" r="26"/><circle cx="116" cy="82" r="19"/>
      <circle cx="314" cy="108" r="18"/><circle cx="338" cy="102" r="22"/><circle cx="362" cy="108" r="17"/>
    </g>
    <!-- Soft layered water hills -->
    <path d="M0 208 Q110 176 220 206 T420 198 L420 260 L0 260 Z" fill="#9bdcf7" opacity="0.52"/>
    <path d="M0 226 Q145 202 285 224 T420 216 L420 260 L0 260 Z" fill="#70cdf3" opacity="0.38"/>
    <ellipse cx="210" cy="233" rx="84" ry="15" fill="#38bdf8" opacity="0.3"/>
  </svg>`;
}
