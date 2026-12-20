/**
 * Native Android bridge for MeowMinum APK via Capacitor LocalNotifications.
 * Safely no-ops when running as a standard Web / PWA in a browser.
 */

const CHANNEL_ID = 'meowminum-alarm';
const ACTION_TYPE_ID = 'MEOW_REMIND_ACTIONS';
const DAILY_ID_BASE = 1000;
const DAILY_ID_MAX = 1999;
const SNOOZE_ID = 2001;
const TEST_ID = 2002;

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

export async function initNativeNotifications({ onDrinkAction, onSnoozeAction } = {}) {
  const LN = getPlugin();
  if (!LN) return false;

  try {
    await LN.createChannel({
      id: CHANNEL_ID,
      name: 'Pengingat Minum MeowMinum',
      description: 'Alarm pengingat jadwal minum air dengan suara meong kucing',
      importance: 5, // IMPORTANCE_HIGH -> heads-up pop-up / floating notification
      visibility: 1, // VISIBILITY_PUBLIC -> show on lock screen
      sound: 'meow.wav',
      vibration: true,
      lights: true,
      lightColor: '#0E9AD0',
    });
  } catch {
    // Channel may already exist or not supported on older API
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
    await LN.addListener('localNotificationActionPerformed', (event) => {
      const ml = Number(event?.notification?.extra?.ml) || 250;
      const actionId = event?.actionId;
      if (actionId === 'drink' && typeof onDrinkAction === 'function') {
        onDrinkAction(ml);
      } else if (actionId === 'snooze' && typeof onSnoozeAction === 'function') {
        onSnoozeAction(10, ml);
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

export async function syncNativeDailySchedules(schedules, catName = 'Mochi') {
  const LN = getPlugin();
  if (!LN) return false;

  const perm = await getNativePermissionState();
  if (perm !== 'granted') return false;

  try {
    // Cancel all existing daily reminder IDs (1000..1999)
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

    if (!enabled.length) return true;

    const notifications = enabled.slice(0, 50).map((s, idx) => {
      const [hStr, mStr] = s.time.split(':');
      const hour = Math.max(0, Math.min(23, Number(hStr) || 0));
      const minute = Math.max(0, Math.min(59, Number(mStr) || 0));
      const labelPart = s.label ? ` (${s.label})` : '';
      return {
        id: DAILY_ID_BASE + idx,
        title: `Meong! Waktunya Minum (${s.time}) 💧`,
        body: `${catName} ngingetin${labelPart}: ayo minum ${s.ml || 250} ml sekarang cuy!`,
        channelId: CHANNEL_ID,
        smallIcon: 'ic_stat_meow',
        iconColor: '#0E9AD0',
        sound: 'meow.wav',
        actionTypeId: ACTION_TYPE_ID,
        extra: { ml: s.ml || 250, schedId: s.id, time: s.time },
        schedule: {
          on: { hour, minute },
          repeats: true,
          allowWhileIdle: true,
        },
      };
    });

    await LN.schedule({ notifications });
    return true;
  } catch {
    return false;
  }
}

export async function scheduleNativeSnooze({ ml = 250, catName = 'Mochi', minutes = 10 } = {}) {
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
          channelId: CHANNEL_ID,
          smallIcon: 'ic_stat_meow',
          iconColor: '#0E9AD0',
          sound: 'meow.wav',
          actionTypeId: ACTION_TYPE_ID,
          extra: { ml },
          schedule: { at: fireAt, allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendNativeTestNotification({ catName = 'Mochi', delaySeconds = 1 } = {}) {
  const LN = getPlugin();
  if (!LN) return false;
  const perm = await getNativePermissionState();
  if (perm !== 'granted') return false;

  try {
    await LN.cancel({ notifications: [{ id: TEST_ID }] }).catch(() => {});
    const fireAt = new Date(Date.now() + Math.max(1, delaySeconds) * 1000);
    await LN.schedule({
      notifications: [
        {
          id: TEST_ID,
          title: `Meong! Waktunya Minum 💧`,
          body: `${catName} ngingetin: yuk minum segelas air dulu biar seger cuy!`,
          channelId: CHANNEL_ID,
          smallIcon: 'ic_stat_meow',
          iconColor: '#0E9AD0',
          sound: 'meow.wav',
          actionTypeId: ACTION_TYPE_ID,
          extra: { ml: 250 },
          schedule: { at: fireAt, allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}
