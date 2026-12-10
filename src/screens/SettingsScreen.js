// src/screens/SettingsScreen.js
//
// Hilal — Ayarlar ekranı
// Tasarım dili: Sade, motifsiz, eşit boyutlu simetrik kart ızgarası ve bağımsız ayar sayfaları.
// Yeni bağımlılık yok: yalnızca React Native + @expo/vector-icons.

import React, {
  useState, useMemo, useRef, useEffect, useCallback, memo, useContext, createContext,
} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  StatusBar,
  Alert as RNAlert,
  Modal,
  ActivityIndicator,
  Animated,
  AppState,
  Share,
  Platform,
  Linking,
  FlatList,
  KeyboardAvoidingView,
  BackHandler,
  Image,
  Keyboard,
  useWindowDimensions,
} from 'react-native';
import * as ReactNative from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { EASE, MOTION } from '../theme/motion';
import { useBottomNavReserve } from '../hooks/useBottomNavReserve';
import { AppText as Text, AppTextInput as TextInput } from '../components/AppText';
import { useAppStore, useTheme } from '../store/useAppStore';
import { useTranslation } from '../i18n/TranslationContext';
import { ACCENT_COLORS, ACCENT_GROUPS, THEME_MODES, BASE_THEMES } from '../theme/colors';
import { cancelPrayerNotifications } from '../services/prayerNotifications';
import { clearPrayerCache } from '../services/ummahApi';
import { clearUmmahContentCache } from '../services/ummahContentApi';
import { clearDiyanetCache } from '../services/diyanetApi';
import { clearHomeCache } from '../services/homePreloader';
import { MEAL_EDITIONS, getMealEditionName } from '../data/vakitContent';
import { QURAN_SOURCE_LIST, clearAllQuranCache } from '../services/quranReaderService';
import { localizePlaceName, toLatinPlaceName } from '../utils/placeNames';
import { TURKEY_CITIES, detectIsTurkey } from '../data/turkeyLocations';

/* ================================================================
   Opsiyonel modüller
   ================================================================ */
let Notifications = null;
try {
  const mod = require('expo-notifications');
  Notifications = mod && mod.default ? mod.default : mod;
} catch {}

let Haptics = null;
try { Haptics = require('expo-haptics'); } catch {}

let ClipboardModule = null;
try { ClipboardModule = require('expo-clipboard'); } catch {}

let APP_ICON_SOURCE = null;
try { APP_ICON_SOURCE = require('../../assets/icon.png'); } catch {}
if (!APP_ICON_SOURCE) {
  try { APP_ICON_SOURCE = require('../../assets/adaptive-icon.png'); } catch {}
}

const InteractionManager =
  ReactNative.InteractionManager && typeof ReactNative.InteractionManager.runAfterInteractions === 'function'
    ? ReactNative.InteractionManager
    : {
        runAfterInteractions: (cb) => {
          const id = setTimeout(cb, 50);
          return { cancel: () => clearTimeout(id) };
        },
      };

const IS_WEB = Platform.OS === 'web';
const USE_NATIVE = !IS_WEB;

const T_FAST = (MOTION && MOTION.fast) || 180;
const T_TOAST = (MOTION && MOTION.toast) || 220;
const EASE_STD = EASE ? EASE.standard : undefined;

const FOCUS_RING = { outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, outlineColor: '#2563EB' };

let KEYBOARD_NAV = false;
if (IS_WEB && typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => { if (e.key === 'Tab') KEYBOARD_NAV = true; }, true);
  document.addEventListener('pointerdown', () => { KEYBOARD_NAV = false; }, true);
}

/* ================================================================
   Renk yardımcıları
   ================================================================ */
function parseColor(c) {
  if (typeof c !== 'string') return null;
  const s = c.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s)) {
    let h = s.slice(1);
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

function alpha(color, a) {
  const p = parseColor(color);
  return p ? `rgba(${p[0]},${p[1]},${p[2]},${a})` : color;
}

function mix(a, b, t) {
  const pa = parseColor(a);
  const pb = parseColor(b);
  if (!pa || !pb) return a;
  const r = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${r[0]},${r[1]},${r[2]})`;
}

function luminance(color) {
  const p = parseColor(color);
  if (!p) return 0.5;
  return (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
}

/* ================================================================
   Dokunsal geri bildirim
   ================================================================ */
const isHapticEnabled = () => {
  try { return useAppStore.getState().globalHaptic !== false; } catch { return true; }
};

const hapticImpact = (style = 'light') => {
  try {
    if (!isHapticEnabled()) return;
    if (!Haptics || typeof Haptics.impactAsync !== 'function') return;
    const map = Haptics.ImpactFeedbackStyle ?? {};
    const arg = style === 'medium' ? map.Medium : style === 'heavy' ? map.Heavy : map.Light;
    if (arg === undefined) Haptics.impactAsync(); else Haptics.impactAsync(arg);
  } catch {}
};

const hapticSuccess = () => {
  try {
    if (!isHapticEnabled()) return;
    if (!Haptics || typeof Haptics.notificationAsync !== 'function') return;
    const types = Haptics.NotificationFeedbackType ?? {};
    if (types.Success === undefined) Haptics.notificationAsync();
    else Haptics.notificationAsync(types.Success);
  } catch {}
};

/* ================================================================
   Platform uyumlu Alert + gölgeler
   ================================================================ */
const Alert = {
  alert(title, message, buttons) {
    if (!IS_WEB) return RNAlert.alert(title, message, buttons);
    const text = [title, message].filter(Boolean).join('\n\n');
    const btns = Array.isArray(buttons) ? buttons : [];
    try {
      if (btns.length <= 1) { window.alert(text); btns[0]?.onPress?.(); return undefined; }
      const cancel = btns.find((b) => b.style === 'cancel');
      const action = btns.find((b) => b.style !== 'cancel');
      if (window.confirm(text)) action?.onPress?.(); else cancel?.onPress?.();
    } catch {}
    return undefined;
  },
};

const SHADOW_SOFT = Platform.select({
  web: { boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
});

const SHADOW_RAISED = Platform.select({
  web: { boxShadow: '0 10px 30px rgba(0,0,0,0.14)' },
  default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 18, elevation: 8 },
});

/* ================================================================
   Sabitler
   ================================================================ */
const APP_VERSION = '1.0.2.1';
const APP_NAME = 'Hilal';
const APP_TAGLINE_TR = 'İslami Araçlar';
const APP_TAGLINE_EN = 'Islamic Tools';
const APP_DESCRIPTION_TR = "Namaz vakitleri, Kur'an, dualar, kıble ve daha fazlası. Sade, reklamsız ve tamamen cihazınızda çalışır.";
const APP_DESCRIPTION_EN = "Prayer times, Qur'an, duas, qibla and more. Simple, ad-free and fully on-device.";
const DEVELOPER_NAME = 'Hasan Hüseyin KARAKAYA';
const GITHUB_URL = 'https://github.com/defacesh/hilal-app';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.karakaya.hilal';
const CONTACT_EMAIL = 'mailto:krkyhsn@proton.me';

const PERMISSION_EXPLANATIONS = [
  {
    id: 'location', icon: 'location-outline',
    label: 'Konum', labelEn: 'Location',
    desc: 'Yaklaşık ve hassas konum; bulunduğunuz yere göre namaz vakitlerini hesaplamak ve kıble yönünü göstermek için kullanılır. Konumunuz sunucularımıza kaydedilmez.',
    descEn: 'Approximate and precise location is used to calculate prayer times and show the qibla direction for where you are. Your location is not stored on our servers.',
  },
  {
    id: 'storage', icon: 'folder-open-outline',
    label: 'Depolama ve dosyalar', labelEn: 'Storage & files',
    desc: 'Kur’an metni, önbellek ve tercihlerinizin cihazınızda saklanması için kullanılır. Kişisel dosyalarınız okunmaz veya değiştirilmez.',
    descEn: 'Used to keep the Qur’an text, cache and your preferences on your device. Your personal files are not read or modified.',
  },
  {
    id: 'wifi', icon: 'wifi-outline',
    label: 'Ağ ve Wi-Fi bilgisi', labelEn: 'Network & Wi-Fi info',
    desc: 'İnternet bağlantınızın durumunu görmek ve çevrimdışıyken kayıtlı vakitleri göstermek için kullanılır.',
    descEn: 'Used to detect your connection status and show saved prayer times while offline.',
  },
  {
    id: 'internet', icon: 'globe-outline',
    label: 'İnternet erişimi', labelEn: 'Internet access',
    desc: 'Namaz vakitleri, Kur’an mealleri ve dua içeriklerini ilgili servislerden almak için kullanılır.',
    descEn: 'Used to fetch prayer times, Qur’an translations and dua content from the relevant services.',
  },
  {
    id: 'vibration', icon: 'phone-portrait-outline',
    label: 'Titreşim', labelEn: 'Vibration',
    desc: 'Zikir sayacı ve bildirimlerde dokunsal geri bildirim için kullanılır; Ayarlar’dan kapatılabilir.',
    descEn: 'Used for haptic feedback in the dhikr counter and notifications; it can be turned off in Settings.',
  },
  {
    id: 'boot', icon: 'power-outline',
    label: 'Başlangıçta çalışma', labelEn: 'Run at startup',
    desc: 'Planlanan namaz bildirimlerinin cihaz yeniden başlatıldıktan sonra da çalışması için kullanılır.',
    descEn: 'Keeps scheduled prayer notifications working after the device restarts.',
  },
  {
    id: 'wakelock', icon: 'moon-outline',
    label: 'Uykuyu engelleme', labelEn: 'Prevent sleep',
    desc: 'Bildirimlerin zamanında ulaşması için gerekli işlemler sırasında cihazın uyku moduna geçmesini engeller.',
    descEn: 'Prevents the device from sleeping during necessary operations so notifications arrive on time.',
  },
  {
    id: 'overlay', icon: 'layers-outline',
    label: 'Diğer uygulamaların üzerinde gösterme', labelEn: 'Display over other apps',
    desc: 'Uygulama tarafından doğrudan kullanılmaz; paketlenen geliştirme kütüphanelerinden gelebilir.',
    descEn: 'Not directly used by the app; it may come from bundled development libraries.',
  },
  {
    id: 'license', icon: 'checkmark-circle-outline',
    label: 'Google Play lisans denetimi', labelEn: 'Google Play license check',
    desc: 'Uygulamanın Google Play üzerinden kurulduğunu ve güncelliğini doğrulamak için kullanılır.',
    descEn: 'Used to verify the app was installed through Google Play and is up to date.',
  },
];

const FEEDBACK_CATEGORIES = [
  { id: 'genel', label: 'Genel öneri', labelEn: 'General suggestion', icon: 'chatbubble-outline' },
  { id: 'hata', label: 'Hata bildirimi', labelEn: 'Bug report', icon: 'bug-outline' },
  { id: 'ceviri', label: 'Çeviri hatası', labelEn: 'Translation issue', icon: 'language-outline' },
  { id: 'diger', label: 'Diğer', labelEn: 'Other', icon: 'ellipsis-horizontal-outline' },
];

const ABOUT_PILLARS = [
  { icon: 'ban-outline', label: 'Reklamsız', labelEn:'Ad-free' },
  { icon: 'cloud-offline-outline', label: 'Çevrimdışı', labelEn:'Offline' },
  { icon: 'shield-checkmark-outline', label: 'Gizlilik odaklı', labelEn:'Privacy-focused' },
];

// Dengeli, doygunluğu yumuşatılmış, göz yormayan pigment tonları
const CATEGORIES = [
  { id: 'prayer',        label: 'Konum ve vakitler', labelEn:'Location & prayer times', icon: 'location',           pigment: '#C88A36' },
  { id: 'notifications', label: 'Bildirimler',       labelEn:'Notifications',         icon: 'notifications',      pigment: '#C75B6F' },
  { id: 'look',          label: 'Görünüm',           labelEn:'Appearance',             icon: 'color-palette',      pigment: '#7561B8' },
  { id: 'home',          label: 'Ana sayfa',         labelEn:'Home screen',            icon: 'home',               pigment: '#D17A45' },
  { id: 'reading',       label: "Okuma ve Kur'an",   labelEn:"Reading & Qur'an",       icon: 'book',               pigment: '#448C5C' },
  { id: 'permissions',   label: 'İzinler',           labelEn:'Permissions',            icon: 'shield-checkmark',   pigment: '#2B8C82' },
  { id: 'access',        label: 'Erişilebilirlik',   labelEn:'Accessibility',          icon: 'accessibility',      pigment: '#3E79B5' },
  { id: 'data',          label: 'Veri ve gizlilik',  labelEn:'Data & privacy',         icon: 'lock-closed',        pigment: '#66758A' },
  { id: 'about',         label: 'Hakkında',          labelEn:'About',                  icon: 'information-circle', pigment: '#C46849' },
];
const CAT_BY_ID = CATEGORIES.reduce((acc, c) => { acc[c.id] = c; return acc; }, {});

// Ana sayfa kart ızgarası düzeni (son satır tam genişlikte Dengeli)
const HUB_ROWS = [
  ['prayer', 'notifications'],
  ['look', 'home'],
  ['reading', 'permissions'],
  ['access', 'data'],
  ['about'],
];
const HUB_CARD_HEIGHT = 172;

const ACCESSIBILITY_PRESETS = [
  { id: 'normal', label: 'Normal',    desc: 'Standart görünüm',       sampleSize: 20, settings: { readingFontScale: 1.0,  largeTouchTargets: false }, labelEn:'Normal', descEn:'Default appearance' },
  { id: 'large',  label: 'Büyük',     desc: 'Büyük yazı ve düğmeler', sampleSize: 26, settings: { readingFontScale: 1.15, largeTouchTargets: true }, labelEn:'Large', descEn:'Larger text and buttons' },
  { id: 'extra',  label: 'Çok büyük', desc: 'En büyük yazı boyutu',   sampleSize: 32, settings: { readingFontScale: 1.3,  largeTouchTargets: true }, labelEn:'Extra large', descEn:'Largest text size' },
];

const NAVBAR_SURFACE_OPTIONS = Object.freeze([
  { id: 'frosted', label: 'Buzlu cam', desc: 'Modern bulanık cam efekti', icon: 'snow-outline', labelEn:'Frosted', descEn:'Modern blurred glass effect' },
  { id: 'solid',   label: 'Opak',      desc: 'Temayla uyumlu tam opak yüzey, düşük GPU kullanımı', icon: 'square-outline', labelEn:'Solid', descEn:'Fully opaque surface, lower GPU usage' },
]);

const NAVBAR_LAYOUT_OPTIONS = Object.freeze([
  { id: 'floating', label: 'Yüzen',    desc: 'Hap formunda, alttan içeride kapsül', icon: 'ellipse-outline', labelEn:'Floating', descEn:'Pill-shaped capsule above the bottom' },
  { id: 'docked',   label: 'Birleşik', desc: 'Tam genişlik, ekran altına oturan bar', icon: 'menu-outline', labelEn:'Docked', descEn:'Full-width bar attached to bottom' },
]);

const NAVBAR_CONTENT_OPTIONS = Object.freeze([
  { id: 'both',  label: 'Simge + metin', desc: 'İkon üstte, sekme adı altta', icon: 'grid-outline', labelEn:'Icon + text', descEn:'Icon above, label below' },
  { id: 'icon',  label: 'Sadece simge',  desc: 'Daha kompakt, yalnızca ikonlar', icon: 'apps-outline', labelEn:'Icon only', descEn:'More compact, icons only' },
  { id: 'label', label: 'Sadece metin',  desc: 'Daha kompakt, yalnızca sekme adları', icon: 'text-outline', labelEn:'Text only', descEn:'More compact, labels only' },
]);

const PRAYER_VIEW_OPTIONS = Object.freeze([
  { id: 'grid',    label: 'Izgara (3×2)',  desc: 'Geniş kutucuklu kart görünümü', icon: 'grid-outline', labelEn:'Grid (3×2)', descEn:'Large tile card view' },
  { id: 'list',    label: 'Dikey liste',   desc: 'Klasik satır satır okuma düzeni', icon: 'list-outline', labelEn:'Vertical list', descEn:'Classic row-by-row layout' },
  { id: 'compact', label: 'Kompakt şerit', desc: 'Tek satırda yer tasarruflu görünüm', icon: 'apps-outline', labelEn:'Compact strip', descEn:'Space-saving single-row view' },
]);

const THEME_TABS = [
  { id: 'theme',  label: 'Tema', labelEn:'Theme', icon: 'color-palette' },
  { id: 'accent', label: 'Vurgu rengi', labelEn:'Accent color', icon: 'brush-outline' },
];

const LOCATION_TABS = [
  { id: 'tr',     label: 'Türkiye', labelEn:'Türkiye', icon: 'location' },
  { id: 'abroad', label: 'Yurt dışı', labelEn:'International', icon: 'earth-outline' },
];

const A11Y_DEFAULTS = Object.freeze({
  readingFontScale: 1.0,
  highContrast: false,
  dyslexiaFont: false,
  largeTouchTargets: false,
  reduceMotion: false,
  globalHaptic: true,
  isSimpleMode: false,
});

const DEFAULT_WIDGETS = Object.freeze({
  showVerseCard: true, showDuaCard: true, showEsmaCard: true,
  showProgressTrack: true, showKerahatWarning: true,
  notificationsEnabled: true, reminderBeforeMinutes: 15,
  notificationSound: true, notificationVibrate: true,
  fridayReminder: false, quietHoursEnabled: false,
});

const DEFAULT_HOME_PREFS = Object.freeze({
  showCountdown: true, showStickyHero: true, showHijriInHeader: true, showPrayerStrip: true,
  showDailyProgress: true, showQuickActions: true, showDailyNames: true,
  showNotificationsCard: true, showManeviContent: true, showDhikrCard: true,
});

function getA11yChanges(state) {
  const changes = [];
  if (Math.abs(state.readingFontScale - 1.0) > 0.05) {
    const value = state.readingFontScale >= 1.3 ? 'Çok büyük' : state.readingFontScale >= 1.15 ? 'Büyük' : 'Normal';
    const valueEn = state.readingFontScale >= 1.3 ? 'Extra large' : state.readingFontScale >= 1.15 ? 'Large' : 'Normal';
    changes.push({ key: 'readingFontScale', label: 'Yazı boyutu', labelEn: 'Text size', value, valueEn });
  }
  if (state.highContrast) changes.push({ key: 'highContrast', label: 'Yüksek kontrast', labelEn: 'High contrast', value: 'Açık', valueEn: 'On' });
  if (state.dyslexiaFont) changes.push({ key: 'dyslexiaFont', label: 'Okuma dostu yazı tipi', labelEn: 'Reading-friendly font', value: 'Açık', valueEn: 'On' });
  if (state.largeTouchTargets) changes.push({ key: 'largeTouchTargets', label: 'Büyük dokunma hedefleri', labelEn: 'Large touch targets', value: 'Açık', valueEn: 'On' });
  if (state.reduceMotion) changes.push({ key: 'reduceMotion', label: 'Animasyonları azalt', labelEn: 'Reduce animations', value: 'Açık', valueEn: 'On' });
  if (state.globalHaptic === false) changes.push({ key: 'globalHaptic', label: 'Titreşim', labelEn: 'Haptics', value: 'Kapalı', valueEn: 'Off' });
  if (state.isSimpleMode) changes.push({ key: 'isSimpleMode', label: 'Basit mod', labelEn: 'Simple mode', value: 'Açık', valueEn: 'On' });
  return changes;
}

const CALCULATION_METHODS = [
  { id: '13', name: 'Diyanet İşleri Başkanlığı (Türkiye)', nameEn: 'Diyanet Presidency (Türkiye)' },
  { id: '3',  name: 'Muslim World League (MWL)' },
  { id: '2',  name: 'Islamic Society of North America (ISNA)' },
  { id: '5',  name: 'Egyptian General Authority of Survey' },
  { id: '4',  name: 'Umm Al-Qura University, Makkah' },
  { id: '1',  name: 'University of Islamic Sciences, Karachi' },
];

const REMINDER_OPTIONS = [0, 5, 10, 15, 20, 30];
const TUNE_OPTIONS = [-10, -5, -3, -1, 0, 1, 3, 5, 10];

const DATA_SOURCES = [
  { id: 'auto',    name: 'Otomatik',         desc: 'Diyanet birincil, Aladhan yedek',    icon: 'git-merge-outline', nameEn:'Automatic', descEn:'Diyanet primary, Aladhan fallback' },
  { id: 'diyanet', name: 'Yalnızca Diyanet', desc: 'Türkiye için birebir doğru veriler', icon: 'shield-checkmark-outline', nameEn:'Diyanet only', descEn:'Exact data for Türkiye' },
  { id: 'aladhan', name: 'Yalnızca Aladhan', desc: 'Koordinat bazlı, uluslararası',      icon: 'earth-outline', nameEn:'Aladhan only', descEn:'Coordinate-based, international' },
];

const READING_MODE_OPTIONS = [
  { id: 'full',          name: 'Tam metin',        desc: 'Arapça, okunuş ve meal',       icon: 'book-outline', nameEn:'Full text', descEn:'Arabic, transliteration and meaning' },
  { id: 'arabic-only',   name: 'Sadece Arapça',    desc: 'Yalnızca orijinal metin',      icon: 'language-outline', nameEn:'Arabic only', descEn:'Original text only' },
  { id: 'latin-only',    name: 'Sadece okunuş',    desc: 'Latin harfli okunuş',          icon: 'text-outline', nameEn:'Transliteration only', descEn:'Latin transliteration' },
  { id: 'meaning-only',  name: 'Sadece meal',      desc: 'Türkçe anlam',                 icon: 'document-text-outline', nameEn:'Meaning only', descEn:'Turkish meaning' },
  { id: 'latin-meaning', name: 'Okunuş ve meal',   desc: 'Latin okunuş ve Türkçe anlam', icon: 'reader-outline', nameEn:'Transliteration & meaning', descEn:'Latin transliteration and Turkish meaning' },
  { id: 'arabic-latin',  name: 'Arapça ve okunuş', desc: 'Orijinal metin ve okunuş',     icon: 'copy-outline', nameEn:'Arabic & transliteration', descEn:'Original text and transliteration' },
];

const FONT_SCALE_OPTIONS = [
  { id: 1.0,  name: 'Normal',    desc: 'Varsayılan boyut', nameEn:'Normal', descEn:'Default size' },
  { id: 1.15, name: 'Büyük',     desc: '%15 daha büyük', nameEn:'Large', descEn:'15% larger' },
  { id: 1.3,  name: 'Çok büyük', desc: '%30 daha büyük', nameEn:'Extra large', descEn:'30% larger' },
];

const CREDITS_TR = [
  { name: 'Diyanet İşleri Başkanlığı', desc: "Namaz vakitleri ve Kur'an metinleri" },
  { name: 'AlQuran Cloud',             desc: "Kur'an API" },
  { name: 'Quran.com',                 desc: "Kelime kelime Kur'an ve İngilizce meal" },
  { name: 'Açık Kuran',                desc: 'Türkçe meal ve dipnotlar' },
  { name: 'Apaçık Kuran',              desc: 'Arapça metin, okunuş ve Şinasi Güneş meali' },
  { name: 'UmmahAPI',                  desc: 'Dualar, Esmaül Hüsna, hicri tarih ve isimler' },
  { name: 'Aladhan',                   desc: 'Uluslararası vakit hesaplama' },
  { name: 'Open-Meteo',                desc: 'Konum arama (geocoding)' },
  { name: 'Gold API',                  desc: 'Altın ve gümüş fiyatları (zekât)' },
  { name: 'ExchangeRate-API',          desc: 'Döviz kurları (zekât)' },
];
const CREDITS_EN = [
  { name: 'Diyanet İşleri Başkanlığı', desc: "Prayer times and Qur'an texts" },
  { name: 'AlQuran Cloud',             desc: "Qur'an API" },
  { name: 'Quran.com',                 desc: "Word-by-word Qur'an and English translation" },
  { name: 'Açık Kuran',                desc: 'Turkish translation and footnotes' },
  { name: 'Apaçık Kuran',              desc: 'Arabic text, transliteration and Şinasi Güneş translation' },
  { name: 'UmmahAPI',                  desc: 'Duas, Esma-ul Husna, Hijri date and names' },
  { name: 'Aladhan',                   desc: 'International prayer time calculation' },
  { name: 'Open-Meteo',                desc: 'Location search (geocoding)' },
  { name: 'Gold API',                  desc: 'Gold and silver prices (zakat)' },
  { name: 'ExchangeRate-API',          desc: 'Currency exchange rates (zakat)' },
];

const PRIVACY_NOT_DOING_TR = [
  'Analitik veya izleme kullanmıyoruz',
  'Reklam göstermiyoruz',
  'Kişisel verilerinizi sunucularımıza göndermiyoruz',
  'Konumunuzu kaydetmiyoruz (yalnızca vakit hesabı için anlık kullanılır)',
  'Çerez veya izleme pikseli yok',
];
const PRIVACY_NOT_DOING_EN = [
  'We do not use analytics or tracking',
  'We do not show ads',
  'We do not send your personal data to our servers',
  'We do not store your location (only used momentarily for prayer calculation)',
  'No cookies or tracking pixels',
];

const CHANGELOG_RELEASES = [
  {
    version: '1.0.2.1',
    title: 'Bu sürüm',
    titleEn: 'This version',
    items: [
      'Bildirim vakit isimleri artık dil değişiminden sonra da doğru dilde geliyor',
      'Quran.com mealindeki &quot; gibi hatalı karakterler düzeltildi',
      'Cuma hatırlatması İngilizce modda da planlanıyor; Quran.com İngilizce meal adı düzeltildi',
      'Tema seçiminde aktif tema ve vurgu rengi bilgisi netleştirildi',
      'Görünüm ayarlarındaki metinler artık her ekrana sığıyor',
      'Ayet paylaşım metni yenilendi (WhatsApp uyumlu biçim, meal kaynağıyla)',
    ],
    itemsEn: [
      'Notification prayer names now follow language switches correctly',
      'Fixed stray HTML entities (such as &quot;) in Quran.com translation texts',
      'Friday reminder is now scheduled in English mode too; corrected the Quran.com English translation name',
      'Active theme and accent selection is now clearly shown in the theme picker',
      'Appearance settings texts now fit every screen',
      'Verse sharing text renewed (WhatsApp-friendly formatting, with meal source)',
    ],
  },
  {
    version: '1.0.2',
    title: 'Önceki güncelleme',
    titleEn: 'Previous update',
    items: [
      'İngilizce dil desteği eklendi: arayüz ve içerikler (Kur’an meali, dualar, tesbihat, namaz rehberi, siyer, takvim, Esmaül Hüsna ve daha fazlası)',
      'Regaip Kandili’ne özel ekran, ana sayfa kartı ve tek seferlik bildirim eklendi',
      'Ana sayfa yenilendi: yeni başlık tasarımı, isteğe bağlı bölümler ve adım adım tanıtım turu',
      'Ayarlar geliştirildi: dil seçimi, geri bildirim formu, izin açıklamaları ve Google Play bağlantısı',
      'Kıble pusulası, takvim, Siyer, Veda Hutbesi ve Dini Terimler sayfaları yenilendi',
      'Konum: yurt dışında Diyanet API yerine Aladhan kullanılıyor; GPS ile konum bulma düzeltildi',
      'Bildirimler ve planlanan hatırlatmalar seçilen dilde gösteriliyor',
      'Web’de çökme ve hidrasyon hataları ile çeşitli ekranlarda oluşan hatalar düzeltildi',
      'Renk ve tasarım tutarlılığı iyileştirildi (sekmeler, düşük kontrastlı metinler, tema uyumu)',
      'Ana sayfada namaz işaretleme kaldırıldı; vakitler bilgi amaçlı gösteriliyor',
    ],
    itemsEn: [
      'Added English language support across the interface and content (Qur’an translation, duas, tasbihat, prayer guide, sirah, calendar, Esma-ul Husna and more)',
      'Added a Regaip Kandili screen, home card and one-time notification',
      'Redesigned the home screen: new header, optional sections and a step-by-step spotlight tour',
      'Improved Settings: language selection, feedback form, permission explanations and a Google Play link',
      'Renewed the Qibla compass, Calendar, Sirah, Farewell Sermon and Religious Terms pages',
      'Location: Aladhan is used instead of the Diyanet API abroad; fixed GPS location detection',
      'Notifications and scheduled reminders are shown in the selected language',
      'Fixed web crashes and hydration errors, and errors on several screens',
      'Improved color and design consistency (tabs, low-contrast text, theme harmony)',
      'Removed prayer check-off from the home screen; prayer times are shown for information',
    ],
  },
  {
    version: '1.0.1',
    title: 'Geçmiş sürüm',
    titleEn: 'Older release',
    items: [
      'Kerahat vakti hesaplama ve kalan süre düzeltildi',
      'Açılış/splash performansı iyileştirildi',
      'Animasyonlarda azaltılmış hareket (reduce motion) uyumu geliştirildi',
      'Önbellek ve geçiş performansında genel iyileştirmeler',
    ],
    itemsEn: [
      'Fixed kerahat time calculation and remaining time',
      'Improved startup/splash performance',
      'Improved reduced-motion animation support',
      'General cache and transition performance improvements',
    ],
  },
  {
    version: '1.0.0',
    title: 'İlk sürüm',
    titleEn: 'Initial release',
    items: [
      'Diyanet namaz vakitleri, imsakiyesi ve kıble pusulası',
      "Kur'an okuyucu, dualar, Esmaül Hüsna ve zikirmatik",
      'Bildirim hatırlatmaları ve kişiselleştirilebilir temalar',
      'Erişilebilirlik seçenekleri (kontrast, büyük hedef, yazı boyutu)',
    ],
    itemsEn: [
      'Diyanet prayer times, monthly timetable and qibla compass',
      "Qur'an reader, duas, Esma-ul Husna and dhikr counter",
      'Notification reminders and customizable themes',
      'Accessibility options (contrast, large targets, text size)',
    ],
  },
];

const INFO_TITLES_TR = {
  about: 'Uygulama hakkında',
  privacy: 'Gizlilik politikası',
  changelog: 'Değişiklik geçmişi',
  credits: 'Teşekkürler',
};
const INFO_TITLES_EN = {
  about: 'About the app',
  privacy: 'Privacy policy',
  changelog: 'Changelog',
  credits: 'Credits',
};

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const DEBOUNCE_MS = 300;
const SEARCH_TIMEOUT_MS = 8000;

const makePlace = (id, title, country, latitude, longitude, timezone, titleEn, subtitleEn) => ({
  id, title, subtitle: country, city: title, district: title, country, latitude, longitude, timezone,
  ...(titleEn ? { titleEn } : {}),
  ...(subtitleEn ? { subtitleEn } : {}),
});

const POPULAR_ABROAD_PLACES = [
  makePlace('p-mekke', 'Mekke', 'Suudi Arabistan', 21.3891, 39.8579, 'Asia/Riyadh', 'Mecca', 'Saudi Arabia'),
  makePlace('p-medine', 'Medine', 'Suudi Arabistan', 24.5247, 39.5692, 'Asia/Riyadh', 'Medina', 'Saudi Arabia'),
  makePlace('p-kudus', 'Kudüs', 'Filistin', 31.7683, 35.2137, 'Asia/Jerusalem', 'Jerusalem', 'Palestine'),
  makePlace('p-berlin', 'Berlin', 'Almanya', 52.52, 13.405, 'Europe/Berlin', 'Berlin', 'Germany'),
  makePlace('p-koln', 'Köln', 'Almanya', 50.9375, 6.9603, 'Europe/Berlin', 'Cologne', 'Germany'),
  makePlace('p-paris', 'Paris', 'Fransa', 48.8566, 2.3522, 'Europe/Paris', 'Paris', 'France'),
  makePlace('p-londra', 'Londra', 'Birleşik Krallık', 51.5074, -0.1278, 'Europe/London', 'London', 'United Kingdom'),
  makePlace('p-amsterdam', 'Amsterdam', 'Hollanda', 52.3676, 4.9041, 'Europe/Amsterdam', 'Amsterdam', 'Netherlands'),
  makePlace('p-viyana', 'Viyana', 'Avusturya', 48.2082, 16.3738, 'Europe/Vienna', 'Vienna', 'Austria'),
  makePlace('p-baku', 'Bakü', 'Azerbaycan', 40.4093, 49.8671, 'Asia/Baku', 'Baku', 'Azerbaijan'),
  makePlace('p-saraybosna', 'Saraybosna', 'Bosna-Hersek', 43.8563, 18.4131, 'Europe/Sarajevo', 'Sarajevo', 'Bosnia and Herzegovina'),
  makePlace('p-newyork', 'New York', 'Amerika Birleşik Devletleri', 40.7128, -74.006, 'America/New_York', 'New York', 'United States'),
];

/* ================================================================
   Tema sınıflandırma ve önizleme
   ================================================================ */
function classifyTheme(themeId) {
  if (themeId === 'dynamic') return 'special';
  const base = BASE_THEMES[themeId];
  if (!base || !base.background) return 'dark';
  return luminance(base.background) < 0.4 ? 'dark' : 'light';
}

const THEME_CATEGORIES = (() => {
  const special = [];
  const dark = [];
  const light = [];
  for (const t of THEME_MODES) {
    const cat = classifyTheme(t.id);
    if (cat === 'special') special.push(t);
    else if (cat === 'dark') dark.push(t);
    else light.push(t);
  }
  return { special, dark, light };
})();

function resolveThemePreview(item, currentTheme) {
  if (!item || item.id === 'dynamic') {
    return {
      bg: currentTheme.background,
      surface: currentTheme.surfaceElevated || currentTheme.surface,
      text: currentTheme.text,
      primary: currentTheme.primary,
    };
  }
  const base = BASE_THEMES[item.id];
  if (base) {
    const accent = ACCENT_COLORS[currentTheme.accentId] || ACCENT_COLORS.emerald || {};
    return {
      bg: base.background,
      surface: base.surface,
      text: base.text,
      primary: currentTheme.primary || accent.primary,
    };
  }
  return {
    bg: currentTheme.background,
    surface: currentTheme.surface,
    text: currentTheme.text,
    primary: currentTheme.primary,
  };
}

/* ================================================================
   Genel yardımcılar
   ================================================================ */
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function mapGeocodingResult(item) {
  const name = item.name || '';
  const admin = item.admin1 || item.admin2 || '';
  return {
    id: String(item.id ?? `${item.latitude},${item.longitude}`),
    title: name,
    subtitle: [admin && admin !== name ? admin : null, item.country].filter(Boolean).join(', '),
    city: admin || name, district: name, country: item.country || '',
    latitude: item.latitude, longitude: item.longitude, timezone: item.timezone,
  };
}

const openLink = (url) => {
  Promise.resolve()
    .then(() => Linking.openURL(url))
    .catch(() => {});
};

const TR_CHAR_MAP = { İ: 'i', I: 'i', ı: 'i', Ş: 's', ş: 's', Ğ: 'g', ğ: 'g', Ü: 'u', ü: 'u', Ö: 'o', ö: 'o', Ç: 'c', ç: 'c' };
const normalizeForSearch = (s) =>
  String(s || '')
    .replace(/[İIıŞşĞğÜüÖöÇç]/g, (ch) => TR_CHAR_MAP[ch] || ch)
    .toLowerCase()
    .trim();

const groupBy = (list, keyFn) => {
  const map = new Map();
  list.forEach((x) => {
    const k = keyFn(x);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(x);
  });
  return Array.from(map, ([name, items]) => ({ name, items }));
};

const getGreetingByClock = () => {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Hayırlı sabahlar';
  if (h >= 11 && h < 17) return 'Hayırlı günler';
  if (h >= 17 && h < 20) return 'Hayırlı akşamlar';
  return 'Hayırlı geceler';
};

const formatAccuracy = (acc) => {
  const n = Number(acc);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n < 1000) return `±${Math.round(n)} m`;
  return `±${(n / 1000).toFixed(1)} km`;
};

const permLabel = (s, L=(tr)=>tr) => (s === 'granted' ? L('Verildi','Granted') : (s === 'denied' ? L('Reddedildi','Denied') : L('Bekliyor','Pending')));

/* ================================================================
   Türkiye yerel konum yardımcıları
   ================================================================ */
const TR_METROPOLITAN_CENTERS = {
  kocaeli: 'İzmit', sakarya: 'Adapazarı', hatay: 'Antakya', mersin: 'Akdeniz', aydin: 'Efeler',
  balikesir: 'Karesi', denizli: 'Pamukkale', diyarbakir: 'Bağlar', erzurum: 'Yakutiye',
  eskisehir: 'Odunpazarı', gaziantep: 'Şahinbey', kahramanmaras: 'Onikişubat', kayseri: 'Melikgazi',
  konya: 'Selçuklu', malatya: 'Yeşilyurt', manisa: 'Şehzadeler', mardin: 'Artuklu', mugla: 'Menteşe',
  ordu: 'Altınordu', samsun: 'İlkadım', sanliurfa: 'Eyyübiye', tekirdag: 'Süleymanpaşa',
  trabzon: 'Ortahisar', van: 'İpekyolu',
};

const cityKeyOf = (city, idx) => city.plate ?? (idx + 1);

const CITY_GROUP_LIST = TURKEY_CITIES.map((c, idx) => ({
  id: `city-${cityKeyOf(c, idx)}`,
  isCityGroup: true,
  cityRef: c,
  title: c.city,
  titleEn: toLatinPlaceName(c.city),
  subtitle: `${(c.districts || []).length} ilçe · Plaka ${String(cityKeyOf(c, idx)).padStart(2, '0')}`,
  subtitleEn: `${(c.districts || []).length} districts · Plate ${String(cityKeyOf(c, idx)).padStart(2, '0')}`,
  plate: c.plate,
  _norm: normalizeForSearch(c.city),
}));

let _cachedFlatDistricts = null;
function getFlatDistricts() {
  if (_cachedFlatDistricts) return _cachedFlatDistricts;
  const out = [];
  for (let i = 0; i < TURKEY_CITIES.length; i++) {
    const city = TURKEY_CITIES[i];
    const key = cityKeyOf(city, i);
    const normCity = normalizeForSearch(city.city);
    const list = city.districts || [];
    for (let j = 0; j < list.length; j++) {
      const d = list[j];
      const normDist = normalizeForSearch(d.name);
      out.push({
        id: `tr-${key}-${j}`,
        title: d.name,
        titleEn: toLatinPlaceName(d.name),
        subtitle: `${city.city}, Türkiye`,
        subtitleEn: `${toLatinPlaceName(city.city)}, Türkiye`,
        city: city.city,
        district: d.name,
        country: 'Türkiye',
        latitude: d.lat,
        longitude: d.lon,
        timezone: 'Europe/Istanbul',
        _normDist: normDist,
        _normAll: `${normCity} ${normDist}`,
      });
    }
  }
  _cachedFlatDistricts = out;
  return out;
}

function getCityDistrictItems(cityRef) {
  if (!cityRef) return [];
  const key = cityKeyOf(cityRef, Math.max(0, TURKEY_CITIES.indexOf(cityRef)));
  const list = cityRef.districts || [];
  const out = new Array(list.length);
  for (let i = 0; i < list.length; i++) {
    const d = list[i];
    out[i] = {
      id: `tr-${key}-${i}`,
      title: d.name,
      titleEn: toLatinPlaceName(d.name),
      subtitle: `${cityRef.city}, Türkiye`,
      subtitleEn: `${toLatinPlaceName(cityRef.city)}, Türkiye`,
      city: cityRef.city,
      district: d.name,
      country: 'Türkiye',
      latitude: d.lat,
      longitude: d.lon,
      timezone: 'Europe/Istanbul',
    };
  }
  return out;
}

function searchTurkeyLocations(query, selectedCityRef = null, limit = 25) {
  const q = normalizeForSearch(query);
  if (selectedCityRef) {
    const items = getCityDistrictItems(selectedCityRef);
    if (!q) return items;
    return items.filter((d) => normalizeForSearch(d.title).includes(q));
  }
  if (!q) return CITY_GROUP_LIST;
  const cityMatches = [];
  for (let i = 0; i < CITY_GROUP_LIST.length; i++) {
    if (CITY_GROUP_LIST[i]._norm.includes(q)) {
      cityMatches.push({ ...CITY_GROUP_LIST[i], title: `${CITY_GROUP_LIST[i].title} (tüm ilçeler)` });
      if (cityMatches.length >= 4) break;
    }
  }
  const allDistricts = getFlatDistricts();
  const starts = [];
  const contains = [];
  for (let i = 0; i < allDistricts.length; i++) {
    const d = allDistricts[i];
    if (d._normDist.startsWith(q)) starts.push(d);
    else if (d._normAll.includes(q)) contains.push(d);
    if (starts.length + contains.length >= limit * 2) break;
  }
  return [...cityMatches, ...starts, ...contains].slice(0, limit);
}

function calcDistanceKm(lat1, lon1, lat2, lon2) {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestTurkeyDistricts(lat, lon, maxDistanceKm = 60, limit = 30) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return [];
  const districts = getFlatDistricts();
  const candidates = [];
  for (let i = 0; i < districts.length; i++) {
    const d = districts[i];
    const km = calcDistanceKm(lat, lon, d.latitude, d.longitude);
    if (km <= maxDistanceKm) candidates.push({ ...d, _distanceKm: km });
  }
  candidates.sort((a, b) => a._distanceKm - b._distanceKm);
  return candidates.slice(0, limit);
}

function resolveBestTurkeyLocation(lat, lon, place) {
  const candidates = findNearestTurkeyDistricts(lat, lon, 60, 30);
  if (candidates.length === 0) return null;

  const rawFields = [place?.region, place?.subregion, place?.city, place?.district, place?.name]
    .filter(Boolean)
    .map((v) => normalizeForSearch(v))
    .filter((v) => v && !v.includes('bolgesi'));

  let matchedCityObj = null;
  for (const field of rawFields) {
    const exactCity = TURKEY_CITIES.find((c) => normalizeForSearch(c.city) === field);
    if (exactCity) { matchedCityObj = exactCity; break; }
  }

  if (!matchedCityObj) {
    for (const field of rawFields) {
      const nearCity = candidates.find((c) => normalizeForSearch(c.city) === field);
      if (nearCity) {
        matchedCityObj = TURKEY_CITIES.find((c) => c.city === nearCity.city) || null;
        break;
      }
    }
  }

  if (matchedCityObj) {
    const cityDistricts = getCityDistrictItems(matchedCityObj);
    const normCityName = normalizeForSearch(matchedCityObj.city);

    for (const field of rawFields) {
      if (field === normCityName) continue;
      const exactDist = cityDistricts.find((d) => normalizeForSearch(d.district) === field);
      if (exactDist) return exactDist;
    }

    for (const field of rawFields) {
      if (field === normCityName || field.length < 3) continue;
      const tokenDist = cityDistricts.find((d) => {
        const nd = normalizeForSearch(d.district);
        return field.split(/[\s,/.-]+/).includes(nd);
      });
      if (tokenDist) return tokenDist;
    }

    if (rawFields.includes('merkez')) {
      const metroCenter = TR_METROPOLITAN_CENTERS[normCityName];
      const centerItem = cityDistricts.find(
        (d) => normalizeForSearch(d.district) === normalizeForSearch(metroCenter || matchedCityObj.city),
      );
      if (centerItem) return centerItem;
    }

    const sameCityCandidates = candidates.filter((c) => normalizeForSearch(c.city) === normCityName);
    if (sameCityCandidates.length > 0) return sameCityCandidates[0];
  }

  for (const field of rawFields) {
    if (field.length < 3) continue;
    const exactDist = candidates.find((c) => normalizeForSearch(c.district) === field);
    if (exactDist) return exactDist;
  }

  return candidates[0];
}

/* ================================================================
   İzin yardımcıları
   ================================================================ */
const normalizePermission = (status) => (
  status === 'granted' ? 'granted' : (status === 'denied' ? 'denied' : 'prompt')
);

const queryLocationPermission = async () => {
  if (IS_WEB) {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return 'denied';
    try {
      if (!navigator.permissions || typeof navigator.permissions.query !== 'function') return 'prompt';
      const result = await navigator.permissions.query({ name: 'geolocation' });
      return normalizePermission(result.state);
    } catch {
      return 'prompt';
    }
  }
  try {
    const result = await Location.getForegroundPermissionsAsync();
    return normalizePermission(result.status);
  } catch {
    return 'prompt';
  }
};

const queryNotificationPermission = async () => {
  if (IS_WEB) {
    if (typeof Notification === 'undefined') return 'denied';
    return normalizePermission(Notification.permission);
  }
  if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') return 'denied';
  try {
    const result = await Notifications.getPermissionsAsync();
    return normalizePermission(result?.status);
  } catch {
    return 'prompt';
  }
};

const requestLocationPermission = async () => {
  if (IS_WEB) {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return false;
    return new Promise((resolve) => {
      try {
        navigator.geolocation.getCurrentPosition(
          () => resolve(true),
          () => resolve(false),
          { timeout: 8000, maximumAge: 60000 },
        );
      } catch {
        resolve(false);
      }
    });
  }
  try {
    const result = await Location.requestForegroundPermissionsAsync();
    return result.status === 'granted';
  } catch {
    return false;
  }
};

const requestNotificationPermission = async () => {
  if (IS_WEB) {
    if (typeof Notification === 'undefined') return false;
    try {
      return normalizePermission(await Notification.requestPermission()) === 'granted';
    } catch {
      return false;
    }
  }
  if (!Notifications || typeof Notifications.requestPermissionsAsync !== 'function') return false;
  try {
    const result = await Notifications.requestPermissionsAsync();
    return result?.status === 'granted';
  } catch {
    return false;
  }
};

/* ================================================================
   Bağlamlar
   ================================================================ */
const UI = createContext(null);
const useUI = () => useContext(UI);
const ToastContext = createContext({ message: '', visible: false });

const PRESSED_DEFAULT = { opacity: 0.8 };

/* ================================================================
   Temel bileşenler
   ================================================================ */
const Tap = memo(function Tap({
  onPress, style, pressedStyle = PRESSED_DEFAULT, children, disabled,
  haptic = 'light', label, hint, role = 'button', state, hitSlop,
}) {
  const handle = useCallback((e) => {
    if (haptic) hapticImpact(haptic);
    onPress?.(e);
  }, [onPress, haptic]);
  return (
    <Pressable
      onPress={handle}
      disabled={disabled}
      focusable={!disabled}
      hitSlop={hitSlop}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled, ...state }}
      style={(s) => [
        style,
        s.pressed && pressedStyle,
        IS_WEB && { cursor: disabled ? 'default' : 'pointer' },
        IS_WEB && s.focused && KEYBOARD_NAV && FOCUS_RING,
      ]}
    >
      {children}
    </Pressable>
  );
});

const SW_W = 54;
const SW_H = 32;
const SW_PAD = 3;
const SW_D = SW_H - SW_PAD * 2;

const PillSwitch = memo(function PillSwitch({ value, disabled }) {
  const { theme, hc, calm, isLight, onPrimary } = useUI();
  const [x] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    if (calm) { x.setValue(value ? 1 : 0); return undefined; }
    const anim = Animated.timing(x, { toValue: value ? 1 : 0, duration: T_FAST, easing: EASE_STD, useNativeDriver: USE_NATIVE });
    anim.start();
    return () => anim.stop();
  }, [value, calm, x]);

  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: [0, SW_W - SW_D - SW_PAD * 2] });
  const track = value ? theme.primary : (hc ? theme.surface : alpha(theme.text, isLight ? 0.16 : 0.24));
  const thumb = value ? onPrimary : (hc ? theme.text : (isLight ? '#FFFFFF' : '#E6E8EC'));

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.switchTrack, { backgroundColor: track, borderColor: hc ? theme.text : 'transparent', borderWidth: hc ? 2 : 0, opacity: disabled ? 0.5 : 1 }]}
    >
      <Animated.View style={[styles.switchThumb, { backgroundColor: thumb, transform: [{ translateX }] }]}>
        {value ? <Ionicons name="checkmark" size={14} color={theme.primary} /> : null}
      </Animated.View>
    </View>
  );
});

const IconChip = memo(function IconChip({ name, size = 40, pigment, tone = 'accent', bg }) {
  const { theme, hc, danger, tintOf, inkOf } = useUI();
  let fg;
  let back;
  if (hc) { back = theme.text; fg = theme.background; }
  else if (tone === 'danger') { back = tintOf(danger, 0.14); fg = danger; }
  else if (tone === 'muted') { back = theme.surfaceElevated || theme.surface; fg = theme.textMuted; }
  else { const base = pigment || theme.primary; back = tintOf(base, 0.15); fg = inkOf(base); }
  if (bg) back = bg;
  return (
    <View style={{ width: size, height: size, borderRadius: Math.round(size * 0.34), backgroundColor: back, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={Math.round(size * 0.5)} color={fg} />
    </View>
  );
});

const AppLogoBadge = memo(function AppLogoBadge({ size = 34, theme, hc }) {
  const radius = Math.round(size * 0.3);
  if (APP_ICON_SOURCE) {
    return (
      <View style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden' }}>
        <Image source={APP_ICON_SOURCE} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors />
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: hc ? theme.text : alpha(theme.primary, 0.14), alignItems: 'center', justifyContent: 'center' }}>
      <MaterialCommunityIcons name="star-crescent" size={Math.round(size * 0.56)} color={hc ? theme.background : theme.primary} />
    </View>
  );
});

const BackButton = memo(function BackButton({ onPress, label }) {
  const { theme, hc, big, border } = useUI();
  const size = big ? 54 : 46;
  return (
    <Tap
      onPress={onPress}
      label={label}
      haptic={null}
      style={[styles.circleBtn, { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }, !hc && SHADOW_SOFT]}
    >
      <Ionicons name="arrow-back" size={20} color={theme.text} />
    </Tap>
  );
});

/* ================================================================
   Toast
   ================================================================ */
const Toast = memo(function Toast({ bottom = 24, muted = false }) {
  const { message, visible } = useContext(ToastContext);
  const { theme, hc, calm, isLight, onPrimary } = useUI();
  const { width } = useWindowDimensions();
  const [op] = useState(() => new Animated.Value(0));
  const [ty] = useState(() => new Animated.Value(14));

  useEffect(() => {
    if (calm) {
      op.setValue(visible ? 1 : 0);
      ty.setValue(0);
      return undefined;
    }
    const anim = Animated.parallel([
      Animated.timing(op, { toValue: visible ? 1 : 0, duration: T_TOAST, useNativeDriver: USE_NATIVE }),
      Animated.timing(ty, { toValue: visible ? 0 : 14, duration: T_TOAST, easing: EASE_STD, useNativeDriver: USE_NATIVE }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [visible, calm, op, ty]);

  if (!message) return null;

  const bg = hc ? theme.text : (isLight ? '#15171C' : '#F3F4F6');
  const fg = hc ? theme.background : (isLight ? '#FFFFFF' : '#101216');

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityRole={muted ? undefined : 'alert'}
      accessibilityLiveRegion={muted ? 'none' : 'polite'}
      importantForAccessibility={visible && !muted ? 'yes' : 'no-hide-descendants'}
      style={[styles.toastWrap, { bottom, opacity: op, transform: [{ translateY: ty }] }]}
    >
      <View style={[styles.toast, { backgroundColor: bg, maxWidth: Math.min(440, width - 40) }, SHADOW_RAISED]}>
        <View style={[styles.toastDot, { backgroundColor: theme.primary }]}>
          <Ionicons name="checkmark" size={13} color={onPrimary} />
        </View>
        <Text style={{ color: fg, fontSize: 13.5, fontWeight: '700', flexShrink: 1 }} numberOfLines={2}>{message}</Text>
      </View>
    </Animated.View>
  );
});

/* ================================================================
   Alt sayfa (sheet)
   ================================================================ */
const Sheet = memo(function Sheet({ visible, onClose, title, subtitle, children, scroll = true, tall = false }) {
  const { theme, hc, dim, border, big, fs, calm } = useUI();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const [prog] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let raf = 0;
    if (visible) {
      raf = requestAnimationFrame(() => setMounted(true));
      if (calm) { prog.setValue(1); return () => cancelAnimationFrame(raf); }
      const anim = Animated.timing(prog, { toValue: 1, duration: 300, easing: EASE_STD, useNativeDriver: USE_NATIVE });
      anim.start();
      return () => { cancelAnimationFrame(raf); anim.stop(); };
    }
    if (calm) {
      prog.setValue(0);
      raf = requestAnimationFrame(() => setMounted(false));
      return () => cancelAnimationFrame(raf);
    }
    const anim = Animated.timing(prog, { toValue: 0, duration: 200, useNativeDriver: USE_NATIVE });
    anim.start(({ finished }) => { if (finished) setMounted(false); });
    return () => anim.stop();
  }, [visible, calm, prog]);

  const translateY = useMemo(() => prog.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }), [prog, height]);

  if (!mounted) return null;

  const closeSize = big ? 50 : 42;

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,10,14,0.58)', opacity: prog }]} />
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} focusable={false} />
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { backgroundColor: theme.background, borderColor: border, borderWidth: hc ? 2 : 0, paddingBottom: Math.max(insets.bottom, 20), transform: [{ translateY }] },
            tall && { height: '90%' },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: hc ? theme.text : alpha(theme.text, 0.2) }]} />
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text accessibilityRole="header" style={{ color: theme.text, fontSize: fs(26), fontWeight: '800', letterSpacing: -0.8 }}>{title}</Text>
              {subtitle ? <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), lineHeight: fs(19), marginTop: 5 }}>{subtitle}</Text> : null}
            </View>
            <Tap
              onPress={onClose}
              label={L('Kapat','Close')}
              style={[styles.circleBtn, { width: closeSize, height: closeSize, borderRadius: closeSize / 2, backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }]}
            >
              <Ionicons name="close" size={20} color={theme.text} />
            </Tap>
          </View>
          {scroll ? (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 16 }}>{children}</ScrollView>
          ) : (
            <View style={{ flex: 1 }}>{children}</View>
          )}
          <Toast bottom={Math.max(insets.bottom, 16) + 8} />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const TabBar = memo(function TabBar({ tabs, value, onChange, scrollable = false }) {
  const { theme, hc, big, fs, onPrimary, border } = useUI();
  const content = tabs.map((t) => {
    const active = value === t.id;
    return (
      <Tap
        key={t.id}
        onPress={() => onChange(t.id)}
        role="tab"
        state={{ selected: active }}
        label={t.label}
        pressedStyle={{ opacity: 0.85 }}
        style={[
          styles.tab,
          { backgroundColor: active ? theme.primary : (hc ? theme.surface : theme.surfaceElevated || theme.surface), borderColor: active ? theme.primary : border, borderWidth: hc ? 2 : 0, minHeight: big ? 52 : 44 },
          !scrollable && { flex: 1 },
        ]}
      >
        <Ionicons name={t.icon} size={16} color={active ? onPrimary : (hc ? theme.text : theme.textMuted)} />
        <Text numberOfLines={1} style={{ color: active ? onPrimary : theme.text, fontSize: fs(13.5), fontWeight: '700', marginLeft: 7 }}>{t.label}</Text>
      </Tap>
    );
  });
  if (scrollable) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabScrollContent}>
        {content}
      </ScrollView>
    );
  }
  return <View style={styles.tabRow}>{content}</View>;
});

const SearchField = memo(function SearchField({ value, onChange, placeholder, label, autoCapitalize = 'none', style }) {
  const { theme, hc, big, border, fs } = useUI();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  return (
    <View style={[styles.searchField, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth, minHeight: big ? 60 : 52 }, !hc && SHADOW_SOFT, style]}>
      <Ionicons name="search" size={19} color={hc ? theme.text : theme.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        style={[{ flex: 1, color: theme.text, fontSize: fs(15), paddingVertical: 10 }, IS_WEB && { outlineStyle: 'none' }]}
        returnKeyType="search"
        onSubmitEditing={() => Keyboard.dismiss()}
        autoCorrect={false}
        autoCapitalize={autoCapitalize}
        accessibilityLabel={label}
      />
      {value.length > 0 ? (
        <Tap onPress={() => onChange('')} label={L('Aramayı temizle','Clear search')} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={hc ? theme.text : theme.textMuted} />
        </Tap>
      ) : null}
    </View>
  );
});

/* ================================================================
   Gruplar ve satırlar
   ================================================================ */
const Group = memo(function Group({ title, footer, children, padded = false }) {
  const { theme, hc, dim, border, fs } = useUI();
  return (
    <View style={styles.group}>
      {title ? (
        <Text accessibilityRole="header" style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), fontWeight: '700', marginBottom: 10, marginLeft: 8, letterSpacing: -0.1 }}>
          {title}
        </Text>
      ) : null}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }, !hc && SHADOW_SOFT, padded && { padding: 16 }]}>
        {children}
      </View>
      {footer ? (
        <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12), lineHeight: fs(17), marginTop: 10, marginHorizontal: 10 }}>{footer}</Text>
      ) : null}
    </View>
  );
});

const Row = memo(function Row({ item, last }) {
  const { theme, hc, big, dim, danger, border, fs, inkOf, tintOf } = useUI();
  const { language } = useTranslation();
  const isEn = (language || 'tr') === 'en';
  const rowLabel = (isEn && item.labelEn) ? item.labelEn : item.label;
  const rowDesc = (isEn && item.descEn) ? item.descEn : item.desc;
  const isSwitch = item.type === 'switch';
  const isLink = item.type === 'link';
  const inert = item.type === 'info';
  const chipValue = isLink && !!item.value && !item.plain;
  const plainValue = isLink && !!item.value && !!item.plain;
  const chipSize = big ? 46 : 42;
  const pig = item.pigment || theme.primary;

  const body = (
    <>
      {item.icon ? (
        <View style={{ marginRight: 14 }}>
          <IconChip name={item.icon} size={chipSize} pigment={item.pigment} tone={item.danger ? 'danger' : 'accent'} />
        </View>
      ) : null}
      <View style={styles.rowText}>
        <Text style={{ color: item.danger ? danger : theme.text, fontSize: fs(15.5), fontWeight: hc ? '800' : '600', letterSpacing: -0.2 }}>{rowLabel}</Text>
        {rowDesc ? (
          <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), marginTop: 3 }}>{rowDesc}</Text>
        ) : null}
        {chipValue ? (
          <View style={[styles.valueChip, { backgroundColor: hc ? theme.text : tintOf(pig, 0.14) }]}>
            <Text style={{ color: hc ? theme.background : inkOf(pig), fontSize: fs(12), fontWeight: '700' }}>{item.value}</Text>
          </View>
        ) : null}
      </View>
      {plainValue ? (
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: hc ? theme.text : dim, fontSize: fs(13), fontWeight: '600', marginRight: 6, maxWidth: '42%' }}>{item.value}</Text>
      ) : null}
      {isSwitch ? (
        <PillSwitch value={!!item.on} disabled={item.disabled} />
      ) : item.busy ? (
        <ActivityIndicator size="small" color={theme.primary} />
      ) : isLink ? (
        <Ionicons name="chevron-forward" size={18} color={hc ? theme.text : theme.textMuted} />
      ) : null}
      {!last ? (
        <View pointerEvents="none" style={[styles.divider, { left: item.icon ? 16 + chipSize + 14 : 16, backgroundColor: hc ? theme.text : border }]} />
      ) : null}
    </>
  );

  if (inert) {
    return <View style={[styles.row, big && styles.rowBig]}>{body}</View>;
  }

  return (
    <Tap
      onPress={() => { if (isSwitch) item.onChange?.(!item.on); else item.onPress?.(); }}
      disabled={item.disabled}
      role={isSwitch ? 'switch' : 'button'}
      label={item.value ? `${item.label}, ${item.value}` : item.label}
      hint={item.desc}
      state={isSwitch ? { checked: !!item.on } : undefined}
      pressedStyle={{ backgroundColor: alpha(theme.primary, 0.08) }}
      style={[styles.row, big && styles.rowBig, item.disabled && { opacity: 0.5 }]}
    >
      {body}
    </Tap>
  );
});

const Bullet = memo(function Bullet({ icon, color, text }) {
  const { theme, fs } = useUI();
  return (
    <View style={styles.bulletRow}>
      <Ionicons name={icon} size={18} color={color} style={{ marginTop: 2 }} />
      <Text style={{ color: theme.text, fontSize: fs(14), lineHeight: fs(21), flex: 1 }}>{text}</Text>
    </View>
  );
});

/* ================================================================
   Ana sayfa: eşit boyutlu kart ızgarası ve kategori başlığı
   ================================================================ */
const HubCard = memo(function HubCard({ cat, index, intro, summary, renderExtra, right, onPress, fullWidth = false }) {
  const { theme, hc, big, dim, border, fs, tintOf, inkOf } = useUI();
  const bg = hc ? theme.surface : tintOf(cat.pigment, 0.07);
  const ink = inkOf(cat.pigment);
  const cardBorder = hc ? theme.text : mix(border, cat.pigment, 0.22);
  const start = Math.min(index * 0.05, 0.45);
  const opacity = intro.interpolate({ inputRange: [start, start + 0.35], outputRange: [0, 1], extrapolate: 'clamp' });
  const translateY = intro.interpolate({ inputRange: [start, start + 0.35], outputRange: [16, 0], extrapolate: 'clamp' });
  const cardHeight = fullWidth ? (116 + (big ? 14 : 0)) : (HUB_CARD_HEIGHT + (big ? 22 : 0));

  return (
    <Animated.View style={{ flex: 1, opacity, transform: [{ translateY }] }}>
      <Tap
        onPress={onPress}
        label={`${cat.label}. ${summary}`}
        style={[
          styles.hubCard,
          {
            backgroundColor: bg,
            borderColor: cardBorder,
            borderWidth: hc ? 2 : StyleSheet.hairlineWidth,
            height: cardHeight,
          },
          fullWidth && styles.hubCardWide,
          !hc && SHADOW_SOFT,
        ]}
        pressedStyle={{ opacity: 0.9, transform: [{ scale: 0.985 }] }}
      >
        {fullWidth ? (
          <View style={styles.hubWideRow}>
            <IconChip name={cat.icon} size={big ? 52 : 46} pigment={cat.pigment} />
            <View style={{ flex: 1, marginLeft: 14, paddingRight: 8 }}>
              <Text numberOfLines={1} style={{ color: theme.text, fontSize: fs(16), fontWeight: '800', letterSpacing: -0.25 }}>
                {cat.label}
              </Text>
              {summary ? (
                <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(17), marginTop: 3, fontWeight: '500' }}>
                  {summary}
                </Text>
              ) : null}
            </View>
            <View style={[styles.hubArrow, { backgroundColor: hc ? theme.text : alpha(ink, 0.1) }]}>
              <Ionicons name="arrow-forward" size={14} color={hc ? theme.background : ink} />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.hubTop}>
              <IconChip name={cat.icon} size={big ? 48 : 42} pigment={cat.pigment} />
              {right || (
                <View style={[styles.hubArrow, { backgroundColor: hc ? theme.text : alpha(ink, 0.1) }]}>
                  <Ionicons name="arrow-forward" size={14} color={hc ? theme.background : ink} />
                </View>
              )}
            </View>
            <View style={styles.hubBottom}>
              {renderExtra ? renderExtra(bg) : null}
              <Text numberOfLines={1} style={{ color: theme.text, fontSize: fs(15.5), fontWeight: '800', letterSpacing: -0.25 }}>
                {cat.label}
              </Text>
              {summary ? (
                <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} style={{ color: hc ? theme.text : dim, fontSize: fs(12), lineHeight: fs(16), marginTop: 3, fontWeight: '500' }}>
                  {summary}
                </Text>
              ) : null}
            </View>
          </>
        )}
      </Tap>
    </Animated.View>
  );
});

const AccentDots = memo(function AccentDots({ ids, ring }) {
  return (
    <View style={styles.dotsRow}>
      {ids.map((id, i) => {
        const c = ACCENT_COLORS[id];
        if (!c) return null;
        return <View key={id} style={[styles.accentDot, { backgroundColor: c.primary, borderColor: ring, marginLeft: i === 0 ? 0 : -6 }]} />;
      })}
    </View>
  );
});

const StatusRowInline = memo(function StatusRowInline({ locStatus, notifStatus }) {
  const { theme, hc, success, danger, warn, fs } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en'?en:tr;
  const colorOf = (s) => (s === 'granted' ? success : (s === 'denied' ? danger : warn));
  return (
    <View style={styles.statusInlineRow}>
      <View style={styles.statusInlineItem}>
        <View style={[styles.statusDot, { backgroundColor: hc ? theme.text : colorOf(locStatus) }]} />
        <Text numberOfLines={1} style={{ color: theme.text, fontSize: fs(11.5), fontWeight: '600' }}>{L('Konum','Location')}</Text>
      </View>
      <View style={styles.statusInlineItem}>
        <View style={[styles.statusDot, { backgroundColor: hc ? theme.text : colorOf(notifStatus) }]} />
        <Text numberOfLines={1} style={{ color: theme.text, fontSize: fs(11.5), fontWeight: '600' }}>{L('Bildirim','Notifications')}</Text>
      </View>
    </View>
  );
});

const PageBanner = memo(function PageBanner({ cat, summary }) {
  const { theme, hc, dim, border, big, fs, tintOf } = useUI();
  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: hc ? theme.surface : tintOf(cat.pigment, 0.1),
          borderColor: hc ? theme.text : mix(border, cat.pigment, 0.25),
          borderWidth: hc ? 2 : StyleSheet.hairlineWidth,
        },
        !hc && SHADOW_SOFT,
      ]}
    >
      <IconChip name={cat.icon} size={big ? 56 : 50} pigment={cat.pigment} />
      <Text accessibilityRole="header" style={{ color: theme.text, fontSize: fs(28), lineHeight: fs(32), fontWeight: '800', letterSpacing: -0.9, marginTop: 18 }}>{cat.label}</Text>
      {summary ? <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), lineHeight: fs(19), marginTop: 6, fontWeight: '500' }}>{summary}</Text> : null}
    </View>
  );
});

/* ================================================================
   Hakkında Vitrin Kartı (Marka kimliği + temel değerler)
   ================================================================ */
const AboutShowcase = memo(function AboutShowcase({ compact = false }) {
  const { theme, hc, dim, border, fs, tintOf, inkOf } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en' ? en : tr;
  const pig = CAT_BY_ID.about.pigment;
  const ink = inkOf(pig);
  const tagline = L(APP_TAGLINE_TR, APP_TAGLINE_EN);
  const description = L(APP_DESCRIPTION_TR, APP_DESCRIPTION_EN);
  const pillars = [
    { icon: 'ban-outline', label: L('Reklamsız','Ad-free') },
    { icon: 'cloud-offline-outline', label: L('Çevrimdışı','Offline') },
    { icon: 'shield-checkmark-outline', label: L('Gizlilik odaklı','Privacy-focused') },
  ];

  return (
    <View
      style={[
        styles.aboutShowcase,
        {
          backgroundColor: hc ? theme.surface : tintOf(pig, 0.09),
          borderColor: hc ? theme.text : mix(border, pig, 0.28),
          borderWidth: hc ? 2 : StyleSheet.hairlineWidth,
          paddingVertical: compact ? 24 : 30,
        },
        !hc && SHADOW_SOFT,
      ]}
    >
      <View style={[styles.aboutLogoFrame, { backgroundColor: theme.surface, borderColor: hc ? theme.text : mix(border, pig, 0.32) }, !hc && SHADOW_RAISED]}>
        <AppLogoBadge size={74} theme={theme} hc={hc} />
      </View>

      <Text accessibilityRole="header" style={{ color: theme.text, fontSize: fs(30), lineHeight: fs(34), fontWeight: '900', letterSpacing: -1, marginTop: 18 }}>
        {APP_NAME}
      </Text>

      <View style={[styles.aboutVersionPill, { backgroundColor: hc ? theme.text : tintOf(pig, 0.18), borderColor: hc ? theme.text : mix(border, pig, 0.35) }]}>
        <MaterialCommunityIcons name="star-crescent" size={13} color={hc ? theme.background : ink} />
        <Text style={{ color: hc ? theme.background : ink, fontSize: fs(12), fontWeight: '800', letterSpacing: 0.2 }}>
          {tagline} · v{APP_VERSION}
        </Text>
      </View>

      <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), lineHeight: fs(20.5), textAlign: 'center', marginTop: 14, maxWidth: 340, fontWeight: '500' }}>
        {description}
      </Text>

      <View style={styles.aboutPillarsRow}>
        {pillars.map((p) => (
          <View
            key={p.label}
            style={[
              styles.aboutPillarChip,
              {
                backgroundColor: hc ? theme.surfaceElevated : alpha(theme.surface, 0.85),
                borderColor: hc ? theme.text : mix(border, pig, 0.22),
              },
            ]}
          >
            <Ionicons name={p.icon} size={14} color={hc ? theme.text : ink} />
            <Text numberOfLines={1} style={{ color: theme.text, fontSize: fs(11.5), fontWeight: '700' }}>{p.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

/* ================================================================
   İzinler
   ================================================================ */
const PermissionCard = memo(function PermissionCard({ icon, title, description, status, busy, pigment, onPress }) {
  const { theme, hc, big, dim, danger, success, warn, border, fs, onPrimary, tintOf, inkOf } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en'?en:tr;
  const granted = status === 'granted';
  const denied = status === 'denied';
  const stateLabel = granted ? L('İzin verildi','Granted') : (denied ? L('İzin reddedildi','Denied') : L('İzin bekleniyor','Pending'));
  const stateColor = granted ? success : (denied ? danger : warn);
  const actionLabel = granted ? L('Ayarlarda yönet','Manage in settings') : (denied ? L('Ayarları aç','Open settings') : L('İzin ver','Allow'));
  const primaryAction = !granted && !denied;

  return (
    <View style={[styles.permCard, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }, !hc && SHADOW_SOFT]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <IconChip name={icon} size={big ? 54 : 48} pigment={pigment} tone={denied ? 'danger' : 'accent'} />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={{ color: theme.text, fontSize: fs(17), fontWeight: '800', letterSpacing: -0.3 }}>{title}</Text>
          <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), marginTop: 3 }}>{description}</Text>
        </View>
      </View>
      <View style={[styles.permStatus, { backgroundColor: hc ? theme.surfaceElevated : tintOf(stateColor, 0.14) }]}>
        <View style={[styles.statusDot, { backgroundColor: hc ? theme.text : stateColor }]} />
        <Text style={{ color: hc ? theme.text : inkOf(stateColor), fontSize: fs(12.5), fontWeight: '700' }}>{stateLabel}</Text>
      </View>
      <Tap
        onPress={onPress}
        disabled={busy}
        label={`${title}. ${stateLabel}. ${actionLabel}`}
        pressedStyle={{ opacity: 0.85 }}
        style={[
          styles.permBtn,
          primaryAction
            ? { backgroundColor: theme.primary, borderColor: theme.primary }
            : { backgroundColor: 'transparent', borderColor: hc ? theme.text : border },
          { borderWidth: primaryAction ? 0 : (hc ? 2 : 1), minHeight: big ? 56 : 50 },
        ]}
      >
        {busy ? (
          <ActivityIndicator size="small" color={primaryAction ? onPrimary : theme.primary} />
        ) : (
          <Text style={{ color: primaryAction ? onPrimary : theme.text, fontSize: fs(14.5), fontWeight: '700' }}>{actionLabel}</Text>
        )}
      </Tap>
    </View>
  );
});

/* ================================================================
   Erişilebilirlik
   ================================================================ */
const PresetTiles = memo(function PresetTiles({ currentPreset, onSelect }) {
  const { theme, hc, dim, border, big, fs, onPrimary } = useUI();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  return (
    <View style={styles.presetRow}>
      {ACCESSIBILITY_PRESETS.map((p) => {
        const selected = currentPreset === p.id;
        return (
          <Tap
            key={p.id}
            onPress={() => onSelect(p)}
            role="radio"
            state={{ selected, checked: selected }}
            label={`${L('Yazı boyutu','Text size')}: ${((language||'tr')==='en'&&(p.labelEn||p.nameEn))?(p.labelEn||p.nameEn):p.label}. ${((language||'tr')==='en'&&(p.descEn))?p.descEn:p.desc}${selected ? L('. Seçili','. Selected') : ''}`}
            pressedStyle={{ opacity: 0.85 }}
            style={[
              styles.presetTile,
              { backgroundColor: selected ? theme.primary : (hc ? theme.surface : theme.surfaceElevated || theme.surface), borderColor: selected ? theme.text : border, borderWidth: hc ? 2 : 0, minHeight: big ? 150 : 132 },
            ]}
          >
            <Text style={{ fontSize: p.sampleSize, lineHeight: Math.round(p.sampleSize * 1.15), fontWeight: '800', color: selected ? onPrimary : theme.text, textAlign: 'center', includeFontPadding: false }}>Aa</Text>
            <Text numberOfLines={1} style={{ color: selected ? onPrimary : theme.text, fontSize: fs(13), fontWeight: '800', marginTop: 12, textAlign: 'center' }}>{((language||'tr')==='en' && (p.labelEn)) ? p.labelEn : p.label}</Text>
            <Text numberOfLines={2} style={{ color: selected ? onPrimary : (hc ? theme.text : dim), fontSize: fs(11), marginTop: 3, textAlign: 'center', opacity: selected ? 0.85 : 1 }}>{((language||'tr')==='en' && (p.descEn)) ? p.descEn : p.desc}</Text>
          </Tap>
        );
      })}
    </View>
  );
});

const LivePreviewCard = memo(function LivePreviewCard({ scale, large, contrast }) {
  const { theme, dim, hc, onPrimary, border, tintOf, inkOf } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en'?en:tr;
  const pf = (n) => Math.round(n * scale);
  const rowMinH = large ? 54 : 40;
  const sample = [
    { name: L('İmsak','Fajr'),  time: '05:42', state: 'past' },
    { name: L('Güneş','Sunrise'),  time: '07:01', state: 'past' },
    { name: L('Öğle','Dhuhr'),   time: '13:12', state: 'next' },
    { name: L('İkindi','Asr'), time: '16:24', state: 'future' },
    { name: L('Akşam','Maghrib'),  time: '19:47', state: 'future' },
  ];
  const strong = contrast || hc;

  return (
    <View style={[styles.livePreviewCard, { backgroundColor: theme.surface, borderColor: strong ? theme.text : border, borderWidth: strong ? 2.5 : StyleSheet.hairlineWidth }, !strong && SHADOW_RAISED]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: rowMinH + 4, height: rowMinH + 4, borderRadius: Math.round((rowMinH + 4) * 0.34), backgroundColor: strong ? theme.text : tintOf(theme.primary, 0.16), alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="sunny" size={pf(20)} color={strong ? theme.background : inkOf(theme.primary)} />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: theme.text, fontSize: pf(16), fontWeight: strong ? '900' : '800', letterSpacing: -0.3 }}>{L('Hayırlı sabahlar','Good morning')}</Text>
          <Text numberOfLines={1} style={{ color: strong ? theme.text : dim, fontSize: pf(12), fontWeight: strong ? '700' : '500', marginTop: 2 }}>{L('Vakitler İstanbul için','Times for Istanbul')}</Text>
        </View>
      </View>
      <View style={{ marginTop: 10 }}>
        {sample.map((p, i) => {
          const isNext = p.state === 'next';
          const faded = p.state === 'past' && !strong;
          return (
            <View
              key={p.name}
              style={[styles.livePreviewRow, { minHeight: rowMinH, borderTopColor: strong ? theme.text : border }, i === 0 && { borderTopWidth: 0 }]}
            >
              <Text style={{ flex: 1, color: faded ? dim : theme.text, fontSize: pf(14), fontWeight: isNext ? '800' : (strong ? '700' : '600'), opacity: faded ? 0.6 : 1 }}>{p.name}</Text>
              <Text style={{ color: isNext ? theme.primary : (faded ? dim : theme.text), fontSize: pf(14), fontWeight: isNext ? '900' : '700', fontVariant: ['tabular-nums'], opacity: faded ? 0.6 : 1 }}>{p.time}</Text>
              {isNext ? (
                <View style={[styles.livePreviewBadge, { backgroundColor: theme.primary }]}>
                  <Text style={{ color: onPrimary, fontSize: Math.max(10, pf(10)), fontWeight: '800' }}>{L('Sıradaki','Next')}</Text>
                </View>
              ) : <View style={{ width: pf(64) }} />}
            </View>
          );
        })}
      </View>
    </View>
  );
});

/* ================================================================
   Tema önizlemeleri (eşit boyutlu 2 sütun)
   ================================================================ */
const ThemeLivePreview = memo(function ThemeLivePreview({ item, currentTheme, accentName, locationText }) {
  const { theme, hc, dim, border, fs } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en'?en:tr;
  const preview = resolveThemePreview(item, currentTheme);
  const isDark = luminance(preview.bg) < 0.4;
  const isDynamic = !item || item.id === 'dynamic';
  const hair = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.07)';

  return (
    <View style={[styles.themeLiveWrap, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }, !hc && SHADOW_SOFT]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ color: theme.text, fontSize: fs(14), fontWeight: '800', letterSpacing: -0.2, flex: 1 }}>{L('Canlı önizleme','Live preview')}</Text>
        <View style={[styles.pill, { backgroundColor: hc ? theme.primary : alpha(theme.primary, 0.14) }]}>
          <Text style={{ color: hc ? '#000000' : theme.primary, fontSize: fs(11.5), fontWeight: '800' }}>{isDynamic ? L('Otomatik','Automatic') : (((language || 'tr') === 'en' && (item?.nameEn || item?.labelEn)) ? (item.nameEn || item.labelEn) : (item?.name || L('Tema','Theme')))}</Text>
        </View>
      </View>

      <View style={[styles.themeLiveMockup, { backgroundColor: preview.bg, borderColor: hair, borderWidth: 1 }]}>
        <View style={{ paddingHorizontal: 14, paddingTop: 14 }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: preview.text, fontSize: fs(16), fontWeight: '800', letterSpacing: -0.4 }}>{L('Hayırlı sabahlar','Good morning')}</Text>
          <Text style={{ color: preview.text, fontSize: fs(11), marginTop: 2, fontWeight: '500', opacity: 0.6 }}>{locationText}</Text>
        </View>
        <View style={[styles.themeLivePrayerCard, { backgroundColor: preview.surface }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: preview.text, fontSize: fs(10.5), opacity: 0.6, fontWeight: '700' }}>{L('Sıradaki vakit','Next prayer')}</Text>
            <View style={[styles.themeLiveTimeBadge, { backgroundColor: alpha(preview.primary, 0.18) }]}>
              <Text style={{ color: preview.primary, fontSize: fs(10.5), fontWeight: '800' }}>12 dk</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
            <Text style={{ color: preview.text, fontSize: fs(24), fontWeight: '900', letterSpacing: -0.6 }}>{L('Öğle','Dhuhr')}</Text>
            <Text style={{ color: preview.primary, fontSize: fs(16), fontWeight: '800', fontVariant: ['tabular-nums'] }}>13:12</Text>
          </View>
          <View style={[styles.themeLiveProgress, { backgroundColor: hair }]}>
            <View style={[styles.themeLiveProgressFill, { width: '62%', backgroundColor: preview.primary }]} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 14, paddingBottom: 14 }}>
          {[1, 0.35, 0.35, 0.35, 0.35].map((op, i) => (
            <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i === 0 ? preview.primary : preview.text, opacity: op }} />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: preview.primary }} />
        <Text numberOfLines={1} style={{ color: hc ? theme.text : dim, fontSize: fs(12), fontWeight: '600', flex: 1 }}>
          {isDark ? L('Koyu tema','Dark theme') : L('Aydınlık tema','Light theme')} · {accentName}
        </Text>
      </View>
    </View>
  );
});

const ThemePreviewCard = memo(function ThemePreviewCard({ item, selected, onPress }) {
  const { theme, hc, border, fs, onPrimary } = useUI();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  const isDynamic = item.id === 'dynamic';
  const preview = resolveThemePreview(item, theme);

  return (
    <Tap
      onPress={() => onPress(item)}
      role="radio"
      state={{ selected, checked: selected }}
      label={`${((language||'tr')==='en'&&(item.nameEn||item.labelEn))?(item.nameEn||item.labelEn):item.name}${(((language||'tr')==='en'&&(item.descEn))?item.descEn:item.desc) ? `. ${((language||'tr')==='en'&&(item.descEn))?item.descEn:item.desc}` : ''}${selected ? L('. Seçili','. Selected') : ''}`}
      pressedStyle={{ opacity: 0.9, transform: [{ scale: 0.985 }] }}
      style={[styles.themeCard, { backgroundColor: theme.surface, borderColor: selected ? theme.primary : border, borderWidth: selected ? 2.5 : (hc ? 2 : StyleSheet.hairlineWidth) }, !hc && SHADOW_SOFT]}
    >
      {isDynamic ? (
        <View style={[styles.themePreviewMockup, { padding: 0, backgroundColor: '#0F1115' }]}>
          <View style={{ flexDirection: 'row', flex: 1 }}>
            <View style={[styles.themeDynamicHalf, { backgroundColor: '#F8FAFC' }]}>
              <Ionicons name="sunny" size={22} color="#0F172A" />
              <Text style={{ color: '#0F172A', fontSize: 11, fontWeight: '700', marginTop: 4 }}>{L('Gündüz','Day')}</Text>
            </View>
            <View style={[styles.themeDynamicHalf, { backgroundColor: '#121212' }]}>
              <Ionicons name="moon" size={20} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700', marginTop: 4 }}>{L('Gece','Dark')}</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={[styles.themePreviewMockup, { backgroundColor: preview.bg }]}>
          <View style={[styles.themePreviewTopBar, { backgroundColor: preview.surface }]}>
            <View style={[styles.themePreviewAccentDot, { backgroundColor: preview.primary }]} />
            <View style={{ flex: 1 }}>
              <View style={[styles.themePreviewLine, { width: '72%', height: 4, backgroundColor: preview.text, opacity: 0.65 }]} />
              <View style={[styles.themePreviewLine, { width: '42%', height: 3, backgroundColor: preview.text, opacity: 0.35, marginTop: 3 }]} />
            </View>
          </View>
          <View style={[styles.themePreviewPrayerCard, { backgroundColor: preview.surface }]}>
            <View style={[styles.themePreviewLine, { width: '35%', height: 3, backgroundColor: preview.text, opacity: 0.4 }]} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <View style={[styles.themePreviewLine, { width: '42%', height: 7, backgroundColor: preview.text, opacity: 0.75 }]} />
              <View style={[styles.themePreviewLine, { width: '28%', height: 7, backgroundColor: preview.primary }]} />
            </View>
            <View style={[styles.themePreviewMiniBar, { backgroundColor: alpha(preview.text, 0.1) }]}>
              <View style={[styles.themePreviewMiniBarFill, { width: '58%', backgroundColor: preview.primary }]} />
            </View>
          </View>
          <View style={[styles.themePreviewAccentBar, { backgroundColor: preview.primary }]} />
        </View>
      )}
      <View style={styles.themeCardMeta}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ color: selected ? theme.primary : theme.text, fontSize: fs(14), fontWeight: '800', letterSpacing: -0.2 }}>{((language || 'tr') === 'en' && (item.nameEn || item.labelEn)) ? (item.nameEn || item.labelEn) : item.name}</Text>
          {(item.desc || item.descEn) ? <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ color: hc ? theme.text : theme.textMuted, fontSize: fs(11), marginTop: 2 }}>{((language || 'tr') === 'en' && item.descEn) ? item.descEn : item.desc}</Text> : null}
        </View>
        {selected ? (
          <View style={[styles.themeSelectedBadge, { backgroundColor: alpha(theme.primary, 0.16) }]}>
            <Text style={{ color: theme.primary, fontSize: fs(10), fontWeight: '800' }}>{L('Seçili', 'Selected')}</Text>
          </View>
        ) : null}
        <View style={[styles.themeCardCheck, { backgroundColor: selected ? theme.primary : 'transparent', borderColor: selected ? theme.primary : alpha(theme.text, 0.25), borderWidth: selected ? 0 : 1.5 }]}>
          {selected ? <Ionicons name="checkmark" size={13} color={onPrimary} /> : null}
        </View>
      </View>
    </Tap>
  );
});

const ThemeGrid = memo(function ThemeGrid({ items, themeMode, onSelect }) {
  const rows = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return (
    <View style={{ gap: 12 }}>
      {rows.map((pair, rIdx) => (
        <View key={rIdx} style={{ flexDirection: 'row', gap: 12 }}>
          {pair.map((it) => (
            <View key={it.id} style={{ flex: 1 }}>
              <ThemePreviewCard item={it} selected={themeMode === it.id} onPress={onSelect} />
            </View>
          ))}
          {pair.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
});

const SegmentCard = memo(function SegmentCard({ icon, title, options, value, onChange }) {
  const { theme, hc, big, dim, border, fs, onPrimary } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en'?en:tr;
  const selected = options.find((o) => o.id === value) || options[0];
  const selectedDesc = ((language || 'tr') === 'en' && (selected.descEn || selected.subtitleEn)) ? (selected.descEn || selected.subtitleEn) : selected.desc;
  return (
    <View style={[styles.segCard, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconChip name={icon} size={38} pigment={CAT_BY_ID.look.pigment} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color: theme.text, fontSize: fs(15), fontWeight: '800', letterSpacing: -0.2 }}>{title}</Text>
          <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color: hc ? theme.text : dim, fontSize: fs(12), lineHeight: fs(16), marginTop: 2 }}>{selectedDesc}</Text>
        </View>
      </View>
      <View style={styles.segRow}>
        {options.map((o) => {
          const sel = o.id === selected.id;
          return (
            <Tap
              key={o.id}
              onPress={() => onChange(o.id)}
              role="radio"
              state={{ selected: sel, checked: sel }}
              label={`${title}: ${((language||'tr')==='en' && (o.labelEn||o.nameEn)) ? (o.labelEn||o.nameEn) : o.label}. ${((language||'tr')==='en' && o.descEn) ? o.descEn : o.desc}${sel ? L('. Seçili','. Selected') : ''}`}
              pressedStyle={{ opacity: 0.85 }}
              style={[styles.segTile, { backgroundColor: sel ? theme.primary : (hc ? theme.surface : theme.surfaceElevated || theme.surface), borderColor: sel ? theme.text : border, borderWidth: hc ? 2 : 0, minHeight: big ? 86 : 74 }]}
            >
              <Ionicons name={o.icon} size={21} color={sel ? onPrimary : theme.text} />
              <Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color: sel ? onPrimary : theme.text, fontSize: fs(12), fontWeight: sel ? '800' : '600', marginTop: 6, textAlign: 'center' }}>{((language||'tr')==='en' && (o.labelEn||o.nameEn)) ? (o.labelEn||o.nameEn) : o.label}</Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
});

/* ================================================================
   Seçici ve konum satırları
   ================================================================ */
const OptionRow = memo(function OptionRow({ option, selected, onPress, last }) {
  const { theme, hc, big, dim, border, fs } = useUI();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  const isEn = (language || 'tr') === 'en';
  const optionLabel = (isEn && (option.labelEn || option.nameEn)) ? (option.labelEn || option.nameEn) : option.label;
  const optionDesc = (isEn && (option.descEn || option.subtitleEn)) ? (option.descEn || option.subtitleEn) : option.desc;
  const locked = Boolean(option.disabled);
  return (
    <Tap
      onPress={() => { if (!locked) onPress(option); }}
      disabled={locked}
      role="radio"
      state={{ selected, checked: selected, disabled: locked }}
      label={`${optionLabel}${optionDesc ? `. ${optionDesc}` : ''}${locked ? L('. Kilitli', '. Locked') : (selected ? L('. Seçili','. Selected') : '')}`}
      pressedStyle={{ backgroundColor: alpha(theme.primary, 0.08) }}
      style={[styles.row, big && styles.rowBig, selected && !locked && { backgroundColor: alpha(theme.primary, 0.1) }, locked && { opacity: 0.45 }]}
    >
      {option.icon ? (
        <View style={{ marginRight: 14 }}>
          <IconChip name={option.icon} size={big ? 46 : 42} pigment={CAT_BY_ID.prayer.pigment} />
        </View>
      ) : null}
      <View style={styles.rowText}>
        <Text style={{ color: selected ? theme.primary : theme.text, fontSize: fs(15.5), fontWeight: selected || hc ? '800' : '600', letterSpacing: -0.2 }}>{optionLabel}</Text>
        {optionDesc ? <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(17), marginTop: 3 }}>{optionDesc}</Text> : null}
      </View>
      <Ionicons
        name={locked ? 'lock-closed-outline' : (selected ? 'checkmark-circle' : 'ellipse-outline')}
        size={locked ? 18 : 24}
        color={locked ? (hc ? theme.text : alpha(theme.text, 0.45)) : (selected ? theme.primary : (hc ? theme.text : alpha(theme.text, 0.3)))}
      />
      {!last ? <View pointerEvents="none" style={[styles.divider, { left: option.icon ? 72 : 16, backgroundColor: hc ? theme.text : border }]} /> : null}
    </Tap>
  );
});

const LocationRowItem = memo(function LocationRowItem({ item, selected, isPopularAbroad, isLast, onSelect }) {
  const { theme, hc, big, dim, border, fs } = useUI();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  const isEn = (language || 'tr') === 'en';
  const title = isEn && (item.titleEn || item.labelEn) ? (item.titleEn || item.labelEn) : item.title;
  const subtitle = isEn && (item.subtitleEn || item.descEn) ? (item.subtitleEn || item.descEn) : item.subtitle;
  return (
    <Tap
      onPress={() => onSelect(item)}
      label={`${title}${subtitle ? `, ${subtitle}` : ''}${selected ? L('. Seçili','. Selected') : ''}`}
      pressedStyle={{ backgroundColor: alpha(theme.primary, 0.08) }}
      style={[styles.row, big && styles.rowBig]}
    >
      <View style={{ marginRight: 14 }}>
        <IconChip name={item.isCityGroup ? 'business-outline' : (isPopularAbroad ? 'earth-outline' : 'location-outline')} size={42} pigment={CAT_BY_ID.prayer.pigment} />
      </View>
      <View style={styles.rowText}>
        <Text numberOfLines={1} style={{ color: selected ? theme.primary : theme.text, fontSize: fs(15.5), fontWeight: '700', letterSpacing: -0.2 }}>{title}</Text>
        {subtitle ? <Text numberOfLines={1} style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), marginTop: 3 }}>{subtitle}</Text> : null}
      </View>
      {selected
        ? <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
        : <Ionicons name="chevron-forward" size={18} color={hc ? theme.text : theme.textMuted} />}
      {!isLast ? <View pointerEvents="none" style={[styles.divider, { left: 72, backgroundColor: hc ? theme.text : border }]} /> : null}
    </Tap>
  );
});

/* ================================================================
   Ana sayfaya özel bileşenler
   ================================================================ */
const HeroChip = memo(function HeroChip({ icon, label, onPress, fg, role = 'button', checked }) {
  const { theme, hc, big, fs } = useUI();
  return (
    <Tap
      onPress={onPress}
      role={role}
      state={role === 'switch' ? { checked: !!checked } : undefined}
      label={label}
      pressedStyle={{ opacity: 0.8 }}
      style={[styles.heroChip, { backgroundColor: hc ? 'transparent' : alpha(fg, 0.16), borderColor: hc ? theme.text : 'transparent', borderWidth: hc ? 2 : 0, minHeight: big ? 52 : 44 }]}
    >
      <Ionicons name={icon} size={16} color={fg} />
      <Text numberOfLines={1} style={{ color: fg, fontSize: fs(13.5), fontWeight: '700', marginLeft: 8, flexShrink: 1 }}>{label}</Text>
    </Tap>
  );
});

const SizeStrip = memo(function SizeStrip({ currentPreset, onSelect }) {
  const { theme, hc, big, dim, border, fs, onPrimary } = useUI();
  const { language } = useTranslation();
  const L = (tr,en)=> (language||'tr')==='en'?en:tr;
  return (
    <View style={[styles.sizeStrip, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }, !hc && SHADOW_SOFT]}>
      <Text accessibilityRole="header" style={{ color: theme.text, fontSize: fs(16), fontWeight: '800', letterSpacing: -0.3 }}>{L('Yazı boyutu','Text size')}</Text>
      <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), marginTop: 3 }}>{L('Yazıları ve düğmeleri tek dokunuşla büyütün.','Make text and buttons larger with one tap.')}</Text>
      <View style={styles.sizeRow}>
        {ACCESSIBILITY_PRESETS.map((p, idx) => {
          const selected = currentPreset === p.id;
          return (
            <Tap
              key={p.id}
              onPress={() => onSelect(p)}
              role="radio"
              state={{ selected, checked: selected }}
              label={`${L('Yazı boyutu','Text size')}: ${((language||'tr')==='en'&&(p.labelEn||p.nameEn))?(p.labelEn||p.nameEn):p.label}${selected ? L('. Seçili','. Selected') : ''}`}
              pressedStyle={{ opacity: 0.85 }}
              style={[styles.sizePill, { backgroundColor: selected ? theme.primary : (hc ? theme.surface : theme.surfaceElevated || theme.surface), borderColor: selected ? theme.text : border, borderWidth: hc ? 2 : 0, minHeight: big ? 56 : 48 }]}
            >
              <Text style={{ color: selected ? onPrimary : theme.text, fontSize: 15 + idx * 4, fontWeight: '800', includeFontPadding: false }}>Aa</Text>
              <Text numberOfLines={1} style={{ color: selected ? onPrimary : theme.text, fontSize: fs(12), fontWeight: '700', marginLeft: 6, flexShrink: 1 }}>{((language || 'tr') === 'en' && (p.labelEn || p.nameEn)) ? (p.labelEn || p.nameEn) : p.label}</Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
});

const Label = memo(function Label({ children }) {
  const { theme, hc, dim, fs } = useUI();
  return (
    <Text accessibilityRole="header" style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), fontWeight: '700', marginBottom: 10, marginLeft: 4 }}>{children}</Text>
  );
});

/* ================================================================
   ANA EKRAN
   ================================================================ */
export default function SettingsScreen({ onBack, initialCategory = null, onInitialCategoryConsumed }) {
  const bottomBarPadding = useBottomNavReserve();

  const [page, setPage] = useState(initialCategory || null);
  const [picker, setPicker] = useState(null);
  const [info, setInfo] = useState(null);
  const [locationModal, setLocationModal] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackCat, setFeedbackCat] = useState('genel');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');

  // Görünüm alt pencereleri (birbirinden tamamen bağımsız)
  const [themeModal, setThemeModal] = useState(false);
  const [themeTab, setThemeTab] = useState('theme');
  const [navbarModal, setNavbarModal] = useState(false);
  const [prayerViewModal, setPrayerViewModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [resetting, setResetting] = useState(false);
  const [permissionState, setPermissionState] = useState({ location: 'prompt', notifications: 'prompt' });
  const [checkingPermission, setCheckingPermission] = useState(null);

  const [locationRegion, setLocationRegion] = useState(() => {
    const loc = useAppStore.getState().selectedLocation;
    if (loc?.country) return normalizeForSearch(loc.country) === 'turkiye' ? 'tr' : 'abroad';
    return detectIsTurkey() ? 'tr' : 'abroad';
  });
  const [selectedCityRef, setSelectedCityRef] = useState(null);
  const [query, setQuery] = useState('');
  const [retryKey, setRetryKey] = useState(0);
  const [search, setSearch] = useState({ status: 'idle', results: [] });
  const [detectingLocation, setDetectingLocation] = useState(false);

  const [toast, setToast] = useState({ message: '', visible: false });
  const toastTimerRef = useRef(null);
  const themeTimerRef = useRef(null);
  const scrollRef = useRef(null);
  const aliveRef = useRef(true);

  // Dışarıdan (ör. ana sayfadaki konum) gelen kategori isteğini bir kez tüket.
  useEffect(() => {
    if (initialCategory) onInitialCategoryConsumed?.();
  }, [initialCategory, onInitialCategoryConsumed]);
  const [fade] = useState(() => new Animated.Value(1));
  const [intro] = useState(() => new Animated.Value(0));

  const { t, language, setLanguage } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);


  /* ---------- Yaşam döngüsü ---------- */
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (themeTimerRef.current) clearTimeout(themeTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, visible: true });
    toastTimerRef.current = setTimeout(() => {
      if (aliveRef.current) setToast((p) => ({ ...p, visible: false }));
    }, 2200);
  }, []);

  /* ---------- İzinler ---------- */
  const checkPermissions = useCallback(async () => {
    const [locationStatus, notificationStatus] = await Promise.all([
      queryLocationPermission(),
      queryNotificationPermission(),
    ]);
    if (!aliveRef.current) return;
    setPermissionState({ location: locationStatus, notifications: notificationStatus });
  }, []);

  const handlePermissionPress = useCallback(async (kind) => {
    const current = permissionState[kind];
    hapticImpact('light');
    if (current === 'prompt') {
      setCheckingPermission(kind);
      try {
        const granted = kind === 'location'
          ? await requestLocationPermission()
          : await requestNotificationPermission();
        if (aliveRef.current) showToast(granted ? L('İzin verildi','Permission granted') : L('İzin verilmedi','Permission not granted'));
      } finally {
        await checkPermissions();
        if (aliveRef.current) setCheckingPermission(null);
      }
      return;
    }
    if (!IS_WEB && typeof Linking.openSettings === 'function') {
      try { await Linking.openSettings(); return; } catch {}
    }
    Alert.alert(
      kind === 'location' ? L('Konum izni','Location permission') : L('Bildirim izni','Notification permission'),
      IS_WEB
        ? L('Tarayıcı adres çubuğundaki site bilgileri simgesinden bu izni değiştirebilirsiniz.','You can change this permission from the site info icon in your browser address bar.')
        : L('İzinleri cihaz ayarlarından yönetebilirsiniz.','You can manage permissions from device settings.'),
    );
  }, [permissionState, checkPermissions, showToast]);

  useEffect(() => {
    const refresh = () => { if (aliveRef.current) checkPermissions(); };
    refresh();
    let subscription = null;
    if (IS_WEB && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', refresh);
      if (typeof window !== 'undefined') window.addEventListener('focus', refresh);
    } else {
      subscription = AppState.addEventListener('change', (state) => { if (state === 'active') refresh(); });
    }
    return () => {
      if (IS_WEB && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', refresh);
        if (typeof window !== 'undefined') window.removeEventListener('focus', refresh);
      }
      subscription?.remove?.();
    };
  }, [checkPermissions]);

  /* ---------- Mağaza ---------- */
  const theme = useTheme();

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return L('Hayırlı sabahlar','Good morning');
    if (h >= 11 && h < 17) return L('Hayırlı günler','Good day');
    if (h >= 17 && h < 20) return L('Hayırlı akşamlar','Good evening');
    return L('Hayırlı geceler','Good night');
  }, [language]);
  const themeMode = useAppStore((s) => s.themeMode);
  const accentColor = useAppStore((s) => s.accentColor);
  const navbarSurface = useAppStore((s) => s.navbarSurface) ?? 'frosted';
  const navbarLayout = useAppStore((s) => s.navbarLayout) ?? 'floating';
  const navbarContent = useAppStore((s) => s.navbarContent) ?? 'both';
  const isSimpleMode = useAppStore((s) => s.isSimpleMode) ?? false;
  const location = useAppStore((s) => s.selectedLocation);
  const setSelectedLocation = useAppStore((s) => s.setSelectedLocation);
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const setHighContrast = useAppStore((s) => s.setHighContrast);
  const reduceMotion = useAppStore((s) => s.reduceMotion) ?? false;
  const setReduceMotion = useAppStore((s) => s.setReduceMotion);
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;
  const setLargeTouchTargets = useAppStore((s) => s.setLargeTouchTargets);
  const dyslexiaFont = useAppStore((s) => s.dyslexiaFont) ?? false;
  const setDyslexiaFont = useAppStore((s) => s.setDyslexiaFont);
  const widgetsConfig = useAppStore((s) => s.widgetsConfig) || DEFAULT_WIDGETS;
  const homePrefs = useAppStore((s) => s.homePrefs) || DEFAULT_HOME_PREFS;
  const tesbihatAutoAdvance = useAppStore((s) => s.tesbihatAutoAdvance) ?? true;
  const globalHaptic = useAppStore((s) => s.globalHaptic) ?? true;
  const readingFontScale = useAppStore((s) => s.readingFontScale) ?? 1.0;
  const prayerMethod = useAppStore((s) => s.prayerMethod) ?? 13;
  const tuneMinutes = useAppStore((s) => s.tuneMinutes) ?? 0;
  const mealEdition = useAppStore((s) => s.mealEdition) ?? 'tr.diyanet';
  const showArabic = useAppStore((s) => s.showArabic) ?? true;
  const prayerDataSource = useAppStore((s) => s.prayerDataSource) ?? 'auto';
  const prayerViewStyle = useAppStore((s) => s.prayerViewStyle) ?? 'grid';
  const quranSource = useAppStore((s) => s.quranSource) ?? 'offline';
  const readingMode = useAppStore((s) => s.readingMode) ?? 'full';

  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const setAccentColor = useAppStore((s) => s.setAccentColor);
  const setNavbarSurface = useAppStore((s) => s.setNavbarSurface);
  const setNavbarLayout = useAppStore((s) => s.setNavbarLayout);
  const setNavbarContent = useAppStore((s) => s.setNavbarContent);
  const setSimpleMode = useAppStore((s) => s.setSimpleMode);
  const setWidget = useAppStore((s) => s.setWidget);
  const setReminderBeforeMinutes = useAppStore((s) => s.setReminderBeforeMinutes);
  const setPrayerMethod = useAppStore((s) => s.setPrayerMethod);
  const setTuneMinutes = useAppStore((s) => s.setTuneMinutes);
  const setMealEdition = useAppStore((s) => s.setMealEdition);
  const setShowArabic = useAppStore((s) => s.setShowArabic);
  const setPrayerDataSource = useAppStore((s) => s.setPrayerDataSource);
  const setPrayerViewStyle = useAppStore((s) => s.setPrayerViewStyle);
  const setQuranSource = useAppStore((s) => s.setQuranSource);
  const setReadingMode = useAppStore((s) => s.setReadingMode);
  const setReadingFontScale = useAppStore((s) => s.setReadingFontScale);
  const setHomePref = useAppStore((s) => s.setHomePref);
  const setTesbihatAutoAdvance = useAppStore((s) => s.setTesbihatAutoAdvance);
  const setGlobalHaptic = useAppStore((s) => s.setGlobalHaptic);
  const resetAll = useAppStore((s) => s.resetAll);

  /* ---------- Tasarım belirteçleri ---------- */
  const isLight = luminance(theme.background) > 0.5;
  const onPrimaryColor = highContrast
    ? '#000000'
    : (theme.onPrimary || (luminance(theme.primary) > 0.62 ? '#0B0B0B' : '#FFFFFF'));
  const settingsScale = 1 + (readingFontScale - 1) * 0.5;

  const ui = useMemo(() => ({
    theme,
    hc: highContrast,
    calm: reduceMotion,
    big: largeTouchTargets,
    isLight,
    fs: (n) => Math.max(1, Math.round(n * settingsScale)),
    dim: theme.textDim || theme.textMuted,
    border: highContrast ? theme.text : theme.border,
    danger: isLight ? '#B91C1C' : '#F87171',
    success: isLight ? '#15803D' : '#4ADE80',
    warn: isLight ? '#B45309' : '#FBBF24',
    onPrimary: onPrimaryColor,
    tintOf: (c, a) => {
      if (highContrast) return theme.surface;
      const harmonized = mix(c, theme.primary, 0.28);
      return mix(theme.surface, harmonized, Math.min(0.32, (a ?? 0.1) * (isLight ? 1 : 1.15)));
    },
    inkOf: (c) => {
      if (highContrast) return theme.text;
      const harmonized = mix(c, theme.primary, 0.25);
      return mix(harmonized, isLight ? '#111827' : '#F9FAFB', isLight ? 0.32 : 0.35);
    },
  }), [theme, highContrast, reduceMotion, largeTouchTargets, isLight, settingsScale, onPrimaryColor]);
  const { dim, border, hc, fs } = ui;

  /* ---------- Animasyonlar ---------- */
  useEffect(() => {
    if (reduceMotion) { intro.setValue(1); return undefined; }
    const anim = Animated.timing(intro, { toValue: 1, duration: 640, easing: EASE_STD, useNativeDriver: USE_NATIVE });
    anim.start();
    return () => anim.stop();
  }, [reduceMotion, intro]);

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
    if (reduceMotion) { fade.setValue(1); return undefined; }
    fade.setValue(0);
    const anim = Animated.timing(fade, { toValue: 1, duration: T_FAST, easing: EASE_STD, useNativeDriver: USE_NATIVE });
    anim.start();
    return () => anim.stop();
  }, [page, reduceMotion, fade]);

  useEffect(() => {
    if (IS_WEB) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (searchQuery) { setSearchQuery(''); return true; }
      if (page) { setPage(null); return true; }
      if (onBack) { onBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [page, onBack, searchQuery]);

  /* ---------- Türetilmiş değerler ---------- */
  const currentPreset = useMemo(() => {
    if (Math.abs(readingFontScale - 1.3) < 0.02 && largeTouchTargets) return 'extra';
    if (Math.abs(readingFontScale - 1.15) < 0.02 && largeTouchTargets) return 'large';
    if (Math.abs(readingFontScale - 1.0) < 0.02 && !largeTouchTargets) return 'normal';
    return null;
  }, [readingFontScale, largeTouchTargets]);

  const selectedMethodName = (() => {
    const m = CALCULATION_METHODS.find((x) => Number(x.id) === prayerMethod) || CALCULATION_METHODS[0];
    return ((language || 'tr') === 'en' ? (m.nameEn || m.name) : m.name);
  })();
  const selectedDataSource = DATA_SOURCES.find((d) => d.id === prayerDataSource) || DATA_SOURCES[0];
  const availableQuranSources = useMemo(() => QURAN_SOURCE_LIST.filter((q) => !q.requiresApiKey), []);
  const selectedQuranSource = availableQuranSources.find((q) => q.id === quranSource) || availableQuranSources[0] || QURAN_SOURCE_LIST[0];
  const selectedThemeMode = THEME_MODES.find((t) => t.id === themeMode) || THEME_MODES[0] || { id: 'dynamic', name: L('Otomatik','Automatic') };
  const accentName = ((language||'tr')==='en' ? (ACCENT_COLORS[accentColor]?.nameEn || ACCENT_COLORS[accentColor]?.name) : ACCENT_COLORS[accentColor]?.name) ?? L('Zümrüt','Emerald');
  const readingModeObj = READING_MODE_OPTIONS.find((r) => r.id === readingMode);
  const readingModeLabel = ((language||'tr')==='en' ? (readingModeObj?.nameEn || readingModeObj?.name) : readingModeObj?.name) ?? L('Tam metin','Full text');
  const readingFontObj = FONT_SCALE_OPTIONS.find((f) => Math.abs(f.id - readingFontScale) < 0.02);
  const readingFontLabel = ((language||'tr')==='en' ? (readingFontObj?.nameEn || readingFontObj?.name) : (readingFontObj?.name)) ?? L('Özel','Custom');
  const mealEditionLabel = getMealEditionName(mealEdition);
  const isEnglishUI = (language || 'tr') === 'en';
  const effectiveMealEditionLabel = isEnglishUI ? 'Quran.com · English' : mealEditionLabel;
  const notifEnabled = widgetsConfig.notificationsEnabled ?? true;
  const reminderMin = widgetsConfig.reminderBeforeMinutes ?? 15;
  const reminderText = reminderMin === 0 ? L('Vakit girdiğinde','At prayer time') : L(`Vakitten ${reminderMin} dk önce`, `${reminderMin} min before prayer`);
  const myLocationLabel = L('Konumum','My location');
  const placeName = (v) => ((language || 'tr') === 'en' ? localizePlaceName(v) : v);
  const locationLabel = location?.district
    ? `${((location.district === 'Konumum' || location.district === 'My location') ? myLocationLabel : placeName(location.district))}${location.city && location.city !== location.district ? `, ${((location.city === 'Konumum' || location.city === 'My location') ? myLocationLabel : placeName(location.city))}` : ''}`
    : L('Seçilmedi','Not selected');

  const navbarSummary = [
    ((language||'tr')==='en' ? (NAVBAR_SURFACE_OPTIONS.find((o) => o.id === navbarSurface)?.labelEn) : (NAVBAR_SURFACE_OPTIONS.find((o) => o.id === navbarSurface)?.label)) ?? ((language||'tr')==='en' ? 'Frosted' : 'Buzlu cam'),
    ((language||'tr')==='en' ? (NAVBAR_LAYOUT_OPTIONS.find((o) => o.id === navbarLayout)?.labelEn) : (NAVBAR_LAYOUT_OPTIONS.find((o) => o.id === navbarLayout)?.label)) ?? ((language||'tr')==='en' ? 'Floating' : 'Yüzen'),
    ((language||'tr')==='en' ? (NAVBAR_CONTENT_OPTIONS.find((o) => o.id === navbarContent)?.labelEn) : (NAVBAR_CONTENT_OPTIONS.find((o) => o.id === navbarContent)?.label)) ?? ((language||'tr')==='en' ? 'Icon + text' : 'Simge + metin'),
  ].join(' · ');
  const prayerViewSummary = ((language||'tr')==='en' ? (PRAYER_VIEW_OPTIONS.find((o) => o.id === prayerViewStyle)?.labelEn) : (PRAYER_VIEW_OPTIONS.find((o) => o.id === prayerViewStyle)?.label)) ?? ((language||'tr')==='en' ? 'Grid (3×2)' : 'Izgara (3×2)');

  const activeHomeSectionsCount = useMemo(() => {
    const keys = [
      'showStickyHero', 'showHijriInHeader', 'showPrayerStrip', 'showCountdown',
      'showDailyProgress', 'showQuickActions', 'showDailyNames',
      'showNotificationsCard', 'showManeviContent', 'showDhikrCard',
    ];
    return keys.filter((k) => homePrefs[k] !== false).length;
  }, [homePrefs]);

  const allowedAccentIds = useMemo(() => {
    try {
      const store = useAppStore.getState();
      if (typeof store.getAvailableAccents === 'function') {
        const list = store.getAvailableAccents(themeMode);
        if (Array.isArray(list) && list.length > 0) return new Set(list);
      }
    } catch {}
    return new Set(Object.keys(ACCENT_COLORS));
  }, [themeMode]);

  const visibleAccentGroups = useMemo(() => ACCENT_GROUPS
    .map((g) => ({ ...g, ids: g.ids.filter((id) => allowedAccentIds.has(id)) }))
    .filter((g) => g.ids.length > 0), [allowedAccentIds]);

  const totalAllowedAccents = visibleAccentGroups.reduce((s, g) => s + g.ids.length, 0);

  const dotIds = useMemo(() => {
    const flat = [];
    visibleAccentGroups.forEach((g) => g.ids.forEach((id) => { if (!flat.includes(id)) flat.push(id); }));
    const step = Math.max(1, Math.floor(flat.length / 4));
    const picked = [accentColor];
    for (let i = 0; i < 4; i++) {
      const id = flat[i * step];
      if (id && !picked.includes(id)) picked.push(id);
    }
    return picked.filter((id) => ACCENT_COLORS[id]);
  }, [visibleAccentGroups, accentColor]);

  /* ---------- Konum modalı ---------- */
  const openLocationModal = () => {
    const isTrLoc = location?.country ? normalizeForSearch(location.country) === 'turkiye' : detectIsTurkey();
    setLocationRegion(isTrLoc ? 'tr' : 'abroad');
    setSelectedCityRef(null);
    setQuery('');
    setSearch({ status: 'idle', results: [] });
    setLocationModal(true);
  };

  useEffect(() => {
    if (!locationModal) { setQuery(''); setSelectedCityRef(null); setSearch({ status: 'idle', results: [] }); }
  }, [locationModal]);

  useEffect(() => {
    if (!locationModal) return undefined;
    const q = query.trim();
    if (locationRegion === 'tr') {
      if (!q) { setSearch({ status: 'done', results: selectedCityRef ? getCityDistrictItems(selectedCityRef) : CITY_GROUP_LIST }); return undefined; }
      const task = InteractionManager.runAfterInteractions(() => {
        setSearch({ status: 'done', results: searchTurkeyLocations(q, selectedCityRef, 25) });
      });
      return () => task?.cancel?.();
    }
    if (q.length < 2) { setSearch({ status: 'idle', results: [] }); return undefined; }
    setSearch({ status: 'loading', results: [] });
    const controller = new AbortController();
    let timedOut = false;
    let timeoutId;
    const debounceId = setTimeout(async () => {
      timeoutId = setTimeout(() => { timedOut = true; controller.abort(); }, SEARCH_TIMEOUT_MS);
      try {
        const res = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(q)}&count=12&language=tr&format=json`, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const seen = new Set();
        const results = (Array.isArray(data.results) ? data.results : [])
          .filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude))
          .map(mapGeocodingResult)
          .filter((item) => (seen.has(item.id) ? false : seen.add(item.id)));
        setSearch({ status: 'done', results });
      } catch (e) {
        if (e?.name === 'AbortError' && !timedOut) return;
        setSearch({ status: 'error', results: [] });
      } finally { clearTimeout(timeoutId); }
    }, DEBOUNCE_MS);
    return () => { clearTimeout(debounceId); clearTimeout(timeoutId); controller.abort(); };
  }, [query, retryKey, locationModal, locationRegion, selectedCityRef]);

  const handleSelectPlace = useCallback((item) => {
    if (item.isCityGroup && item.cityRef) {
      hapticImpact('light');
      setSelectedCityRef(item.cityRef);
      setQuery('');
      return;
    }
    hapticImpact('medium');
    if (typeof setSelectedLocation === 'function') {
      setSelectedLocation({
        city: item.city, district: item.district, country: item.country,
        timezone: item.timezone, latitude: item.latitude, longitude: item.longitude, isAutoGPS: false,
      });
      hapticSuccess();
      showToast(`${L('Konum','Location')}: ${L(item.district, item.titleEn || localizePlaceName(item.district))}, ${L(item.city, item.subtitleEn ? item.subtitleEn.split(',')[0] : localizePlaceName(item.city))}`);
      setLocationModal(false);
    }
  }, [setSelectedLocation, showToast]);

  const handleAutoGPS = async () => {
    if (detectingLocation) return;
    setDetectingLocation(true);
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) { Alert.alert(L('Konum kapalı','Location is off'), L('Cihazınızın konum servislerini açın.','Turn on location services on your device.')); return; }

      let permission = await Location.getForegroundPermissionsAsync();
      if (permission.status !== 'granted') permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') { Alert.alert(L('İzin verilmedi','Permission not granted'), L('Vakitleri otomatik hesaplamak için konum izni gerekiyor.','Location permission is required to calculate prayer times automatically.')); return; }

      if (Platform.OS === 'android' && typeof Location.enableNetworkProviderAsync === 'function') {
        try { await withTimeout(Location.enableNetworkProviderAsync(), 4000); } catch {}
      }

      let best = null;
      let bestAcc = Infinity;
      let watcher = null;

      try {
        await new Promise((resolve) => {
          let settled = false;
          let sampleCount = 0;
          let maxTimer = null;
          const finish = () => {
            if (settled) return;
            settled = true;
            if (maxTimer) clearTimeout(maxTimer);
            try { watcher?.remove?.(); } catch {}
            resolve();
          };
          maxTimer = setTimeout(finish, 10000);

          Location.watchPositionAsync(
            { accuracy: Location.Accuracy.BestForNavigation ?? Location.Accuracy.Highest, timeInterval: 600, distanceInterval: 0 },
            (pos) => {
              if (!pos?.coords) return;
              sampleCount += 1;
              const acc = pos.coords.accuracy ?? Infinity;
              if (!best || acc < bestAcc) { best = pos; bestAcc = acc; }
              if (acc <= 25 || (sampleCount >= 2 && acc <= 60)) finish();
            },
          )
            .then((sub) => {
              if (settled) { try { sub?.remove?.(); } catch {} } else { watcher = sub; }
            })
            .catch(() => finish());
        });
      } catch {}

      if (!best) {
        try {
          best = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), 12000);
        } catch {}
      }

      if (!best?.coords) { Alert.alert(L('Konum alınamadı','Could not get location'), L('Şehri arayarak seçin.','Search and select a city.')); return; }

      const { latitude, longitude, accuracy } = best.coords;
      const accLabel = formatAccuracy(accuracy);

      let place = null;
      try {
        const results = await withTimeout(Location.reverseGeocodeAsync({ latitude, longitude }), 6000);
        place = Array.isArray(results) ? results[0] : null;
      } catch { place = null; }

      const countryNorm = normalizeForSearch(place?.country);
      const inTurkeyBox = latitude >= 35.8 && latitude <= 42.2 && longitude >= 25.6 && longitude <= 44.9;
      let isTurkeyCoord = inTurkeyBox;
      if (place?.isoCountryCode) isTurkeyCoord = place.isoCountryCode === 'TR';
      else if (countryNorm) isTurkeyCoord = countryNorm === 'turkiye' || countryNorm === 'turkey';

      if (!aliveRef.current) return;

      if (isTurkeyCoord) {
        const localMatch = resolveBestTurkeyLocation(latitude, longitude, place);
        if (localMatch && typeof setSelectedLocation === 'function') {
          setSelectedLocation({
            city: localMatch.city, district: localMatch.district, country: 'Türkiye',
            timezone: 'Europe/Istanbul', latitude, longitude, isAutoGPS: true,
          });
          hapticSuccess();
          showToast(`${L('Konum','Location')}: ${localMatch.district}, ${localMatch.city}${accLabel ? ` · ${accLabel}` : ''}`);
          setLocationModal(false);
          return;
        }
      }

      if (!place) {
        // Ters geocode desteklenmiyorsa (ör. web) koordinatlarla devam et:
        // vakitler zaten koordinat üzerinden hesaplanır.
        if (typeof setSelectedLocation === 'function') {
          // Kanonik ad saklanır ('Konumum'); görüntüleme dile göre yapılır.
          setSelectedLocation({
            city: 'Konumum', district: 'Konumum', country: '',
            latitude, longitude, isAutoGPS: true,
          });
          hapticSuccess();
          showToast(`${L('Konum','Location')}: ${L('Konumum', 'My location')}${accLabel ? ` · ${accLabel}` : ''}`);
          setLocationModal(false);
          return;
        }
        Alert.alert(L('Konum belirlenemedi','Location could not be determined'), L('Koordinatlarınız alındı ancak şehir veya ilçe tespit edilemedi. Listeden seçin.','Coordinates were received but city/district could not be detected. Please select from the list.'));
        return;
      }

      const city = place.region || place.city || place.subregion || 'Konumum';
      const districtCandidate = place.district || place.subregion || place.city;
      const district = districtCandidate && districtCandidate !== city ? districtCandidate : city;

      if (typeof setSelectedLocation === 'function') {
        setSelectedLocation({ city, district, country: place.country || '', latitude, longitude, isAutoGPS: true });
        hapticSuccess();
        showToast(`${L('Konum','Location')}: ${district}, ${city}${accLabel ? ` · ${accLabel}` : ''}`);
        setLocationModal(false);
      }
    } catch {
      Alert.alert(L('Konum alınamadı','Could not get location'), L('Şehri arayarak seçin.','Search and select a city.'));
    } finally {
      if (aliveRef.current) setDetectingLocation(false);
    }
  };

  /* ---------- Eylemler ---------- */
  const applyPreset = (preset) => {
    hapticImpact('medium');
    try {
      setReadingFontScale(preset.settings.readingFontScale);
      setLargeTouchTargets(preset.settings.largeTouchTargets);
      hapticSuccess();
      showToast(`${L('Yazı boyutu','Text size')}: ${((language||'tr')==='en'&&(preset.labelEn||preset.nameEn))?(preset.labelEn||preset.nameEn):preset.label}`);
    } catch (e) { if (__DEV__) console.warn('[Settings] Preset error:', e); }
  };

  const onSimpleModeToggle = (v) => {
    hapticImpact('medium');
    const willEnable = typeof v === 'boolean' ? v : !isSimpleMode;
    setSimpleMode(willEnable);
    if (willEnable) hapticSuccess();
    showToast(willEnable ? L('Basit mod açıldı','Simple mode on') : L('Basit mod kapatıldı','Simple mode off'));
  };

  const setHomePrefWithFeedback = (key, value, label) => {
    setHomePref(key, value);
    showToast(`${label}: ${value ? L('açık','on') : L('kapalı','off')}`);
  };

  const onNotificationsToggle = async (v) => {
    const willEnable = typeof v === 'boolean' ? v : !notifEnabled;
    setWidget('notificationsEnabled', willEnable);
    if (!willEnable) { try { await cancelPrayerNotifications(); } catch {} }
    hapticSuccess();
    showToast(willEnable ? L('Bildirimler açıldı','Notifications on') : L('Bildirimler kapatıldı','Notifications off'));
  };

  const onToggleHighContrast = (v) => { setHighContrast(v); showToast(`${L('Yüksek kontrast','High contrast')}: ${v ? L('açık','on') : L('kapalı','off')}`); };
  const onToggleDyslexia = (v) => { setDyslexiaFont(v); showToast(`${L('Okuma dostu yazı tipi','Reading-friendly font')}: ${v ? L('açık','on') : L('kapalı','off')}`); };
  const onToggleLargeTargets = (v) => { setLargeTouchTargets(v); showToast(`${L('Büyük dokunma hedefleri','Large touch targets')}: ${v ? L('açık','on') : L('kapalı','off')}`); };
  const onToggleReduceMotion = (v) => { setReduceMotion(v); showToast(`${L('Animasyonlar','Animations')}: ${v ? L('azaltıldı','reduced') : L('açık','on')}`); };
  const onToggleHaptic = (v) => { setGlobalHaptic(v); if (v) hapticImpact('medium'); showToast(`${L('Titreşim','Haptics')}: ${v ? L('açık','on') : L('kapalı','off')}`); };

  const a11yChanges = getA11yChanges({
    readingFontScale, highContrast, dyslexiaFont, largeTouchTargets, reduceMotion,
    globalHaptic: globalHaptic !== false, isSimpleMode,
  });

  const onResetAccessibility = () => {
    if (a11yChanges.length === 0) { showToast(L('Tüm ayarlar zaten varsayılanda','All settings are already at defaults')); return; }
    const listText = a11yChanges.map((c) => `• ${((language||'tr')==='en'&&c.labelEn)?c.labelEn:c.label}: ${((language||'tr')==='en'&&c.valueEn)?c.valueEn:c.value}`).join('\n');
    Alert.alert(L('Erişilebilirlik ayarları sıfırlansın mı?','Reset accessibility settings?'), L(`${a11yChanges.length} ayar varsayılana dönecek:\n\n${listText}`, `${a11yChanges.length} settings will be reset to defaults:\n\n${listText}`), [
      { text: L('Vazgeç','Cancel'), style: 'cancel' },
      {
        text: L('Sıfırla','Reset'),
        style: 'destructive',
        onPress: () => {
          setReadingFontScale(A11Y_DEFAULTS.readingFontScale);
          setLargeTouchTargets(A11Y_DEFAULTS.largeTouchTargets);
          setHighContrast(A11Y_DEFAULTS.highContrast);
          setDyslexiaFont(A11Y_DEFAULTS.dyslexiaFont);
          setReduceMotion(A11Y_DEFAULTS.reduceMotion);
          setGlobalHaptic(A11Y_DEFAULTS.globalHaptic);
          setSimpleMode(A11Y_DEFAULTS.isSimpleMode);
          hapticSuccess();
          showToast(L(`${a11yChanges.length} ayar varsayılana döndürüldü`, `${a11yChanges.length} settings reset to defaults`));
        },
      },
    ]);
  };

  const onThemeSelect = (item) => {
    hapticImpact();
    try {
      const prevAccent = useAppStore.getState().accentColor;
      setThemeMode(item.id);
      if (themeTimerRef.current) clearTimeout(themeTimerRef.current);
      themeTimerRef.current = setTimeout(() => {
        if (!aliveRef.current) return;
        const state = useAppStore.getState();
        if (state.themeMode !== item.id) {
          const itemName = ((language || 'tr') === 'en' && (item.nameEn || item.labelEn)) ? (item.nameEn || item.labelEn) : item.name;
          Alert.alert(L('Tema uygulanamadı','Theme could not be applied'), L(`“${itemName}” teması şu anda desteklenmiyor.`,`The “${itemName}” theme is not supported right now.`), [{ text: L('Tamam','OK') }]);
          return;
        }
        const itemName = ((language || 'tr') === 'en' && (item.nameEn || item.labelEn)) ? (item.nameEn || item.labelEn) : item.name;
        showToast(state.accentColor !== prevAccent ? `${L('Tema','Theme')}: ${itemName} · ${L('renk uyumlu','color adjusted')}` : `${L('Tema','Theme')}: ${itemName}`);
      }, 50);
    } catch (e) { Alert.alert(L('Tema değiştirilemedi','Theme could not be changed'), e?.message || L('Bilinmeyen bir sorun oluştu.','An unknown error occurred.')); }
  };

  const handleAccentSelect = (id) => {
    const color = ACCENT_COLORS[id];
    if (!color || !allowedAccentIds.has(id)) return;
    hapticImpact('light');
    setAccentColor(id);
    showToast(`${L('Renk','Color')}: ${((language||'tr')==='en'&&(color.nameEn||null))?color.nameEn:color.name}`);
  };

  const handleNavbarSurfaceSelect = (id) => {
    const o = NAVBAR_SURFACE_OPTIONS.find((x) => x.id === id);
    if (!o) return;
    setNavbarSurface(id);
    showToast(`${L('Alt menü zemini','Bottom menu surface')}: ${((language||'tr')==='en'&&(o.labelEn))?o.labelEn:o.label}`);
  };
  const handleNavbarLayoutSelect = (id) => {
    const o = NAVBAR_LAYOUT_OPTIONS.find((x) => x.id === id);
    if (!o) return;
    setNavbarLayout(id);
    showToast(`${L('Menü yerleşimi','Menu layout')}: ${((language||'tr')==='en'&&(o.labelEn))?o.labelEn:o.label}`);
  };
  const handleNavbarContentSelect = (id) => {
    const o = NAVBAR_CONTENT_OPTIONS.find((x) => x.id === id);
    if (!o) return;
    setNavbarContent(id);
    showToast(`${L('Görünüm modu','View mode')}: ${((language||'tr')==='en'&&(o.labelEn))?o.labelEn:o.label}`);
  };
  const handlePrayerViewSelect = (id) => {
    const o = PRAYER_VIEW_OPTIONS.find((x) => x.id === id);
    if (!o) return;
    setPrayerViewStyle(id);
    showToast(`${L('Vakitler görünümü','Prayer times view')}: ${((language||'tr')==='en'&&(o.labelEn||o.nameEn))?(o.labelEn||o.nameEn):o.label}`);
  };

  const handleResetAll = () => {
    if (resetting) return;
    Alert.alert(L('Tüm veriler silinsin mi?','Delete all data?'), L('Tüm tercihleriniz ve kayıtlı verileriniz silinir. Bu işlem geri alınamaz.','All your preferences and saved data will be deleted. This cannot be undone.'), [
      { text: L('Vazgeç','Cancel'), style: 'cancel' },
      {
        text: L('Hepsini sil','Delete all'),
        style: 'destructive',
        onPress: async () => {
          setResetting(true);
          try {
            await resetAll();
            hapticSuccess();
            if (aliveRef.current) { setPage(null); setSearchQuery(''); showToast(L('Tüm veriler sıfırlandı','All data reset')); }
          } catch { Alert.alert(L('Sıfırlanamadı','Reset failed'), L('Tekrar deneyin.','Try again.')); }
          finally { if (aliveRef.current) setResetting(false); }
        },
      },
    ]);
  };

  const clearCache = () => {
    Alert.alert(L('Önbellek temizlensin mi?','Clear cache?'), L('Çevrimdışı veriler silinir. Tercihleriniz korunur.','Offline data will be removed. Your preferences will be kept.'), [
      { text: L('Vazgeç','Cancel'), style: 'cancel' },
      {
        text: L('Temizle','Clear'),
        style: 'destructive',
        onPress: async () => {
          try {
            await clearPrayerCache();
            await clearUmmahContentCache();
            await clearDiyanetCache();
            await clearHomeCache();
            try { await clearAllQuranCache(); } catch {}
            hapticSuccess();
            if (aliveRef.current) showToast(L('Önbellek temizlendi','Cache cleared'));
          } catch { Alert.alert(L('Temizlenemedi','Could not clear'), L('Tekrar deneyin.','Try again.')); }
        },
      },
    ]);
  };

  const feedbackCategory = FEEDBACK_CATEGORIES.find((c) => c.id === feedbackCat) || FEEDBACK_CATEGORIES[0];
  const feedbackCategoryLabel = L(feedbackCategory.label, feedbackCategory.labelEn);
  const feedbackEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(feedbackEmail.trim());
  const canSendFeedback = feedbackText.trim().length > 0 && feedbackEmailValid;

  const buildFeedbackMessage = useCallback(() => {
    const ctx = [
      `${APP_NAME} v${APP_VERSION}`,
      `Platform: ${Platform.OS}`,
      `Dil: ${(language || 'tr') === 'en' ? 'English' : 'Türkçe'}`,
      feedbackEmail.trim() ? `E-posta: ${feedbackEmail.trim()}` : null,
    ].filter(Boolean).join('\n');
    return [
      `${L('Kategori', 'Category')}: ${feedbackCategoryLabel}`,
      '',
      feedbackText.trim(),
      '',
      '---',
      ctx,
    ].join('\n');
  }, [feedbackCategoryLabel, feedbackEmail, feedbackText, language]);

  const handleSendFeedback = async () => {
    const message = feedbackText.trim();
    if (!message) return;
    if (!feedbackEmailValid) {
      showToast(L('Lütfen geçerli bir e-posta adresi girin', 'Please enter a valid email address'));
      return;
    }
    hapticImpact();
    const subject = encodeURIComponent(`[${feedbackCategoryLabel}] ${APP_NAME} ${L('geri bildirim', 'feedback')}`);
    const body = encodeURIComponent(buildFeedbackMessage());
    try {
      await Linking.openURL(`${CONTACT_EMAIL}?subject=${subject}&body=${body}`);
      setFeedbackOpen(false);
      return;
    } catch {}
    if (IS_WEB) return;
    try {
      await Share.share({ message: buildFeedbackMessage(), title: `${APP_NAME} ${L('geri bildirim', 'feedback')}` });
      setFeedbackOpen(false);
    } catch {}
  };

  const handleCopyFeedback = async () => {
    if (!feedbackText.trim()) return;
    hapticImpact('light');
    const message = buildFeedbackMessage();
    try {
      if (ClipboardModule?.setStringAsync) {
        await ClipboardModule.setStringAsync(message);
        showToast(L('Geri bildirim panoya kopyalandı', 'Feedback copied to clipboard'));
        return;
      }
      if (IS_WEB && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        showToast(L('Geri bildirim panoya kopyalandı', 'Feedback copied to clipboard'));
        return;
      }
    } catch {}
    showToast(L('Kopyalanamadı', 'Could not copy'));
  };

  const handleFeedback = () => {
    hapticImpact();
    setFeedbackOpen(true);
  };

  /* ---------- Seçiciler ---------- */
  const pickers = {
    language: {
      title: L('Dil','Language'),
      subtitle: L('Uygulama dilini seçin','Choose app language'),
      options: [
        { id: 'tr', label: L('Türkçe','Turkish'), desc: L('Varsayılan dil','Default language') },
        { id: 'en', label: L('İngilizce','English'), desc: L('İngilizce (çeviri devam ediyor)','English (translation in progress)') },
      ],
      footer: L(
        'Uygulama öncelikli olarak Türkçe tasarlanmıştır; bu nedenle diğer dillerde eksiklikler olabilir. Eksik veya hatalı bir çeviri görürseniz lütfen geri bildirimde bulunun.',
        'The app is designed primarily in Turkish, so some content may be missing in other languages. If you notice a missing or incorrect translation, please send us feedback.',
      ),
      selected: language || 'tr',
      onSelect: async (o) => { await setLanguage(o.id); return `${L('Dil','Language')}: ${o.id === 'en' ? 'English' : 'Türkçe'}`; },
    },
    dataSource: { title: L('Veri kaynağı','Data source'), subtitle: L('Namaz vakitlerinin hangi sunucudan alınacağını seçin','Choose where prayer times are fetched from'), options: DATA_SOURCES.map((d) => ({ id: d.id, label: (language||'tr')==='en'?(d.nameEn||d.name):d.name, desc: (language||'tr')==='en'?(d.descEn||d.desc):d.desc, icon: d.icon })), selected: prayerDataSource, onSelect: (o) => { setPrayerDataSource(o.id); return `${L('Kaynak','Source')}: ${((language||'tr')==='en'&&(o.labelEn||o.nameEn))?(o.labelEn||o.nameEn):o.label}`; } },
    method: { title: L('Hesaplama yöntemi','Calculation method'), subtitle: L('Vakit hesabında kullanılan astronomik standart','Astronomical standard used for prayer calculation'), options: CALCULATION_METHODS.map((m) => ({ id: m.id, label: m.name })), selected: String(prayerMethod), onSelect: (o) => { setPrayerMethod(Number(o.id)); return L('Yöntem güncellendi','Method updated'); } },
    tune: { title: L('Sapma dakikaları','Offset minutes'), subtitle: L('Tüm vakitlere uygulanacak düzeltme','Adjustment applied to all prayer times'), options: TUNE_OPTIONS.map((v) => ({ id: String(v), label: v === 0 ? L('Sapma yok','No offset') : `${v > 0 ? '+' : ''}${v} ${L('dakika','minutes')}` })), selected: String(tuneMinutes), onSelect: (o) => { const v = Number(o.id); setTuneMinutes(v); return v === 0 ? L('Sapma kaldırıldı','Offset removed') : `${v > 0 ? '+' : ''}${v} ${L('dk','min')}`; } },
    reminder: { title: L('Hatırlatma zamanı','Reminder time'), subtitle: L('Vakitten ne kadar önce bildirim gelsin','How long before prayer time to notify'), options: REMINDER_OPTIONS.map((m) => ({ id: String(m), label: m === 0 ? L('Vakit girdiğinde','At prayer time') : `${m} ${L('dakika önce','minutes before')}` })), selected: String(reminderMin), onSelect: (o) => { const m = Number(o.id); setReminderBeforeMinutes(m); return m === 0 ? L('Vakit girdiğinde','At prayer time') : `${m} ${L('dk önce','min before')}`; } },
    mealEdition: {
      title: L('Meal kaynağı','Translation source'),
      subtitle: L("Ana sayfadaki vakit ayetleri ve Kur'an mealleri bu yayınevine aittir","Home prayer verses and Qur'an translations use this publisher"),
      options: MEAL_EDITIONS.map((m) => ({ id: m.id, label: m.name, disabled: isEnglishUI })),
      selected: mealEdition,
      onSelect: (o) => {
        setMealEdition(o.id);
        return `${L('Meal','Translation')}: ${o.label}`;
      },
      footer: isEnglishUI
        ? L('İngilizce için tek kaynak Quran.com (Saheeh International) kullanıldığından bu ayar geçersizdir.', 'This setting does not apply in English, since Quran.com (Saheeh International) is the only source used.')
        : L("Seçili kaynak; ana sayfadaki vakit ayetlerini, duaları ve Kur'an okuma ekranlarındaki tüm ayet meallerini etkiler.","The selected source affects home prayer verses, duas, and all verse translations in Qur'an reading screens."),
    },
    readingMode: { title: L('Okuma modu','Reading mode'), subtitle: L('Dua, sure ve zikirlerin nasıl gösterileceğini seçin','Choose how duas, surahs and dhikr are displayed'), options: READING_MODE_OPTIONS.map((r) => ({ id: r.id, label: (language||'tr')==='en'?(r.nameEn||r.name):r.name, desc: (language||'tr')==='en'?(r.descEn||r.desc):r.desc, icon: r.icon })), selected: readingMode, onSelect: (o) => { setReadingMode(o.id); return `${L('Okuma modu','Reading mode')}: ${((language||'tr')==='en'&&(o.labelEn||o.nameEn))?(o.labelEn||o.nameEn):o.label}`; } },
    fontScale: { title: L('Okuma yazısı boyutu','Reading text size'), subtitle: L("Kur'an, dua ve tesbihat yazılarının boyutu","Size of Qur'an, dua and tasbihat text"), options: FONT_SCALE_OPTIONS.map((f) => ({ id: String(f.id), label: (language||'tr')==='en'?(f.nameEn||f.name):f.name, desc: (language||'tr')==='en'?(f.descEn||f.desc):f.desc })), selected: String(readingFontScale), onSelect: (o) => { setReadingFontScale(Number(o.id)); return `${L('Yazı boyutu','Text size')}: ${((language||'tr')==='en'&&(o.labelEn||o.nameEn))?(o.labelEn||o.nameEn):o.label}`; } },
    quranSource: {
      title: L("Kur'an kaynağı","Qur'an source"),
      subtitle: L('Metin ve meal kaynağı','Text and translation source'),
      options: availableQuranSources.map((q) => ({
        id: q.id,
        label: q.label,
        labelEn: q.labelEn,
        nameEn: q.labelEn,
        desc: q.description,
        descEn: q.descriptionEn,
        subtitleEn: q.descriptionEn,
        disabled: (language || 'tr') === 'en' && q.id !== 'qurancom',
      })),
      footer: (language || 'tr') === 'en'
        ? L('İngilizce için elimizde yalnızca Quran.com kaynağı mevcut.', 'For English, only the Quran.com source is available.')
        : undefined,
      selected: quranSource,
      onSelect: (o) => {
        setQuranSource(o.id);
        const name = ((language || 'tr') === 'en' && (o.labelEn || o.nameEn)) ? (o.labelEn || o.nameEn) : o.label;
        return `${L("Kur'an","Qur'an")}: ${name}`;
      },
    },
  };
  const activePicker = picker ? pickers[picker] : null;

  const lastPickerRef = useRef(null);
  if (activePicker) lastPickerRef.current = activePicker;
  const shownPicker = activePicker || lastPickerRef.current;
  const lastInfoRef = useRef(null);
  if (info) lastInfoRef.current = info;
  const shownInfo = info || lastInfoRef.current;

  const choose = async (option) => {
    if (!activePicker) return;
    hapticImpact();
    const message = await activePicker.onSelect(option);
    if (message === false) return;
    setPicker(null);
    hapticSuccess();
    if (message) showToast(String(message));
  };

  /* ---------- Ayar listesi ---------- */
  const items = [];
  const add = (cat, group, it) => items.push({ ...it, cat, group, pigment: CAT_BY_ID[cat].pigment });
  const homeToggle = (id, group, icon, label, desc, key, short) => add('home', group, {
    id, type: 'switch', icon, label, desc, keywords: `ana sayfa ${short}`,
    on: homePrefs[key] !== false, onChange: (v) => setHomePrefWithFeedback(key, v, short),
  });
  const cardToggle = (id, group, icon, label, desc, key) => add('home', group, {
    id, type: 'switch', icon, label, desc, keywords: 'ana sayfa kart',
    on: widgetsConfig[key] !== false, onChange: (v) => setWidget(key, v),
  });

  // Konum ve vakitler
  add('prayer', L('Konum','Location'), { id: 'location', type: 'link', icon: 'location-outline', label: L('Konum','Location'), desc: L('Namaz vakitleri bu konuma göre hesaplanır','Prayer times are calculated for this location'), value: locationLabel, keywords: 'şehir il ilçe lokasyon gps türkiye yurt dışı', onPress: openLocationModal });
  add('prayer', L('Hesaplama','Calculation'), { id: 'dataSource', type: 'link', icon: 'server-outline', label: L('Veri kaynağı','Data source'), desc: L('Vakitler nereden alınsın','Where prayer times are fetched from'), value: ((language||'tr')==='en'&&(selectedDataSource.nameEn||selectedDataSource.name))?(selectedDataSource.nameEn||selectedDataSource.name):selectedDataSource.name, keywords: 'diyanet aladhan api sunucu', onPress: () => setPicker('dataSource') });
  add('prayer', L('Hesaplama','Calculation'), { id: 'method', type: 'link', icon: 'calculator-outline', label: L('Hesaplama yöntemi','Calculation method'), desc: L('Vakit hesabında kullanılan standart','Standard used for prayer time calculation'), value: selectedMethodName, keywords: 'metot diyanet mwl isna', onPress: () => setPicker('method') });
  add('prayer', L('Hesaplama','Calculation'), { id: 'tune', type: 'link', icon: 'time-outline', label: L('Sapma dakikaları','Offset minutes'), desc: L('Tüm vakitlere artı veya eksi düzeltme','Plus/minus adjustment applied to all times'), value: tuneMinutes === 0 ? L('Yok','None') : `${tuneMinutes > 0 ? '+' : ''}${tuneMinutes} ${L('dk','min')}`, keywords: 'düzeltme tune', onPress: () => setPicker('tune') });

  // Bildirimler
  add('notifications', L('Vakit bildirimleri','Prayer notifications'), { id: 'notifications', type: 'switch', icon: notifEnabled ? 'notifications-outline' : 'notifications-off-outline', label: L('Vakit bildirimleri','Prayer notifications'), desc: notifEnabled ? L('Açık','On') : L('Kapalı','Off'), keywords: 'hatırlatma alarm ezan', on: notifEnabled, onChange: onNotificationsToggle });
  add('notifications', L('Vakit bildirimleri','Prayer notifications'), { id: 'reminder', type: 'link', icon: 'alarm-outline', label: L('Hatırlatma zamanı','Reminder time'), desc: notifEnabled ? L('Vakitten ne kadar önce bildirim gelsin','How long before prayer time to notify') : L('Önce vakit bildirimlerini açın','Turn on prayer notifications first'), value: notifEnabled ? reminderText : undefined, keywords: 'dakika önce', disabled: !notifEnabled, onPress: () => setPicker('reminder') });
  add('notifications', L('Bildirim tarzı','Notification style'), { id: 'notifSound', type: 'switch', icon: 'volume-medium-outline', label: L('Bildirim sesi','Notification sound'), desc: L('Bildirimlerde ses çal','Play sound in notifications'), keywords: 'ses uyarı', on: widgetsConfig.notificationSound !== false, onChange: (v) => setWidget('notificationSound', v) });
  add('notifications', L('Bildirim tarzı','Notification style'), { id: 'notifVibrate', type: 'switch', icon: 'phone-portrait-outline', label: L('Bildirim titreşimi','Notification vibration'), desc: L('Bildirimlerde titret','Vibrate for notifications'), keywords: 'titreşim vibrate', on: widgetsConfig.notificationVibrate !== false, onChange: (v) => setWidget('notificationVibrate', v) });
  add('notifications', L('Özel zamanlar','Special times'), { id: 'fridayReminder', type: 'switch', icon: 'calendar-outline', label: L('Cuma hatırlatması','Friday reminder'), desc: L('Cuma günleri özel hatırlatma','Special reminder on Fridays'), keywords: 'cuma günü', on: widgetsConfig.fridayReminder === true, onChange: (v) => setWidget('fridayReminder', v) });
  add('notifications', L('Özel zamanlar','Special times'), { id: 'quietHours', type: 'switch', icon: 'moon-outline', label: L('Sessiz saatler','Quiet hours'), desc: L('00:00 – 05:00 arası bildirim yok','No notifications between 00:00–05:00'), keywords: 'gece rahatsız etme', on: widgetsConfig.quietHoursEnabled === true, onChange: (v) => setWidget('quietHoursEnabled', v) });

  // Görünüm (Tema ve vurgu, Alt menü, Vakitler — her biri kendi bağımsız penceresine açılır)
  add('look', L('Genel','General'), { id: 'language', type: 'link', icon: 'language-outline', label: L('Dil','Language'), desc: L('Arayüz dili','Interface language'), value: (language || 'tr') === 'en' ? 'English' : 'Türkçe', keywords: 'dil language english türkçe çeviri i18n', onPress: () => setPicker('language') });
  add('look', L('Tema ve vurgu','Theme & accent'), { id: 'theme', type: 'link', icon: 'color-palette-outline', label: L('Tema ve vurgu rengi','Theme & accent color'), desc: L('Karanlık, aydınlık tema ve vurgu rengi','Dark/light theme and accent color'), value: `${((language || 'tr') === 'en' && (selectedThemeMode.nameEn || selectedThemeMode.labelEn)) ? (selectedThemeMode.nameEn || selectedThemeMode.labelEn) : selectedThemeMode.name} · ${accentName}`, keywords: 'karanlık aydınlık dark light siyah vurgu renk tema', onPress: () => { setThemeTab('theme'); setThemeModal(true); } });
  add('look', L('Alt menü','Bottom menu'), { id: 'navbarStyle', type: 'link', icon: 'apps-outline', label: L('Alt menü stili','Bottom menu style'), desc: L('Zemin, yerleşim ve görünüm modu','Surface, layout and content mode'), value: navbarSummary, keywords: 'alt menü navbar buzlu cam opak yüzen birleşik simge metin performans', onPress: () => setNavbarModal(true) });
  add('look', L('Vakitler','Prayer times'), { id: 'prayerViewStyle', type: 'link', icon: 'grid-outline', label: L('Vakitler görünümü','Prayer times view'), desc: L('Izgara, dikey liste veya kompakt şerit','Grid, vertical list or compact strip'), value: prayerViewSummary, keywords: 'vakit listesi stili ızgara grid liste kompakt şerit günlük vakitler', onPress: () => setPrayerViewModal(true) });

  // Ana sayfa (Tamamen ayrı kategori sayfası)
  homeToggle('showHijriInHeader', L('Üst alan','Top section'), 'moon-outline', L('Hicri tarih','Hijri date'), L('Başlığın altında hicri tarihi göster','Show Hijri date under the header'), 'showHijriInHeader', L('Hicri tarih','Hijri date'));
  homeToggle('showPrayerStrip', L('Üst alan','Top section'), 'apps-outline', L('Vakit şeridi','Prayer strip'), L('Yatay vakit kartları','Horizontal prayer cards'), 'showPrayerStrip', L('Vakit şeridi','Prayer strip'));
  homeToggle('showCountdown', L('Üst alan','Top section'), 'timer-outline', L('Geri sayım','Countdown'), L('Sıradaki vakte kalan süre','Time remaining until next prayer'), 'showCountdown', L('Geri sayım','Countdown'));
  homeToggle('showDailyProgress', L('Bölümler','Sections'), 'stopwatch-outline', L('Bugünkü ilerleme',"Today's progress"), L('Bugün kaç vakit geçti, kaç kaldı','How many prayers passed today and how many remain'), 'showDailyProgress', L('İlerleme','Progress'));
  homeToggle('showQuickActions', L('Bölümler','Sections'), 'compass-outline', L('Keşfet düğmeleri','Explore buttons'), L('Kıble, zikir, dualar ve takvim kısayolları','Shortcuts for qibla, dhikr, duas and calendar'), 'showQuickActions', L('Keşfet düğmeleri','Explore buttons'));
  homeToggle('showDailyNames', L('Bölümler','Sections'), 'library-outline', L('Günün isimleri','Names of the day'), L('Kız ve erkek isim önerileri','Girl and boy name suggestions'), 'showDailyNames', L('Günün isimleri','Names of the day'));
  homeToggle('showNotificationsCard', L('Bölümler','Sections'), 'notifications-outline', L('Hatırlatmalar kartı','Reminders card'), L('Bildirim ayarlarına hızlı erişim','Quick access to notification settings'), 'showNotificationsCard', L('Hatırlatmalar kartı','Reminders card'));
  homeToggle('showManeviContent', L('Bölümler','Sections'), 'sparkles-outline', L('Manevi içerik bölümü','Spiritual content section'), L('Vakte özel ayet, dua ve esma kartları','Time-specific verse, dua and esma cards'), 'showManeviContent', L('Manevi içerik','Spiritual content'));
  homeToggle('showDhikrCard', L('Bölümler','Sections'), 'heart-outline', L('Vaktin zikri','Dhikr of the hour'), L('Vakte özel zikir ve tesbih kartı','Prayer-specific dhikr and tasbih card'), 'showDhikrCard', L('Vaktin zikri','Dhikr of the hour'));
  if (homePrefs.showManeviContent !== false) {
    cardToggle('verseCard', L('Manevi içerik kartları','Spiritual content cards'), 'albums-outline', L('Vakit ayeti','Prayer-time verse'), L('Ayet kartını göster','Show verse card'), 'showVerseCard');
    cardToggle('duaCard', L('Manevi içerik kartları','Spiritual content cards'), 'heart-outline', L('Vakit duası','Prayer-time dua'), L('Dua kartını göster','Show dua card'), 'showDuaCard');
    cardToggle('esmaCard', L('Manevi içerik kartları','Spiritual content cards'), 'sparkles-outline', L('Esmaül Hüsna','Esma-ul Husna'), L('Esma kartını göster','Show Esma card'), 'showEsmaCard');
  }
  cardToggle('progressTrack', L('Vakit kartı detayları','Prayer card details'), 'pie-chart-outline', L('İlerleme çubuğu','Progress bar'), L('Vakit içi ilerleme göstergesi','In-prayer progress indicator'), 'showProgressTrack');
  cardToggle('kerahat', L('Vakit kartı detayları','Prayer card details'), 'warning-outline', L('Kerahat uyarıları','Kerahat warnings'), L('Kerahat vakitlerinde görsel uyarı','Visual warning during kerahat times'), 'showKerahatWarning');

  // Okuma ve Kur'an
  add('reading', L("Kur'an","Qur'an"), { id: 'quranSource', type: 'link', icon: 'library-outline', label: L("Kur'an kaynağı","Qur'an source"), desc: (language || 'tr') === 'en' ? L('İngilizce için yalnızca Quran.com kullanılabilir','Only Quran.com is available for English') : L('Metin ve meal kaynağı','Text and translation source'), value: ((language || 'tr') === 'en' ? (selectedQuranSource?.labelEn || selectedQuranSource?.label) : selectedQuranSource?.label) ?? '—', keywords: 'quran offline diyanet', onPress: () => setPicker('quranSource') });
  add('reading', L('Meal ve gösterim','Translation & display'), { id: 'readingMode', type: 'link', icon: 'reader-outline', label: L('Okuma modu','Reading mode'), desc: L('Arapça, okunuş ve meal gösterimi','Arabic, transliteration and translation display'), value: readingModeLabel, keywords: 'arapça türkçe meal okunuş', onPress: () => setPicker('readingMode') });
  add('reading', L('Meal ve gösterim','Translation & display'), { id: 'showArabic', type: 'switch', icon: 'language-outline', label: L('Arapça metni göster','Show Arabic text'), desc: L('Kapalıysa yalnızca Türkçe görünür','When off, only English is shown'), keywords: 'arapça gizle', on: showArabic, onChange: (v) => setShowArabic(v) });
  add('reading', L('Meal ve gösterim','Translation & display'), { id: 'mealEdition', type: 'link', icon: 'document-text-outline', label: L('Meal kaynağı','Translation source'), desc: isEnglishUI ? L('İngilizcede Quran.com çevirisi kullanılır','Quran.com translation is used in English') : L("Ana sayfa vakit ayetleri ve Kur'an çevirisi için kullanılır","Used for home screen prayer verses and Qur'an translation"), value: effectiveMealEditionLabel, disabled: isEnglishUI, keywords: 'meal edition kaynak çeviri ayet ana sayfa vakit kuran diyanet', onPress: () => setPicker('mealEdition') });
  add('reading', L('Tesbihat','Tasbihat'), { id: 'tesbihatAuto', type: 'switch', icon: 'play-forward-outline', label: L('Otomatik ilerle','Auto advance'), desc: L('Sayaç dolunca sonraki adıma geç','Move to next step when counter completes'), keywords: 'tesbihat sayaç', on: tesbihatAutoAdvance !== false, onChange: (v) => setTesbihatAutoAdvance(v) });

  // İzinler
  add('permissions', L('Sistem izinleri','System permissions'), { id: 'permissionLocation', type: 'link', icon: 'location-outline', label: L('Konum izni','Location permission'), desc: L('Doğru vakit ve kıble yönü için','For accurate times and qibla direction'), value: permLabel(permissionState.location, L), keywords: 'gps izin', busy: checkingPermission === 'location', onPress: () => handlePermissionPress('location') });
  add('permissions', L('Sistem izinleri','System permissions'), { id: 'permissionNotifications', type: 'link', icon: 'notifications-outline', label: L('Bildirim izni','Notification permission'), desc: L('Ezan vakti hatırlatmaları için','For prayer time reminders'), value: permLabel(permissionState.notifications, L), keywords: 'izin hatırlatma', busy: checkingPermission === 'notifications', onPress: () => handlePermissionPress('notifications') });

  // Erişilebilirlik
  add('access', L('Yazı ve düğme boyutu','Text & button size'), { id: 'fontSizeDetail', type: 'link', icon: 'text-outline', label: L('Okuma yazısı boyutu','Reading text size'), desc: L("Kur'an, dua ve tesbihat yazıları","Qur'an, dua and dhikr text"), value: readingFontLabel, keywords: 'yazı boyut font punto kolay kullanım büyük yaşlı normal çok büyük', onPress: () => setPicker('fontScale') });
  add('access', L('Okuma ve görme','Reading & vision'), { id: 'highContrast', type: 'switch', icon: 'contrast-outline', label: L('Yüksek kontrast','High contrast'), desc: L('Metin ve arka plan farkını artırır','Increases text and background contrast'), keywords: 'okunabilir görme', on: highContrast, onChange: onToggleHighContrast });
  add('access', L('Okuma ve görme','Reading & vision'), { id: 'dyslexiaFont', type: 'switch', icon: 'text-outline', label: L('Okuma dostu yazı tipi','Reading-friendly font'), desc: L('Disleksi için tasarlanmış OpenDyslexic','OpenDyslexic, designed for dyslexia'), keywords: 'disleksi font yazı tipi', on: dyslexiaFont, onChange: onToggleDyslexia });
  add('access', L('Okuma ve görme','Reading & vision'), { id: 'largeTargets', type: 'switch', icon: 'hand-right-outline', label: L('Büyük dokunma hedefleri','Large touch targets'), desc: L('Düğmeleri ve satırları büyütür','Makes buttons and rows larger'), keywords: 'buton hedef dokunma', on: largeTouchTargets, onChange: onToggleLargeTargets });
  add('access', L('Okuma ve görme','Reading & vision'), { id: 'simpleMode', type: 'switch', icon: 'accessibility-outline', label: L('Basit mod','Simple mode'), desc: L('Çok büyük yazılar ve sade arayüz','Very large text and a simple interface'), keywords: 'yaşlı sade kolay', on: isSimpleMode, onChange: onSimpleModeToggle });
  add('access', L('Hareket ve dokunma','Motion & touch'), { id: 'reduceMotion', type: 'switch', icon: 'flash-off-outline', label: L('Animasyonları azalt','Reduce animations'), desc: L('Geçişleri ve hareketleri sadeleştirir','Simplifies transitions and motion'), keywords: 'reduce motion hareket', on: reduceMotion, onChange: onToggleReduceMotion });
  add('access', L('Hareket ve dokunma','Motion & touch'), { id: 'haptic', type: 'switch', icon: 'hand-left-outline', label: L('Titreşimli geri bildirim','Haptic feedback'), desc: L('Dokunuşlarda hafif titreşim','Light vibration on touches'), keywords: 'haptic dokunma', on: globalHaptic !== false, onChange: onToggleHaptic });
  add('access', L('Sıfırlama','Reset'), {
    id: 'a11yReset', type: 'action', icon: 'refresh-outline',
    label: a11yChanges.length > 0 ? L(`${a11yChanges.length} ayarı varsayılana döndür`, `Reset ${a11yChanges.length} settings to default`) : L('Sıfırlanacak ayar yok','No settings to reset'),
    desc: a11yChanges.length > 0 ? a11yChanges.map((c) => c.label).join(', ') : 'Tüm erişilebilirlik ayarları varsayılanda',
    keywords: 'erişilebilirlik sıfırla reset varsayılan kolay kullanım',
    danger: a11yChanges.length > 0, disabled: a11yChanges.length === 0, onPress: onResetAccessibility,
  });

  // Veri ve gizlilik
  add('data', L('Gizlilik','Privacy'), { id: 'privacy', type: 'link', icon: 'shield-checkmark-outline', label: L('Gizlilik politikası','Privacy policy'), desc: L('Hiçbir kişisel veri toplanmaz','No personal data is collected'), value: L('Veri toplanmıyor','No data collected'), keywords: 'privacy veri toplama', onPress: () => setInfo('privacy') });
  add('data', L('Depolama','Storage'), { id: 'clearCache', type: 'action', icon: 'trash-outline', label: L('Önbelleği temizle','Clear cache'), desc: L('Çevrimdışı verileri siler, tercihlerinizi korur','Deletes offline data, keeps your preferences'), keywords: 'cache sil', onPress: clearCache });
  add('data', L('Tehlikeli işlem','Danger zone'), { id: 'resetAll', type: 'action', icon: 'warning-outline', danger: true, label: resetting ? L('Sıfırlanıyor…','Resetting…') : L('Tüm verileri sıfırla','Reset all data'), desc: L('Uygulamayı ilk haline döndürür. Geri alınamaz.','Restores the app to its initial state. Cannot be undone.'), keywords: 'reset fabrika ayar sil', busy: resetting, disabled: resetting, onPress: handleResetAll });

  // Hakkında
  add('about', L('Geliştirici ve proje','Developer & project'), { id: 'devInfo', type: 'info', icon: 'person-outline', label: L('Geliştirici','Developer'), desc: DEVELOPER_NAME, keywords: 'geliştirici hasan hüseyin karakaya yapımcı' });
  add('about', L('Geliştirici ve proje','Developer & project'), { id: 'githubRepo', type: 'link', icon: 'logo-github', label: L('Açık kaynak kodu','Open source code'), desc: L('İnceleyin, katkıda bulunun veya yıldız verin','Browse, contribute, or give a star'), value: 'GitHub', plain: true, keywords: 'github kaynak kod açık kaynak', onPress: () => openLink(GITHUB_URL) });
  add('about', L('Geliştirici ve proje','Developer & project'), { id: 'contactMail', type: 'link', icon: 'mail-outline', label: L('Doğrudan e-posta','Direct email'), desc: 'krkyhsn@proton.me', value: L('E-posta','Email'), plain: true, keywords: 'eposta mail iletişim', onPress: () => openLink(CONTACT_EMAIL) });
  add('about', L('Sürüm ve kaynaklar','Version & sources'), { id: 'about', type: 'link', icon: 'sparkles-outline', label: L('Uygulama hikâyesi','App story'), desc: L('Tasarım ilkeleri ve gizlilik taahhüdü','Design principles and privacy commitment'), value: `v${APP_VERSION}`, plain: true, keywords: 'sürüm versiyon hakkında', onPress: () => setInfo('about') });
  add('about', L('Sürüm ve kaynaklar','Version & sources'), { id: 'changelog', type: 'link', icon: 'git-commit-outline', label: L('Değişiklik geçmişi','Changelog'), desc: L('Sürümlerde eklenen yenilikler','What was added in each version'), value: `v${APP_VERSION}`, plain: true, keywords: 'changelog sürüm notları', onPress: () => setInfo('changelog') });
  add('about', L('Sürüm ve kaynaklar','Version & sources'), { id: 'credits', type: 'link', icon: 'heart-outline', label: L('Veri sağlayıcılar ve teşekkürler','Data providers & credits'), desc: 'Diyanet, Açık Kuran, AlQuran Cloud ve Aladhan', keywords: 'kaynaklar credits katkı', onPress: () => setInfo('credits') });
  add('about', L('Destek','Support'), { id: 'feedback', type: 'action', icon: 'chatbubble-ellipses-outline', label: L('Geri bildirim gönder','Send feedback'), desc: L('Düşüncelerinizi ve önerilerinizi paylaşın','Share your thoughts and suggestions'), keywords: 'öneri hata şikayet', onPress: () => handleFeedback() });
  add('about', L('Destek','Support'), { id: 'playStore', type: 'link', icon: 'logo-google-playstore', label: L("Google Play'de değerlendirin", 'Rate us on Google Play'), desc: L('Yorumunuz uygulamayı geliştirmemize yardımcı olur', 'Your review helps us improve the app'), value: L('Yorum yap', 'Review'), plain: true, keywords: 'google play store yorum puan değerlendirme review rating', onPress: () => openLink(PLAY_STORE_URL) });

  const localizedCategories = useMemo(() => CATEGORIES.map((c) => ({
    ...c,
    label: ({
      prayer: L('Konum ve vakitler', 'Location & prayer times'),
      notifications: L('Bildirimler', 'Notifications'),
      look: L('Görünüm', 'Appearance'),
      home: L('Ana sayfa', 'Home screen'),
      reading: L("Okuma ve Kur'an", "Reading & Qur'an"),
      permissions: L('İzinler', 'Permissions'),
      access: L('Erişilebilirlik', 'Accessibility'),
      data: L('Veri ve gizlilik', 'Data & privacy'),
      about: L('Hakkında', 'About'),
    })[c.id] || c.label,
  })), [language]);
  const CAT_BY_ID_L = useMemo(() => Object.fromEntries(localizedCategories.map((c) => [c.id, c])), [localizedCategories]);

  /* ---------- Arama ve sayfa verileri ---------- */
  const searching = searchQuery.trim().length > 0;
  const searchTokens = normalizeForSearch(searchQuery).split(/\s+/).filter(Boolean);
  const results = searching
    ? items.filter((it) => {
      const hay = normalizeForSearch([it.label, it.desc, it.value, it.keywords, it.group, (CAT_BY_ID_L[it.cat] || CAT_BY_ID[it.cat]).label].filter(Boolean).join(' '));
      return searchTokens.every((tk) => hay.includes(tk));
    })
    : [];
  const groupLabel = useCallback((name) => {
    const en = {
      'Kandil ve test': 'Holy nights & test',
      'Bölümler': 'Sections',
      'Manevi içerik kartları': 'Spiritual content cards',
      'Vakit kartı detayları': 'Prayer card details',
      'Üst alan': 'Top section',
      'Meal ve gösterim': 'Translation & display',
      'Vakit bildirimleri': 'Prayer notifications',
      'Bildirim tarzı': 'Notification style',
      'Özel zamanlar': 'Special times',
      'Tema ve vurgu': 'Theme & accent',
      'Alt menü': 'Bottom menu',
      'Vakitler': 'Prayer times',
      'Genel': 'General',
      "Kur'an": "Qur'an",
      'Tesbihat': 'Tasbihat',
      'Sistem izinleri': 'System permissions',
      'Yazı ve düğme boyutu': 'Text & button size',
      'Okuma ve görme': 'Reading & vision',
      'Hareket ve dokunma': 'Motion & touch',
      'Sıfırlama': 'Reset',
      'Geri bildirim': 'Feedback',
      'Gizlilik': 'Privacy',
      'Depolama': 'Storage',
      'Tehlikeli işlem': 'Danger zone',
      'Geliştirici ve proje': 'Developer & project',
      'Sürüm ve kaynaklar': 'Version & sources',
      'Destek': 'Support',
    };
    return (language || 'tr') === 'en' ? (en[name] || name) : name;
  }, [language]);

  const searchGroups = groupBy(results, (it) => (CAT_BY_ID_L[it.cat] || CAT_BY_ID[it.cat]).label);
  const activeCat = page ? (CAT_BY_ID_L[page] || CAT_BY_ID[page]) : null;
  const pageGroups = activeCat ? groupBy(items.filter((it) => it.cat === activeCat.id), (it) => groupLabel(it.group)) : [];

  const categorySummary = (id) => {
    switch (id) {
      case 'prayer': return location?.district ? `${((location.district === 'Konumum' || location.district === 'My location') ? L('Konumum','My location') : placeName(location.district))} · ${((language||'tr')==='en'&&(selectedDataSource.nameEn||selectedDataSource.name))?(selectedDataSource.nameEn||selectedDataSource.name):selectedDataSource.name}` : L('Konum seçilmedi', 'Location not selected');
      case 'notifications':
        return notifEnabled ? reminderText : L('Kapalı', 'Off');
      case 'look': { const mName = ((language || 'tr') === 'en' && (selectedThemeMode.nameEn || selectedThemeMode.labelEn)) ? (selectedThemeMode.nameEn || selectedThemeMode.labelEn) : selectedThemeMode.name; return `${mName} · ${accentName}`; }
      case 'home': return L(`${activeHomeSectionsCount} bölüm aktif · Kart ve bileşenler`, `${activeHomeSectionsCount} sections active · Cards and widgets`);
      case 'reading': return `${readingModeLabel} · ${effectiveMealEditionLabel}`;
      case 'permissions': return `${L('Konum', 'Location')}: ${permLabel(permissionState.location, L)} · ${L('Bildirim', 'Notifications')}: ${permLabel(permissionState.notifications, L)}`;
      case 'access': {
        const p = currentPreset ? ACCESSIBILITY_PRESETS.find((x) => x.id === currentPreset) : null;
        const sizeLabel = p ? (((language || 'tr') === 'en' ? (p.labelEn || p.label) : p.label)) : L('Özel boyut', 'Custom size');
        return [sizeLabel, highContrast ? L('Yüksek kontrast', 'High contrast') : null].filter(Boolean).join(' · ');
      }
      case 'data': return L('Önbellek, gizlilik, sıfırlama', 'Cache, privacy, reset');
      default: return `${APP_NAME} v${APP_VERSION} · ${DEVELOPER_NAME}`;
    }
  };

  const renderGroupBlocks = (groups, leads = {}) => groups.map((g) => (
    <Group
      key={g.name}
      title={g.name}
      footer={
        (g.name === 'Tehlikeli işlem' || g.name === 'Danger zone')
          ? L('Tüm tercihleriniz ve kayıtlı verileriniz silinir.','All your preferences and saved data will be deleted.')
          : (g.name === 'Kandil ve test' || g.name === 'Special day & test')
            ? L('Test modu açıldığında aynı gün tekrar deneme yapılabilmesi için kandil bildirim kilidi sıfırlanır.','When test mode is enabled, the kandil notification lock is reset so it can be tested again the same day.')
            : undefined
      }
    >
      {leads[g.name] || null}
      {g.items.map((it, i) => <Row key={it.id} item={it} last={i === g.items.length - 1} />)}
    </Group>
  ));

  const goBack = () => { hapticImpact(); if (activeCat) setPage(null); else onBack?.(); };
  const openCategory = (catId) => { hapticImpact(); setSearchQuery(''); setPage(catId); };

  /* ---------- Ana sayfa kartlarının içeriği ---------- */
  const hubFor = (id) => {
    switch (id) {
      case 'prayer': {
        const dataSourceName = ((language || 'tr') === 'en' ? (selectedDataSource.nameEn || selectedDataSource.name) : selectedDataSource.name);
        return {
          summary: location?.district
            ? `${((location.district === 'Konumum' || location.district === 'My location') ? L('Konumum','My location') : placeName(location.district))}${location.city && location.city !== location.district ? `, ${((location.city === 'Konumum' || location.city === 'My location') ? L('Konumum','My location') : placeName(location.city))}` : ''} · ${dataSourceName}`
            : L('Vakitler için konum seçin','Choose location for prayer times'),
        };
      }
      case 'notifications':
        return {
          summary: notifEnabled ? reminderText : L('Bildirimler kapalı','Notifications off'),
          right: (
            <Tap onPress={onNotificationsToggle} role="switch" state={{ checked: notifEnabled }} label={L('Vakit bildirimleri','Prayer notifications')} hitSlop={8}>
              <PillSwitch value={notifEnabled} />
            </Tap>
          ),
        };
      case 'look':
        return {
          summary: `${((language || 'tr') === 'en' && (selectedThemeMode.nameEn || selectedThemeMode.labelEn)) ? (selectedThemeMode.nameEn || selectedThemeMode.labelEn) : selectedThemeMode.name} · ${accentName}`,
          renderExtra: (bg) => <AccentDots ids={dotIds} ring={bg} />,
        };
      case 'home':
        return {
          summary: L('Kartlar, vakit şeridi ve içerik düzeni','Cards, prayer strip and content layout'),
        };
      case 'reading':
        return {
          summary: `${readingModeLabel} · ${effectiveMealEditionLabel}`,
        };
      case 'permissions':
        return {
          summary: L('Konum ve bildirim izinleri','Location and notification permissions'),
          renderExtra: () => (
            <StatusRowInline locStatus={permissionState.location} notifStatus={permissionState.notifications} />
          ),
        };
      case 'access':
        return {
          summary: categorySummary('access'),
        };
      case 'data':
        return { summary: categorySummary('data') };
      default:
        return { summary: `${APP_NAME} v${APP_VERSION} · ${L('Açık kaynak','Open source')}` };
    }
  };

  /* ---------- Konum listesi ---------- */
  const locationListData = locationRegion === 'tr'
    ? search.results
    : (search.results.length > 0 ? search.results : (query.trim().length < 2 ? POPULAR_ABROAD_PLACES : []));

  const renderLocationItem = useCallback(({ item, index }) => {
    const isPopularAbroad = locationRegion === 'abroad' && search.results.length === 0;
    const selected = !item.isCityGroup && location?.city === item.city && location?.district === item.district;
    return (
      <LocationRowItem
        item={item}
        selected={selected}
        isPopularAbroad={isPopularAbroad}
        isLast={index === locationListData.length - 1}
        onSelect={handleSelectPlace}
      />
    );
  }, [locationRegion, search.results.length, location?.city, location?.district, locationListData.length, handleSelectPlace]);

  const locationListTitle = locationRegion === 'tr'
    ? (selectedCityRef ? L(`${selectedCityRef.city} ilçeleri`, `${selectedCityRef.city} districts`) : (query.trim() ? L('Arama sonuçları (çevrimdışı)','Search results (offline)') : L('Tüm iller (81)','All cities (81)')))
    : (search.results.length > 0 && query.trim().length >= 2 ? L('Dünya genelinde sonuçlar','Worldwide results') : L('Popüler şehirler','Popular cities'));

  const sheetOpen = !!activePicker || themeModal || navbarModal || prayerViewModal || locationModal || !!info;
  const heroFg = hc ? theme.text : onPrimaryColor;
  const heroSub = hc ? theme.text : alpha(onPrimaryColor, 0.8);
  const locationSubline = [
    location?.city && location.city !== location.district ? ((location.city === 'Konumum' || location.city === 'My location') ? myLocationLabel : placeName(location.city)) : null,
    placeName(location?.country),
  ].filter(Boolean).join(', ');

  const themeSections = [
    { key: 'special', title: L('Otomatik','Automatic'), list: THEME_CATEGORIES.special },
    { key: 'dark', title: L('Koyu temalar','Dark themes'), list: THEME_CATEGORIES.dark },
    { key: 'light', title: L('Aydınlık temalar','Light themes'), list: THEME_CATEGORIES.light },
  ].filter((s) => s.list.length > 0);

  /* ================================================================
     RENDER
     ================================================================ */
  return (
    <UI.Provider value={ui}>
      <ToastContext.Provider value={toast}>
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
          <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />
          <View style={styles.shell}>
            <View style={styles.header}>
              <BackButton onPress={goBack} label={activeCat ? L('Ayarlara dön','Back to settings') : L('Geri dön','Go back')} />
              <View style={{ flex: 1 }} />
              {!activeCat ? <AppLogoBadge size={42} theme={theme} hc={hc} /> : null}
            </View>

            <Animated.View style={{ flex: 1, opacity: fade }}>
              <ScrollView
                ref={scrollRef}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomBarPadding + 24 }]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                {!activeCat ? (
                  <View style={{ marginBottom: 20 }}>
                    <Text accessibilityRole="header" style={{ color: theme.text, fontSize: fs(40), lineHeight: fs(44), fontWeight: '800', letterSpacing: -1.8, marginBottom: 16 }}>{t('settings') || L('Ayarlar','Settings')}</Text>
                    <SearchField value={searchQuery} onChange={setSearchQuery} placeholder={L('Ayarlarda ara','Search settings')} label={L('Ayarlarda ara','Search settings')} />
                  </View>
                ) : null}

                {searching && !activeCat ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), fontWeight: '700', marginBottom: 12, marginLeft: 4 }}>
                      {results.length === 0 ? L('Sonuç yok','No results') : `${results.length} ${L('sonuç','results')}`}
                    </Text>
                    {results.length === 0 ? (
                      <View style={styles.empty}>
                        <IconChip name="search" size={64} tone="muted" />
                        <Text style={{ color: theme.text, fontSize: fs(17), fontWeight: '800', marginTop: 18, letterSpacing: -0.3 }}>{L('Eşleşen ayar yok','No matching setting')}</Text>
                        <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), lineHeight: fs(20), textAlign: 'center', marginTop: 8, maxWidth: 320 }}>
                          {L(`"${searchQuery.trim()}" için sonuç bulunamadı. "tema", "konum" ya da "bildirim" gibi bir kelime deneyin.`, `No results for "${searchQuery.trim()}". Try words like "theme", "location", or "notification".`)}
                        </Text>
                        <Tap onPress={() => setSearchQuery('')} label={L('Aramayı temizle','Clear search')} style={[styles.ghostBtn, { borderColor: border, borderWidth: hc ? 2 : 1 }]}>
                          <Text style={{ color: theme.primary, fontWeight: '700', fontSize: fs(14) }}>{L('Aramayı temizle','Clear search')}</Text>
                        </Tap>
                      </View>
                    ) : renderGroupBlocks(searchGroups)}
                  </>
                ) : activeCat ? (
                  <>
                    {activeCat.id === 'about' ? (
                      <>
                        <View style={{ marginBottom: 22 }}>
                          <AboutShowcase />
                        </View>
                        {renderGroupBlocks(pageGroups)}
                        <View
                          style={[
                            styles.infoNote,
                            {
                              backgroundColor: hc ? theme.surfaceElevated : ui.tintOf(CAT_BY_ID.about.pigment, 0.1),
                              borderColor: hc ? theme.text : mix(border, CAT_BY_ID.about.pigment, 0.25),
                              marginTop: 0,
                              alignItems: 'center',
                            },
                          ]}
                        >
                          <Ionicons name="shield-checkmark" size={22} color={hc ? theme.text : ui.inkOf(CAT_BY_ID.about.pigment)} />
                          <Text style={{ color: theme.text, fontSize: fs(13), lineHeight: fs(19), flex: 1 }}>
                            {L('Kişisel verileriniz toplanmaz. Tüm ayarlar ve ibadet kayıtları yalnızca bu cihazda saklanır.','No personal data is collected. All settings and worship records are stored only on this device.')}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.infoNote,
                            {
                              backgroundColor: hc ? theme.surfaceElevated : ui.tintOf(CAT_BY_ID.about.pigment, 0.1),
                              borderColor: hc ? theme.text : mix(border, CAT_BY_ID.about.pigment, 0.25),
                              alignItems: 'center',
                            },
                          ]}
                        >
                          <Ionicons name="heart" size={22} color={hc ? theme.text : ui.inkOf(CAT_BY_ID.about.pigment)} />
                          <Text style={{ color: theme.text, fontSize: fs(13), lineHeight: fs(19), flex: 1 }}>
                            {L(
                              'Bu uygulama Allah rızası için geliştirildi ve ücretsiz sunuluyor. Sevabı tüm Müslümanlara olsun.',
                              'This app was developed for the sake of Allah and is offered free of charge. May its reward benefit all Muslims.',
                            )}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <>
                        <View style={{ marginBottom: 22 }}>
                          <PageBanner cat={activeCat} summary={categorySummary(activeCat.id)} />
                        </View>
                        {activeCat.id === 'permissions' ? (
                          <>
                            <PermissionCard
                              icon="location-outline" title={L('Konum izni','Location permission')} pigment={activeCat.pigment}
                              description={L('Bulunduğunuz şehre göre doğru vakit ve kıble yönü için','For accurate prayer times and qibla direction based on your location')}
                              status={permissionState.location} busy={checkingPermission === 'location'}
                              onPress={() => handlePermissionPress('location')}
                            />
                            <PermissionCard
                              icon="notifications-outline" title={L('Bildirim izni','Notification permission')} pigment={activeCat.pigment}
                              description={L('Ezan vakti hatırlatmaları ve günlük bildirimler için','For prayer time reminders and daily notifications')}
                              status={permissionState.notifications} busy={checkingPermission === 'notifications'}
                              onPress={() => handlePermissionPress('notifications')}
                            />
                            <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12), lineHeight: fs(17), textAlign: 'center', marginTop: 4, paddingHorizontal: 16 }}>
                              {L('İzinleri sistem ayarlarından değiştirdiğinizde durum otomatik olarak güncellenir.','When you change permissions in system settings, the status updates automatically.')}
                            </Text>

                            <View style={{ marginTop: 18 }}>
                              <Group title={L('İzinler ve nedenleri', 'Permissions and why')}>
                                {PERMISSION_EXPLANATIONS.map((perm, i, arr) => (
                                  <Row
                                    key={perm.id}
                                    last={i === arr.length - 1}
                                    item={{
                                      id: perm.id,
                                      type: 'info',
                                      icon: perm.icon,
                                      label: L(perm.label, perm.labelEn),
                                      desc: L(perm.desc, perm.descEn),
                                      pigment: activeCat.pigment,
                                    }}
                                  />
                                ))}
                              </Group>
                              <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12), lineHeight: fs(17), textAlign: 'center', marginTop: 6, paddingHorizontal: 16 }}>
                                {L('İzinler yalnızca yukarıdaki amaçlarla kullanılır; verileriniz satılmaz veya reklam için kullanılmaz.', 'Permissions are used only for the purposes above; your data is never sold or used for advertising.')}
                              </Text>
                            </View>
                          </>
                        ) : activeCat.id === 'access' ? (
                          <>
                            <View style={{ marginBottom: 22 }}>
                              <LivePreviewCard scale={readingFontScale} large={largeTouchTargets} contrast={highContrast} />
                            </View>
                            {renderGroupBlocks(pageGroups, {
                              [L('Yazı ve düğme boyutu','Text & button size')]: (
                                <View style={{ padding: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: border }}>
                                  <PresetTiles currentPreset={currentPreset} onSelect={applyPreset} />
                                </View>
                              ),
                            })}
                            <Text style={{ color: hc ? theme.text : theme.textMuted, fontSize: fs(12), textAlign: 'center', marginTop: 4 }}>{L('Bu ayarlar yalnızca bu cihazda saklanır.','These settings are stored only on this device.')}</Text>
                          </>
                        ) : renderGroupBlocks(pageGroups)}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <View style={[styles.hero, { backgroundColor: hc ? theme.surface : theme.primary, borderColor: border, borderWidth: hc ? 2 : 0 }, !hc && SHADOW_RAISED]}>
                      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: heroSub, fontSize: fs(13.5), fontWeight: '600' }}>{greeting}</Text>
                      <Text numberOfLines={2} style={{ color: heroFg, fontSize: fs(36), lineHeight: fs(40), fontWeight: '800', letterSpacing: -1.4, marginTop: 6 }}>
                        {location?.district ? ((location.district === 'Konumum' || location.district === 'My location') ? L('Konumum','My location') : placeName(location.district)) : L('Konum seçin','Select location')}
                      </Text>
                      <Text numberOfLines={1} style={{ color: heroSub, fontSize: fs(13.5), fontWeight: '500', marginTop: 4 }}>
                        {location?.district ? (locationSubline || L('Vakitler bu konuma göre hesaplanıyor','Prayer times are calculated for this location')) : L('Vakitler için bir konum gerekli','A location is required for prayer times')}
                      </Text>
                      <View style={styles.heroChips}>
                        <HeroChip icon="navigate" label={location?.district ? L('Konumu değiştir','Change location') : L('Konum seç','Select location')} fg={heroFg} onPress={openLocationModal} />
                        <HeroChip
                          icon={notifEnabled ? 'notifications' : 'notifications-off'}
                          label={notifEnabled ? L('Bildirim açık','Notifications on') : L('Bildirim kapalı','Notifications off')}
                          fg={heroFg} role="switch" checked={notifEnabled} onPress={onNotificationsToggle}
                        />
                      </View>
                    </View>

                    <SizeStrip currentPreset={currentPreset} onSelect={applyPreset} />

                    <View style={styles.hubGrid}>
                      {HUB_ROWS.map((pair, rIdx) => {
                        const isWide = pair.length === 1;
                        return (
                          <View key={rIdx} style={styles.hubGridRow}>
                            {pair.map((id, cIdx) => {
                              const cat = CAT_BY_ID_L[id] || CAT_BY_ID[id];
                              const cfg = hubFor(id);
                              return (
                                <HubCard
                                  key={id}
                                  cat={cat}
                                  index={rIdx * 2 + cIdx}
                                  intro={intro}
                                  summary={cfg.summary}
                                  renderExtra={cfg.renderExtra}
                                  right={cfg.right}
                                  fullWidth={isWide}
                                  onPress={() => openCategory(id)}
                                />
                              );
                            })}
                          </View>
                        );
                      })}
                    </View>

                    <Tap
                      onPress={() => openCategory('about')}
                      label={L(`${APP_NAME} ${APP_VERSION} hakkında`, `About ${APP_NAME} ${APP_VERSION}`)}
                      style={styles.footerBrand}
                    >
                      <AppLogoBadge size={24} theme={theme} hc={hc} />
                      <Text style={{ color: hc ? theme.text : theme.textMuted, fontSize: fs(12), fontWeight: '600' }}>
                        {APP_NAME} {APP_VERSION} · {L('Reklamsız · Açık kaynak','Ad-free · Open source')}
                      </Text>
                    </Tap>
                  </>
                )}
              </ScrollView>
            </Animated.View>
          </View>

          <Toast bottom={bottomBarPadding + 8} muted={sheetOpen} />

          {/* ---------- Seçici ---------- */}
          <Sheet visible={!!activePicker} onClose={() => setPicker(null)} title={shownPicker?.title ?? ''} subtitle={shownPicker?.subtitle}>
            {shownPicker ? (
              <>
                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }, !hc && SHADOW_SOFT]}>
                  {shownPicker.options.map((o, i) => (
                    <OptionRow key={o.id} option={o} selected={String(o.id) === String(shownPicker.selected)} onPress={choose} last={i === shownPicker.options.length - 1} />
                  ))}
                </View>
                {shownPicker.footer ? (
                  <View style={[styles.infoNote, { backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.08), borderColor: hc ? theme.text : alpha(theme.primary, 0.2) }]}>
                    <Ionicons name="information-circle-outline" size={18} color={theme.primary} style={{ marginTop: 1 }} />
                    <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), flex: 1 }}>{shownPicker.footer}</Text>
                  </View>
                ) : null}
              </>
            ) : null}
          </Sheet>

          {/* ---------- 1. Bağımsız Alan: Tema ve Vurgu Rengi ---------- */}
          <Sheet visible={themeModal} onClose={() => setThemeModal(false)} title={L('Tema ve vurgu rengi','Theme & accent color')} subtitle={L('Uygulamanın renk paletini ve temasını seçin','Choose the app color palette and theme')}>
            <View style={{ marginBottom: 18 }}>
              <TabBar tabs={THEME_TABS.map((t)=>({ ...t, label: ((language||'tr')==='en'&&(t.labelEn||t.label))?(t.labelEn):t.label }))} value={themeTab} onChange={setThemeTab} />
            </View>

            {themeTab === 'theme' ? (
              <View>
                <View style={{ marginBottom: 10 }}>
                  <ThemeLivePreview item={selectedThemeMode} currentTheme={theme} accentName={accentName} locationText={locationLabel === L('Seçilmedi','Not selected') ? L('Konum seçilmedi','Location not selected') : locationLabel} />
                </View>
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), fontWeight: '700', marginBottom: 18 }}>
                  {L('Aktif tema', 'Active theme')}: {((language || 'tr') === 'en' && (selectedThemeMode.nameEn || selectedThemeMode.labelEn)) ? (selectedThemeMode.nameEn || selectedThemeMode.labelEn) : selectedThemeMode.name} · {L('Vurgu rengi', 'Accent color')}: {accentName}
                </Text>
                {themeSections.map((sec) => (
                  <View key={sec.key} style={{ marginBottom: 22 }}>
                    <Label>{sec.title} ({sec.list.length})</Label>
                    <ThemeGrid items={sec.list} themeMode={themeMode} onSelect={onThemeSelect} />
                  </View>
                ))}
                <View style={[styles.infoNote, { backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.08), borderColor: hc ? theme.text : alpha(theme.primary, 0.2), marginTop: 0 }]}>
                  <Ionicons name="information-circle-outline" size={18} color={theme.primary} />
                  <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), flex: 1 }}>
                    {L('Her tema tüm vurgu renkleriyle çalışır. Rengi “Vurgu rengi” sekmesinden seçin.','Every theme works with all accent colors. Pick a color from the “Accent color” tab.')}
                  </Text>
                </View>
              </View>
            ) : (
              <View>
                <View style={{ marginBottom: 22 }}>
                  <ThemeLivePreview item={selectedThemeMode} currentTheme={theme} accentName={accentName} locationText={locationLabel === L('Seçilmedi','Not selected') ? L('Konum seçilmedi','Location not selected') : locationLabel} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 22 }}>
                  <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="checkmark" size={26} color={onPrimaryColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: hc ? theme.text : dim, fontSize: fs(11), fontWeight: '800', letterSpacing: 0.4 }}>{L('AKTİF VURGU RENGİ', 'ACTIVE ACCENT COLOR')}</Text>
                    <Text style={{ color: theme.text, fontSize: fs(18), fontWeight: '800', letterSpacing: -0.4, marginTop: 2 }}>{accentName}</Text>
                    <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), marginTop: 2 }}>{L(`Aktif tema: ${((language || 'tr') === 'en' && (selectedThemeMode.nameEn || selectedThemeMode.labelEn)) ? (selectedThemeMode.nameEn || selectedThemeMode.labelEn) : selectedThemeMode.name} · Bu temayla uyumlu ${totalAllowedAccents} renk`, `Active theme: ${((language || 'tr') === 'en' && (selectedThemeMode.nameEn || selectedThemeMode.labelEn)) ? (selectedThemeMode.nameEn || selectedThemeMode.labelEn) : selectedThemeMode.name} · ${totalAllowedAccents} colors compatible with this theme`)}</Text>
                  </View>
                </View>
                {visibleAccentGroups.map((group) => (
                  <View key={group.name} style={{ marginBottom: 20 }}>
                    <Label>{((language || 'tr') === 'en' && group.nameEn) ? group.nameEn : group.name}</Label>
                    <View style={styles.swatchWrap}>
                      {group.ids.map((id) => {
                        const color = ACCENT_COLORS[id];
                        if (!color) return null;
                        const sel = accentColor === id;
                        return (
                          <Tap
                            key={id}
                            onPress={() => handleAccentSelect(id)}
                            role="radio"
                            state={{ selected: sel, checked: sel }}
                            label={`${((language||'tr')==='en'&&(color.nameEn||null))?(color.nameEn):color.name}${sel ? L('. Seçili','. Selected') : ''}`}
                            pressedStyle={{ opacity: 0.85, transform: [{ scale: 0.94 }] }}
                            style={[styles.swatchRing, { borderColor: sel ? theme.text : 'transparent' }]}
                          >
                            <View style={[styles.swatch, { backgroundColor: color.primary }]}>
                              {sel ? <Ionicons name="checkmark" size={22} color={luminance(color.primary) > 0.62 ? '#000000' : '#FFFFFF'} /> : null}
                            </View>
                          </Tap>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </Sheet>

          {/* ---------- 2. Bağımsız Alan: Alt Menü Stili ---------- */}
          <Sheet visible={navbarModal} onClose={() => setNavbarModal(false)} title={L('Alt menü stili','Bottom menu style')} subtitle={L('Alttaki gezinme çubuğunun zeminini, yerleşimini ve görünümünü düzenleyin','Adjust the bottom bar surface, layout, and appearance')}>
            <View style={{ gap: 12 }}>
              <SegmentCard icon="color-palette-outline" title={L('Arka plan stili','Background style')} options={NAVBAR_SURFACE_OPTIONS} value={navbarSurface} onChange={handleNavbarSurfaceSelect} />
              <SegmentCard icon="apps-outline" title={L('Menü yerleşimi','Menu layout')} options={NAVBAR_LAYOUT_OPTIONS} value={navbarLayout} onChange={handleNavbarLayoutSelect} />
              <SegmentCard icon="grid-outline" title={L('Görünüm modu','View mode')} options={NAVBAR_CONTENT_OPTIONS} value={navbarContent} onChange={handleNavbarContentSelect} />
              <View style={[styles.infoNote, { backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.08), borderColor: hc ? theme.text : alpha(theme.primary, 0.2), marginTop: 4 }]}>
                <Ionicons name="information-circle-outline" size={18} color={theme.primary} />
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), flex: 1 }}>
                  {L('Değişiklikler alttaki gezinme çubuğuna anında uygulanır ve otomatik kaydedilir.','Changes apply to the bottom navigation bar immediately and are saved automatically.')}
                </Text>
              </View>
            </View>
          </Sheet>

          {/* ---------- 3. Bağımsız Alan: Vakitler Görünümü ---------- */}
          <Sheet visible={prayerViewModal} onClose={() => setPrayerViewModal(false)} title={L('Vakitler görünümü','Prayer times view')} subtitle={L('Günlük namaz vakitlerinin ana sayfada nasıl dizileceğini seçin','Choose how daily prayer times are arranged on the home screen')}>
            <View style={{ gap: 12 }}>
              <SegmentCard icon="grid-outline" title={L('Liste düzeni','List layout')} options={PRAYER_VIEW_OPTIONS} value={prayerViewStyle} onChange={handlePrayerViewSelect} />
              <View style={[styles.infoNote, { backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.08), borderColor: hc ? theme.text : alpha(theme.primary, 0.2), marginTop: 4 }]}>
                <Ionicons name="information-circle-outline" size={18} color={theme.primary} />
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), lineHeight: fs(18), flex: 1 }}>
                  {L('Izgara görünümü geniş kutucuklar sunar; kompakt şerit ise tek satırda tüm vakitleri görmenizi sağlar.','Grid view offers large tiles; compact strip shows all times in a single row.')}
                </Text>
              </View>
            </View>
          </Sheet>

          {/* ---------- Konum ---------- */}
          <Sheet visible={locationModal} onClose={() => setLocationModal(false)} title={L('Konum','Location')} subtitle={L('Namaz vakitleri seçtiğiniz yere göre hesaplanır','Prayer times are calculated based on the selected location')} scroll={false} tall>
            <TabBar
              tabs={LOCATION_TABS.map((t)=>({ ...t, label: ((language||'tr')==='en'&&(t.labelEn||t.label))?(t.labelEn):t.label }))}
              value={locationRegion}
              onChange={(id) => { setLocationRegion(id); setSelectedCityRef(null); setQuery(''); setSearch({ status: 'idle', results: [] }); }}
            />

            <Tap
              onPress={handleAutoGPS}
              disabled={detectingLocation}
              label={L('Mevcut konumumu kullan','Use my current location')}
              style={[styles.gpsBtn, { backgroundColor: theme.primary, minHeight: largeTouchTargets ? 58 : 54 }, !hc && SHADOW_SOFT]}
            >
              {detectingLocation ? <ActivityIndicator size="small" color={onPrimaryColor} /> : <Ionicons name="navigate" size={19} color={onPrimaryColor} />}
              <Text style={{ color: onPrimaryColor, fontSize: fs(15), fontWeight: '800', letterSpacing: -0.2 }}>
                {detectingLocation ? L('Yüksek doğrulukla aranıyor…','Searching with high accuracy…') : L('Mevcut konumumu kullan','Use my current location')}
              </Text>
            </Tap>
            <Text style={{ color: hc ? theme.text : theme.textMuted, fontSize: fs(11.5), lineHeight: fs(16), marginTop: 8, marginHorizontal: 6 }}>
              {L('En doğru sonuç için açık alanda deneyin. Arama 20 saniyeye kadar sürebilir.','For best accuracy, try in an open area. Search can take up to 20 seconds.')}
            </Text>

            {locationRegion === 'tr' && selectedCityRef ? (
              <Tap
                onPress={() => { setSelectedCityRef(null); setQuery(''); }}
                label={L('Tüm illere dön','Back to all cities')}
                style={[styles.cityBreadcrumb, { backgroundColor: alpha(theme.primary, 0.1), borderColor: hc ? theme.text : alpha(theme.primary, 0.25) }]}
              >
                <Ionicons name="arrow-back" size={16} color={theme.primary} />
                <Text style={{ color: theme.primary, fontSize: fs(13), fontWeight: '800', flex: 1 }}>{L(`${selectedCityRef.city} ilçeleri · Tüm illere dön`, `${selectedCityRef.city} districts · Back to all cities`)}</Text>
              </Tap>
            ) : null}

            <SearchField
              value={query}
              onChange={setQuery}
              placeholder={locationRegion === 'tr' ? (selectedCityRef ? L(`${selectedCityRef.city} içinde ilçe ara`, `Search district in ${selectedCityRef.city}`) : L('İl veya ilçe ara (örn. Gebze)','Search city or district (e.g. Gebze)')) : L('Şehir veya ülke ara (örn. Berlin)','Search city or country (e.g. Berlin)')}
              label={L('Konum ara','Search location')}
              autoCapitalize="words"
              style={{ marginVertical: 12 }}
            />

            <View style={styles.listHead}>
              <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), fontWeight: '700' }}>{locationListTitle}</Text>
              {locationListData.length > 0 ? (
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(12.5), fontWeight: '700', fontVariant: ['tabular-nums'] }}>{locationListData.length}</Text>
              ) : null}
            </View>
            <View style={[styles.card, { flex: 1, backgroundColor: theme.surface, borderColor: border, borderWidth: hc ? 2 : StyleSheet.hairlineWidth }]}>
              <FlatList
                data={locationListData}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                initialNumToRender={12}
                maxToRenderPerBatch={14}
                windowSize={5}
                removeClippedSubviews={!IS_WEB}
                renderItem={renderLocationItem}
                contentContainerStyle={{ flexGrow: 1 }}
                ListEmptyComponent={(
                  <View style={{ padding: 32, alignItems: 'center', gap: 12 }}>
                    {search.status === 'loading' ? (
                      <>
                        <ActivityIndicator color={theme.primary} />
                        <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5) }}>{L('Aranıyor…','Searching…')}</Text>
                      </>
                    ) : null}
                    {search.status === 'error' ? (
                      <>
                        <Ionicons name="cloud-offline-outline" size={34} color={hc ? theme.text : dim} />
                        <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), textAlign: 'center', lineHeight: fs(20) }}>{L('Arama yapılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.','Search failed. Check your internet connection and try again.')}</Text>
                        <Tap onPress={() => setRetryKey((k) => k + 1)} label={L('Tekrar dene','Try again')} style={[styles.ghostBtn, { borderColor: border, borderWidth: hc ? 2 : 1 }]}>
                          <Text style={{ color: theme.primary, fontWeight: '700', fontSize: fs(14) }}>{L('Tekrar dene','Try again')}</Text>
                        </Tap>
                      </>
                    ) : null}
                    {search.status === 'done' && locationListData.length === 0 ? (
                      <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), textAlign: 'center', lineHeight: fs(20) }}>{L(`"${query.trim()}" için sonuç bulunamadı.`, `No results for "${query.trim()}".`)}</Text>
                    ) : null}
                  </View>
                )}
              />
            </View>
          </Sheet>

          {/* ---------- Bilgi sayfaları ---------- */}
          <Sheet
            visible={!!info}
            onClose={() => setInfo(null)}
            title={((language||'tr')==='en' ? INFO_TITLES_EN : INFO_TITLES_TR)[shownInfo] ?? L('Bilgi','Info')}
            subtitle={shownInfo === 'credits' ? L('Bu uygulama açık kaynak servis ve verilerle çalışır.','This app uses open-source services and data.') : undefined}
          >
            {shownInfo === 'about' ? (
              <View>
                <AboutShowcase compact />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 18 }}>
                  {ABOUT_PILLARS.map((p) => (
                    <View
                      key={p.label}
                      style={{
                        flexDirection: 'row', alignItems: 'center', gap: 5,
                        paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999,
                        backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.1),
                        borderWidth: 1,
                        borderColor: hc ? theme.text : alpha(theme.primary, 0.25),
                      }}
                    >
                      <Ionicons name={p.icon} size={13} color={theme.primary} />
                      <Text style={{ color: theme.text, fontSize: fs(11.5), fontWeight: '700' }}>{L(p.label, p.labelEn)}</Text>
                    </View>
                  ))}
                </View>
                <View style={{ height: 20 }} />
                <Group title={L('Geliştirici ve bağlantılar','Developer & links')}>
                  <Row last={false} item={{ id: 'dev', type: 'info', icon: 'person-outline', label: L('Geliştirici','Developer'), desc: DEVELOPER_NAME, pigment: CAT_BY_ID.about.pigment }} />
                  <Row last={false} item={{ id: 'git', type: 'link', icon: 'logo-github', label: L('Kaynak kodu','Source code'), value: 'GitHub', plain: true, pigment: CAT_BY_ID.about.pigment, onPress: () => openLink(GITHUB_URL) }} />
                  <Row last item={{ id: 'mail', type: 'link', icon: 'mail-outline', label: L('İletişim','Contact'), value: 'krkyhsn@proton.me', plain: true, pigment: CAT_BY_ID.about.pigment, onPress: () => openLink(CONTACT_EMAIL) }} />
                </Group>
                <View style={[styles.infoNote, { backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.08), borderColor: hc ? theme.text : alpha(theme.primary, 0.2), marginTop: 0, alignItems: 'center' }]}>
                  <Ionicons name="shield-checkmark" size={22} color={theme.primary} />
                  <Text style={{ color: theme.text, fontSize: fs(13), lineHeight: fs(19), flex: 1 }}>{L('Hiçbir veri toplanmıyor. Tüm tercihleriniz yalnızca cihazınızda saklanır.','No data is collected. All your preferences are stored only on your device.')}</Text>
                </View>

                <View style={[styles.infoNote, { backgroundColor: hc ? theme.surfaceElevated : alpha(theme.primary, 0.08), borderColor: hc ? theme.text : alpha(theme.primary, 0.2), alignItems: 'center' }]}>
                  <Ionicons name="heart" size={22} color={theme.primary} />
                  <Text style={{ color: theme.text, fontSize: fs(13), lineHeight: fs(19), flex: 1 }}>
                    {L(
                      'Bu uygulama Allah rızası için geliştirildi ve ücretsiz sunuluyor. Sevabı tüm Müslümanlara olsun.',
                      'This app was developed for the sake of Allah and is offered free of charge. May its reward benefit all Muslims.',
                    )}
                  </Text>
                </View>
              </View>
            ) : null}
            {shownInfo === 'privacy' ? (
              <View>
                <Text style={{ color: theme.text, fontSize: fs(20), fontWeight: '800', letterSpacing: -0.5 }}>{L('Verileriniz sizde kalır','Your data stays with you')}</Text>
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(14), lineHeight: fs(21), marginTop: 8, marginBottom: 22 }}>
                  {L(`${APP_NAME}, kişisel verilerinizi toplamaz, saklamaz ve üçüncü taraflarla paylaşmaz.`, `${APP_NAME} does not collect, store, or share your personal data.`)}
                </Text>
                <Label>{L('Neler yapmıyoruz?','What we do not do')}</Label>
                <View style={{ marginBottom: 12 }}>
                  {((language||'tr')==='en'?PRIVACY_NOT_DOING_EN:PRIVACY_NOT_DOING_TR).map((t) => <Bullet key={t} icon="close-circle" color={ui.danger} text={t} />)}
                </View>
                <Label>{L('Verileriniz nerede?','Where is your data?')}</Label>
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(14), lineHeight: fs(21) }}>{L('Tüm tercihleriniz yalnızca cihazınızın yerel depolamasında tutulur.','All your preferences are stored only in your device\'s local storage.')}</Text>
              </View>
            ) : null}
            {shownInfo === 'changelog' ? (
              <View>
                {CHANGELOG_RELEASES.map((release, idx) => (
                  <View key={release.version} style={{ marginBottom: idx === CHANGELOG_RELEASES.length - 1 ? 0 : 24 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <View style={[styles.pill, { backgroundColor: hc ? theme.primary : alpha(theme.primary, 0.14) }]}>
                        <Text style={{ color: hc ? '#000000' : theme.primary, fontSize: fs(13), fontWeight: '800' }}>v{release.version}</Text>
                      </View>
                      <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), fontWeight: '700' }}>{((language||'tr')==='en' && release.titleEn) ? release.titleEn : release.title}</Text>
                    </View>
                    {(((language||'tr')==='en' ? release.itemsEn : release.items) || release.items).map((t) => <Bullet key={`${release.version}-${t}`} icon="checkmark-circle" color={ui.success} text={t} />)}
                  </View>
                ))}
              </View>
            ) : null}
            {shownInfo === 'credits' ? (
              <View>
                <Group>
                  {((language||'tr')==='en'?CREDITS_EN:CREDITS_TR).map((c, i, arr) => (
                    <Row key={c.name} last={i === arr.length - 1} item={{ id: c.name, type: 'info', icon: 'heart-outline', label: c.name, desc: c.desc, pigment: CAT_BY_ID.about.pigment }} />
                  ))}
                </Group>
                <Text style={{ color: hc ? theme.text : dim, fontSize: fs(13.5), lineHeight: fs(20), textAlign: 'center', marginTop: 4 }}>
                  {L('Bu uygulamanın gelişimine katkıda bulunan herkese, özellikle kaynak veri sağlayıcılarına teşekkür ederiz.','Thanks to everyone who contributed to this app, especially the data providers.')}
                </Text>
              </View>
            ) : null}
          </Sheet>

          {/* ---------- Geri bildirim ---------- */}
          <Sheet
            visible={feedbackOpen}
            onClose={() => setFeedbackOpen(false)}
            title={L('Geri bildirim', 'Feedback')}
            subtitle={L('Düşüncelerinizi ve önerilerinizi paylaşın', 'Share your thoughts and suggestions')}
          >
            <View>
              <Text style={{ color: theme.text, fontSize: fs(13), fontWeight: '800', marginBottom: 8 }}>
                {L('Kategori', 'Category')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                {FEEDBACK_CATEGORIES.map((c) => {
                  const active = feedbackCat === c.id;
                  return (
                    <Tap
                      key={c.id}
                      onPress={() => { hapticImpact('light'); setFeedbackCat(c.id); }}
                      role="radio"
                      state={{ selected: active, checked: active }}
                      label={L(c.label, c.labelEn)}
                      style={{
                        flexDirection: 'row', alignItems: 'center', gap: 5,
                        paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999,
                        borderWidth: hc ? 2 : 1,
                        backgroundColor: active ? theme.primary : (hc ? theme.surface : alpha(theme.primary, 0.07)),
                        borderColor: active ? theme.primary : (hc ? theme.text : alpha(theme.primary, 0.3)),
                      }}
                    >
                      <Ionicons name={c.icon} size={14} color={active ? (hc ? '#000' : '#FFF') : theme.primary} />
                      <Text style={{ color: active ? (hc ? '#000' : '#FFF') : theme.text, fontSize: fs(12), fontWeight: '700' }}>
                        {L(c.label, c.labelEn)}
                      </Text>
                    </Tap>
                  );
                })}
              </View>

              <Text style={{ color: theme.text, fontSize: fs(13), fontWeight: '800', marginBottom: 8 }}>
                {L('Mesajınız', 'Your message')}
              </Text>
              <TextInput
                value={feedbackText}
                onChangeText={setFeedbackText}
                placeholder={L('Düşüncelerinizi, karşılaştığınız sorunu veya önerinizi yazın…', 'Write your thoughts, the issue you faced, or your suggestion…')}
                placeholderTextColor={hc ? theme.text : theme.textMuted}
                multiline
                textAlignVertical="top"
                style={{
                  minHeight: 110,
                  borderRadius: 14,
                  borderWidth: hc ? 2 : 1,
                  borderColor: hc ? theme.text : border,
                  backgroundColor: theme.surface,
                  color: theme.text,
                  padding: 12,
                  fontSize: fs(14),
                  lineHeight: fs(20),
                }}
              />

              <Text style={{ color: theme.text, fontSize: fs(13), fontWeight: '800', marginTop: 14, marginBottom: 8 }}>
                {L('E-posta (zorunlu)', 'Email (required)')}
              </Text>
              <TextInput
                value={feedbackEmail}
                onChangeText={setFeedbackEmail}
                placeholder={L('Yanıt verebilmemiz için e-posta adresiniz', 'Your email so we can reply')}
                placeholderTextColor={hc ? theme.text : theme.textMuted}
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                keyboardType="email-address"
                style={{
                  borderRadius: 14,
                  borderWidth: hc ? 2 : 1,
                  borderColor: feedbackEmail.trim() && !feedbackEmailValid
                    ? ui.danger
                    : (hc ? theme.text : border),
                  backgroundColor: theme.surface,
                  color: theme.text,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  fontSize: fs(14),
                }}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
                <Ionicons
                  name={feedbackEmail.trim() && !feedbackEmailValid ? 'alert-circle-outline' : 'mail-outline'}
                  size={12}
                  color={feedbackEmail.trim() && !feedbackEmailValid ? ui.danger : theme.textMuted}
                />
                <Text style={{
                  color: feedbackEmail.trim() && !feedbackEmailValid ? ui.danger : theme.textMuted,
                  fontSize: fs(11.5),
                  flex: 1,
                }}>
                  {feedbackEmail.trim() && !feedbackEmailValid
                    ? L('Geçerli bir e-posta adresi girin.', 'Enter a valid email address.')
                    : L('Size geri dönebilmemiz için e-posta zorunludur.', 'Email is required so we can get back to you.')}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
                <Ionicons name="information-circle-outline" size={14} color={theme.textMuted} />
                <Text style={{ color: theme.textMuted, fontSize: fs(11.5), flex: 1 }}>
                  {L(`Mesajla birlikte ${APP_NAME} v${APP_VERSION}, platform ve dil bilgisi iletilir.`, `${APP_NAME} v${APP_VERSION}, platform and language are sent with your message.`)}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
                <Tap
                  onPress={handleSendFeedback}
                  disabled={!canSendFeedback}
                  role="button"
                  label={L('E-posta ile gönder', 'Send via email')}
                  style={{
                    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                    paddingVertical: 12, borderRadius: 12,
                    backgroundColor: theme.primary,
                    opacity: canSendFeedback ? 1 : 0.45,
                  }}
                >
                  <Ionicons name="mail-outline" size={16} color={hc ? '#000' : '#FFF'} />
                  <Text style={{ color: hc ? '#000' : '#FFF', fontSize: fs(13.5), fontWeight: '800' }}>
                    {L('E-posta ile gönder', 'Send via email')}
                  </Text>
                </Tap>
                <Tap
                  onPress={handleCopyFeedback}
                  role="button"
                  label={L('Kopyala', 'Copy')}
                  style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                    paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12,
                    backgroundColor: theme.surface,
                    borderWidth: hc ? 2 : 1,
                    borderColor: hc ? theme.text : border,
                  }}
                >
                  <Ionicons name="copy-outline" size={15} color={theme.text} />
                  <Text style={{ color: theme.text, fontSize: fs(13), fontWeight: '700' }}>{L('Kopyala', 'Copy')}</Text>
                </Tap>
              </View>
            </View>
          </Sheet>
        </SafeAreaView>
      </ToastContext.Provider>
    </UI.Provider>
  );
}

/* ================================================================
   Stiller
   ================================================================ */
const styles = StyleSheet.create({
  container: { flex: 1 },
  shell: { flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 4 },
  circleBtn: { alignItems: 'center', justifyContent: 'center' },

  // Anahtar
  switchTrack: { width: SW_W, height: SW_H, borderRadius: SW_H / 2, padding: SW_PAD, justifyContent: 'center' },
  switchThumb: { width: SW_D, height: SW_D, borderRadius: SW_D / 2, alignItems: 'center', justifyContent: 'center' },

  // Toast
  toastWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 999 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 8, paddingRight: 16, paddingVertical: 8, borderRadius: 24 },
  toastDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  // Sheet
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: { width: '100%', maxWidth: 680, alignSelf: 'center', maxHeight: '92%', borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingHorizontal: 22, paddingTop: 12 },
  sheetHandle: { width: 42, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 16 },
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },

  // Sekmeler
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabScroll: { flexGrow: 0 },
  tabScrollContent: { gap: 8, paddingRight: 4 },
  tab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22 },

  searchField: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, borderRadius: 28 },

  // Grup ve satır
  group: { marginBottom: 24 },
  card: { borderRadius: 28, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, minHeight: 68 },
  rowBig: { paddingVertical: 20, minHeight: 84 },
  rowText: { flex: 1, paddingRight: 10 },
  valueChip: { alignSelf: 'flex-start', maxWidth: '100%', marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  divider: { position: 'absolute', right: 16, bottom: 0, height: StyleSheet.hairlineWidth },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },

  // Ana sayfa
  hero: { borderRadius: 36, padding: 24, marginBottom: 14, overflow: 'hidden' },
  heroChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 },
  heroChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderRadius: 22, flexShrink: 1 },
  sizeStrip: { borderRadius: 28, padding: 18, marginBottom: 14 },
  sizeRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  sizePill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderRadius: 18 },
  hubGrid: { gap: 12 },
  hubGridRow: { flexDirection: 'row', gap: 12 },
  hubCard: { borderRadius: 28, padding: 16, overflow: 'hidden', justifyContent: 'space-between' },
  hubCardWide: { justifyContent: 'center' },
  hubWideRow: { flexDirection: 'row', alignItems: 'center' },
  hubTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  hubBottom: { marginTop: 'auto' },
  hubArrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dotsRow: { flexDirection: 'row', marginBottom: 8 },
  accentDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 2 },
  statusInlineRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  statusInlineItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  regaipPill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9, marginBottom: 7 },
  footerBrand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 28, paddingVertical: 6 },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  ghostBtn: { marginTop: 18, minHeight: 48, paddingHorizontal: 22, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },

  // Kategori sayfası
  banner: { borderRadius: 32, padding: 22, overflow: 'hidden' },
  permCard: { borderRadius: 28, padding: 18, marginBottom: 14 },
  permStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, marginTop: 16 },
  permBtn: { marginTop: 14, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },

  // Hakkında vitrin
  aboutShowcase: { alignItems: 'center', paddingHorizontal: 24, borderRadius: 34, overflow: 'hidden' },
  aboutLogoFrame: { width: 92, height: 92, borderRadius: 28, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  aboutVersionPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14, borderWidth: 1, marginTop: 10 },
  aboutPillarsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 18 },
  aboutPillarChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },

  // Erişilebilirlik
  presetRow: { flexDirection: 'row', gap: 10 },
  presetTile: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 16, borderRadius: 24 },
  livePreviewCard: { borderRadius: 28, padding: 18 },
  livePreviewRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12, borderTopWidth: StyleSheet.hairlineWidth },
  livePreviewBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, minWidth: 64, alignItems: 'center', justifyContent: 'center' },

  // Tema
  themeLiveWrap: { borderRadius: 28, padding: 16 },
  themeLiveMockup: { borderRadius: 20, overflow: 'hidden' },
  themeLivePrayerCard: { marginHorizontal: 14, marginTop: 12, marginBottom: 14, borderRadius: 16, padding: 14 },
  themeLiveTimeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  themeLiveProgress: { height: 5, borderRadius: 3, marginTop: 12, overflow: 'hidden' },
  themeLiveProgressFill: { height: 5, borderRadius: 3 },
  themeCard: { borderRadius: 24, overflow: 'hidden', padding: 10 },
  themePreviewMockup: { width: '100%', height: 128, borderRadius: 16, overflow: 'hidden', padding: 8, marginBottom: 10 },
  themePreviewTopBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 5, borderRadius: 8, gap: 6 },
  themePreviewAccentDot: { width: 8, height: 8, borderRadius: 4 },
  themePreviewLine: { borderRadius: 2 },
  themePreviewPrayerCard: { marginHorizontal: 4, marginTop: 8, borderRadius: 10, padding: 8 },
  themePreviewMiniBar: { height: 3, borderRadius: 2, marginTop: 6, overflow: 'hidden' },
  themePreviewMiniBarFill: { height: 3, borderRadius: 2 },
  themePreviewAccentBar: { height: 6, borderRadius: 3, marginTop: 8, marginHorizontal: 4 },
  themeDynamicHalf: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  themeCardMeta: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, paddingBottom: 2, gap: 6 },
  themeCardCheck: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  themeSelectedBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  swatchWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatchRing: { padding: 3, borderRadius: 30, borderWidth: 2.5 },
  swatch: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  segCard: { borderRadius: 28, padding: 16, gap: 14 },
  segRow: { flexDirection: 'row', gap: 8 },
  segTile: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, paddingVertical: 10, borderRadius: 20 },

  // Konum
  gpsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 28, paddingHorizontal: 20 },
  cityBreadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20, borderWidth: 1, marginTop: 12 },
  listHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, marginHorizontal: 6 },

  // Bilgi
  infoNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 20, borderWidth: 1, marginTop: 16 },
});