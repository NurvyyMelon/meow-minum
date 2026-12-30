import { PALETTES, PALETTE_IDS } from './cat-data.js';
import { createCatStage } from './cat-canvas.js';
import {
  MEOW_VOICES,
  setMeowVoice,
  playMeow,
  playSip,
  playSnack,
  playCatch,
  playGacha,
  playLevelUp,
  playPop,
  playBubble,
  playChomp,
  setMusicTrack,
  setNatureTrack,
  getMusicTrack,
  getNatureTrack,
  setAmbientVolume,
  getAmbientVolume,
  setNatureVolume,
  getNatureVolume,
  unlockAudio,
  vibrate,
} from './sound.js';
import { VESSEL_KINDS, renderVesselSvg } from './vessel-icons.js';
import {
  SHOP_ITEMS,
  SHOP_BY_ID,
  BADGES,
  getLevelInfo,
  renderDecorSvg,
  evaluateNewBadges,
} from './gamification.js';
import {
  DRINK_TYPES,
  DRINK_TYPE_BY_ID,
  SNACKS,
  CHECKIN_REWARDS,
  PERSONALITIES,
  getPersonalityLine,
  getDailyQuests,
  calculateRecommendedMl,
  generateIntervalSchedules,
} from './features-v4.js';
import { createWaterCatcherGame } from './minigame.js';
import { createMeowRunnerGame } from './runner.js';
import { createFlappyMeowGame } from './flappy.js';
import { createMeowPiano } from './piano.js';
import { launchCelebration, launchWaterSplash } from './confetti.js';
import { renderPhotoBoothCanvas } from './photobooth.js';
import { renderCatIdCardCanvas } from './cat-id-card.js';
import {
  GACHA_COST,
  SECOND_CAT_COST,
  GACHA_ITEMS,
  GACHA_BY_ID,
  rollGacha,
  RAMADAN_SCHEDULES,
  SPORT_SCHEDULES,
  DIARY_MOODS,
  createMemoryDeck,
} from './features-v5.js';
import {
  THEME_BACKDROPS,
  MUSIC_TRACKS,
  NATURE_TRACKS,
  MUSIC_BY_ID,
  NATURE_BY_ID,
  ROOM_TOYS,
  HYDRATION_CHALLENGES,
  compressDiaryPhoto,
} from './features-v6.js';
import {
  THIRD_CAT_COST,
  GARDEN_PLANTS,
  GARDEN_PLANT_BY_ID,
  BOOTH_CAPTIONS,
  BOOTH_BACKGROUNDS,
  computeSmartCoach,
} from './features-v7.js';
import {
  ROOM_FURNITURE,
  ROOM_FURNITURE_BY_ID,
  renderRoomFurnitureSvg,
  isTimeInDnd,
  getSultanRank,
} from './features-v8.js';
import { renderShareCardCanvas } from './share-card.js';
import {
  isNativeAndroid,
  initNativeNotifications,
  getNativePermissionState,
  requestNativePermission,
  checkExactAlarmState,
  openExactAlarmSettings,
  getNativePendingCount,
  syncNativeDailySchedules,
  scheduleNativeSnooze,
  sendNativeTestNotification,
  syncNativeWidget,
  consumePendingNativeWidgetDrinks,
} from './native-bridge.js';

const STORAGE_KEY = 'meowminum_state_v1';
const APP_VERSION = '9.0.0';
const APP_VERSION_CODE = 80;
const VERSION_CHECK_URL = 'https://nurvyymelon.github.io/meow-minum/version.json';
const DEFAULT_APK_URL = 'https://github.com/NurvyyMelon/meow-minum/releases/latest/download/MeowMinum.apk';

const SVG_SOUND_ON = '<svg class="ui-svg" viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/></svg>';
const SVG_SOUND_OFF = '<svg class="ui-svg" viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';

const THEMES = [
  {
    id: 'aqua',
    emoji: '💧',
    name: 'Aqua Segar',
    desc: 'Langit biru cerah & awan pagi',
    metaColor: '#bde9fc',
    previewBg: 'linear-gradient(135deg, #bde9fc 0%, #e3f6fe 100%)',
    swatches: ['#0ea5e9', '#38bdf8', '#ffffff'],
  },
  {
    id: 'sakura',
    emoji: '🌸',
    name: 'Sakura Blossom',
    desc: 'Dahan & kelopak sakura Jepang',
    metaColor: '#ffd0e2',
    previewBg: 'linear-gradient(135deg, #ffd0e2 0%, #ffeef4 100%)',
    swatches: ['#e55284', '#f995b7', '#ffffff'],
  },
  {
    id: 'pink',
    emoji: '🎀',
    name: 'Pink Kawaii',
    desc: 'Awan pastel & kilau imut',
    metaColor: '#ffc7e7',
    previewBg: 'linear-gradient(135deg, #ffc7e7 0%, #f3e5ff 100%)',
    swatches: ['#ec4899', '#f472b6', '#a855f7'],
  },
  {
    id: 'kyoto',
    emoji: '⛩️',
    name: 'Jejepangan Kyoto',
    desc: 'Gunung Fuji, Torii & lampion',
    metaColor: '#f7dfc4',
    previewBg: 'linear-gradient(135deg, #f7dfc4 0%, #e7f0dc 100%)',
    swatches: ['#c84b31', '#4f772d', '#faf6ec'],
  },
  {
    id: 'tokyo',
    emoji: '🌙',
    name: 'Tokyo Night',
    desc: 'Mode gelap bulan sabit & neon',
    metaColor: '#11142b',
    previewBg: 'linear-gradient(135deg, #11142b 0%, #2e2458 100%)',
    swatches: ['#1d223f', '#38bdf8', '#f472b6'],
  },
  {
    id: 'ghibli',
    emoji: '🌿',
    name: 'Hutan Ghibli',
    desc: 'Padang rumput teduh & pondok kayu',
    metaColor: '#b7e4c7',
    previewBg: 'linear-gradient(135deg, #b7e4c7 0%, #eaf6ec 100%)',
    swatches: ['#2d936c', '#52b788', '#fefae0'],
  },
  {
    id: 'galaxy',
    emoji: '🌌',
    name: 'Galaxy Cosmic',
    desc: 'Mode gelap nebula, Saturnus & bintang',
    metaColor: '#0e0a24',
    previewBg: 'linear-gradient(135deg, #0e0a24 0%, #3b1c6e 100%)',
    swatches: ['#1b153c', '#c084fc', '#38bdf8'],
  },
  {
    id: 'berry',
    emoji: '🍓',
    name: 'Matcha Berry',
    desc: 'Perpaduan segar stroberi & matcha',
    metaColor: '#ffd4e2',
    previewBg: 'linear-gradient(135deg, #ffd4e2 0%, #d8f3dc 100%)',
    swatches: ['#e11d48', '#40916c', '#fff6f9'],
  },
];

const DEFAULT_SCHEDULES = [
  { id: 's-0730', time: '07:30', ml: 250, label: 'Bangun tidur', enabled: true },
  { id: 's-1000', time: '10:00', ml: 250, label: 'Pagi biar fokus', enabled: true },
  { id: 's-1230', time: '12:30', ml: 250, label: 'Habis makan siang', enabled: true },
  { id: 's-1500', time: '15:00', ml: 250, label: 'Sore biar segar', enabled: true },
  { id: 's-1730', time: '17:30', ml: 250, label: 'Pulang aktivitas', enabled: true },
  { id: 's-2000', time: '20:00', ml: 250, label: 'Santai malam', enabled: true },
];

const DEFAULT_BOTTLES = [
  { id: 'b-cup', kind: 'cup', name: 'Cangkir', ml: 150 },
  { id: 'b-glass', kind: 'glass', name: 'Gelas', ml: 250, featured: true },
  { id: 'b-small', kind: 'bottle', name: 'Botol Kecil', ml: 350 },
  { id: 'b-med', kind: 'flask', name: 'Botol 600ml', ml: 600 },
  { id: 'b-liter', kind: 'tumbler', name: 'Tumbler 1L', ml: 1000 },
];

function resolveVesselKind(b) {
  if (b?.kind) return b.kind;
  const em = b?.emoji || '';
  if (em === '☕') return 'cup';
  if (em === '🍶') return 'bottle';
  if (em === '🧴') return 'flask';
  if (em === '💧' || em === '🧊') return 'tumbler';
  if (em === '🫗') return 'jug';
  if (em === '🍵') return 'tea';
  if (em === '🧋' || em === '🧃') return 'boba';
  return 'glass';
}

const PET_LINES = [
  (n) => `Purrrr~ ${n} seneng dielus! Jangan lupa minum juga ya cuy 💙`,
  (n) => `Meong~ Makasih elusannya! ${n} jagain jadwal minummu terus 🐾`,
  (n) => `Hehe geli cuy~ Yuk minum air biar sama-sama seger! 💧`,
  (n) => `Nyaa~ ${n} sayang kamu! Minum air putih itu keren lho ✨`,
];

const DRINK_LINES = [
  (n, ml) => `Mantap cuy! +${formatNumber(ml)} ml masuk~ ${n} bangga banget! 💙`,
  (n, ml) => `Segerrr! +${formatNumber(ml)} ml berhasil dicatat. Purrrr~ ✨`,
  (n, ml) => `Gokil! +${formatNumber(ml)} ml lagi, badan makin fit nih! 🐾`,
];

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(date = new Date()) {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

function formatNumber(n) {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

function formatTimeHM(date = new Date()) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function parseTimeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function formatCountdown(diffMinutes) {
  if (diffMinutes <= 0) return 'sebentar lagi';
  const h = Math.floor(diffMinutes / 60);
  const m = diffMinutes % 60;
  if (h > 0 && m > 0) return `${h}j ${m}m lagi`;
  if (h > 0) return `${h} jam lagi`;
  return `${m} menit lagi`;
}

function getSkyPhase(hour) {
  if (hour >= 20 || hour < 5) return 'night';
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'day';
}

function createInitialState() {
  return {
    catName: 'Mochi',
    coat: 'ginger',
    theme: 'aqua',
    targetMl: 2000,
    stepperMl: 250,
    soundEnabled: true,
    vibrateEnabled: true,
    todayKey: getLocalDateKey(),
    drinks: [],
    bottles: DEFAULT_BOTTLES.map((b) => ({ ...b })),
    schedules: DEFAULT_SCHEDULES.map((s) => ({ ...s })),
    scheduleStatus: {},
    streak: 0,
    bestStreak: 0,
    lastGoalDate: null,
    // v3.0.0 Gamification & Analytics
    xp: 0,
    coins: 30,
    ownedItems: [],
    equipped: { head: null, eyes: null, neck: null, decor: null },
    dailyTotals: {},
    unlockedBadges: [],
    totalDrinksEver: 0,
    petCount: 0,
    lastPetCoinDate: null,
    completedReminders: 0,
    hasEarlyDrink: false,
    targetPickedDate: null,
    // v4.0.0 Mega Pack
    drinkType: 'water',
    personality: 'cuy',
    meowVoice: 'kitten',
    moodEnergy: 80,
    weightKg: 60,
    activityLevel: 'moderate',
    checkInStreak: 0,
    lastCheckInDate: null,
    claimedQuestsDate: null,
    claimedQuests: [],
    todayPets: 0,
    todayGames: 0,
    bestGameScore: 0,
    gameRewardRunsDate: null,
    gameRewardRuns: 0,
    // v5.0.0 Ultimate Pack
    secondCat: { adopted: false, name: 'Neko', coat: 'sakura' },
    scheduleMode: 'normal',
    lifetimeMl: 0,
    pomodoroCount: 0,
    diary: {},
    bestMemoryMoves: null,
    memoryRewardDate: null,
    memoryRewardRuns: 0,
    // v6.0.0 Studio Flagship Pack
    onboardingDone: false,
    ambientVolume: 0.55,
    claimedChallenges: [],
    todayToyPlays: 0,
    // v7.0.0 Legendary Pet World Pack
    thirdCat: { adopted: false, name: 'Yuki', coat: 'calico' },
    waterDrops: 2,
    garden: { plantId: 'sakura-mini', watered: 0, harvested: 0 },
    unlockedPostcards: ['kyoto'],
    bestRunnerScore: 0,
    runnerRewardDate: null,
    runnerRewardRuns: 0,
    largeText: false,
    // v8.0.0 Hyper-Alive Cat World Pack
    roomFurniture: [],
    dndEnabled: false,
    dndStart: '22:00',
    dndEnd: '06:00',
    bestFlappyScore: 0,
    flappyRewardDate: null,
    flappyRewardRuns: 0,
    adoptedAt: getLocalDateKey(),
    // v9.0.0 Ultimate Interactive Studio Pack
    natureVolume: 0.5,
    pianoRewardDate: null,
    pianoRewardRuns: 0,
  };
}

function loadState() {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const merged = {
      ...fallback,
      ...parsed,
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : fallback.schedules,
      bottles:
        Array.isArray(parsed.bottles) && parsed.bottles.length > 0
          ? parsed.bottles
          : fallback.bottles,
      drinks: Array.isArray(parsed.drinks) ? parsed.drinks : [],
      scheduleStatus:
        parsed.scheduleStatus && typeof parsed.scheduleStatus === 'object'
          ? parsed.scheduleStatus
          : {},
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      equipped: {
        head: null,
        eyes: null,
        neck: null,
        decor: null,
        ...(parsed.equipped && typeof parsed.equipped === 'object' ? parsed.equipped : {}),
      },
      dailyTotals:
        parsed.dailyTotals && typeof parsed.dailyTotals === 'object' ? parsed.dailyTotals : {},
    };
    if (!PALETTES[merged.coat]) merged.coat = 'ginger';
    if (!THEMES.some((t) => t.id === merged.theme)) merged.theme = 'aqua';
    if (!DRINK_TYPE_BY_ID[merged.drinkType]) merged.drinkType = 'water';
    if (!PERSONALITIES.some((p) => p.id === merged.personality)) merged.personality = 'cuy';
    if (!MEOW_VOICES.some((v) => v.id === merged.meowVoice)) merged.meowVoice = 'kitten';
    if (!Number.isFinite(merged.moodEnergy)) merged.moodEnergy = 80;
    if (!Array.isArray(merged.claimedQuests)) merged.claimedQuests = [];
    if (!Number.isFinite(merged.stepperMl) || merged.stepperMl < 50) merged.stepperMl = 250;
    if (!Number.isFinite(merged.coins)) merged.coins = 30;
    if (!Number.isFinite(merged.xp)) merged.xp = 0;
    merged.bestStreak = Math.max(merged.bestStreak || 0, merged.streak || 0);
    merged.secondCat = {
      adopted: false,
      name: 'Neko',
      coat: 'sakura',
      ...(parsed.secondCat && typeof parsed.secondCat === 'object' ? parsed.secondCat : {}),
    };
    if (!PALETTES[merged.secondCat.coat]) merged.secondCat.coat = 'sakura';
    if (!['normal', 'ramadan', 'sport'].includes(merged.scheduleMode)) merged.scheduleMode = 'normal';
    if (!merged.diary || typeof merged.diary !== 'object') merged.diary = {};
    if (!Number.isFinite(merged.pomodoroCount)) merged.pomodoroCount = 0;
    if (!Number.isFinite(merged.lifetimeMl) || merged.lifetimeMl <= 0) {
      merged.lifetimeMl = Object.values(merged.dailyTotals || {}).reduce(
        (sum, rec) => sum + (Number(rec?.ml) || 0),
        0,
      );
    }
    if (typeof parsed.onboardingDone !== 'boolean') {
      // Existing users upgrading from v1-v5 skip onboarding seamlessly
      merged.onboardingDone = true;
    }
    if (!Array.isArray(merged.claimedChallenges)) merged.claimedChallenges = [];
    if (!Number.isFinite(merged.ambientVolume)) merged.ambientVolume = 0.55;
    merged.thirdCat = {
      adopted: false,
      name: 'Yuki',
      coat: 'calico',
      ...(parsed.thirdCat && typeof parsed.thirdCat === 'object' ? parsed.thirdCat : {}),
    };
    if (!PALETTES[merged.thirdCat.coat]) merged.thirdCat.coat = 'calico';
    if (!Number.isFinite(merged.waterDrops)) merged.waterDrops = 2;
    merged.garden = {
      plantId: 'sakura-mini',
      watered: 0,
      harvested: 0,
      ...(parsed.garden && typeof parsed.garden === 'object' ? parsed.garden : {}),
    };
    if (!GARDEN_PLANT_BY_ID[merged.garden.plantId]) merged.garden.plantId = 'sakura-mini';
    if (!Array.isArray(merged.unlockedPostcards)) merged.unlockedPostcards = ['kyoto'];
    if (!merged.unlockedPostcards.includes('kyoto')) merged.unlockedPostcards.push('kyoto');
    merged.largeText = Boolean(parsed.largeText);
    if (!Array.isArray(merged.roomFurniture)) merged.roomFurniture = [];
    merged.dndEnabled = Boolean(parsed.dndEnabled);
    if (!merged.dndStart) merged.dndStart = '22:00';
    if (!merged.dndEnd) merged.dndEnd = '06:00';
    if (!merged.adoptedAt) merged.adoptedAt = getLocalDateKey();
    if (!Number.isFinite(merged.natureVolume)) merged.natureVolume = 0.5;
    return merged;
  } catch {
    return fallback;
  }
}

let state = loadState();
let activeDue = null;
let tempSpeech = null;
let deferredInstallPrompt = null;
let swRegistration = null;
let toastTimer = null;
let nativeNotifPerm = 'default';
let nativeExactState = 'granted';
let nativePendingCount = 0;
let selectedVesselKind = 'flask';
let lastUpdateCheckAt = 0;
let dismissedUpdateCode = 0;
let tpHour = 9;
let tpMin = 0;
let shopFilter = 'all';
let selectedChartDateKey = getLocalDateKey();
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();
let latestShareCanvas = null;
let chooserForceOpen = false;
let pendingDrinkAfterRaise = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

async function scheduleNativeSync() {
  if (!isNativeAndroid()) return;
  const activeList = state.schedules.map((s) =>
    state.dndEnabled && isTimeInDnd(s.time, state.dndStart, state.dndEnd)
      ? { ...s, enabled: false }
      : s,
  );
  const res = await syncNativeDailySchedules(activeList, {
    catName: state.catName || 'Mochi',
    soundEnabled: state.soundEnabled,
  });
  nativePendingCount = await getNativePendingCount();
  updateNotifUI();
  return res;
}

function getTodayConsumed() {
  return state.drinks.reduce((sum, item) => sum + (Number(item.ml) || 0), 0);
}

function syncTodayHistoryRecord() {
  const consumed = getTodayConsumed();
  state.dailyTotals[state.todayKey] = {
    ml: consumed,
    target: state.targetMl,
  };
}

function ensureTodayRollover() {
  const today = getLocalDateKey();
  if (state.todayKey === today) {
    syncTodayHistoryRecord();
    return false;
  }

  // Archive previous day's total before rolling over
  if (state.todayKey) {
    state.dailyTotals[state.todayKey] = {
      ml: getTodayConsumed(),
      target: state.targetMl,
    };
  }

  const yesterday = getYesterdayKey();
  if (state.lastGoalDate !== yesterday && state.lastGoalDate !== today) {
    state.streak = 0;
  }
  state.todayKey = today;
  state.drinks = [];
  state.scheduleStatus = {};
  state.todayPets = 0;
  state.todayGames = 0;
  state.todayToyPlays = 0;
  state.claimedQuestsDate = today;
  state.claimedQuests = [];
  state.moodEnergy = Math.max(45, (state.moodEnergy || 80) - 15);
  activeDue = null;
  selectedChartDateKey = today;
  syncTodayHistoryRecord();
  saveState();
  return true;
}

function getSchedStatus(id) {
  const entry = state.scheduleStatus[id];
  if (!entry || entry.date !== state.todayKey) {
    return { date: state.todayKey, firedAt: null, completedAt: null, snoozeUntil: null };
  }
  return entry;
}

function setSchedStatus(id, patch) {
  const prev = getSchedStatus(id);
  state.scheduleStatus[id] = { ...prev, ...patch, date: state.todayKey };
  saveState();
}

// DOM References
const $ = (id) => document.getElementById(id);
const els = {
  todayDate: $('today-date'),
  btnInstall: $('btn-install'),
  installHero: $('install-hero'),
  installHeroDesc: $('install-hero-desc'),
  btnInstallHero: $('btn-install-hero'),
  btnDismissInstall: $('btn-dismiss-install'),
  updateBanner: $('update-banner'),
  updateVerLabel: $('update-ver-label'),
  updateNotes: $('update-notes'),
  btnUpdateDownload: $('btn-update-download'),
  btnDismissUpdate: $('btn-dismiss-update'),
  btnUpdateLater: $('btn-update-later'),
  appVersionLabel: $('app-version-label'),
  updateStatusChip: $('update-status-chip'),
  updateStatusDesc: $('update-status-desc'),
  btnCheckUpdate: $('btn-check-update'),
  btnSettingsUpdateDl: $('btn-settings-update-dl'),
  btnAudioStudio: $('btn-audio-studio'),
  ambientQuickIcon: $('ambient-quick-icon'),
  btnThemeQuick: $('btn-theme-quick'),
  themeQuickIcon: $('theme-quick-icon'),
  metaThemeColor: $('meta-theme-color'),
  btnNotifQuick: $('btn-notif-quick'),
  notifDot: $('notif-dot'),
  dueBanner: $('due-banner'),
  dueTimeLabel: $('due-time-label'),
  dueMsg: $('due-msg'),
  dueMlLabel: $('due-ml-label'),
  btnDueDrink: $('btn-due-drink'),
  btnDueSnooze: $('btn-due-snooze'),
  catCard: $('cat-card'),
  catStage: $('cat-stage'),
  sceneHdBg: $('scene-hd-bg'),
  weatherLayer: $('weather-layer'),
  decorLayer: $('decor-layer'),
  catPedestal: $('cat-pedestal'),
  catCanvas: $('cat-canvas'),
  catCanvas2: $('cat-canvas-2'),
  catCanvas3: $('cat-canvas-3'),
  catSpeech: $('cat-speech'),
  catNameDisplay: $('cat-name-display'),
  catLvlPill: $('cat-lvl-pill'),
  catEnergyPill: $('cat-energy-pill'),
  coinBalanceHome: $('coin-balance-home'),
  btnHomeGotoRoom: $('btn-home-goto-room'),
  btnOpenShop: $('btn-open-shop'),
  btnOpenSnack: $('btn-open-snack'),
  btnOpenGame: $('btn-open-game'),
  btnOpenPomodoro: $('btn-open-pomodoro'),
  pomoChipSub: $('pomo-chip-sub'),
  btnOpenQuests: $('btn-open-quests'),
  questDot: $('quest-dot'),
  xpMiniFill: $('xp-mini-fill'),
  xpMiniLabel: $('xp-mini-label'),
  drinkTypeRow: $('drink-type-row'),
  targetShortPill: $('target-short-pill'),
  btnHeroQuickDrink: $('btn-hero-quick-drink'),
  heroCtaMl: $('hero-cta-ml'),
  heroCtaSub: $('hero-cta-sub'),
  // v6 Kamar Kucing, Profil & Modals
  roomCatTitle: $('room-cat-title'),
  coinBalanceRoom: $('coin-balance-room'),
  roomSpeech: $('room-speech'),
  roomStageCard: $('room-stage-card'),
  roomFurnitureLayer: $('room-furniture-layer'),
  roomCatCanvas: $('room-cat-canvas'),
  roomCatCanvas2: $('room-cat-canvas-2'),
  roomCatCanvas3: $('room-cat-canvas-3'),
  roomActor1: $('room-actor-1'),
  roomActor2: $('room-actor-2'),
  roomActor3: $('room-actor-3'),
  roomFxLayer: $('room-fx-layer'),
  roomToysBar: $('room-toys-bar'),
  roomShopSub: $('room-shop-sub'),
  roomSnackSub: $('room-snack-sub'),
  navRoomBadge: $('nav-room-badge'),
  // v8 Elements
  btnOpenIdCard: $('btn-open-idcard'),
  idcardRankSub: $('idcard-rank-sub'),
  toggleDnd: $('toggle-dnd'),
  dndTimeRow: $('dnd-time-row'),
  inputDndStart: $('input-dnd-start'),
  inputDndEnd: $('input-dnd-end'),
  gameFlappyPane: $('game-flappy-pane'),
  flappyCanvas: $('flappy-canvas'),
  flappyOverlay: $('flappy-overlay'),
  flappyOverlayTitle: $('flappy-overlay-title'),
  flappyOverlayDesc: $('flappy-overlay-desc'),
  btnFlappyStart: $('btn-flappy-start'),
  btnFlappyFlap: $('btn-flappy-flap'),
  gamePianoPane: $('game-piano-pane'),
  pianoSongBar: $('piano-song-bar'),
  pianoStatus: $('piano-status'),
  pianoKeys: $('piano-keys'),
  idcardModal: $('idcard-modal'),
  btnCloseIdcardModal: $('btn-close-idcard-modal'),
  idcardPreviewImg: $('idcard-preview-img'),
  btnIdcardDownload: $('btn-idcard-download'),
  btnIdcardShare: $('btn-idcard-share'),
  // v7 Elements
  btnOpenGarden: $('btn-open-garden'),
  gardenCardSub: $('garden-card-sub'),
  btnOpenBooth: $('btn-open-booth'),
  cat3StatusChip: $('cat3-status-chip'),
  thirdCatLocked: $('third-cat-locked'),
  btnAdoptCat3: $('btn-adopt-cat3'),
  thirdCatConfig: $('third-cat-config'),
  inputCat3Name: $('input-cat3-name'),
  coat3Grid: $('coat3-grid'),
  coachGradeBadge: $('coach-grade-badge'),
  coachPeakLbl: $('coach-peak-lbl'),
  coachTipText: $('coach-tip-text'),
  toggleLargeText: $('toggle-large-text'),
  gameRunnerPane: $('game-runner-pane'),
  runnerCanvas: $('runner-canvas'),
  runnerOverlay: $('runner-overlay'),
  runnerOverlayTitle: $('runner-overlay-title'),
  runnerOverlayDesc: $('runner-overlay-desc'),
  btnRunnerStart: $('btn-runner-start'),
  btnRunnerJump: $('btn-runner-jump'),
  gardenModal: $('garden-modal'),
  gardenDropsBadge: $('garden-drops-badge'),
  btnCloseGardenModal: $('btn-close-garden-modal'),
  gardenStageEmoji: $('garden-stage-emoji'),
  gardenPlantName: $('garden-plant-name'),
  gardenProgFill: $('garden-prog-fill'),
  gardenProgLbl: $('garden-prog-lbl'),
  btnWaterPlant: $('btn-water-plant'),
  btnHarvestPlant: $('btn-harvest-plant'),
  gardenHarvestCount: $('garden-harvest-count'),
  gardenSeedGrid: $('garden-seed-grid'),
  boothModal: $('booth-modal'),
  btnCloseBoothModal: $('btn-close-booth-modal'),
  boothPreviewImg: $('booth-preview-img'),
  boothBgRow: $('booth-bg-row'),
  boothPoseRow: $('booth-pose-row'),
  boothCaptionRow: $('booth-caption-row'),
  inputBoothCaption: $('input-booth-caption'),
  btnBoothDownload: $('btn-booth-download'),
  btnBoothShare: $('btn-booth-share'),
  profileSubTabs: $('profile-sub-tabs'),
  profilePaneStats: $('profile-pane-stats'),
  profilePaneSettings: $('profile-pane-settings'),
  challengesList: $('challenges-list'),
  btnDiaryPhoto: $('btn-diary-photo'),
  inputDiaryPhoto: $('input-diary-photo'),
  diaryPhotoPreview: $('diary-photo-preview'),
  diaryPhotoImg: $('diary-photo-img'),
  btnClearDiaryPhoto: $('btn-clear-diary-photo'),
  btnReplayOnboarding: $('btn-replay-onboarding'),
  audioModal: $('audio-modal'),
  btnCloseAudioModal: $('btn-close-audio-modal'),
  inputAmbientVol: $('input-ambient-vol'),
  ambientVolVal: $('ambient-vol-val'),
  audioTrackList: $('audio-track-list'),
  inputNatureVol: $('input-nature-vol'),
  natureVolVal: $('nature-vol-val'),
  natureTrackList: $('nature-track-list'),
  onboardingModal: $('onboarding-modal'),
  obCatCanvas: $('ob-cat-canvas'),
  obStep1: $('ob-step-1'),
  obStep2: $('ob-step-2'),
  obStep3: $('ob-step-3'),
  obCatName: $('ob-cat-name'),
  obCoatRow: $('ob-coat-row'),
  btnObNext1: $('btn-ob-next-1'),
  obTargetGrid: $('ob-target-grid'),
  btnObBack2: $('btn-ob-back-2'),
  btnObNext2: $('btn-ob-next-2'),
  obThemeGrid: $('ob-theme-grid'),
  btnObBack3: $('btn-ob-back-3'),
  btnObFinish: $('btn-ob-finish'),
  moodBadge: $('mood-badge'),
  moodText: $('mood-text'),
  nextReminderText: $('next-reminder-text'),
  ringWrap: $('ring-wrap'),
  liquidLevel: $('liquid-level'),
  milestoneTitle: $('milestone-title'),
  dropletRow: $('droplet-row'),
  btnOpenShare: $('btn-open-share'),
  btnQuickTarget: $('btn-quick-target'),
  targetChooserBox: $('target-chooser-box'),
  btnToggleChooserDone: $('btn-toggle-chooser-done'),
  homeTargetGrid: $('home-target-grid'),
  goalCapBar: $('goal-cap-bar'),
  btnOpenRaiseTarget: $('btn-open-raise-target'),
  raiseTargetModal: $('raise-target-modal'),
  btnCloseRaiseModal: $('btn-close-raise-modal'),
  raiseTargetDesc: $('raise-target-desc'),
  raiseOptions: $('raise-options'),
  btnRaiseEnough: $('btn-raise-enough'),
  consumedMl: $('consumed-ml'),
  targetMlDisplay: $('target-ml-display'),
  cupsDisplay: $('cups-display'),
  pctBadge: $('pct-badge'),
  waterMeter: $('water-meter'),
  waterFill: $('water-fill'),
  remainingText: $('remaining-text'),
  streakChip: $('streak-chip'),
  bottleGrid: $('bottle-grid'),
  btnManageBottles: $('btn-manage-bottles'),
  btnStepMinus: $('btn-step-minus'),
  btnStepPlus: $('btn-step-plus'),
  btnStepAdd: $('btn-step-add'),
  stepperMlVal: $('stepper-ml-val'),
  btnUndo: $('btn-undo'),
  btnTestQuick: $('btn-test-quick'),
  historyCount: $('history-count'),
  historyList: $('history-list'),
  historyEmpty: $('history-empty'),
  scheduleForm: $('schedule-form'),
  btnOpenTimePicker: $('btn-open-time-picker'),
  schedTimeDisplay: $('sched-time-display'),
  inputSchedTime: $('input-sched-time'),
  inputSchedMl: $('input-sched-ml'),
  inputSchedLabel: $('input-sched-label'),
  schedSummary: $('sched-summary'),
  scheduleList: $('schedule-list'),
  scheduleEmpty: $('schedule-empty'),
  btnSimulateReminder: $('btn-simulate-reminder'),
  btnResetSchedules: $('btn-reset-schedules'),
  inputCatName: $('input-cat-name'),
  themeGrid: $('theme-grid'),
  themeModal: $('theme-modal'),
  themeModalGrid: $('theme-modal-grid'),
  btnCloseThemeModal: $('btn-close-theme-modal'),
  coatGrid: $('coat-grid'),
  targetSettingsCard: $('target-settings-card'),
  targetLiveBadge: $('target-live-badge'),
  targetEquivText: $('target-equiv-text'),
  inputTargetRange: $('input-target-range'),
  btnTargetMinus: $('btn-target-minus'),
  btnTargetPlus: $('btn-target-plus'),
  targetPresets: $('target-presets'),
  inputTargetMl: $('input-target-ml'),
  btnSaveTarget: $('btn-save-target'),
  timeModal: $('time-modal'),
  btnCloseTimeModal: $('btn-close-time-modal'),
  tpHourUp: $('tp-hour-up'),
  tpHourDown: $('tp-hour-down'),
  tpHourVal: $('tp-hour-val'),
  tpMinUp: $('tp-min-up'),
  tpMinDown: $('tp-min-down'),
  tpMinVal: $('tp-min-val'),
  tpMinChips: $('tp-min-chips'),
  tpMinPlus1: $('tp-min-plus1'),
  tpPresetGrid: $('tp-preset-grid'),
  btnTimeCancel: $('btn-time-cancel'),
  btnTimeApply: $('btn-time-apply'),
  toggleSound: $('toggle-sound'),
  toggleVibrate: $('toggle-vibrate'),
  notifStatusText: $('notif-status-text'),
  notifStatusChip: $('notif-status-chip'),
  nativeDiag: $('native-diag'),
  exactAlarmChip: $('exact-alarm-chip'),
  nativePendingCount: $('native-pending-count'),
  btnExactAlarm: $('btn-exact-alarm'),
  btnEnableNotif: $('btn-enable-notif'),
  btnTestNotifNow: $('btn-test-notif-now'),
  btnTestNotif: $('btn-test-notif'),
  navDueBadge: $('nav-due-badge'),
  bottleModal: $('bottle-modal'),
  btnCloseBottleModal: $('btn-close-bottle-modal'),
  bottleForm: $('bottle-form'),
  emojiPicker: $('emoji-picker'),
  inputBottleName: $('input-bottle-name'),
  inputBottleRange: $('input-bottle-range'),
  inputBottleMl: $('input-bottle-ml'),
  bottleMlPreview: $('bottle-ml-preview'),
  btnModalMlMinus: $('btn-modal-ml-minus'),
  btnModalMlPlus: $('btn-modal-ml-plus'),
  manageBottleList: $('manage-bottle-list'),
  btnResetBottles: $('btn-reset-bottles'),
  // v3.0.0 Stats, Shop, Share & Backup elements
  btnStatsShare: $('btn-stats-share'),
  kpiAvg: $('kpi-avg'),
  kpiTotal: $('kpi-total'),
  kpiBestStreak: $('kpi-best-streak'),
  kpiGoalDays: $('kpi-goal-days'),
  chartSelectedLabel: $('chart-selected-label'),
  weekBarChart: $('week-bar-chart'),
  calMonthTitle: $('cal-month-title'),
  btnCalPrev: $('btn-cal-prev'),
  btnCalNext: $('btn-cal-next'),
  calGrid: $('cal-grid'),
  badgesCountPill: $('badges-count-pill'),
  badgesGrid: $('badges-grid'),
  btnCatOpenShop: $('btn-cat-open-shop'),
  coinBalanceCat: $('coin-balance-cat'),
  shopModal: $('shop-modal'),
  shopLevelSub: $('shop-level-sub'),
  coinBalanceShop: $('coin-balance-shop'),
  btnCloseShopModal: $('btn-close-shop-modal'),
  shopTabs: $('shop-tabs'),
  shopGrid: $('shop-grid'),
  shareModal: $('share-modal'),
  btnCloseShareModal: $('btn-close-share-modal'),
  sharePreviewImg: $('share-preview-img'),
  btnShareDownload: $('btn-share-download'),
  btnShareNative: $('btn-share-native'),
  btnExportBackup: $('btn-export-backup'),
  btnImportBackup: $('btn-import-backup'),
  inputImportFile: $('input-import-file'),
  // v4.0.0 elements
  schedModeTabs: $('sched-mode-tabs'),
  schedManualPane: $('sched-manual-pane'),
  schedIntervalPane: $('sched-interval-pane'),
  inputWakeTime: $('input-wake-time'),
  inputSleepTime: $('input-sleep-time'),
  inputIntervalMin: $('input-interval-min'),
  inputIntervalMl: $('input-interval-ml'),
  intervalPreviewText: $('interval-preview-text'),
  btnApplyInterval: $('btn-apply-interval'),
  personalityGrid: $('personality-grid'),
  voiceGrid: $('voice-grid'),
  inputWeightKg: $('input-weight-kg'),
  inputActivity: $('input-activity'),
  calcResultText: $('calc-result-text'),
  btnApplyCalc: $('btn-apply-calc'),
  snackModal: $('snack-modal'),
  coinBalanceSnack: $('coin-balance-snack'),
  btnCloseSnackModal: $('btn-close-snack-modal'),
  snackCatName: $('snack-cat-name'),
  snackMoodVal: $('snack-mood-val'),
  snackMoodFill: $('snack-mood-fill'),
  snackGrid: $('snack-grid'),
  minigameModal: $('minigame-modal'),
  gameSubInfo: $('game-sub-info'),
  btnCloseGameModal: $('btn-close-game-modal'),
  gameCanvas: $('game-canvas'),
  gameOverlay: $('game-overlay'),
  gameOverlayTitle: $('game-overlay-title'),
  gameOverlayDesc: $('game-overlay-desc'),
  btnGameStart: $('btn-game-start'),
  btnGameLeft: $('btn-game-left'),
  btnGameRight: $('btn-game-right'),
  questsModal: $('quests-modal'),
  btnCloseQuestsModal: $('btn-close-quests-modal'),
  checkinStreakLbl: $('checkin-streak-lbl'),
  checkinGrid: $('checkin-grid'),
  btnClaimCheckin: $('btn-claim-checkin'),
  questsList: $('quests-list'),
  // v5.0.0 elements
  lifestyleModeGrid: $('lifestyle-mode-grid'),
  lifeLiters: $('life-liters'),
  lifeDrinks: $('life-drinks'),
  lifePomo: $('life-pomo'),
  lifeItems: $('life-items'),
  diaryMoodRow: $('diary-mood-row'),
  inputDiaryNote: $('input-diary-note'),
  btnSaveDiary: $('btn-save-diary'),
  diaryRecentList: $('diary-recent-list'),
  cat2StatusChip: $('cat2-status-chip'),
  secondCatLocked: $('second-cat-locked'),
  btnAdoptCat2: $('btn-adopt-cat2'),
  secondCatConfig: $('second-cat-config'),
  inputCat2Name: $('input-cat2-name'),
  coat2Grid: $('coat2-grid'),
  gachaStatusText: $('gacha-status-text'),
  btnRollGacha: $('btn-roll-gacha'),
  gameModeTabs: $('game-mode-tabs'),
  gameCatcherPane: $('game-catcher-pane'),
  gameMemoryPane: $('game-memory-pane'),
  memoryMovesLbl: $('memory-moves-lbl'),
  memoryBestLbl: $('memory-best-lbl'),
  btnMemoryReset: $('btn-memory-reset'),
  memoryGrid: $('memory-grid'),
  pomodoroModal: $('pomodoro-modal'),
  btnClosePomoModal: $('btn-close-pomo-modal'),
  pomoPresets: $('pomo-presets'),
  pomoPhaseBadge: $('pomo-phase-badge'),
  pomoClockVal: $('pomo-clock-val'),
  pomoBarFill: $('pomo-bar-fill'),
  pomoRewardHint: $('pomo-reward-hint'),
  pomoDoneBar: $('pomo-done-bar'),
  btnPomoDrink: $('btn-pomo-drink'),
  btnPomoToggle: $('btn-pomo-toggle'),
  btnPomoReset: $('btn-pomo-reset'),
  btnPomoAmbient: $('btn-pomo-ambient'),
  toast: $('toast'),
};

const catEngine = createCatStage(els.catCanvas);
catEngine.setCoat(state.coat);
catEngine.setEquipped(state.equipped);
catEngine.start();

const catEngine2 = createCatStage(els.catCanvas2);
catEngine2.setCoat(state.secondCat?.coat || 'sakura');
catEngine2.start();

const roomCatEngine = createCatStage(els.roomCatCanvas);
roomCatEngine.setCoat(state.coat);
roomCatEngine.setEquipped(state.equipped);
roomCatEngine.start();

const roomCatEngine2 = createCatStage(els.roomCatCanvas2);
roomCatEngine2.setCoat(state.secondCat?.coat || 'sakura');
roomCatEngine2.start();

const catEngine3 = createCatStage(els.catCanvas3);
catEngine3.setCoat(state.thirdCat?.coat || 'calico');
catEngine3.start();

const roomCatEngine3 = createCatStage(els.roomCatCanvas3);
roomCatEngine3.setCoat(state.thirdCat?.coat || 'calico');
roomCatEngine3.start();

const obCatEngine = createCatStage(els.obCatCanvas);
obCatEngine.setCoat(state.coat || 'ginger');
obCatEngine.setEquipped(state.equipped || {});
obCatEngine.start();

const meowPiano = createMeowPiano(els.pianoKeys, els.pianoSongBar, els.pianoStatus, {
  onKeyPress: () => {
    catEngine.triggerTemporaryPose('paw', 450);
  },
  onSongComplete: (song) => {
    state.todayGames = (state.todayGames || 0) + 1;
    if (state.pianoRewardDate !== state.todayKey) {
      state.pianoRewardDate = state.todayKey;
      state.pianoRewardRuns = 0;
    }
    let msg = `🎹 Lagu "${song.name}" selesai dimainkan!`;
    if (state.pianoRewardRuns < 3) {
      state.pianoRewardRuns++;
      state.coins = (state.coins || 0) + 25;
      state.xp = (state.xp || 0) + 30;
      msg = `🎹 Lagu "${song.name}" selesai! +25 🪙 & +30 XP!`;
    }
    saveState();
    launchCelebration({ fireworks: true, count: 65 });
    renderAll();
    showToast(msg);
  },
});

const runnerGame = createMeowRunnerGame(els.runnerCanvas, {
  onSound: (isBonus, isBad) => {
    if (state.soundEnabled) playCatch(isBonus, isBad);
    if (isBad && state.vibrateEnabled) vibrate([50]);
  },
  onEnd: (finalScore) => handleRunnerEnd(finalScore),
});

const flappyGame = createFlappyMeowGame(els.flappyCanvas, {
  onSound: (isBonus, isBad) => {
    if (state.soundEnabled) playCatch(isBonus, isBad);
    if (isBad && state.vibrateEnabled) vibrate([50]);
  },
  onEnd: (finalScore) => handleFlappyEnd(finalScore),
});

setMeowVoice(state.meowVoice || 'kitten');
setAmbientVolume(state.ambientVolume || 0.55);
setNatureVolume(state.natureVolume || 0.5);

const waterGame = createWaterCatcherGame(els.gameCanvas, {
  onCatchSound: (isBonus, isBad) => {
    if (state.soundEnabled) playCatch(isBonus, isBad);
    if (isBad && state.vibrateEnabled) vibrate([50]);
  },
  onEnd: (finalScore) => handleGameEnd(finalScore),
});

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2800);
}

function bounceSingleCanvas(canvasEl) {
  if (!canvasEl) return;
  canvasEl.classList.remove('is-cat-hopping');
  void canvasEl.offsetWidth;
  canvasEl.classList.add('is-cat-hopping');
}

function bounceCat() {
  bounceSingleCanvas(els.catCanvas);
}

function setTemporarySpeech(text, ms = 3600) {
  tempSpeech = { text, until: Date.now() + ms };
  els.catSpeech.textContent = text;
}

/* ------------------------------------------------------------------ */
/* Notifications (Native Android APK + Web/PWA)                        */
/* ------------------------------------------------------------------ */

function getNotifPermission() {
  if (isNativeAndroid()) return nativeNotifPerm;
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

async function refreshNativeDiagnostics() {
  if (!isNativeAndroid()) return;
  nativeNotifPerm = await getNativePermissionState();
  nativeExactState = await checkExactAlarmState();
  nativePendingCount = await getNativePendingCount();
  updateNotifUI();
}

async function requestNotifPermission() {
  if (isNativeAndroid()) {
    const res = await requestNativePermission();
    nativeNotifPerm = res;
    if (res === 'granted') {
      await scheduleNativeSync();
      showToast('Notifikasi Android aktif! Alarm background siap jalan 🔔');
    } else {
      showToast('Izin notifikasi belum aktif. Aktifkan di Setelan Aplikasi HP.');
    }
    await refreshNativeDiagnostics();
    return res;
  }

  if (typeof Notification === 'undefined') {
    showToast('Browser ini belum mendukung Web Notification.');
    return 'unsupported';
  }
  try {
    const res = await Notification.requestPermission();
    updateNotifUI();
    if (res === 'granted') {
      showToast('Notifikasi aktif! Mochi siap ngingetin kamu 🔔');
    } else if (res === 'denied') {
      showToast('Izin notifikasi ditolak. Aktifkan dari pengaturan browser.');
    }
    return res;
  } catch {
    showToast('Gagal meminta izin notifikasi.');
    return getNotifPermission();
  }
}

async function sendWebNotification(title, body, { ml = 250, tag = 'meowminum-remind' } = {}) {
  if (isNativeAndroid()) return false;
  if (getNotifPermission() !== 'granted') return false;
  const options = {
    body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag,
    renotify: true,
    silent: !state.soundEnabled,
    requireInteraction: true,
    vibrate: state.vibrateEnabled ? [220, 100, 220, 100, 260] : undefined,
    data: { ml },
    actions: [
      { action: 'drink', title: `💧 Sudah Minum (+${ml}ml)` },
      { action: 'snooze', title: '⏰ Tunda 10 mnt' },
    ],
  };

  try {
    if (swRegistration && typeof swRegistration.showNotification === 'function') {
      await swRegistration.showNotification(title, options);
      return true;
    }
    new Notification(title, { body, icon: './icons/icon-192.png', tag });
    return true;
  } catch {
    try {
      new Notification(title, { body, icon: './icons/icon-192.png' });
      return true;
    } catch {
      return false;
    }
  }
}

function updateNotifUI() {
  const perm = getNotifPermission();
  const isSecure = window.isSecureContext;
  const native = isNativeAndroid();

  els.appVersionLabel.textContent = `Versi terpasang: v${APP_VERSION} (${native ? 'Android Release' : 'Web / PWA'})`;
  els.nativeDiag.hidden = !native;

  if (native) {
    const exactOk = nativeExactState === 'granted';
    els.exactAlarmChip.textContent = exactOk ? 'Aktif ✓' : 'Perlu Izin';
    els.exactAlarmChip.className = `status-chip ${exactOk ? 'is-ok' : 'is-warn'}`;
    els.btnExactAlarm.hidden = exactOk;
    els.nativePendingCount.textContent = `${nativePendingCount} alarm aktif`;
  }

  if (perm === 'granted') {
    els.notifStatusChip.textContent = 'Aktif ✓';
    els.notifStatusChip.className = 'status-chip is-ok';
    els.notifStatusText.textContent = native
      ? 'Notifikasi Android prioritas tinggi aktif + suara meong bawaan!'
      : 'Notifikasi diizinkan. Kucing siap kirim pengingat!';
    els.btnEnableNotif.hidden = true;
    els.notifDot.hidden = false;
    els.notifDot.className = 'notif-dot';
  } else if (perm === 'denied') {
    els.notifStatusChip.textContent = 'Diblokir';
    els.notifStatusChip.className = 'status-chip is-warn';
    els.notifStatusText.textContent = 'Izin notifikasi diblokir. Izinkan di Setelan Aplikasi HP.';
    els.btnEnableNotif.hidden = false;
    els.btnEnableNotif.textContent = '🔔 Coba Minta Lagi';
    els.btnEnableNotif.disabled = false;
    els.notifDot.hidden = false;
    els.notifDot.className = 'notif-dot is-warn';
  } else if (perm === 'unsupported') {
    els.notifStatusChip.textContent = isSecure ? 'Tidak Didukung' : 'Butuh HTTPS';
    els.notifStatusChip.className = 'status-chip is-warn';
    els.notifStatusText.textContent = isSecure
      ? 'Browser ini belum mendukung Web Notification (banner & suara di app tetap jalan!).'
      : 'Buka lewat HTTPS atau instal versi APK Android.';
    els.btnEnableNotif.hidden = true;
    els.notifDot.hidden = true;
  } else {
    els.notifStatusChip.textContent = 'Belum Aktif';
    els.notifStatusChip.className = 'status-chip is-warn';
    els.notifStatusText.textContent = 'Tap tombol di bawah agar HP bisa menampilkan pop-up pengingat di atas layar.';
    els.btnEnableNotif.hidden = false;
    els.btnEnableNotif.textContent = '🔔 Aktifkan Notifikasi';
    els.btnEnableNotif.disabled = false;
    els.notifDot.hidden = false;
    els.notifDot.className = 'notif-dot is-warn';
  }
}

/* ------------------------------------------------------------------ */
/* Core Hydration & Reminder Actions                                   */
/* ------------------------------------------------------------------ */

function checkAndUnlockBadges() {
  const consumed = getTodayConsumed();
  const todayPct = state.targetMl > 0 ? Math.round((consumed / state.targetMl) * 100) : 0;
  const goalDaysCount = Object.values(state.dailyTotals || {}).filter(
    (d) => d && d.target > 0 && d.ml >= d.target,
  ).length;
  const defaultIds = new Set(DEFAULT_BOTTLES.map((b) => b.id));
  const hasCustomBottle = state.bottles.some((b) => !defaultIds.has(b.id));
  const levelInfo = getLevelInfo(state.xp);

  const newlyUnlocked = evaluateNewBadges(state.unlockedBadges, {
    totalDrinksEver: state.totalDrinksEver || state.drinks.length,
    goalDaysCount,
    todayMl: consumed,
    todayPct,
    bestStreak: Math.max(state.bestStreak || 0, state.streak || 0),
    hasEarlyDrink: !!state.hasEarlyDrink,
    petCount: state.petCount || 0,
    ownedCount: state.ownedItems.length,
    hasCustomBottle,
    level: levelInfo.level,
    completedReminders: state.completedReminders || 0,
  });

  if (newlyUnlocked.length > 0) {
    let totalBonus = 0;
    for (const b of newlyUnlocked) {
      state.unlockedBadges.push(b.id);
      totalBonus += b.reward || 25;
    }
    state.coins = (state.coins || 0) + totalBonus;
    saveState();
    catEngine.spawnParticles('star', 8);
    const first = newlyUnlocked[0];
    setTimeout(() => {
      showToast(`🏅 Lencana terbuka: ${first.emoji} ${first.name} (+${totalBonus} 🪙)!`);
    }, 900);
  }
}

function openRaiseTargetModal(pendingDrink = null) {
  pendingDrinkAfterRaise = pendingDrink;
  const consumed = getTodayConsumed();
  els.raiseTargetDesc.innerHTML =
    `Kamu sudah mencapai target <strong>${formatNumber(consumed)} / ${formatNumber(state.targetMl)} ml (100%)</strong> hari ini. Biar tetap sehat &amp; terukur, catatan tidak bisa melebihi target. <strong>Mau tambah target minum lagi hari ini?</strong>`;
  els.raiseTargetModal.hidden = false;
}

function closeRaiseTargetModal() {
  els.raiseTargetModal.hidden = true;
  pendingDrinkAfterRaise = null;
}

function logDrink(ml, { fromReminder = false, label = '', drinkTypeId = null } = {}) {
  ensureTodayRollover();
  unlockAudio();
  const rawRequested = Math.max(50, Math.min(3000, Number(ml) || 250));
  const dtype = DRINK_TYPE_BY_ID[drinkTypeId || state.drinkType] || DRINK_TYPES[0];
  const requested = Math.max(50, Math.round(rawRequested * dtype.factor));
  const now = new Date();
  const prevConsumed = getTodayConsumed();
  const remainingSpace = state.targetMl - prevConsumed;

  // Enforce strict target cap: cannot exceed chosen daily target without raising target!
  if (remainingSpace <= 0) {
    bounceCat();
    if (state.soundEnabled) playMeow('pet');
    setTemporarySpeech(
      `Target ${formatNumber(state.targetMl)} ml hari ini sudah penuh 100%! Mau tambah target lagi cuy? 🎯`,
      4200,
    );
    openRaiseTargetModal({ ml: rawRequested, label });
    return;
  }

  // Mark daily target as confirmed once user starts logging today
  if (state.targetPickedDate !== state.todayKey) {
    state.targetPickedDate = state.todayKey;
    chooserForceOpen = false;
  }

  const wasCapped = requested > remainingSpace;
  const amount = wasCapped ? remainingSpace : requested;
  const prevLevel = getLevelInfo(state.xp).level;
  const noteLabel = dtype.id === 'water'
    ? (label || '')
    : `${dtype.emoji} ${dtype.name}${label ? ` • ${label}` : ''}`;

  state.drinks.unshift({
    id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ml: amount,
    rawMl: rawRequested,
    drinkType: dtype.id,
    label: noteLabel,
    time: formatTimeHM(now),
    ts: Date.now(),
  });
  state.totalDrinksEver = (state.totalDrinksEver || 0) + 1;
  state.lifetimeMl = (state.lifetimeMl || 0) + amount;
  state.waterDrops = (state.waterDrops || 0) + 1;
  state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 8);
  if (now.getHours() < 9) state.hasEarlyDrink = true;

  let reminderCompletedNow = false;
  if (activeDue) {
    if (!activeDue.simulated) {
      setSchedStatus(activeDue.id, { completedAt: Date.now(), snoozeUntil: null });
      reminderCompletedNow = true;
    }
    activeDue = null;
  } else {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    for (const s of state.schedules) {
      if (!s.enabled) continue;
      const st = getSchedStatus(s.id);
      if (st.completedAt) continue;
      const diff = nowMin - parseTimeToMinutes(s.time);
      if (diff >= -10 && diff <= 35) {
        setSchedStatus(s.id, { completedAt: Date.now(), snoozeUntil: null });
        reminderCompletedNow = true;
        break;
      }
    }
  }
  if (reminderCompletedNow || fromReminder) {
    state.completedReminders = (state.completedReminders || 0) + 1;
  }

  const newConsumed = getTodayConsumed();
  const hitGoalNow = prevConsumed < state.targetMl && newConsumed >= state.targetMl;
  if (hitGoalNow && state.lastGoalDate !== state.todayKey) {
    state.streak = (state.streak || 0) + 1;
    state.bestStreak = Math.max(state.bestStreak || 0, state.streak);
    state.lastGoalDate = state.todayKey;
  }

  const gainedXp = Math.max(8, Math.round(amount / 18)) + (hitGoalNow ? 60 : 0);
  const gainedCoins = Math.max(5, Math.round(amount / 25)) + (hitGoalNow ? 40 : 0);
  state.xp = (state.xp || 0) + gainedXp;
  state.coins = (state.coins || 0) + gainedCoins;
  const newLevelInfo = getLevelInfo(state.xp);
  const leveledUp = newLevelInfo.level > prevLevel;

  syncTodayHistoryRecord();
  saveState();
  checkAndUnlockBadges();

  if (state.soundEnabled) {
    playSip();
    if (leveledUp) {
      setTimeout(() => playLevelUp(), 260);
    } else if (hitGoalNow || fromReminder) {
      setTimeout(() => playMeow('happy'), 280);
    }
  }
  if (state.vibrateEnabled) vibrate([60]);

  bounceCat();
  catEngine.triggerTemporaryPose('purr', hitGoalNow || leveledUp ? 2600 : 1800);
  catEngine.spawnParticles('drop', 6);
  catEngine.spawnParticles(leveledUp ? 'star' : 'heart', hitGoalNow || leveledUp ? 8 : 3);
  launchWaterSplash(24);
  if (els.ringWrap) {
    els.ringWrap.classList.remove('is-splashing');
    void els.ringWrap.offsetWidth;
    els.ringWrap.classList.add('is-splashing');
  }
  if (hitGoalNow || leveledUp) {
    launchCelebration({ fireworks: true, count: 95 });
  }

  const name = state.catName || 'Mochi';
  if (leveledUp) {
    setTemporarySpeech(`⭐ LEVEL UP! ${name} naik ke Lv.${newLevelInfo.level} (${newLevelInfo.title})! 🎉`, 5200);
    showToast(`⭐ LEVEL UP! ${name} Lv.${newLevelInfo.level} (+${gainedCoins} 🪙)`);
  } else if (hitGoalNow) {
    setTemporarySpeech(getPersonalityLine(state.personality, 'goal', { name }), 5000);
    showToast(
      wasCapped
        ? `🎉 Pas 100% (+${formatNumber(amount)} ml melengkapi target)! Mau tambah target lagi?`
        : `🎉 Target 100% tercapai! +${gainedCoins} 🪙 • Streak ${state.streak} hari!`,
    );
  } else {
    setTemporarySpeech(getPersonalityLine(state.personality, 'drink', { name, ml: amount }), 3400);
    const factorHint = dtype.id !== 'water' ? ` (${dtype.emoji} ${dtype.badge})` : '';
    showToast(`💧 +${formatNumber(amount)} ml${factorHint} • +${gainedXp} XP • +${gainedCoins} 🪙`);
  }

  renderAll();
}

function undoLastDrink() {
  ensureTodayRollover();
  if (!state.drinks.length) return;
  const removed = state.drinks.shift();
  state.lifetimeMl = Math.max(0, (state.lifetimeMl || 0) - (Number(removed.ml) || 0));
  if (getTodayConsumed() < state.targetMl && state.lastGoalDate === state.todayKey) {
    state.streak = Math.max(0, (state.streak || 1) - 1);
    state.lastGoalDate = state.streak > 0 ? getYesterdayKey() : null;
  }
  syncTodayHistoryRecord();
  saveState();
  showToast(`↩️ Batal catat +${formatNumber(removed.ml)} ml`);
  renderAll();
}

function deleteDrink(id) {
  ensureTodayRollover();
  const idx = state.drinks.findIndex((d) => d.id === id);
  if (idx === -1) return;
  const [removed] = state.drinks.splice(idx, 1);
  state.lifetimeMl = Math.max(0, (state.lifetimeMl || 0) - (Number(removed.ml) || 0));
  if (getTodayConsumed() < state.targetMl && state.lastGoalDate === state.todayKey) {
    state.streak = Math.max(0, (state.streak || 1) - 1);
    state.lastGoalDate = state.streak > 0 ? getYesterdayKey() : null;
  }
  syncTodayHistoryRecord();
  saveState();
  showToast(`Dihapus: +${formatNumber(removed.ml)} ml (${removed.time})`);
  renderAll();
}

function triggerReminder(sched, { simulated = false, fromNativeOs = false } = {}) {
  activeDue = { ...sched, simulated };
  const name = state.catName || 'Mochi';
  const labelPart = sched.label ? ` (${sched.label})` : '';
  const body = `${name} ngingetin: jadwal jam ${sched.time}${labelPart}, ayo minum ${sched.ml} ml cuy!`;

  if (!simulated && sched.id) {
    setSchedStatus(sched.id, { firedAt: Date.now(), snoozeUntil: null });
  }

  // On native Android, only play in-app meow if triggered interactively (not duplicating OS meow.wav)
  if (state.soundEnabled && !fromNativeOs) {
    playMeow('remind');
  }
  if (state.vibrateEnabled && !fromNativeOs) {
    vibrate([180, 90, 180, 90, 240]);
  }

  bounceCat();
  catEngine.triggerTemporaryPose('paw', 4000);
  catEngine.spawnParticles('drop', 5);
  setTemporarySpeech(`Meong! Jam ${sched.time} nih${labelPart}, ayo minum dulu cuy! 💧`, 7000);

  // Avoid duplicate OS notification on native Android: AlarmManager already handles real schedules!
  if (!isNativeAndroid()) {
    sendWebNotification(`Meong! Waktunya Minum 💧`, body, {
      ml: sched.ml,
      tag: simulated ? 'meowminum-test' : `meowminum-${sched.id}-${state.todayKey}`,
    });
  } else if (simulated) {
    sendNativeTestNotification({
      catName: name,
      delaySeconds: 1,
      soundEnabled: state.soundEnabled,
      ml: sched.ml || 250,
    });
  }

  renderAll();
}

function snoozeActiveDue(minutes = 10) {
  if (!activeDue) return;
  const until = Date.now() + minutes * 60 * 1000;
  const ml = activeDue.ml || 250;
  if (!activeDue.simulated && activeDue.id) {
    setSchedStatus(activeDue.id, { snoozeUntil: until });
  }
  if (isNativeAndroid()) {
    scheduleNativeSnooze({
      ml,
      catName: state.catName || 'Mochi',
      minutes,
      soundEnabled: state.soundEnabled,
    });
  }
  const timeStr = activeDue.time;
  activeDue = null;
  showToast(`⏰ Pengingat ${timeStr} ditunda ${minutes} menit.`);
  setTemporarySpeech(`Oke deh, ${state.catName || 'Mochi'} ingetin lagi ${minutes} menit lagi ya! 🐾`, 3400);
  renderAll();
}

function checkSchedules(now = new Date()) {
  const rolled = ensureTodayRollover();
  const nowMs = now.getTime();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const sorted = [...state.schedules].sort((a, b) => a.time.localeCompare(b.time));
  let changed = rolled;

  for (const sched of sorted) {
    if (!sched.enabled) continue;
    if (state.dndEnabled && isTimeInDnd(sched.time, state.dndStart, state.dndEnd)) continue;
    const st = getSchedStatus(sched.id);
    if (st.completedAt) continue;

    const schedMin = parseTimeToMinutes(sched.time);
    const diffMin = nowMin - schedMin;

    if (st.snoozeUntil && nowMs >= st.snoozeUntil) {
      triggerReminder(sched);
      return;
    }

    if (st.snoozeUntil && nowMs < st.snoozeUntil) continue;

    if (diffMin >= 0 && diffMin <= 35) {
      if (!st.firedAt) {
        triggerReminder(sched, { fromNativeOs: isNativeAndroid() });
        return;
      } else if (!activeDue) {
        activeDue = { ...sched, simulated: false };
        changed = true;
      }
    }
  }

  if (changed) renderAll();
  else updateCountdownAndMood(now);
}

/* ------------------------------------------------------------------ */
/* Mood & Countdown Computation                                        */
/* ------------------------------------------------------------------ */

function getNextScheduleInfo(now = new Date()) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const enabled = state.schedules
    .filter((s) => s.enabled)
    .sort((a, b) => a.time.localeCompare(b.time));

  if (!enabled.length) return null;

  for (const s of enabled) {
    const st = getSchedStatus(s.id);
    if (st.completedAt) continue;
    if (st.snoozeUntil && st.snoozeUntil > now.getTime()) {
      const rem = Math.max(1, Math.ceil((st.snoozeUntil - now.getTime()) / 60000));
      return { sched: s, diffMin: rem, snoozed: true, tomorrow: false };
    }
    const diff = parseTimeToMinutes(s.time) - nowMin;
    if (diff >= 0) {
      return { sched: s, diffMin: diff, snoozed: false, tomorrow: false };
    }
  }

  const first = enabled[0];
  const diffTomorrow = 24 * 60 - nowMin + parseTimeToMinutes(first.time);
  return { sched: first, diffMin: diffTomorrow, snoozed: false, tomorrow: true };
}

function computeMood(now = new Date()) {
  const name = state.catName || 'Mochi';
  const consumed = getTodayConsumed();
  const pct = state.targetMl > 0 ? consumed / state.targetMl : 0;
  const hour = now.getHours();

  const p = state.personality || 'cuy';
  const pctRound = Math.round(pct * 100);

  if (activeDue) {
    return {
      key: 'due',
      badge: 'Waktunya Minum!',
      badgeClass: 'is-due',
      pose: 'paw',
      speech: getPersonalityLine(p, 'due', { name, time: activeDue.time, ml: activeDue.ml }),
    };
  }

  if (pct >= 1) {
    return {
      key: 'happy',
      badge: 'Target Tercapai! 🎉',
      badgeClass: '',
      pose: hour >= 22 || hour < 6 ? 'sleep' : 'purr',
      speech: hour >= 22 || hour < 6
        ? getPersonalityLine(p, 'sleep', { name })
        : getPersonalityLine(p, 'goal', { name }),
    };
  }

  if (hour >= 22 || hour < 6) {
    return {
      key: 'sleepy',
      badge: 'Lagi Bobo 🌙',
      badgeClass: 'is-sleepy',
      pose: 'sleep',
      speech: getPersonalityLine(p, 'sleep', { name }),
    };
  }

  if ((hour >= 13 && pct < 0.35) || (hour >= 17 && pct < 0.65)) {
    return {
      key: 'thirsty',
      badge: 'Agak Haus 💧',
      badgeClass: 'is-thirsty',
      pose: 'paw',
      speech: getPersonalityLine(p, 'thirsty', { name, pct: pctRound, remaining: state.targetMl - consumed }),
    };
  }

  return {
    key: 'happy',
    badge: pct >= 0.5 ? 'Seger & Happy ✨' : 'Siap Ngingetin 🐾',
    badgeClass: '',
    pose: 'idle',
    speech: getPersonalityLine(p, 'idle', { name, pct: pctRound }),
  };
}

function updateCountdownAndMood(now = new Date()) {
  els.catStage.setAttribute('data-sky', getSkyPhase(now.getHours()));

  const next = getNextScheduleInfo(now);
  if (activeDue) {
    els.nextReminderText.textContent = `Sekarang: ${activeDue.time}`;
  } else if (!next) {
    els.nextReminderText.textContent = 'Belum ada jadwal aktif';
  } else if (next.snoozed) {
    els.nextReminderText.textContent = `Tunda ${next.sched.time} • ${formatCountdown(next.diffMin)}`;
  } else if (next.tomorrow) {
    els.nextReminderText.textContent = `Besok ${next.sched.time} • ${formatCountdown(next.diffMin)}`;
  } else {
    els.nextReminderText.textContent = `Berikutnya ${next.sched.time} • ${formatCountdown(next.diffMin)}`;
  }

  const mood = computeMood(now);
  els.moodText.textContent = mood.badge;
  els.moodBadge.className = `mood-badge ${mood.badgeClass}`.trim();
  els.catCard.classList.toggle('is-due', mood.key === 'due');
  catEngine.setBasePose(mood.pose);
  roomCatEngine.setBasePose(mood.pose);
  if (state.secondCat?.adopted) {
    catEngine2.setBasePose(mood.pose);
    roomCatEngine2.setBasePose(mood.pose);
  }
  if (state.thirdCat?.adopted) {
    catEngine3.setBasePose(mood.pose);
    roomCatEngine3.setBasePose(mood.pose);
  }

  if (!tempSpeech || Date.now() >= tempSpeech.until) {
    tempSpeech = null;
    els.catSpeech.textContent = mood.speech;
  }
}

/* ------------------------------------------------------------------ */
/* Rendering UI                                                        */
/* ------------------------------------------------------------------ */

function renderHeaderAndDate() {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(now);
  els.todayDate.textContent = formatted;
  els.toggleSound.checked = state.soundEnabled;
  els.toggleVibrate.checked = state.vibrateEnabled;
  els.toggleLargeText.checked = Boolean(state.largeText);
  document.documentElement.setAttribute('data-font', state.largeText ? 'large' : 'normal');
}

function renderMiniCoatDots() {
  // Coat picker moved cleanly to Onboarding & Profil > Kucing & Tema in v6
}

function renderDueBanner() {
  if (!activeDue) {
    els.dueBanner.hidden = true;
    els.navDueBadge.hidden = true;
    return;
  }
  const name = state.catName || 'Mochi';
  const labelPart = activeDue.label ? ` — ${activeDue.label}` : '';
  els.dueTimeLabel.textContent = activeDue.time;
  els.dueMlLabel.textContent = String(activeDue.ml);
  els.dueMsg.textContent = `${name} ngingetin${labelPart}: ayo minum air dulu cuy! 💧`;
  els.dueBanner.hidden = false;
  els.navDueBadge.hidden = false;
}

function renderDrinkTypeRow() {
  els.drinkTypeRow.innerHTML = '';
  for (const dt of DRINK_TYPES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dtype-chip';
    btn.setAttribute('aria-pressed', String(state.drinkType === dt.id));
    btn.innerHTML = `<span>${dt.emoji}</span><span>${dt.name}</span><em>${dt.badge}</em>`;
    btn.addEventListener('click', () => {
      state.drinkType = dt.id;
      saveState();
      renderDrinkTypeRow();
      showToast(`${dt.emoji} Jenis minuman: ${dt.name} (skor hidrasi ${dt.badge})`);
    });
    els.drinkTypeRow.appendChild(btn);
  }
}

function renderBottles() {
  renderDrinkTypeRow();
  els.bottleGrid.innerHTML = '';
  for (const b of state.bottles) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `drink-btn${b.featured ? ' is-featured' : ''}`;
    btn.innerHTML =
      `<span class="drink-icon-badge" aria-hidden="true">${renderVesselSvg(resolveVesselKind(b))}</span>` +
      `<span class="drink-amount">+${formatNumber(b.ml)} ml</span>` +
      `<span class="drink-tag">${b.name}</span>`;
    btn.addEventListener('click', () => logDrink(b.ml, { label: b.name }));
    els.bottleGrid.appendChild(btn);
  }

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'drink-btn is-add-bottle';
  addBtn.innerHTML =
    `<span class="drink-icon-badge" aria-hidden="true"><svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span>` +
    `<span class="drink-amount">Tambah</span>` +
    `<span class="drink-tag">Botol Custom</span>`;
  addBtn.addEventListener('click', openBottleModal);
  els.bottleGrid.appendChild(addBtn);

  els.stepperMlVal.textContent = formatNumber(state.stepperMl);
}

function renderTracker() {
  const consumed = getTodayConsumed();
  const target = state.targetMl;
  const rawPct = target > 0 ? Math.round((consumed / target) * 100) : 0;
  const pct = Math.min(100, rawPct);
  const clamped = pct;
  const cupsDone = (consumed / 250).toFixed(consumed % 250 === 0 ? 0 : 1);
  const cupsTarget = Math.max(1, Math.round(target / 250));
  const isFull = consumed >= target;

  // Show inline daily target chooser only when manually toggled via 🎯 pill (or first day after onboarding)
  els.targetChooserBox.hidden = !chooserForceOpen;
  els.btnToggleChooserDone.hidden = false;
  for (const btn of els.homeTargetGrid.querySelectorAll('[data-pick-target]')) {
    const val = Number(btn.getAttribute('data-pick-target'));
    btn.classList.toggle('is-selected', val === state.targetMl);
  }

  const litersShort = (target / 1000).toFixed(1).replace('.', ',');
  els.targetShortPill.textContent = `${litersShort} L`;
  const favBottle = state.bottles.find((b) => b.featured) || state.bottles[1] || state.bottles[0] || { ml: 250, name: 'Gelas' };
  const activeDt = DRINK_TYPE_BY_ID[state.drinkType] || DRINK_TYPES[0];
  els.heroCtaMl.textContent = formatNumber(favBottle.ml);
  els.heroCtaSub.textContent = `${activeDt.emoji} ${activeDt.name} (${activeDt.badge}) • ${favBottle.name}`;

  // Show polite "Mau tambah target lagi?" prompt bar when 100% full
  els.goalCapBar.hidden = !isFull;

  els.consumedMl.textContent = formatNumber(consumed);
  els.targetMlDisplay.textContent = formatNumber(target);
  els.cupsDisplay.textContent = `${cupsDone}/${cupsTarget} gls`;
  els.pctBadge.textContent = `${pct}%`;
  els.ringWrap.style.setProperty('--pct', String(clamped));
  if (els.liquidLevel) {
    els.liquidLevel.style.setProperty('--fill-pct', `${clamped}%`);
  }
  els.ringWrap.classList.toggle('is-done', isFull);
  els.waterFill.style.width = `${clamped}%`;
  els.waterMeter.setAttribute('aria-valuenow', String(clamped));

  // Rich milestone heading + 8 visual water droplets
  let milestone = 'Ayo Mulai Segelas! 💧';
  if (isFull) milestone = 'Target Harian Penuh! 🎉';
  else if (pct >= 75) milestone = 'Dikit Lagi Tembus Target! ✨';
  else if (pct >= 50) milestone = 'Sudah Setengah Jalan! 💙';
  else if (pct > 0) milestone = 'Pemanasan Bagus Cuy! 🐾';
  els.milestoneTitle.textContent = milestone;

  if (els.dropletRow) {
    const filledDrops = Math.min(8, Math.round((clamped / 100) * 8));
    let html = '';
    for (let i = 0; i < 8; i++) {
      html += `<svg class="drop-pip${i < filledDrops ? ' is-filled' : ''}" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.5C12 2.5 5.5 10 5.5 14.8A6.5 6.5 0 0012 21.3a6.5 6.5 0 006.5-6.5C18.5 10 12 2.5 12 2.5z"/></svg>`;
    }
    els.dropletRow.innerHTML = html;
  }

  const remaining = Math.max(0, target - consumed);
  els.remainingText.textContent =
    remaining > 0
      ? `Sisa ${formatNumber(remaining)} ml lagi hari ini`
      : '🎉 Target minum hari ini sudah terpenuhi 100%!';

  els.streakChip.textContent = `🔥 ${state.streak || 0} hr`;
  els.btnUndo.disabled = state.drinks.length === 0;
  const cat1 = state.catName || 'Mochi';
  if (state.secondCat?.adopted && state.thirdCat?.adopted) {
    els.catNameDisplay.textContent = `${cat1}, ${state.secondCat.name || 'Neko'} & ${state.thirdCat.name || 'Yuki'}`;
  } else if (state.secondCat?.adopted) {
    els.catNameDisplay.textContent = `${cat1} & ${state.secondCat.name || 'Neko'}`;
  } else {
    els.catNameDisplay.textContent = cat1;
  }
}

function renderHistory() {
  els.historyCount.textContent = `${state.drinks.length} kali`;
  els.historyList.innerHTML = '';
  els.historyEmpty.hidden = state.drinks.length > 0;

  for (const item of state.drinks) {
    const li = document.createElement('li');
    li.className = 'history-item';

    const left = document.createElement('div');
    left.className = 'history-left';
    const noteHtml = item.label ? `<span class="history-note">• ${item.label}</span>` : '';
    left.innerHTML = `<span aria-hidden="true">💧</span><span class="history-time">${item.time}</span><span class="history-ml">+${formatNumber(item.ml)} ml</span>${noteHtml}`;

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'history-del';
    delBtn.title = 'Hapus catatan';
    delBtn.setAttribute('aria-label', `Hapus catatan minum jam ${item.time}`);
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => deleteDrink(item.id));

    li.append(left, delBtn);
    els.historyList.appendChild(li);
  }
}

function renderSchedules() {
  const sorted = [...state.schedules].sort((a, b) => a.time.localeCompare(b.time));
  const activeCount = sorted.filter((s) => s.enabled).length;
  els.schedSummary.textContent = `${activeCount} dari ${sorted.length} jadwal aktif`;
  els.scheduleList.innerHTML = '';
  els.scheduleEmpty.hidden = sorted.length > 0;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  for (const s of sorted) {
    const st = getSchedStatus(s.id);
    const isDue = activeDue && !activeDue.simulated && activeDue.id === s.id;
    const isPast = parseTimeToMinutes(s.time) < nowMin;

    let tagText = 'Nanti';
    let tagClass = '';
    if (!s.enabled) {
      tagText = 'Nonaktif';
    } else if (st.completedAt) {
      tagText = 'Sudah ✓';
      tagClass = 'is-done';
    } else if (isDue) {
      tagText = 'Waktunya!';
      tagClass = 'is-due';
    } else if (st.snoozeUntil && st.snoozeUntil > Date.now()) {
      tagText = 'Ditunda';
      tagClass = 'is-due';
    } else if (isPast) {
      tagText = 'Terlewat';
    }

    const li = document.createElement('li');
    li.className = `schedule-item${isDue ? ' is-due' : ''}${st.completedAt ? ' is-done' : ''}${!s.enabled ? ' is-off' : ''}`;

    const info = document.createElement('div');
    info.className = 'sched-info';

    const top = document.createElement('div');
    top.className = 'sched-top';
    const timeEl = document.createElement('span');
    timeEl.className = 'sched-time';
    timeEl.textContent = s.time;

    const tagEl = document.createElement('span');
    tagEl.className = `sched-tag ${tagClass}`.trim();
    tagEl.textContent = tagText;
    top.append(timeEl, tagEl);

    const lbl = document.createElement('p');
    lbl.className = 'sched-label';
    lbl.textContent = `${formatNumber(s.ml)} ml${s.label ? ` • ${s.label}` : ''}`;

    info.append(top, lbl);

    const controls = document.createElement('div');
    controls.className = 'sched-controls';

    const sw = document.createElement('label');
    sw.className = 'switch';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = !!s.enabled;
    chk.setAttribute('aria-label', `Aktifkan jadwal jam ${s.time}`);
    chk.addEventListener('change', () => {
      s.enabled = chk.checked;
      if (!s.enabled && activeDue && activeDue.id === s.id) {
        activeDue = null;
      }
      saveState();
      scheduleNativeSync();
      renderAll();
    });
    const slider = document.createElement('span');
    slider.className = 'slider';
    sw.append(chk, slider);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'history-del';
    del.title = 'Hapus jadwal';
    del.setAttribute('aria-label', `Hapus jadwal jam ${s.time}`);
    del.textContent = '🗑️';
    del.addEventListener('click', () => {
      state.schedules = state.schedules.filter((item) => item.id !== s.id);
      if (activeDue && activeDue.id === s.id) activeDue = null;
      saveState();
      scheduleNativeSync();
      showToast(`Jadwal ${s.time} dihapus.`);
      renderAll();
    });

    controls.append(sw, del);
    li.append(info, controls);
    els.scheduleList.appendChild(li);
  }
}

function applyTheme(themeId, { notify = false } = {}) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  state.theme = theme.id;
  document.documentElement.setAttribute('data-theme', theme.id);
  if (els.metaThemeColor) els.metaThemeColor.setAttribute('content', theme.metaColor);
  if (els.themeQuickIcon) els.themeQuickIcon.textContent = theme.emoji;
  if (els.sceneHdBg && THEME_BACKDROPS[theme.id]) {
    els.sceneHdBg.src = THEME_BACKDROPS[theme.id];
  }
  saveState();
  renderThemePickers();
  if (notify) showToast(`${theme.emoji} Tema HD "${theme.name}" aktif!`);
}

function buildThemeCards(container, { closeModalOnPick = false } = {}) {
  if (!container) return;
  container.innerHTML = '';
  for (const t of THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-card-btn';
    btn.setAttribute('aria-pressed', String(state.theme === t.id));
    const dots = t.swatches.map((c) => `<i style="background:${c}"></i>`).join('');
    const bgUrl = THEME_BACKDROPS[t.id] || '';
    btn.innerHTML =
      `<div class="theme-hd-thumb" style="background-image:url('${bgUrl}')"><span class="theme-hd-badge">${t.emoji}</span><span class="theme-preview-dots" aria-hidden="true">${dots}</span></div>` +
      `<span class="theme-name">${t.name}</span>` +
      `<span class="theme-desc">${t.desc}</span>`;
    btn.addEventListener('click', () => {
      applyTheme(t.id, { notify: true });
      if (closeModalOnPick) els.themeModal.hidden = true;
    });
    container.appendChild(btn);
  }
}

function renderThemePickers() {
  buildThemeCards(els.themeGrid, { closeModalOnPick: false });
  buildThemeCards(els.themeModalGrid, { closeModalOnPick: true });
  buildThemeCards(els.obThemeGrid, { closeModalOnPick: false });
}

function updateTargetPreview(val) {
  const clamped = Math.max(500, Math.min(6000, Math.round(Number(val) / 100) * 100 || 2000));
  els.inputTargetMl.value = String(clamped);
  els.inputTargetRange.value = String(Math.max(1000, Math.min(4500, clamped)));
  els.targetLiveBadge.textContent = `${formatNumber(clamped)} ml`;
  const cups = (clamped / 250).toFixed(clamped % 250 === 0 ? 0 : 1);
  const liters = (clamped / 1000).toFixed(clamped % 1000 === 0 ? 0 : 1);
  els.targetEquivText.textContent = `≈ ${cups} gelas (250 ml) • ${liters} liter per hari`;
}

function renderCatSettings() {
  els.inputCatName.value = state.catName || 'Mochi';
  updateTargetPreview(state.targetMl);
  renderThemePickers();

  els.coatGrid.innerHTML = '';
  for (const id of PALETTE_IDS) {
    const p = PALETTES[id];
    const base = p.colors.B || '#e88b42';
    const accent = id === 'tuxedo' ? p.colors.W : id === 'midnight' ? p.colors.E : p.colors.M;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'coat-btn';
    btn.setAttribute('aria-pressed', String(state.coat === id));
    btn.innerHTML = `<span class="coat-dots" aria-hidden="true"><i style="background:${base}"></i><i style="background:${accent}"></i></span><span>${p.name}</span>`;
    btn.addEventListener('click', () => {
      state.coat = id;
      catEngine.setCoat(id);
      roomCatEngine.setCoat(id);
      saveState();
      renderCatSettings();
      showToast(`Warna kucing diganti ke ${p.name}! 🐱`);
    });
    els.coatGrid.appendChild(btn);
  }

  for (const btn of els.targetPresets.querySelectorAll('.preset-btn')) {
    const val = Number(btn.getAttribute('data-target'));
    btn.classList.toggle('is-selected', val === state.targetMl);
  }
}

function renderBottleModalContents() {
  els.emojiPicker.innerHTML = '';
  for (const v of VESSEL_KINDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vessel-opt';
    btn.setAttribute('aria-pressed', String(selectedVesselKind === v.id));
    btn.innerHTML = `${renderVesselSvg(v.id)}<span>${v.label}</span>`;
    btn.addEventListener('click', () => {
      selectedVesselKind = v.id;
      renderBottleModalContents();
    });
    els.emojiPicker.appendChild(btn);
  }

  els.manageBottleList.innerHTML = '';
  for (const b of state.bottles) {
    const li = document.createElement('li');
    li.className = 'history-item';

    const left = document.createElement('div');
    left.className = 'history-left';
    left.innerHTML = `<span style="width:24px;height:24px;display:inline-flex">${renderVesselSvg(resolveVesselKind(b))}</span><span class="history-time">${b.name}</span><span class="history-ml">${formatNumber(b.ml)} ml</span>`;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'history-del';
    del.title = 'Hapus botol';
    del.textContent = '🗑️';
    del.disabled = state.bottles.length <= 1;
    del.addEventListener('click', () => {
      if (state.bottles.length <= 1) return;
      state.bottles = state.bottles.filter((item) => item.id !== b.id);
      saveState();
      renderBottles();
      renderBottleModalContents();
      showToast(`Botol "${b.name}" dihapus.`);
    });

    li.append(left, del);
    els.manageBottleList.appendChild(li);
  }
}

function syncModalVolume(val) {
  const clamped = Math.max(50, Math.min(3000, Math.round(Number(val) / 50) * 50 || 500));
  els.inputBottleMl.value = String(clamped);
  els.inputBottleRange.value = String(Math.min(2000, clamped));
  els.bottleMlPreview.textContent =
    clamped >= 1000 && clamped % 100 === 0
      ? `${(clamped / 1000).toFixed(clamped % 1000 === 0 ? 0 : 1)} L (${formatNumber(clamped)} ml)`
      : `${formatNumber(clamped)} ml`;
}

function openBottleModal() {
  selectedVesselKind = 'flask';
  els.inputBottleName.value = '';
  syncModalVolume(600);
  renderBottleModalContents();
  els.bottleModal.hidden = false;
}

function closeBottleModal() {
  els.bottleModal.hidden = true;
}

function renderGamificationBar() {
  const info = getLevelInfo(state.xp);
  const coins = state.coins || 0;
  const mood = Math.max(0, Math.min(100, Math.round(state.moodEnergy ?? 80)));
  els.catLvlPill.textContent = `Lv.${info.level}`;
  els.catEnergyPill.textContent = `❤️ ${mood}%`;
  els.coinBalanceHome.textContent = formatNumber(coins);
  els.coinBalanceRoom.textContent = formatNumber(coins);
  els.coinBalanceCat.textContent = formatNumber(coins);
  els.coinBalanceShop.textContent = formatNumber(coins);
  els.coinBalanceSnack.textContent = formatNumber(coins);
  els.roomCatTitle.textContent = state.catName || 'Mochi';
  els.roomSnackSub.textContent = `Mood ${mood}% • Kasih Ikan & Susu`;
  els.roomShopSub.textContent = `${(state.ownedItems || []).length}/${SHOP_ITEMS.length + GACHA_ITEMS.length + ROOM_FURNITURE.length} item • Gacha & Furnitur`;
  els.xpMiniFill.style.width = `${info.pct}%`;
  els.xpMiniLabel.textContent = `Lv.${info.level} ${info.title} • ${info.currentXp}/${info.neededXp} XP`;
  els.shopLevelSub.textContent = `Lv.${info.level} ${info.title} • ${info.currentXp}/${info.neededXp} XP`;

  catEngine.setEquipped(state.equipped);
  roomCatEngine.setEquipped(state.equipped);
  els.decorLayer.innerHTML = state.equipped?.decor ? renderDecorSvg(state.equipped.decor) : '';

  // Quest/Check-In notification dot
  const canCheckIn = state.lastCheckInDate !== state.todayKey;
  const quests = getDailyQuests({
    todayDrinkCount: state.drinks.length,
    todayPct: state.targetMl > 0 ? Math.round((getTodayConsumed() / state.targetMl) * 100) : 0,
    todayPets: state.todayPets || 0,
    todayGames: state.todayGames || 0,
  });
  const claimedSet = new Set(state.claimedQuestsDate === state.todayKey ? state.claimedQuests : []);
  const hasClaimableQuest = quests.some((q) => q.progress >= q.goal && !claimedSet.has(q.id));
  const showDot = canCheckIn || hasClaimableQuest;
  els.questDot.hidden = !showDot;
  els.navRoomBadge.hidden = !showDot;
}

function renderV4Settings() {
  // Personality buttons
  els.personalityGrid.innerHTML = '';
  for (const p of PERSONALITIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'persona-btn';
    btn.setAttribute('aria-pressed', String(state.personality === p.id));
    btn.innerHTML = `<span>${p.emoji}</span><strong>${p.name}</strong>`;
    btn.addEventListener('click', () => {
      state.personality = p.id;
      saveState();
      renderV4Settings();
      updateCountdownAndMood();
      showToast(`${p.emoji} Gaya dialog: ${p.name}`);
    });
    els.personalityGrid.appendChild(btn);
  }

  // Meow voice style buttons
  els.voiceGrid.innerHTML = '';
  for (const v of MEOW_VOICES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'coat-btn';
    btn.setAttribute('aria-pressed', String(state.meowVoice === v.id));
    btn.innerHTML = `<span>${v.emoji}</span><span>${v.name}</span>`;
    btn.addEventListener('click', () => {
      unlockAudio();
      state.meowVoice = v.id;
      setMeowVoice(v.id);
      saveState();
      playMeow('happy', v.id);
      renderV4Settings();
      showToast(`${v.emoji} Suara kucing: ${v.name}`);
    });
    els.voiceGrid.appendChild(btn);
  }

  // Weight calculator preview
  els.inputWeightKg.value = String(state.weightKg || 60);
  els.inputActivity.value = state.activityLevel || 'moderate';
  const rec = calculateRecommendedMl(state.weightKg, state.activityLevel);
  els.calcResultText.innerHTML = `Rekomendasi: <strong>${formatNumber(rec)} ml</strong>/hari (${(rec / 1000).toFixed(1).replace('.', ',')} L)`;

  // Interval generator preview
  const preview = generateIntervalSchedules({
    wakeTime: els.inputWakeTime.value,
    sleepTime: els.inputSleepTime.value,
    intervalMin: Number(els.inputIntervalMin.value),
    ml: Number(els.inputIntervalMl.value),
  });
  els.intervalPreviewText.textContent = preview.length
    ? `Akan membuat ${preview.length} pengingat otomatis (${preview[0].time} s/d ${preview[preview.length - 1].time}).`
    : 'Jam tidur harus lebih malam dari jam bangun.';
}

function renderSnackModal() {
  renderGamificationBar();
  const mood = Math.max(0, Math.min(100, Math.round(state.moodEnergy ?? 80)));
  els.snackCatName.textContent = state.catName || 'Mochi';
  els.snackMoodVal.textContent = `${mood}%`;
  els.snackMoodFill.style.width = `${mood}%`;
  els.snackGrid.innerHTML = '';

  for (const sn of SNACKS) {
    const canAfford = (state.coins || 0) >= sn.price;
    const card = document.createElement('div');
    card.className = 'shop-item';
    card.innerHTML =
      `<div class="shop-item-head"><span class="shop-item-emoji">${sn.emoji}</span>` +
      `<div><div class="shop-item-name">${sn.name}</div><div class="shop-item-desc">+${sn.mood}% ❤️ • +${sn.xp} XP</div></div></div>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-sm btn-full ${canAfford ? 'btn-primary' : 'btn-soft'}`;
    btn.textContent = `🪙 ${sn.price} Kasih`;
    btn.disabled = !canAfford;
    btn.addEventListener('click', () => {
      if ((state.coins || 0) < sn.price) return;
      unlockAudio();
      state.coins -= sn.price;
      state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + sn.mood);
      const prevLv = getLevelInfo(state.xp).level;
      state.xp = (state.xp || 0) + sn.xp;
      const newLv = getLevelInfo(state.xp).level;
      saveState();
      if (state.soundEnabled) {
        playSnack();
        setTimeout(() => playMeow('happy'), 260);
      }
      bounceCat();
      catEngine.triggerTemporaryPose('purr', 2400);
      catEngine.spawnParticles('heart', 7);
      setTemporarySpeech(getPersonalityLine(state.personality, 'snack', { name: state.catName || 'Mochi' }), 3800);
      renderAll();
      renderSnackModal();
      showToast(
        newLv > prevLv
          ? `⭐ LEVEL UP ke Lv.${newLv}! ${sn.emoji} ${sn.name} enak banget!`
          : `${sn.emoji} ${state.catName || 'Mochi'} suka banget! +${sn.mood}% ❤️ • +${sn.xp} XP`,
      );
    });
    card.appendChild(btn);
    els.snackGrid.appendChild(card);
  }
}

function renderQuestsModal() {
  ensureTodayRollover();
  const alreadyCheckedIn = state.lastCheckInDate === state.todayKey;
  const yesterday = getYesterdayKey();
  const currentCycleDay = alreadyCheckedIn
    ? Math.max(1, ((state.checkInStreak - 1) % 7) + 1)
    : state.lastCheckInDate === yesterday
      ? (state.checkInStreak % 7) + 1
      : 1;

  els.checkinStreakLbl.textContent = `Hari ke-${currentCycleDay} / 7`;
  els.checkinGrid.innerHTML = '';
  for (const r of CHECKIN_REWARDS) {
    const isClaimed = alreadyCheckedIn ? r.day <= currentCycleDay : r.day < currentCycleDay;
    const isToday = r.day === currentCycleDay;
    const div = document.createElement('div');
    div.className = `checkin-day${isClaimed ? ' is-claimed' : isToday ? ' is-today' : ''}`;
    div.innerHTML = `<span class="ci-em">${isClaimed ? '✓' : r.emoji}</span><span>H${r.day}</span><span>+${r.coins}</span>`;
    els.checkinGrid.appendChild(div);
  }

  const todayReward = CHECKIN_REWARDS[currentCycleDay - 1] || CHECKIN_REWARDS[0];
  els.btnClaimCheckin.disabled = alreadyCheckedIn;
  els.btnClaimCheckin.textContent = alreadyCheckedIn
    ? '✓ Hadiah Login Hari Ini Sudah Diklaim'
    : `🎁 Klaim Hari ke-${currentCycleDay} (+${todayReward.coins} 🪙 +${todayReward.xp} XP)`;

  // 3 Daily Quests
  const claimedSet = new Set(state.claimedQuestsDate === state.todayKey ? state.claimedQuests : []);
  const quests = getDailyQuests({
    todayDrinkCount: state.drinks.length,
    todayPct: state.targetMl > 0 ? Math.round((getTodayConsumed() / state.targetMl) * 100) : 0,
    todayPets: state.todayPets || 0,
    todayGames: state.todayGames || 0,
  });

  els.questsList.innerHTML = '';
  for (const q of quests) {
    const done = q.progress >= q.goal;
    const claimed = claimedSet.has(q.id);
    const card = document.createElement('div');
    card.className = 'quest-card';
    card.innerHTML =
      `<div class="quest-info"><div class="quest-title">${q.emoji} ${q.title}</div>` +
      `<div class="quest-prog">Progres: ${q.progress}/${q.goal}${q.unit || ''} • Hadiah +${q.coins} 🪙</div></div>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-sm ${claimed ? 'btn-soft' : done ? 'btn-primary' : 'btn-soft'}`;
    btn.textContent = claimed ? '✓ Selesai' : done ? 'Klaim!' : 'Belum';
    btn.disabled = claimed || !done;
    btn.addEventListener('click', () => {
      if (!done || claimed) return;
      if (state.claimedQuestsDate !== state.todayKey) {
        state.claimedQuestsDate = state.todayKey;
        state.claimedQuests = [];
      }
      state.claimedQuests.push(q.id);
      state.coins = (state.coins || 0) + q.coins;
      state.xp = (state.xp || 0) + q.xp;
      saveState();
      if (state.soundEnabled) playSnack();
      catEngine.spawnParticles('star', 6);
      renderAll();
      renderQuestsModal();
      showToast(`🎁 Misi selesai! +${q.coins} 🪙 • +${q.xp} XP!`);
    });
    card.appendChild(btn);
    els.questsList.appendChild(card);
  }
}

function handleGameEnd(finalScore) {
  state.todayGames = (state.todayGames || 0) + 1;
  state.bestGameScore = Math.max(state.bestGameScore || 0, finalScore);
  if (state.gameRewardRunsDate !== state.todayKey) {
    state.gameRewardRunsDate = state.todayKey;
    state.gameRewardRuns = 0;
  }

  let rewardMsg = 'Batas bonus koin 3x/hari sudah penuh — tetap seru buat pecahin rekor!';
  if (state.gameRewardRuns < 3 && finalScore > 0) {
    state.gameRewardRuns++;
    const coins = Math.min(35, Math.max(5, Math.round(finalScore * 0.7)));
    const xp = Math.min(40, Math.max(8, Math.round(finalScore * 0.8)));
    state.coins = (state.coins || 0) + coins;
    state.xp = (state.xp || 0) + xp;
    state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 12);
    rewardMsg = `Kamu dapat +${coins} 🪙 Koin Air & +${xp} XP! (Sisa bonus hari ini: ${3 - state.gameRewardRuns}x)`;
    showToast(`🎮 Skor ${finalScore}! +${coins} 🪙 & +${xp} XP!`);
  }
  saveState();
  checkAndUnlockBadges();
  renderAll();

  els.gameSubInfo.textContent = `Rekor terbaik: ${state.bestGameScore} • Geser jari atau tap ◀ ▶`;
  els.gameOverlayTitle.textContent = `Selesai! Skor: ${finalScore} 💧`;
  els.gameOverlayDesc.textContent = rewardMsg;
  els.btnGameStart.textContent = '↻ Main Lagi!';
  els.gameOverlay.hidden = false;
}

function buildLast7Days() {
  const days = [];
  const shortNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = getLocalDateKey(d);
    const rec = key === state.todayKey
      ? { ml: getTodayConsumed(), target: state.targetMl }
      : state.dailyTotals[key] || { ml: 0, target: state.targetMl };
    days.push({
      key,
      label: shortNames[d.getDay()],
      dateNum: d.getDate(),
      ml: Number(rec.ml) || 0,
      target: Number(rec.target) || state.targetMl,
      isToday: key === state.todayKey,
    });
  }
  return days;
}

function renderStats() {
  syncTodayHistoryRecord();
  const week = buildLast7Days();
  const total7 = week.reduce((s, d) => s + d.ml, 0);
  const activeDays = week.filter((d) => d.ml > 0).length || 1;
  const avg7 = Math.round(total7 / activeDays);
  const goalDays = Object.values(state.dailyTotals || {}).filter(
    (d) => d && d.target > 0 && d.ml >= d.target,
  ).length;
  const best = Math.max(state.bestStreak || 0, state.streak || 0);

  els.kpiAvg.textContent = `${formatNumber(avg7)} ml`;
  els.kpiTotal.textContent = `${(total7 / 1000).toFixed(1)} L`;
  els.kpiBestStreak.textContent = `🔥 ${best} hr`;
  els.kpiGoalDays.textContent = `${goalDays} hr`;

  // 7-Day Bar Chart
  const maxVal = Math.max(state.targetMl * 1.15, ...week.map((d) => d.ml), 1000);
  els.weekBarChart.innerHTML = '';
  let selObj = week.find((d) => d.key === selectedChartDateKey) || week[week.length - 1];
  for (const d of week) {
    const pctHeight = Math.min(100, Math.round((d.ml / maxVal) * 100));
    const isGoal = d.target > 0 && d.ml >= d.target;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bar-col${isGoal ? ' is-goal' : ''}${d.isToday ? ' is-today' : ''}${d.key === selObj.key ? ' is-selected' : ''}`;
    const shortMl = d.ml >= 1000 ? `${(d.ml / 1000).toFixed(1)}L` : d.ml > 0 ? `${d.ml}` : '0';
    btn.innerHTML =
      `<span class="bar-val-top">${shortMl}</span>` +
      `<div class="bar-track"><div class="bar-fill" style="height:${Math.max(4, pctHeight)}%"></div></div>` +
      `<span class="bar-day-lbl">${d.label}</span>`;
    btn.addEventListener('click', () => {
      selectedChartDateKey = d.key;
      renderStats();
    });
    els.weekBarChart.appendChild(btn);
  }
  const selPct = selObj.target > 0 ? Math.round((selObj.ml / selObj.target) * 100) : 0;
  els.chartSelectedLabel.textContent = `${selObj.isToday ? 'Hari ini' : selObj.label + ' ' + selObj.dateNum}: ${formatNumber(selObj.ml)} ml (${selPct}%)`;

  // Monthly Calendar
  const monthDate = new Date(calYear, calMonth, 1);
  els.calMonthTitle.textContent = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(monthDate);

  const firstDayMon = (monthDate.getDay() + 6) % 7; // Mon=0..Sun=6
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  els.calGrid.innerHTML = '';

  for (let i = 0; i < firstDayMon; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-cell is-empty';
    els.calGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const rec = key === state.todayKey
      ? { ml: getTodayConsumed(), target: state.targetMl }
      : state.dailyTotals[key];
    let lvl = '';
    if (rec && rec.ml > 0) {
      const p = (rec.target || state.targetMl) > 0 ? rec.ml / (rec.target || state.targetMl) : 0;
      if (p >= 1) lvl = ' lvl-3';
      else if (p >= 0.5) lvl = ' lvl-2';
      else lvl = ' lvl-1';
    }
    const cell = document.createElement('div');
    cell.className = `cal-cell${lvl}${key === state.todayKey ? ' is-today' : ''}`;
    cell.textContent = String(day);
    if (rec && rec.ml > 0) {
      cell.title = `${day}: ${formatNumber(rec.ml)} ml`;
    }
    els.calGrid.appendChild(cell);
  }

  // 12 Achievement Badges
  const unlockedSet = new Set(state.unlockedBadges || []);
  els.badgesCountPill.textContent = `${unlockedSet.size} / ${BADGES.length}`;
  els.badgesGrid.innerHTML = '';
  for (const b of BADGES) {
    const unlocked = unlockedSet.has(b.id);
    const card = document.createElement('div');
    card.className = `badge-card${unlocked ? ' is-unlocked' : ''}`;
    card.innerHTML =
      `<div class="badge-top"><span class="badge-emoji">${b.emoji}</span><span class="badge-reward">${unlocked ? '✓ Terbuka' : `+${b.reward} 🪙`}</span></div>` +
      `<span class="badge-name">${b.name}</span>` +
      `<span class="badge-desc">${b.desc}</span>`;
    els.badgesGrid.appendChild(card);
  }
}

function renderShopModal() {
  renderGamificationBar();
  const ownedSet = new Set(state.ownedItems || []);
  const ownedGachaCount = GACHA_ITEMS.filter((g) => ownedSet.has(g.id)).length;
  els.gachaStatusText.textContent = ownedGachaCount >= GACHA_ITEMS.length
    ? `Semua ${GACHA_ITEMS.length}/${GACHA_ITEMS.length} item Gacha terkumpul! Roll lagi untuk bonus XP & cashback.`
    : `Koleksi Gacha: ${ownedGachaCount}/${GACHA_ITEMS.length} item eksklusif (Rare, Epic & Legendary)!`;
  els.btnRollGacha.disabled = (state.coins || 0) < GACHA_COST;

  let items;
  if (shopFilter === 'gacha') {
    items = GACHA_ITEMS;
  } else if (shopFilter === 'roomDecor') {
    items = ROOM_FURNITURE;
  } else if (shopFilter === 'all') {
    const ownedGacha = GACHA_ITEMS.filter((g) => ownedSet.has(g.id));
    items = [...ownedGacha, ...ROOM_FURNITURE, ...SHOP_ITEMS];
  } else {
    const matchingGacha = GACHA_ITEMS.filter((g) => g.slot === shopFilter && ownedSet.has(g.id));
    items = [...matchingGacha, ...SHOP_ITEMS.filter((it) => it.slot === shopFilter)];
  }

  for (const tab of els.shopTabs.querySelectorAll('[data-shop-filter]')) {
    tab.classList.toggle('is-active', tab.getAttribute('data-shop-filter') === shopFilter);
  }

  els.shopGrid.innerHTML = '';
  for (const item of items) {
    const isGachaItem = Boolean(GACHA_BY_ID[item.id]);
    const isRoomFurn = Boolean(ROOM_FURNITURE_BY_ID[item.id]);
    const isOwned = ownedSet.has(item.id);
    const isEquipped = isRoomFurn
      ? (state.roomFurniture || []).includes(item.id)
      : state.equipped?.[item.slot] === item.id;
    const canAfford = !isGachaItem && (state.coins || 0) >= item.price;

    const card = document.createElement('div');
    card.className = `shop-item${isEquipped ? ' is-equipped' : ''}`;

    const rarityHtml = isGachaItem
      ? `<span class="rarity-pill is-${item.rarity.toLowerCase()}">${item.rarity}</span>`
      : isRoomFurn
        ? `<span class="rarity-pill is-rare">KAMAR</span>`
        : '';
    const head = document.createElement('div');
    head.className = 'shop-item-head';
    head.innerHTML =
      `<span class="shop-item-emoji">${item.emoji}</span>` +
      `<div>${rarityHtml}<div class="shop-item-name">${item.name}</div><div class="shop-item-desc">${item.desc}</div></div>`;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `btn btn-sm btn-full ${isEquipped ? 'btn-soft' : isOwned ? 'btn-primary' : canAfford ? 'btn-primary' : 'btn-soft'}`;

    if (isEquipped) {
      actionBtn.textContent = isRoomFurn ? '✓ Terpasang (Simpan)' : '✓ Dipakai (Lepas)';
      actionBtn.addEventListener('click', () => {
        if (isRoomFurn) {
          state.roomFurniture = (state.roomFurniture || []).filter((id) => id !== item.id);
        } else {
          state.equipped[item.slot] = null;
        }
        saveState();
        renderAll();
        renderShopModal();
        showToast(`${item.name} disimpan.`);
      });
    } else if (isOwned) {
      actionBtn.textContent = isRoomFurn ? '🏠 Pasang di Kamar' : '✨ Pakai';
      actionBtn.addEventListener('click', () => {
        if (isRoomFurn) {
          if (!state.roomFurniture.includes(item.id)) state.roomFurniture.push(item.id);
        } else {
          state.equipped[item.slot] = item.id;
        }
        saveState();
        bounceCat();
        catEngine.spawnParticles('star', 6);
        if (state.soundEnabled) playMeow('happy');
        renderAll();
        renderShopModal();
        showToast(`${item.emoji} ${item.name} ${isRoomFurn ? 'terpasang di Kamar!' : 'dipakai!'}`);
      });
    } else if (isGachaItem) {
      actionBtn.textContent = '🔒 Eksklusif Gacha';
      actionBtn.disabled = true;
    } else {
      actionBtn.textContent = `🪙 ${item.price} Beli`;
      actionBtn.disabled = !canAfford;
      actionBtn.addEventListener('click', () => {
        if ((state.coins || 0) < item.price) return;
        state.coins -= item.price;
        state.ownedItems.push(item.id);
        if (isRoomFurn) {
          if (!state.roomFurniture.includes(item.id)) state.roomFurniture.push(item.id);
        } else {
          state.equipped[item.slot] = item.id;
        }
        saveState();
        checkAndUnlockBadges();
        bounceCat();
        catEngine.triggerTemporaryPose('purr', 2200);
        catEngine.spawnParticles('star', 8);
        if (state.soundEnabled) playMeow('happy');
        renderAll();
        renderShopModal();
        showToast(`🎉 Berhasil beli & pasang ${item.emoji} ${item.name}!`);
      });
    }

    card.append(head, actionBtn);
    els.shopGrid.appendChild(card);
  }
}

function openShopModal() {
  renderShopModal();
  els.shopModal.hidden = false;
}

function openShareModal() {
  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  latestShareCanvas = renderShareCardCanvas({
    theme: state.theme || 'aqua',
    catName: state.catName || 'Mochi',
    coat: state.coat || 'ginger',
    equipped: state.equipped || {},
    levelInfo: getLevelInfo(state.xp),
    consumedMl: getTodayConsumed(),
    targetMl: state.targetMl,
    streak: state.streak || 0,
    weekDays: buildLast7Days(),
    dateLabel,
  });
  els.sharePreviewImg.src = latestShareCanvas.toDataURL('image/png');
  els.shareModal.hidden = false;
}

function downloadSharePng() {
  if (!latestShareCanvas) return;
  const link = document.createElement('a');
  link.download = `MeowMinum-${state.todayKey}.png`;
  link.href = latestShareCanvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('💾 Kartu progres PNG disimpan!');
}

async function shareCardNative() {
  if (!latestShareCanvas) return;
  try {
    const blob = await new Promise((resolve) => latestShareCanvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], `MeowMinum-${state.todayKey}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `Progres Minum ${state.catName || 'Mochi'} — MeowMinum`,
        text: `Hari ini aku sudah minum ${formatNumber(getTodayConsumed())} / ${formatNumber(state.targetMl)} ml bareng ${state.catName || 'Mochi'}! 🐾💧`,
        files: [file],
      });
      showToast('📤 Kartu progres dibagikan!');
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  downloadSharePng();
}

function exportBackupJson() {
  syncTodayHistoryRecord();
  const payload = JSON.stringify({ app: 'MeowMinum', exportedAt: new Date().toISOString(), state }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const fileName = `MeowMinum-Backup-${state.todayKey}.json`;

  const file = new File([blob], fileName, { type: 'application/json' });
  if (isNativeAndroid() && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ title: 'Backup MeowMinum', files: [file] }).catch(() => {});
    showToast('📤 Pilih tempat simpan file backup JSON!');
    return;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  showToast('📤 File backup JSON berhasil diunduh!');
}

async function importBackupFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const incoming = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
    if (!incoming || !Array.isArray(incoming.schedules)) {
      throw new Error('Format file backup tidak cocok');
    }
    state = {
      ...createInitialState(),
      ...incoming,
      equipped: {
        head: null,
        eyes: null,
        neck: null,
        decor: null,
        ...(incoming.equipped || {}),
      },
    };
    saveState();
    applyTheme(state.theme || 'aqua');
    catEngine.setCoat(state.coat);
    catEngine.setEquipped(state.equipped);
    scheduleNativeSync();
    renderAll();
    showToast('📥 Backup berhasil dipulihkan! Semua data & aksesoris kembali 🎉');
  } catch {
    showToast('Gagal impor backup — pastikan file JSON berasal dari MeowMinum.');
  }
}

/* ------------------------------------------------------------------ */
/* v5.0.0 — Dual-Cat, Gacha, Pomodoro, Lifestyle, Memory Match, Diary  */
/* ------------------------------------------------------------------ */

let selectedDiaryMood = 'fresh';
let memDeck = createMemoryDeck();
let memMoves = 0;
let memOpen = [];
let memLocked = false;

let pomoWorkMin = 25;
let pomoBreakMin = 5;
let pomoMode = 'work';
let pomoSecLeft = 25 * 60;
let pomoRunning = false;
let pomoTimerId = null;

function formatClockSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function renderPomodoroUI() {
  const totalSec = (pomoMode === 'work' ? pomoWorkMin : pomoBreakMin) * 60;
  const pct = totalSec > 0 ? Math.min(100, Math.round(((totalSec - pomoSecLeft) / totalSec) * 100)) : 0;
  const clockStr = formatClockSec(pomoSecLeft);
  els.pomoPhaseBadge.textContent = pomoMode === 'work' ? '🔥 Sesi Fokus' : '💧 Istirahat & Minum';
  els.pomoClockVal.textContent = clockStr;
  els.pomoBarFill.style.width = `${pct}%`;
  els.pomoChipSub.textContent = pomoRunning ? clockStr : `${pomoWorkMin}:00`;
  els.btnPomoToggle.textContent = pomoRunning ? '⏸️ Jeda' : '▶ Mulai Fokus';
}

function stopPomodoroTimer() {
  if (pomoTimerId) {
    clearInterval(pomoTimerId);
    pomoTimerId = null;
  }
  pomoRunning = false;
  renderPomodoroUI();
}

function handlePomodoroComplete() {
  stopPomodoroTimer();
  if (pomoMode === 'work') {
    state.pomodoroCount = (state.pomodoroCount || 0) + 1;
    state.coins = (state.coins || 0) + 35;
    state.xp = (state.xp || 0) + 45;
    state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 10);
    saveState();
    if (state.soundEnabled) {
      playSnack();
      setTimeout(() => playMeow('happy'), 250);
    }
    if (state.vibrateEnabled) vibrate([180, 90, 220]);
    bounceCat();
    catEngine.spawnParticles('star', 8);
    els.pomoDoneBar.hidden = false;
    pomoMode = 'break';
    pomoSecLeft = pomoBreakMin * 60;
    renderAll();
    showToast('🍅 Sesi Fokus selesai! +35 🪙 & +45 XP — ayo minum air segar! 💧');
  } else {
    if (state.soundEnabled) playMeow('remind');
    pomoMode = 'work';
    pomoSecLeft = pomoWorkMin * 60;
    els.pomoDoneBar.hidden = true;
    showToast('✨ Istirahat selesai! Siap lanjut sesi fokus berikutnya?');
  }
  renderPomodoroUI();
}

function togglePomodoro() {
  unlockAudio();
  if (pomoRunning) {
    stopPomodoroTimer();
    return;
  }
  els.pomoDoneBar.hidden = true;
  pomoRunning = true;
  renderPomodoroUI();
  pomoTimerId = setInterval(() => {
    pomoSecLeft--;
    if (pomoSecLeft <= 0) {
      pomoSecLeft = 0;
      handlePomodoroComplete();
      return;
    }
    renderPomodoroUI();
  }, 1000);
}

function renderMemoryGame() {
  els.memoryMovesLbl.textContent = `Langkah: ${memMoves}`;
  els.memoryBestLbl.textContent = state.bestMemoryMoves ? `Rekor: ${state.bestMemoryMoves} langkah` : 'Rekor: —';
  els.memoryGrid.innerHTML = '';

  memDeck.forEach((card, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mem-card${card.flipped || card.matched ? ' is-open' : ''}${card.matched ? ' is-matched' : ''}`;
    btn.textContent = card.flipped || card.matched ? card.sym : '🐾';
    btn.disabled = card.matched;
    btn.setAttribute('aria-label', card.flipped || card.matched ? `Kartu ${card.sym}` : 'Buka kartu');
    btn.addEventListener('click', () => handleMemoryFlip(idx));
    els.memoryGrid.appendChild(btn);
  });
}

function resetMemoryGame() {
  memDeck = createMemoryDeck();
  memMoves = 0;
  memOpen = [];
  memLocked = false;
  renderMemoryGame();
}

function handleMemoryFlip(idx) {
  if (memLocked) return;
  const card = memDeck[idx];
  if (!card || card.flipped || card.matched) return;
  unlockAudio();
  card.flipped = true;
  memOpen.push(idx);
  if (state.soundEnabled) playCatch(false, false);
  renderMemoryGame();

  if (memOpen.length === 2) {
    memMoves++;
    const [aIdx, bIdx] = memOpen;
    const a = memDeck[aIdx];
    const b = memDeck[bIdx];
    if (a.sym === b.sym) {
      a.matched = true;
      b.matched = true;
      memOpen = [];
      if (state.soundEnabled) playCatch(true, false);
      renderMemoryGame();
      if (memDeck.every((c) => c.matched)) {
        state.todayGames = (state.todayGames || 0) + 1;
        if (!state.bestMemoryMoves || memMoves < state.bestMemoryMoves) {
          state.bestMemoryMoves = memMoves;
        }
        if (state.memoryRewardDate !== state.todayKey) {
          state.memoryRewardDate = state.todayKey;
          state.memoryRewardRuns = 0;
        }
        let bonusMsg = `🃏 Menang dalam ${memMoves} langkah!`;
        if (state.memoryRewardRuns < 3) {
          state.memoryRewardRuns++;
          state.coins = (state.coins || 0) + 25;
          state.xp = (state.xp || 0) + 30;
          state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 10);
          bonusMsg = `🃏 Menang (${memMoves} langkah)! +25 🪙 & +30 XP!`;
        }
        saveState();
        if (state.soundEnabled) playMeow('happy');
        catEngine.spawnParticles('star', 6);
        renderAll();
        renderMemoryGame();
        showToast(bonusMsg);
      }
    } else {
      memLocked = true;
      setTimeout(() => {
        a.flipped = false;
        b.flipped = false;
        memOpen = [];
        memLocked = false;
        renderMemoryGame();
      }, 650);
    }
  }
}

function renderV5Sections() {
  // 1. Dual-Cat Sanctuary & Kucing ke-2 Card
  const adopted = Boolean(state.secondCat?.adopted);
  els.catPedestal.classList.toggle('has-two-cats', adopted);
  els.catCanvas2.hidden = !adopted;
  els.roomCatCanvas2.hidden = !adopted;
  if (adopted) {
    catEngine2.setCoat(state.secondCat.coat || 'sakura');
    roomCatEngine2.setCoat(state.secondCat.coat || 'sakura');
  }
  els.cat2StatusChip.textContent = adopted ? 'Aktif ✓' : `${SECOND_CAT_COST} 🪙`;
  els.cat2StatusChip.className = `status-chip ${adopted ? 'is-ok' : 'is-warn'}`;
  els.secondCatLocked.hidden = adopted;
  els.secondCatConfig.hidden = !adopted;
  els.btnAdoptCat2.disabled = (state.coins || 0) < SECOND_CAT_COST;

  if (adopted) {
    els.inputCat2Name.value = state.secondCat.name || 'Neko';
    els.coat2Grid.innerHTML = '';
    for (const id of PALETTE_IDS) {
      const p = PALETTES[id];
      const base = p.colors.B || '#f8a5c2';
      const accent = p.colors.M || p.colors.W || '#ffffff';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coat-btn';
      btn.setAttribute('aria-pressed', String(state.secondCat.coat === id));
      btn.innerHTML = `<span class="coat-dots" aria-hidden="true"><i style="background:${base}"></i><i style="background:${accent}"></i></span><span>${p.name}</span>`;
      btn.addEventListener('click', () => {
        state.secondCat.coat = id;
        catEngine2.setCoat(id);
        roomCatEngine2.setCoat(id);
        saveState();
        renderV5Sections();
        showToast(`Warna ${state.secondCat.name || 'Neko'}: ${p.name}! 🐾`);
      });
      els.coat2Grid.appendChild(btn);
    }
  }

  // 2. Lifestyle Quick Modes
  for (const btn of els.lifestyleModeGrid.querySelectorAll('[data-quick-mode]')) {
    btn.classList.toggle('is-active', btn.getAttribute('data-quick-mode') === (state.scheduleMode || 'normal'));
  }

  // 3. Lifetime Profile
  const lifeMl = Math.max(state.lifetimeMl || 0, getTodayConsumed());
  els.lifeLiters.textContent = `${(lifeMl / 1000).toFixed(1).replace('.', ',')} L`;
  els.lifeDrinks.textContent = `${formatNumber(state.totalDrinksEver || state.drinks.length)}x`;
  els.lifePomo.textContent = `${formatNumber(state.pomodoroCount || 0)}x`;
  els.lifeItems.textContent = `${(state.ownedItems || []).length}/${SHOP_ITEMS.length + GACHA_ITEMS.length + ROOM_FURNITURE.length}`;

  // 4. Cat Diary (with optional Drink Photo Memory!)
  const todayEntry = state.diary?.[state.todayKey];
  if (todayEntry?.mood) selectedDiaryMood = todayEntry.mood;
  if (document.activeElement !== els.inputDiaryNote && todayEntry?.note !== undefined) {
    els.inputDiaryNote.value = todayEntry.note;
  }
  els.diaryMoodRow.innerHTML = '';
  for (const m of DIARY_MOODS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diary-mood-btn';
    btn.setAttribute('aria-pressed', String(selectedDiaryMood === m.id));
    btn.innerHTML = `<span>${m.emoji}</span><strong>${m.label}</strong>`;
    btn.addEventListener('click', () => {
      selectedDiaryMood = m.id;
      renderV5Sections();
    });
    els.diaryMoodRow.appendChild(btn);
  }

  const entries = Object.entries(state.diary || {})
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 5);
  els.diaryRecentList.innerHTML = '';
  for (const [dateKey, entry] of entries) {
    const m = DIARY_MOODS.find((x) => x.id === entry.mood) || DIARY_MOODS[0];
    const li = document.createElement('li');
    li.className = 'diary-entry';
    const noteText = entry.note ? entry.note : `Mood: ${m.label}`;
    const thumbHtml = entry.photo ? `<img class="diary-entry-thumb" src="${entry.photo}" alt="Foto minum">` : '';
    li.innerHTML =
      `<span class="diary-entry-em">${m.emoji}</span>` +
      `<div class="diary-entry-body"><div class="diary-entry-date">${dateKey === state.todayKey ? 'Hari ini' : dateKey} • ${m.label}</div>` +
      `<div class="diary-entry-note"></div></div>${thumbHtml}`;
    li.querySelector('.diary-entry-note').textContent = noteText;
    els.diaryRecentList.appendChild(li);
  }

  renderPomodoroUI();
  renderV6Sections();
}

/* ------------------------------------------------------------------ */
/* v6.0.0 — Interactive Cat Room, Challenges, Audio Studio, Onboarding */
/* ------------------------------------------------------------------ */

let pendingDiaryPhoto = null;
let obStep = 1;

function renderV6Sections() {
  // 1. Interactive Room Toys
  els.roomToysBar.innerHTML = '';
  for (const toy of ROOM_TOYS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'room-toy-btn';
    btn.innerHTML = `<span>${toy.emoji}</span><strong>${toy.name}</strong>`;
    btn.addEventListener('click', () => handleRoomToyPlay(toy));
    els.roomToysBar.appendChild(btn);
  }

  // 2. Hydration Challenges (3 / 7 / 14 / 30 Days)
  const goalDays = Object.values(state.dailyTotals || {}).filter(
    (d) => d && d.target > 0 && d.ml >= d.target,
  ).length;
  const claimedSet = new Set(state.claimedChallenges || []);
  els.challengesList.innerHTML = '';

  for (const ch of HYDRATION_CHALLENGES) {
    const progress = Math.min(ch.days, goalDays);
    const pct = Math.round((progress / ch.days) * 100);
    const isClaimed = claimedSet.has(ch.id);
    const isReady = progress >= ch.days && !isClaimed;

    const card = document.createElement('div');
    card.className = `challenge-card${isClaimed ? ' is-claimed' : isReady ? ' is-ready' : ''}`;
    card.innerHTML =
      `<div class="challenge-top">` +
      `<div><div class="challenge-title">${ch.emoji} ${ch.title}</div>` +
      `<div class="challenge-sub">${progress}/${ch.days} hari tembus • Hadiah +${ch.rewardCoins} 🪙 &amp; +${ch.rewardXp} XP</div></div>` +
      `</div>` +
      `<div class="water-meter"><div class="water-fill" style="width:${pct}%"></div></div>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-sm ${isClaimed ? 'btn-soft' : isReady ? 'btn-primary' : 'btn-soft'}`;
    btn.textContent = isClaimed ? '✓ Selesai' : isReady ? `Klaim +${ch.rewardCoins} 🪙` : `${pct}%`;
    btn.disabled = !isReady;
    btn.addEventListener('click', () => {
      if (!isReady) return;
      state.claimedChallenges.push(ch.id);
      state.coins = (state.coins || 0) + ch.rewardCoins;
      state.xp = (state.xp || 0) + ch.rewardXp;
      saveState();
      if (state.soundEnabled) playLevelUp();
      catEngine.spawnParticles('star', 10);
      renderAll();
      showToast(`🏆 Tantangan "${ch.title}" selesai! +${ch.rewardCoins} 🪙 & +${ch.rewardXp} XP!`);
    });
    card.querySelector('.challenge-top').appendChild(btn);
    els.challengesList.appendChild(card);
  }

  // 3. Studio Audio Track List
  renderAudioStudioModal();
}

let roomAnimTimers = [];

function clearRoomAnimation() {
  for (const tid of roomAnimTimers) clearTimeout(tid);
  roomAnimTimers = [];
  if (els.roomFxLayer) els.roomFxLayer.innerHTML = '';
  if (els.roomActor1) els.roomActor1.style.transform = 'translate(0px, 0px) scaleX(1)';
}

function scheduleRoomStep(delayMs, fn) {
  const id = setTimeout(fn, delayMs);
  roomAnimTimers.push(id);
}

function handleRoomToyPlay(toy) {
  unlockAudio();
  clearRoomAnimation();
  const name = state.catName || 'Mochi';
  if (state.soundEnabled) {
    playPop();
    setTimeout(() => playMeow(toy.id === 'nap' ? 'pet' : 'happy'), 140);
  }
  if (state.vibrateEnabled) vibrate([35]);
  els.roomSpeech.textContent = toy.line(name);

  const actor = els.roomActor1;
  const fx = els.roomFxLayer;

  if (toy.id === 'yarn') {
    // Toss a rolling yarn ball and make Mochi ACTUALLY sprint & chase it across the rug!
    const ball = document.createElement('div');
    ball.className = 'room-toy-prop';
    ball.textContent = '🧶';
    ball.style.transform = 'translate(-85px, -55px) rotate(0deg)';
    fx.appendChild(ball);

    roomCatEngine.triggerTemporaryPose('paw', 2700);
    scheduleRoomStep(40, () => {
      ball.style.transform = 'translate(96px, 0px) rotate(320deg)';
      actor.style.transform = 'translate(74px, -6px) scaleX(1)';
    });
    scheduleRoomStep(620, () => {
      roomCatEngine.spawnParticles('star', 5);
      if (state.soundEnabled) playPop();
      ball.style.transform = 'translate(-92px, -4px) rotate(-260deg)';
      actor.style.transform = 'translate(-72px, -6px) scaleX(-1)';
    });
    scheduleRoomStep(1260, () => {
      roomCatEngine.spawnParticles('heart', 6);
      roomCatEngine.triggerTemporaryPose('purr', 1300);
      ball.style.transform = 'translate(-45px, 2px) rotate(-420deg)';
      actor.style.transform = 'translate(-34px, 0px) scaleX(-1)';
    });
    scheduleRoomStep(2050, () => {
      ball.style.opacity = '0';
      actor.style.transform = 'translate(0px, 0px) scaleX(1)';
    });
    scheduleRoomStep(2500, () => {
      ball.remove();
    });
  } else if (toy.id === 'laser') {
    // Glowing red laser dot darts left & right and Mochi sprints chasing it!
    const dot = document.createElement('div');
    dot.className = 'room-laser-dot';
    dot.style.transform = 'translate(-96px, -6px)';
    fx.appendChild(dot);

    roomCatEngine.triggerTemporaryPose('paw', 2600);
    scheduleRoomStep(50, () => {
      actor.style.transform = 'translate(-76px, -5px) scaleX(-1)';
    });
    scheduleRoomStep(520, () => {
      dot.style.transform = 'translate(98px, 4px)';
      actor.style.transform = 'translate(78px, -8px) scaleX(1)';
      roomCatEngine.spawnParticles('star', 4);
    });
    scheduleRoomStep(1050, () => {
      dot.style.transform = 'translate(-78px, 6px)';
      actor.style.transform = 'translate(-62px, -6px) scaleX(-1)';
      if (state.soundEnabled) playPop();
    });
    scheduleRoomStep(1580, () => {
      dot.style.transform = 'translate(68px, -2px)';
      actor.style.transform = 'translate(54px, 0px) scaleX(1)';
      roomCatEngine.spawnParticles('star', 6);
    });
    scheduleRoomStep(2150, () => {
      dot.style.opacity = '0';
      actor.style.transform = 'translate(0px, 0px) scaleX(1)';
    });
    scheduleRoomStep(2550, () => {
      dot.remove();
    });
  } else if (toy.id === 'bubbles') {
    // Spawn 10 interactive floating soap bubbles — user can tap to pop OR cat hops at them!
    roomCatEngine.triggerTemporaryPose('paw', 2800);
    for (let i = 0; i < 10; i++) {
      scheduleRoomStep(i * 180, () => {
        const b = document.createElement('div');
        b.className = 'room-soap-bubble';
        const size = 26 + Math.round(Math.random() * 18);
        const leftPct = 14 + Math.round(Math.random() * 72);
        b.style.width = `${size}px`;
        b.style.height = `${size}px`;
        b.style.left = `${leftPct}%`;
        b.style.bottom = `${18 + Math.round(Math.random() * 30)}px`;
        b.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
          if (state.soundEnabled) playBubble();
          if (state.vibrateEnabled) vibrate([25]);
          roomCatEngine.spawnParticles('drop', 4);
          bounceSingleCanvas(els.roomCatCanvas);
          b.remove();
        });
        fx.appendChild(b);
        scheduleRoomStep(4200, () => b.remove());
      });
    }
    scheduleRoomStep(550, () => {
      actor.style.transform = 'translate(-44px, -16px) scaleX(-1)';
      if (state.soundEnabled) playBubble();
    });
    scheduleRoomStep(1250, () => {
      actor.style.transform = 'translate(48px, -18px) scaleX(1)';
      roomCatEngine.spawnParticles('drop', 5);
      if (state.soundEnabled) playBubble();
    });
    scheduleRoomStep(2050, () => {
      actor.style.transform = 'translate(0px, 0px) scaleX(1)';
    });
  } else if (toy.id === 'fish') {
    // Toss a crispy fish treat across the rug -> Mochi dashes & chomps it!
    const fish = document.createElement('div');
    fish.className = 'room-toy-prop';
    fish.textContent = '🐟';
    fish.style.transform = 'translate(-60px, -64px) rotate(-25deg)';
    fx.appendChild(fish);
    roomCatEngine.triggerTemporaryPose('paw', 1000);
    scheduleRoomStep(45, () => {
      fish.style.transform = 'translate(76px, 2px) rotate(12deg)';
      actor.style.transform = 'translate(62px, -4px) scaleX(1)';
    });
    scheduleRoomStep(660, () => {
      fish.remove();
      if (state.soundEnabled) playChomp();
      roomCatEngine.triggerTemporaryPose('purr', 1700);
      roomCatEngine.spawnParticles('heart', 8);
    });
    scheduleRoomStep(1900, () => {
      actor.style.transform = 'translate(0px, 0px) scaleX(1)';
    });
  } else if (toy.id === 'nap') {
    // Mochi walks over to the pink cushion bed on the right & naps with floating Zzz!
    roomCatEngine.triggerTemporaryPose('sleep', 2900);
    scheduleRoomStep(40, () => {
      actor.style.transform = 'translate(84px, 6px) scaleX(1)';
    });
    scheduleRoomStep(500, () => {
      const z1 = document.createElement('div');
      z1.className = 'room-zzz-float';
      z1.textContent = 'Zzz';
      fx.appendChild(z1);
      roomCatEngine.spawnParticles('heart', 4);
    });
    scheduleRoomStep(1300, () => {
      const z2 = document.createElement('div');
      z2.className = 'room-zzz-float';
      z2.textContent = 'Zzz~';
      fx.appendChild(z2);
    });
    scheduleRoomStep(2700, () => {
      actor.style.transform = 'translate(0px, 0px) scaleX(1)';
      fx.innerHTML = '';
    });
  } else {
    // Pohon Kucing: Mochi hops over & climbs UP onto the left wooden cat tree!
    roomCatEngine.triggerTemporaryPose('paw', 1000);
    scheduleRoomStep(40, () => {
      actor.style.transform = 'translate(-88px, -46px) scaleX(-1)';
    });
    scheduleRoomStep(620, () => {
      roomCatEngine.triggerTemporaryPose('purr', 1800);
      roomCatEngine.spawnParticles('star', 7);
    });
    scheduleRoomStep(2350, () => {
      actor.style.transform = 'translate(0px, 0px) scaleX(1)';
    });
  }

  state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + toy.mood);
  let rewardNote = '';
  if ((state.todayToyPlays || 0) < 4) {
    state.todayToyPlays = (state.todayToyPlays || 0) + 1;
    state.xp = (state.xp || 0) + toy.xp;
    rewardNote = ` (+${toy.xp} XP)`;
  }
  saveState();
  renderGamificationBar();
  showToast(`${toy.emoji} Main ${toy.name} bareng ${name}! +${toy.mood}% ❤️${rewardNote}`);
}

function renderAudioStudioModal() {
  const activeMusicId = getMusicTrack();
  const activeNatureId = getNatureTrack();
  const mVolPct = Math.round(getAmbientVolume() * 100);
  const nVolPct = Math.round(getNatureVolume() * 100);
  els.inputAmbientVol.value = String(mVolPct);
  els.ambientVolVal.textContent = `${mVolPct}%`;
  els.inputNatureVol.value = String(nVolPct);
  els.natureVolVal.textContent = `${nVolPct}%`;

  const mTrack = MUSIC_BY_ID[activeMusicId] || MUSIC_TRACKS[0];
  const nTrack = NATURE_BY_ID[activeNatureId] || NATURE_TRACKS[0];
  els.ambientQuickIcon.textContent =
    activeMusicId !== 'off' ? mTrack.emoji : activeNatureId !== 'off' ? nTrack.emoji : '🎵';
  els.weatherLayer.setAttribute('data-weather', nTrack.weather || (activeMusicId === 'lofi-rain' ? 'rain' : 'off'));

  els.audioTrackList.innerHTML = '';
  for (const tr of MUSIC_TRACKS) {
    const isPlaying = activeMusicId === tr.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `audio-track-btn${isPlaying ? ' is-playing' : ''}`;
    btn.innerHTML =
      `<div class="at-left"><span class="at-em">${tr.emoji}</span><div><strong>${tr.name}</strong><span>${tr.desc}</span></div></div>` +
      `<span class="at-state">${isPlaying ? (tr.id === 'off' ? 'Mati' : '▶ Diputar') : 'Putar'}</span>`;
    btn.addEventListener('click', () => {
      unlockAudio();
      const next = setMusicTrack(tr.id);
      renderAudioStudioModal();
      showToast(next === 'off' ? '🔇 Musik latar dimatikan.' : `${tr.emoji} Musik "${tr.name}" aktif!`);
    });
    els.audioTrackList.appendChild(btn);
  }

  els.natureTrackList.innerHTML = '';
  for (const tr of NATURE_TRACKS) {
    const isPlaying = activeNatureId === tr.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `audio-track-btn${isPlaying ? ' is-playing' : ''}`;
    btn.innerHTML =
      `<div class="at-left"><span class="at-em">${tr.emoji}</span><div><strong>${tr.name}</strong><span>${tr.desc}</span></div></div>` +
      `<span class="at-state">${isPlaying ? (tr.id === 'off' ? 'Mati' : '▶ Diputar') : 'Campur'}</span>`;
    btn.addEventListener('click', () => {
      unlockAudio();
      const next = setNatureTrack(tr.id);
      renderAudioStudioModal();
      showToast(next === 'off' ? '🔇 Suara alam dimatikan.' : `${tr.emoji} Layer alam "${tr.name}" aktif!`);
    });
    els.natureTrackList.appendChild(btn);
  }
}

function showOnboardingStep(step) {
  obStep = step;
  els.obStep1.hidden = step !== 1;
  els.obStep2.hidden = step !== 2;
  els.obStep3.hidden = step !== 3;
  for (const dot of els.onboardingModal.querySelectorAll('[data-ob-dot]')) {
    dot.classList.toggle('is-active', Number(dot.getAttribute('data-ob-dot')) === step);
  }
}

function openOnboardingModal() {
  els.obCatName.value = state.catName || 'Mochi';
  els.obCoatRow.innerHTML = '';
  for (const id of PALETTE_IDS) {
    const p = PALETTES[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-coat-btn';
    btn.style.width = '30px';
    btn.style.height = '30px';
    btn.style.background = p.colors.B || '#e88b42';
    btn.setAttribute('aria-pressed', String(state.coat === id));
    btn.title = p.name;
    btn.addEventListener('click', () => {
      state.coat = id;
      catEngine.setCoat(id);
      roomCatEngine.setCoat(id);
      obCatEngine.setCoat(id);
      obCatEngine.triggerTemporaryPose('paw', 1100);
      obCatEngine.spawnParticles('heart', 5);
      saveState();
      openOnboardingModal();
    });
    els.obCoatRow.appendChild(btn);
  }
  for (const b of els.obTargetGrid.querySelectorAll('[data-ob-target]')) {
    b.classList.toggle('is-selected', Number(b.getAttribute('data-ob-target')) === state.targetMl);
  }
  renderThemePickers();
  showOnboardingStep(1);
  els.onboardingModal.hidden = false;
}

async function syncPendingWidgetDrinks() {
  if (!isNativeAndroid()) return;
  const addedMl = await consumePendingNativeWidgetDrinks();
  if (addedMl > 0) {
    logDrink(addedMl, { label: 'Dari Widget HP', drinkTypeId: 'water' });
  }
}

function renderAll() {
  renderHeaderAndDate();
  renderGamificationBar();
  renderMiniCoatDots();
  renderDueBanner();
  renderTracker();
  renderBottles();
  renderHistory();
  renderSchedules();
  renderStats();
  renderCatSettings();
  renderV4Settings();
  renderV6Sections();
  renderV7Sections();
  renderV8Sections();
  updateNotifUI();
  updateCountdownAndMood();
  if (isNativeAndroid()) {
    syncNativeWidget({
      consumedMl: getTodayConsumed(),
      targetMl: state.targetMl,
      catName: state.catName || 'Mochi',
      streak: state.streak || 0,
      theme: state.theme || 'aqua',
    });
  }
}

/* ------------------------------------------------------------------ */
/* v7.0.0 — Cat Garden, World Postcards, Runner, Photo Booth, Trio     */
/* ------------------------------------------------------------------ */

let boothBgSrc = BOOTH_BACKGROUNDS[0].src;
let boothPose = 'purr';
let boothBadge = 'MeowMinum Studio';
let latestBoothCanvas = null;

function renderV7Sections() {
  // 1. Trio Cat Family (3rd Cat!)
  const has2 = Boolean(state.secondCat?.adopted);
  const has3 = has2 && Boolean(state.thirdCat?.adopted);
  els.catPedestal.classList.toggle('has-three-cats', has3);
  els.catPedestal.classList.toggle('has-two-cats', has2 && !has3);
  els.catCanvas3.hidden = !has3;
  els.roomCatCanvas3.hidden = !has3;
  if (has3) {
    catEngine3.setCoat(state.thirdCat.coat || 'calico');
    roomCatEngine3.setCoat(state.thirdCat.coat || 'calico');
  }
  els.cat3StatusChip.textContent = has3 ? 'Aktif ✓' : `${THIRD_CAT_COST} 🪙`;
  els.cat3StatusChip.className = `status-chip ${has3 ? 'is-ok' : 'is-warn'}`;
  els.thirdCatLocked.hidden = has3;
  els.thirdCatConfig.hidden = !has3;
  els.btnAdoptCat3.disabled = (state.coins || 0) < THIRD_CAT_COST;

  if (has3) {
    els.inputCat3Name.value = state.thirdCat.name || 'Yuki';
    els.coat3Grid.innerHTML = '';
    for (const id of PALETTE_IDS) {
      const p = PALETTES[id];
      const base = p.colors.B || '#f7ebd9';
      const accent = p.colors.M || p.colors.W || '#ffffff';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coat-btn';
      btn.setAttribute('aria-pressed', String(state.thirdCat.coat === id));
      btn.innerHTML = `<span class="coat-dots" aria-hidden="true"><i style="background:${base}"></i><i style="background:${accent}"></i></span><span>${p.name}</span>`;
      btn.addEventListener('click', () => {
        state.thirdCat.coat = id;
        catEngine3.setCoat(id);
        roomCatEngine3.setCoat(id);
        saveState();
        renderV7Sections();
        showToast(`Warna ${state.thirdCat.name || 'Yuki'}: ${p.name}! 🐾`);
      });
      els.coat3Grid.appendChild(btn);
    }
  }

  // 2. Room Summary Card (Garden)
  const drops = state.waterDrops || 0;
  const activePlant = GARDEN_PLANT_BY_ID[state.garden?.plantId] || GARDEN_PLANTS[0];
  els.gardenCardSub.textContent = `${drops} tetes siram • ${activePlant.name}`;

  // 3. Smart Hydration Coach
  const coach = computeSmartCoach({
    weekDays: buildLast7Days(),
    drinksToday: state.drinks,
    targetMl: state.targetMl,
  });
  els.coachGradeBadge.textContent = coach.grade;
  els.coachPeakLbl.textContent = `Jam paling aktif: ${coach.peakLabel}`;
  els.coachTipText.textContent = `${coach.tip} (Rata-rata 7 hari: ${coach.avgPct}%)`;
}

function renderGardenModal() {
  const g = state.garden || { plantId: 'sakura-mini', watered: 0, harvested: 0 };
  const plant = GARDEN_PLANT_BY_ID[g.plantId] || GARDEN_PLANTS[0];
  const drops = state.waterDrops || 0;
  const watered = Math.min(plant.needWaters, g.watered || 0);
  const pct = Math.round((watered / plant.needWaters) * 100);
  const ready = watered >= plant.needWaters;
  const stageIdx = ready
    ? 3
    : Math.min(2, Math.floor((watered / plant.needWaters) * 3));

  els.gardenDropsBadge.textContent = `💧 ${drops}`;
  els.gardenStageEmoji.textContent = plant.stages[stageIdx];
  els.gardenPlantName.textContent = `${plant.name}${ready ? ' — Mekar Penuh!' : ''}`;
  els.gardenProgFill.style.width = `${pct}%`;
  els.gardenProgLbl.textContent = ready
    ? `Siap panen! Hadiah +${plant.rewardCoins} 🪙 & +${plant.rewardXp} XP!`
    : `${watered} / ${plant.needWaters} kali siram`;
  els.gardenHarvestCount.textContent = `${g.harvested || 0} panen`;

  els.btnWaterPlant.hidden = ready;
  els.btnWaterPlant.disabled = drops <= 0;
  els.btnHarvestPlant.hidden = !ready;

  els.gardenSeedGrid.innerHTML = '';
  for (const p of GARDEN_PLANTS) {
    const isSel = p.id === plant.id;
    const card = document.createElement('div');
    card.className = `shop-item${isSel ? ' is-equipped' : ''}`;
    card.innerHTML =
      `<div class="shop-item-head"><span class="shop-item-emoji">${p.stages[3]}</span>` +
      `<div><div class="shop-item-name">${p.name}</div><div class="shop-item-desc">${p.needWaters}x siram • +${p.rewardCoins} 🪙</div></div></div>`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-sm btn-full ${isSel ? 'btn-soft' : 'btn-primary'}`;
    btn.textContent = isSel ? '✓ Sedang Ditanam' : '🌱 Tanam Bibit';
    btn.disabled = isSel;
    btn.addEventListener('click', () => {
      state.garden = { ...g, plantId: p.id, watered: 0 };
      saveState();
      renderGardenModal();
      renderV7Sections();
      showToast(`🌱 Bibit ${p.name} mulai ditanam! Minum air buat nyiram ya!`);
    });
    card.appendChild(btn);
    els.gardenSeedGrid.appendChild(card);
  }
}

async function refreshBoothPreview() {
  const cats = [{ name: state.catName || 'Mochi', coat: state.coat || 'ginger', equipped: state.equipped || {} }];
  if (state.secondCat?.adopted) {
    cats.push({ name: state.secondCat.name || 'Neko', coat: state.secondCat.coat || 'sakura', equipped: {} });
  }
  if (state.secondCat?.adopted && state.thirdCat?.adopted) {
    cats.push({ name: state.thirdCat.name || 'Yuki', coat: state.thirdCat.coat || 'calico', equipped: {} });
  }
  latestBoothCanvas = await renderPhotoBoothCanvas({
    bgSrc: boothBgSrc,
    caption: els.inputBoothCaption.value.trim() || 'Jangan lupa minum air cuy! 💧',
    badge: boothBadge,
    pose: boothPose,
    cats,
  });
  els.boothPreviewImg.src = latestBoothCanvas.toDataURL('image/png');
}

function openPhotoBoothModal({ bgSrc = null, caption = null, badge = 'MeowMinum Studio' } = {}) {
  boothBgSrc = bgSrc || THEME_BACKDROPS[state.theme] || BOOTH_BACKGROUNDS[0].src;
  boothBadge = badge;
  if (caption) els.inputBoothCaption.value = caption;

  els.boothBgRow.innerHTML = '';
  for (const bg of BOOTH_BACKGROUNDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dtype-chip';
    btn.setAttribute('aria-pressed', String(boothBgSrc === bg.src));
    btn.textContent = bg.label;
    btn.addEventListener('click', () => {
      boothBgSrc = bg.src;
      boothBadge = `MeowMinum • ${bg.label}`;
      openPhotoBoothModal({ bgSrc: bg.src, caption: els.inputBoothCaption.value, badge: boothBadge });
    });
    els.boothBgRow.appendChild(btn);
  }

  els.boothCaptionRow.innerHTML = '';
  for (const cap of BOOTH_CAPTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dtype-chip';
    btn.textContent = cap;
    btn.addEventListener('click', () => {
      els.inputBoothCaption.value = cap;
      refreshBoothPreview();
    });
    els.boothCaptionRow.appendChild(btn);
  }

  for (const b of els.boothPoseRow.querySelectorAll('[data-booth-pose]')) {
    b.classList.toggle('is-active', b.getAttribute('data-booth-pose') === boothPose);
  }

  els.boothModal.hidden = false;
  refreshBoothPreview();
}

function handleRunnerEnd(finalScore) {
  state.todayGames = (state.todayGames || 0) + 1;
  state.bestRunnerScore = Math.max(state.bestRunnerScore || 0, finalScore);
  if (state.runnerRewardDate !== state.todayKey) {
    state.runnerRewardDate = state.todayKey;
    state.runnerRewardRuns = 0;
  }

  let rewardMsg = 'Batas bonus koin Runner 3x/hari sudah penuh — gas pecahkan rekormu!';
  if (state.runnerRewardRuns < 3 && finalScore > 0) {
    state.runnerRewardRuns++;
    const coins = Math.min(35, Math.max(6, Math.round(finalScore * 0.45)));
    const xp = Math.min(40, Math.max(10, Math.round(finalScore * 0.5)));
    state.coins = (state.coins || 0) + coins;
    state.xp = (state.xp || 0) + xp;
    state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 10);
    rewardMsg = `Kamu dapat +${coins} 🪙 & +${xp} XP! (Rekor Runner: ${state.bestRunnerScore})`;
    showToast(`🏃 Meow Runner skor ${finalScore}! +${coins} 🪙 & +${xp} XP!`);
  }
  saveState();
  renderAll();
  els.runnerOverlayTitle.textContent = `Selesai! Skor: ${finalScore} 🏃`;
  els.runnerOverlayDesc.textContent = rewardMsg;
  els.btnRunnerStart.textContent = '↻ Lari Lagi!';
  els.runnerOverlay.hidden = false;
}

/* ------------------------------------------------------------------ */
/* v8.0.0 — Room Furniture, Live Free-Tap/Drag Laser, Flappy, KTP, DND */
/* ------------------------------------------------------------------ */

let latestIdCardCanvas = null;

function renderV8Sections() {
  // 1. Render equipped Room Furniture SVGs live inside Kamar Kucing
  els.roomFurnitureLayer.innerHTML = renderRoomFurnitureSvg(state.roomFurniture || []);

  // 2. Sultan Rank subtitle on KTP Kucing banner
  const lvInfo = getLevelInfo(state.xp);
  const lifeLiters = Math.max(state.lifetimeMl || 0, getTodayConsumed()) / 1000;
  els.idcardRankSub.textContent = `${getSultanRank(lvInfo.level, lifeLiters)} • Tap buat lihat & share!`;

  // 3. Do-Not-Disturb (Sleep Hours) controls
  els.toggleDnd.checked = Boolean(state.dndEnabled);
  els.dndTimeRow.hidden = !state.dndEnabled;
  els.inputDndStart.value = state.dndStart || '22:00';
  els.inputDndEnd.value = state.dndEnd || '06:00';
}

function openCatIdCardModal() {
  const lvInfo = getLevelInfo(state.xp);
  const lifeLiters = Math.max(state.lifetimeMl || 0, getTodayConsumed()) / 1000;
  const pObj = PERSONALITIES.find((p) => p.id === state.personality) || PERSONALITIES[0];
  const catCount = 1 + (state.secondCat?.adopted ? 1 : 0) + (state.secondCat?.adopted && state.thirdCat?.adopted ? 1 : 0);
  const codeSeed = String(Math.abs((state.catName || 'Mochi').charCodeAt(0) * 137 + (state.totalDrinksEver || 1) * 19) % 9000 + 1000);
  latestIdCardCanvas = renderCatIdCardCanvas({
    catName: state.catName || 'Mochi',
    coat: state.coat || 'ginger',
    equipped: state.equipped || {},
    level: lvInfo.level,
    rankTitle: getSultanRank(lvInfo.level, lifeLiters),
    personalityName: pObj.name,
    lifetimeLiters: lifeLiters,
    streak: Math.max(state.bestStreak || 0, state.streak || 0),
    adoptedDate: state.adoptedAt || state.todayKey,
    catCount,
    idNumber: `MM-2026-${codeSeed}`,
  });
  els.idcardPreviewImg.src = latestIdCardCanvas.toDataURL('image/png');
  els.idcardModal.hidden = false;
}

function handleFlappyEnd(finalScore) {
  state.todayGames = (state.todayGames || 0) + 1;
  state.bestFlappyScore = Math.max(state.bestFlappyScore || 0, finalScore);
  if (state.flappyRewardDate !== state.todayKey) {
    state.flappyRewardDate = state.todayKey;
    state.flappyRewardRuns = 0;
  }

  let rewardMsg = 'Batas bonus koin Flappy 3x/hari penuh — tetap seru buat pecahin rekor!';
  if (state.flappyRewardRuns < 3 && finalScore > 0) {
    state.flappyRewardRuns++;
    const coins = Math.min(35, Math.max(6, finalScore * 2));
    const xp = Math.min(40, Math.max(10, finalScore * 3));
    state.coins = (state.coins || 0) + coins;
    state.xp = (state.xp || 0) + xp;
    state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 10);
    rewardMsg = `Kamu dapat +${coins} 🪙 & +${xp} XP! (Rekor Flappy: ${state.bestFlappyScore})`;
    showToast(`🪽 Flappy Meow skor ${finalScore}! +${coins} 🪙 & +${xp} XP!`);
  }
  saveState();
  renderAll();
  els.flappyOverlayTitle.textContent = `Selesai! Skor: ${finalScore} 🪽`;
  els.flappyOverlayDesc.textContent = rewardMsg;
  els.btnFlappyStart.textContent = '↻ Terbang Lagi!';
  els.flappyOverlay.hidden = false;
}

function tossYarnToOffset(targetX) {
  unlockAudio();
  clearRoomAnimation();
  const clampedX = Math.max(-105, Math.min(105, targetX));
  const dir = clampedX >= 0 ? 1 : -1;
  const ball = document.createElement('div');
  ball.className = 'room-toy-prop';
  ball.textContent = '🧶';
  ball.style.transform = `translate(${-dir * 20}px, -60px) rotate(0deg)`;
  els.roomFxLayer.appendChild(ball);

  if (state.soundEnabled) playPop();
  roomCatEngine.triggerTemporaryPose('paw', 1700);
  els.roomSpeech.textContent = `Wushh! ${state.catName || 'Mochi'} lari ngejar bola benang! 🧶`;

  scheduleRoomStep(35, () => {
    ball.style.transform = `translate(${clampedX}px, 0px) rotate(${dir * 320}deg)`;
    els.roomActor1.style.transform = `translate(${Math.round(clampedX * 0.82)}px, -6px) scaleX(${dir})`;
  });
  scheduleRoomStep(720, () => {
    roomCatEngine.spawnParticles('star', 6);
    roomCatEngine.triggerTemporaryPose('purr', 1200);
    if (state.soundEnabled) playMeow('happy');
  });
  scheduleRoomStep(1550, () => {
    ball.style.opacity = '0';
    els.roomActor1.style.transform = 'translate(0px, 0px) scaleX(1)';
  });
  scheduleRoomStep(1950, () => ball.remove());
}

/* ------------------------------------------------------------------ */
/* Custom Themed Time Picker Modal                                     */
/* ------------------------------------------------------------------ */

function syncTimePickerDisplay() {
  const hh = String((tpHour + 24) % 24).padStart(2, '0');
  const mm = String((tpMin + 60) % 60).padStart(2, '0');
  els.tpHourVal.textContent = hh;
  els.tpMinVal.textContent = mm;
  for (const chip of els.tpMinChips.querySelectorAll('[data-set-min]')) {
    chip.classList.toggle('is-active', Number(chip.getAttribute('data-set-min')) === tpMin);
  }
}

function openTimePicker() {
  const [h, m] = String(els.inputSchedTime.value || '09:00').split(':').map(Number);
  tpHour = Number.isFinite(h) ? h : 9;
  tpMin = Number.isFinite(m) ? m : 0;
  syncTimePickerDisplay();
  els.timeModal.hidden = false;
}

function closeTimePicker() {
  els.timeModal.hidden = true;
}

function applyPickedTime() {
  const hh = String((tpHour + 24) % 24).padStart(2, '0');
  const mm = String((tpMin + 60) % 60).padStart(2, '0');
  const val = `${hh}:${mm}`;
  els.inputSchedTime.value = val;
  els.schedTimeDisplay.textContent = val;
  closeTimePicker();
}

els.btnOpenTimePicker.addEventListener('click', openTimePicker);
els.btnCloseTimeModal.addEventListener('click', closeTimePicker);
els.btnTimeCancel.addEventListener('click', closeTimePicker);
els.btnTimeApply.addEventListener('click', applyPickedTime);
els.timeModal.addEventListener('click', (e) => {
  if (e.target === els.timeModal) closeTimePicker();
});
els.tpHourUp.addEventListener('click', () => {
  tpHour = (tpHour + 1) % 24;
  syncTimePickerDisplay();
});
els.tpHourDown.addEventListener('click', () => {
  tpHour = (tpHour + 23) % 24;
  syncTimePickerDisplay();
});
els.tpMinUp.addEventListener('click', () => {
  tpMin = (tpMin + 5) % 60;
  syncTimePickerDisplay();
});
els.tpMinDown.addEventListener('click', () => {
  tpMin = (tpMin + 55) % 60;
  syncTimePickerDisplay();
});
els.tpMinPlus1.addEventListener('click', () => {
  tpMin = (tpMin + 1) % 60;
  syncTimePickerDisplay();
});
els.tpMinChips.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-set-min]');
  if (!chip) return;
  tpMin = Number(chip.getAttribute('data-set-min')) || 0;
  syncTimePickerDisplay();
});
els.tpPresetGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-preset-time]');
  if (!btn) return;
  const [h, m] = btn.getAttribute('data-preset-time').split(':').map(Number);
  tpHour = h;
  tpMin = m;
  applyPickedTime();
});

// Quick Theme Modal & Quick Target Jump
els.btnThemeQuick.addEventListener('click', () => {
  renderThemePickers();
  els.themeModal.hidden = false;
});
els.btnCloseThemeModal.addEventListener('click', () => {
  els.themeModal.hidden = true;
});
els.themeModal.addEventListener('click', (e) => {
  if (e.target === els.themeModal) els.themeModal.hidden = true;
});
els.btnQuickTarget.addEventListener('click', () => {
  chooserForceOpen = !chooserForceOpen;
  renderTracker();
});

els.btnToggleChooserDone.addEventListener('click', () => {
  chooserForceOpen = false;
  renderTracker();
});

els.homeTargetGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pick-target]');
  if (!btn) return;
  const val = Number(btn.getAttribute('data-pick-target'));
  if (!val) return;
  state.targetMl = val;
  state.targetPickedDate = state.todayKey;
  chooserForceOpen = false;
  syncTodayHistoryRecord();
  saveState();
  const liters = (val / 1000).toFixed(1).replace('.', ',');
  showToast(`🎯 Target hari ini disetel ke ${liters} L (${formatNumber(val)} ml)!`);
  renderAll();
});

els.btnOpenRaiseTarget.addEventListener('click', () => openRaiseTargetModal(null));
els.btnCloseRaiseModal.addEventListener('click', closeRaiseTargetModal);
els.btnRaiseEnough.addEventListener('click', closeRaiseTargetModal);
els.raiseTargetModal.addEventListener('click', (e) => {
  if (e.target === els.raiseTargetModal) closeRaiseTargetModal();
});
els.raiseOptions.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-raise-ml]');
  if (!btn) return;
  const delta = Number(btn.getAttribute('data-raise-ml')) || 250;
  const nextTarget = Math.min(6000, Math.max(getTodayConsumed(), state.targetMl) + delta);
  const queued = pendingDrinkAfterRaise;
  state.targetMl = nextTarget;
  state.targetPickedDate = state.todayKey;
  syncTodayHistoryRecord();
  saveState();
  closeRaiseTargetModal();
  showToast(`🎯 Target hari ini dinaikkan ke ${formatNumber(nextTarget)} ml!`);
  renderAll();
  if (queued && queued.ml > 0) {
    setTimeout(() => logDrink(queued.ml, { label: queued.label }), 180);
  }
});
els.inputTargetRange.addEventListener('input', () => {
  const val = Number(els.inputTargetRange.value);
  updateTargetPreview(val);
  state.targetMl = val;
  saveState();
  renderTracker();
  for (const btn of els.targetPresets.querySelectorAll('.preset-btn')) {
    btn.classList.toggle('is-selected', Number(btn.getAttribute('data-target')) === state.targetMl);
  }
});
els.btnTargetMinus.addEventListener('click', () => {
  const val = Math.max(500, (Number(els.inputTargetMl.value) || 2000) - 100);
  state.targetMl = val;
  saveState();
  renderAll();
});
els.btnTargetPlus.addEventListener('click', () => {
  const val = Math.min(6000, (Number(els.inputTargetMl.value) || 2000) + 100);
  state.targetMl = val;
  saveState();
  renderAll();
});

/* ------------------------------------------------------------------ */
/* Tabs & Event Listeners                                              */
/* ------------------------------------------------------------------ */

function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.getAttribute('data-tab-panel') === tabName);
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const active = btn.getAttribute('data-tab') === tabName;
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    unlockAudio();
    switchTab(btn.getAttribute('data-tab'));
  });
});

// Per-Cat Rapid-Tap Purr Combo Tracker (100% independent per cat!)
const catComboMap = new WeakMap();
function registerCatCombo(canvasEl, engine) {
  if (!canvasEl) return 1;
  const now = Date.now();
  const prev = catComboMap.get(canvasEl) || { count: 0, lastAt: 0 };
  const count = now - prev.lastAt < 1300 ? prev.count + 1 : 1;
  catComboMap.set(canvasEl, { count, lastAt: now });
  if (count >= 3 && canvasEl.parentElement) {
    const badge = document.createElement('div');
    badge.className = 'purr-combo-badge';
    badge.textContent = count >= 5 ? `✨ SUPER PURR x${count}!` : `❤️ Purr x${count}!`;
    canvasEl.parentElement.appendChild(badge);
    setTimeout(() => badge.remove(), 1050);
    if (count % 5 === 0) {
      engine.spawnParticles('star', 8);
      if (state.soundEnabled) playBubble();
    }
  }
  return count;
}

// Pet Cat 1 (ONLY moves Cat 1!)
function handlePetCat(targetCanvas = els.catCanvas, targetEngine = catEngine) {
  unlockAudio();
  bounceSingleCanvas(targetCanvas);
  registerCatCombo(targetCanvas, targetEngine);
  targetEngine.triggerTemporaryPose('purr', 1700);
  targetEngine.spawnParticles('heart', 6);
  if (state.soundEnabled) playMeow('pet');
  if (state.vibrateEnabled) vibrate([40]);
  state.petCount = (state.petCount || 0) + 1;
  state.todayPets = (state.todayPets || 0) + 1;
  state.moodEnergy = Math.min(100, (state.moodEnergy || 80) + 5);
  let bonusTxt = '';
  if (state.lastPetCoinDate !== state.todayKey) {
    state.lastPetCoinDate = state.todayKey;
    state.coins = (state.coins || 0) + 3;
    bonusTxt = ' (+3 🪙 bonus elus harian!)';
    showToast('🐾 +3 🪙 Koin bonus elus hari ini!');
  }
  saveState();
  checkAndUnlockBadges();
  renderGamificationBar();
  const name = state.catName || 'Mochi';
  const line = getPersonalityLine(state.personality, 'pet', { name });
  setTemporarySpeech(line + bonusTxt, 3400);
}

// v6.0.0 Studio Audio Mixer, Hero Quick Drink, Room Nav, Profil Sub-Tabs, Photo Diary & Onboarding
els.btnAudioStudio.addEventListener('click', () => {
  unlockAudio();
  renderAudioStudioModal();
  els.audioModal.hidden = false;
});
els.btnCloseAudioModal.addEventListener('click', () => { els.audioModal.hidden = true; });
els.audioModal.addEventListener('click', (e) => {
  if (e.target === els.audioModal) els.audioModal.hidden = true;
});
els.inputAmbientVol.addEventListener('input', () => {
  const v = Math.max(0.1, Math.min(1, Number(els.inputAmbientVol.value) / 100));
  state.ambientVolume = v;
  setAmbientVolume(v);
  els.ambientVolVal.textContent = `${Math.round(v * 100)}%`;
  saveState();
});
els.inputNatureVol.addEventListener('input', () => {
  const v = Math.max(0.1, Math.min(1, Number(els.inputNatureVol.value) / 100));
  state.natureVolume = v;
  setNatureVolume(v);
  els.natureVolVal.textContent = `${Math.round(v * 100)}%`;
  saveState();
});

// Interactive Liquid Water Orb tap -> Slosh + Bubble Splash!
els.ringWrap.addEventListener('click', () => {
  unlockAudio();
  els.ringWrap.classList.remove('is-splashing');
  void els.ringWrap.offsetWidth;
  els.ringWrap.classList.add('is-splashing');
  if (state.soundEnabled) playBubble();
  if (state.vibrateEnabled) vibrate([25]);
  launchWaterSplash(14);
});

// Interactive Live Onboarding Pixel Cat tap
els.obCatCanvas.addEventListener('click', () => {
  unlockAudio();
  bounceSingleCanvas(els.obCatCanvas);
  obCatEngine.triggerTemporaryPose('purr', 1500);
  obCatEngine.spawnParticles('heart', 6);
  if (state.soundEnabled) playMeow('pet');
});

els.btnHomeGotoRoom.addEventListener('click', () => {
  unlockAudio();
  switchTab('room');
});

els.btnHeroQuickDrink.addEventListener('click', () => {
  const favBottle = state.bottles.find((b) => b.featured) || state.bottles[1] || state.bottles[0] || { ml: 250, name: 'Gelas' };
  logDrink(favBottle.ml, { label: favBottle.name });
});

els.roomCatCanvas.addEventListener('click', () => {
  handlePetCat(els.roomCatCanvas, roomCatEngine);
  els.roomSpeech.textContent = `Purrrr~ ${state.catName || 'Mochi'} suka banget dielus di kamar! 💙`;
});
els.roomCatCanvas2.addEventListener('click', () => {
  handlePetCat2(els.roomCatCanvas2, roomCatEngine2);
  els.roomSpeech.textContent = `Nyaa~ ${state.secondCat?.name || 'Neko'} ikut manja di kamar! 🐾`;
});

// Profil Sub-Tab Switcher (Statistik vs Pengaturan)
els.profileSubTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-profile-pane]');
  if (!btn) return;
  const pane = btn.getAttribute('data-profile-pane');
  for (const b of els.profileSubTabs.querySelectorAll('[data-profile-pane]')) {
    b.classList.toggle('is-active', b === btn);
  }
  els.profilePaneStats.hidden = pane !== 'stats';
  els.profilePaneSettings.hidden = pane !== 'settings';
});

// Diary Photo Upload
els.btnDiaryPhoto.addEventListener('click', () => els.inputDiaryPhoto.click());
els.inputDiaryPhoto.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    pendingDiaryPhoto = await compressDiaryPhoto(file, 420);
    els.diaryPhotoImg.src = pendingDiaryPhoto;
    els.diaryPhotoPreview.hidden = false;
    showToast('📷 Foto minuman siap disimpan ke Cat Diary!');
  } catch {
    showToast('Gagal memuat foto — coba pilih foto lain ya cuy.');
  }
});
els.btnClearDiaryPhoto.addEventListener('click', () => {
  pendingDiaryPhoto = null;
  els.diaryPhotoPreview.hidden = true;
});

// 3-Step Onboarding Wizard listeners
els.btnReplayOnboarding.addEventListener('click', openOnboardingModal);
els.btnObNext1.addEventListener('click', () => {
  state.catName = els.obCatName.value.trim() || 'Mochi';
  saveState();
  showOnboardingStep(2);
});
els.btnObBack2.addEventListener('click', () => showOnboardingStep(1));
els.btnObNext2.addEventListener('click', () => showOnboardingStep(3));
els.btnObBack3.addEventListener('click', () => showOnboardingStep(2));
els.obTargetGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ob-target]');
  if (!btn) return;
  const val = Number(btn.getAttribute('data-ob-target')) || 2000;
  state.targetMl = val;
  state.targetPickedDate = state.todayKey;
  saveState();
  for (const b of els.obTargetGrid.querySelectorAll('[data-ob-target]')) {
    b.classList.toggle('is-selected', b === btn);
  }
});
els.btnObFinish.addEventListener('click', () => {
  unlockAudio();
  state.onboardingDone = true;
  state.targetPickedDate = state.todayKey;
  saveState();
  els.onboardingModal.hidden = true;
  if (state.soundEnabled) playLevelUp();
  renderAll();
  showToast(`🎉 Selamat datang! ${state.catName || 'Mochi'} siap nemenin hidrasimu!`);
});

els.btnOpenSnack.addEventListener('click', () => {
  renderSnackModal();
  els.snackModal.hidden = false;
});
els.btnCloseSnackModal.addEventListener('click', () => { els.snackModal.hidden = true; });
els.snackModal.addEventListener('click', (e) => {
  if (e.target === els.snackModal) els.snackModal.hidden = true;
});

els.btnOpenGame.addEventListener('click', () => {
  els.gameSubInfo.textContent = `Rekor terbaik: ${state.bestGameScore || 0} • Geser jari atau tap ◀ ▶`;
  els.gameOverlayTitle.textContent = 'Siap Panen Koin Air?';
  els.gameOverlayDesc.textContent = 'Tangkap 💧 (+2) & ⭐ (+5), hindari 🌶️ (-2) selama 25 detik!';
  els.btnGameStart.textContent = '▶ Mulai Main!';
  els.gameOverlay.hidden = false;
  els.minigameModal.hidden = false;
});
function closeGameModal() {
  waterGame.stop();
  runnerGame.stop();
  flappyGame.stop();
  els.minigameModal.hidden = true;
}
els.btnCloseGameModal.addEventListener('click', closeGameModal);
els.minigameModal.addEventListener('click', (e) => {
  if (e.target === els.minigameModal) closeGameModal();
});
els.btnGameStart.addEventListener('click', () => {
  unlockAudio();
  els.gameOverlay.hidden = true;
  waterGame.start({ catCoat: state.coat, catEquipped: state.equipped });
});
els.btnGameLeft.addEventListener('click', () => waterGame.nudge(-1));
els.btnGameRight.addEventListener('click', () => waterGame.nudge(1));

els.btnOpenQuests.addEventListener('click', () => {
  renderQuestsModal();
  els.questsModal.hidden = false;
});
els.btnCloseQuestsModal.addEventListener('click', () => { els.questsModal.hidden = true; });
els.questsModal.addEventListener('click', (e) => {
  if (e.target === els.questsModal) els.questsModal.hidden = true;
});
els.btnClaimCheckin.addEventListener('click', () => {
  ensureTodayRollover();
  if (state.lastCheckInDate === state.todayKey) return;
  unlockAudio();
  const yesterday = getYesterdayKey();
  state.checkInStreak = state.lastCheckInDate === yesterday ? (state.checkInStreak || 0) + 1 : 1;
  state.lastCheckInDate = state.todayKey;
  const dayIdx = ((state.checkInStreak - 1) % 7);
  const reward = CHECKIN_REWARDS[dayIdx] || CHECKIN_REWARDS[0];
  state.coins = (state.coins || 0) + reward.coins;
  state.xp = (state.xp || 0) + reward.xp;
  saveState();
  if (state.soundEnabled) playSnack();
  catEngine.spawnParticles('star', 8);
  renderAll();
  renderQuestsModal();
  showToast(`🎁 Login Hari ke-${dayIdx + 1}! +${reward.coins} 🪙 & +${reward.xp} XP!`);
});

// Schedule Mode Switcher & Interval Generator
els.schedModeTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sched-mode]');
  if (!btn) return;
  const mode = btn.getAttribute('data-sched-mode');
  for (const b of els.schedModeTabs.querySelectorAll('[data-sched-mode]')) {
    b.classList.toggle('is-active', b === btn);
  }
  els.schedManualPane.hidden = mode !== 'manual';
  els.schedIntervalPane.hidden = mode !== 'interval';
  renderV4Settings();
});
[els.inputWakeTime, els.inputSleepTime, els.inputIntervalMin, els.inputIntervalMl].forEach((inp) => {
  inp.addEventListener('input', renderV4Settings);
  inp.addEventListener('change', renderV4Settings);
});
els.btnApplyInterval.addEventListener('click', () => {
  const generated = generateIntervalSchedules({
    wakeTime: els.inputWakeTime.value,
    sleepTime: els.inputSleepTime.value,
    intervalMin: Number(els.inputIntervalMin.value),
    ml: Number(els.inputIntervalMl.value),
  });
  if (!generated.length) {
    showToast('Jam tidur harus lebih malam dari jam bangun.');
    return;
  }
  state.schedules = generated;
  state.scheduleStatus = {};
  activeDue = null;
  saveState();
  scheduleNativeSync();
  renderAll();
  showToast(`⚡ ${generated.length} jadwal otomatis berhasil dibuat & disinkronkan!`);
});

// Weight Calculator
[els.inputWeightKg, els.inputActivity].forEach((inp) => {
  inp.addEventListener('input', () => {
    state.weightKg = Number(els.inputWeightKg.value) || 60;
    state.activityLevel = els.inputActivity.value || 'moderate';
    saveState();
    renderV4Settings();
  });
  inp.addEventListener('change', () => {
    state.weightKg = Number(els.inputWeightKg.value) || 60;
    state.activityLevel = els.inputActivity.value || 'moderate';
    saveState();
    renderV4Settings();
  });
});
els.btnApplyCalc.addEventListener('click', () => {
  const rec = calculateRecommendedMl(state.weightKg, state.activityLevel);
  state.targetMl = rec;
  state.targetPickedDate = state.todayKey;
  syncTodayHistoryRecord();
  saveState();
  renderAll();
  showToast(`🎯 Target harian disesuaikan ke ${formatNumber(rec)} ml!`);
});

// Shop, Stats Calendar, Share Card & Backup/Restore listeners
els.btnOpenShop.addEventListener('click', openShopModal);
els.btnCatOpenShop.addEventListener('click', openShopModal);
els.btnCloseShopModal.addEventListener('click', () => { els.shopModal.hidden = true; });
els.shopModal.addEventListener('click', (e) => {
  if (e.target === els.shopModal) els.shopModal.hidden = true;
});
els.shopTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shop-filter]');
  if (!btn) return;
  shopFilter = btn.getAttribute('data-shop-filter');
  renderShopModal();
});

els.btnCalPrev.addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderStats();
});
els.btnCalNext.addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderStats();
});

els.btnOpenShare.addEventListener('click', openShareModal);
els.btnStatsShare.addEventListener('click', openShareModal);
els.btnCloseShareModal.addEventListener('click', () => { els.shareModal.hidden = true; });
els.shareModal.addEventListener('click', (e) => {
  if (e.target === els.shareModal) els.shareModal.hidden = true;
});
els.btnShareDownload.addEventListener('click', downloadSharePng);
els.btnShareNative.addEventListener('click', shareCardNative);

els.btnExportBackup.addEventListener('click', exportBackupJson);
els.btnImportBackup.addEventListener('click', () => els.inputImportFile.click());
els.inputImportFile.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) importBackupFile(file);
  e.target.value = '';
});

els.catCanvas.addEventListener('click', () => handlePetCat(els.catCanvas, catEngine));
els.catCanvas.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handlePetCat(els.catCanvas, catEngine);
  }
});

// Pet Cat 2 (ONLY moves Cat 2!)
function handlePetCat2(targetCanvas = els.catCanvas2, targetEngine = catEngine2) {
  if (!state.secondCat?.adopted) return;
  unlockAudio();
  bounceSingleCanvas(targetCanvas);
  registerCatCombo(targetCanvas, targetEngine);
  targetEngine.triggerTemporaryPose('purr', 1700);
  targetEngine.spawnParticles('heart', 6);
  if (state.soundEnabled) playMeow('pet', 'kitten');
  if (state.vibrateEnabled) vibrate([35]);
  const name2 = state.secondCat.name || 'Neko';
  setTemporarySpeech(`Nyaa~ ${name2} ikut seneng dielus! 🐾💙`, 3200);
}
els.catCanvas2.addEventListener('click', () => handlePetCat2(els.catCanvas2, catEngine2));
els.catCanvas2.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handlePetCat2(els.catCanvas2, catEngine2);
  }
});

els.btnAdoptCat2.addEventListener('click', () => {
  if (state.secondCat?.adopted) return;
  if ((state.coins || 0) < SECOND_CAT_COST) {
    showToast(`Koin Air belum cukup (butuh ${SECOND_CAT_COST} 🪙).`);
    return;
  }
  unlockAudio();
  state.coins -= SECOND_CAT_COST;
  state.secondCat = { adopted: true, name: 'Neko', coat: state.coat === 'sakura' ? 'matcha' : 'sakura' };
  saveState();
  if (state.soundEnabled) {
    playSnack();
    setTimeout(() => playMeow('happy'), 240);
  }
  catEngine.spawnParticles('heart', 8);
  catEngine2.spawnParticles('star', 8);
  renderAll();
  showToast('🎉 Selamat! Kucing ke-2 resmi tinggal di Beranda!');
});

els.inputCat2Name.addEventListener('input', () => {
  if (!state.secondCat?.adopted) return;
  state.secondCat.name = els.inputCat2Name.value.trim() || 'Neko';
  saveState();
  renderTracker();
});

els.btnRollGacha.addEventListener('click', () => {
  if ((state.coins || 0) < GACHA_COST) {
    showToast(`Koin Air kurang (butuh ${GACHA_COST} 🪙).`);
    return;
  }
  unlockAudio();
  state.coins -= GACHA_COST;
  const result = rollGacha(state.ownedItems || []);
  const { item, isDuplicate, cashback, bonusXp } = result;
  if (!isDuplicate) {
    state.ownedItems.push(item.id);
    state.equipped[item.slot] = item.id;
  } else {
    state.coins += cashback;
  }
  state.xp = (state.xp || 0) + bonusXp;
  saveState();
  checkAndUnlockBadges();
  if (state.soundEnabled) {
    playGacha();
  }
  launchCelebration({ fireworks: true, count: 75 });
  bounceCat();
  catEngine.triggerTemporaryPose('purr', 2400);
  catEngine.spawnParticles('star', 10);
  shopFilter = 'gacha';
  renderAll();
  renderShopModal();
  showToast(
    isDuplicate
      ? `🎲 Dapat duplikat ${item.emoji} ${item.name} → Cashback +${cashback} 🪙 & +${bonusXp} XP!`
      : `✨ [${item.rarity}] Dapat ${item.emoji} ${item.name}! Langsung dipakai!`,
  );
});

els.lifestyleModeGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-quick-mode]');
  if (!btn) return;
  const mode = btn.getAttribute('data-quick-mode');
  const prevMode = state.scheduleMode || 'normal';
  state.scheduleMode = mode;

  if (mode === 'ramadan') {
    state.schedules = RAMADAN_SCHEDULES.map((s) => ({ ...s }));
    state.targetMl = Math.max(2000, state.targetMl);
    showToast('🌙 Mode Puasa 2-4-2 aktif! Jadwal Sahur–Buka–Malam siap!');
  } else if (mode === 'sport') {
    state.schedules = SPORT_SCHEDULES.map((s) => ({ ...s }));
    if (prevMode !== 'sport') {
      state.targetMl = Math.min(4500, state.targetMl + 500);
    }
    showToast(`🏃 Mode Olahraga aktif! Target jadi ${formatNumber(state.targetMl)} ml + 9 jadwal!`);
  } else {
    state.schedules = DEFAULT_SCHEDULES.map((s) => ({ ...s }));
    showToast('☀️ Mode Normal aktif! 6 jadwal harian dikembalikan.');
  }

  state.scheduleStatus = {};
  activeDue = null;
  syncTodayHistoryRecord();
  saveState();
  scheduleNativeSync();
  renderAll();
});

els.gameModeTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-game-tab]');
  if (!btn) return;
  const tab = btn.getAttribute('data-game-tab');
  for (const b of els.gameModeTabs.querySelectorAll('[data-game-tab]')) {
    b.classList.toggle('is-active', b === btn);
  }
  waterGame.stop();
  runnerGame.stop();
  flappyGame.stop();
  els.gameCatcherPane.hidden = tab !== 'catcher';
  els.gameMemoryPane.hidden = tab !== 'memory';
  els.gameRunnerPane.hidden = tab !== 'runner';
  els.gameFlappyPane.hidden = tab !== 'flappy';
  els.gamePianoPane.hidden = tab !== 'piano';
  if (tab === 'memory') renderMemoryGame();
  if (tab === 'piano') meowPiano.render();
  if (tab === 'runner') {
    els.runnerOverlayTitle.textContent = `Meow Runner 🏃 (Rekor: ${state.bestRunnerScore || 0})`;
    els.runnerOverlay.hidden = false;
  }
  if (tab === 'flappy') {
    els.flappyOverlayTitle.textContent = `Flappy Meow 🪽 (Rekor: ${state.bestFlappyScore || 0})`;
    els.flappyOverlay.hidden = false;
  }
});
els.btnMemoryReset.addEventListener('click', resetMemoryGame);
els.btnRunnerStart.addEventListener('click', () => {
  unlockAudio();
  els.runnerOverlay.hidden = true;
  runnerGame.start({ catCoat: state.coat || 'ginger' });
});
els.btnRunnerJump.addEventListener('click', () => {
  unlockAudio();
  runnerGame.jump();
});
els.btnFlappyStart.addEventListener('click', () => {
  unlockAudio();
  els.flappyOverlay.hidden = true;
  flappyGame.start({ catCoat: state.coat || 'ginger' });
});
els.btnFlappyFlap.addEventListener('click', () => {
  unlockAudio();
  flappyGame.flap();
});

// v8.0.0 Listeners: Real-Time Free Cat Room Playground (Tap = Throw Ball, Drag = Live Laser!), KTP Kucing, DND
let roomPointerDown = false;
let roomDragStarted = false;
let roomDownX = 0;
let liveLaserDot = null;

els.roomStageCard.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || e.target.tagName === 'CANVAS') return;
  roomPointerDown = true;
  roomDragStarted = false;
  roomDownX = e.clientX;
});

els.roomStageCard.addEventListener('pointermove', (e) => {
  if (!roomPointerDown) return;
  const rect = els.roomStageCard.getBoundingClientRect();
  const relX = Math.max(-110, Math.min(110, e.clientX - (rect.left + rect.width / 2)));
  const relY = Math.max(-70, Math.min(24, e.clientY - (rect.bottom - 95)));
  if (!roomDragStarted && Math.abs(e.clientX - roomDownX) > 10) {
    roomDragStarted = true;
    clearRoomAnimation();
    liveLaserDot = document.createElement('div');
    liveLaserDot.className = 'room-laser-dot';
    els.roomFxLayer.appendChild(liveLaserDot);
    roomCatEngine.triggerTemporaryPose('paw', 4000);
    els.roomSpeech.textContent = `🔴 ${state.catName || 'Mochi'} lagi fokus ngejar sinar lasermu!`;
  }
  if (roomDragStarted && liveLaserDot) {
    liveLaserDot.style.transition = 'none';
    liveLaserDot.style.transform = `translate(${relX}px, ${relY}px)`;
    const dir = relX >= 0 ? 1 : -1;
    els.roomActor1.style.transform = `translate(${Math.round(relX * 0.78)}px, -5px) scaleX(${dir})`;
  }
});

function finishRoomPointer(e) {
  if (!roomPointerDown) return;
  roomPointerDown = false;
  if (roomDragStarted) {
    roomDragStarted = false;
    if (liveLaserDot) {
      liveLaserDot.remove();
      liveLaserDot = null;
    }
    roomCatEngine.spawnParticles('star', 5);
    scheduleRoomStep(450, () => {
      els.roomActor1.style.transform = 'translate(0px, 0px) scaleX(1)';
    });
  } else if (e && typeof e.clientX === 'number') {
    const rect = els.roomStageCard.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    tossYarnToOffset(relX);
  }
}
els.roomStageCard.addEventListener('pointerup', finishRoomPointer);
els.roomStageCard.addEventListener('pointercancel', finishRoomPointer);

// Gentle autonomous living cat idle inside Kamar Kucing
setInterval(() => {
  const roomPanel = document.getElementById('tab-room');
  if (!roomPanel?.classList.contains('is-active') || roomPointerDown || roomAnimTimers.length > 0) return;
  const candidates = [{ actor: els.roomActor1, engine: roomCatEngine }];
  if (state.secondCat?.adopted) candidates.push({ actor: els.roomActor2, engine: roomCatEngine2 });
  if (state.secondCat?.adopted && state.thirdCat?.adopted) candidates.push({ actor: els.roomActor3, engine: roomCatEngine3 });
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  const dx = Math.round((Math.random() - 0.5) * 44);
  const dir = dx >= 0 ? 1 : -1;
  pick.actor.style.transform = `translate(${dx}px, 0px) scaleX(${dir})`;
  pick.engine.triggerTemporaryPose('paw', 900);
  setTimeout(() => {
    if (roomAnimTimers.length === 0 && !roomPointerDown) {
      pick.actor.style.transform = 'translate(0px, 0px) scaleX(1)';
    }
  }, 2400);
}, 9500);

// Official Cat ID Card ("Kartu KTP Kucing") Modal listeners
els.btnOpenIdCard.addEventListener('click', openCatIdCardModal);
els.btnCloseIdcardModal.addEventListener('click', () => { els.idcardModal.hidden = true; });
els.idcardModal.addEventListener('click', (e) => {
  if (e.target === els.idcardModal) els.idcardModal.hidden = true;
});
els.btnIdcardDownload.addEventListener('click', () => {
  if (!latestIdCardCanvas) return;
  const link = document.createElement('a');
  link.download = `KTP-Kucing-${(state.catName || 'Mochi').replace(/\s+/g, '-')}.png`;
  link.href = latestIdCardCanvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('💾 Kartu KTP Kucing PNG tersimpan!');
});
els.btnIdcardShare.addEventListener('click', async () => {
  if (!latestIdCardCanvas) return;
  try {
    const blob = await new Promise((resolve) => latestIdCardCanvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], `KTP-Kucing-${state.todayKey}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ title: `KTP Resmi ${state.catName || 'Mochi'} — MeowMinum 🪪`, files: [file] });
      showToast('📤 Kartu KTP Kucing dibagikan!');
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  els.btnIdcardDownload.click();
});

// Do-Not-Disturb (Sleep Hours) listeners
els.toggleDnd.addEventListener('change', () => {
  state.dndEnabled = els.toggleDnd.checked;
  saveState();
  scheduleNativeSync();
  renderV8Sections();
  showToast(state.dndEnabled ? `🌙 Mode Jangan Ganggu aktif (${state.dndStart}–${state.dndEnd})` : '☀️ Mode Jangan Ganggu dimatikan.');
});
[els.inputDndStart, els.inputDndEnd].forEach((inp) => {
  inp.addEventListener('change', () => {
    state.dndStart = els.inputDndStart.value || '22:00';
    state.dndEnd = els.inputDndEnd.value || '06:00';
    saveState();
    scheduleNativeSync();
    showToast(`🌙 Jam tidur diperbarui: ${state.dndStart} – ${state.dndEnd}`);
  });
});

// Pet Cat 3 (ONLY moves Cat 3!)
function handlePetCat3(targetCanvas = els.catCanvas3, targetEngine = catEngine3) {
  if (!state.thirdCat?.adopted) return;
  unlockAudio();
  bounceSingleCanvas(targetCanvas);
  registerCatCombo(targetCanvas, targetEngine);
  targetEngine.triggerTemporaryPose('purr', 1700);
  targetEngine.spawnParticles('heart', 6);
  if (state.soundEnabled) playMeow('pet', 'soft');
  if (state.vibrateEnabled) vibrate([35]);
  const n3 = state.thirdCat.name || 'Yuki';
  setTemporarySpeech(`Meong~ ${n3} seneng banget dielus! 🐾✨`, 3200);
}
els.catCanvas3.addEventListener('click', () => handlePetCat3(els.catCanvas3, catEngine3));
els.roomCatCanvas3.addEventListener('click', () => {
  handlePetCat3(els.roomCatCanvas3, roomCatEngine3);
  els.roomSpeech.textContent = `Meong~ ${state.thirdCat?.name || 'Yuki'} ikut ceria di kamar! ✨`;
});

els.btnAdoptCat3.addEventListener('click', () => {
  if (state.thirdCat?.adopted) return;
  if ((state.coins || 0) < THIRD_CAT_COST) {
    showToast(`Koin Air belum cukup (butuh ${THIRD_CAT_COST} 🪙).`);
    return;
  }
  unlockAudio();
  state.coins -= THIRD_CAT_COST;
  state.thirdCat = { adopted: true, name: 'Yuki', coat: 'calico' };
  saveState();
  if (state.soundEnabled) playLevelUp();
  launchCelebration({ fireworks: true, count: 95 });
  renderAll();
  showToast('🎉 Keluarga Trio Kucing resmi lengkap di Beranda & Kamar!');
});
els.inputCat3Name.addEventListener('input', () => {
  if (!state.thirdCat?.adopted) return;
  state.thirdCat.name = els.inputCat3Name.value.trim() || 'Yuki';
  saveState();
  renderTracker();
});

els.toggleLargeText.addEventListener('change', () => {
  state.largeText = els.toggleLargeText.checked;
  saveState();
  renderHeaderAndDate();
  showToast(state.largeText ? '🔎 Mode Teks Nyaman (Besar) aktif!' : 'Mode teks kembali normal.');
});

els.btnOpenGarden.addEventListener('click', () => {
  renderGardenModal();
  els.gardenModal.hidden = false;
});
els.btnCloseGardenModal.addEventListener('click', () => { els.gardenModal.hidden = true; });
els.gardenModal.addEventListener('click', (e) => {
  if (e.target === els.gardenModal) els.gardenModal.hidden = true;
});
els.btnWaterPlant.addEventListener('click', () => {
  if ((state.waterDrops || 0) <= 0) {
    showToast('Air Siram habis — minum air dulu di Beranda buat dapet 💧!');
    return;
  }
  unlockAudio();
  state.waterDrops -= 1;
  state.garden.watered = (state.garden.watered || 0) + 1;
  saveState();
  if (state.soundEnabled) playSip();
  renderGardenModal();
  renderV7Sections();
  showToast('💧 Tanaman berhasil disiram! Makin besar nih~');
});
els.btnHarvestPlant.addEventListener('click', () => {
  const plant = GARDEN_PLANT_BY_ID[state.garden?.plantId] || GARDEN_PLANTS[0];
  if ((state.garden?.watered || 0) < plant.needWaters) return;
  unlockAudio();
  state.coins = (state.coins || 0) + plant.rewardCoins;
  state.xp = (state.xp || 0) + plant.rewardXp;
  state.garden.watered = 0;
  state.garden.harvested = (state.garden.harvested || 0) + 1;
  saveState();
  if (state.soundEnabled) playLevelUp();
  launchCelebration({ fireworks: true, count: 85 });
  renderAll();
  renderGardenModal();
  showToast(`🌸 Panen ${plant.name}! +${plant.rewardCoins} 🪙 & +${plant.rewardXp} XP!`);
});

els.btnOpenBooth.addEventListener('click', () => openPhotoBoothModal());
els.btnCloseBoothModal.addEventListener('click', () => { els.boothModal.hidden = true; });
els.boothModal.addEventListener('click', (e) => {
  if (e.target === els.boothModal) els.boothModal.hidden = true;
});
els.boothPoseRow.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-booth-pose]');
  if (!btn) return;
  boothPose = btn.getAttribute('data-booth-pose') || 'purr';
  for (const b of els.boothPoseRow.querySelectorAll('[data-booth-pose]')) {
    b.classList.toggle('is-active', b === btn);
  }
  refreshBoothPreview();
});
els.inputBoothCaption.addEventListener('input', refreshBoothPreview);
els.btnBoothDownload.addEventListener('click', () => {
  if (!latestBoothCanvas) return;
  const link = document.createElement('a');
  link.download = `MeowMinum-PhotoBooth-${state.todayKey}.png`;
  link.href = latestBoothCanvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('💾 Foto Stiker HD tersimpan!');
});
els.btnBoothShare.addEventListener('click', async () => {
  if (!latestBoothCanvas) return;
  try {
    const blob = await new Promise((resolve) => latestBoothCanvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], `MeowMinum-Photo-${state.todayKey}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ title: 'MeowMinum Cat Photo Booth 📸', files: [file] });
      showToast('📤 Foto berhasil dibagikan!');
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  els.btnBoothDownload.click();
});

els.btnOpenPomodoro.addEventListener('click', () => {
  renderPomodoroUI();
  els.pomodoroModal.hidden = false;
});
els.btnClosePomoModal.addEventListener('click', () => { els.pomodoroModal.hidden = true; });
els.pomodoroModal.addEventListener('click', (e) => {
  if (e.target === els.pomodoroModal) els.pomodoroModal.hidden = true;
});
els.pomoPresets.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pomo-work]');
  if (!btn) return;
  stopPomodoroTimer();
  pomoWorkMin = Number(btn.getAttribute('data-pomo-work')) || 25;
  pomoBreakMin = Number(btn.getAttribute('data-pomo-break')) || 5;
  pomoMode = 'work';
  pomoSecLeft = pomoWorkMin * 60;
  els.pomoDoneBar.hidden = true;
  for (const b of els.pomoPresets.querySelectorAll('[data-pomo-work]')) {
    b.classList.toggle('is-active', b === btn);
  }
  renderPomodoroUI();
});
els.btnPomoToggle.addEventListener('click', togglePomodoro);
els.btnPomoReset.addEventListener('click', () => {
  stopPomodoroTimer();
  pomoMode = 'work';
  pomoSecLeft = pomoWorkMin * 60;
  els.pomoDoneBar.hidden = true;
  renderPomodoroUI();
});
els.btnPomoDrink.addEventListener('click', () => {
  els.pomoDoneBar.hidden = true;
  els.pomodoroModal.hidden = true;
  logDrink(250, { label: 'Selesai Fokus Pomodoro' });
});
els.btnPomoAmbient.addEventListener('click', () => {
  renderAudioStudioModal();
  els.audioModal.hidden = false;
});

els.btnSaveDiary.addEventListener('click', () => {
  ensureTodayRollover();
  const note = els.inputDiaryNote.value.trim();
  const existing = state.diary[state.todayKey];
  const isNewToday = !existing;
  state.diary[state.todayKey] = {
    mood: selectedDiaryMood,
    note,
    photo: pendingDiaryPhoto || existing?.photo || null,
  };
  pendingDiaryPhoto = null;
  els.diaryPhotoPreview.hidden = true;
  if (isNewToday) {
    state.coins = (state.coins || 0) + 10;
    state.xp = (state.xp || 0) + 15;
  }
  saveState();
  renderAll();
  showToast(isNewToday ? '📔 Cat Diary tersimpan! +10 🪙 & +15 XP!' : '📔 Cat Diary hari ini diperbarui!');
});

// Custom flexible stepper (-50 / +50 up to 3000 ml!)
els.btnStepMinus.addEventListener('click', () => {
  state.stepperMl = Math.max(50, (state.stepperMl || 250) - 50);
  saveState();
  els.stepperMlVal.textContent = formatNumber(state.stepperMl);
});

els.btnStepPlus.addEventListener('click', () => {
  state.stepperMl = Math.min(3000, (state.stepperMl || 250) + 50);
  saveState();
  els.stepperMlVal.textContent = formatNumber(state.stepperMl);
});

els.btnStepAdd.addEventListener('click', () => {
  logDrink(state.stepperMl || 250, { label: 'Takaran bebas' });
});

// Bottle Modal listeners
els.btnManageBottles.addEventListener('click', openBottleModal);
els.btnCloseBottleModal.addEventListener('click', closeBottleModal);
els.bottleModal.addEventListener('click', (e) => {
  if (e.target === els.bottleModal) closeBottleModal();
});
els.inputBottleRange.addEventListener('input', () => syncModalVolume(els.inputBottleRange.value));
els.inputBottleMl.addEventListener('input', () => {
  const v = Number(els.inputBottleMl.value);
  if (Number.isFinite(v) && v >= 50 && v <= 3000) {
    els.inputBottleRange.value = String(Math.min(2000, v));
    els.bottleMlPreview.textContent = `${formatNumber(v)} ml`;
  }
});
els.btnModalMlMinus.addEventListener('click', () => syncModalVolume(Number(els.inputBottleMl.value) - 100));
els.btnModalMlPlus.addEventListener('click', () => syncModalVolume(Number(els.inputBottleMl.value) + 100));

els.bottleForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = els.inputBottleName.value.trim() || 'Botol Custom';
  const ml = Math.max(50, Math.min(3000, Number(els.inputBottleMl.value) || 500));
  state.bottles.push({
    id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    kind: selectedVesselKind,
    name,
    ml,
  });
  saveState();
  checkAndUnlockBadges();
  renderBottles();
  renderBottleModalContents();
  renderStats();
  closeBottleModal();
  showToast(`💧 Botol "${name}" (${formatNumber(ml)} ml) ditambahkan!`);
});

els.btnResetBottles.addEventListener('click', () => {
  state.bottles = DEFAULT_BOTTLES.map((b) => ({ ...b }));
  saveState();
  renderBottles();
  renderBottleModalContents();
  showToast('🔄 Daftar botol dikembalikan ke default.');
});

els.btnUndo.addEventListener('click', undoLastDrink);
els.btnTestQuick.addEventListener('click', () => {
  unlockAudio();
  bounceCat();
  catEngine.triggerTemporaryPose('paw', 1700);
  catEngine.spawnParticles('drop', 5);
  playMeow('remind');
  setTemporarySpeech(`Meong! Meooong~ ${state.catName || 'Mochi'} siap ngingetin kamu minum! 💧`, 3200);
});

// Due banner buttons
els.btnDueDrink.addEventListener('click', () => {
  const ml = activeDue ? activeDue.ml : 250;
  logDrink(ml, { fromReminder: true, label: activeDue?.label || 'Jadwal minum' });
});
els.btnDueSnooze.addEventListener('click', () => snoozeActiveDue(10));

// Topbar notif button (jumps straight to Profil > Pengaturan)
els.btnNotifQuick.addEventListener('click', async () => {
  unlockAudio();
  const perm = getNotifPermission();
  if (perm === 'default') {
    await requestNotifPermission();
  } else {
    switchTab('profile');
    els.profilePaneStats.hidden = true;
    els.profilePaneSettings.hidden = false;
    for (const b of els.profileSubTabs.querySelectorAll('[data-profile-pane]')) {
      b.classList.toggle('is-active', b.getAttribute('data-profile-pane') === 'settings');
    }
  }
});

// Schedule Form
els.scheduleForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const time = els.inputSchedTime.value;
  const ml = Math.max(50, Math.min(2000, Number(els.inputSchedMl.value) || 250));
  const label = els.inputSchedLabel.value.trim();
  if (!time) return;

  const duplicate = state.schedules.find((s) => s.time === time);
  if (duplicate) {
    duplicate.ml = ml;
    duplicate.label = label || duplicate.label;
    duplicate.enabled = true;
    showToast(`Jadwal ${time} diperbarui!`);
  } else {
    state.schedules.push({
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time,
      ml,
      label,
      enabled: true,
    });
    showToast(`⏰ Jadwal jam ${time} ditambahkan!`);
  }

  els.inputSchedLabel.value = '';
  saveState();
  scheduleNativeSync();
  renderAll();
});

els.btnSimulateReminder.addEventListener('click', () => {
  unlockAudio();
  switchTab('home');
  triggerReminder(
    {
      id: 'sim-test',
      time: formatTimeHM(new Date()),
      ml: 250,
      label: 'Tes pengingat',
      enabled: true,
    },
    { simulated: true },
  );
});

els.btnResetSchedules.addEventListener('click', () => {
  state.schedules = DEFAULT_SCHEDULES.map((s) => ({ ...s }));
  state.scheduleStatus = {};
  activeDue = null;
  saveState();
  scheduleNativeSync();
  showToast('🔄 Jadwal dikembalikan ke default.');
  renderAll();
});

// Cat name & Target settings
els.inputCatName.addEventListener('input', () => {
  state.catName = els.inputCatName.value.trim() || 'Mochi';
  els.catNameDisplay.textContent = state.catName;
  saveState();
  scheduleNativeSync();
});

els.targetPresets.addEventListener('click', (e) => {
  const btn = e.target.closest('.preset-btn');
  if (!btn) return;
  const val = Number(btn.getAttribute('data-target'));
  if (!val) return;
  state.targetMl = val;
  saveState();
  showToast(`Target harian diubah ke ${formatNumber(val)} ml!`);
  renderAll();
});

els.btnSaveTarget.addEventListener('click', () => {
  const val = Math.max(500, Math.min(6000, Number(els.inputTargetMl.value) || 2000));
  state.targetMl = val;
  saveState();
  showToast(`Target harian disimpan: ${formatNumber(val)} ml!`);
  renderAll();
});

els.toggleSound.addEventListener('change', () => {
  unlockAudio();
  state.soundEnabled = els.toggleSound.checked;
  saveState();
  renderHeaderAndDate();
  scheduleNativeSync();
});

els.toggleVibrate.addEventListener('change', () => {
  state.vibrateEnabled = els.toggleVibrate.checked;
  saveState();
});

els.btnEnableNotif.addEventListener('click', async () => {
  unlockAudio();
  await requestNotifPermission();
});

els.btnExactAlarm.addEventListener('click', async () => {
  await openExactAlarmSettings();
  await refreshNativeDiagnostics();
  await scheduleNativeSync();
});

els.btnTestNotifNow.addEventListener('click', async () => {
  unlockAudio();
  if (getNotifPermission() === 'default') {
    await requestNotifPermission();
  }
  if (isNativeAndroid()) {
    const ok = await sendNativeTestNotification({
      catName: state.catName || 'Mochi',
      delaySeconds: 1,
      soundEnabled: state.soundEnabled,
    });
    showToast(ok ? '🔔 Notif langsung muncul sebentar lagi!' : 'Aktifkan izin notifikasi dulu ya cuy 🔔');
    return;
  }
  if (state.soundEnabled) playMeow('remind');
  if (state.vibrateEnabled) vibrate([160, 80, 160]);
  const sent = await sendWebNotification(
    'Meong! Tes Pengingat Minum 💧',
    `${state.catName || 'Mochi'} lagi ngecek notifikasi nih — berhasil cuy!`,
    { ml: 250, tag: 'meowminum-test-now' },
  );
  showToast(sent ? '🔔 Notifikasi tes terkirim + Meong!' : '🐾 Meong bunyi! Izinkan notifikasi untuk pop-up HP.');
});

els.btnTestNotif.addEventListener('click', async () => {
  unlockAudio();
  if (getNotifPermission() === 'default') {
    await requestNotifPermission();
  }
  if (isNativeAndroid()) {
    const ok = await sendNativeTestNotification({
      catName: state.catName || 'Mochi',
      delaySeconds: 5,
      soundEnabled: state.soundEnabled,
    });
    showToast(
      ok
        ? '⏰ Notif akan muncul 5 detik lagi! Tekan Home / kunci layar sekarang cuy!'
        : 'Aktifkan izin notifikasi dulu ya cuy 🔔',
    );
    return;
  }
  showToast('⏰ Tes notif 5 detik dimulai...');
  setTimeout(async () => {
    if (state.soundEnabled) playMeow('remind');
    await sendWebNotification(
      'Meong! Tes Background Minum 💧',
      `${state.catName || 'Mochi'} ngingetin: yuk minum 250 ml cuy!`,
      { ml: 250, tag: 'meowminum-test-5s' },
    );
  }, 5000);
});

/* ------------------------------------------------------------------ */
/* PWA Install Prompt & Service Worker                                 */
/* ------------------------------------------------------------------ */

function isStandaloneMode() {
  return (
    isNativeAndroid() ||
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosSafari() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
}

function updateInstallHero() {
  if (isStandaloneMode()) {
    els.installHero.hidden = true;
    els.btnInstall.hidden = true;
    return;
  }
  if (deferredInstallPrompt) {
    els.installHeroDesc.textContent = 'Tap tombol di bawah untuk langsung pasang MeowMinum ke Home Screen HP kamu!';
    els.btnInstallHero.hidden = false;
    els.installHero.hidden = false;
    els.btnInstall.hidden = false;
  } else if (isIosSafari()) {
    els.installHeroDesc.textContent = 'Di iPhone Safari: tap ikon Share (⬆️) di bawah, lalu pilih "Add to Home Screen".';
    els.btnInstallHero.hidden = true;
    els.installHero.hidden = false;
  }
}

async function triggerPwaInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice?.outcome === 'accepted') {
    showToast('📲 MeowMinum berhasil dipasang ke Home Screen!');
    els.btnInstall.hidden = true;
    els.installHero.hidden = true;
  }
  deferredInstallPrompt = null;
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallHero();
});

els.btnInstall.addEventListener('click', triggerPwaInstall);
els.btnInstallHero.addEventListener('click', triggerPwaInstall);
els.btnDismissInstall.addEventListener('click', () => {
  els.installHero.hidden = true;
});

window.addEventListener('appinstalled', () => {
  els.btnInstall.hidden = true;
  els.installHero.hidden = true;
  deferredInstallPrompt = null;
});

updateInstallHero();

async function registerServiceWorker() {
  if (isNativeAndroid() || !('serviceWorker' in navigator)) return;
  try {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    swRegistration = await navigator.serviceWorker.register('./sw.js');
    swRegistration.update().catch(() => {});
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'LOG_DRINK') {
        logDrink(event.data.ml || 250, { fromReminder: true });
      } else if (event.data?.type === 'SNOOZE_REMINDER') {
        snoozeActiveDue(event.data.minutes || 10);
      }
    });
  } catch {
    // Ignore when opened via file://
  }
}

function handleUrlAction() {
  const params = new URLSearchParams(window.location.search);
  const quickMl = Number(params.get('quickDrink'));
  if (quickMl >= 50 && quickMl <= 3000) {
    logDrink(quickMl, { fromReminder: true });
    window.history.replaceState({}, '', window.location.pathname);
  }
}

/* ------------------------------------------------------------------ */
/* In-App Auto-Update Checker (Offline-Safe)                           */
/* ------------------------------------------------------------------ */

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').replace(/^v/, '').split('.').map(Number);
  const pb = String(b || '0.0.0').replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

async function checkForAppUpdate({ manual = false } = {}) {
  const now = Date.now();
  if (!manual && now - lastUpdateCheckAt < 30 * 60 * 1000) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (manual) showToast('Kamu sedang offline. Sambungkan internet untuk cek update.');
    return;
  }
  lastUpdateCheckAt = now;

  if (manual) {
    els.btnCheckUpdate.disabled = true;
    els.btnCheckUpdate.textContent = '⏳ Mengecek...';
  }

  try {
    // Also poke PWA service worker update if running in browser
    if (!isNativeAndroid() && swRegistration && typeof swRegistration.update === 'function') {
      swRegistration.update().catch(() => {});
    }

    const res = await fetch(`${VERSION_CHECK_URL}?t=${now}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const remote = await res.json();

    const remoteCode = Number(remote.versionCode) || 0;
    const remoteVer = String(remote.version || APP_VERSION).replace(/^v/, '');
    const isNewer =
      remoteCode > APP_VERSION_CODE ||
      (remoteCode === 0 && compareSemver(remoteVer, APP_VERSION) > 0);
    const apkUrl = remote.apkUrl || DEFAULT_APK_URL;
    const notes = remote.notes || 'Perbaikan bug & peningkatan performa.';

    if (isNewer) {
      els.updateVerLabel.textContent = `v${remoteVer}`;
      els.updateNotes.textContent = notes;
      els.btnUpdateDownload.href = apkUrl;
      els.btnSettingsUpdateDl.href = apkUrl;

      if (isNativeAndroid()) {
        els.btnUpdateDownload.textContent = `⬇️ Update ke v${remoteVer}`;
        els.btnSettingsUpdateDl.hidden = false;
        if (manual || dismissedUpdateCode !== remoteCode) {
          els.updateBanner.hidden = false;
        }
      } else {
        // In PWA mode, offer one-tap reload to apply the new web version
        els.btnUpdateDownload.textContent = `🔄 Muat Ulang ke v${remoteVer}`;
        els.btnUpdateDownload.removeAttribute('target');
        els.btnUpdateDownload.href = '#reload';
        els.btnUpdateDownload.onclick = (e) => {
          e.preventDefault();
          window.location.reload();
        };
        if (manual || dismissedUpdateCode !== remoteCode) {
          els.updateBanner.hidden = false;
        }
      }

      els.updateStatusChip.textContent = `Ada v${remoteVer}!`;
      els.updateStatusChip.className = 'status-chip is-warn';
      els.updateStatusDesc.textContent = notes;
      if (manual) showToast(`✨ Update baru v${remoteVer} tersedia!`);
    } else {
      els.updateBanner.hidden = true;
      els.btnSettingsUpdateDl.hidden = true;
      els.updateStatusChip.textContent = 'Terbaru ✓';
      els.updateStatusChip.className = 'status-chip is-ok';
      els.updateStatusDesc.textContent = `MeowMinum kamu sudah versi paling baru (v${APP_VERSION}).`;
      if (manual) showToast(`✓ Sudah versi terbaru (v${APP_VERSION})!`);
    }
  } catch {
    if (manual) showToast('Gagal cek update. Pastikan internet aktif ya cuy.');
  } finally {
    if (manual) {
      els.btnCheckUpdate.disabled = false;
      els.btnCheckUpdate.textContent = '🔄 Cek Update Sekarang';
    }
  }
}

function dismissUpdateBanner() {
  els.updateBanner.hidden = true;
  const verMatch = els.updateVerLabel.textContent || '';
  dismissedUpdateCode = APP_VERSION_CODE + 1;
  if (verMatch) showToast('Oke, kamu bisa update kapan saja di tab 🐱 Kucing.');
}

els.btnDismissUpdate.addEventListener('click', dismissUpdateBanner);
els.btnUpdateLater.addEventListener('click', dismissUpdateBanner);
els.btnCheckUpdate.addEventListener('click', () => checkForAppUpdate({ manual: true }));

/* ------------------------------------------------------------------ */
/* Init & Scheduler Loop                                               */
/* ------------------------------------------------------------------ */

ensureTodayRollover();
applyTheme(state.theme || 'aqua');
renderAll();
if (!state.onboardingDone) {
  openOnboardingModal();
}
registerServiceWorker();
handleUrlAction();
checkSchedules();
setTimeout(() => checkForAppUpdate({ manual: false }), 2500);

if (isNativeAndroid()) {
  const guideCard = document.querySelector('.install-guide-card');
  if (guideCard) guideCard.hidden = true;

  initNativeNotifications({
    onDrinkAction: (ml, extra) => {
      switchTab('home');
      logDrink(ml, { fromReminder: true, label: extra?.label || 'Dari notifikasi' });
    },
    onSnoozeAction: (minutes, ml) => {
      scheduleNativeSnooze({
        ml,
        catName: state.catName || 'Mochi',
        minutes,
        soundEnabled: state.soundEnabled,
      });
      showToast(`⏰ Pengingat ditunda ${minutes} menit!`);
    },
    onNotificationReceived: (notif) => {
      const extra = notif?.extra || {};
      if (extra.test) return;
      triggerReminder(
        {
          id: extra.schedId || 'native-due',
          time: extra.time || formatTimeHM(new Date()),
          ml: Number(extra.ml) || 250,
          label: extra.label || '',
          enabled: true,
        },
        { fromNativeOs: true, simulated: !extra.schedId },
      );
    },
    onNotificationTap: (extra) => {
      switchTab('home');
      if (!extra?.test) {
        activeDue = {
          id: extra?.schedId || 'native-tap',
          time: extra?.time || formatTimeHM(new Date()),
          ml: Number(extra?.ml) || 250,
          label: extra?.label || '',
          simulated: !extra?.schedId,
        };
        renderAll();
      }
    },
  }).then(async () => {
    await refreshNativeDiagnostics();
    await syncPendingWidgetDrinks();
    if (nativeNotifPerm === 'default') {
      await requestNotifPermission();
    } else if (nativeNotifPerm === 'granted') {
      await scheduleNativeSync();
    }
  });
}

setInterval(() => checkSchedules(new Date()), 10000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkSchedules(new Date());
    refreshNativeDiagnostics();
    syncPendingWidgetDrinks();
    checkForAppUpdate({ manual: false });
  }
});
