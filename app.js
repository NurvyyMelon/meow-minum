import { PALETTES, PALETTE_IDS } from './cat-data.js';
import { createCatStage } from './cat-canvas.js';
import { playMeow, playSip, unlockAudio, vibrate } from './sound.js';
import {
  isNativeAndroid,
  initNativeNotifications,
  getNativePermissionState,
  requestNativePermission,
  syncNativeDailySchedules,
  scheduleNativeSnooze,
  sendNativeTestNotification,
} from './native-bridge.js';

const STORAGE_KEY = 'meowminum_state_v1';

const DEFAULT_SCHEDULES = [
  { id: 's-0730', time: '07:30', ml: 250, label: 'Bangun tidur', enabled: true },
  { id: 's-1000', time: '10:00', ml: 250, label: 'Pagi biar fokus', enabled: true },
  { id: 's-1230', time: '12:30', ml: 250, label: 'Habis makan siang', enabled: true },
  { id: 's-1500', time: '15:00', ml: 250, label: 'Sore biar segar', enabled: true },
  { id: 's-1730', time: '17:30', ml: 250, label: 'Pulang aktivitas', enabled: true },
  { id: 's-2000', time: '20:00', ml: 250, label: 'Santai malam', enabled: true },
];

const PET_LINES = [
  (n) => `Purrrr~ ${n} seneng dielus! Jangan lupa minum juga ya cuy 💙`,
  (n) => `Meong~ Makasih elusannya! ${n} jagain jadwal minummu terus 🐾`,
  (n) => `Hehe geli cuy~ Yuk minum air biar sama-sama seger! 💧`,
  (n) => `Nyaa~ ${n} sayang kamu! Minum air putih itu keren lho ✨`,
];

const DRINK_LINES = [
  (n, ml) => `Mantap cuy! +${ml} ml masuk~ ${n} bangga banget! 💙`,
  (n, ml) => `Segerrr! +${ml} ml berhasil dicatat. Purrrr~ ✨`,
  (n, ml) => `Gokil! +${ml} ml lagi, badan makin fit nih! 🐾`,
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

function createInitialState() {
  return {
    catName: 'Mochi',
    coat: 'ginger',
    targetMl: 2000,
    soundEnabled: true,
    vibrateEnabled: true,
    todayKey: getLocalDateKey(),
    drinks: [], // [{ id, ml, time, ts }]
    schedules: DEFAULT_SCHEDULES.map((s) => ({ ...s })),
    scheduleStatus: {}, // { [schedId]: { date, firedAt, completedAt, snoozeUntil } }
    streak: 0,
    lastGoalDate: null,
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
      drinks: Array.isArray(parsed.drinks) ? parsed.drinks : [],
      scheduleStatus: parsed.scheduleStatus && typeof parsed.scheduleStatus === 'object'
        ? parsed.scheduleStatus
        : {},
    };
    if (!PALETTES[merged.coat]) merged.coat = 'ginger';
    return merged;
  } catch {
    return fallback;
  }
}

let state = loadState();
let activeDue = null; // { id, time, ml, label, simulated?: boolean }
let tempSpeech = null; // { text, until }
let deferredInstallPrompt = null;
let swRegistration = null;
let toastTimer = null;
let nativeNotifPerm = 'default';

function scheduleNativeSync() {
  if (!isNativeAndroid()) return;
  syncNativeDailySchedules(state.schedules, state.catName || 'Mochi');
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function getTodayConsumed() {
  return state.drinks.reduce((sum, item) => sum + (Number(item.ml) || 0), 0);
}

function ensureTodayRollover() {
  const today = getLocalDateKey();
  if (state.todayKey === today) return false;

  const yesterday = getYesterdayKey();
  if (state.lastGoalDate !== yesterday && state.lastGoalDate !== today) {
    state.streak = 0;
  }
  state.todayKey = today;
  state.drinks = [];
  state.scheduleStatus = {};
  activeDue = null;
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
  btnSoundToggle: $('btn-sound-toggle'),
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
  catCanvas: $('cat-canvas'),
  catSpeech: $('cat-speech'),
  catNameDisplay: $('cat-name-display'),
  moodBadge: $('mood-badge'),
  moodText: $('mood-text'),
  nextReminderText: $('next-reminder-text'),
  consumedMl: $('consumed-ml'),
  targetMlDisplay: $('target-ml-display'),
  cupsDisplay: $('cups-display'),
  pctBadge: $('pct-badge'),
  waterMeter: $('water-meter'),
  waterFill: $('water-fill'),
  remainingText: $('remaining-text'),
  streakChip: $('streak-chip'),
  btnUndo: $('btn-undo'),
  btnTestQuick: $('btn-test-quick'),
  historyCount: $('history-count'),
  historyList: $('history-list'),
  historyEmpty: $('history-empty'),
  scheduleForm: $('schedule-form'),
  inputSchedTime: $('input-sched-time'),
  inputSchedMl: $('input-sched-ml'),
  inputSchedLabel: $('input-sched-label'),
  schedSummary: $('sched-summary'),
  scheduleList: $('schedule-list'),
  scheduleEmpty: $('schedule-empty'),
  btnSimulateReminder: $('btn-simulate-reminder'),
  btnResetSchedules: $('btn-reset-schedules'),
  inputCatName: $('input-cat-name'),
  coatGrid: $('coat-grid'),
  targetPresets: $('target-presets'),
  inputTargetMl: $('input-target-ml'),
  btnSaveTarget: $('btn-save-target'),
  toggleSound: $('toggle-sound'),
  toggleVibrate: $('toggle-vibrate'),
  notifStatusText: $('notif-status-text'),
  notifStatusChip: $('notif-status-chip'),
  btnEnableNotif: $('btn-enable-notif'),
  btnTestNotif: $('btn-test-notif'),
  navDueBadge: $('nav-due-badge'),
  toast: $('toast'),
};

const catEngine = createCatStage(els.catCanvas);
catEngine.setCoat(state.coat);
catEngine.start();

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2600);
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
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

function getNotifPermission() {
  if (isNativeAndroid()) return nativeNotifPerm;
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission; // 'granted' | 'denied' | 'default'
}

async function refreshNativePermission() {
  if (!isNativeAndroid()) return;
  nativeNotifPerm = await getNativePermissionState();
  updateNotifUI();
}

async function requestNotifPermission() {
  if (isNativeAndroid()) {
    const res = await requestNativePermission();
    nativeNotifPerm = res;
    updateNotifUI();
    if (res === 'granted') {
      await syncNativeDailySchedules(state.schedules, state.catName || 'Mochi');
      showToast('Notifikasi Android aktif! Alarm background siap jalan 🔔');
    } else {
      showToast('Izin notifikasi belum aktif. Aktifkan di Setelan Aplikasi HP.');
    }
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
      showToast('Izin notifikasi ditolak. Kamu bisa aktifkan dari pengaturan browser.');
    }
    return res;
  } catch {
    showToast('Gagal meminta izin notifikasi.');
    return getNotifPermission();
  }
}

async function sendBrowserNotification(title, body, { ml = 250, tag = 'meowminum-remind' } = {}) {
  if (isNativeAndroid()) {
    return sendNativeTestNotification({ catName: state.catName || 'Mochi', delaySeconds: 1 });
  }
  if (getNotifPermission() !== 'granted') return false;
  const options = {
    body,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag,
    renotify: true,
    silent: false,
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
    new Notification(title, {
      body,
      icon: './icons/icon-192.png',
      tag,
    });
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

  if (perm === 'granted') {
    els.notifStatusChip.textContent = 'Aktif';
    els.notifStatusChip.className = 'status-chip is-ok';
    els.notifStatusText.textContent = 'Notifikasi diizinkan. Kucing siap kirim pengingat!';
    els.btnEnableNotif.textContent = '✓ Notifikasi Aktif';
    els.btnEnableNotif.disabled = true;
    els.notifDot.hidden = false;
    els.notifDot.className = 'notif-dot';
  } else if (perm === 'denied') {
    els.notifStatusChip.textContent = 'Diblokir';
    els.notifStatusChip.className = 'status-chip is-warn';
    els.notifStatusText.textContent = 'Izin notifikasi diblokir di pengaturan browser HP.';
    els.btnEnableNotif.textContent = '🔔 Coba Minta Lagi';
    els.btnEnableNotif.disabled = false;
    els.notifDot.hidden = false;
    els.notifDot.className = 'notif-dot is-warn';
  } else if (perm === 'unsupported') {
    els.notifStatusChip.textContent = isSecure ? 'Tidak Didukung' : 'Butuh HTTPS';
    els.notifStatusChip.className = 'status-chip is-warn';
    els.notifStatusText.textContent = isSecure
      ? 'Browser ini belum mendukung push/web notification (banner & suara di app tetap jalan!).'
      : 'Buka lewat HTTPS atau localhost agar notifikasi HP bisa diaktifkan.';
    els.btnEnableNotif.disabled = true;
    els.notifDot.hidden = true;
  } else {
    els.notifStatusChip.textContent = 'Belum Aktif';
    els.notifStatusChip.className = 'status-chip is-warn';
    els.notifStatusText.textContent = 'Tap tombol di bawah agar HP bisa menampilkan pop-up pengingat.';
    els.btnEnableNotif.textContent = '🔔 Aktifkan Notifikasi';
    els.btnEnableNotif.disabled = false;
    els.notifDot.hidden = false;
    els.notifDot.className = 'notif-dot is-warn';
  }
}

/* ------------------------------------------------------------------ */
/* Core Hydration & Reminder Actions                                   */
/* ------------------------------------------------------------------ */

function logDrink(ml, { fromReminder = false } = {}) {
  ensureTodayRollover();
  unlockAudio();
  const amount = Math.max(50, Math.min(2000, Number(ml) || 250));
  const now = new Date();
  const prevConsumed = getTodayConsumed();

  state.drinks.unshift({
    id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ml: amount,
    time: formatTimeHM(now),
    ts: Date.now(),
  });

  // Mark active due reminder as completed
  if (activeDue) {
    if (!activeDue.simulated) {
      setSchedStatus(activeDue.id, { completedAt: Date.now(), snoozeUntil: null });
    }
    activeDue = null;
  } else {
    // Also auto-complete any due schedule within the last 35 minutes
    const nowMin = now.getHours() * 60 + now.getMinutes();
    for (const s of state.schedules) {
      if (!s.enabled) continue;
      const st = getSchedStatus(s.id);
      if (st.completedAt) continue;
      const diff = nowMin - parseTimeToMinutes(s.time);
      if (diff >= -10 && diff <= 35) {
        setSchedStatus(s.id, { completedAt: Date.now(), snoozeUntil: null });
        break;
      }
    }
  }

  const newConsumed = getTodayConsumed();
  const hitGoalNow = prevConsumed < state.targetMl && newConsumed >= state.targetMl;
  if (hitGoalNow && state.lastGoalDate !== state.todayKey) {
    state.streak = (state.streak || 0) + 1;
    state.lastGoalDate = state.todayKey;
  }

  saveState();

  // Audio, haptics, animation
  if (state.soundEnabled) {
    playSip();
    if (hitGoalNow || fromReminder) {
      setTimeout(() => playMeow('happy'), 220);
    }
  }
  if (state.vibrateEnabled) vibrate([60]);

  bounceCat();
  catEngine.triggerTemporaryPose('purr', hitGoalNow ? 2600 : 1800);
  catEngine.spawnParticles('drop', 6);
  catEngine.spawnParticles('heart', hitGoalNow ? 7 : 3);

  const name = state.catName || 'Mochi';
  if (hitGoalNow) {
    setTemporarySpeech(`YEAAAY! Target ${formatNumber(state.targetMl)} ml tercapai! ${name} super bangga cuy! 🎉💧`, 5000);
    showToast(`🎉 Target minum hari ini tercapai! Streak ${state.streak} hari!`);
  } else {
    const pick = DRINK_LINES[Math.floor(Math.random() * DRINK_LINES.length)];
    setTemporarySpeech(pick(name, amount), 3400);
    showToast(`💧 Tercatat +${amount} ml!`);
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
  saveState();
  showToast(`↩️ Batal catat +${removed.ml} ml`);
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
  saveState();
  showToast(`Dihapus: +${removed.ml} ml (${removed.time})`);
  renderAll();
}

function triggerReminder(sched, { simulated = false } = {}) {
  activeDue = { ...sched, simulated };
  const name = state.catName || 'Mochi';
  const labelPart = sched.label ? ` (${sched.label})` : '';
  const body = `${name} ngingetin: jadwal jam ${sched.time}${labelPart}, ayo minum ${sched.ml} ml cuy!`;

  if (!simulated) {
    setSchedStatus(sched.id, { firedAt: Date.now(), snoozeUntil: null });
  }

  if (state.soundEnabled) {
    playMeow('remind');
  }
  if (state.vibrateEnabled) {
    vibrate([180, 90, 180, 90, 240]);
  }

  bounceCat();
  catEngine.triggerTemporaryPose('paw', 4000);
  catEngine.spawnParticles('drop', 5);
  setTemporarySpeech(`Meong! Jam ${sched.time} nih${labelPart}, ayo minum dulu cuy! 💧`, 7000);

  sendBrowserNotification(`Meong! Waktunya Minum 💧`, body, {
    ml: sched.ml,
    tag: simulated ? 'meowminum-test' : `meowminum-${sched.id}-${state.todayKey}`,
  });

  renderAll();
}

function snoozeActiveDue(minutes = 10) {
  if (!activeDue) return;
  const until = Date.now() + minutes * 60 * 1000;
  const ml = activeDue.ml || 250;
  if (!activeDue.simulated) {
    setSchedStatus(activeDue.id, { snoozeUntil: until });
  }
  if (isNativeAndroid()) {
    scheduleNativeSnooze({ ml, catName: state.catName || 'Mochi', minutes });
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

    // Snooze expired? Fire again!
    if (st.snoozeUntil && nowMs >= st.snoozeUntil) {
      triggerReminder(sched);
      return;
    }

    // Currently snoozed -> skip
    if (st.snoozeUntil && nowMs < st.snoozeUntil) continue;

    // Schedule is due right now (within 0..35 minutes after scheduled minute)
    if (diffMin >= 0 && diffMin <= 35) {
      if (!st.firedAt) {
        triggerReminder(sched);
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

  // Wrap around to tomorrow's first enabled schedule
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
      speech: `Meong! Jam ${activeDue.time} nih, ayo minum ${activeDue.ml} ml dulu cuy! 💧`,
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

  // Expected daytime hydration check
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

  els.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
  els.btnSoundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
  els.btnSoundToggle.title = state.soundEnabled ? 'Suara meong aktif' : 'Suara meong mati';
  els.toggleSound.checked = state.soundEnabled;
  els.toggleVibrate.checked = state.vibrateEnabled;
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

function renderTracker() {
  const consumed = getTodayConsumed();
  const target = state.targetMl;
  const pct = target > 0 ? Math.round((consumed / target) * 100) : 0;
  const clamped = Math.min(100, pct);
  const cupsDone = (consumed / 250).toFixed(consumed % 250 === 0 ? 0 : 1);
  const cupsTarget = Math.max(1, Math.round(target / 250));

  els.consumedMl.textContent = formatNumber(consumed);
  els.targetMlDisplay.textContent = formatNumber(target);
  els.cupsDisplay.textContent = `${cupsDone} / ${cupsTarget} gelas`;
  els.pctBadge.textContent = `${pct}%`;
  els.pctBadge.classList.toggle('is-done', pct >= 100);
  els.waterFill.style.width = `${clamped}%`;
  els.waterMeter.setAttribute('aria-valuenow', String(clamped));

  const remaining = Math.max(0, target - consumed);
  els.remainingText.textContent =
    remaining > 0
      ? `Sisa ${formatNumber(remaining)} ml lagi hari ini`
      : '🎉 Target minum hari ini tercapai!';

  els.streakChip.textContent = `🔥 ${state.streak || 0} hari beruntun`;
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
    left.innerHTML = `<span aria-hidden="true">💧</span><span class="history-time">${item.time}</span><span class="history-ml">+${formatNumber(item.ml)} ml</span>`;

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
    li.className = `schedule-item${isDue ? ' is-due' : ''}${!s.enabled ? ' is-off' : ''}`;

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
    lbl.textContent = `${s.ml} ml${s.label ? ` • ${s.label}` : ''}`;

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

function renderCatSettings() {
  els.inputCatName.value = state.catName || 'Mochi';
  els.inputTargetMl.value = String(state.targetMl);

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

function renderAll() {
  renderHeaderAndDate();
  renderDueBanner();
  renderTracker();
  renderHistory();
  renderSchedules();
  renderCatSettings();
  updateNotifUI();
  updateCountdownAndMood();
}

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
  const name = state.catName || 'Mochi';
  const line = PET_LINES[Math.floor(Math.random() * PET_LINES.length)](name);
  setTemporarySpeech(line, 3400);
}

els.catCanvas.addEventListener('click', handlePetCat);
els.catCanvas.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handlePetCat();
  }
});

// Quick drink buttons
document.querySelectorAll('[data-add-ml]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const ml = Number(btn.getAttribute('data-add-ml'));
    logDrink(ml);
  });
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
  logDrink(ml, { fromReminder: true });
});
els.btnDueSnooze.addEventListener('click', () => snoozeActiveDue(10));

// Topbar sound & notif buttons
els.btnSoundToggle.addEventListener('click', () => {
  unlockAudio();
  state.soundEnabled = !state.soundEnabled;
  saveState();
  renderHeaderAndDate();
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
  const ml = Math.max(50, Math.min(1000, Number(els.inputSchedMl.value) || 250));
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
});

els.toggleVibrate.addEventListener('change', () => {
  state.vibrateEnabled = els.toggleVibrate.checked;
  saveState();
});

els.btnEnableNotif.addEventListener('click', async () => {
  unlockAudio();
  await requestNotifPermission();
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
    });
    showToast(
      ok
        ? '⏰ Notif akan muncul 5 detik lagi! Coba tekan Home sekarang cuy!'
        : 'Aktifkan izin notifikasi dulu ya cuy 🔔',
    );
    return;
  }
  if (state.soundEnabled) playMeow('remind');
  if (state.vibrateEnabled) vibrate([160, 80, 160]);
  const sent = await sendBrowserNotification(
    'Meong! Tes Pengingat Minum 💧',
    `${state.catName || 'Mochi'} lagi ngecek notifikasi nih — berhasil cuy!`,
    { ml: 250, tag: 'meowminum-test-notif' },
  );
  showToast(
    sent
      ? '🔔 Notifikasi tes terkirim + Meong!'
      : '🐾 Meong bunyi! (Aktifkan izin notifikasi untuk pop-up HP)',
  );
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
  if (!('serviceWorker' in navigator)) return;
  try {
    swRegistration = await navigator.serviceWorker.register('./sw.js');
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data?.type === 'LOG_DRINK') {
        logDrink(event.data.ml || 250, { fromReminder: true });
      } else if (event.data?.type === 'SNOOZE_REMINDER') {
        snoozeActiveDue(event.data.minutes || 10);
      }
    });
  } catch {
    // Ignore when opened via file:// or non-secure HTTP
  }
}

// Handle shortcut URL params (?quickDrink=250)
function handleUrlAction() {
  const params = new URLSearchParams(window.location.search);
  const quickMl = Number(params.get('quickDrink'));
  if (quickMl >= 50 && quickMl <= 2000) {
    logDrink(quickMl, { fromReminder: true });
    window.history.replaceState({}, '', window.location.pathname);
  }
}

/* ------------------------------------------------------------------ */
/* Init & Scheduler Loop                                               */
/* ------------------------------------------------------------------ */

ensureTodayRollover();
renderAll();
registerServiceWorker();
handleUrlAction();
checkSchedules();

// Initialize native Android notifications if running inside the APK
if (isNativeAndroid()) {
  const guideCard = document.querySelector('.install-guide-card');
  if (guideCard) guideCard.hidden = true;
  els.btnTestNotif.textContent = '🐾 Tes Notif 5 Detik (Tutup App!)';

  initNativeNotifications({
    onDrinkAction: (ml) => logDrink(ml, { fromReminder: true }),
    onSnoozeAction: (minutes, ml) => {
      scheduleNativeSnooze({ ml, catName: state.catName || 'Mochi', minutes });
      showToast(`⏰ Ditunda ${minutes} menit!`);
    },
  }).then(async () => {
    await refreshNativePermission();
    if (nativeNotifPerm === 'default') {
      await requestNotifPermission();
    } else if (nativeNotifPerm === 'granted') {
      await syncNativeDailySchedules(state.schedules, state.catName || 'Mochi');
    }
  });
}

// Check every 10 seconds for exact minute reminders & countdown freshness
setInterval(() => checkSchedules(new Date()), 10000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkSchedules(new Date());
  }
});
