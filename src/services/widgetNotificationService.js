// src/services/widgetNotificationService.js
// NOT: Bu servis ismi tarihsel nedenle "widget" içeriyor ama aslında
// günlük motivasyon/hatırlatma bildirimidir. Ana ekran widget'ı ile
// doğrudan bağlantısı yoktur.

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  fetchTodayHijri,
  fetchIslamicNames,
} from './ummahContentApi';
import { tL } from '../i18n/TranslationContext';

const DAILY_NOTIFICATION_TYPE = 'daily_widget'; // geriye dönük uyumluluk
const DAILY_NOTIFICATION_HOUR = 8;
const DAILY_NOTIFICATION_MINUTE = 30;

/* ================================================================
   Hicri ay isimleri (Türkçe ve İngilizce karşılıkları)
   ================================================================ */
const HIJRI_MONTHS = {
  1:  { tr: 'Muharrem',      en: 'Muharram' },
  2:  { tr: 'Safer',         en: 'Safar' },
  3:  { tr: 'Rebîülevvel',   en: 'Rabi al-awwal' },
  4:  { tr: 'Rebîülâhir',    en: 'Rabi al-thani' },
  5:  { tr: 'Cemâziyelevvel',en: 'Jumada al-awwal' },
  6:  { tr: 'Cemâziyelâhir', en: 'Jumada al-thani' },
  7:  { tr: 'Recep',         en: 'Rajab' },
  8:  { tr: 'Şaban',         en: 'Shaban' },
  9:  { tr: 'Ramazan',       en: 'Ramadan' },
  10: { tr: 'Şevval',        en: 'Shawwal' },
  11: { tr: 'Zilkade',       en: 'Dhu al-Qidah' },
  12: { tr: 'Zilhicce',      en: 'Dhu al-Hijjah' },
};

/* ================================================================
   Özel günler (hicri ay-gün)
   ================================================================ */
const SPECIAL_DAYS = {
  '1-10':   { icon: '🌾', title: 'Aşure Günü', titleEn: 'Day of Ashura', msg: 'Bugün Aşure Günü. Oruç tutmak sünnettir.', msgEn: 'Today is Ashura. Fasting is a sunnah.' },
  '3-12':   { icon: '🌙', title: 'Mevlid Kandili', titleEn: 'Mawlid Night', msg: 'Peygamber Efendimizin doğduğu gece. Salavat ile ihya edin.', msgEn: 'The night the Prophet was born. Enliven it with salawat.' },
  '7-27':   { icon: '✨', title: 'Mirac Kandili', titleEn: "Mi'raj Night", msg: 'Mirac gecesi. Teheccüd namazı ve dua ile geçirin.', msgEn: "The night of Mi'raj. Spend it in tahajjud prayer and dua." },
  '8-15':   { icon: '🕯️', title: 'Berat Kandili', titleEn: 'Baraat Night', msg: 'Berat gecesi. Af ve mağfiret için dua edin.', msgEn: 'The night of Baraat. Pray for pardon and forgiveness.' },
  '9-1':    { icon: '🌘', title: 'Ramazan Başladı', titleEn: 'Ramadan Began', msg: 'Ramazan ayı başladı. Allah orucunuzu kabul etsin.', msgEn: 'The month of Ramadan has begun. May Allah accept your fast.' },
  '9-27':   { icon: '🌟', title: 'Kadir Gecesi', titleEn: 'Night of Power', msg: 'Bin aydan hayırlı gece. İbadetle geçirin.', msgEn: 'Better than a thousand months. Spend it in worship.' },
  '10-1':   { icon: '🎉', title: 'Ramazan Bayramı', titleEn: 'Eid al-Fitr', msg: 'Bayramınız mübarek olsun. Sevgi ve huzur dolu günler.', msgEn: 'Blessed Eid. May your days be full of love and peace.' },
  '12-10':  { icon: '🐑', title: 'Kurban Bayramı', titleEn: 'Eid al-Adha', msg: 'Bayramınız mübarek olsun. Kardeşlik ve paylaşım günleri.', msgEn: 'Blessed Eid. Days of brotherhood and sharing.' },
};

let notificationHandlerConfigured = false;

/* ================================================================
   Bildirim handler
   ================================================================ */
function configureNotificationHandler() {
  if (notificationHandlerConfigured) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  notificationHandlerConfigured = true;
}

/* ================================================================
   İzin
   ================================================================ */
export async function requestNotificationPermissions() {
  try {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    if (existingStatus === 'granted') return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    if (__DEV__) {
      console.warn('[Daily] Bildirim izni kontrol edilemedi:', error);
    }
    return false;
  }
}

/* ================================================================
   Temizlik
   ================================================================ */
async function cancelExistingDailyNotifications() {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync();

  const dailyNotifications = scheduled.filter(
    (n) => n.content?.data?.type === DAILY_NOTIFICATION_TYPE,
  );

  await Promise.all(
    dailyNotifications.map((n) =>
      Notifications.cancelScheduledNotificationAsync(n.identifier),
    ),
  );
}

/* ================================================================
   Hicri parse yardımcısı
   ================================================================ */
function parseHijri(hijri) {
  if (!hijri) return { day: null, month: null };

  // 1) Yapısal alanlar varsa (en güvenli)
  const day =
    hijri.day ??
    hijri.h_day ??
    (typeof hijri.date === 'string'
      ? Number(hijri.date.match(/^\d+/)?.[0])
      : null);

  let month = null;
  if (hijri.month && typeof hijri.month === 'object') {
    month = hijri.month.number ?? hijri.month.en ?? hijri.month.ar;
  } else if (typeof hijri.month === 'number') {
    month = hijri.month;
  } else if (typeof hijri.month === 'string') {
    const entry = Object.entries(HIJRI_MONTHS).find(
      ([, v]) =>
        v.tr.toLowerCase() === hijri.month.toLowerCase() ||
        v.en.toLowerCase() === hijri.month.toLowerCase(),
    );
    month = entry ? Number(entry[0]) : null;
  }

  // 2) formatted string'inden çıkarmayı dene
  if ((!day || !month) && typeof hijri.formatted === 'string') {
    const match = hijri.formatted.match(/^(\d+)\s+([^\d]+)/);
    if (match) {
      const d = Number(match[1]);
      const monthName = match[2].trim().toLowerCase();
      const entry = Object.entries(HIJRI_MONTHS).find(
        ([, v]) =>
          v.tr.toLowerCase() === monthName ||
          v.en.toLowerCase() === monthName,
      );
      if (!day) return { day: d, month: entry ? Number(entry[0]) : null };
      if (!month) month = entry ? Number(entry[0]) : null;
    }
  }

  return { day: day || null, month: month || null };
}

/* ================================================================
   Özel gün tespiti
   ================================================================ */
function detectSpecialDay(hijri) {
  const { day, month } = parseHijri(hijri);
  if (!day || !month) return null;
  return SPECIAL_DAYS[`${month}-${day}`] ?? null;
}

function isFriday(date = new Date()) {
  return date.getDay() === 5;
}

function isRamadan(hijri) {
  const { month } = parseHijri(hijri);
  return month === 9;
}

/* ================================================================
   İçerik hazırlama
   ================================================================ */
async function getDailyContent() {
  const [hijriResult, namesResult] = await Promise.allSettled([
    fetchTodayHijri(),
    fetchIslamicNames(1),
  ]);

  const hijri =
    hijriResult.status === 'fulfilled' ? hijriResult.value : null;

  if (hijriResult.status === 'rejected' && __DEV__) {
    console.warn('[Daily] Hicri tarih alınamadı:', hijriResult.reason);
  }

  const hijriText = tL(hijri?.formatted, hijri?.formattedEn) || '';

  // 1. Özel gün kontrolü
  const special = detectSpecialDay(hijri);
  if (special) {
    return {
      title: `${special.icon} ${tL(special.title, special.titleEn)}`,
      body: `${tL(special.msg, special.msgEn)}${hijriText ? `\n\n${hijriText}` : ''}`,
    };
  }

  // 2. Cuma kontrolü
  if (isFriday()) {
    return {
      title: tL('🕌 Cumanız mübarek olsun', '🕌 Blessed Friday'),
      body:
        tL('Bugün Cuma. Salavat getirmeyi ve Kehf Suresi okumayı unutmayın.', 'Today is Friday. Remember to send salawat and recite Surah al-Kahf.') +
        (hijriText ? `\n\n${hijriText}` : ''),
    };
  }

  // 3. Ramazan ayı kontrolü
  if (isRamadan(hijri)) {
    const islamicName =
      namesResult.status === 'fulfilled' && Array.isArray(namesResult.value)
        ? namesResult.value[0]
        : null;

    return {
      title: tL('🌘 Ramazan ayındasınız', '🌘 You are in Ramadan'),
      body:
        (islamicName
          ? `${tL('Günün İsmi', 'Name of the Day')}: ${islamicName.name || ''}${
              islamicName.arabic ? ` (${islamicName.arabic})` : ''
            }\n${tL(islamicName.meaning, islamicName.meaningEn) || ''}\n\n`
          : '') +
        tL('İftar ve sahur vakitlerini takip etmek için uygulamayı açın.', 'Open the app to follow iftar and sahur times.') +
        (hijriText ? `\n\n${hijriText}` : ''),
    };
  }

  // 4. Standart gün — günün İsmi
  const islamicName =
    namesResult.status === 'fulfilled' && Array.isArray(namesResult.value)
      ? namesResult.value[0]
      : null;

  if (islamicName) {
    const nameMeaning = tL(islamicName.meaning, islamicName.meaningEn);
    return {
      title: `📖 Hilal · ${hijriText || tL('Hayırlı Günler', 'Good day')}`,
      body:
        `${tL('Günün İsmi', 'Name of the Day')}: ${islamicName.name || ''}${
          islamicName.arabic ? ` (${islamicName.arabic})` : ''
        }` + (nameMeaning ? `\n${nameMeaning}` : ''),
    };
  }

  return {
    title: `📖 Hilal · ${hijriText || tL('Hayırlı Günler', 'Good day')}`,
    body: tL('Bugün Allah’ı zikretmek ve ibadetleri tazelemek için güzel bir gün. Detaylar için dokun.', 'A good day to remember Allah and renew your worship. Tap for details.'),
  };
}

/* ================================================================
   Planlama
   ================================================================ */
export async function scheduleDailyWidgetNotification() {
  configureNotificationHandler();

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    if (__DEV__) console.warn('[Daily] Bildirim izni verilmedi.');
    return false;
  }

  try {
    await cancelExistingDailyNotifications();

    const { title, body } = await getDailyContent();

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { type: DAILY_NOTIFICATION_TYPE },
        sound: 'default',
        channelId: Platform.OS === 'android' ? 'prayer-reminders-v4-sound-vibration' : undefined,
      },
      trigger: {
        hour: DAILY_NOTIFICATION_HOUR,
        minute: DAILY_NOTIFICATION_MINUTE,
        repeats: true,
      },
    });

    if (__DEV__) {
      console.log('[Daily] Günlük bildirim planlandı: 08:30');
    }

    return true;
  } catch (error) {
    if (__DEV__) {
      console.warn('[Daily] Bildirim planlanamadı:', error);
    }
    return false;
  }
}

export async function cancelDailyWidgetNotification() {
  try {
    await cancelExistingDailyNotifications();
    return true;
  } catch (error) {
    if (__DEV__) {
      console.warn('[Daily] Bildirim iptal edilemedi:', error);
    }
    return false;
  }
}

/* ================================================================
   Opsiyonel: isim temizleme (yeni kullanım için)
   ================================================================ */
export const scheduleDailyNotification = scheduleDailyWidgetNotification;
export const cancelDailyNotification = cancelDailyWidgetNotification;