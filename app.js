import { PALETTES, PALETTE_IDS } from './cat-data.js';
import { createCatStage } from './cat-canvas.js';
import { playMeow, playSip, unlockAudio, vibrate } from './sound.js';
import { VESSEL_KINDS, renderVesselSvg, renderThemeSceneSvg } from './vessel-icons.js';
import {
  SHOP_ITEMS,
  SHOP_BY_ID,
  BADGES,
  getLevelInfo,
  renderDecorSvg,
  evaluateNewBadges,
} from './gamification.js';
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
} from './native-bridge.js';

const STORAGE_KEY = 'meowminum_state_v1';
const APP_VERSION = '3.1.0';
const APP_VERSION_CODE = 21;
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
    if (!Number.isFinite(merged.stepperMl) || merged.stepperMl < 50) merged.stepperMl = 250;
    if (!Number.isFinite(merged.coins)) merged.coins = 30;
    if (!Number.isFinite(merged.xp)) merged.xp = 0;
    merged.bestStreak = Math.max(merged.bestStreak || 0, merged.streak || 0);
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
  const res = await syncNativeDailySchedules(state.schedules, {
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
  btnSoundToggle: $('btn-sound-toggle'),
  btnThemeQuick: $('btn-theme-quick'),
  themeQuickIcon: $('theme-quick-icon'),
  metaThemeColor: $('meta-theme-color'),
  soundIcon: $('sound-icon'),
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
  sceneArtSlot: $('scene-art-slot'),
  decorLayer: $('decor-layer'),
  catCanvas: $('cat-canvas'),
  catSpeech: $('cat-speech'),
  catNameDisplay: $('cat-name-display'),
  catLvlPill: $('cat-lvl-pill'),
  coinBalanceHome: $('coin-balance-home'),
  btnOpenShop: $('btn-open-shop'),
  xpMiniFill: $('xp-mini-fill'),
  xpMiniLabel: $('xp-mini-label'),
  miniCoatDots: $('mini-coat-dots'),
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
  toast: $('toast'),
};

const catEngine = createCatStage(els.catCanvas);
catEngine.setCoat(state.coat);
catEngine.setEquipped(state.equipped);
catEngine.start();

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2800);
}

function bounceCat() {
  els.catStage.classList.remove('is-bouncing');
  void els.catStage.offsetWidth;
  els.catStage.classList.add('is-bouncing');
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

function logDrink(ml, { fromReminder = false, label = '' } = {}) {
  ensureTodayRollover();
  unlockAudio();
  const requested = Math.max(50, Math.min(3000, Number(ml) || 250));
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
    openRaiseTargetModal({ ml: requested, label });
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

  state.drinks.unshift({
    id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ml: amount,
    label: label || '',
    time: formatTimeHM(now),
    ts: Date.now(),
  });
  state.totalDrinksEver = (state.totalDrinksEver || 0) + 1;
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

  // Award XP & Water Coins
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
    if (hitGoalNow || fromReminder || leveledUp) {
      setTimeout(() => playMeow('happy'), 220);
    }
  }
  if (state.vibrateEnabled) vibrate([60]);

  bounceCat();
  catEngine.triggerTemporaryPose('purr', hitGoalNow || leveledUp ? 2600 : 1800);
  catEngine.spawnParticles('drop', 6);
  catEngine.spawnParticles(leveledUp ? 'star' : 'heart', hitGoalNow || leveledUp ? 8 : 3);

  const name = state.catName || 'Mochi';
  if (leveledUp) {
    setTemporarySpeech(`⭐ LEVEL UP! ${name} naik ke Lv.${newLevelInfo.level} (${newLevelInfo.title})! 🎉`, 5200);
    showToast(`⭐ LEVEL UP! ${name} Lv.${newLevelInfo.level} (+${gainedCoins} 🪙)`);
  } else if (hitGoalNow) {
    setTemporarySpeech(
      `YEAAAY! Pas 100% (${formatNumber(state.targetMl)} ml)! Mau tambah target lagi? +${gainedCoins} 🪙 🎉💧`,
      5000,
    );
    showToast(
      wasCapped
        ? `🎉 Pas 100% (+${formatNumber(amount)} ml melengkapi target)! Mau tambah target lagi?`
        : `🎉 Target 100% tercapai! +${gainedCoins} 🪙 • Streak ${state.streak} hari!`,
    );
  } else {
    const pick = DRINK_LINES[Math.floor(Math.random() * DRINK_LINES.length)];
    setTemporarySpeech(pick(name, amount), 3400);
    showToast(`💧 +${formatNumber(amount)} ml • +${gainedXp} XP • +${gainedCoins} 🪙`);
  }

  renderAll();
}

function undoLastDrink() {
  ensureTodayRollover();
  if (!state.drinks.length) return;
  const removed = state.drinks.shift();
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

  if (activeDue) {
    return {
      key: 'due',
      badge: 'Waktunya Minum!',
      badgeClass: 'is-due',
      pose: 'paw',
      speech: `Meong! Jam ${activeDue.time} nih, ayo minum ${formatNumber(activeDue.ml)} ml dulu cuy! 💧`,
    };
  }

  if (pct >= 1) {
    return {
      key: 'happy',
      badge: 'Target Tercapai! 🎉',
      badgeClass: '',
      pose: hour >= 22 || hour < 6 ? 'sleep' : 'purr',
      speech:
        hour >= 22 || hour < 6
          ? `Zzz... Target hari ini udah beres, ${name} bobo nyenyak ya~ 🌙`
          : `Keren cuy! Target minum hari ini sudah 100%, ${name} happy banget! 💙`,
    };
  }

  if (hour >= 22 || hour < 6) {
    return {
      key: 'sleepy',
      badge: 'Lagi Bobo 🌙',
      badgeClass: 'is-sleepy',
      pose: 'sleep',
      speech: `Zzz... Udah malam cuy, ${name} bobo dulu. Besok lanjut minum lagi ya~`,
    };
  }

  if (hour >= 13 && pct < 0.35) {
    return {
      key: 'thirsty',
      badge: 'Agak Haus 💧',
      badgeClass: 'is-thirsty',
      pose: 'paw',
      speech: `Meong... udah siang tapi baru ${Math.round(pct * 100)}% nih. Yuk minum segelas dulu cuy!`,
    };
  }

  if (hour >= 17 && pct < 0.65) {
    return {
      key: 'thirsty',
      badge: 'Butuh Air 💧',
      badgeClass: 'is-thirsty',
      pose: 'paw',
      speech: `Sore cuy! Masih kurang ${formatNumber(state.targetMl - consumed)} ml lagi, gas minum yuk!`,
    };
  }

  return {
    key: 'happy',
    badge: pct >= 0.5 ? 'Seger & Happy ✨' : 'Siap Ngingetin 🐾',
    badgeClass: '',
    pose: 'idle',
    speech:
      pct >= 0.5
        ? `Mantap cuy! Udah ${Math.round(pct * 100)}%, lanjut terus biar makin seger! ✨`
        : `Meong! ${name} siap ngingetin jam minummu hari ini. Jangan sampai dehidrasi ya! 💧`,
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

  els.soundIcon.innerHTML = state.soundEnabled ? SVG_SOUND_ON : SVG_SOUND_OFF;
  els.btnSoundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
  els.btnSoundToggle.title = state.soundEnabled ? 'Suara meong aktif' : 'Suara meong mati';
  els.toggleSound.checked = state.soundEnabled;
  els.toggleVibrate.checked = state.vibrateEnabled;
}

function renderMiniCoatDots() {
  els.miniCoatDots.innerHTML = '';
  for (const id of PALETTE_IDS) {
    const p = PALETTES[id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-coat-btn';
    btn.style.background = p.colors.B || '#e88b42';
    btn.setAttribute('aria-pressed', String(state.coat === id));
    btn.title = p.name;
    btn.setAttribute('aria-label', `Ganti warna ${p.name}`);
    btn.addEventListener('click', () => {
      state.coat = id;
      catEngine.setCoat(id);
      saveState();
      renderMiniCoatDots();
      renderCatSettings();
      bounceCat();
      showToast(`Warna kucing: ${p.name} 🐱`);
    });
    els.miniCoatDots.appendChild(btn);
  }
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

function renderBottles() {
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

  // Show inline daily target chooser until user confirms today's liter target (or when toggled via pencil)
  const needsDailyPick = state.targetPickedDate !== state.todayKey;
  els.targetChooserBox.hidden = !(needsDailyPick || chooserForceOpen);
  els.btnToggleChooserDone.hidden = needsDailyPick;
  for (const btn of els.homeTargetGrid.querySelectorAll('[data-pick-target]')) {
    const val = Number(btn.getAttribute('data-pick-target'));
    btn.classList.toggle('is-selected', val === state.targetMl);
  }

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
  els.catNameDisplay.textContent = state.catName || 'Mochi';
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
  if (els.sceneArtSlot) els.sceneArtSlot.innerHTML = renderThemeSceneSvg(theme.id);
  saveState();
  renderThemePickers();
  if (notify) showToast(`${theme.emoji} Tema "${theme.name}" aktif!`);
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
    btn.innerHTML =
      `<div class="theme-preview-strip" style="background:${t.previewBg || t.metaColor}"><span>${t.emoji}</span><span class="theme-preview-dots" aria-hidden="true">${dots}</span></div>` +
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
      saveState();
      renderMiniCoatDots();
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
  els.catLvlPill.textContent = `Lv.${info.level}`;
  els.coinBalanceHome.textContent = formatNumber(coins);
  els.coinBalanceCat.textContent = formatNumber(coins);
  els.coinBalanceShop.textContent = formatNumber(coins);
  els.xpMiniFill.style.width = `${info.pct}%`;
  els.xpMiniLabel.textContent = `Lv.${info.level} ${info.title} • ${info.currentXp}/${info.neededXp} XP`;
  els.shopLevelSub.textContent = `Lv.${info.level} ${info.title} • ${info.currentXp}/${info.neededXp} XP`;

  catEngine.setEquipped(state.equipped);
  els.decorLayer.innerHTML = state.equipped?.decor ? renderDecorSvg(state.equipped.decor) : '';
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
  const items = shopFilter === 'all'
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter((it) => it.slot === shopFilter);

  for (const tab of els.shopTabs.querySelectorAll('[data-shop-filter]')) {
    tab.classList.toggle('is-active', tab.getAttribute('data-shop-filter') === shopFilter);
  }

  els.shopGrid.innerHTML = '';
  for (const item of items) {
    const isOwned = ownedSet.has(item.id);
    const isEquipped = state.equipped?.[item.slot] === item.id;
    const canAfford = (state.coins || 0) >= item.price;

    const card = document.createElement('div');
    card.className = `shop-item${isEquipped ? ' is-equipped' : ''}`;

    const head = document.createElement('div');
    head.className = 'shop-item-head';
    head.innerHTML =
      `<span class="shop-item-emoji">${item.emoji}</span>` +
      `<div><div class="shop-item-name">${item.name}</div><div class="shop-item-desc">${item.desc}</div></div>`;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `btn btn-sm btn-full ${isEquipped ? 'btn-soft' : isOwned ? 'btn-primary' : canAfford ? 'btn-primary' : 'btn-soft'}`;

    if (isEquipped) {
      actionBtn.textContent = '✓ Dipakai (Lepas)';
      actionBtn.addEventListener('click', () => {
        state.equipped[item.slot] = null;
        saveState();
        renderGamificationBar();
        renderShopModal();
        showToast(`${item.name} dilepas.`);
      });
    } else if (isOwned) {
      actionBtn.textContent = '✨ Pakai';
      actionBtn.addEventListener('click', () => {
        state.equipped[item.slot] = item.id;
        saveState();
        bounceCat();
        catEngine.spawnParticles('star', 6);
        if (state.soundEnabled) playMeow('happy');
        renderGamificationBar();
        renderShopModal();
        showToast(`${item.emoji} ${item.name} dipakai oleh ${state.catName || 'Mochi'}!`);
      });
    } else {
      actionBtn.textContent = `🪙 ${item.price} Beli`;
      actionBtn.disabled = !canAfford;
      actionBtn.addEventListener('click', () => {
        if ((state.coins || 0) < item.price) return;
        state.coins -= item.price;
        state.ownedItems.push(item.id);
        state.equipped[item.slot] = item.id;
        saveState();
        checkAndUnlockBadges();
        bounceCat();
        catEngine.triggerTemporaryPose('purr', 2200);
        catEngine.spawnParticles('star', 8);
        if (state.soundEnabled) playMeow('happy');
        renderAll();
        renderShopModal();
        showToast(`🎉 Berhasil beli & pakai ${item.emoji} ${item.name}!`);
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
  updateNotifUI();
  updateCountdownAndMood();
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

// Pet cat
function handlePetCat() {
  unlockAudio();
  bounceCat();
  catEngine.triggerTemporaryPose('purr', 1700);
  catEngine.spawnParticles('heart', 6);
  if (state.soundEnabled) playMeow('pet');
  if (state.vibrateEnabled) vibrate([40]);
  state.petCount = (state.petCount || 0) + 1;
  let bonusTxt = '';
  if (state.lastPetCoinDate !== state.todayKey) {
    state.lastPetCoinDate = state.todayKey;
    state.coins = (state.coins || 0) + 3;
    bonusTxt = ' (+3 🪙 bonus elus harian!)';
    showToast('🐾 +3 🪙 Koin bonus elus Mochi hari ini!');
  }
  saveState();
  checkAndUnlockBadges();
  renderGamificationBar();
  const name = state.catName || 'Mochi';
  const line = PET_LINES[Math.floor(Math.random() * PET_LINES.length)](name);
  setTemporarySpeech(line + bonusTxt, 3400);
}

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

els.catCanvas.addEventListener('click', handlePetCat);
els.catCanvas.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handlePetCat();
  }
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

// Topbar sound & notif buttons
els.btnSoundToggle.addEventListener('click', () => {
  unlockAudio();
  state.soundEnabled = !state.soundEnabled;
  saveState();
  renderHeaderAndDate();
  scheduleNativeSync();
  if (state.soundEnabled) {
    playMeow('pet');
    showToast('🔊 Suara meong dinyalakan!');
  } else {
    showToast('🔇 Suara meong dimatikan.');
  }
});

els.btnNotifQuick.addEventListener('click', async () => {
  unlockAudio();
  const perm = getNotifPermission();
  if (perm === 'default') {
    await requestNotifPermission();
  } else {
    switchTab('cat');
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
    checkForAppUpdate({ manual: false });
  }
});
