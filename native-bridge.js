/**
 * Native Android bridge for MeowMinum APK via Capacitor LocalNotifications (v7).
 * - Uses official Android IMPORTANCE_HIGH (4) for Heads-Up / Floating / HyperIsland pop-ups.
 * - Uses separate sound/silent v2 channels so user mute settings always work.
 * - Displays colorful pixel-cat largeIcon + crisp white pixel-cat status bar smallIcon.
 * - Exposes Exact Alarm permission check & live pending alarm counter.
 * Safely no-ops when running in a standard Web / PWA browser.
 */

const CHANNEL_SOUND = 'meowminum-alarm-v2';
const CHANNEL_SILENT = 'meowminum-silent-v2';
const ACTION_TYPE_ID = 'MEOW_REMIND_ACTIONS';
const DAILY_ID_BASE = 1000;
const DAILY_ID_MAX = 1999;
const SNOOZE_ID = 2001;
const TEST_ID = 2002;
const NOW_TEST_ID = 2003;

function getPlugin() {
  if (typeof window === 'undefined') return null;
  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) {
    return null;
  }
  return cap.Plugins?.LocalNotifications || null;
}

export function isNativeAndroid() {
  return !!getPlugin();
}

function pickChannel(soundEnabled = true) {
  return soundEnabled ? CHANNEL_SOUND : CHANNEL_SILENT;
}

export async function initNativeNotifications({
  onDrinkAction,
  onSnoozeAction,
  onNotificationReceived,
  onNotificationTap,
} = {}) {
  const LN = getPlugin();
  if (!LN) return false;

  // Clean up old v1 channel if present
  try {
    await LN.deleteChannel({ id: 'meowminum-alarm' });
  } catch {
    // Ignore if not present
  }

  // Official Android IMPORTANCE_HIGH = 4 (enables Heads-Up / Floating / HyperIsland pop-ups!)
  try {
    await LN.createChannel({
      id: CHANNEL_SOUND,
      name: 'Pengingat Minum MeowMinum',
      description: 'Alarm pengingat jadwal minum air dengan suara meong kucing',
      importance: 4,
      visibility: 1, // VISIBILITY_PUBLIC (show on lock screen)
      sound: 'meow.wav',
      vibration: true,
      lights: true,
      lightColor: '#0E9AD0',
    });
  } catch {
    // Ignore if already exists
  }

  try {
    await LN.createChannel({
      id: CHANNEL_SILENT,
      name: 'Pengingat Minum (Senyap)',
      description: 'Notifikasi pengingat minum tanpa suara meong',
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#0E9AD0',
    });
  } catch {
    // Ignore if already exists
  }

  try {
    await LN.registerActionTypes({
      types: [
        {
          id: ACTION_TYPE_ID,
          actions: [
            { id: 'drink', title: '💧 Sudah Minum', foreground: true },
            { id: 'snooze', title: '⏰ Tunda 10 mnt', foreground: false },
          ],
        },
      ],
    });
  } catch {
    // Ignore if unavailable
  }

  try {
    await LN.addListener('localNotificationReceived', (notification) => {
      if (typeof onNotificationReceived === 'function') {
        onNotificationReceived(notification);
      }
    });
  } catch {
    // Ignore listener errors
  }

  try {
    await LN.addListener('localNotificationActionPerformed', (event) => {
      const extra = event?.notification?.extra || {};
      const ml = Number(extra.ml) || 250;
      const actionId = event?.actionId;
      if (actionId === 'drink' && typeof onDrinkAction === 'function') {
        onDrinkAction(ml, extra);
      } else if (actionId === 'snooze' && typeof onSnoozeAction === 'function') {
        onSnoozeAction(10, ml, extra);
      } else if (typeof onNotificationTap === 'function') {
        onNotificationTap(extra);
      }
    });
  } catch {
    // Ignore listener errors
  }

  return true;
}

export async function getNativePermissionState() {
  const LN = getPlugin();
  if (!LN) return 'unsupported';
  try {
    const res = await LN.checkPermissions();
    if (res?.display === 'granted') return 'granted';
    if (res?.display === 'denied') return 'denied';
    return 'default';
  } catch {
    return 'default';
  }
}

export async function requestNativePermission() {
  const LN = getPlugin();
  if (!LN) return 'unsupported';
  try {
    const res = await LN.requestPermissions();
    if (res?.display === 'granted') return 'granted';
    if (res?.display === 'denied') return 'denied';
    return 'default';
  } catch {
    return 'denied';
  }
}

export async function checkExactAlarmState() {
  const LN = getPlugin();
  if (!LN || typeof LN.checkExactNotificationSetting !== 'function') return 'granted';
  try {
    const res = await LN.checkExactNotificationSetting();
    return res?.exact_alarm || 'granted';
  } catch {
    return 'granted';
  }
}

export async function openExactAlarmSettings() {
  const LN = getPlugin();
  if (!LN || typeof LN.changeExactNotificationSetting !== 'function') return 'granted';
  try {
    const res = await LN.changeExactNotificationSetting();
    return res?.exact_alarm || 'prompt';
  } catch {
    return 'prompt';
  }
}

export async function getNativePendingCount() {
  const LN = getPlugin();
  if (!LN) return 0;
  try {
    const pending = await LN.getPending();
    return Array.isArray(pending?.notifications) ? pending.notifications.length : 0;
  } catch {
    return 0;
  }
}

export async function syncNativeDailySchedules(
  schedules,
  { catName = 'Mochi', soundEnabled = true } = {},
) {
  const LN = getPlugin();
  if (!LN) return { ok: false, count: 0 };

  const perm = await getNativePermissionState();
  if (perm !== 'granted') return { ok: false, count: 0 };

  try {
    const pending = await LN.getPending();
    const toCancel = (pending?.notifications || [])
      .filter((n) => n.id >= DAILY_ID_BASE && n.id <= DAILY_ID_MAX)
      .map((n) => ({ id: n.id }));
    if (toCancel.length > 0) {
      await LN.cancel({ notifications: toCancel });
    }

    const enabled = (schedules || [])
      .filter((s) => s && s.enabled && typeof s.time === 'string')
      .sort((a, b) => a.time.localeCompare(b.time));

    if (!enabled.length) return { ok: true, count: 0 };

    const channelId = pickChannel(soundEnabled);
    const notifications = enabled.slice(0, 50).map((s, idx) => {
      const [hStr, mStr] = s.time.split(':');
      const hour = Math.max(0, Math.min(23, Number(hStr) || 0));
      const minute = Math.max(0, Math.min(59, Number(mStr) || 0));
      const ml = Number(s.ml) || 250;
      const labelPart = s.label ? ` • ${s.label}` : '';
      const shortBody = `${catName} ngingetin: yuk minum ${ml} ml cuy!`;
      const longBody = `Meong! Jadwal minum jam ${s.time}${labelPart} udah tiba. Ayo minum ${ml} ml sekarang biar badan tetap segar & ${catName} senang! 💧`;

      return {
        id: DAILY_ID_BASE + idx,
        title: `Waktunya Minum (${s.time}) 💧`,
        body: shortBody,
        largeBody: longBody,
        summaryText: `MeowMinum • ${catName}`,
        channelId,
        smallIcon: 'ic_stat_meow',
        largeIcon: 'ic_cat_notif',
        iconColor: '#0E9AD0',
        sound: soundEnabled ? 'meow.wav' : undefined,
        actionTypeId: ACTION_TYPE_ID,
        autoCancel: true,
        extra: { ml, schedId: s.id, time: s.time, label: s.label || '' },
        schedule: {
          on: { hour, minute, second: 0 },
          allowWhileIdle: true,
        },
      };
    });

    await LN.schedule({ notifications });
    return { ok: true, count: notifications.length };
  } catch {
    return { ok: false, count: 0 };
  }
}

export async function scheduleNativeSnooze({
  ml = 250,
  catName = 'Mochi',
  minutes = 10,
  soundEnabled = true,
} = {}) {
  const LN = getPlugin();
  if (!LN) return false;
  const perm = await getNativePermissionState();
  if (perm !== 'granted') return false;

  try {
    await LN.cancel({ notifications: [{ id: SNOOZE_ID }] }).catch(() => {});
    const fireAt = new Date(Date.now() + minutes * 60 * 1000);
    await LN.schedule({
      notifications: [
        {
          id: SNOOZE_ID,
          title: `Meong! Pengingat Tunda 💧`,
          body: `${catName} ngingetin lagi nih: ayo minum ${ml} ml cuy!`,
          largeBody: `Sudah ${minutes} menit nih! ${catName} nungguin kamu minum ${ml} ml biar nggak dehidrasi 🐾💧`,
          summaryText: `MeowMinum • Tunda`,
          channelId: pickChannel(soundEnabled),
          smallIcon: 'ic_stat_meow',
          largeIcon: 'ic_cat_notif',
          iconColor: '#0E9AD0',
          sound: soundEnabled ? 'meow.wav' : undefined,
          actionTypeId: ACTION_TYPE_ID,
          autoCancel: true,
          extra: { ml, snooze: true },
          schedule: { at: fireAt, allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function syncNativeWidget({ consumedMl = 0, targetMl = 2000, catName = 'Mochi', streak = 0, theme = 'aqua' } = {}) {
  const widget = window?.Capacitor?.Plugins?.MeowWidget;
  if (!widget || typeof widget.syncState !== 'function') return false;
  try {
    await widget.syncState({ consumedMl, targetMl, catName, streak, theme });
    return true;
  } catch {
    return false;
  }
}

export async function consumePendingNativeWidgetDrinks() {
  const widget = window?.Capacitor?.Plugins?.MeowWidget;
  if (!widget || typeof widget.consumePendingWidgetDrinks !== 'function') return 0;
  try {
    const res = await widget.consumePendingWidgetDrinks();
    return Number(res?.addedMl) || 0;
  } catch {
    return 0;
  }
}

export async function sendNativeTestNotification({
  catName = 'Mochi',
  delaySeconds = 1,
  soundEnabled = true,
  ml = 250,
} = {}) {
  const LN = getPlugin();
  if (!LN) return false;
  const perm = await getNativePermissionState();
  if (perm !== 'granted') return false;

  const id = delaySeconds <= 1 ? NOW_TEST_ID : TEST_ID;
  try {
    await LN.cancel({ notifications: [{ id }] }).catch(() => {});
    const fireAt = new Date(Date.now() + Math.max(1, delaySeconds) * 1000);
    await LN.schedule({
      notifications: [
        {
          id,
          title: `Meong! Waktunya Minum 💧`,
          body: `${catName} ngingetin: yuk minum ${ml} ml sekarang cuy!`,
          largeBody: `Tes notifikasi berhasil! ${catName} siap muncul di bagian atas layar HP-mu tepat jam minum dengan suara meong 🐾💧`,
          summaryText: `MeowMinum • ${catName}`,
          channelId: pickChannel(soundEnabled),
          smallIcon: 'ic_stat_meow',
          largeIcon: 'ic_cat_notif',
          iconColor: '#0E9AD0',
          sound: soundEnabled ? 'meow.wav' : undefined,
          actionTypeId: ACTION_TYPE_ID,
          autoCancel: true,
          extra: { ml, test: true },
          schedule: { at: fireAt, allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}
