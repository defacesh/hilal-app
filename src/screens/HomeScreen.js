// src/screens/HomeScreen.js
import React, {
  useState, useEffect, useCallback, useMemo, useRef, memo, forwardRef,
  createContext, useContext,
} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  Modal,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
  Animated,
  Easing,
  Platform,
  Share,
  AppState,
} from 'react-native';
import { AppText as Text } from '../components/AppText';
import { PressableScale } from '../components/PressableScale';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import {
  useAppStore,
  useHomePrefs,
  useReadingFontScale,
  useGlobalHaptic,
  useReadingMode,
  DEFAULT_WIDGETS_CONFIG,
} from '../store/useAppStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RADIUS, SPACING, softShadow } from '../theme/ui';
import { useBottomNavReserve } from '../hooks/useBottomNavReserve';
import { useReducedMotion as useReduceMotion } from '../hooks/useMotion';
import { EASE, MOTION } from '../theme/motion';
import {
  preloadHomeData, getActiveVakitSlot,
} from '../services/homePreloader';
import {
  schedulePrayerNotifications, isNotificationsAvailable, sendRegaipKandilGreetingOnce,
} from '../services/prayerNotifications';
import { localizeIslamicNames } from '../services/ummahContentApi';
import VakitContentCard from '../components/VakitContentCard';
import { getVakitBaslik } from '../data/vakitContent';
import { getRegaipKandiliInfo } from '../utils/kandil';
import SpotlightTour from '../components/SpotlightTour';
import { localizePlaceName } from '../utils/placeNames';
import { useTranslation, getCurrentLanguage, tL } from '../i18n/TranslationContext';

/* ================================================================
   GÜVENLİ MODÜL YÜKLEMELERİ & YARDIMCI FONKSİYONLAR
   ================================================================ */
const getModule = (mod) => (mod && mod.default ? mod.default : mod);

let WidgetUpdate = null;
try { WidgetUpdate = getModule(require('react-native-android-widget')); } catch {}

let Haptics = null;
try { Haptics = getModule(require('expo-haptics')); } catch {}

let RNCNetInfo = null;
try { RNCNetInfo = getModule(require('@react-native-community/netinfo')); } catch {}

let Clipboard = null;
try { Clipboard = getModule(require('expo-clipboard')); } catch {}

let LinearGradient = null;
try {
  const lg = require('expo-linear-gradient');
  LinearGradient = lg.LinearGradient || (lg.default && lg.default.LinearGradient) || null;
} catch {}

const hapticImpact = (style = 'light') => {
  try {
    const enabled = useAppStore.getState().globalHaptic;
    if (enabled === false) return;
    const H = getModule(Haptics);
    if (!H || typeof H.impactAsync !== 'function') return;
    const map = H.ImpactFeedbackStyle ?? {};
    const arg = style === 'medium' ? map.Medium
      : style === 'heavy' ? map.Heavy
      : map.Light;
    if (arg !== undefined) H.impactAsync(arg);
  } catch {}
};

const IS_WEB = Platform.OS === 'web';
const USE_NATIVE = !IS_WEB;
const HeroSurface = IS_WEB ? View : PressableScale;

const withAlpha = (color, alpha) => {
  const hex = String(color || '').replace('#', '').trim();
  const full = hex.length === 3
    ? hex.split('').map((char) => char + char).join('')
    : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(128, 128, 128, ${alpha})`;
  const value = parseInt(full, 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
};

const CALCULATION_SHORT_LABELS = {
  1: 'Karachi',
  2: 'ISNA',
  3: 'MWL',
  4: 'Makkah',
  5: 'Mısır',
  13: 'Diyanet',
};

const CALCULATION_SHORT_LABELS_EN = {
  5: 'Egypt',
};

const getCalculationLabel = (method, source) => {
  const labelOf = (id) => {
    const label = CALCULATION_SHORT_LABELS[id];
    return label ? tL(label, CALCULATION_SHORT_LABELS_EN[id] || label) : null;
  };
  if (source === 'aladhan') return labelOf(Number(method)) || 'Aladhan';
  if (source === 'diyanet' || Number(method) === 13) return 'Diyanet';
  return labelOf(Number(method)) || 'Diyanet';
};

const FOCUS_RING = {
  outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, outlineColor: '#D97706',
};

const STICKY_BAR_HEIGHT = 58;

const TouchableOpacity = memo(forwardRef(function TouchableOpacity({
  activeOpacity = 0.72, style, disabled, hitSlop, children, ...rest
}, ref) {
  return (
    <Pressable
      ref={ref}
      disabled={disabled}
      hitSlop={hitSlop ?? { top: 8, bottom: 8, left: 8, right: 8 }}
      {...rest}
      style={(state) => [
        typeof style === 'function' ? style(state) : style,
        state.pressed && { opacity: activeOpacity },
        IS_WEB && { cursor: disabled ? 'default' : 'pointer' },
        IS_WEB && state.hovered && !state.pressed && { opacity: 0.94 },
        IS_WEB && state.focused && FOCUS_RING,
      ]}
    >
      {children}
    </Pressable>
  );
}));

function useNetworkOffline() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let alive = true;
    let unsubscribe = null;

    if (RNCNetInfo) {
      if (typeof RNCNetInfo.fetch === 'function') {
        RNCNetInfo.fetch()
          .then((state) => {
            if (!alive) return;
            const offline = state?.isConnected === false || state?.isInternetReachable === false;
            setIsOffline(offline);
          })
          .catch(() => {});
      }
      if (typeof RNCNetInfo.addEventListener === 'function') {
        unsubscribe = RNCNetInfo.addEventListener((state) => {
          if (!alive) return;
          const offline = state?.isConnected === false || state?.isInternetReachable === false;
          setIsOffline(offline);
        });
      }
    } else if (IS_WEB && typeof window !== 'undefined') {
      const updateWebStatus = () => setIsOffline(navigator.onLine === false);
      updateWebStatus();
      window.addEventListener('online', updateWebStatus);
      window.addEventListener('offline', updateWebStatus);
      unsubscribe = () => {
        window.removeEventListener('online', updateWebStatus);
        window.removeEventListener('offline', updateWebStatus);
      };
    }

    return () => {
      alive = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  return isOffline;
}

async function copyText(text) {
  try {
    if (Clipboard?.setStringAsync) {
      await Clipboard.setStringAsync(text);
      return true;
    }
    if (IS_WEB && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  return false;
}

async function shareText(message) {
  if (IS_WEB) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ text: message });
        return 'shared';
      }
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
    return (await copyText(message)) ? 'copied' : 'failed';
  }
  try {
    await Share.share({ message });
    return 'shared';
  } catch {
    return 'failed';
  }
}

const FONT_SCALES = [1.0, 1.15, 1.3];
const FONT_LABELS = ['Aa', 'Aa+', 'Aa++'];
const FONT_NAMES = ['Normal', 'Büyük', 'Çok Büyük'];

const PRAYER_CONFIG = [
  { id: 'imsak',   name: 'İmsak',   nameEn: 'Fajr',     icon: 'weather-night',         isSunrise: false },
  { id: 'sunrise', name: 'Güneş',   nameEn: 'Sunrise',  icon: 'weather-sunset-up',     isSunrise: true  },
  { id: 'dhuhr',   name: 'Öğle',    nameEn: 'Dhuhr',    icon: 'weather-sunny',         isSunrise: false },
  { id: 'asr',     name: 'İkindi',  nameEn: 'Asr',      icon: 'weather-partly-cloudy', isSunrise: false },
  { id: 'maghrib', name: 'Akşam',   nameEn: 'Maghrib',  icon: 'weather-sunset-down',   isSunrise: false },
  { id: 'isha',    name: 'Yatsı',   nameEn: 'Isha',     icon: 'weather-night',         isSunrise: false },
];

const IMSAK_CONFIG = PRAYER_CONFIG.find((p) => p.id === 'imsak');

const QUICK_ACTIONS = [
  { key: 'qibla',    icon: 'compass-outline',      tint: '#0EA5E9', label: 'Kıble',   sub: 'Yönünü bul',   labelEn: 'Qibla',    subEn: 'Find direction',    prop: 'onOpenQibla'    },
  { key: 'zikir',    icon: 'finger-print-outline', tint: '#10B981', label: 'Zikir',   sub: 'Tesbihat',     labelEn: 'Dhikr',    subEn: 'Tasbihat',          prop: 'onOpenZikir'    },
  { key: 'dualar',   icon: 'heart-outline',        tint: '#F43F5E', label: 'Dualar',  sub: 'Gönül dili',   labelEn: 'Duas',     subEn: 'Language of heart', prop: 'onOpenDua'      },
  { key: 'calendar', icon: 'calendar-outline',     tint: '#F59E0B', label: 'Takvim',  sub: 'Hicri günler', labelEn: 'Calendar', subEn: 'Hijri days',        prop: 'onOpenCalendar' },
];

const VAKIT_ATMOSPHERE = {
  imsak: {
    glow: '#38BDF8',
    whisper: 'Seher vakti; kalbin Rabbine en yakın, duanın en berrak olduğu an.',
    whisperEn: 'The hour before dawn: when the heart is closest to its Lord and prayer is clearest.',
    salavat: { arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Sübhânallâhi ve bi-hamdihî', meaning: 'Allah’ı hamd ile tesbih ederim', meaningEn: 'Glory be to Allah and praise be to Him', target: 33 },
  },
  sunrise: {
    glow: '#F59E0B',
    whisper: 'Yeni bir gün doğuyor; şükür ve bereketle niyetini tazele.',
    whisperEn: 'A new day is rising; renew your intention with gratitude and blessings.',
    salavat: { arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', tr: 'Elhamdülillâhi Rabbil-âlemîn', meaning: 'Hamd, âlemlerin Rabbi Allah’a mahsustur', meaningEn: 'Praise be to Allah, Lord of the worlds', target: 33 },
  },
  dhuhr: {
    glow: '#EAB308',
    whisper: 'Günün telaşına kısa bir mola; ruhunu secdeyle dinlendir.',
    whisperEn: 'A short break from the day; rest your soul in prostration.',
    salavat: { arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ', tr: 'Estağfirullâhel-azîm', meaning: 'Yüce Allah’tan bağışlanma dilerim', meaningEn: 'I seek forgiveness from Allah, the Most Great', target: 33 },
  },
  asr: {
    glow: '#F97316',
    whisper: 'İkindi serinliği çökerken; geçen günün muhasebesiyle huzur bul.',
    whisperEn: 'As the afternoon cools; find peace in reflecting on the passing day.',
    salavat: { arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', tr: 'Allâhümme salli alâ Muhammed', meaning: 'Allah’ım, Efendimiz Muhammed’e salât eyle', meaningEn: 'O Allah, send blessings upon Muhammad', target: 33 },
  },
  maghrib: {
    glow: '#FB7185',
    whisper: 'Güneş batarken rahmet kapıları aralanır; şükürle akşamı karşıla.',
    whisperEn: 'As the sun sets, the gates of mercy open; welcome the evening with gratitude.',
    salavat: { arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', tr: 'Lâ ilâhe illallâh', meaning: 'Allah’tan başka ilâh yoktur', meaningEn: 'There is no deity but Allah', target: 33 },
  },
  isha: {
    glow: '#818CF8',
    whisper: 'Gecenin sükûneti kalbine insin; günün yorgunluğunu Rabbine bırak.',
    whisperEn: 'Let the quiet of the night settle in your heart; leave the day\'s fatigue with your Lord.',
    salavat: { arabic: 'اللَّهُ أَكْبَرُ', tr: 'Allâhu Ekber', meaning: 'Allah en büyüktür', meaningEn: 'Allah is the Greatest', target: 33 },
  },
};

const APPROACHING_MINUTES = 15;

const SHADOW_SOFT = Platform.select({
  web: { boxShadow: '0 6px 20px rgba(0,0,0,0.045)' },
  default: { shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
});
const SHADOW_HERO = Platform.select({
  web: { boxShadow: '0 20px 44px rgba(0,0,0,0.1)' },
  default: { shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 7 },
});

const pad = (v) => String(v).padStart(2, '0');

const normalizeTurkishTitle = (str) =>
  String(str ?? '')
    .replace(/İKINDI/g, 'İKİNDİ')
    .replace(/İkindi/g, 'İkindi')
    .replace(/IKINDI/g, 'İKİNDİ')
    .replace(/Imsak/g, 'İmsak')
    .replace(/IMSAK/g, 'İMSAK')
    .replace(/Ogle/g, 'Öğle')
    .replace(/OGLE/g, 'ÖĞLE')
    .replace(/Aksam/g, 'Akşam')
    .replace(/AKSAM/g, 'AKŞAM')
    .replace(/Yatsi/g, 'Yatsı')
    .replace(/YATSI/g, 'YATSI')
    .replace(/Gunes/g, 'Güneş')
    .replace(/GUNES/g, 'GÜNEŞ');

const getLocalDateString = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');

const getLocalDateTimeString = (d) =>
  `${getLocalDateString(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;

const toDate = (time, base = new Date(), offset = 0) => {
  if (!time) return null;
  const m = String(time).match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]), mn = Number(m[2]);
  if (h < 0 || h > 23 || mn < 0 || mn > 59) return null;
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  d.setHours(h, mn, 0, 0);
  return d;
};

const formatMinutes = (minutes) => {
  const total = Math.max(0, Math.ceil(minutes));
  if (total >= 60) {
    const h = Math.floor(total / 60), r = total % 60;
    return r === 0
      ? tL(`${h} saat`, `${h} hr`)
      : tL(`${h} saat ${r} dk`, `${h} hr ${r} min`);
  }
  if (total <= 1) return tL('1 dakikadan az', 'Less than 1 min');
  return tL(`${total} dakika`, `${total} min`);
};

const formatMinutesShort = (minutes) => {
  const total = Math.max(0, Math.ceil(minutes));
  if (total >= 60) {
    const h = Math.floor(total / 60), r = total % 60;
    return r === 0 ? tL(`${h} sa`, `${h} hr`) : tL(`${h} sa ${r} dk`, `${h} hr ${r} min`);
  }
  return tL(`${total} dk`, `${total} min`);
};

const formatBigDuration = (minutes) => {
  const total = Math.max(0, Math.ceil(minutes));
  if (total <= 1) return tL('<1 dk', '<1 min');
  if (total >= 60) {
    const h = Math.floor(total / 60), r = total % 60;
    return r === 0 ? tL(`${h} sa`, `${h} hr`) : tL(`${h} sa ${r} dk`, `${h} hr ${r} min`);
  }
  return tL(`${total} dk`, `${total} min`);
};

const formatClock = (d) =>
  d ? d.toLocaleTimeString(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR', { hour: '2-digit', minute: '2-digit' }) : '--:--';

const KERAHA_LOOKAHEAD_MINUTES = 60;

const KERAHA_WINDOWS = [
  {
    key: 'sunrise', prayerId: 'sunrise', duration: 45,
    title: 'Güneş doğuşu kerahatı',
    titleEn: 'Sunrise makruh time',
    reason: 'Güneş doğuşu çevresinde nafile namaz kılmak mekruhtur; bu süreçte nafileye ara veriniz.',
    reasonEn: 'Praying voluntary prayers around sunrise is disliked; pause voluntary prayers during this time.',
    icon: 'weather-sunrise',
  },
  {
    key: 'zeval', prayerId: 'dhuhr', offsetMinutes: -15, duration: 10,
    title: 'Zeval kerahatı',
    titleEn: 'Solar noon makruh time',
    reason: 'Zeval vakti çevresinde namaz kılmak mekruhtur; öğle ezanını bekleyiniz.',
    reasonEn: 'Praying around solar noon is disliked; wait for the Dhuhr adhan.',
    icon: 'weather-sunny',
  },
  {
    key: 'maghrib', prayerId: 'maghrib', duration: 45,
    title: 'Güneş batışı kerahatı',
    titleEn: 'Sunset makruh time',
    reason: 'Güneş batışı çevresinde nafile namaz kılmak mekruhtur; akşam ezanını bekleyiniz.',
    reasonEn: 'Praying voluntary prayers around sunset is disliked; wait for the Maghrib adhan.',
    icon: 'weather-sunset',
  },
];

const dateLabel = (d) =>
  d.toLocaleDateString(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });

const HIJRI_MONTHS_EN = {
  Muharrem: 'Muharram', Safer: 'Safar', Rebiülevvel: "Rabi' al-awwal", Rebiülahir: "Rabi' al-thani",
  Cemaziyelevvel: 'Jumada al-awwal', Cemaziyelahir: 'Jumada al-thani', Recep: 'Rajab', Şaban: "Sha'ban",
  Ramazan: 'Ramadan', Şevval: 'Shawwal', Zilkade: "Dhu al-Qi'dah", Zilhicce: 'Dhu al-Hijjah',
};
const hijriLabel = (h) => {
  if (!h || getCurrentLanguage() !== 'en') return h;
  let out = String(h);
  for (const [tr, en] of Object.entries(HIJRI_MONTHS_EN)) out = out.split(tr).join(en);
  return out;
};

const NOTICE_EN = {
  'Çevrimdışısınız. Kayıtlı vakitler gösteriliyor.': 'You are offline. Saved prayer times are shown.',
  'Yeni gün başladı, vakitler güncelleniyor.': 'A new day started, prayer times are updating.',
};
const ERROR_EN = {
  'Namaz vakitleri yüklenemedi.': 'Prayer times could not be loaded.',
  'Vakitler güncellenemedi.': 'Prayer times could not be updated.',
  'Veriler yenilenemedi.': 'Data could not be refreshed.',
};
const noticeText = (n) => (n ? tL(n, NOTICE_EN[n] || n) : n);
const errorText = (e) => (e ? tL(e, ERROR_EN[e] || e) : e);

const getGreeting = (now) => {
  const h = now.getHours();
  if (h >= 5 && h < 11) return tL('Hayırlı Sabahlar', 'Good morning');
  if (h >= 11 && h < 17) return tL('Hayırlı Günler', 'Good day');
  if (h >= 17 && h < 20) return tL('Hayırlı Akşamlar', 'Good evening');
  return tL('Hayırlı Geceler', 'Good night');
};

const darken = (color, t = 0.3) => {
  const hex = String(color || '').replace('#', '').trim();
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return color;
  const v = parseInt(full, 16);
  const f = (x) => Math.round(x * (1 - t));
  return `rgb(${f((v >> 16) & 255)}, ${f((v >> 8) & 255)}, ${f(v & 255)})`;
};

const prayerAccent = (id, themeOrFallback) => {
  const isThemeObj = themeOrFallback && typeof themeOrFallback === 'object';
  const theme = isThemeObj ? themeOrFallback : null;
  const fallback = isThemeObj ? theme.primary : themeOrFallback;
  const glow = (VAKIT_ATMOSPHERE[id] && VAKIT_ATMOSPHERE[id].glow) || fallback;
  return theme?.isLight ? darken(glow, 0.35) : glow;
};

const getGreetingIcon = (now) => {
  const h = now.getHours();
  if (h >= 5 && h < 11) return 'weather-sunset-up';
  if (h >= 11 && h < 17) return 'weather-sunny';
  if (h >= 17 && h < 20) return 'weather-sunset-down';
  return 'weather-night';
};

const clockText = (d) => (d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '--:--');

const formatCountdown = (targetDate, now) => {
  if (!targetDate) return '--:--';
  const diff = Math.max(0, targetDate.getTime() - now.getTime());
  const total = Math.floor(diff / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
};

function getNextPrayer(prayers, now, tomorrowImsak) {
  const candidates = prayers
    .filter((p) => !p.isSunrise)
    .map((p) => ({ ...p, date: toDate(p.time, now) }))
    .filter((p) => p.date && p.date > now)
    .sort((a, b) => a.date - b.date);

  if (candidates.length > 0) return candidates[0];

  const nextImsak = toDate(tomorrowImsak, now, 1);
  if (nextImsak) {
    return {
      id: IMSAK_CONFIG.id,
      name: tL(IMSAK_CONFIG.name, IMSAK_CONFIG.nameEn),
      icon: IMSAK_CONFIG.icon,
      time: tomorrowImsak,
      date: nextImsak,
      tomorrow: true,
    };
  }
  return null;
}

function getPreviousPrayerDate(prayers, now) {
  const past = prayers
    .filter((p) => !p.isSunrise)
    .map((p) => ({ ...p, date: toDate(p.time, now) }))
    .filter((p) => p.date && p.date <= now)
    .sort((a, b) => b.date - a.date);

  if (past.length > 0) return past[0].date;

  const isha = prayers.find((p) => p.id === 'isha');
  return isha ? toDate(isha.time, now, -1) : null;
}

function getKerahatInfo(prayers, now) {
  const windows = [];
  for (let dayOffset = 0; dayOffset <= 1; dayOffset += 1) {
    for (const def of KERAHA_WINDOWS) {
      const prayer = prayers.find((p) => p.id === def.prayerId);
      let start = toDate(prayer?.time, now, dayOffset);
      if (!start) continue;
      if (def.offsetMinutes) start = new Date(start.getTime() + def.offsetMinutes * 60000);
      const end = new Date(start.getTime() + def.duration * 60000);
      windows.push({ ...def, start, end, dayOffset });
    }
  }
  windows.sort((a, b) => a.start.getTime() - b.start.getTime());

  const decorate = (w, status) => {
    const totalMs = w.end.getTime() - w.start.getTime();
    const untilStartMs = w.start.getTime() - now.getTime();
    const untilEndMs = w.end.getTime() - now.getTime();
    return {
      status,
      title: tL(w.title, w.titleEn),
      reason: tL(w.reason, w.reasonEn),
      icon: w.icon,
      startTime: formatClock(w.start),
      endTime: formatClock(w.end),
      totalMinutes: w.duration,
      untilStartMinutes: Math.max(0, untilStartMs / 60000),
      remainingMinutes: untilEndMs <= 0 ? 0 : Math.max(0, untilEndMs / 60000),
      progress: untilEndMs > 0
        ? Math.min(1, Math.max(0, (now.getTime() - w.start.getTime()) / totalMs))
        : 0,
      tomorrow: w.dayOffset === 1,
    };
  };

  const active = windows.find((w) => now >= w.start && now < w.end);
  if (active) return decorate(active, 'active');

  const upcoming = windows.find((w) => {
    const untilStart = w.start.getTime() - now.getTime();
    return untilStart > 0 && untilStart <= KERAHA_LOOKAHEAD_MINUTES * 60000;
  });
  return upcoming ? decorate(upcoming, 'upcoming') : null;
}

function buildNotificationPayload(times, tomorrowImsak) {
  if (!times) return [];
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const entries = [
    ['İmsak', times.imsak, today],
    ['Güneş', times.sunrise, today],
    ['Öğle', times.dhuhr, today],
    ['İkindi', times.asr, today],
    ['Akşam', times.maghrib, today],
    ['Yatsı', times.isha, today],
    ['İmsak', tomorrowImsak, tomorrow],
  ];

  return entries
    .filter(([, time, base]) => Boolean(toDate(time, base)))
    .map(([name, time, base]) => ({
      name: tL(name, PRAYER_CONFIG.find((p) => p.name === name)?.nameEn || name),
      date: getLocalDateTimeString(toDate(time, base)),
    }));
}

const ActiveContext = createContext(true);

function useAlignedClock(periodMs, active = true) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) return undefined;
    let timer = null;
    let stopped = false;
    const tick = () => {
      if (stopped) return;
      setNow(new Date());
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      const delay = periodMs - (Date.now() % periodMs) + 20;
      timer = setTimeout(tick, delay);
    };
    schedule();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        tick();
      } else {
        clearTimeout(timer);
      }
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
      sub?.remove?.();
    };
  }, [periodMs, active]);
  return now;
}

function useCurrentTime(active = true) {
  return useAlignedClock(60000, active);
}

function useSecondClock(active = true) {
  return useAlignedClock(1000, active);
}

function useStaggeredEntrance(count, { delay = 0, duration = MOTION.slow, stagger = MOTION.stagger, start = true } = {}) {
  const [values] = useState(() =>
    Array.from({ length: count }, () => new Animated.Value(0)),
  );
  const reduce = useReduceMotion();

  useEffect(() => {
    if (!start) return;
    if (reduce) {
      values.forEach((v) => v.setValue(1));
      return;
    }

    const animations = values.map((v, i) =>
      Animated.timing(v, {
        toValue: 1,
        duration,
        delay: delay + i * stagger,
        easing: EASE.standard,
        useNativeDriver: USE_NATIVE,
      }),
    );
    Animated.parallel(animations).start();
    return () => animations.forEach((a) => a.stop?.());
  }, [values, delay, duration, stagger, start, reduce]);

  return values.map((v) => ({
    opacity: v,
    transform: [{
      translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }),
    }],
  }));
}

/* ================================================================
   SADE EDİTORYAL ATMOSFER & YARDIMCI BİLEŞENLER
   ================================================================ */
const Reveal = memo(function Reveal({ animStyle, children, style }) {
  return (
    <Animated.View style={[style, animStyle]}>
      {children}
    </Animated.View>
  );
});

const GradientFill = memo(function GradientFill({ colors, start, end, style, fallback }) {
  if (LinearGradient) {
    return (
      <LinearGradient
        pointerEvents="none"
        colors={colors}
        start={start}
        end={end}
        style={style}
      />
    );
  }
  return <View pointerEvents="none" style={[style, { backgroundColor: fallback || colors[0] }]} />;
});

const EditorialAtmosphere = memo(function EditorialAtmosphere({ glowColor, highContrast }) {
  if (highContrast) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <MaterialCommunityIcons
        name="star-four-points"
        size={10}
        color={glowColor}
        style={{ position: 'absolute', left: 22, top: 64, opacity: 0.24 }}
      />
      <MaterialCommunityIcons
        name="star-four-points"
        size={8}
        color={glowColor}
        style={{ position: 'absolute', right: 26, top: 76, opacity: 0.2 }}
      />
      <MaterialCommunityIcons
        name="star-crescent"
        size={120}
        color={glowColor}
        style={{
          position: 'absolute',
          right: -24,
          bottom: -24,
          opacity: 0.05,
          transform: [{ rotate: '-12deg' }],
        }}
      />
    </View>
  );
});

const AnimatedDot = memo(function AnimatedDot({ delay, color }) {
  const [a] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(a, { toValue: 1, duration: 520, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      Animated.timing(a, { toValue: 0, duration: 520, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [a, delay]);
  return (
    <Animated.View style={{
      width: 6, height: 6, borderRadius: 3, backgroundColor: color,
      marginHorizontal: 4,
      opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.22, 0.92] }),
      transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.15] }) }],
    }} />
  );
});

const LoadingScreen = memo(function LoadingScreen({ theme, subtitle, highContrast }) {
  const [fade] = useState(() => new Animated.Value(0));
  const isDark = theme.mode === 'dark' || theme.mode === 'oled' || highContrast;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE,
    }).start();
  }, [fade]);

  return (
    <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Animated.View style={{
        alignItems: 'center', paddingHorizontal: 32, opacity: fade,
        transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      }}>
        <View style={[styles.loadingOuterRing, {
          borderColor: highContrast ? '#FFFF00' : withAlpha(theme.primary, 0.2),
        }]}>
          <View style={[styles.loadingBadge, {
            backgroundColor: theme.surface,
            borderColor: highContrast ? '#FFFF00' : withAlpha(theme.primary, 0.45),
            borderWidth: highContrast ? 2 : 1.5,
            ...SHADOW_SOFT,
          }]}>
            <MaterialCommunityIcons name="star-crescent" size={34} color={theme.primary} />
          </View>
        </View>
        <Text
          accessibilityLabel="Bismillâhirrahmânirrahîm"
          style={[styles.bismillah, { color: theme.text, fontWeight: highContrast ? '900' : '600' }]}
        >
          بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </Text>
        <Text style={[styles.loadingSubtitle, { color: theme.textDim, fontWeight: highContrast ? '700' : '500' }]}>
          {tL("Rahman ve Rahîm olan\nAllah’ın adıyla", "In the name of Allah,\nthe Most Gracious, the Most Merciful")}
        </Text>
        <View style={[styles.loadingDivider, { backgroundColor: withAlpha(theme.primary, 0.35) }]} />
        <View style={{ flexDirection: 'row' }}>
          <AnimatedDot delay={0} color={theme.primary} />
          <AnimatedDot delay={180} color={theme.primary} />
          <AnimatedDot delay={360} color={theme.primary} />
        </View>
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.loadingStatus, { color: theme.textMuted, fontWeight: highContrast ? '900' : '600' }]}
        >
          {subtitle || tL('Hazırlanıyor…', 'Preparing…')}
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
});

const SectionHeader = memo(function SectionHeader({
  title, subtitle, rightAction, theme, fontScale, icon, highContrast,
}) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionTitleRow}>
        {icon ? (
          <View style={[styles.sectionIconBox, {
            backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.1),
            borderWidth: highContrast ? 2 : 1,
            borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.22),
          }]}>
            <MaterialCommunityIcons name={icon} size={15} color={theme.primary} />
          </View>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          {title ? (
            <Text
              accessibilityRole="header"
              style={[styles.sectionTitle, {
                color: theme.text,
                fontSize: 16 * fontScale,
                fontWeight: '800',
              }]}
            >
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text
              style={{
                color: theme.textDim,
                fontSize: 11.5 * fontScale,
                marginTop: 1,
                fontWeight: highContrast ? '700' : '500',
                lineHeight: 15 * fontScale,
              }}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction}
    </View>
  );
});

const Section = memo(function Section({
  title, subtitle, rightAction, theme, fontScale, children, style, icon, highContrast,
}) {
  return (
    <View style={[styles.section, style]}>
      {(title || rightAction) ? (
        <SectionHeader
          title={title}
          subtitle={subtitle}
          rightAction={rightAction}
          theme={theme}
          fontScale={fontScale}
          icon={icon}
          highContrast={highContrast}
        />
      ) : null}
      {children}
    </View>
  );
});

/* ================================================================
   SADE KAPSÜL SAYAÇ (SEGMENTED COUNTDOWN)
   ================================================================ */
const CountdownSegment = memo(function CountdownSegment({
  value, label, fontSize, theme, highlighted, highContrast, display = false,
}) {
  return (
    <View style={styles.countdownBlock}>
      <View style={[
        styles.countdownPill,
        display && styles.countdownPillDisplay,
        highlighted && {
          backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.14),
          borderRadius: RADIUS.md,
        },
      ]}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[
            styles.countdownValue,
            {
              fontSize,
              color: highlighted ? theme.primary : theme.text,
              fontWeight: '900',
            },
          ]}
        >
          {value}
        </Text>
        <Text style={[
          styles.countdownLabel,
          {
            color: highlighted ? theme.primary : theme.textDim,
            fontWeight: highContrast ? '900' : '700',
          },
        ]}>
          {label}
        </Text>
      </View>
    </View>
  );
});

const SegmentedCountdown = memo(function SegmentedCountdown({
  targetDate, fontScale, compact, theme, highContrast, accentFocus = false, display = false,
}) {
  const homeActive = useContext(ActiveContext);
  const live = useSecondClock(homeActive && !!targetDate);
  const diff = targetDate ? Math.max(0, targetDate.getTime() - live.getTime()) : 0;
  const total = Math.floor(diff / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const valueSize = display ? (compact ? 28 : 34) * fontScale : (compact ? 20 : 24) * fontScale;
  const lastHour = targetDate && diff > 0 && diff < 60 * 60 * 1000;
  const emphasize = accentFocus || lastHour;

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel={
        targetDate
          ? tL(`Kalan süre ${pad(h)} saat ${pad(m)} dakika ${pad(s)} saniye`, `${pad(h)} hours ${pad(m)} minutes ${pad(s)} seconds remaining`)
          : tL('Kalan süre hesaplanıyor', 'Calculating remaining time')
      }
      style={[
        styles.countdownTray,
        {
          backgroundColor: highContrast
            ? '#000000'
            : withAlpha(theme.text, 0.035),
          borderColor: emphasize
            ? (highContrast ? '#FFFF00' : withAlpha(theme.primary, 0.45))
            : (highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.7)),
          borderWidth: highContrast ? 2 : 1,
        },
      ]}
    >
      <CountdownSegment value={targetDate ? pad(h) : '--'} label={tL('SAAT', 'HR')} fontSize={valueSize} theme={theme} highlighted={lastHour} highContrast={highContrast} display={display} />
      <Text style={[styles.countdownColon, { color: emphasize ? theme.primary : theme.textDim, fontSize: valueSize * 0.72 }]}>:</Text>
      <CountdownSegment value={targetDate ? pad(m) : '--'} label={tL('DAKİKA', 'MIN')} fontSize={valueSize} theme={theme} highlighted={emphasize} highContrast={highContrast} display={display} />
      <Text style={[styles.countdownColon, { color: emphasize ? theme.primary : theme.textDim, fontSize: valueSize * 0.72 }]}>:</Text>
      <CountdownSegment value={targetDate ? pad(s) : '--'} label={tL('SANİYE', 'SEC')} fontSize={valueSize} theme={theme} highlighted={lastHour} highContrast={highContrast} display={display} />
    </View>
  );
});

const NextPrayerIcon = memo(function NextPrayerIcon({
  icon, approaching, glowColor, theme, size, containerSize, highContrast,
}) {
  const reduce = useReduceMotion();
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce || !approaching) {
      pulse.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [approaching, pulse, reduce]);

  const iconTone = approaching ? theme.primary : (glowColor || theme.primary);

  return (
    <Animated.View style={[
      styles.heroIconHalo,
      {
        width: containerSize + 8,
        height: containerSize + 8,
        borderRadius: (containerSize + 8) / 2,
        borderColor: highContrast ? '#FFFF00' : withAlpha(iconTone, 0.22),
        transform: [{
          scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }),
        }],
      },
    ]}>
      <View style={[
        styles.heroIcon,
        {
          backgroundColor: highContrast ? '#000000' : withAlpha(iconTone, 0.14),
          borderColor: highContrast ? '#FFFF00' : withAlpha(iconTone, 0.36),
          borderWidth: highContrast ? 2 : 1,
          width: containerSize,
          height: containerSize,
          borderRadius: containerSize / 2,
        },
      ]}>
        <MaterialCommunityIcons name={icon || 'star-crescent'} size={size} color={iconTone} />
      </View>
    </Animated.View>
  );
});

const ProgressBar = memo(function ProgressBar({ from, to, now, theme }) {
  const ratio = useMemo(() => {
    if (!from || !to || !now) return 0;
    const total = to.getTime() - from.getTime();
    if (total <= 0) return 1;
    return Math.min(1, Math.max(0, (now.getTime() - from.getTime()) / total));
  }, [from, to, now]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={styles.progressWrap}
    >
      <View style={[styles.progressTrack, { backgroundColor: withAlpha(theme.text, 0.08) }]}>
        <View style={[styles.progressFill, { width: `${ratio * 100}%`, backgroundColor: theme.primary }]} />
      </View>
      <View style={[styles.progressKnob, {
        left: `${ratio * 100}%`,
        backgroundColor: theme.primary,
        borderColor: theme.surface,
      }]} />
    </View>
  );
});

const OfflineBadge = memo(function OfflineBadge({ highContrast }) {
  return (
    <View
      accessibilityLabel={tL('Çevrimdışı mod', 'Offline mode')}
      style={[styles.offlinePill, {
        backgroundColor: highContrast ? '#000000' : 'rgba(217, 119, 6, 0.14)',
        borderColor: highContrast ? '#FFFF00' : 'rgba(217, 119, 6, 0.45)',
        borderWidth: highContrast ? 2 : 1,
      }]}
    >
      <Ionicons name="cloud-offline-outline" size={11} color={highContrast ? '#FFFF00' : '#D97706'} />
      <Text style={[styles.offlinePillText, {
        color: highContrast ? '#FFFF00' : '#D97706',
        fontWeight: '900',
      }]} numberOfLines={1}>
        {tL('Çevrimdışı', 'Offline')}
      </Text>
    </View>
  );
});

const ApproachingBadge = memo(function ApproachingBadge({ theme, fontScale, highContrast }) {
  return (
    <View style={[styles.approachingBadge, {
      backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.14),
      borderWidth: highContrast ? 2 : 1,
      borderColor: highContrast ? '#FFFF00' : withAlpha(theme.primary, 0.42),
    }]}>
      <View style={[styles.approachingDot, { backgroundColor: theme.primary }]} />
      <Text style={[styles.approachingText, {
        color: theme.primary, fontSize: 9 * fontScale, fontWeight: '900',
      }]}>
        {tL('VAKİT YAKLAŞIYOR', 'PRAYER APPROACHING')}
      </Text>
    </View>
  );
});

/* ================================================================
   ÜST BAŞLIK & TARİH BİLEŞENLERİ
   ================================================================ */
const DateChip = memo(function DateChip({ dateText, hijriText, theme, fontScale, highContrast }) {
  return (
    <View
      accessible
      accessibilityLabel={hijriText ? `${dateText}, ${hijriText}` : dateText}
      style={[styles.dateChip, {
        backgroundColor: highContrast ? '#000000' : withAlpha(theme.text, 0.04),
        borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.8),
        borderWidth: highContrast ? 1.5 : 1,
      }]}
    >
      <View style={[styles.dateChipDot, { backgroundColor: theme.primary }]} />
      <View style={styles.dateChipTexts}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{
            color: theme.text,
            fontSize: 12 * fontScale,
            fontWeight: '800',
            letterSpacing: -0.1,
          }}
        >
          {dateText}
        </Text>
        {hijriText ? (
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: theme.textDim,
              fontSize: 10.5 * fontScale,
              fontWeight: highContrast ? '700' : '600',
              marginTop: 1,
            }}
          >
            {hijriText}
          </Text>
        ) : null}
      </View>
    </View>
  );
});

const HomeHeader = memo(function HomeHeader({
  greeting, greetingIcon, district, locationA11y, onLocationPress,
  fontIdx, onFontPress, notificationsOn, onNotificationPress, notificationA11y,
  theme, fontScale, highContrast, compact = false, simple = false,
}) {
  const nameSize = (simple ? 22 : (compact ? 18 : 20)) * fontScale;
  const greetSize = (simple ? 12 : (compact ? 11 : 11.5)) * fontScale;
  return (
    <View style={[styles.header, compact && styles.headerCompact]}>
      <View style={styles.headerText}>
        <View style={styles.greetingRow}>
          <MaterialCommunityIcons
            name={greetingIcon}
            size={13 * Math.min(fontScale, 1.2)}
            color={highContrast ? '#FFFF00' : theme.primary}
          />
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            adjustsFontSizeToFit
            minimumFontScale={0.65}
            style={[styles.greetingText, {
              color: highContrast ? '#FFFF00' : theme.textDim,
              fontSize: greetSize,
              fontWeight: highContrast ? '900' : '700',
            }]}
          >
            {greeting}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onLocationPress}
          activeOpacity={0.7}
          style={[styles.locationPill, {
            backgroundColor: highContrast ? '#000000' : theme.surface,
            borderColor: highContrast ? '#FFFFFF' : theme.border,
            borderWidth: highContrast ? 2 : 1,
          }]}
          accessibilityRole="button"
          accessibilityLabel={locationA11y}
        >
          <Ionicons
            name="location"
            size={(simple ? 16 : 15) * Math.min(fontScale, 1.2)}
            color={theme.primary}
          />
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.72}
            ellipsizeMode="tail"
            style={[styles.brand, {
              color: theme.text,
              fontSize: nameSize,
              fontWeight: '900',
              flexShrink: 1,
            }]}
          >
            {district}
          </Text>
          <View style={[styles.locationChevron, {
            backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.12),
          }]}>
            <Ionicons
              name="chevron-down"
              size={12}
              color={theme.primary}
            />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.headerActions}>
        <FontScaleButton
          fontIdx={fontIdx}
          onPress={onFontPress}
          theme={theme}
          highContrast={highContrast}
          large={simple}
          compact={compact}
        />
        {!simple ? (
          <HeaderIconButton
            icon={notificationsOn ? 'notifications-outline' : 'notifications-off-outline'}
            badge={notificationsOn}
            badgeColor={theme.primary}
            onPress={onNotificationPress}
            theme={theme}
            active={notificationsOn}
            highContrast={highContrast}
            compact={compact}
            accessibilityLabel={notificationA11y}
          />
        ) : null}
      </View>
    </View>
  );
});

/* ================================================================
   BASİT MOD HERO KARTI — SADE EDİTORYAL VİTRİN
   ================================================================ */
const SimpleHero = memo(function SimpleHero({
  theme, fontScale, compact = false, dateText, hijriText, nextPrayer, now, isOffline,
  refreshing, onRefresh, onShare, onLongPress, highContrast, kerahatInfo,
  atmosphere, showCountdown = true,
}) {
  const glow = atmosphere?.glow || theme.primary;
  const minutesLeft = nextPrayer?.date
    ? Math.max(0, (nextPrayer.date.getTime() - now.getTime()) / 60000)
    : null;
  const isApproaching = minutesLeft !== null && minutesLeft > 0 && minutesLeft < APPROACHING_MINUTES;
  const statusLabel = kerahatInfo
    ? (kerahatInfo.status === 'active' ? tL('Kerahat vakti', 'Makruh time') : tL('Kerahat yaklaşıyor', 'Makruh time approaching'))
    : tL('Vakitler güncel', 'Prayer times up to date');
  const statusIcon = kerahatInfo ? 'alert-circle-outline' : 'checkmark-circle-outline';

  const heroSurfaceProps = IS_WEB ? {} : {
    onPress: onLongPress,
    onLongPress,
    haptic: 'light',
    accessibilityRole: 'button',
    accessibilityLabel: nextPrayer
      ? tL(`Sıradaki namaz ${nextPrayer.name}, saat ${nextPrayer.time}, ${formatMinutes(minutesLeft)} kaldı`, `Next prayer ${nextPrayer.name} at ${nextPrayer.time}, ${formatMinutes(minutesLeft)} left`)
      : tL('Vakit bilgisi', 'Prayer info'),
  };

  return (
    <HeroSurface
      {...heroSurfaceProps}
      style={[
        styles.simpleHero,
        {
          backgroundColor: theme.surface,
          borderColor: isApproaching ? theme.primary : (highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.9)),
          borderWidth: highContrast ? 2 : 1,
          padding: compact ? 16 : 20,
        },
        SHADOW_HERO,
        { shadowColor: highContrast ? '#FFFFFF' : theme.text },
      ]}
    >
      <EditorialAtmosphere glowColor={glow} highContrast={highContrast} />
      {!highContrast ? (
        <GradientFill
          colors={[withAlpha(glow, theme?.isLight ? 0.12 : 0.16), withAlpha(glow, 0)]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.65 }}
          fallback="transparent"
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <View style={styles.simpleHeroTop}>
        <DateChip
          dateText={dateText}
          hijriText={hijriText}
          theme={theme}
          fontScale={fontScale}
          highContrast={highContrast}
        />
        {isOffline ? <OfflineBadge highContrast={highContrast} /> : null}
      </View>

      <View style={styles.simpleHeroCenter}>
        <View style={styles.simpleHeroEyebrowRow}>
          <Text
            numberOfLines={1}
            style={[styles.simpleHeroEyebrow, {
              color: theme.primary,
              fontSize: 10.5 * fontScale,
              flexShrink: 1,
              minWidth: 0,
            }]}
          >
            {nextPrayer?.tomorrow ? tL('YARIN SIRADAKİ NAMAZ', 'NEXT PRAYER TOMORROW') : tL('SIRADAKİ NAMAZ', 'NEXT PRAYER')}
          </Text>
          {isApproaching ? (
            <ApproachingBadge theme={theme} fontScale={fontScale} highContrast={highContrast} />
          ) : null}
        </View>

        <View style={styles.simpleHeroMain}>
          <Text
            accessibilityRole="header"
            style={[styles.simpleHeroName, {
              color: theme.text,
              fontSize: (compact ? 36 : 42) * fontScale,
              lineHeight: (compact ? 42 : 48) * fontScale,
            }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
          >
            {nextPrayer?.name ?? '—'}
          </Text>

          <View style={styles.heroTimeInline}>
            <Ionicons name="time-outline" size={16} color={highContrast ? '#FFFF00' : theme.primary} />
            <Text
              style={[styles.simpleHeroTime, {
                color: highContrast ? '#FFFF00' : theme.primary,
                fontSize: 20 * fontScale,
                fontWeight: '900',
              }]}
              numberOfLines={1}
            >
              {nextPrayer?.time ?? '--:--'}
            </Text>
          </View>
        </View>
      </View>

      {showCountdown && nextPrayer?.date ? (
        <View style={styles.simpleHeroCountdownWrap}>
          <SegmentedCountdown
            targetDate={nextPrayer.date}
            fontScale={fontScale}
            compact={compact}
            display
            theme={theme}
            highContrast={highContrast}
            accentFocus={isApproaching}
          />
        </View>
      ) : null}

      {atmosphere?.whisper ? (
        <View style={[styles.whisperQuoteLine, {
          borderLeftColor: highContrast ? '#FFFF00' : withAlpha(glow, 0.55),
        }]}>
          <Text style={[styles.whisperText, {
            color: theme.textDim,
            fontSize: 12 * fontScale,
            lineHeight: 17.5 * fontScale,
          }]}>
            {tL(atmosphere.whisper, atmosphere.whisperEn)}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.simpleHeroStatus,
          {
            backgroundColor: kerahatInfo
              ? (highContrast ? '#000000' : withAlpha('#D97706', 0.12))
              : (theme.surfaceElevated || withAlpha(theme.text, 0.03)),
            borderColor: kerahatInfo
              ? (highContrast ? '#FFFF00' : withAlpha('#D97706', 0.45))
              : (highContrast ? '#FFFFFF' : theme.border),
            borderWidth: highContrast ? 2 : 1,
          },
        ]}
      >
        <Ionicons
          name={statusIcon}
          size={16 * Math.min(fontScale, 1.2)}
          color={kerahatInfo ? (highContrast ? '#FFFF00' : '#D97706') : theme.primary}
        />
        <Text
          style={[styles.simpleHeroStatusText, {
            color: theme.text,
            fontSize: 13 * fontScale,
            flex: 1,
            minWidth: 0,
          }]}
          numberOfLines={1}
        >
          {statusLabel}
        </Text>
      </View>

      <View style={[styles.simpleHeroFooter, { borderTopColor: withAlpha(theme.border, 0.75) }]}>
        <TouchableOpacity
          onPress={onShare}
          accessibilityRole="button"
          accessibilityLabel={tL('Vakitleri paylaş', 'Share prayer times')}
          style={[styles.simpleHeroActionBtn, {
            borderColor: highContrast ? '#FFFFFF' : theme.border,
            backgroundColor: theme.background,
            borderWidth: highContrast ? 2 : 1,
          }]}
        >
          <Ionicons name="share-outline" size={17} color={theme.primary} />
          <Text
            style={[styles.simpleHeroActionText, { color: theme.text, fontSize: 13 * fontScale }]}
            numberOfLines={1}
          >
            {tL('Paylaş', 'Share')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onRefresh}
          disabled={refreshing}
          accessibilityRole="button"
          accessibilityLabel={tL('Vakitleri yenile', 'Refresh prayer times')}
          style={[styles.simpleHeroActionBtn, {
            borderColor: highContrast ? '#FFFFFF' : theme.border,
            backgroundColor: theme.background,
            borderWidth: highContrast ? 2 : 1,
          }]}
        >
          {refreshing ? (
            <ActivityIndicator color={theme.primary} size="small" />
          ) : (
            <Ionicons name="refresh" size={17} color={theme.primary} />
          )}
          <Text
            style={[styles.simpleHeroActionText, { color: theme.text, fontSize: 13 * fontScale }]}
            numberOfLines={1}
          >
            {tL('Yenile', 'Refresh')}
          </Text>
        </TouchableOpacity>
      </View>
    </HeroSurface>
  );
});

/* ================================================================
   BASİT MOD VAKİT LİSTESİ
   ================================================================ */
const SimplePrayerList = memo(function SimplePrayerList({
  prayers, tomorrowImsak, now, nextPrayer, theme, fontScale, highContrast,
}) {
  const items = useMemo(() => {
    const base = prayers.map((p) => ({ ...p, tomorrow: false }));
    if (tomorrowImsak) {
      base.push({
        id: 'imsak-tomorrow',
        name: 'İmsak (Yarın)',
        icon: 'weather-night',
        time: tomorrowImsak,
        isSunrise: false,
        tomorrow: true,
      });
    }
    return base;
  }, [prayers, tomorrowImsak]);

  if (items.length === 0) return null;

  return (
    <View
      style={[
        styles.simpleListCard,
        {
          backgroundColor: theme.surface,
          borderColor: highContrast ? '#FFFFFF' : theme.border,
          borderWidth: highContrast ? 2 : 1,
        },
        SHADOW_SOFT,
        { shadowColor: highContrast ? '#FFFFFF' : theme.text },
      ]}
    >
      <View style={styles.simpleListHeaderRow}>
        <Text
          numberOfLines={1}
          style={[styles.simpleListHeader, { color: theme.textDim, fontSize: 11 * fontScale }]}
        >
          {tL('GÜNÜN NAMAZ VAKİTLERİ', "TODAY'S PRAYER TIMES")}
        </Text>
      </View>

      {items.map((p, idx) => {
        const date = toDate(p.time, now, p.tomorrow ? 1 : 0);
        const isPassed = !p.tomorrow && date && date <= now;
        const accent = prayerAccent(p.id, theme);
        const isNext = p.tomorrow
          ? nextPrayer?.tomorrow === true
          : (nextPrayer?.id === p.id && !nextPrayer?.tomorrow);
        const rowBg = isNext
          ? (highContrast ? '#000000' : withAlpha(theme.primary, 0.09))
          : 'transparent';

        let caption = null;
        if (p.tomorrow) caption = isNext ? tL('SIRADAKİ · YARIN', 'NEXT · TOMORROW') : tL('YARIN', 'TOMORROW');
        else if (isNext) caption = tL('SIRADAKİ', 'NEXT');

        return (
          <View
            key={p.id}
            accessible
            accessibilityLabel={tL(`${p.name}, saat ${p.time}${isNext ? ', sıradaki vakit' : ''}`, `${p.name} at ${p.time}${isNext ? ', next prayer' : ''}`)}
            style={[
              styles.simpleListRow,
              {
                backgroundColor: rowBg,
                borderTopWidth: idx === 0 || isNext ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: theme.border,
                borderColor: isNext ? theme.primary : 'transparent',
                borderWidth: isNext ? (highContrast ? 2 : 1.25) : 0,
                borderRadius: isNext ? RADIUS.lg : 0,
                marginHorizontal: isNext ? 6 : 0,
                marginVertical: isNext ? 4 : 0,
              },
            ]}
          >
            <View style={[styles.simpleListIcon, {
              backgroundColor: isNext
                ? theme.primary
                : withAlpha(accent, 0.14),
            }]}>
              <MaterialCommunityIcons
                name={p.icon}
                size={18 * Math.min(fontScale, 1.2)}
                color={isNext ? (highContrast ? '#000000' : '#FFFFFF') : accent}
              />
            </View>

            <View style={styles.simpleListNameCol}>
              <Text
                style={[
                  styles.simpleListName,
                  {
                    color: isNext ? theme.primary : (isPassed ? theme.textDim : theme.text),
                    fontSize: 16 * fontScale,
                    fontWeight: isNext ? '900' : '700',
                  },
                ]}
                numberOfLines={1}
              >
                {p.tomorrow ? tL('İmsak', 'Fajr') : p.name}
              </Text>
              {caption ? (
                <Text
                  numberOfLines={1}
                  style={[styles.simpleListCaption, {
                    color: isNext ? theme.primary : theme.textDim,
                    fontSize: 9.5 * fontScale,
                  }]}
                >
                  {caption}
                </Text>
              ) : null}
            </View>

            <View style={styles.simpleListRight}>
              <Text
                style={[
                  styles.simpleListTime,
                  {
                    color: isNext ? theme.primary : (isPassed ? theme.textDim : theme.text),
                    fontSize: 17.5 * fontScale,
                    fontWeight: '900',
                  },
                ]}
                numberOfLines={1}
              >
                {p.time}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
});

/* ================================================================
   STANDART MOD HERO KARTI — SADE EDİTORYAL VİTRİN
   ================================================================ */
const Hero = memo(function Hero({
  theme, compact, fontScale, isOffline, dateText, hijriText,
  nextPrayer, previousPrayerDate, now, refreshing, showProgress,
  showCountdown, onRefresh, onShare, onLongPress, onLayout, highContrast, kerahatInfo,
  calculationLabel, refreshNote, atmosphere,
}) {
  const glow = atmosphere?.glow || theme.primary;
  const minutesUntilNext = nextPrayer?.date
    ? Math.max(0, (nextPrayer.date.getTime() - now.getTime()) / 60000)
    : null;
  const isApproaching = minutesUntilNext !== null
    && minutesUntilNext > 0 && minutesUntilNext < APPROACHING_MINUTES;
  const statusLabel = kerahatInfo
    ? (kerahatInfo.status === 'active' ? tL('Kerahat vakti', 'Makruh time') : tL('Kerahat yaklaşıyor', 'Makruh time approaching'))
    : tL('Vakitler güncel', 'Prayer times up to date');
  const statusIcon = kerahatInfo ? 'alert-circle-outline' : 'checkmark-circle-outline';
  const dense = compact || fontScale > 1.15;
  const heroSurfaceProps = IS_WEB ? {} : {
    onPress: onLongPress,
    onLongPress,
    haptic: null,
    containerStyle: { borderRadius: RADIUS.hero },
  };

  const reduceMotion = useReduceMotion();
  const [refreshSpin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!refreshing || reduceMotion) {
      refreshSpin.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(Animated.timing(refreshSpin, {
      toValue: 1,
      duration: 900,
      easing: Easing.linear,
      useNativeDriver: USE_NATIVE,
    }));
    loop.start();
    return () => {
      loop.stop();
      refreshSpin.setValue(0);
    };
  }, [refreshing, reduceMotion, refreshSpin]);

  const refreshRotate = refreshSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const footerStatus = refreshing
    ? tL('Güncelleniyor...', 'Updating...')
    : (refreshNote === 'justUpdated' ? tL('Az önce güncellendi', 'Updated just now') : statusLabel);
  const btnSize = compact ? 32 : 36;
  const heroBtnStyle = (state) => [
    styles.heroIconBtn,
    {
      width: btnSize,
      height: btnSize,
      borderColor: state.hovered && !highContrast ? theme.primary : (highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.85)),
      backgroundColor: state.hovered
        ? withAlpha(theme.primary, 0.08)
        : withAlpha(theme.text, 0.03),
      borderWidth: highContrast ? 2 : 1,
    },
    IS_WEB && {
      transitionProperty: 'background-color, border-color, opacity, transform',
      transitionDuration: '160ms',
      transitionTimingFunction: 'ease',
    },
  ];

  const iconSize = dense ? 20 : 24;
  const containerSize = dense ? 42 : 50;
  const showStatus = !(isOffline && dense);

  return (
    <View onLayout={onLayout} style={[styles.heroShadowContainer, SHADOW_HERO, { shadowColor: highContrast ? '#FFFFFF' : theme.text }]}>
      <HeroSurface
        {...heroSurfaceProps}
        style={[styles.hero, {
          backgroundColor: theme.surface,
          borderColor: isApproaching ? theme.primary : (highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.9)),
          borderWidth: highContrast ? 2 : 1,
          borderRadius: RADIUS.hero,
          padding: compact ? 16 : 20,
        }]}
      >
        <EditorialAtmosphere glowColor={glow} highContrast={highContrast} />
        {!highContrast ? (
          <GradientFill
            colors={[withAlpha(glow, theme?.isLight ? 0.12 : 0.16), withAlpha(glow, 0)]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 0.65 }}
            fallback="transparent"
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        {/* ÜST ŞERİT: Tarih & Hızlı Eylemler */}
        <View style={[styles.heroTop, compact && { marginBottom: 10 }]}>
          <DateChip
            dateText={dateText}
            hijriText={hijriText}
            theme={theme}
            fontScale={fontScale}
            highContrast={highContrast}
          />
          <View style={styles.heroTopActions}>
            <PressableScale
              onPress={onShare}
              accessibilityLabel={tL('Vakitleri paylaş', 'Share prayer times')}
              haptic="light"
              scaleTo={0.94}
              style={heroBtnStyle}
            >
              <Ionicons name="share-outline" size={16} color={theme.text} />
            </PressableScale>
            <PressableScale
              onPress={onRefresh}
              disabled={refreshing}
              accessibilityLabel={refreshing ? tL('Yenileniyor', 'Refreshing') : tL('Yenile', 'Refresh')}
              haptic="medium"
              scaleTo={0.94}
              style={heroBtnStyle}
            >
              {refreshing && reduceMotion
                ? <ActivityIndicator color={theme.primary} size="small" />
                : (
                  <Animated.View style={{ transform: [{ rotate: refreshRotate }] }}>
                    <Ionicons name="refresh" size={16} color={theme.text} />
                  </Animated.View>
                )}
            </PressableScale>
          </View>
        </View>

        {/* MERKEZ ODAK */}
        <View style={styles.heroCenter}>
          <View style={styles.heroEyebrowRow}>
            <Text
              numberOfLines={1}
              style={[styles.heroEyebrow, {
                fontSize: 10.5 * fontScale,
                color: theme.primary,
                fontWeight: '800',
              }]}
            >
              {nextPrayer
                ? (nextPrayer.tomorrow ? tL('YARIN SIRADAKİ', 'NEXT PRAYER TOMORROW') : tL('SIRADAKİ NAMAZ', 'NEXT PRAYER'))
                : tL('VAKİT BİLGİSİ', 'PRAYER INFO')}
            </Text>
            {isApproaching ? (
              <ApproachingBadge theme={theme} fontScale={fontScale} highContrast={highContrast} />
            ) : null}
          </View>

          <View style={[styles.heroMainBlock, dense && { gap: 8 }]}>
            {nextPrayer ? (
              <NextPrayerIcon
                icon={nextPrayer.icon}
                approaching={isApproaching}
                glowColor={glow}
                theme={theme}
                size={iconSize}
                containerSize={containerSize}
                highContrast={highContrast}
              />
            ) : null}

            <Text
              accessibilityRole="header"
              style={[styles.heroTitle, {
                fontSize: (compact ? 38 : 46) * fontScale,
                color: theme.text,
                fontWeight: '900',
              }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              {nextPrayer?.name ?? '—'}
            </Text>

            <View style={styles.heroTimeInline}>
              <Ionicons name="time-outline" size={15} color={highContrast ? '#FFFF00' : theme.primary} />
              <Text style={[styles.heroTime, {
                fontSize: 18 * fontScale,
                color: highContrast ? '#FFFF00' : theme.primary,
                fontWeight: '800',
              }]}>
                {nextPrayer?.time ?? '--:--'}
              </Text>
            </View>
          </View>
        </View>

        {/* SAYAÇ */}
        {showCountdown ? (
          <SegmentedCountdown
            targetDate={nextPrayer?.date ?? null}
            fontScale={fontScale}
            compact={compact}
            now={now}
            display
            theme={theme}
            highContrast={highContrast}
            accentFocus={isApproaching}
          />
        ) : null}

        {/* İLERLEME ÇUBUĞU */}
        {showProgress && nextPrayer?.date && previousPrayerDate ? (
          <View style={styles.heroProgressWrap}>
            <ProgressBar
              from={previousPrayerDate}
              to={nextPrayer.date}
              now={now}
              theme={theme}
            />
            <View style={styles.heroProgressLabels}>
              <Text style={[styles.heroProgressLabel, { color: theme.textDim, fontSize: 10.5 * fontScale }]}>
                {clockText(previousPrayerDate)}
              </Text>
              <Text style={[styles.heroProgressLabel, { color: theme.textDim, fontSize: 10.5 * fontScale }]}>
                {nextPrayer.time}
              </Text>
            </View>
          </View>
        ) : null}

        {/* VAKTİN FISILTISI — SADE EDİTORYAL SATIR */}
        {atmosphere?.whisper ? (
          <View style={[styles.whisperQuoteLine, {
            borderLeftColor: highContrast ? '#FFFF00' : withAlpha(glow, 0.55),
          }]}>
            <Text style={[styles.whisperText, {
              color: theme.textDim,
              fontSize: 12 * fontScale,
              lineHeight: 17.5 * fontScale,
            }]}>
              {tL(atmosphere.whisper, atmosphere.whisperEn)}
            </Text>
          </View>
        ) : null}

        {/* ALT DURUM ÇUBUĞU */}
        <View style={[styles.heroFooter, { borderTopColor: withAlpha(theme.border, 0.7) }]}>
          <View style={styles.heroFooterStatus}>
            {isOffline ? <OfflineBadge highContrast={highContrast} /> : null}
            {showStatus ? (
              <React.Fragment>
                <Ionicons
                  name={refreshing ? 'refresh-outline' : statusIcon}
                  size={14}
                  color={kerahatInfo ? (highContrast ? '#FFFF00' : '#D97706') : theme.primary}
                />
                <Text style={[styles.heroFooterRemaining, {
                  color: theme.textDim,
                  fontWeight: highContrast ? '800' : '600',
                  fontSize: 11.5 * fontScale,
                  flexShrink: 1,
                }]} numberOfLines={1}>
                  {footerStatus}
                </Text>
                {!dense && !refreshing && refreshNote !== 'justUpdated' && calculationLabel ? (
                  <Text style={[styles.heroFooterMethodText, {
                    color: highContrast ? theme.text : theme.textMuted || theme.textDim,
                    fontSize: 10.5 * fontScale,
                  }]} numberOfLines={1}>
                    · {calculationLabel}
                  </Text>
                ) : null}
              </React.Fragment>
            ) : null}
          </View>
        </View>
      </HeroSurface>
    </View>
  );
});

/* ================================================================
   VAKTİN TESBİHİ KARTI
   ================================================================ */
const DailyDhikrPulseCard = memo(function DailyDhikrPulseCard({
  atmosphere, theme, fontScale, highContrast, onOpenZikir,
}) {
  const dhikrPool = useMemo(() => {
    const base = atmosphere?.salavat || VAKIT_ATMOSPHERE.dhuhr.salavat;
    const all = [base, ...Object.values(VAKIT_ATMOSPHERE).map((a) => a?.salavat).filter(Boolean)];
    return all.filter((s, i, arr) => s?.arabic && arr.findIndex((x) => x?.arabic === s.arabic) === i);
  }, [atmosphere]);

  const [dhikrIdx, setDhikrIdx] = useState(0);
  const salavat = dhikrPool[dhikrIdx % dhikrPool.length] || VAKIT_ATMOSPHERE.dhuhr.salavat;
  const glow = atmosphere?.glow || theme.primary;
  const [count, setCount] = useState(0);
  const [scale] = useState(() => new Animated.Value(1));
  const [prevDhikrKey, setPrevDhikrKey] = useState(salavat.arabic);

  if (prevDhikrKey !== salavat.arabic) {
    setPrevDhikrKey(salavat.arabic);
    setCount(0);
  }

  useEffect(() => {
    if (count < salavat.target) return undefined;
    hapticImpact('heavy');
    const id = setTimeout(() => {
      setDhikrIdx((i) => i + 1);
      setCount(0);
    }, 900);
    return () => clearTimeout(id);
  }, [count, salavat.target]);

  const handleTap = useCallback(() => {
    if (count >= salavat.target) return;
    hapticImpact('light');
    setCount((prev) => Math.min(salavat.target, prev + 1));
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.97, duration: 70, useNativeDriver: USE_NATIVE }),
      Animated.spring(scale, { toValue: 1, speed: 42, bounciness: 8, useNativeDriver: USE_NATIVE }),
    ]).start();
  }, [count, salavat.target, scale]);

  const ratio = Math.min(1, count / salavat.target);
  const completed = count >= salavat.target;
  const tagColor = highContrast ? '#FFFF00' : (theme.isLight ? darken(glow, 0.42) : glow);

  return (
    <Animated.View style={{ transform: [{ scale }], marginBottom: 16 }}>
      <Pressable
        onPress={handleTap}
        accessibilityRole="button"
        accessibilityLabel={tL(`Vaktin zikri: ${salavat.tr}. Şu an ${count} / ${salavat.target}. Saymak için dokun.`, `Dhikr of the hour: ${salavat.tr}. Currently ${count} / ${salavat.target}. Tap to count.`)}
        style={[styles.dhikrCard, {
          backgroundColor: theme.surface,
          borderColor: completed ? theme.primary : withAlpha(glow, 0.32),
          borderWidth: highContrast ? 2 : 1.2,
        }, SHADOW_SOFT]}
      >
        <View style={styles.dhikrHeader}>
          <View style={[styles.dhikrTag, {
            backgroundColor: highContrast ? '#000000' : withAlpha(glow, 0.13),
          }]}>
            <MaterialCommunityIcons name="hand-heart-outline" size={13} color={tagColor} />
            <Text style={[styles.dhikrTagText, { color: tagColor, fontSize: 10 * fontScale }]}>
              {tL('VAKTİN TESBİHİ · DOKUN', 'DHIKR OF THE HOUR · TAP')}
            </Text>
          </View>
          {typeof onOpenZikir === 'function' ? (
            <TouchableOpacity
              onPress={onOpenZikir}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={[styles.dhikrLinkChip, {
                backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.1),
              }]}
            >
              <Text style={{ color: theme.primary, fontSize: 11 * fontScale, fontWeight: '800' }}>
                {tL('Zikirmatik', 'Dhikr counter')}
              </Text>
              <Ionicons name="arrow-forward" size={12} color={theme.primary} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.dhikrBody}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.dhikrArabic, { color: theme.text, fontSize: 21 * fontScale }]}>
              {salavat.arabic}
            </Text>
            <Text style={[styles.dhikrTr, { color: theme.text, fontSize: 14 * fontScale }]}>
              {salavat.tr}
            </Text>
            <Text style={[styles.dhikrMeaning, { color: theme.textDim, fontSize: 11.5 * fontScale }]}>
              “{tL(salavat.meaning, salavat.meaningEn)}”
            </Text>
          </View>

          <View style={[styles.dhikrCounterOuter, {
            borderColor: completed ? theme.primary : withAlpha(theme.primary, 0.25),
          }]}>
            <View style={[styles.dhikrCounterCircle, {
              backgroundColor: completed ? theme.primary : withAlpha(theme.primary, 0.1),
              borderColor: theme.primary,
              borderWidth: highContrast ? 2 : 1.5,
            }]}>
              <Text style={[styles.dhikrCounterNum, {
                color: completed ? '#FFFFFF' : theme.primary,
                fontSize: 18 * fontScale,
              }]}>
                {count}
              </Text>
              <Text style={{
                color: completed ? 'rgba(255,255,255,0.88)' : theme.textDim,
                fontSize: 9.5 * fontScale,
                fontWeight: '700',
              }}>
                / {salavat.target}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.dhikrTrack, { backgroundColor: withAlpha(theme.text, 0.08) }]}>
          <View style={[styles.dhikrFill, { width: `${ratio * 100}%`, backgroundColor: theme.primary }]} />
        </View>
      </Pressable>
    </Animated.View>
  );
});

const StickyMiniHero = memo(function StickyMiniHero({
  anim, nextPrayer, theme, fontScale, onPress, highContrast, topInset = 0, visible = true,
}) {
  const homeActive = useContext(ActiveContext);
  const live = useSecondClock(homeActive && visible && !!nextPrayer?.date);
  const countdown = useMemo(
    () => formatCountdown(nextPrayer?.date, live),
    [nextPrayer?.date, live],
  );

  const [scale] = useState(() => new Animated.Value(1));
  const pressIn = () => Animated.spring(scale, {
    toValue: 0.97, useNativeDriver: USE_NATIVE, speed: 60, bounciness: 4,
  }).start();
  const pressOut = () => Animated.spring(scale, {
    toValue: 1, useNativeDriver: USE_NATIVE, speed: 60, bounciness: 4,
  }).start();

  return (
    <Animated.View
      style={[
        styles.stickyMini,
        {
          backgroundColor: highContrast
            ? theme.surface
            : withAlpha(theme.surface || theme.background, 0.96),
          borderBottomColor: theme.border,
          borderBottomWidth: highContrast ? 2 : StyleSheet.hairlineWidth,
          paddingTop: topInset,
          opacity: anim,
          transform: [{
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-(110 + topInset), 0],
            }),
          }],
          shadowColor: highContrast ? '#FFFFFF' : theme.text,
          ...(IS_WEB && !highContrast
            ? { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }
            : null),
        },
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={pressIn}
          onPressOut={pressOut}
          activeOpacity={1}
          style={styles.stickyMiniInner}
          accessibilityLabel={nextPrayer?.name
            ? tL(`Sıradaki namaz: ${nextPrayer.name}. Başa dönmek için dokun.`, `Next prayer: ${nextPrayer.name}. Tap to return to top.`)
            : tL('Sıradaki namaz bilinmiyor. Başa dönmek için dokun.', 'Next prayer unknown. Tap to return to top.')}
        >
          <View style={[styles.stickyMiniIcon, {
            backgroundColor: withAlpha(theme.primary, 0.14),
            borderWidth: highContrast ? 2 : 1,
            borderColor: highContrast ? '#FFFF00' : withAlpha(theme.primary, 0.35),
          }]}>
            <MaterialCommunityIcons
              name={nextPrayer?.icon || 'star-crescent'}
              size={18}
              color={theme.primary}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.stickyMiniEyebrow, {
              color: theme.primary, fontSize: 9.5 * fontScale,
              fontWeight: highContrast ? '900' : '800',
            }]}>
              {nextPrayer?.tomorrow ? tL('YARIN', 'TOMORROW') : tL('SIRADAKİ', 'NEXT')}
            </Text>
            <Text
              style={[styles.stickyMiniName, {
                color: theme.text, fontSize: 14.5 * fontScale,
                fontWeight: '900',
              }]}
              numberOfLines={1}
            >
              {nextPrayer?.name ?? '—'}
              <Text style={{ color: theme.textDim, fontWeight: '700' }}>
                {'  ·  '}{nextPrayer?.time ?? '--:--'}
              </Text>
            </Text>
          </View>
          <View style={[styles.stickyMiniCountdownBox, {
            backgroundColor: highContrast ? '#000000' : theme.primary,
            borderColor: highContrast ? '#FFFF00' : theme.primary,
            borderWidth: highContrast ? 2 : 1,
          }]}>
            <Text style={[styles.stickyMiniCountdown, {
              color: highContrast ? '#FFFF00' : '#FFFFFF', fontSize: 13 * fontScale,
              fontWeight: '900',
            }]}>
              {countdown}
            </Text>
          </View>
          <View style={styles.stickyMiniArrow}>
            <Ionicons name="chevron-up" size={16} color={theme.textDim} />
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
});

const KerahatCard = memo(function KerahatCard({ info, theme, fontScale, highContrast }) {
  const active = info.status === 'active';
  const accent = highContrast ? '#FFEB3B' : (theme.isLight ? '#B45309' : '#FBBF24');
  const bg = highContrast ? '#121212' : (theme.surfaceElevated || theme.surface);
  const fg = highContrast ? '#FFFFFF' : theme.text;
  const dim = highContrast ? '#E0E0E0' : theme.textDim;
  const countdownText = formatBigDuration(
    active ? info.remainingMinutes : info.untilStartMinutes,
  );
  const badge = active ? tL('ŞU ANDA', 'NOW') : (info.tomorrow ? tL('YARIN', 'TOMORROW') : tL('YAKLAŞIYOR', 'APPROACHING'));

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel={[
        info.title,
        active
          ? tL(`Kerahat başladı, bitmesine ${formatMinutes(info.remainingMinutes)} kaldı.`, `Makruh time started, ${formatMinutes(info.remainingMinutes)} remaining.`)
          : tL(`Kerahat başlamasına ${formatMinutes(info.untilStartMinutes)} kaldı.`, `Makruh time starts in ${formatMinutes(info.untilStartMinutes)}.`),
        active
          ? tL(`Kerahat bitmesine ${formatMinutes(info.remainingMinutes)} kaldı.`, `${formatMinutes(info.remainingMinutes)} until makruh time ends.`)
          : tL(`Başladıktan sonra bitmesine ${formatMinutes(info.remainingMinutes)} kaldı.`, `${formatMinutes(info.remainingMinutes)} until it ends after starting.`),
        tL(`Başlangıç ${info.startTime}, bitiş ${info.endTime}.`, `Start ${info.startTime}, end ${info.endTime}.`),
        info.reason,
      ].join(' ')}
      style={[
        styles.kerahatCard,
        {
          backgroundColor: bg,
          borderColor: highContrast ? '#FFFFFF' : withAlpha(accent, 0.45),
          borderWidth: highContrast ? 2 : 1.2,
          ...softShadow(highContrast),
        },
      ]}
    >
      <View style={styles.kerahatHeader}>
        <View style={[styles.kerahatIconWrap, { backgroundColor: withAlpha(accent, 0.14) }]}>
          <MaterialCommunityIcons name={info.icon} size={18} color={accent} />
        </View>
        <View style={styles.kerahatHeaderText}>
          <Text
            numberOfLines={1}
            style={[styles.kerahatEyebrow, { color: accent, fontSize: 9.5 * fontScale }]}
          >
            {tL('KERAHAT VAKTİ', 'MAKRUH TIME')}
          </Text>
          <Text
            numberOfLines={2}
            style={[styles.kerahatTitle, { color: fg, fontSize: 13.5 * fontScale }]}
          >
            {info.title}
          </Text>
        </View>
        <View style={[styles.kerahatBadge, {
          backgroundColor: highContrast ? '#000000' : withAlpha(accent, active ? 0.22 : 0.12),
          borderColor: highContrast ? '#FFFFFF' : withAlpha(accent, 0.5),
          borderWidth: highContrast ? 1.5 : 1,
        }]}>
          {active ? <View style={[styles.kerahatBadgeDot, { backgroundColor: accent }]} /> : null}
          <Text
            numberOfLines={1}
            style={{
              color: accent,
              fontSize: 9.5 * fontScale,
              fontWeight: '900',
              letterSpacing: 0.5,
            }}
          >
            {badge}
          </Text>
        </View>
      </View>

      <View style={styles.kerahatBody}>
        <View style={styles.kerahatCountdown}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            numberOfLines={1}
            style={[styles.kerahatBig, { color: accent, fontSize: 25 * fontScale }]}
          >
            {countdownText}
          </Text>
          <Text
            numberOfLines={2}
            style={{ color: dim, fontSize: 10.5 * fontScale, fontWeight: '700', lineHeight: 14 * fontScale }}
          >
            {active ? tL('Kerahat bitmesine kalan', 'Until makruh time ends') : tL('Kerahat başlamasına kalan', 'Until makruh time starts')}
          </Text>
        </View>

        <View style={[styles.kerahatTimeBox, {
          backgroundColor: highContrast ? '#000000' : withAlpha(accent, 0.09),
          borderColor: highContrast ? '#FFFFFF' : withAlpha(accent, 0.28),
          borderWidth: highContrast ? 1.5 : 1,
        }]}>
          <Text
            numberOfLines={1}
            style={{ color: dim, fontSize: 10 * fontScale, fontWeight: '700' }}
          >
            {tL('Süre', 'Duration')} · {formatBigDuration(info.totalMinutes)}
          </Text>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            numberOfLines={1}
            style={[styles.kerahatClock, { color: fg, fontSize: 14 * fontScale }]}
          >
            {info.startTime}–{info.endTime}
          </Text>
        </View>
      </View>

      {active ? (
        <View
          accessibilityLabel={tL(`Kerahat süresinin yüzde ${Math.round(info.progress * 100)} kadarı geçti`, `${Math.round(info.progress * 100)}% of the makruh time has passed`)}
          style={[styles.kerahatProgressTrack, { backgroundColor: highContrast ? '#FFFFFF' : withAlpha(accent, 0.2) }]}
        >
          <View style={[styles.kerahatProgressFill, {
            width: `${Math.round(info.progress * 100)}%`,
            backgroundColor: accent,
          }]} />
        </View>
      ) : null}

      <Text
        numberOfLines={3}
        style={{
          color: dim,
          fontSize: 11 * fontScale,
          lineHeight: 15 * fontScale,
          fontWeight: highContrast ? '700' : '500',
        }}
      >
        {info.reason}
      </Text>
    </View>
  );
});

const InfoAlert = memo(function InfoAlert({
  error, kerahatInfo, notice, onDismissNotice, onRetry, theme, fontScale, highContrast,
}) {
  if (error) {
    return (
      <PressableScale
        onPress={onRetry}
        accessibilityLabel={tL(`Hata: ${error}. Yenilemek için dokun.`, `Error: ${error}. Tap to refresh.`)}
        containerStyle={{ marginBottom: 12 }}
        style={[styles.alert, styles.alertError, highContrast && { borderColor: '#FF4500', backgroundColor: '#1A0000' }]}
      >
        <Ionicons name="alert-circle" size={20} color={highContrast ? '#FF4500' : '#EF4444'} />
        <Text
          style={[styles.alertText, {
            color: theme.text, fontSize: 12.5 * fontScale,
            lineHeight: 18 * fontScale,
            fontWeight: highContrast ? '700' : 'normal',
          }]}
          numberOfLines={2}
        >
          {error}
        </Text>
        <View style={[styles.alertAction, highContrast && { backgroundColor: '#FF4500' }]}>
          <Text style={{
            color: highContrast ? '#000000' : '#EF4444',
            fontSize: 11, fontWeight: '900',
          }}>
            {tL('Yenile', 'Refresh')}
          </Text>
        </View>
      </PressableScale>
    );
  }

  if (kerahatInfo) {
    return (
      <KerahatCard
        info={kerahatInfo}
        theme={theme}
        fontScale={fontScale}
        highContrast={highContrast}
      />
    );
  }

  if (notice) {
    return (
      <View accessibilityLiveRegion="polite" style={[styles.alert, {
        backgroundColor: theme.surfaceElevated || theme.surface,
        borderColor: withAlpha(theme.primary, 0.3),
        borderWidth: highContrast ? 2 : 1,
      }]}>
        <Ionicons name="sparkles-outline" size={20} color={theme.primary} />
        <Text
          style={[styles.alertText, {
            color: theme.text, fontSize: 12.5 * fontScale,
            lineHeight: 18 * fontScale,
            fontWeight: highContrast ? '700' : 'normal',
          }]}
          numberOfLines={2}
        >
          {notice}
        </Text>
        <TouchableOpacity
          onPress={onDismissNotice}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="close" size={16} color={theme.textMuted} />
        </TouchableOpacity>
      </View>
    );
  }

  return null;
});

const AnimatedPrayerCard = memo(function AnimatedPrayerCard({ active, children }) {
  const [scale] = useState(() => new Animated.Value(active ? 1.02 : 1));

  useEffect(() => {
    Animated.spring(scale, {
      toValue: active ? 1.02 : 1,
      useNativeDriver: USE_NATIVE,
      speed: 40,
      bounciness: 5,
    }).start();
  }, [active, scale]);

  return (
    <Animated.View style={[{ width: '100%' }, { transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
});

/* ================================================================
   VAKİT ŞERİDİ (GRID / COMPACT / LIST)
   ================================================================ */
const PrayerStripList = memo(function PrayerStripList({
  items, stateOf, theme, fontScale, highContrast,
}) {
  return (
    <View style={[styles.prayerListContainer, {
      backgroundColor: theme.surface,
      borderColor: highContrast ? '#FFFFFF' : theme.border,
      borderWidth: highContrast ? 2 : 1,
    }, SHADOW_SOFT]}>
      {items.map((p, index) => {
        const { isNext, isPassed } = stateOf(p);
        const accent = prayerAccent(p.id, theme);
        const isFirst = index === 0;
        const isLast = index === items.length - 1;
        const lineColor = isPassed
          ? withAlpha(theme.primary, 0.55)
          : (highContrast ? '#FFFFFF' : theme.border);
        const tint = isNext ? theme.primary : accent;
        return (
          <React.Fragment key={p.id}>
            <View
              accessible
              accessibilityLabel={`${p.name}, ${p.time}${isNext ? `, ${tL('sıradaki vakit', 'next prayer')}` : ''}`}
              style={[
                styles.prayerListRow,
                isNext && {
                  backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.08),
                },
              ]}
            >
              {isNext && !highContrast ? (
                <GradientFill
                  colors={[withAlpha(theme.primary, 0.2), withAlpha(theme.primary, 0.02)]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  fallback={withAlpha(theme.primary, 0.08)}
                  style={StyleSheet.absoluteFill}
                />
              ) : null}

              <View pointerEvents="none" style={styles.prayerListRail}>
                <View style={[styles.prayerListLine, {
                  backgroundColor: lineColor,
                  top: isFirst ? '50%' : 0,
                  bottom: isLast ? '50%' : 0,
                }]} />
              </View>

              <View style={[styles.prayerListIcon, {
                backgroundColor: isNext ? theme.primary : theme.surface,
                borderColor: isNext ? theme.primary : withAlpha(accent, 0.55),
                borderWidth: highContrast ? 2 : 1.5,
              }]}>
                {!isNext ? (
                  <View style={[StyleSheet.absoluteFill, {
                    borderRadius: 19,
                    backgroundColor: highContrast ? '#000000' : withAlpha(tint, 0.14),
                  }]} />
                ) : null}
                <MaterialCommunityIcons
                  name={p.icon}
                  size={18 * Math.min(fontScale, 1.2)}
                  color={isNext ? (highContrast ? '#000000' : '#FFFFFF') : tint}
                />
              </View>

              <View style={styles.prayerListNameCol}>
                <Text
                  numberOfLines={1}
                  style={[styles.prayerListName, {
                    color: isNext ? theme.primary : (isPassed ? theme.textDim : theme.text),
                    fontSize: 15 * fontScale,
                    fontWeight: isNext ? '900' : '700',
                  }]}
                >
                  {p.name}
                </Text>
                {isNext ? (
                  <Text
                    numberOfLines={1}
                    style={[styles.prayerListCaption, { color: theme.primary, fontSize: 9.5 * fontScale }]}
                  >
                    {tL('SIRADAKİ', 'NEXT')}
                  </Text>
                ) : null}
              </View>

              <View style={styles.prayerListRight}>
                <Text
                  numberOfLines={1}
                  style={[styles.prayerListTime, {
                    color: isNext ? theme.primary : (isPassed ? theme.textDim : theme.text),
                    fontSize: (isNext ? 19.5 : 16.5) * fontScale,
                    fontWeight: '900',
                  }]}
                >
                  {p.time}
                </Text>
              </View>
            </View>
            {!isLast ? (
              <View style={[styles.prayerListDivider, { backgroundColor: theme.border }]} />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
});

const PrayerStripCompact = memo(function PrayerStripCompact({
  items, stateOf, cellWidth, gap, theme, fontScale, highContrast,
}) {
  const w = cellWidth || 48;
  const roomy = w >= 80;
  const iconSize = (roomy ? 19 : 16) * Math.min(fontScale, 1.15);
  const nameBase = roomy ? 12 : 10.5;
  const timeBase = roomy ? 15 : 12.5;
  return (
    <View style={[styles.prayerCompactContent, { gap }]}>
      {items.map((p) => {
        const { isNext, isPassed } = stateOf(p);
        const accent = prayerAccent(p.id, theme);
        const cardBg = isNext ? theme.primary : theme.surface;
        const cardBorder = isNext
          ? (highContrast ? '#FFFF00' : theme.primary)
          : (highContrast ? '#FFFFFF' : theme.border);
        const fg = isNext ? (highContrast ? '#000000' : '#FFFFFF') : theme.text;
        return (
          <View
            key={p.id}
            accessible
            accessibilityLabel={`${p.name}, ${p.time}${isNext ? `, ${tL('sıradaki vakit', 'next prayer')}` : ''}`}
            style={[styles.prayerCompactCell, cellWidth ? { width: cellWidth } : { flex: 1 }]}
          >
            <View style={[styles.prayerCompactCard, {
              backgroundColor: cardBg,
              borderColor: cardBorder,
              borderWidth: highContrast ? 2 : (isNext ? 1.5 : 1),
              paddingVertical: roomy ? 11 : 9,
              opacity: isPassed && !isNext ? 0.72 : 1,
            }]}>
              {isNext && !highContrast ? (
                <GradientFill
                  colors={[theme.primary, darken(theme.primary, 0.28)]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  fallback={theme.primary}
                  style={StyleSheet.absoluteFill}
                />
              ) : null}
              <MaterialCommunityIcons
                name={p.icon}
                size={iconSize}
                color={isNext ? fg : accent}
              />
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                numberOfLines={1}
                style={[styles.prayerCompactName, {
                  color: isNext ? fg : theme.textDim,
                  fontSize: nameBase * fontScale,
                  fontWeight: highContrast ? '900' : '700',
                  alignSelf: 'stretch',
                }]}
              >
                {p.name}
              </Text>
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                numberOfLines={1}
                style={[styles.prayerCompactTime, {
                  color: fg,
                  fontSize: timeBase * fontScale,
                  fontWeight: '900',
                  alignSelf: 'stretch',
                }]}
              >
                {p.time}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
});

const PrayerStripGrid = memo(function PrayerStripGrid({
  items, stateOf, cellWidth, gap, theme, fontScale, highContrast,
}) {
  const w = cellWidth || 100;
  const tier = w < 76 ? 0 : (w < 104 ? 1 : 2);
  const iconSize = [15, 17, 19][tier] * Math.min(fontScale, 1.15);
  const nameBase = [10, 11, 12][tier];
  const timeBase = [14.5, 17, 19.5][tier];
  const iconBox = [30, 34, 38][tier];

  return (
    <View style={[styles.prayerStripContent, { gap }]}>
      {items.map((p) => {
        const { isNext, isPassed } = stateOf(p);
        const accent = prayerAccent(p.id, theme);

        const cardBg = isNext ? theme.primary : theme.surface;
        const cardBorder = isNext
          ? (highContrast ? '#FFFF00' : theme.primary)
          : (highContrast ? '#FFFFFF' : theme.border);
        const iconBg = isNext
          ? (highContrast ? '#000000' : 'rgba(255,255,255,0.22)')
          : (highContrast ? '#000000' : withAlpha(accent, 0.14));
        const iconColor = isNext ? (highContrast ? '#000000' : '#FFFFFF') : accent;
        const nameColor = isNext
          ? (highContrast ? '#000000' : 'rgba(255,255,255,0.92)')
          : theme.textDim;
        const timeColor = isNext
          ? (highContrast ? '#000000' : '#FFFFFF')
          : (isPassed ? theme.textDim : theme.text);

        return (
          <View
            key={p.id}
            style={[styles.prayerStripCell, cellWidth ? { width: cellWidth } : { flex: 1 }]}
          >
            <AnimatedPrayerCard active={isNext}>
              <View
                accessible
                accessibilityLabel={`${p.name}, ${p.time}${isNext ? `, ${tL('sıradaki vakit', 'next prayer')}` : ''}`}
                style={styles.prayerCardPress}
              >
                <View style={[
                  { borderRadius: RADIUS.xl },
                  isNext && styles.prayerCardActiveShadow,
                  isNext && { shadowColor: highContrast ? '#FFFFFF' : theme.primary },
                ]}>
                  <View
                    style={[
                      styles.prayerCard,
                      {
                        backgroundColor: cardBg,
                        borderColor: cardBorder,
                        borderWidth: highContrast ? 2 : 1,
                        opacity: isPassed && !isNext ? 0.78 : 1,
                      },
                    ]}
                  >
                    {isNext && !highContrast ? (
                      <GradientFill
                        colors={[theme.primary, darken(theme.primary, 0.28)]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        fallback={theme.primary}
                        style={StyleSheet.absoluteFill}
                      />
                    ) : null}

                    <View style={[styles.prayerCardTopRow]}>
                      <View style={[styles.prayerCardIcon, {
                        width: iconBox,
                        height: iconBox,
                        borderRadius: iconBox / 2,
                        backgroundColor: iconBg,
                      }]}>
                        <MaterialCommunityIcons name={p.icon} size={iconSize} color={iconColor} />
                      </View>
                      {isNext ? (
                        <View style={[styles.prayerActiveDot, {
                          backgroundColor: highContrast ? '#000000' : '#FFFFFF',
                        }]} />
                      ) : null}
                    </View>

                    <Text
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                      numberOfLines={1}
                      style={[styles.prayerCardName, {
                        color: nameColor,
                        fontSize: nameBase * fontScale,
                        fontWeight: highContrast ? '900' : '700',
                        alignSelf: 'stretch',
                      }]}
                    >
                      {p.name}
                    </Text>
                    <Text
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                      numberOfLines={1}
                      style={[styles.prayerCardTime, {
                        color: timeColor,
                        fontSize: timeBase * fontScale,
                        fontWeight: '900',
                        alignSelf: 'stretch',
                      }]}
                    >
                      {p.time}
                    </Text>
                  </View>
                </View>
              </View>
            </AnimatedPrayerCard>
          </View>
        );
      })}
    </View>
  );
});

const PrayerStrip = memo(function PrayerStrip({
  prayers, now, nextPrayer, theme, fontScale, highContrast,
  viewStyle = 'grid',
}) {
  const { width: windowWidth } = useWindowDimensions();
  const [stripW, setStripW] = useState(() => Math.max(0, windowWidth - 40));
  const GAP = 9;
  const COMPACT_GAP = 6;

  const items = useMemo(
    () => prayers.map((p) => ({ ...p, tomorrow: false })),
    [prayers],
  );

  if (items.length === 0) return null;

  const measure = (e) => {
    const w = Math.round(e.nativeEvent.layout.width);
    setStripW((prev) => (prev === w ? prev : w));
  };
  const stateOf = (p) => {
    const date = toDate(p.time, now);
    return {
      isPassed: Boolean(date && date <= now),
      isNext: Boolean(nextPrayer?.id === p.id && !nextPrayer?.tomorrow),
    };
  };

  const n = items.length;
  const fs = Math.max(1, fontScale);

  let body;
  if (viewStyle === 'list') {
    body = (
      <PrayerStripList
        items={items}
        stateOf={stateOf}
        theme={theme}
        fontScale={fontScale}
        highContrast={highContrast}
      />
    );
  } else if (viewStyle === 'compact') {
    const oneRowCell = stripW > 0 ? (stripW - COMPACT_GAP * (n - 1)) / n : 0;
    const cols = oneRowCell >= 46 * fs ? n : Math.max(1, Math.ceil(n / 2));
    const cellWidth = stripW > 0
      ? Math.floor((stripW - COMPACT_GAP * (cols - 1)) / cols)
      : null;
    body = (
      <PrayerStripCompact
        items={items}
        stateOf={stateOf}
        cellWidth={cellWidth}
        gap={COMPACT_GAP}
        theme={theme}
        fontScale={fontScale}
        highContrast={highContrast}
      />
    );
  } else {
    const cols = stripW >= 520 && n >= 6 ? n : Math.min(3, n);
    const cellWidth = stripW > 0
      ? Math.floor((stripW - GAP * (cols - 1)) / cols)
      : null;
    body = (
      <PrayerStripGrid
        items={items}
        stateOf={stateOf}
        cellWidth={cellWidth}
        gap={GAP}
        theme={theme}
        fontScale={fontScale}
        highContrast={highContrast}
      />
    );
  }

  return (
    <View onLayout={measure}>
      <View style={styles.stripHeader}>
        <Text
          numberOfLines={1}
          style={[styles.stripHeaderTitle, { color: theme.textDim, fontSize: 11 * fontScale }]}
        >
          {tL('BUGÜNÜN VAKİTLERİ', "TODAY'S PRAYERS")}
        </Text>
      </View>
      {body}
    </View>
  );
});

const CompactTimeline = memo(function CompactTimeline({ prayers, now, theme, fontScale, highContrast, language }) {
  const data = useMemo(() => {
    const items = prayers
      .filter((p) => !p.isSunrise)
      .map((p) => ({ ...p, date: toDate(p.time, now) }))
      .filter((p) => p.date)
      .sort((a, b) => a.date - b.date);
    const passedCount = items.filter((p) => p.date <= now).length;
    const nextItem = items[passedCount] || null;
    const remainingMs = nextItem ? nextItem.date.getTime() - now.getTime() : 0;
    const ratio = items.length > 0 ? passedCount / items.length : 0;
    return { items, passedCount, total: items.length, nextItem, remainingMs, ratio };
  }, [prayers, now]);

  if (data.total === 0) return null;

  const upperLocale = (language || 'tr') === 'en' ? 'en-US' : 'tr-TR';

  return (
    <View style={[styles.compactTimeline, {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderWidth: highContrast ? 2 : 1,
      borderRadius: RADIUS.xl,
    }, SHADOW_SOFT]}>
      <View style={styles.compactTimelineRow}>
        <View style={[styles.compactTimelineIcon, {
          backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.12),
          borderWidth: highContrast ? 2 : 1,
          borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.28),
          borderRadius: RADIUS.md,
        }]}>
          <MaterialCommunityIcons name="timelapse" size={20} color={theme.primary} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.compactTimelineLabel, {
            color: theme.textDim, fontSize: 10 * fontScale,
            fontWeight: highContrast ? '900' : '800',
          }]}>
            {tL('BUGÜNKÜ İLERLEME', "TODAY'S PROGRESS")}
          </Text>
          <Text style={[styles.compactTimelineValue, {
            color: theme.text, fontSize: 14.5 * fontScale,
            fontWeight: '900',
          }]}>
            {tL(
              `${data.passedCount} / ${data.total} vakit${data.nextItem ? ` · ${formatMinutesShort(data.remainingMs / 60000)} kaldı` : ' · Tamamlandı'}`,
              `${data.passedCount} / ${data.total} prayers${data.nextItem ? ` · ${formatMinutesShort(data.remainingMs / 60000)} left` : ' · Completed'}`,
            )}
          </Text>
        </View>
        <View style={[styles.compactTimelineBadge, {
          backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.12),
        }]}>
          <Text style={[styles.compactTimelineNext, {
            color: theme.primary, fontSize: 11.5 * fontScale,
            fontWeight: '900',
          }]}>
            {data.nextItem ? data.nextItem.name.toLocaleUpperCase(upperLocale) : '✓'}
          </Text>
        </View>
      </View>

      <View style={styles.stepDotsRow}>
        {data.items.map((item, idx) => {
          const done = idx < data.passedCount;
          const active = idx === data.passedCount;
          return (
            <View
              key={item.id}
              style={[
                styles.stepDotSegment,
                {
                  backgroundColor: done
                    ? theme.primary
                    : active
                      ? withAlpha(theme.primary, 0.35)
                      : withAlpha(theme.text, 0.08),
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
});

const NotificationsCard = memo(function NotificationsCard({
  enabled, reminderMinutes, onOpenSettings, theme, fontScale, highContrast, language,
}) {
  const label = enabled
    ? (reminderMinutes === 0
      ? tL('Vakit girdiğinde hatırlat', 'Remind at prayer time')
      : tL(`Vakitten ${reminderMinutes} dk önce hatırlat`, `Remind ${reminderMinutes} min before prayer`))
    : tL('Bildirimler kapalı', 'Notifications off');
  return (
    <PressableScale
      onPress={onOpenSettings}
      accessibilityLabel={tL(`Hatırlatmalar. ${label}. Ayarlamak için dokun.`, `Reminders. ${label}. Tap to go to settings.`)}
      style={[styles.notifCard, {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: highContrast ? 2 : 1,
      }, SHADOW_SOFT]}
    >
      <View style={[styles.notifCardIcon, {
        backgroundColor: highContrast ? '#000000' : withAlpha(enabled ? theme.primary : theme.textMuted, 0.12),
        borderWidth: highContrast ? 2 : 1,
        borderColor: highContrast ? '#FFFFFF' : withAlpha(enabled ? theme.primary : theme.textMuted, 0.25),
      }]}>
        <Ionicons
          name={enabled ? 'notifications' : 'notifications-off'}
          size={19}
          color={enabled ? theme.primary : theme.textMuted}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{
          color: theme.textDim, fontSize: 10 * fontScale,
          fontWeight: highContrast ? '900' : '800', letterSpacing: 0.6,
        }}>
          {tL('HATIRLATMALAR', 'REMINDERS')}
        </Text>
        <Text
          style={{
            color: theme.text, fontSize: 14 * fontScale,
            fontWeight: '900', marginTop: 2,
          }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.textDim} />
    </PressableScale>
  );
});

/* ================================================================
   2x2 BENTO HIZLI ERİŞİM KARTLARI
   ================================================================ */
const QuickAction = memo(function QuickAction({ icon, tint, label, sub, onPress, theme, fontScale, highContrast }) {
  const accent = highContrast ? '#FFFF00' : (tint || theme.primary);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${label}. ${sub}`}
      containerStyle={styles.bentoCell}
      style={[styles.quickAction, {
        backgroundColor: theme.surface,
        borderColor: highContrast ? '#FFFFFF' : theme.border,
        borderWidth: highContrast ? 2 : 1,
        borderRadius: RADIUS.xl,
        shadowColor: highContrast ? '#FFFFFF' : theme.text,
      }]}
    >
      <View style={styles.quickActionTop}>
        <View style={[styles.quickActionIcon, {
          backgroundColor: highContrast ? '#000000' : withAlpha(accent, 0.12),
          borderWidth: highContrast ? 2 : 1,
          borderColor: highContrast ? '#FFFFFF' : withAlpha(accent, 0.28),
        }]}>
          <Ionicons name={icon} size={20} color={accent} />
        </View>
        <Ionicons name="arrow-up-outline" size={15} color={theme.textDim} style={{ transform: [{ rotate: '45deg' }] }} />
      </View>
      <View style={styles.quickActionBottom}>
        <Text
          numberOfLines={1}
          style={[styles.quickActionLabel, {
            color: theme.text, fontSize: 14 * fontScale,
            fontWeight: '900',
          }]}
        >
          {label}
        </Text>
        <Text
          numberOfLines={1}
          style={{
            color: theme.textDim, fontSize: 11 * fontScale,
            fontWeight: '600',
            marginTop: 1,
          }}
        >
          {sub}
        </Text>
      </View>
    </PressableScale>
  );
});

const QuickActions = memo(function QuickActions({ props, theme, fontScale, highContrast }) {
  const available = QUICK_ACTIONS.filter((a) => typeof props[a.prop] === 'function');
  if (available.length === 0) return null;

  return (
    <View style={styles.bentoGrid}>
      {available.map((action) => (
        <QuickAction
          key={action.key}
          icon={action.icon}
          tint={action.tint}
          label={tL(action.label, action.labelEn)}
          sub={tL(action.sub, action.subEn)}
          onPress={props[action.prop]}
          theme={theme}
          fontScale={fontScale}
          highContrast={highContrast}
        />
      ))}
    </View>
  );
});

/* ================================================================
   HAT MADALYONLU GÜNÜN İSİMLERİ
   ================================================================ */
const NAME_ORIGIN_EN = { 'Arapça': 'Arabic', 'Türkçe': 'Turkish', 'Farsça': 'Persian' };

const NameRow = memo(function NameRow({ item, gender, theme, fontScale, highContrast }) {
  const { language } = useTranslation();
  const isEn = (language || 'tr') === 'en';
  const displayOrigin = isEn ? (item?.originEn || NAME_ORIGIN_EN[item?.origin] || item?.origin) : item?.origin;
  const displayMeaning = isEn ? (item?.meaningEn || item?.meaning) : item?.meaning;
  const isFemale = gender === 'female';
  const accentBg = isFemale
    ? withAlpha('#E11D48', 0.1)
    : withAlpha(theme.primary, 0.11);
  const badgeColor = isFemale
    ? (highContrast ? '#FF80AB' : '#E11D48')
    : theme.primary;
  const iconName = isFemale ? 'female' : 'male';
  const label = isFemale ? tL('KIZ İSMİ', 'GIRL NAME') : tL('ERKEK İSMİ', 'BOY NAME');
  const placeholder = isFemale ? tL('Kız ismi', 'Girl name') : tL('Erkek ismi', 'Boy name');

  return (
    <View style={styles.nameRow}>
      <View style={[styles.nameArabicMedallion, {
        backgroundColor: highContrast ? '#000000' : withAlpha(badgeColor, 0.08),
        borderColor: highContrast ? '#FFFFFF' : withAlpha(badgeColor, 0.3),
        borderWidth: highContrast ? 2 : 1.25,
      }]}>
        {item?.arabic ? (
          <Text
            style={[styles.nameArabicText, {
              color: theme.text, fontSize: 22 * fontScale,
              fontWeight: highContrast ? '900' : '700',
            }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
          >
            {item.arabic}
          </Text>
        ) : (
          <MaterialCommunityIcons name="star-crescent" size={24} color={badgeColor} />
        )}
      </View>

      <View style={styles.nameInfo}>
        <View style={styles.nameMetaRow}>
          <View style={[styles.genderChip, {
            backgroundColor: accentBg,
          }]}>
            <Ionicons name={iconName} size={10} color={badgeColor} />
            <Text style={[styles.genderChipText, {
              color: badgeColor, fontSize: 9 * fontScale,
              fontWeight: '900',
            }]}>
              {label}
            </Text>
          </View>
          {item?.origin ? (
            <Text
              style={[styles.nameOrigin, {
                color: theme.textMuted, fontSize: 10.5 * fontScale,
                fontWeight: '600',
              }]}
              numberOfLines={1}
            >
              · {displayOrigin}
            </Text>
          ) : null}
        </View>

        <Text
          style={[styles.nameTitle, {
            color: theme.text, fontSize: 18 * fontScale,
            fontWeight: '900',
          }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {item?.name || placeholder}
        </Text>

        <Text
          style={[styles.nameMeaning, {
            color: theme.textDim, fontSize: 12.5 * fontScale,
            lineHeight: 18 * fontScale,
            fontWeight: highContrast ? '700' : '500',
          }]}
          numberOfLines={3}
        >
          {displayMeaning || tL('İsim bilgisi bulunamadı.', 'Name information not found.')}
        </Text>
      </View>
    </View>
  );
});

const DailyNamesCard = memo(function DailyNamesCard({ female, male, theme, fontScale, highContrast }) {
  return (
    <View style={[styles.namesCard, {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderWidth: highContrast ? 2 : 1,
      borderRadius: RADIUS.xl,
    }, SHADOW_SOFT]}>
      <NameRow item={female} gender="female" theme={theme} fontScale={fontScale} highContrast={highContrast} />
      <View style={[styles.namesDivider, {
        backgroundColor: theme.border,
        height: highContrast ? 2 : StyleSheet.hairlineWidth,
      }]} />
      <NameRow item={male} gender="male" theme={theme} fontScale={fontScale} highContrast={highContrast} />
    </View>
  );
});

const HeaderIconButton = memo(function HeaderIconButton({
  icon, badge, badgeColor, onPress, theme, accessibilityLabel, active, highContrast, compact = false,
}) {
  const size = compact ? 38 : 42;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={[styles.roundButtonSmall, {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: theme.surface,
        borderColor: highContrast ? '#FFFFFF' : theme.border,
        borderWidth: highContrast ? 2 : 1,
      }]}
    >
      <Ionicons name={icon} size={19} color={active ? theme.text : theme.textDim} />
      {badge ? (
        <View style={[
          styles.notifBadge,
          { backgroundColor: badgeColor || theme.primary, borderColor: theme.surface },
        ]} />
      ) : null}
    </PressableScale>
  );
});

const FontScaleButton = memo(function FontScaleButton({
  fontIdx, onPress, theme, highContrast, large = false, compact = false,
}) {
  const isScaled = fontIdx > 0;
  const btnSize = large ? 48 : (compact ? 38 : 42);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={tL(`Yazı boyutu: ${FONT_NAMES[fontIdx]}. Değiştirmek için dokun.`, `Text size: ${['Normal', 'Large', 'Extra large'][fontIdx] || FONT_NAMES[fontIdx]}. Tap to change.`)}
      style={[styles.roundButtonSmall, {
        width: btnSize,
        height: btnSize,
        borderRadius: btnSize / 2,
        backgroundColor: isScaled
          ? (highContrast ? '#000000' : withAlpha(theme.primary, 0.12))
          : theme.surface,
        borderColor: isScaled ? theme.primary : theme.border,
        borderWidth: highContrast ? 2 : 1,
      }]}
    >
      <Text style={{
        color: isScaled ? theme.primary : theme.text,
        fontWeight: '800',
        fontSize: (large ? 12 : 11) + fontIdx * 1.5,
      }}>
        {FONT_LABELS[fontIdx]}
      </Text>
    </PressableScale>
  );
});

const RegaipBannerCard = memo(function RegaipBannerCard({
  onPress, theme, fontScale, highContrast, largeTouchTargets, isSimpleMode,
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={tL('Regaip Kandili özel kartı. Kandile özel içerikleri açmak için dokun.', 'Regaip Kandili special card. Tap to open content for this holy night.')}
      style={[styles.regaipCard, {
        backgroundColor: theme.surface,
        borderColor: highContrast ? theme.text : withAlpha(theme.primary, 0.45),
        borderWidth: highContrast ? 2 : 1.5,
        minHeight: largeTouchTargets ? 72 : undefined,
      }, SHADOW_SOFT]}
    >
      <View style={[styles.regaipIconWrap, {
        backgroundColor: highContrast ? '#000' : withAlpha(theme.primary, 0.14),
        borderWidth: 1,
        borderColor: highContrast ? '#fff' : withAlpha(theme.primary, 0.35),
      }]}>
        <Ionicons name="moon" size={19} color={highContrast ? '#fff' : theme.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: theme.text, fontSize: 15 * fontScale, fontWeight: '900' }} numberOfLines={1}>
          {tL('Regaip Kandiliniz kutlu olsun', 'Blessed Regaip Kandili')}
        </Text>
        <Text
          style={{ color: theme.textDim, fontSize: 12.5 * fontScale, marginTop: 3, lineHeight: 17 * fontScale }}
          numberOfLines={isSimpleMode ? 1 : 2}
        >
          {isSimpleMode
            ? tL('Kandile özel kısa dua ve zikirler için dokunun.', 'Tap for short duas and dhikr for this holy night.')
            : tL('Bugüne özel kısa dua/zikir önerileri ve hızlı geçişler için dokunun.', 'Tap for short dua/dhikr suggestions and shortcuts for today.')}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.primary} />
    </PressableScale>
  );
});

const ActionSheet = memo(function ActionSheet({
  visible, title, message, actions, onClose, theme, highContrast, fontScale, centered,
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
    >
      <View style={[styles.sheetRoot, { justifyContent: centered ? 'center' : 'flex-end' }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={tL('Kapat', 'Close')}
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, {
            backgroundColor: theme.surfaceElevated || theme.surface,
            borderColor: theme.border,
            borderWidth: highContrast ? 2 : 1,
            paddingBottom: centered ? 16 : Math.max(16, insets.bottom + 8),
            borderBottomLeftRadius: centered ? RADIUS.xxl : 0,
            borderBottomRightRadius: centered ? RADIUS.xxl : 0,
          }]}
        >
          <Text accessibilityRole="header" style={[styles.sheetTitle, { color: theme.text, fontSize: 17 * fontScale }]}>
            {title}
          </Text>
          {message ? (
            <Text style={[styles.sheetMessage, { color: theme.textDim, fontSize: 13.5 * fontScale }]}>
              {message}
            </Text>
          ) : null}
          <View style={styles.sheetActions}>
            {(actions || []).map((a) => (
              <TouchableOpacity
                key={a.label}
                onPress={() => { onClose(); a.onPress?.(); }}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={a.label}
                style={[styles.sheetBtn, {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderWidth: highContrast ? 2 : 1,
                }]}
              >
                <Ionicons name={a.icon} size={20} color={theme.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 * fontScale }}>{a.label}</Text>
                  {a.desc ? (
                    <Text style={{ color: theme.textDim, fontSize: 11.5 * fontScale, marginTop: 2 }}>{a.desc}</Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={tL('Vazgeç', 'Cancel')}
              style={[styles.sheetBtn, styles.sheetCancel]}
            >
              <Text style={{ color: theme.textDim, fontWeight: '800', fontSize: 15 * fontScale }}>{tL('Vazgeç', 'Cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});

/* ================================================================
   ANA EKRAN BİLEŞENİ (HomeScreen)
   ================================================================ */
export default function HomeScreen({
  hasShownIntro: hasShownIntroProp,
  onOpenQibla, onOpenSettings, onOpenZikir, onOpenDua,
  onOpenCalendar, onOpenNotificationSettings, onOpenLocation,
  onOpenRegaipKandili,
  active = true,
}) {
  const { language } = useTranslation();
  const getTheme = useAppStore((s) => s.getTheme);
  const themeModeSel = useAppStore((s) => s.themeMode);
  const accentSel = useAppStore((s) => s.accentColor);

  const storeHasShownIntro = useAppStore((s) => s.hasShownIntro);
  const markIntroShown = useAppStore((s) => s.markIntroShown);
  const storeLocation = useAppStore((s) => s.selectedLocation);
  const isSimpleMode = useAppStore((s) => s.isSimpleMode);
  const storedWidgetsConfig = useAppStore((s) => s.widgetsConfig);
  const prayerMethod = useAppStore((s) => s.prayerMethod) ?? 13;
  const prayerDataSource = useAppStore((s) => s.prayerDataSource) ?? 'auto';
  const prayerViewStyle = useAppStore((s) => s.prayerViewStyle) ?? 'grid';
  const tuneMinutes = useAppStore((s) => s.tuneMinutes) ?? 0;
  const mealEdition = useAppStore((s) => s.mealEdition) ?? 'tr.diyanet';
  const showArabic = useAppStore((s) => s.showArabic) ?? true;
  const setReadingFontScale = useAppStore((s) => s.setReadingFontScale);
  const highContrast = useAppStore((s) => s.highContrast);
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;

  const homePrefs = useHomePrefs();
  const readingFontScale = useReadingFontScale();
  useGlobalHaptic();
  const readingMode = useReadingMode();
  const isNetworkOffline = useNetworkOffline();

  const hasShownIntro = hasShownIntroProp ?? storeHasShownIntro;
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState('idle');
  const refreshNoteTimer = useRef(null);
  const [loadingSubtitle, setLoadingSubtitle] = useState(() => tL('Hazırlanıyor…', 'Preparing…'));
  const [error, setError] = useState(null);
  const [prayerData, setPrayerData] = useState(null);
  const [islamicNames, setIslamicNames] = useState([]);
  const [hijriData, setHijriData] = useState(null);
  const [vakitContent, setVakitContent] = useState(null);
  const [notice, setNotice] = useState('');
  const [isTransitionReady, setIsTransitionReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const TOUR_KEY = '@hilal/home_tour_seen_v1';
  const tourHeaderRef = useRef(null);
  const tourHeroRef = useRef(null);
  const tourStripRef = useRef(null);
  const tourDhikrRef = useRef(null);
  const tourQuickRef = useRef(null);
  const tourNamesRef = useRef(null);
  const tourManeviRef = useRef(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(TOUR_KEY)
      .then((seen) => { if (alive && !seen) setShowTour(true); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const dismissTour = useCallback(() => {
    setShowTour(false);
    AsyncStorage.setItem(TOUR_KEY, '1').catch(() => {});
  }, []);

  /* eslint-disable react-hooks/refs */
  const tourSteps = useMemo(() => {
    const steps = [];
    const refs = {
      header: tourHeaderRef,
      hero: tourHeroRef,
      strip: tourStripRef,
      dhikr: tourDhikrRef,
      quick: tourQuickRef,
      names: tourNamesRef,
      manevi: tourManeviRef,
    };
    const stepIcons = {
      header: 'location-outline',
      hero: 'time-outline',
      strip: 'apps-outline',
      dhikr: 'heart-outline',
      quick: 'compass-outline',
      names: 'library-outline',
      manevi: 'sparkles-outline',
      nav: 'menu-outline',
    };
    const push = (key, title, desc) => steps.push({ key, ref: refs[key], title, desc, icon: stepIcons[key] });
    push(
      'header',
      tL('Konum ve başlık', 'Location and header'),
      tL('Konumunuza dokunarak şehri değiştirebilir, sağdaki Aa düğmesiyle yazı boyutunu, zil simgesiyle bildirimleri ayarlayabilirsiniz.', 'Tap your location to change the city; use the Aa button on the right for text size and the bell for notifications.'),
    );
    push(
      'hero',
      tL('Sıradaki vakit', 'Next prayer'),
      tL('Bir sonraki namaz vakti, kalan süre ve günün özeti bu kartta yer alır. Kartı uzun basılı tutarak paylaşabilirsiniz.', 'The next prayer, the remaining time and a summary of the day are in this card. Long-press the card to share it.'),
    );
    if (!isSimpleMode && homePrefs.showPrayerStrip !== false) {
      push(
        'strip',
        tL('Bugünün vakitleri', "Today's prayers"),
        tL('Tüm vakitler tek bakışta; sıradaki vakit vurgulanır.', 'All prayer times at a glance; the next one is highlighted.'),
      );
    }
    if (homePrefs.showDhikrCard !== false) {
      push(
        'dhikr',
        tL('Vaktin zikri', 'Dhikr of the hour'),
        tL('Vakte özel zikir; hedefe ulaşınca sıradaki zikre geçer.', 'Dhikr for the hour; when you reach the target it moves to the next one.'),
      );
    }
    if (homePrefs.showQuickActions !== false) {
      push(
        'quick',
        tL('Hızlı erişim', 'Quick access'),
        tL('Kıble, zikir, dualar ve takvim kısayolları burada.', 'Shortcuts to qibla, dhikr, duas and the calendar are here.'),
      );
    }
    if (homePrefs.showDailyNames !== false && islamicNames.length > 0) {
      push(
        'names',
        tL('Günün isimleri', 'Names of the day'),
        tL('Her gün kız ve erkek isim önerileri ve anlamları gösterilir; karta dokunarak günün ismini okuyabilirsiniz.', 'Daily girl and boy name suggestions with their meanings; tap the card to read the name of the day.'),
      );
    }
    if (homePrefs.showManeviContent !== false) {
      push(
        'manevi',
        tL('Manevi içerik', 'Spiritual content'),
        tL('Vakte özel ayet, dua ve Esma kartları buradadır. Ayarından kapatıp açabilirsiniz.', 'Time-specific verse, dua and Esma cards are here. You can turn it off or on in its setting.'),
      );
    }
    steps.push({
      key: 'nav',
      ref: null,
      icon: stepIcons.nav,
      title: tL('Alt menü', 'Bottom menu'),
      desc: tL('Ana Sayfa, Araçlar ve Ayarlar arasında alt menüden geçiş yapabilirsiniz.', 'Switch between Home, Tools and Settings from the bottom menu.'),
    });
    return steps;
  }, [isSimpleMode, homePrefs, islamicNames.length]);
  /* eslint-enable react-hooks/refs */

  const [heroHeight, setHeroHeight] = useState(260);

  const mounted = useRef(false);
  const requestId = useRef(0);
  const lastWidgetPrayerId = useRef(null);
  const scrollRef = useRef(null);
  const showStickyRef = useRef(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [stickyAnim] = useState(() => new Animated.Value(0));
  const [stickySpacerAnim] = useState(() => new Animated.Value(0));

  const now = useCurrentTime(active);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const location = useMemo(() => storeLocation || {
    latitude: 41.0082, longitude: 28.9784, city: 'İstanbul', district: 'İstanbul',
  }, [storeLocation]);

  const widgetsConfig = storedWidgetsConfig || DEFAULT_WIDGETS_CONFIG;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rawTheme = useMemo(() => getTheme(), [getTheme, themeModeSel, accentSel]);

  const theme = rawTheme;

  const compact = width < 360;
  const isMedium = width >= 600;
  const isWide = width >= 960;
  const pageMaxWidth = isWide ? 1080 : isMedium ? 680 : undefined;
  const fontScale = readingFontScale || 1;

  const fontIdx = useMemo(() => {
    const idx = FONT_SCALES.findIndex((v) => Math.abs(v - fontScale) < 0.01);
    return idx >= 0 ? idx : 0;
  }, [fontScale]);

  const cycleFontScale = useCallback(() => {
    hapticImpact('medium');
    const nextIdx = (fontIdx + 1) % FONT_SCALES.length;
    setReadingFontScale(FONT_SCALES[nextIdx]);
  }, [fontIdx, setReadingFontScale]);

  const contentShowArabic = useMemo(() => {
    if (!showArabic) return false;
    return ['full', 'arabic-only', 'arabic-latin'].includes(readingMode);
  }, [showArabic, readingMode]);

  const [
    group1Anim, group2Anim, group3Anim, group4Anim,
  ] = useStaggeredEntrance(4, {
    delay: 0,
    duration: MOTION.entrance,
    stagger: MOTION.stagger,
    start: isTransitionReady,
  });

  useEffect(() => {
    mounted.current = true;
    const timer = setTimeout(() => {
      if (mounted.current) setIsTransitionReady(true);
    }, 0);
    return () => {
      mounted.current = false;
      requestId.current += 1;
      clearTimeout(timer);
      clearTimeout(refreshNoteTimer.current);
    };
  }, []);

  const handleScroll = useCallback((e) => {
    const y = e.nativeEvent.contentOffset.y;
    const threshold = Math.max(180, heroHeight - 40);
    const shouldShow = y > threshold;
    if (shouldShow !== showStickyRef.current) {
      showStickyRef.current = shouldShow;
      setStickyVisible(shouldShow);
      const toValue = shouldShow ? 1 : 0;
      Animated.timing(stickyAnim, {
        toValue,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      }).start();
      Animated.timing(stickySpacerAnim, {
        toValue,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [stickyAnim, stickySpacerAnim, heroHeight]);

  const handleHeroLayout = useCallback((e) => {
    const { height } = e.nativeEvent.layout;
    if (height > 0) setHeroHeight(height);
  }, []);

  const scrollToTop = useCallback(() => {
    hapticImpact('light');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const scheduleNotifications = useCallback(async (data, isManual = false) => {
    if (!data?.times) return 0;
    if (!isNotificationsAvailable()) return 0;
    if (!widgetsConfig.notificationsEnabled && !isManual) return 0;

    try {
      const payload = buildNotificationPayload(data.times, data.tomorrowImsak);
      if (payload.length === 0) return 0;
      return await schedulePrayerNotifications(payload, {
        reminderBeforeMinutes: widgetsConfig.reminderBeforeMinutes ?? 15,
      });
    } catch {
      return 0;
    }
  }, [widgetsConfig.notificationsEnabled, widgetsConfig.reminderBeforeMinutes]);

  useEffect(() => {
    if (!prayerData?.times) return;
    scheduleNotifications(prayerData).catch(() => {});
  }, [language, prayerData, scheduleNotifications]);

  const preloadParams = useMemo(() => ({
    latitude: location.latitude, longitude: location.longitude,
    location: { city: location.city, district: location.district, country: location.country },
    method: prayerMethod, tuneMinutes, mealEdition,
  }), [location.latitude, location.longitude, location.city, location.district, location.country, prayerMethod, tuneMinutes, mealEdition]);

  const applyPreloadResult = useCallback(async (result) => {
    if (!result || !mounted.current) return;
    if (result.prayerData) {
      setPrayerData(result.prayerData);

      let isActuallyOffline = false;
      if (RNCNetInfo && typeof RNCNetInfo.fetch === 'function') {
        try {
          const netState = await RNCNetInfo.fetch();
          isActuallyOffline = netState?.isConnected === false || netState?.isInternetReachable === false;
        } catch {}
      }

      if (result.prayerData.source === 'cache' && isActuallyOffline) {
        setNotice('Çevrimdışısınız. Kayıtlı vakitler gösteriliyor.');
      } else {
        setNotice(result.prayerData.warning || '');
      }

      scheduleNotifications(result.prayerData).catch(() => {});
    }
    if (Array.isArray(result.islamicNames)) setIslamicNames(result.islamicNames);
    if (result.hijriData) setHijriData(result.hijriData);
    if (result.vakitContent) setVakitContent(result.vakitContent);
    if (result.errors?.length && !result.prayerData) {
      const errorMsg = result.errors[0]?.trim() || '';
      setError(errorMsg || 'Namaz vakitleri yüklenemedi.');
    } else {
      setError(null);
    }
  }, [scheduleNotifications]);

  useEffect(() => {
    if (!isNetworkOffline && notice === 'Çevrimdışısınız. Kayıtlı vakitler gösteriliyor.') {
      const timer = setTimeout(() => setNotice(''), 0);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isNetworkOffline, notice]);

  const introRef = useRef({ shown: false, mark: null });
  const hasDataRef = useRef(false);

  useEffect(() => {
    introRef.current = { shown: hasShownIntro, mark: markIntroShown };
  }, [hasShownIntro, markIntroShown]);

  useEffect(() => {
    hasDataRef.current = Boolean(prayerData);
  }, [prayerData]);

  const loadDayRef = useRef(getLocalDateString());
  const [reloadTick, setReloadTick] = useState(0);
  const dayKey = getLocalDateString(now);

  useEffect(() => {
    if (active && loadDayRef.current !== dayKey) {
      loadDayRef.current = dayKey;
      setReloadTick((t) => t + 1);
      setNotice('Yeni gün başladı, vakitler güncelleniyor.');
      setTimeout(() => { if (mounted.current) setNotice(''); }, 3500);
    }
  }, [dayKey, active]);

  useEffect(() => {
    let cancelled = false;
    const currentRequest = ++requestId.current;
    const isCurrent = () => !cancelled && mounted.current && currentRequest === requestId.current;

    const applyPartial = (partial) => {
      if (!isCurrent() || !partial) return;
      if (partial.prayerData) {
        setPrayerData(partial.prayerData);
        setLoading(false);
        setLoadingSubtitle(tL('İçerikler hazırlanıyor…', 'Preparing content…'));
      }
      if (Array.isArray(partial.islamicNames) && partial.islamicNames.length > 0) {
        setIslamicNames(partial.islamicNames);
      }
      if (partial.hijriData) setHijriData(partial.hijriData);
      if (partial.vakitContent) setVakitContent(partial.vakitContent);
    };

    (async () => {
      if (!hasDataRef.current) {
        setLoadingSubtitle(
          preloadParams.location?.city
            ? tL('Vakitler alınıyor…', 'Fetching prayer times…')
            : tL('Konum hazırlanıyor…', 'Preparing location…')
        );
      }
      try {
        const result = await preloadHomeData({
          ...preloadParams,
          force: reloadTick > 0,
          onPartial: applyPartial,
        });
        if (!isCurrent()) return;
        applyPartial(result);
        if (result?.prayerData) setError(null);
        else if (result?.errors?.length && !hasDataRef.current) setError(result.errors[0]);
      } catch {
        if (isCurrent() && !hasDataRef.current) setError('Vakitler güncellenemedi.');
      } finally {
        if (isCurrent()) {
          loadDayRef.current = getLocalDateString();
          setLoading(false);
          if (!introRef.current.shown) introRef.current.mark?.();
        }
      }
    })();

    return () => { cancelled = true; };
  }, [preloadParams, reloadTick]);

  const handleRefresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setRefreshing(true);
    setRefreshNote('updating');
    clearTimeout(refreshNoteTimer.current);
    setError(null);
    hapticImpact();
    try {
      const result = await preloadHomeData({ ...preloadParams, force: true });
      if (!mounted.current || currentRequest !== requestId.current) return;
      applyPreloadResult(result);
    } catch (e) {
      if (mounted.current && currentRequest === requestId.current) {
        setError(e?.message || 'Veriler yenilenemedi.');
      }
    } finally {
      if (mounted.current && currentRequest === requestId.current) {
        setRefreshing(false);
        setRefreshNote('justUpdated');
        refreshNoteTimer.current = setTimeout(() => {
          if (mounted.current) setRefreshNote('idle');
        }, 2200);
      }
    }
  }, [preloadParams, applyPreloadResult]);

  const prayers = useMemo(() => {
    if (!prayerData?.times) return [];
    return PRAYER_CONFIG
      .map((cfg) => ({ ...cfg, name: (language || 'tr') === 'en' ? cfg.nameEn : cfg.name, time: prayerData.times[cfg.id] }))
      .filter((p) => Boolean(p.time));
  }, [prayerData, language]);

  const nextPrayer = useMemo(
    () => getNextPrayer(prayers, now, prayerData?.tomorrowImsak),
    [prayers, now, prayerData?.tomorrowImsak],
  );

  const previousPrayerDate = useMemo(
    () => (nextPrayer ? getPreviousPrayerDate(prayers, now) : null),
    [prayers, now, nextPrayer],
  );

  const kerahatInfo = useMemo(
    () => (widgetsConfig.showKerahatWarning ? getKerahatInfo(prayers, now) : null),
    [prayers, now, widgetsConfig.showKerahatWarning],
  );

  const activePrayerId = useMemo(() => getActiveVakitSlot(now), [now]);
  const atmosphere = useMemo(
    () => VAKIT_ATMOSPHERE[activePrayerId] || VAKIT_ATMOSPHERE.dhuhr,
    [activePrayerId],
  );
  const vakitSeed = useMemo(() => Math.floor(now.getTime() / (60 * 60 * 1000)), [now]);

  const vakitSectionTitle = useMemo(() => {
    const tr = normalizeTurkishTitle(getVakitBaslik(activePrayerId));
    const en = {
      imsak: 'Dawn / Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    }[activePrayerId] || 'Prayer of the Day';
    return (language || 'tr') === 'en' ? en : tr;
  }, [activePrayerId, language]);

  useEffect(() => {
    const currentNextId = nextPrayer?.id ?? null;
    if (lastWidgetPrayerId.current !== null && lastWidgetPrayerId.current !== currentNextId) {
      if (typeof WidgetUpdate?.requestWidgetUpdate === 'function') {
        WidgetUpdate.requestWidgetUpdate({
          widgetName: 'NidaWidget',
          renderWidget: () => null,
        }).catch(() => {});
      }
    }
    lastWidgetPrayerId.current = currentNextId;
  }, [nextPrayer?.id]);

  const hijri = hijriLabel(hijriData?.formatted || prayerData?.hijri || '');
  const formattedDate = useMemo(
    () => now.toLocaleDateString((language || 'tr') === 'en' ? 'en-US' : 'tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }),
    [now, language],
  );
  const regaipInfo = useMemo(
    () => getRegaipKandiliInfo(now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dayKey],
  );

  useEffect(() => {
    if (!active || !regaipInfo.isRegaip) return;
    if (widgetsConfig.notificationsEnabled === false) return;
    sendRegaipKandilGreetingOnce({ date: now, enabled: true }).catch(() => {});
  }, [active, regaipInfo.isRegaip, regaipInfo.dateKey, widgetsConfig.notificationsEnabled, now]);

  const calculationLabel = useMemo(
    () => getCalculationLabel(prayerMethod, prayerDataSource),
    [prayerMethod, prayerDataSource],
  );
  const hijriHeaderText = useMemo(
    () => (hijri && homePrefs.showHijriInHeader !== false ? hijri : ''),
    [hijri, homePrefs.showHijriInHeader],
  );
  const [namesLocalized, setNamesLocalized] = useState(null);
  useEffect(() => {
    let alive = true;
    if ((language || 'tr') !== 'en' || islamicNames.length === 0) return undefined;
    localizeIslamicNames(islamicNames)
      .then((list) => {
        if (alive && list !== islamicNames) setNamesLocalized({ source: islamicNames, list });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [islamicNames, language]);
  const displayNames = ((language || 'tr') === 'en' && namesLocalized && namesLocalized.source === islamicNames)
    ? namesLocalized.list
    : islamicNames;
  const dailyFemale = useMemo(() => displayNames.find((i) => i.gender === 'Kız') || null, [displayNames]);
  const dailyMale = useMemo(() => displayNames.find((i) => i.gender === 'Erkek') || null, [displayNames]);

  const handleNotificationPress = useCallback(() => {
    hapticImpact();
    if (onOpenNotificationSettings) return onOpenNotificationSettings();
    if (onOpenSettings) return onOpenSettings();
    scheduleNotifications(prayerData, true);
  }, [onOpenNotificationSettings, onOpenSettings, scheduleNotifications, prayerData]);

  const flashNotice = useCallback((text) => {
    setNotice(text);
    setTimeout(() => { if (mounted.current) setNotice(''); }, 3200);
  }, []);

  const handleShare = useCallback(async () => {
    if (!prayers.length) return;
    hapticImpact('medium');
    const lines = [
      `🕌 ${tL(location.district, localizePlaceName(location.district))} — ${dateLabel(now)}`,
      '',
      ...prayers.map((p) => `${p.name.padEnd(8, ' ')}   ${p.time}`),
    ];
    if (hijri) lines.push('', `📅 ${hijri}`);
    lines.push('', tL('— Hilal ile paylaşıldı', '— Shared with Hilal'));
    const result = await shareText(lines.join('\n'));
    if (result === 'copied') flashNotice(tL('Vakit bilgileri panoya kopyalandı.', 'Prayer times copied to clipboard.'));
  }, [prayers, location, now, hijri, flashNotice]);

  const handleCopy = useCallback(async () => {
    if (!prayers.length) return;
    hapticImpact('medium');
    const text = prayers.map((p) => `${p.name}: ${p.time}`).join('\n');
    const ok = await copyText(text);
    if (ok) flashNotice(tL('Vakit bilgileri panoya kopyalandı.', 'Prayer times copied to clipboard.'));
    else await handleShare();
  }, [prayers, handleShare, flashNotice]);

  const handleHeroLongPress = useCallback(() => {
    if (!prayers.length) return;
    setSheetOpen(true);
  }, [prayers.length]);

  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const sheetActions = useMemo(() => ([
    { label: tL('Paylaş', 'Share'), icon: 'share-outline', onPress: handleShare },
    { label: tL('Kopyala', 'Copy'), icon: 'copy-outline', onPress: handleCopy },
  ]), [handleShare, handleCopy]);

  const handleLocationPress = useCallback(() => {
    hapticImpact('light');
    if (onOpenLocation) onOpenLocation();
    else if (onOpenSettings) onOpenSettings();
  }, [onOpenLocation, onOpenSettings]);

  const handleRegaipPress = useCallback(() => {
    hapticImpact('light');
    onOpenRegaipKandili?.();
  }, [onOpenRegaipKandili]);

  const bottomBarPadding = useBottomNavReserve();
  const stickyReserve = !isSimpleMode && Boolean(prayerData);
  const greeting = getGreeting(now);
  const greetingIcon = getGreetingIcon(now);
  const locationName = tL(location.district, localizePlaceName(location.district));
  const locationA11y = tL(
    `Konum: ${location.district}. Değiştirmek için dokun.`,
    `Location: ${localizePlaceName(location.district)}. Tap to change.`,
  );
  const notificationA11y = widgetsConfig.notificationsEnabled
    ? tL('Bildirimler açık. Ayarlamak için dokun.', 'Notifications on. Tap to adjust.')
    : tL('Bildirimler kapalı. Ayarlamak için dokun.', 'Notifications off. Tap to adjust.');
  const notificationsOn = widgetsConfig.notificationsEnabled;

  const maneviContentEnabled = homePrefs.showManeviContent !== false;
  const contentLang = (d) => d?.lang || (String(d?.mealEdition || '').startsWith('en.') ? 'en' : 'tr');
  const sameLang = (d) => Boolean(d) && contentLang(d) === ((language || 'tr'));
  const initialAyet = sameLang(vakitContent?.ayet) ? vakitContent.ayet : null;
  const initialDua = sameLang(vakitContent?.dua) ? vakitContent.dua : null;
  const initialEsma = sameLang(vakitContent?.esma) ? vakitContent.esma : null;
  const showContentSection =
    maneviContentEnabled && (
      (widgetsConfig.showVerseCard ?? true) ||
      (widgetsConfig.showDuaCard ?? true) ||
      (widgetsConfig.showEsmaCard ?? true)
    );

  const renderManeviSection = () => {
    if (!showContentSection) return null;
    return (
      <Section
        title={vakitSectionTitle}
        subtitle={contentShowArabic ? tL('Arapça + Türkçe', 'Arabic + English') : tL('Türkçe', 'English')}
        theme={theme}
        fontScale={fontScale}
        icon="book-open-page-variant"
        highContrast={highContrast}
      >
        {widgetsConfig.showVerseCard !== false ? (
          <VakitContentCard
            key={`ayet-${activePrayerId}-${language}`}
            kind="ayet"
            prayerId={activePrayerId}
            seed={vakitSeed}
            theme={theme}
            fontScale={fontScale}
            mealEdition={mealEdition}
            showArabic={contentShowArabic}
            readingMode={readingMode}
            initialData={initialAyet}
          />
        ) : null}

        {widgetsConfig.showDuaCard !== false ? (
          <VakitContentCard
            key={`dua-${activePrayerId}-${language}`}
            kind="dua"
            prayerId={activePrayerId}
            seed={vakitSeed}
            theme={theme}
            fontScale={fontScale}
            mealEdition={mealEdition}
            showArabic={contentShowArabic}
            readingMode={readingMode}
            initialData={initialDua}
          />
        ) : null}

        {widgetsConfig.showEsmaCard !== false ? (
          <VakitContentCard
            key={`esma-${activePrayerId}-${language}`}
            kind="esma"
            prayerId={activePrayerId}
            seed={vakitSeed}
            theme={theme}
            fontScale={fontScale}
            mealEdition={mealEdition}
            showArabic={contentShowArabic}
            readingMode={readingMode}
            initialData={initialEsma}
          />
        ) : null}
      </Section>
    );
  };

  if (!isTransitionReady || (loading && !prayerData)) {
    return <LoadingScreen theme={theme} subtitle={loadingSubtitle} highContrast={highContrast} />;
  }

  return (
    <ActiveContext.Provider value={active}>
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
        edges={['top', 'left', 'right']}
      >
        {active ? (
          <StatusBar barStyle={highContrast || theme.mode === 'dark' || theme.mode === 'oled' ? 'light-content' : 'dark-content'} />
        ) : null}

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: 8 },
            { paddingBottom: bottomBarPadding },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScroll={isSimpleMode ? undefined : handleScroll}
          scrollEventThrottle={32}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
              progressBackgroundColor={theme.surface}
            />
          }
        >
          {stickyReserve ? (
            <Animated.View
              pointerEvents="none"
              style={{
                height: stickySpacerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, STICKY_BAR_HEIGHT],
                }),
              }}
            />
          ) : null}

          {isSimpleMode ? (
            <View style={[styles.page, pageMaxWidth ? { maxWidth: pageMaxWidth } : null]}>
              <View ref={tourHeaderRef} collapsable={false}>
                <HomeHeader
                  simple
                  greeting={greeting}
                  greetingIcon={greetingIcon}
                  district={locationName}
                  locationA11y={locationA11y}
                  onLocationPress={handleLocationPress}
                  fontIdx={fontIdx}
                  onFontPress={cycleFontScale}
                  theme={theme}
                  fontScale={fontScale}
                  highContrast={highContrast}
                  compact={compact}
                />
              </View>

              {regaipInfo.isRegaip ? (
                <RegaipBannerCard
                  key={`regaip-${language || 'tr'}`}
                  onPress={handleRegaipPress}
                  theme={theme}
                  fontScale={fontScale}
                  highContrast={highContrast}
                  largeTouchTargets={largeTouchTargets}
                  isSimpleMode
                />
              ) : null}

              <InfoAlert
                error={errorText(error)}
                kerahatInfo={kerahatInfo}
                notice={noticeText(notice)}
                onDismissNotice={() => setNotice('')}
                onRetry={handleRefresh}
                theme={theme}
                fontScale={fontScale}
                highContrast={highContrast}
              />

              <View ref={tourHeroRef} collapsable={false}>
                <SimpleHero
                  theme={theme}
                  fontScale={fontScale}
                  compact={compact}
                  dateText={formattedDate}
                  hijriText={hijriHeaderText}
                  nextPrayer={nextPrayer}
                  now={now}
                  isOffline={isNetworkOffline}
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  onShare={handleShare}
                  onLongPress={handleHeroLongPress}
                  highContrast={highContrast}
                  kerahatInfo={kerahatInfo}
                  atmosphere={atmosphere}
                  showCountdown={homePrefs.showCountdown !== false}
                />
              </View>

              {homePrefs.showPrayerStrip !== false ? (
                <SimplePrayerList
                  prayers={prayers}
                  tomorrowImsak={prayerData?.tomorrowImsak}
                  now={now}
                  nextPrayer={nextPrayer}
                  theme={theme}
                  fontScale={fontScale}
                  highContrast={highContrast}
                />
              ) : null}

              {homePrefs.showDhikrCard !== false ? (
                <View ref={tourDhikrRef} collapsable={false}>
                  <DailyDhikrPulseCard
                    atmosphere={atmosphere}
                    theme={theme}
                    fontScale={fontScale}
                    highContrast={highContrast}
                    onOpenZikir={onOpenZikir}
                  />
                </View>
              ) : null}

              {homePrefs.showQuickActions !== false ? (
                <Section
                  title={tL('Keşfet', 'Discover')}
                  theme={theme}
                  fontScale={fontScale}
                  icon="compass-rose"
                  highContrast={highContrast}
                >
                  <View ref={tourQuickRef} collapsable={false}>
                    <QuickActions
                      props={{ onOpenQibla, onOpenZikir, onOpenDua, onOpenCalendar }}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
                    />
                  </View>
                </Section>
              ) : null}

              {islamicNames.length > 0 && homePrefs.showDailyNames !== false ? (
                <Section
                  title={tL('Günün İsimleri', 'Names of the Day')}
                  subtitle={tL('Günlük seçki', 'Daily pick')}
                  theme={theme}
                  fontScale={fontScale}
                  icon="book-open-variant"
                  highContrast={highContrast}
                >
                  <View ref={tourNamesRef} collapsable={false}>
                    <DailyNamesCard
                      female={dailyFemale}
                      male={dailyMale}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
                    />
                  </View>
                </Section>
              ) : null}

              {maneviContentEnabled ? (
                <View ref={tourManeviRef} collapsable={false}>
                  {renderManeviSection()}
                </View>
              ) : null}
            </View>
          ) : (
            <View style={[
              styles.page,
              pageMaxWidth ? { maxWidth: pageMaxWidth } : null,
              isWide ? styles.pageRow : null,
              IS_WEB && stickyReserve && stickyVisible
                ? { scrollMarginTop: STICKY_BAR_HEIGHT }
                : null,
            ]}>
              <View style={isWide ? styles.colLeft : styles.colFull}>
                <Reveal animStyle={group1Anim}>
                  <View ref={tourHeaderRef} collapsable={false}>
                    <HomeHeader
                      greeting={greeting}
                      greetingIcon={greetingIcon}
                      district={locationName}
                      locationA11y={locationA11y}
                      onLocationPress={handleLocationPress}
                      fontIdx={fontIdx}
                      onFontPress={cycleFontScale}
                      notificationsOn={notificationsOn}
                      onNotificationPress={handleNotificationPress}
                      notificationA11y={notificationA11y}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
                      compact={compact}
                    />
                  </View>

                  {regaipInfo.isRegaip ? (
                    <RegaipBannerCard
                      key={`regaip-${language || 'tr'}`}
                      onPress={handleRegaipPress}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
                      largeTouchTargets={largeTouchTargets}
                      isSimpleMode={false}
                    />
                  ) : null}

                  <InfoAlert
                    error={errorText(error)}
                    kerahatInfo={kerahatInfo}
                    notice={noticeText(notice)}
                    onDismissNotice={() => setNotice('')}
                    onRetry={handleRefresh}
                    theme={theme}
                    fontScale={fontScale}
                    highContrast={highContrast}
                  />
                </Reveal>

                <Reveal animStyle={group1Anim}>
                  <View style={{ marginBottom: 18 }}>
                    <View ref={tourHeroRef} collapsable={false}>
                      <Hero
                        theme={theme}
                        compact={compact}
                        fontScale={fontScale}
                        isOffline={isNetworkOffline}
                        dateText={formattedDate}
                        hijriText={hijriHeaderText}
                        nextPrayer={nextPrayer}
                        previousPrayerDate={previousPrayerDate}
                        now={now}
                        refreshing={refreshing}
                        showProgress={widgetsConfig.showProgressTrack && nextPrayer?.date && previousPrayerDate}
                        showCountdown={homePrefs.showCountdown !== false}
                        onRefresh={handleRefresh}
                        onShare={handleShare}
                        onLongPress={handleHeroLongPress}
                        onLayout={handleHeroLayout}
                        highContrast={highContrast}
                        kerahatInfo={kerahatInfo}
                        calculationLabel={calculationLabel}
                        refreshNote={refreshNote}
                        atmosphere={atmosphere}
                      />
                    </View>
                  </View>
                </Reveal>

                <Reveal animStyle={group2Anim}>
                  {prayers.length > 0 && homePrefs.showPrayerStrip !== false ? (
                    <View style={{ marginBottom: 16 }}>
                      <View ref={tourStripRef} collapsable={false}>
                        <PrayerStrip
                          prayers={prayers}
                          now={now}
                          nextPrayer={nextPrayer}
                          theme={theme}
                          fontScale={fontScale}
                          highContrast={highContrast}
                          viewStyle={prayerViewStyle}
                        />
                      </View>
                    </View>
                  ) : null}

                  {homePrefs.showDailyProgress !== false ? (
                    <CompactTimeline
                      prayers={prayers}
                      now={now}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
                      language={language}
                    />
                  ) : null}

                  {homePrefs.showNotificationsCard !== false ? (
                    <NotificationsCard
                      enabled={notificationsOn}
                      reminderMinutes={widgetsConfig.reminderBeforeMinutes ?? 15}
                      onOpenSettings={handleNotificationPress}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
                      language={language}
                    />
                  ) : null}

                  {homePrefs.showDhikrCard !== false ? (
                    <View ref={tourDhikrRef} collapsable={false}>
                      <DailyDhikrPulseCard
                        atmosphere={atmosphere}
                        theme={theme}
                        fontScale={fontScale}
                        highContrast={highContrast}
                        onOpenZikir={onOpenZikir}
                      />
                    </View>
                  ) : null}
                </Reveal>
              </View>

              <View style={isWide ? styles.colRight : styles.colFull}>
                <Reveal animStyle={group3Anim}>
                  {homePrefs.showQuickActions !== false ? (
                    <Section
                      title={tL('Keşfet', 'Discover')}
                      theme={theme}
                      fontScale={fontScale}
                      icon="compass-rose"
                      highContrast={highContrast}
                    >
                      <View ref={tourQuickRef} collapsable={false}>
                        <QuickActions
                          props={{ onOpenQibla, onOpenZikir, onOpenDua, onOpenCalendar }}
                          theme={theme}
                          fontScale={fontScale}
                          highContrast={highContrast}
                        />
                      </View>
                    </Section>
                  ) : null}
                </Reveal>

                <Reveal animStyle={group3Anim}>
                  {islamicNames.length > 0 && homePrefs.showDailyNames !== false ? (
                    <Section
                      title={tL('Günün İsimleri', 'Names of the Day')}
                      subtitle={tL('Günlük seçki', 'Daily pick')}
                      theme={theme}
                      fontScale={fontScale}
                      icon="book-open-variant"
                      highContrast={highContrast}
                    >
                      <View ref={tourNamesRef} collapsable={false}>
                        <DailyNamesCard
                          female={dailyFemale}
                          male={dailyMale}
                          theme={theme}
                          fontScale={fontScale}
                          highContrast={highContrast}
                        />
                      </View>
                    </Section>
                  ) : null}
                </Reveal>

                {maneviContentEnabled ? (
                  <View ref={tourManeviRef} collapsable={false}>
                    <Reveal animStyle={group4Anim}>
                      {renderManeviSection()}
                    </Reveal>
                  </View>
                ) : null}
              </View>
            </View>
          )}
        </ScrollView>

        <SpotlightTour
          key={showTour ? 'home-tour-open' : 'home-tour-closed'}
          visible={showTour}
          steps={tourSteps}
          onFinish={dismissTour}
          theme={theme}
          fontScale={fontScale}
          highContrast={highContrast}
        />

        <ActionSheet
          visible={sheetOpen}
          title={tL('Vakit Bilgileri', 'Prayer Info')}
          message={tL('Ne yapmak istersiniz?', 'What would you like to do?')}
          actions={sheetActions}
          onClose={closeSheet}
          theme={theme}
          highContrast={highContrast}
          fontScale={fontScale}
          centered={isMedium}
        />

        {!isSimpleMode && prayerData ? (
          <StickyMiniHero
            anim={stickyAnim}
            nextPrayer={nextPrayer}
            visible={stickyVisible}
            theme={theme}
            fontScale={fontScale}
            onPress={scrollToTop}
            highContrast={highContrast}
            topInset={insets.top}
          />
        ) : null}

      </SafeAreaView>
    </ActiveContext.Provider>
  );
}

/* ================================================================
   STİLLER
   ================================================================ */
const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingHorizontal: SPACING.lg + 2, paddingTop: SPACING.sm, alignItems: 'center' },
  page: { width: '100%', alignSelf: 'center' },
  pageRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.xxl },
  colFull: { width: '100%' },
  colLeft: { flex: 1.05, minWidth: 0 },
  colRight: { flex: 1, minWidth: 0, paddingTop: SPACING.sm },

  /* HEADER */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
    paddingTop: 4,
  },
  headerCompact: { gap: 8, marginBottom: 12 },
  headerText: { flex: 1, minWidth: 0, alignItems: 'flex-start' },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
    paddingLeft: 2,
    minWidth: 0,
  },
  greetingText: { flexShrink: 1, letterSpacing: 0.2 },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingLeft: 10,
    paddingRight: 8,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: '100%',
    flexShrink: 1,
    minWidth: 0,
    ...SHADOW_SOFT,
  },
  locationChevron: {
    width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  brand: { letterSpacing: -0.3 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },

  /* ORTAK ÇİPLER */
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    flexShrink: 1,
    minWidth: 0,
  },
  dateChipDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    flexShrink: 0,
  },
  dateChipTexts: { flexShrink: 1, minWidth: 0 },
  stripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 9,
    paddingHorizontal: 2,
  },
  stripHeaderTitle: { flex: 1, minWidth: 0, fontWeight: '800', letterSpacing: 1 },

  /* BÖLÜM */
  section: { marginBottom: 20 },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  sectionTitleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    flex: 1, minWidth: 0,
  },
  sectionIconBox: {
    width: 30, height: 30, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { letterSpacing: -0.2 },

  /* YÜKLEME EKRANI */
  loadingOuterRing: {
    width: 104, height: 104, borderRadius: 52,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  loadingBadge: {
    width: 82, height: 82, borderRadius: 41, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  bismillah: {
    fontSize: 24, fontWeight: '600', textAlign: 'center',
    writingDirection: 'rtl',
    marginTop: 24,
    marginBottom: 8,
    letterSpacing: 1,
  },
  loadingSubtitle: {
    fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 22,
  },
  loadingDivider: {
    height: 1, width: 56, marginBottom: 18, opacity: 0.6,
  },
  loadingStatus: {
    fontSize: 12, marginTop: 18, letterSpacing: 0.4,
  },

  /* SADE KAPSÜL SAYAÇ */
  countdownTray: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: RADIUS.xl,
    paddingVertical: 8,
    paddingHorizontal: 6,
    marginVertical: 12,
  },
  countdownBlock: { flex: 1, minWidth: 0, alignItems: 'center' },
  countdownPill: {
    alignSelf: 'stretch',
    paddingVertical: 5,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownPillDisplay: {
    paddingVertical: 6,
  },
  countdownValue: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
  },
  countdownLabel: {
    fontSize: 8.5,
    marginTop: 2,
    letterSpacing: 0.8,
  },
  countdownColon: {
    fontWeight: '700',
    marginBottom: 12,
    opacity: 0.45,
  },

  /* VAKTİN FISILTISI — SADE EDİTORYAL SATIR */
  whisperQuoteLine: {
    borderLeftWidth: 2,
    paddingLeft: 11,
    paddingVertical: 2,
    marginTop: 10,
    marginBottom: 2,
  },
  whisperText: {
    flex: 1,
    fontWeight: '500',
    fontStyle: 'italic',
  },

  /* İLERLEME */
  progressWrap: { height: 14, justifyContent: 'center', width: '100%' },
  progressTrack: {
    height: 6, borderRadius: 3, overflow: 'hidden',
    width: '100%',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  progressKnob: {
    position: 'absolute', top: 1, width: 12, height: 12, borderRadius: 6,
    marginLeft: -6, borderWidth: 2,
  },

  /* ORTAK PİLL */
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  offlinePillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  approachingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  approachingDot: {
    width: 6, height: 6, borderRadius: 3,
  },
  approachingText: {
    letterSpacing: 0.5,
  },

  /* BASİT HERO */
  simpleHero: {
    borderRadius: RADIUS.hero,
    padding: 20,
    marginBottom: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  simpleHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  simpleHeroCenter: {
    alignItems: 'center',
    marginBottom: 4,
  },
  simpleHeroEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  simpleHeroEyebrow: {
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  simpleHeroMain: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginVertical: 4,
  },
  simpleHeroName: {
    fontWeight: '900',
    letterSpacing: -1.1,
    textAlign: 'center',
  },
  simpleHeroTime: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  simpleHeroCountdownWrap: {
    marginVertical: 2,
  },
  simpleHeroStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.lg,
    marginTop: 10,
  },
  simpleHeroStatusText: {
    fontWeight: '700',
  },
  simpleHeroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  simpleHeroActionBtn: {
    flexGrow: 1,
    flexBasis: 110,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  simpleHeroActionText: {
    fontWeight: '800',
  },

  /* BASİT VAKİT LİSTESİ */
  simpleListCard: {
    borderRadius: RADIUS.xl,
    paddingVertical: 6,
    marginBottom: 16,
    overflow: 'hidden',
  },
  simpleListHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  simpleListHeader: {
    letterSpacing: 1,
    fontWeight: '800',
  },
  simpleListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 58,
  },
  simpleListIcon: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  simpleListNameCol: {
    flex: 1,
    minWidth: 0,
  },
  simpleListCaption: {
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 1,
  },
  simpleListName: {
    letterSpacing: -0.1,
  },
  simpleListRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  simpleListTime: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },

  /* STANDART HERO */
  heroShadowContainer: {
    borderRadius: RADIUS.hero,
  },
  hero: {
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  heroTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  heroCenter: {
    alignItems: 'center',
    marginBottom: 6,
  },
  heroEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  heroEyebrow: {
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  heroMainBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroIconHalo: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  heroIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroNameTextBlock: {
    alignItems: 'center',
    gap: 6,
  },
  heroTitle: {
    letterSpacing: -1.1,
    textAlign: 'center',
  },
  heroTimeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  heroTime: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  heroProgressWrap: {
    marginTop: 8,
    marginBottom: 4,
  },
  heroProgressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  heroProgressLabel: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  heroFooterStatus: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  heroFooterRemaining: {
    fontSize: 11.5,
  },
  heroFooterMethodText: {
    marginLeft: 'auto',
    fontWeight: '700',
  },
  heroIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ANLIK ZİKİR KARTI */
  dhikrCard: {
    borderRadius: RADIUS.xl,
    padding: 16,
    gap: 12,
  },
  dhikrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dhikrTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dhikrTagText: {
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  dhikrLinkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dhikrBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dhikrArabic: {
    fontWeight: '700',
    marginBottom: 4,
  },
  dhikrTr: {
    fontWeight: '800',
    marginBottom: 2,
  },
  dhikrMeaning: {
    fontWeight: '500',
  },
  dhikrCounterOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dhikrCounterCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dhikrCounterNum: {
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  dhikrTrack: {
    height: 5,
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  dhikrFill: {
    height: '100%',
    borderRadius: 2.5,
  },

  /* STICKY MİNİ HERO */
  stickyMini: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  stickyMiniInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: SPACING.lg + 2,
    paddingVertical: 10,
    minHeight: STICKY_BAR_HEIGHT,
  },
  stickyMiniIcon: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  stickyMiniEyebrow: {
    letterSpacing: 0.8,
    marginBottom: 1,
  },
  stickyMiniName: {
    letterSpacing: -0.2,
  },
  stickyMiniCountdownBox: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  stickyMiniCountdown: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  stickyMiniArrow: {
    paddingHorizontal: 2,
    paddingVertical: 4,
  },

  /* KERAHAT */
  kerahatCard: {
    borderRadius: RADIUS.xl,
    padding: 15,
    marginBottom: 12,
    gap: 10,
  },
  kerahatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  kerahatIconWrap: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
  },
  kerahatHeaderText: {
    flex: 1, minWidth: 0,
  },
  kerahatEyebrow: {
    fontWeight: '900',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  kerahatTitle: {
    fontWeight: '800',
  },
  kerahatClock: {
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  kerahatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    flexShrink: 0,
  },
  kerahatBadgeDot: {
    width: 6, height: 6, borderRadius: 3,
  },
  kerahatTimeBox: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
    gap: 2,
    flexShrink: 0,
    maxWidth: '55%',
  },
  kerahatBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  kerahatCountdown: {
    flex: 1,
    minWidth: 0,
  },
  kerahatBig: {
    fontWeight: '900',
    letterSpacing: -0.3,
    marginBottom: 2,
    fontVariant: ['tabular-nums'],
  },
  kerahatProgressTrack: {
    height: 5,
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  kerahatProgressFill: {
    height: '100%',
    borderRadius: 2.5,
  },

  /* UYARI */
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginBottom: 12,
  },
  alertError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  alertText: {
    flex: 1,
  },
  alertAction: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },

  /* VAKİT LİSTESİ (STANDART) */
  prayerListContainer: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  prayerListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 58,
  },
  prayerListNameCol: {
    flex: 1,
    minWidth: 0,
  },
  prayerListCaption: {
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 1,
  },
  prayerListIcon: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  prayerListRail: {
    position: 'absolute', left: 14, top: 0, bottom: 0, width: 38,
    alignItems: 'center',
  },
  prayerListLine: { position: 'absolute', width: 2, borderRadius: 1 },
  prayerListName: {
    letterSpacing: -0.1,
  },
  prayerListRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  prayerListTime: {
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
  },
  prayerListDivider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 14,
  },

  /* VAKİT STRIP & ADIM İLERLEME */
  compactTimeline: {
    padding: 15, marginBottom: 16,
  },
  compactTimelineRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12,
  },
  compactTimelineIcon: {
    width: 38, height: 38,
    alignItems: 'center', justifyContent: 'center',
  },
  compactTimelineLabel: { fontWeight: '800', letterSpacing: 1 },
  compactTimelineValue: { fontWeight: '900', marginTop: 2 },
  compactTimelineBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  compactTimelineNext: { fontWeight: '900', letterSpacing: 0.5 },
  stepDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepDotSegment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },

  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.xl,
    marginBottom: 16,
  },
  notifCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  prayerStripContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  prayerCompactContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  prayerCompactCell: {
    minWidth: 0,
  },
  prayerCompactCard: {
    overflow: 'hidden',
    borderRadius: RADIUS.lg,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: 3,
  },
  prayerCompactName: { letterSpacing: -0.1, textAlign: 'center' },
  prayerCompactTime: {
    fontWeight: '900', textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  prayerStripCell: {
    minWidth: 0,
  },
  prayerCardPress: {
    borderRadius: RADIUS.xl,
  },
  prayerCard: {
    borderRadius: RADIUS.xl,
    paddingVertical: 13,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
    minHeight: 102,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  prayerCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  prayerActiveDot: {
    position: 'absolute',
    right: -14,
    top: 2,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  prayerCardActiveShadow: {
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 8px 20px rgba(0,0,0,0.14)' }
      : { shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.22, shadowRadius: 12, elevation: 6 }),
  },
  prayerCardIcon: {
    alignItems: 'center', justifyContent: 'center',
  },
  prayerCardName: { letterSpacing: -0.1, textAlign: 'center' },
  prayerCardTime: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.2,
    textAlign: 'center',
  },

  /* 2x2 BENTO HIZLI AKSİYONLAR */
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  bentoCell: {
    width: '48.3%',
    flexGrow: 1,
  },
  quickAction: {
    padding: 14,
    justifyContent: 'space-between',
    minHeight: 96,
    ...SHADOW_SOFT,
  },
  quickActionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  quickActionIcon: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  quickActionBottom: {
    alignItems: 'flex-start',
  },
  quickActionLabel: {
    letterSpacing: -0.2,
  },

  /* GÜNÜN İSİMLERİ */
  namesCard: {
    padding: 16,
  },
  namesDivider: {
    marginVertical: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  nameArabicMedallion: {
    width: 62, height: 62, borderRadius: 31,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 4,
  },
  nameArabicText: {
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  nameInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  nameMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  genderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  genderChipText: {
    letterSpacing: 0.4,
  },
  nameOrigin: {
    fontWeight: '600',
    flexShrink: 1,
  },
  nameTitle: {
    letterSpacing: -0.2,
  },
  nameMeaning: {
    fontWeight: '500',
  },

  /* KÜÇÜK BUTON */
  roundButtonSmall: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  notifBadge: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },

  /* BOTTOM SHEET */
  sheetRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: 16,
    paddingTop: 20,
    borderWidth: 1,
  },
  sheetTitle: {
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  sheetMessage: {
    marginBottom: 16,
    lineHeight: 19,
  },
  sheetActions: {
    gap: 8,
  },
  sheetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    minHeight: 54,
  },
  sheetCancel: {
    justifyContent: 'center',
    borderStyle: 'dashed',
  },

  /* REGAİP */
  regaipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.xl,
    marginBottom: 12,
  },
  regaipIconWrap: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
});
