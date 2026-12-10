/**
 * src/services/prayerNotifications.js
 *
 * Local prayer-time notifications for Expo / React Native.
 * Existing public exports are preserved.
 */

import { Platform } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { tL } from '../i18n/TranslationContext';

const PRAYER_NAME_EN = {
  'İmsak': 'Fajr',
  'Güneş': 'Sunrise',
  'Öğle': 'Dhuhr',
  'İkindi': 'Asr',
  'Akşam': 'Maghrib',
  'Yatsı': 'Isha',
};
const PRAYER_NAME_TR_BY_EN = Object.fromEntries(
  Object.entries(PRAYER_NAME_EN).map(([tr, en]) => [en, tr]),
);
// Payload names may already be localized in either language (depending on
// the language active when they were scheduled). Canonicalize to the
// Turkish key first, then localize from there — otherwise switching
// EN -> TR leaves prayer names in English ("Fajr vakti ...").
const canonicalPrayerName = (name) => {
  const raw = String(name ?? '').trim();
  return PRAYER_NAME_TR_BY_EN[raw] || raw;
};
const localizedPrayerName = (name) => {
  const canonical = canonicalPrayerName(name);
  return tL(canonical, PRAYER_NAME_EN[canonical] || canonical);
};

const PRAYER_NOTIFICATION_TYPE = 'prayer_reminder';
const FRIDAY_NOTIFICATION_TYPE = 'friday_reminder';
const KANDIL_NOTIFICATION_TYPE = 'kandil_reminder';
const REGAIP_NOTIFICATION_ID = 'regaip-kandili-greeting';

// Android notification channel settings are immutable after channel creation.
const PRAYER_CHANNEL_IDS = {
  soundAndVibration: 'prayer-reminders-v4-sound-vibration',
  soundOnly: 'prayer-reminders-v4-sound-only',
  vibrationOnly: 'prayer-reminders-v4-vibration-only',
  silent: 'prayer-reminders-v4-silent',
};

const PRAYER_VIBRATION_PATTERN = [0, 250, 250, 250];
const TR_CHAR_MAP = {
  İ: 'i', I: 'i', ı: 'i',
  Ş: 's', ş: 's',
  Ğ: 'g', ğ: 'g',
  Ü: 'u', ü: 'u',
  Ö: 'o', ö: 'o',
  Ç: 'c', ç: 'c',
};

let Notifications = null;
let notificationsLoadPromise = null;
let notificationsUnavailable = Platform.OS === 'web';
let unavailableReason = Platform.OS === 'web' ? 'web-unsupported' : null;
let notificationHandlerConfigured = false;
let channelsConfigured = false;

// Serialize schedule/cancel operations so fast setting changes cannot race.
let operationQueue = Promise.resolve();
let lastPrayerTimes = null;
let lastScheduleOptions = {};
let lastPreferenceSnapshot = null;
let _regaipGreetingInFlightDateKey = null;
let preferenceSubscription = null;
let scheduleCacheHydrated = false;

function logWarning(message, error) {
  if (__DEV__) {
    console.warn(message, error?.message ?? error ?? 'Bilinmeyen hata');
  }
}

function getNotificationPreferences(stateOverride) {
  try {
    const state = stateOverride ?? useAppStore.getState();
    const config = state?.widgetsConfig ?? {};
    const rawOffset = Number(config.reminderBeforeMinutes);

    return {
      soundEnabled: config.notificationSound !== false,
      vibrationEnabled: config.notificationVibrate !== false,
      notificationsEnabled: config.notificationsEnabled !== false,
      fridayReminder: config.fridayReminder === true,
      quietHoursEnabled: config.quietHoursEnabled === true,
      reminderBeforeMinutes: Number.isFinite(rawOffset)
        ? Math.min(120, Math.max(0, Math.floor(rawOffset)))
        : 15,
    };
  } catch (error) {
    logWarning('[Hilal] Bildirim tercihleri okunamadı:', error);

    return {
      soundEnabled: true,
      vibrationEnabled: true,
      notificationsEnabled: true,
      fridayReminder: false,
      quietHoursEnabled: false,
      reminderBeforeMinutes: 15,
    };
  }
}

function isWithinQuietHours(date, quietHoursEnabled) {
  if (!quietHoursEnabled || !(date instanceof Date)) return false;
  const hour = date.getHours();
  return hour >= 0 && hour < 5;
}

function getAndroidChannelId(preferences) {
  if (preferences.soundEnabled && preferences.vibrationEnabled) {
    return PRAYER_CHANNEL_IDS.soundAndVibration;
  }
  if (preferences.soundEnabled) {
    return PRAYER_CHANNEL_IDS.soundOnly;
  }
  if (preferences.vibrationEnabled) {
    return PRAYER_CHANNEL_IDS.vibrationOnly;
  }
  return PRAYER_CHANNEL_IDS.silent;
}

function installPreferenceWatcher() {
  if (
    Platform.OS === 'web' ||
    preferenceSubscription ||
    typeof useAppStore?.subscribe !== 'function'
  ) {
    return;
  }

  lastPreferenceSnapshot = getNotificationPreferences();

  preferenceSubscription = useAppStore.subscribe((state) => {
    const next = getNotificationPreferences(state);
    const previous = lastPreferenceSnapshot;

    if (!previous) {
      lastPreferenceSnapshot = next;
      return;
    }

    lastPreferenceSnapshot = next;

    const changed =
      previous.notificationsEnabled !== next.notificationsEnabled ||
      previous.soundEnabled !== next.soundEnabled ||
      previous.vibrationEnabled !== next.vibrationEnabled ||
      previous.reminderBeforeMinutes !== next.reminderBeforeMinutes ||
      previous.fridayReminder !== next.fridayReminder ||
      previous.quietHoursEnabled !== next.quietHoursEnabled;

    if (!changed) return;

    if (!next.notificationsEnabled) {
      cancelPrayerNotifications();
      return;
    }

    if (lastPrayerTimes?.length) {
      schedulePrayerNotifications(lastPrayerTimes, lastScheduleOptions);
    }
  });
}

installPreferenceWatcher();

async function hydrateScheduledPrayerCache(module) {
  if (scheduleCacheHydrated) return;
  scheduleCacheHydrated = true;

  if (typeof module?.getAllScheduledNotificationsAsync !== 'function') {
    return;
  }

  try {
    const scheduled = await module.getAllScheduledNotificationsAsync();

    const recovered = (scheduled ?? [])
      .filter(
        (notification) =>
          notification?.content?.data?.type === PRAYER_NOTIFICATION_TYPE
      )
      .map((notification) => {
        const data = notification?.content?.data ?? {};
        const offsetMinutes = Math.max(0, Number(data.offsetMinutes) || 0);
        const explicitTimestamp = Number(data.prayerTimestamp);

        const triggerValue =
          notification?.trigger?.date ??
          notification?.trigger?.value ??
          notification?.trigger?.timestamp;

        const triggerTimestamp =
          triggerValue == null ? NaN : new Date(triggerValue).getTime();

        const timestamp = Number.isFinite(explicitTimestamp)
          ? explicitTimestamp
          : Number.isFinite(triggerTimestamp)
            ? triggerTimestamp + offsetMinutes * 60 * 1000
            : NaN;

        if (!data.prayerName || !Number.isFinite(timestamp)) {
          return null;
        }

        return {
          name: String(data.prayerName),
          date: new Date(timestamp),
        };
      })
      .filter(Boolean);

    if (recovered.length > 0 && !lastPrayerTimes?.length) {
      lastPrayerTimes = recovered;
      lastScheduleOptions = {};
    }
  } catch (error) {
    logWarning('[Hilal] Önceden planlanan namaz bildirimleri okunamadı:', error);
  }
}

function configureNotificationHandler(module) {
  if (notificationHandlerConfigured) return;
  if (typeof module?.setNotificationHandler !== 'function') return;

  try {
    module.setNotificationHandler({
      handleNotification: async (notification) => {
        const type = notification?.request?.content?.data?.type;
        const isManagedNotification =
          type === PRAYER_NOTIFICATION_TYPE || type === FRIDAY_NOTIFICATION_TYPE || type === KANDIL_NOTIFICATION_TYPE;

        const shouldPlaySound =
          Platform.OS === 'android'
            ? true
            : !isManagedNotification || getNotificationPreferences().soundEnabled;

        return {
          shouldShowAlert: true,
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound,
          shouldSetBadge: false,
        };
      },
    });

    notificationHandlerConfigured = true;
  } catch (error) {
    logWarning('[Hilal] Bildirim handler kurulamadı:', error);
  }
}


function safeDateKeyFromDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function sendRegaipKandilGreetingOnce({ date = new Date(), enabled = true } = {}) {
  if (Platform.OS === 'web') return { ok: false, reason: 'web-unsupported' };
  if (!enabled) return { ok: false, reason: 'disabled' };

  const { isRegaip, dateKey, message, name } = (() => {
    try {
      // Lazy require to avoid hard dependency at module load.
      const { getRegaipKandiliInfo } = require('../utils/kandil');
      return getRegaipKandiliInfo(date);
    } catch {
      return { isRegaip: false, dateKey: safeDateKeyFromDate(date), message: 'Regaip Kandiliniz kutlu olsun', name: 'Regaip Kandili' };
    }
  })();

  if (!isRegaip || !dateKey) return { ok: false, reason: 'not-regaip-day' };
  if (_regaipGreetingInFlightDateKey === dateKey) return { ok: false, reason: 'in-flight' };

  try {
    const state = useAppStore.getState?.();
    const alreadySentKey = state?.regaipKandilNotifiedDateKey;
    if (alreadySentKey === dateKey) {
      return { ok: false, reason: 'already-sent' };
    }

    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) return { ok: false, reason: 'permission-denied' };
    _regaipGreetingInFlightDateKey = dateKey;

    const module = await getNotifications();
    if (!module || typeof module.scheduleNotificationAsync !== 'function') {
      return { ok: false, reason: 'unavailable' };
    }

    // Cancel same-id scheduled notification if any (defensive).
    try {
      if (typeof module.cancelScheduledNotificationAsync === 'function') {
        await module.cancelScheduledNotificationAsync(REGAIP_NOTIFICATION_ID);
      }
    } catch {}

    // Test modunda hemen tetikle; normal modda aynı gün içinde yakın zamanda tetikle.
    const triggerDate = new Date();
    triggerDate.setSeconds(triggerDate.getSeconds() + 2);

    await module.scheduleNotificationAsync({
      identifier: REGAIP_NOTIFICATION_ID,
      content: {
        title: name || 'Regaip Kandili',
        body: tL(message || 'Regaip Kandiliniz kutlu olsun', 'Blessed Regaip Kandili'),
        sound: false,
        data: {
          type: KANDIL_NOTIFICATION_TYPE,
          kandil: 'regaip',
          dateKey,
        },
      },
      trigger: { type: 'date', date: triggerDate },
    });

    // Mark as sent (store) + persist fallback key
    try {
      state?.setRegaipKandilNotifiedDateKey?.(dateKey);
    } catch {}
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('nida:kandil:regaip_notified_date', String(dateKey));
    } catch {}

    return { ok: true, reason: 'scheduled', dateKey };
  } catch (error) {
    logWarning('[Hilal] Regaip kandili bildirimi gönderilemedi:', error);
    return { ok: false, reason: 'error' };
  } finally {
    if (_regaipGreetingInFlightDateKey === dateKey) _regaipGreetingInFlightDateKey = null;
  }
}
export async function getNotifications() {
  if (notificationsUnavailable) return null;

  if (Notifications) {
    configureNotificationHandler(Notifications);
    return Notifications;
  }

  if (!notificationsLoadPromise) {
    notificationsLoadPromise = (async () => {
      try {
        const module = await import('expo-notifications');

        const hasRequiredApi =
          typeof module.getPermissionsAsync === 'function' &&
          typeof module.requestPermissionsAsync === 'function' &&
          typeof module.scheduleNotificationAsync === 'function';

        if (!hasRequiredApi) {
          notificationsUnavailable = true;
          unavailableReason = 'native-module-missing';
          logWarning('[Hilal] Bildirim API kullanılamıyor.');
          return null;
        }

        Notifications = module;
        configureNotificationHandler(module);
        await hydrateScheduledPrayerCache(module);

        return Notifications;
      } catch (error) {
        notificationsUnavailable = true;
        unavailableReason = error?.message ?? 'import-failed';
        logWarning('[Hilal] Bildirim modülü yüklenemedi:', error);
        return null;
      } finally {
        notificationsLoadPromise = null;
      }
    })();
  }

  return notificationsLoadPromise;
}

export function isNotificationsAvailable() {
  return !notificationsUnavailable;
}

export function getNotificationsUnavailableReason() {
  return unavailableReason;
}

async function ensurePrayerNotificationChannels(module) {
  if (Platform.OS !== 'android') return true;
  if (channelsConfigured) return true;

  if (typeof module?.setNotificationChannelAsync !== 'function') {
    logWarning('[Hilal] Android bildirim kanalı API kullanılamıyor.');
    return false;
  }

  try {
    const audioAttributes = {
      usage: module.AndroidAudioUsage?.NOTIFICATION ?? 5,
      contentType: module.AndroidAudioContentType?.SONIFICATION ?? 4,
    };

    const channelDefinitions = [
      {
        id: PRAYER_CHANNEL_IDS.soundAndVibration,
        name: tL('Namaz hatırlatmaları · Ses ve titreşim', 'Prayer reminders · Sound & vibration'),
        sound: 'default',
        vibrationEnabled: true,
      },
      {
        id: PRAYER_CHANNEL_IDS.soundOnly,
        name: tL('Namaz hatırlatmaları · Yalnızca ses', 'Prayer reminders · Sound only'),
        sound: 'default',
        vibrationEnabled: false,
      },
      {
        id: PRAYER_CHANNEL_IDS.vibrationOnly,
        name: tL('Namaz hatırlatmaları · Yalnızca titreşim', 'Prayer reminders · Vibration only'),
        sound: null,
        vibrationEnabled: true,
      },
      {
        id: PRAYER_CHANNEL_IDS.silent,
        name: tL('Namaz hatırlatmaları · Sessiz', 'Prayer reminders · Silent'),
        sound: null,
        vibrationEnabled: false,
      },
    ];

    for (const channel of channelDefinitions) {
      await module.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: module.AndroidImportance?.HIGH ?? 4,
        sound: channel.sound,
        enableVibrate: channel.vibrationEnabled,
        vibrationPattern: channel.vibrationEnabled ? PRAYER_VIBRATION_PATTERN : null,
        audioAttributes,
      });
    }

    channelsConfigured = true;
    return true;
  } catch (error) {
    logWarning('[Hilal] Android bildirim kanalları oluşturulamadı:', error);
    return false;
  }
}

function hasNotificationPermission(permission, module) {
  if (permission?.status === 'granted') return true;

  if (Platform.OS === 'ios') {
    const iosStatus = permission?.ios?.status;
    const ios = module?.IosAuthorizationStatus;

    return (
      iosStatus === ios?.AUTHORIZED ||
      iosStatus === ios?.PROVISIONAL ||
      iosStatus === ios?.EPHEMERAL
    );
  }

  return false;
}

export async function requestNotificationPermission(allowPrompt = true) {
  try {
    const module = await getNotifications();
    if (!module) return false;

    const channelsReady = await ensurePrayerNotificationChannels(module);
    if (!channelsReady) return false;

    const current = await module.getPermissionsAsync();
    if (hasNotificationPermission(current, module)) {
      return true;
    }

    if (!allowPrompt || current?.canAskAgain === false) {
      return false;
    }

    const requested = await module.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });

    return hasNotificationPermission(requested, module);
  } catch (error) {
    logWarning('[Hilal] Bildirim izni alınamadı:', error);
    return false;
  }
}

async function cancelScheduledPrayerNotifications(module) {
  if (
    !module ||
    typeof module.getAllScheduledNotificationsAsync !== 'function' ||
    typeof module.cancelScheduledNotificationAsync !== 'function'
  ) {
    return false;
  }

  try {
    const scheduled = await module.getAllScheduledNotificationsAsync();

    const managedNotifications = (scheduled ?? []).filter((notification) => {
      const type = notification?.content?.data?.type;
      return type === PRAYER_NOTIFICATION_TYPE || type === FRIDAY_NOTIFICATION_TYPE;
    });

    if (managedNotifications.length === 0) return true;

    const results = await Promise.allSettled(
      managedNotifications.map((notification) =>
        module.cancelScheduledNotificationAsync(notification.identifier)
      )
    );

    const failedCount = results.filter((r) => r.status === 'rejected').length;
    if (failedCount > 0) {
      logWarning(`[Hilal] ${failedCount} namaz bildirimi iptal edilemedi.`);
    }

    return failedCount === 0;
  } catch (error) {
    logWarning('[Hilal] Planlanmış bildirimler alınamadı:', error);
    return false;
  }
}

export function cancelPrayerNotifications() {
  return enqueueOperation(async () => {
    try {
      const module = await getNotifications();
      if (!module) return false;
      return await cancelScheduledPrayerNotifications(module);
    } catch (error) {
      logWarning('[Hilal] Namaz bildirimleri iptal edilemedi:', error);
      return false;
    }
  });
}

function enqueueOperation(operation) {
  const currentOperation = operationQueue.then(operation, operation);
  operationQueue = currentOperation.then(() => undefined, () => undefined);
  return currentOperation;
}

function toValidDate(value) {
  if (value == null) return null;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function getReminderOffset(options) {
  const requestedOffset = Number(options?.reminderBeforeMinutes);
  if (!Number.isFinite(requestedOffset)) return 0;
  return Math.min(24 * 60, Math.max(0, Math.floor(requestedOffset)));
}

function buildTrigger(module, date, channelId) {
  const dateType = module?.SchedulableTriggerInputTypes?.DATE;

  if (dateType) {
    return {
      type: dateType,
      date,
      ...(Platform.OS === 'android'
        ? {
            ...(channelId ? { channelId } : {}),
            allowWhileIdle: true,
          }
        : {}),
    };
  }

  return date;
}

function createNotificationIdentifier(prayerName, prayerDate, prefix = 'prayer') {
  const safeName = String(prayerName)
    .replace(/[İIıŞşĞğÜüÖöÇç]/g, (ch) => TR_CHAR_MAP[ch] || ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);

  return `${prefix}-${safeName || 'reminder'}-${prayerDate.getTime()}`;
}

async function scheduleSinglePrayerNotification(module, prayer, options = {}) {
  if (!module || !prayer?.name || !prayer.date) {
    return false;
  }

  const prayerName = String(prayer.name).trim();
  const prayerDate = toValidDate(prayer.date);

  if (!prayerName || !prayerDate) {
    logWarning(`[Hilal] ${prayer?.name ?? 'Namaz'} için geçersiz tarih.`);
    return false;
  }

  const preferences = getNotificationPreferences();
  const offset = getReminderOffset(options);
  const triggerDate = new Date(prayerDate.getTime() - offset * 60 * 1000);

  if (triggerDate.getTime() <= Date.now()) {
    return false;
  }

  if (isWithinQuietHours(triggerDate, preferences.quietHoursEnabled)) {
    if (__DEV__) {
      console.log(`[Hilal] ${prayerName} sessiz saatler (00:00-05:00) içinde olduğu için atlandı.`);
    }
    return false;
  }

  const channelId = getAndroidChannelId(preferences);

  const canonicalName = canonicalPrayerName(prayerName);
  const displayName = localizedPrayerName(prayerName);
  const content = {
    title: offset > 0
      ? tL(`${displayName} vakti yaklaşıyor`, `${displayName} time is approaching`)
      : tL(`${displayName} vakti`, `${displayName} time`),
    body:
      offset > 0
        ? tL(`${offset} dakika sonra ${displayName} vakti girecek.`, `${displayName} time is in ${offset} minutes.`)
        : tL(`${displayName} vakti girdi. Namazınızı hatırlayın.`, `${displayName} time has started. Remember your prayer.`),
    data: {
      type: PRAYER_NOTIFICATION_TYPE,
      prayerName: canonicalName,
      offsetMinutes: offset,
      prayerTimestamp: prayerDate.getTime(),
    },
    ...(Platform.OS === 'android'
      ? { channelId }
      : { sound: preferences.soundEnabled ? 'default' : null }),
  };

  const identifier = createNotificationIdentifier(canonicalName, prayerDate, 'prayer');
  const trigger = buildTrigger(module, triggerDate, channelId);

  try {
    await module.scheduleNotificationAsync({ identifier, content, trigger });
    return true;
  } catch (firstError) {
    logWarning(`[Hilal] ${prayerName} bildirimi ilk denemede planlanamadı:`, firstError);
    if (trigger instanceof Date) return false;

    try {
      await module.scheduleNotificationAsync({
        identifier,
        content,
        trigger: triggerDate,
      });
      return true;
    } catch (secondError) {
      logWarning(`[Hilal] ${prayerName} bildirimi ikinci denemede de planlanamadı:`, secondError);
      return false;
    }
  }
}

async function scheduleFridayReminders(module, uniquePrayers, preferences) {
  if (!preferences.fridayReminder) return 0;

  const channelId = getAndroidChannelId(preferences);
  let count = 0;

  const fridayDhuhrPrayers = uniquePrayers.filter((p) => {
    if (p.date.getDay() !== 5) return false;
    // Canonicalize first: an English payload name ("Dhuhr") would never
    // match the Turkish fragments below and the reminder was skipped in EN.
    const norm = canonicalPrayerName(p.name).replace(/[İIıŞşĞğÜüÖöÇç]/g, (c) => TR_CHAR_MAP[c] || c).toLowerCase();
    return norm.includes('ogle') || norm.includes('cuma');
  });

  for (const prayer of fridayDhuhrPrayers) {
    const triggerDate = new Date(prayer.date.getTime() - 45 * 60 * 1000);
    if (triggerDate.getTime() <= Date.now()) continue;
    if (isWithinQuietHours(triggerDate, preferences.quietHoursEnabled)) continue;

    const identifier = createNotificationIdentifier('cuma', prayer.date, 'friday');
    const trigger = buildTrigger(module, triggerDate, channelId);
    const content = {
      title: tL('Hayırlı Cumalar', 'Blessed Friday'),
      body: tL('Cuma namazı vaktine 45 dakika kaldı.', '45 minutes until Friday prayer time.'),
      data: {
        type: FRIDAY_NOTIFICATION_TYPE,
        prayerTimestamp: prayer.date.getTime(),
      },
      ...(Platform.OS === 'android'
        ? { channelId }
        : { sound: preferences.soundEnabled ? 'default' : null }),
    };

    try {
      await module.scheduleNotificationAsync({ identifier, content, trigger });
      count += 1;
    } catch {
      try {
        await module.scheduleNotificationAsync({ identifier, content, trigger: triggerDate });
        count += 1;
      } catch {}
    }
  }

  return count;
}

async function runSchedulePrayerNotifications(prayerTimes, options) {
  try {
    const module = await getNotifications();
    if (!module) return 0;

    if (!Array.isArray(prayerTimes)) {
      logWarning('[Hilal] Namaz vakitleri bir dizi olmalıdır.');
      return 0;
    }

    const preferences = getNotificationPreferences();

    const effectiveOptions = {
      ...options,
      reminderBeforeMinutes:
        options?.reminderBeforeMinutes == null
          ? preferences.reminderBeforeMinutes
          : options.reminderBeforeMinutes,
    };

    const validPrayers = prayerTimes
      .map((prayer) => {
        if (!prayer || typeof prayer.name !== 'string' || !prayer.name.trim()) {
          return null;
        }
        const date = toValidDate(prayer.date);
        return date ? { ...prayer, name: prayer.name.trim(), date } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    if (validPrayers.length === 0) {
      lastPrayerTimes = [];
      lastScheduleOptions = { ...options };
      await cancelScheduledPrayerNotifications(module);
      return 0;
    }

    lastPrayerTimes = validPrayers.map((p) => ({ ...p }));
    lastScheduleOptions = { ...options };

    installPreferenceWatcher();

    if (!preferences.notificationsEnabled) {
      await cancelScheduledPrayerNotifications(module);
      return 0;
    }

    const permitted = await requestNotificationPermission(true);
    if (!permitted) {
      if (__DEV__) console.log('[Hilal] Bildirim izni verilmedi.');
      return 0;
    }

    await cancelScheduledPrayerNotifications(module);

    const uniquePrayers = Array.from(
      new Map(
        validPrayers.map((prayer) => [
          `${prayer.name}:${prayer.date.getTime()}`,
          prayer,
        ])
      ).values()
    );

    lastPrayerTimes = uniquePrayers.map((p) => ({ ...p }));

    const results = [];
    for (const prayer of uniquePrayers) {
      try {
        results.push(
          await scheduleSinglePrayerNotification(module, prayer, effectiveOptions)
        );
      } catch (error) {
        logWarning(`[Hilal] ${prayer.name} bildirimi planlanamadı:`, error);
        results.push(false);
      }
    }

    const fridayScheduled = await scheduleFridayReminders(module, uniquePrayers, preferences);
    const scheduledCount = results.filter(Boolean).length + fridayScheduled;

    if (__DEV__) {
      console.log(`[Hilal] ${scheduledCount} namaz/cuma bildirimi planlandı.`);
    }

    return scheduledCount;
  } catch (error) {
    logWarning('[Hilal] Namaz bildirimleri planlanamadı:', error);
    return 0;
  }
}

export function schedulePrayerNotifications(prayerTimes = [], options = {}) {
  const safePrayerTimes = Array.isArray(prayerTimes) ? [...prayerTimes] : prayerTimes;
  const safeOptions = options && typeof options === 'object' ? { ...options } : {};

  return enqueueOperation(() =>
    runSchedulePrayerNotifications(safePrayerTimes, safeOptions)
  );
}

// Re-schedule with the last known payload when the app language changes,
// so already-booked notifications switch language too (the Home screen
// effect only runs while Home is mounted). Prayer names are canonicalized
// inside the scheduler, so a payload produced in the previous language
// still yields correctly localized titles/bodies.
export function reschedulePrayerNotificationsForLanguage() {
  if (!Array.isArray(lastPrayerTimes) || lastPrayerTimes.length === 0) {
    return Promise.resolve(0);
  }
  const payload = lastPrayerTimes.map((prayer) => ({ ...prayer }));
  const options = { ...(lastScheduleOptions || {}) };
  return schedulePrayerNotifications(payload, options);
}