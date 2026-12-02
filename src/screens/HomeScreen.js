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
import { RADIUS, SPACING, softShadow } from '../theme/ui';
import { useBottomNavReserve } from '../hooks/useBottomNavReserve';
import { useReducedMotion as useReduceMotion } from '../hooks/useMotion';
import { EASE, MOTION } from '../theme/motion';
import {
  preloadHomeData, getActiveVakitSlot,
} from '../services/homePreloader';
import {
  schedulePrayerNotifications, isNotificationsAvailable,
} from '../services/prayerNotifications';
import VakitContentCard from '../components/VakitContentCard';
import { getVakitBaslik } from '../data/vakitContent';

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
// Web'de içerideki paylaş/yenile düğmeleriyle iç içe <button> oluşmasın.
const HeroSurface = IS_WEB ? View : PressableScale;

/** Tema hex renklerinden web/native için güvenli rgba üretir. */
const withAlpha = (color, alpha) => {
  const hex = String(color || '').replace('#', '').trim();
  const full = hex.length === 3
    ? hex.split('').map((char) => char + char).join('')
    : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(255, 255, 255, ${alpha})`;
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

const getCalculationLabel = (method, source) => {
  if (source === 'aladhan') return CALCULATION_SHORT_LABELS[Number(method)] || 'Aladhan';
  if (source === 'diyanet' || Number(method) === 13) return 'Diyanet';
  return CALCULATION_SHORT_LABELS[Number(method)] || 'Diyanet';
};

const FOCUS_RING = {
  outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, outlineColor: '#3B82F6',
};

const STICKY_BAR_HEIGHT = 56;

const TouchableOpacity = memo(forwardRef(function TouchableOpacity({
  activeOpacity = 0.7, style, disabled, hitSlop, children, ...rest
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
  { id: 'imsak',   name: 'İmsak',   icon: 'weather-night',         isSunrise: false },
  { id: 'sunrise', name: 'Güneş',   icon: 'weather-sunset-up',     isSunrise: true  },
  { id: 'dhuhr',   name: 'Öğle',    icon: 'weather-sunny',         isSunrise: false },
  { id: 'asr',     name: 'İkindi',  icon: 'weather-partly-cloudy', isSunrise: false },
  { id: 'maghrib', name: 'Akşam',   icon: 'weather-sunset-down',   isSunrise: false },
  { id: 'isha',    name: 'Yatsı',   icon: 'weather-night',         isSunrise: false },
];

const IMSAK_CONFIG = PRAYER_CONFIG.find((p) => p.id === 'imsak');

const QUICK_ACTIONS = [
  { key: 'qibla',    icon: 'compass-outline',      label: 'Kıble',   prop: 'onOpenQibla'    },
  { key: 'zikir',    icon: 'finger-print-outline', label: 'Zikir',   prop: 'onOpenZikir'    },
  { key: 'dualar',   icon: 'heart-outline',        label: 'Dualar',  prop: 'onOpenDua'      },
  { key: 'calendar', icon: 'calendar-outline',     label: 'Takvim',  prop: 'onOpenCalendar' },
];

const APPROACHING_MINUTES = 15;

const SHADOW_SM = Platform.select({
  web: { boxShadow: '0 4px 14px rgba(0,0,0,0.05)' },
  default: { shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
});
const SHADOW_LG = Platform.select({
  web: { boxShadow: '0 12px 28px rgba(0,0,0,0.12)' },
  default: { shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 9 },
});

const pad = (v) => String(v).padStart(2, '0');

const toTurkishUpper = (str) =>
  String(str ?? '').toLocaleUpperCase('tr-TR');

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
    return r === 0 ? `${h} saat` : `${h} saat ${r} dk`;
  }
  if (total <= 1) return '1 dakikadan az';
  return `${total} dakika`;
};

const formatMinutesShort = (minutes) => {
  const total = Math.max(0, Math.ceil(minutes));
  if (total >= 60) {
    const h = Math.floor(total / 60), r = total % 60;
    return r === 0 ? `${h} sa` : `${h} sa ${r} dk`;
  }
  return `${total} dk`;
};

const formatBigDuration = (minutes) => {
  const total = Math.max(0, Math.ceil(minutes));
  if (total <= 1) return '<1 dk';
  if (total >= 60) {
    const h = Math.floor(total / 60), r = total % 60;
    return r === 0 ? `${h} sa` : `${h} sa ${r} dk`;
  }
  return `${total} dk`;
};

const formatClock = (d) =>
  d ? d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '--:--';

const KERAHA_LOOKAHEAD_MINUTES = 60;

const KERAHA_WINDOWS = [
  {
    key: 'sunrise', prayerId: 'sunrise', duration: 45,
    title: 'Güneş doğuşu kerahatı',
    reason: 'Güneş doğuşu çevresinde nafile namaz kılmak mekruhtur; bu süreçte nafileye ara veriniz.',
    icon: 'weather-sunrise',
  },
  {
    key: 'zeval', prayerId: 'dhuhr', offsetMinutes: -15, duration: 10,
    title: 'Zeval kerahatı',
    reason: 'Zeval vakti çevresinde namaz kılmak mekruhtur; öğle ezanını bekleyiniz.',
    icon: 'weather-sunny',
  },
  {
    key: 'maghrib', prayerId: 'maghrib', duration: 45,
    title: 'Güneş batışı kerahatı',
    reason: 'Güneş batışı çevresinde nafile namaz kılmak mekruhtur; akşam ezanını bekleyiniz.',
    icon: 'weather-sunset',
  },
];

const dateLabel = (d) =>
  d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });

const getGreeting = (now) => {
  const h = now.getHours();
  if (h >= 5 && h < 11) return 'Hayırlı Sabahlar';
  if (h >= 11 && h < 17) return 'Hayırlı Günler';
  if (h >= 17 && h < 20) return 'Hayırlı Akşamlar';
  return 'Hayırlı Geceler';
};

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
      name: IMSAK_CONFIG.name,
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
  // Kart yalnızca kerahat başlamadan önceki son 60 dakikada ve kerahat sürerken görünür.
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
      title: w.title,
      reason: w.reason,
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

  // Aktif kerahat penceresi: şu an zaman içinde başlayan ve bitmemişse aktif
  const active = windows.find((w) => now >= w.start && now < w.end);
  if (active) return decorate(active, 'active');

  // Kerahat bitti (now >= w.end) - remainingMinutes'ını 0 yap, upcoming'yi kontrol et
  const upcoming = windows.find((w) => {
    // Sadece henüz başlamayan, 60 dakika içinde başlayan pencereler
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
      name,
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
      translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
    }],
  }));
}

const Reveal = memo(function Reveal({ animStyle, children, style }) {
  return (
    <Animated.View style={[style, animStyle]}>
      {children}
    </Animated.View>
  );
});

const Section = memo(function Section({
  title, subtitle, rightAction, theme, fontScale, children, style, icon, highContrast,
}) {
  return (
    <View style={[styles.section, style]}>
      {(title || rightAction) ? (
        <View style={styles.sectionHeading}>
          <View style={styles.sectionTitleRow}>
            {icon ? (
              <View style={[styles.sectionIconBox, {
                backgroundColor: highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`),
                borderWidth: highContrast ? 2 : 1,
                borderColor: highContrast ? '#FFFFFF' : `${theme.primary}33`,
              }]}>
                <MaterialCommunityIcons name={icon} size={16} color={theme.primary} />
              </View>
            ) : null}
            <View style={{ flex: 1, minWidth: 0 }}>
              {title ? (
                <Text
                  accessibilityRole="header"
                  style={[styles.sectionTitle, {
                    color: theme.text,
                    fontSize: 17 * fontScale,
                    fontWeight: '900',
                  }]}
                >
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text
                  style={{
                    color: theme.textDim, fontSize: 12 * fontScale,
                    marginTop: 2,
                    fontWeight: highContrast ? '700' : '500',
                    lineHeight: 16 * fontScale,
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
      ) : null}
      {children}
    </View>
  );
});

const IslamicDecor = memo(function IslamicDecor({ color }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <MaterialCommunityIcons
        name="star-crescent"
        size={260}
        color={color}
        style={{ position: 'absolute', right: -70, top: -50, opacity: 0.05, transform: [{ rotate: '20deg' }] }}
      />
      <MaterialCommunityIcons
        name="moon-waning-crescent"
        size={150}
        color={color}
        style={{ position: 'absolute', left: -35, bottom: -25, opacity: 0.05, transform: [{ rotate: '-20deg' }] }}
      />
    </View>
  );
});

const AnimatedDot = memo(function AnimatedDot({ delay, theme }) {
  const [a] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(a, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      Animated.timing(a, { toValue: 0, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [a, delay]);
  return (
    <Animated.View style={{
      width: 8, height: 8, borderRadius: 4, backgroundColor: theme.primary,
      marginHorizontal: 4,
      opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }),
      transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.15] }) }],
    }} />
  );
});

const RotatingOrnament = memo(function RotatingOrnament({ color }) {
  const [rot] = useState(() => new Animated.Value(0));
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const loop = Animated.loop(Animated.timing(rot, {
      toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: USE_NATIVE,
    }));
    loop.start();
    return () => loop.stop();
  }, [rot, reduce]);

  const rotate = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: 200, height: 200, borderRadius: 100,
        borderWidth: 1, borderColor: color, opacity: 0.08,
        transform: [{ rotate }],
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      <View style={{
        width: 160, height: 160, borderRadius: 80,
        borderWidth: 1, borderColor: color,
      }} />
      <MaterialCommunityIcons
        name="star-four-points-outline"
        size={22}
        color={color}
        style={{ position: 'absolute', top: 6 }}
      />
    </Animated.View>
  );
});

const LoadingScreen = memo(function LoadingScreen({ theme, subtitle, highContrast }) {
  const [fade] = useState(() => new Animated.Value(0));
  const isDark = theme.mode === 'dark' || theme.mode === 'oled' || highContrast;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE,
    }).start();
  }, [fade]);

  return (
    <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Animated.View style={{
        alignItems: 'center', paddingHorizontal: 32, opacity: fade,
        transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
      }}>
        <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
          <RotatingOrnament color={theme.primary} />
          <View style={[styles.loadingBadge, {
            backgroundColor: highContrast ? '#000000' : (theme.primaryGlow || theme.surfaceElevated),
            borderColor: theme.border,
            borderWidth: highContrast ? 2 : 1,
            shadowColor: theme.primary, ...SHADOW_LG,
          }]}>
            <MaterialCommunityIcons name="star-crescent" size={42} color={theme.primary} />
          </View>
        </View>
        <Text
          accessibilityLabel="Bismillâhirrahmânirrahîm"
          style={[styles.bismillah, { color: theme.primary, fontWeight: highContrast ? '900' : '600' }]}
        >
          بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </Text>
        <Text style={[styles.loadingSubtitle, { color: theme.textDim, fontWeight: highContrast ? '700' : '500' }]}>
          Rahman ve Rahîm olan{'\n'}Allah’ın adıyla
        </Text>
        <View style={[styles.loadingDivider, { backgroundColor: theme.border }]} />
        <View style={{ flexDirection: 'row' }}>
          <AnimatedDot delay={0} theme={theme} />
          <AnimatedDot delay={180} theme={theme} />
          <AnimatedDot delay={360} theme={theme} />
        </View>
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.loadingStatus, { color: theme.textMuted, fontWeight: highContrast ? '900' : '600' }]}
        >
          {subtitle || 'Hazırlanıyor…'}
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
});

const CountdownSegment = memo(function CountdownSegment({
  value, label, fontSize, theme, active, highContrast,
}) {
  return (
    <View style={styles.countdownBlock}>
      <View style={[
        styles.countdownPill,
        {
          borderRadius: RADIUS.md,
          borderColor: active ? (highContrast ? '#FFFF00' : `${theme.primary}77`) : theme.border,
          borderWidth: highContrast ? 2 : 1,
          backgroundColor: active
            ? (highContrast ? '#000000' : `${theme.primary}18`)
            : theme.surfaceElevated,
        },
      ]}>
        <Text style={[
          styles.countdownValue,
          {
            fontSize,
            color: active ? theme.primary : theme.text,
            fontWeight: '900',
          },
        ]}>
          {value}
        </Text>
      </View>
      <Text style={[
        styles.countdownLabel,
        { color: theme.textDim, fontWeight: highContrast ? '900' : '800' },
      ]}>
        {label}
      </Text>
    </View>
  );
});

const SegmentedCountdown = memo(function SegmentedCountdown({
  targetDate, fontScale, compact, theme, highContrast,
}) {
  const homeActive = useContext(ActiveContext);
  const live = useSecondClock(homeActive && !!targetDate);
  const diff = targetDate ? Math.max(0, targetDate.getTime() - live.getTime()) : 0;
  const total = Math.floor(diff / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const valueSize = (compact ? 20 : 24) * fontScale;
  const lastHour = targetDate && diff > 0 && diff < 60 * 60 * 1000;

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel={
        targetDate
          ? `Kalan süre ${pad(h)} saat ${pad(m)} dakika ${pad(s)} saniye`
          : 'Kalan süre hesaplanıyor'
      }
      style={styles.countdownRow}
    >
      <CountdownSegment value={targetDate ? pad(h) : '--'} label="saat" fontSize={valueSize} theme={theme} highContrast={highContrast} />
      <Text style={[styles.countdownSep, { fontSize: valueSize * 0.85, color: theme.primary, fontWeight: highContrast ? '900' : '800' }]}>:</Text>
      <CountdownSegment value={targetDate ? pad(m) : '--'} label="dk" fontSize={valueSize} theme={theme} active={lastHour} highContrast={highContrast} />
      <Text style={[styles.countdownSep, { fontSize: valueSize * 0.85, color: theme.primary, fontWeight: highContrast ? '900' : '800' }]}>:</Text>
      <CountdownSegment value={targetDate ? pad(s) : '--'} label="sn" fontSize={valueSize} theme={theme} active={lastHour} highContrast={highContrast} />
    </View>
  );
});

const HeroPulse = memo(function HeroPulse({ color }) {
  const [pulse] = useState(() => new Animated.Value(0));
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      Animated.timing(pulse, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse, reduce]);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', top: -80, right: -80, width: 300, height: 300,
      borderRadius: 150, backgroundColor: color,
      opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.03, 0.08] }),
    }} />
  );
});

const NextPrayerIcon = memo(function NextPrayerIcon({
  icon, approaching, theme, size, containerSize, highContrast,
}) {
  const reduce = useReduceMotion();
  const [pulse, setPulse] = useState(reduce ? 0 : new Animated.Value(0));
  // When reduceMotion is enabled, skip animation loop entirely
  useEffect(() => {
    if (reduce || !approaching) {
      setPulse(0);
      return;
    }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: USE_NATIVE }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [approaching, pulse, reduce]);

  return (
    <Animated.View style={[
      styles.heroIcon,
      {
        backgroundColor: highContrast ? '#000000' : `${theme.primary}15`,
        borderColor: approaching
          ? (highContrast ? '#FFFF00' : `${theme.primary}77`)
          : (highContrast ? '#FFFFFF' : `${theme.primary}33`),
        borderWidth: highContrast ? 2 : 1,
        width: containerSize, height: containerSize,
        borderRadius: containerSize * 0.32,
        transform: [{
          scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }),
        }],
      },
    ]}>
      <MaterialCommunityIcons name={icon || 'star-crescent'} size={size} color={theme.primary} />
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
      style={[styles.progressTrack, { backgroundColor: theme.border }]}
    >
      <View style={[styles.progressFill, { width: `${ratio * 100}%`, backgroundColor: theme.primary }]} />
    </View>
  );
});

/* ================================================================
   BASİT MOD HERO KARTI
   ================================================================ */
const SimpleHero = memo(function SimpleHero({
  theme, fontScale, formattedDate, nextPrayer, now, isOffline,
  refreshing, onRefresh, onShare, onLongPress, highContrast, kerahatInfo,
}) {
  const minutesLeft = nextPrayer?.date
    ? Math.max(0, (nextPrayer.date.getTime() - now.getTime()) / 60000)
    : null;
  const isApproaching = minutesLeft !== null && minutesLeft > 0 && minutesLeft < APPROACHING_MINUTES;
  const statusLabel = kerahatInfo
    ? (kerahatInfo.status === 'active' ? 'Kerahat vakti' : 'Kerahat yaklaşıyor')
    : 'Vakitler güncel';
  const statusIcon = kerahatInfo ? 'alert-circle-outline' : 'checkmark-circle-outline';
  const heroSurfaceProps = IS_WEB ? {} : {
    onPress: onLongPress,
    onLongPress,
    haptic: 'light',
    accessibilityRole: 'button',
    accessibilityLabel: nextPrayer
      ? `Sıradaki namaz ${nextPrayer.name}, saat ${nextPrayer.time}, ${formatMinutes(minutesLeft)} kaldı`
      : 'Vakit bilgisi',
  };

  return (
    <HeroSurface
      {...heroSurfaceProps}
      style={[
        styles.simpleHero,
        {
          backgroundColor: theme.surface,
          borderColor: isApproaching ? theme.primary : theme.border,
          borderWidth: highContrast || isApproaching ? 2 : 1,
        },
        SHADOW_SM,
        { shadowColor: highContrast ? '#FFFFFF' : theme.text },
      ]}
    >
      <View style={styles.simpleHeroTop}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, minWidth: 0 }}>
          <MaterialCommunityIcons
            name={nextPrayer?.icon || 'star-crescent'}
            size={18 * fontScale}
            color={theme.primary}
          />
          <Text
            numberOfLines={1}
            style={[styles.simpleHeroEyebrow, {
              color: theme.primary,
              fontSize: 12 * fontScale,
              flexShrink: 1,
              minWidth: 0,
            }]}
          >
            {nextPrayer?.tomorrow ? 'YARIN SIRADAKİ NAMAZ' : 'SIRADAKİ NAMAZ'}
          </Text>
        </View>
        {isOffline ? (
          <View style={[styles.offlinePill, {
            backgroundColor: highContrast ? '#000000' : 'rgba(245, 158, 11, 0.14)',
            borderColor: highContrast ? '#FFFF00' : 'rgba(245, 158, 11, 0.45)',
            borderWidth: highContrast ? 2 : 1,
          }]}>
            <Ionicons name="cloud-offline-outline" size={12} color={highContrast ? '#FFFF00' : '#D97706'} />
            <Text style={[styles.offlinePillText, { color: highContrast ? '#FFFF00' : '#D97706' }]}>
              Çevrimdışı
            </Text>
          </View>
        ) : (
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            numberOfLines={2}
            style={[styles.simpleHeroDate, {
              color: theme.textDim,
              fontSize: 11 * fontScale,
              flexShrink: 1,
              minWidth: 0,
            }]}
          >
            {formattedDate}
          </Text>
        )}
      </View>

      <View style={styles.simpleHeroMain}>
        <Text
          style={[styles.simpleHeroName, { color: theme.text, fontSize: 34 * fontScale }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {nextPrayer?.name ?? '—'}
        </Text>
        <Text
          style={[styles.simpleHeroTime, { color: theme.primary, fontSize: 40 * fontScale }]}
          numberOfLines={1}
        >
          {nextPrayer?.time ?? '--:--'}
        </Text>
      </View>

      <View
        style={[
          styles.simpleHeroRemainingBox,
          {
            backgroundColor: highContrast
              ? '#000000'
              : (isApproaching ? `${theme.primary}22` : `${theme.primary}12`),
            borderColor: isApproaching ? theme.primary : `${theme.primary}30`,
            borderWidth: highContrast ? 2 : 1,
          },
        ]}
      >
        <Ionicons name={statusIcon} size={17 * fontScale} color={theme.primary} />
        <Text
          style={[styles.simpleHeroRemainingText, {
            color: theme.text, fontSize: 13.5 * fontScale, flexShrink: 1,
          }]}
          numberOfLines={1}
        >
          {statusLabel}
        </Text>
      </View>

      <View style={[styles.simpleHeroFooter, { borderTopColor: theme.border }]}>
        <TouchableOpacity
          onPress={onShare}
          accessibilityLabel="Vakitleri paylaş"
          style={[styles.simpleHeroActionBtn, { borderColor: theme.border, backgroundColor: theme.background }]}
        >
          <Ionicons name="share-outline" size={16} color={theme.primary} />
          <Text style={[styles.simpleHeroActionText, { color: theme.text, fontSize: 12 * fontScale }]}>
            Paylaş
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onRefresh}
          disabled={refreshing}
          accessibilityLabel="Vakitleri yenile"
          style={[styles.simpleHeroActionBtn, { borderColor: theme.border, backgroundColor: theme.background }]}
        >
          {refreshing ? (
            <ActivityIndicator color={theme.primary} size="small" />
          ) : (
            <Ionicons name="refresh" size={16} color={theme.primary} />
          )}
          <Text style={[styles.simpleHeroActionText, { color: theme.text, fontSize: 12 * fontScale }]}>
            Yenile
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
          borderColor: theme.border,
          borderWidth: highContrast ? 2 : 1,
        },
        SHADOW_SM,
        { shadowColor: highContrast ? '#FFFFFF' : theme.text },
      ]}
    >
      <Text style={[styles.simpleListHeader, { color: theme.textDim, fontSize: 12 * fontScale }]}>
        GÜNÜN NAMAZ VAKİTLERİ
      </Text>

      {items.map((p, idx) => {
        const date = toDate(p.time, now, p.tomorrow ? 1 : 0);
        const isPassed = !p.tomorrow && date && date <= now;
        const isNext = p.tomorrow
          ? nextPrayer?.tomorrow === true
          : (nextPrayer?.id === p.id && !nextPrayer?.tomorrow);

        const rowBg = isNext
          ? (highContrast ? '#000000' : `${theme.primary}18`)
          : 'transparent';

        return (
          <View
            key={p.id}
            accessibilityLabel={`${p.name}, saat ${p.time}${isNext ? ', sıradaki vakit' : isPassed ? ', geçti' : ''}`}
            style={[
              styles.simpleListRow,
              {
                backgroundColor: rowBg,
                borderTopWidth: idx === 0 ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: theme.border,
                borderColor: isNext ? theme.primary : 'transparent',
                borderWidth: isNext ? (highContrast ? 2 : 1.5) : 0,
                borderRadius: isNext ? RADIUS.md : 0,
              },
            ]}
          >
            <View style={styles.simpleListLeft}>
              <MaterialCommunityIcons
                name={p.icon}
                size={20 * fontScale}
                color={isNext ? theme.primary : (isPassed ? theme.textMuted : theme.textDim)}
              />
              <Text
                style={[
                  styles.simpleListName,
                  {
                    color: isNext ? theme.primary : (isPassed ? theme.textMuted : theme.text),
                    fontSize: 16 * fontScale,
                    fontWeight: isNext ? '900' : '700',
                  },
                ]}
              >
                {p.name}
              </Text>
              {isNext ? (
                <View style={[styles.simpleListNextTag, { backgroundColor: theme.primary }]}>
                  <Text style={[styles.simpleListNextTagText, { color: highContrast ? '#000000' : '#FFFFFF' }]}>
                    SIRADAKİ
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.simpleListRight}>
              <Text
                style={[
                  styles.simpleListTime,
                  {
                    color: isNext ? theme.primary : (isPassed ? theme.textMuted : theme.text),
                    fontSize: 18 * fontScale,
                    fontWeight: isNext ? '900' : '800',
                  },
                ]}
              >
                {p.time}
              </Text>
              {isPassed && !isNext ? (
                <Ionicons name="checkmark-circle" size={16} color={theme.textMuted} />
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
});

const Hero = memo(function Hero({
  theme, compact, fontScale, isOffline, formattedDate,
  nextPrayer, previousPrayerDate, now, refreshing, showProgress,
  showCountdown, onRefresh, onShare, onLongPress, onLayout, highContrast, kerahatInfo,
  calculationLabel, refreshNote,
}) {
  const minutesUntilNext = nextPrayer?.date
    ? Math.max(0, (nextPrayer.date.getTime() - now.getTime()) / 60000)
    : null;
  const isApproaching = minutesUntilNext !== null
    && minutesUntilNext > 0 && minutesUntilNext < APPROACHING_MINUTES;
  const statusLabel = kerahatInfo
    ? (kerahatInfo.status === 'active' ? 'Kerahat vakti' : 'Kerahat yaklaşıyor')
    : 'Vakitler güncel';
  const statusIcon = kerahatInfo ? 'alert-circle-outline' : 'checkmark-circle-outline';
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
    ? 'Güncelleniyor...'
    : (refreshNote === 'justUpdated' ? 'Az önce güncellendi' : statusLabel);
  const heroBtnStyle = (state) => [
    styles.heroIconBtn,
    {
      borderColor: state.hovered && !highContrast ? `${theme.primary}66` : theme.border,
      backgroundColor: state.hovered
        ? (highContrast ? '#000000' : withAlpha(theme.primary, 0.12))
        : theme.background,
      borderWidth: highContrast ? 2 : 1,
    },
    IS_WEB && {
      transitionProperty: 'background-color, border-color, opacity, transform',
      transitionDuration: '160ms',
      transitionTimingFunction: 'ease',
    },
  ];

  const iconSize = compact ? 26 : 30;
  const containerSize = compact ? 52 : 58;

  return (
    <View onLayout={onLayout} style={[styles.heroShadowContainer, SHADOW_SM, { shadowColor: highContrast ? '#FFFFFF' : theme.text }]}>
      <HeroSurface
        {...heroSurfaceProps}
        style={[styles.hero, {
          backgroundColor: theme.surface,
          borderColor: isApproaching ? (highContrast ? '#FFFF00' : `${theme.primary}66`) : theme.border,
          borderWidth: highContrast ? 2 : 1,
          borderRadius: RADIUS.hero,
        }]}
      >
        <IslamicDecor color={highContrast ? '#FFFF00' : theme.primary} />
        <HeroPulse color={highContrast ? '#FFFF00' : theme.primary} />

        <View style={[styles.heroTop, { justifyContent: isOffline ? 'space-between' : 'center' }]}>
          {isOffline ? (
            <View
              accessibilityLabel="Çevrimdışı mod"
              style={[styles.offlinePill, {
                backgroundColor: highContrast ? '#000000' : 'rgba(245, 158, 11, 0.14)',
                borderColor: highContrast ? '#FFFF00' : 'rgba(245, 158, 11, 0.45)',
                borderWidth: highContrast ? 2 : 1,
              }]}
            >
              <Ionicons name="cloud-offline-outline" size={12} color={highContrast ? '#FFFF00' : '#D97706'} />
              <Text style={[styles.offlinePillText, {
                color: highContrast ? '#FFFF00' : '#D97706',
                fontWeight: '900',
              }]} numberOfLines={1}>
                Çevrimdışı
              </Text>
            </View>
          ) : null}

          <View style={[styles.heroDatePill, {
            backgroundColor: highContrast ? '#000000' : (theme.surfaceElevated || theme.background),
            borderColor: highContrast ? '#FFFFFF' : theme.border,
            borderWidth: highContrast ? 1.5 : 1,
          }]}>
            <Ionicons name="calendar-clear-outline" size={12} color={theme.primary} />
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.78}
              numberOfLines={1}
              style={[styles.heroDateBadge, {
                color: theme.textDim, fontWeight: highContrast ? '800' : '700',
              }]}
            >
              {formattedDate}
            </Text>
          </View>
        </View>

        <View style={styles.heroCenter}>
          <View style={styles.heroEyebrowRow}>
            <Text style={[styles.heroEyebrow, {
              fontSize: 11 * fontScale, color: theme.primary,
              fontWeight: '900',
            }]}>
              {nextPrayer
                ? (nextPrayer.tomorrow ? 'YARIN SIRADAKİ' : 'SIRADAKİ NAMAZ')
                : 'VAKİT BİLGİSİ'}
            </Text>
            {isApproaching ? (
              <View style={[styles.approachingBadge, {
                backgroundColor: highContrast ? '#000000' : `${theme.primary}25`,
                borderWidth: highContrast ? 2 : 0,
                borderColor: '#FFFF00',
              }]}>
                <View style={[styles.approachingDot, { backgroundColor: theme.primary }]} />
                <Text style={[styles.approachingText, {
                  color: theme.primary, fontSize: 9 * fontScale,
                  fontWeight: '900',
                }]}>
                  YAKLAŞIYOR
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.heroNameRow}>
            {nextPrayer ? (
              <NextPrayerIcon
                icon={nextPrayer.icon}
                approaching={isApproaching}
                theme={theme}
                size={iconSize}
                containerSize={containerSize}
                highContrast={highContrast}
              />
            ) : null}
            <View style={styles.heroNameTextBlock}>
              <Text
                accessibilityRole="header"
                style={[styles.heroTitle, {
                  fontSize: (compact ? 36 : 42) * fontScale,
                  color: theme.text,
                  fontWeight: '900',
                }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {nextPrayer?.name ?? '—'}
              </Text>
              <View style={[styles.heroTimePill, {
                backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.14),
                borderColor: highContrast ? '#FFFF00' : 'transparent',
                borderWidth: highContrast ? 1 : 0,
              }]}>
                <Text style={[styles.heroTime, {
                  fontSize: 15 * fontScale,
                  color: highContrast ? '#FFFF00' : theme.primary,
                  fontWeight: highContrast ? '900' : '800',
                }]}>
                  {nextPrayer?.time ?? '--:--'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {showCountdown ? (
          <SegmentedCountdown
            targetDate={nextPrayer?.date ?? null}
            fontScale={fontScale}
            compact={compact}
            now={now}
            theme={theme}
            highContrast={highContrast}
          />
        ) : null}

        {showProgress && nextPrayer?.date && previousPrayerDate ? (
          <View style={styles.heroProgressWrap}>
            <ProgressBar
              from={previousPrayerDate}
              to={nextPrayer.date}
              now={now}
              theme={theme}
            />
          </View>
        ) : null}

        <View style={styles.heroFooter}>
          <View style={styles.heroFooterStatus}>
            <Ionicons
              name={refreshing ? 'refresh-outline' : statusIcon}
              size={14}
              color={theme.primary}
            />
            <Text style={[styles.heroFooterRemaining, {
              color: theme.textDim, fontWeight: highContrast ? '800' : '700',
            }]} numberOfLines={1}>
              {footerStatus}
            </Text>
            {!refreshing && refreshNote !== 'justUpdated' && calculationLabel ? (
              <Text style={[styles.heroFooterMethod, {
                color: highContrast ? theme.text : (theme.textMuted || theme.textDim),
              }]} numberOfLines={1}>
                · {calculationLabel}
              </Text>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <PressableScale
              onPress={onShare}
              accessibilityLabel="Vakitleri paylaş"
              haptic="light"
              scaleTo={0.94}
              style={heroBtnStyle}
            >
              <Ionicons name="share-outline" size={16} color={theme.primary} />
            </PressableScale>
            <PressableScale
              onPress={onRefresh}
              disabled={refreshing}
              accessibilityLabel={refreshing ? 'Yenileniyor' : 'Yenile'}
              haptic="medium"
              scaleTo={0.94}
              style={heroBtnStyle}
            >
              {refreshing && reduceMotion
                ? <ActivityIndicator color={theme.primary} size="small" />
                : (
                  <Animated.View style={{ transform: [{ rotate: refreshRotate }] }}>
                    <Ionicons name="refresh" size={16} color={theme.primary} />
                  </Animated.View>
                )}
            </PressableScale>
          </View>
        </View>
      </HeroSurface>
    </View>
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
            : withAlpha(theme.surface || theme.background, 0.9),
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
          accessibilityLabel={`Sıradaki namaz: ${nextPrayer?.name || 'bilinmiyor'}. Başa dönmek için dokun.`}
        >
          <View style={[styles.stickyMiniIcon, {
            backgroundColor: highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`),
            borderWidth: highContrast ? 2 : 1,
            borderColor: highContrast ? '#FFFFFF' : `${theme.primary}33`,
          }]}>
            <MaterialCommunityIcons
              name={nextPrayer?.icon || 'star-crescent'}
              size={18}
              color={theme.primary}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.stickyMiniEyebrow, {
              color: theme.textDim, fontSize: 9.5 * fontScale,
              fontWeight: highContrast ? '900' : '800',
            }]}>
              {nextPrayer?.tomorrow ? 'YARIN' : 'SIRADAKİ'}
            </Text>
            <Text
              style={[styles.stickyMiniName, {
                color: theme.text, fontSize: 14 * fontScale,
                fontWeight: '900',
              }]}
              numberOfLines={1}
            >
              {nextPrayer?.name ?? '—'}
              <Text style={{ color: theme.textDim, fontWeight: highContrast ? '700' : '600' }}>
                {'  ·  '}{nextPrayer?.time ?? '--:--'}
              </Text>
            </Text>
          </View>
          <View style={[styles.stickyMiniCountdownBox, {
            backgroundColor: highContrast ? '#000000' : `${theme.primary}15`,
            borderColor: highContrast ? '#FFFF00' : `${theme.primary}40`,
            borderWidth: highContrast ? 2 : 1,
          }]}>
            <Text style={[styles.stickyMiniCountdown, {
              color: theme.primary, fontSize: 13 * fontScale,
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
  const bg = highContrast ? '#121212' : (theme.isLight ? '#FFF7ED' : `${accent}18`);
  const fg = highContrast ? '#FFFFFF' : theme.text;
  const dim = highContrast ? '#E0E0E0' : theme.textDim;
  const countdownText = formatBigDuration(
    active ? info.remainingMinutes : info.untilStartMinutes,
  );
  const badge = active ? 'ŞU ANDA' : (info.tomorrow ? 'YARIN' : 'YAKLAŞIYOR');

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel={[
        info.title,
        active
          ? `Kerahat başladı, bitmesine ${formatMinutes(info.remainingMinutes)} kaldı.`
          : `Kerahat başlamasına ${formatMinutes(info.untilStartMinutes)} kaldı.`,
        active
          ? `Kerahat bitmesine ${formatMinutes(info.remainingMinutes)} kaldı.`
          : `Başladıktan sonra bitmesine ${formatMinutes(info.remainingMinutes)} kaldı.`,
        `Başlangıç ${info.startTime}, bitiş ${info.endTime}.`,
        info.reason,
      ].join(' ')}
      style={[
        styles.kerahatCard,
        {
          backgroundColor: bg,
          borderColor: highContrast ? '#FFFFFF' : `${accent}66`,
          borderWidth: highContrast ? 2 : 1,
          ...softShadow(highContrast),
        },
      ]}
    >
      <View style={styles.kerahatHeader}>
        <View style={[styles.kerahatIconWrap, { backgroundColor: `${accent}2E` }]}>
          <MaterialCommunityIcons name={info.icon} size={18} color={accent} />
        </View>
        <View style={styles.kerahatHeaderText}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            numberOfLines={1}
            style={[styles.kerahatEyebrow, { color: accent, fontSize: 9.5 * fontScale }]}
          >
            KERAHAT VAKTİ · {badge}
          </Text>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            numberOfLines={1}
            style={[styles.kerahatTitle, { color: fg, fontSize: 13 * fontScale }]}
          >
            {info.title}
          </Text>
        </View>
        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          numberOfLines={1}
          style={[styles.kerahatClock, { color: dim, fontSize: 10.5 * fontScale }]}
        >
          {info.startTime}–{info.endTime}
        </Text>
      </View>

      <View style={styles.kerahatBody}>
        <View style={styles.kerahatCountdown}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            numberOfLines={1}
            style={[styles.kerahatBig, { color: accent, fontSize: 23 * fontScale }]}
          >
            {countdownText}
          </Text>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            numberOfLines={1}
            style={{ color: dim, fontSize: 10 * fontScale, fontWeight: '700' }}
          >
            {active ? 'Kerahat bitmesine kalan' : 'Kerahat başlamasına kalan'}
          </Text>
        </View>
        <View style={[styles.kerahatDivider, { backgroundColor: highContrast ? '#FFFFFF' : `${accent}40` }]} />
        <View style={styles.kerahatDetails}>
          <View style={styles.kerahatDetailRow}>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              numberOfLines={1}
              style={{ color: dim, fontSize: 10 * fontScale, fontWeight: '700', flexShrink: 1, minWidth: 0 }}
            >
              Başlamasına
            </Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              numberOfLines={1}
              style={{ color: fg, fontSize: 11 * fontScale, fontWeight: '900', flexShrink: 1, minWidth: 0 }}
            >
              {active ? 'Başladı' : formatBigDuration(info.untilStartMinutes)}
            </Text>
          </View>
          <View style={styles.kerahatDetailRow}>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              numberOfLines={1}
              style={{ color: dim, fontSize: 10 * fontScale, fontWeight: '700', flexShrink: 1, minWidth: 0 }}
            >
              Bitmesine
            </Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              numberOfLines={1}
              style={{ color: fg, fontSize: 11 * fontScale, fontWeight: '900', flexShrink: 1, minWidth: 0 }}
            >
              {formatBigDuration(info.remainingMinutes)}
            </Text>
          </View>
        </View>
      </View>

      {active ? (
        <View
          accessibilityLabel={`Kerahat süresinin yüzde ${Math.round(info.progress * 100)} kadarı geçti`}
          style={[styles.kerahatProgressTrack, { backgroundColor: highContrast ? '#FFFFFF' : `${accent}33` }]}
        >
          <View style={[styles.kerahatProgressFill, {
            width: `${Math.round(info.progress * 100)}%`,
            backgroundColor: accent,
          }]} />
        </View>
      ) : null}

      <Text
        adjustsFontSizeToFit
        minimumFontScale={0.85}
        numberOfLines={2}
        style={{
          color: dim, fontSize: 10.5 * fontScale,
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
        accessibilityLabel={`Hata: ${error}. Yenilemek için dokun.`}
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
            Yenile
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
        backgroundColor: theme.surfaceElevated,
        borderColor: theme.border,
        borderWidth: highContrast ? 2 : 1,
      }]}>
        <Ionicons name="information-circle-outline" size={20} color={theme.primary} />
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

const PrayerStrip = memo(function PrayerStrip({
  prayers, now, nextPrayer, theme, fontScale, highContrast,
  viewStyle = 'grid', completions, onToggleCompletion,
}) {
  const { width: windowWidth } = useWindowDimensions();
  // İlk render'da 6 kartın tek satıra sıkışmaması için genişliği yaklaşık olarak başlat.
  // Gerçek genişlik onLayout ile güncellenir.
  const [stripW, setStripW] = useState(() => Math.max(0, windowWidth - 36));
  const GAP = 8;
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
      completed: Boolean(completions?.[p.id]),
    };
  };
  const toggle = (p) => onToggleCompletion?.(p.id);
  const checkLabel = (p, completed) =>
    `${p.name}, ${p.time}. ${completed ? 'Kılındı' : 'Kılınmadı'}. Değiştirmek için dokun.`;

  if (viewStyle === 'list') {
    return (
      <View
        onLayout={measure}
        style={[styles.prayerListContainer, {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: highContrast ? 2 : 1,
        }]}
      >
        {items.map((p, index) => {
          const { isNext, completed } = stateOf(p);
          const fg = isNext || completed ? theme.primary : theme.text;
          return (
            <React.Fragment key={p.id}>
              <View style={[styles.prayerListRow,
                isNext && {
                  backgroundColor: highContrast
                    ? '#000000'
                    : withAlpha(theme.primary, 0.08),
                },
              ]}>
                <View style={styles.prayerListLeft}>
                  <View style={[styles.prayerListIcon, {
                    backgroundColor: highContrast
                      ? '#000000'
                      : (isNext
                        ? withAlpha(theme.primary, 0.18)
                        : (theme.primaryGlow || withAlpha(theme.primary, 0.1))),
                  }]}>
                    <MaterialCommunityIcons name={p.icon} size={15} color={theme.primary} />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[styles.prayerListName, {
                      color: fg,
                      fontSize: 13 * fontScale,
                      fontWeight: highContrast ? '900' : '800',
                    }]}
                  >
                    {p.name}
                  </Text>
                </View>

                {isNext ? (
                  <View style={[styles.prayerListBadge, {
                    backgroundColor: highContrast
                      ? '#000000'
                      : withAlpha(theme.primary, 0.16),
                  }]}>
                    <Text style={[styles.prayerListBadgeText, {
                      color: theme.primary, fontSize: 10 * fontScale,
                    }]}>
                      Sıradaki
                    </Text>
                  </View>
                ) : null}

                <View style={styles.prayerListRight}>
                  <Text style={[styles.prayerListTime, {
                    color: fg, fontSize: 14 * fontScale,
                  }]}>
                    {p.time}
                  </Text>
                  <TouchableOpacity
                    onPress={() => toggle(p)}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: completed }}
                    accessibilityLabel={checkLabel(p, completed)}
                    style={[styles.prayerListCheck, {
                      backgroundColor: completed ? theme.primary : 'transparent',
                      borderColor: completed ? theme.primary : theme.border,
                      borderWidth: highContrast ? 2 : 1,
                    }]}
                  >
                    {completed ? (
                      <Ionicons
                        name="checkmark"
                        size={13}
                        color={highContrast ? '#000000' : '#FFFFFF'}
                      />
                    ) : null}
                  </TouchableOpacity>
                </View>
              </View>
              {index < items.length - 1 ? (
                <View style={[styles.prayerListDivider, { backgroundColor: theme.border }]} />
              ) : null}
            </React.Fragment>
          );
        })}
      </View>
    );
  }

  if (viewStyle === 'compact') {
    const cellWidth = stripW > 0
      ? Math.floor((stripW - COMPACT_GAP * (items.length - 1)) / items.length)
      : null;
    return (
      <View
        onLayout={measure}
        style={[styles.prayerCompactContent, { gap: COMPACT_GAP }]}
      >
        {items.map((p) => {
          const { isNext, completed } = stateOf(p);
          const cardBg = isNext
            ? theme.primary
            : (completed ? withAlpha(theme.primary, 0.12) : theme.surface);
          const cardBorder = isNext || completed
            ? (highContrast ? '#000000' : theme.primary)
            : theme.border;
          const fg = isNext
            ? (highContrast ? '#000000' : '#FFFFFF')
            : (completed ? theme.primary : theme.text);
          return (
            <TouchableOpacity
              key={p.id}
              onPress={() => toggle(p)}
              activeOpacity={0.82}
              hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: completed }}
              accessibilityLabel={checkLabel(p, completed)}
              style={[
                styles.prayerCompactCell,
                cellWidth ? { width: cellWidth } : { flex: 1 },
              ]}
            >
              <View style={[styles.prayerCompactCard, {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                borderWidth: highContrast ? 2 : (isNext || completed ? 1 : StyleSheet.hairlineWidth),
              }]}>
                <View style={styles.prayerCompactIcon}>
                  <MaterialCommunityIcons
                    name={p.icon}
                    size={16}
                    color={isNext
                      ? (highContrast ? '#000000' : '#FFFFFF')
                      : theme.primary}
                  />
                </View>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  numberOfLines={1}
                  style={[styles.prayerCompactName, {
                    color: fg, fontSize: 11 * fontScale,
                    fontWeight: highContrast ? '900' : '800',
                  }]}
                >
                  {p.name}
                </Text>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  numberOfLines={1}
                  style={[styles.prayerCompactTime, {
                    color: fg, fontSize: 12 * fontScale,
                  }]}
                >
                  {p.time}
                </Text>
                <View style={[styles.prayerCompactDot, {
                  backgroundColor: completed
                    ? (isNext
                      ? (highContrast ? '#000000' : '#FFFFFF')
                      : theme.primary)
                    : 'transparent',
                  borderColor: completed ? 'transparent' : theme.border,
                  borderWidth: completed ? 0 : 1,
                }]} />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  // "Izgara (3×2)" seçeneği her ekranda aynı düzeni vermeli. Genişliğe göre
  // 2/3/6 sütun arasında geçiş yapmak dar telefonda 2×3, tablette 6×1
  // görünüme yol açıyordu. Yalnızca çok dar ekranlarda 2 sütuna düşürüyoruz.
  const columns = stripW > 0 && stripW < 240 ? 2 : 3;
  const roomy = columns < 6;
  const cellWidth = stripW > 0
    ? Math.floor((stripW - GAP * (columns - 1)) / columns)
    : null;
  const tight = roomy && cellWidth !== null && cellWidth < 100;

  return (
    <View
      style={[styles.prayerStripContent, { gap: GAP }]}
      onLayout={measure}
    >
      {items.map((p) => {
        const { isNext, completed } = stateOf(p);

        const cardBg = isNext
          ? theme.primary
          : (completed ? withAlpha(theme.primary, 0.12) : theme.surface);
        const cardBorder = isNext || completed
          ? (highContrast ? '#000000' : theme.primary)
          : theme.border;
        const iconBg = isNext
          ? (highContrast ? '#000000' : 'rgba(255,255,255,0.22)')
          : (completed
            ? withAlpha(theme.primary, 0.18)
            : (highContrast ? '#000000' : (theme.primaryGlow || withAlpha(theme.primary, 0.1))));
        const iconColor = isNext
          ? (highContrast ? '#000000' : '#FFFFFF')
          : theme.primary;
        const nameColor = isNext
          ? (highContrast ? '#000000' : 'rgba(255,255,255,0.92)')
          : (completed ? theme.primary : theme.textDim);
        const timeColor = isNext
          ? (highContrast ? '#000000' : '#FFFFFF')
          : (completed ? theme.primary : theme.text);
        const iconSize = roomy ? (tight ? 16 : 18) : 15;
        const nameSize = (roomy ? (tight ? 11 : 12) : 10) * fontScale;
        const timeSize = (roomy ? (tight ? 14 : 16) : 13) * fontScale;

        return (
          <View
            key={p.id}
            style={[
              styles.prayerStripCell,
              cellWidth ? { width: cellWidth } : { flex: 1 },
            ]}
          >
            <AnimatedPrayerCard active={isNext}>
              <TouchableOpacity
                onPress={() => toggle(p)}
                activeOpacity={0.88}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: completed }}
                accessibilityLabel={checkLabel(p, completed)}
                style={styles.prayerCardPress}
              >
                <View
                  style={[
                    styles.prayerCard,
                    {
                      backgroundColor: cardBg,
                      borderColor: cardBorder,
                      borderWidth: highContrast ? 2 : 1,
                    },
                    isNext && styles.prayerCardActiveShadow,
                    isNext && {
                      shadowColor: highContrast ? '#FFFFFF' : theme.primary,
                    },
                  ]}
                >
                  <View style={[styles.prayerCardIcon, {
                    backgroundColor: iconBg,
                    borderWidth: highContrast ? 1 : 0,
                    borderColor: theme.border,
                  }]}>
                    <MaterialCommunityIcons name={p.icon} size={iconSize} color={iconColor} />
                  </View>
                  <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                    numberOfLines={1}
                    style={[styles.prayerCardName, {
                      color: nameColor,
                      fontSize: nameSize,
                      fontWeight: highContrast ? '900' : '800',
                    }]}
                  >
                    {p.name}
                  </Text>
                  <Text style={[styles.prayerCardTime, {
                    color: timeColor,
                    fontSize: timeSize,
                    fontWeight: '900',
                  }]}>
                    {p.time}
                  </Text>
                  {completed ? (
                    <View style={[styles.prayerCardCheckTouch, {
                      top: roomy ? 6 : 4,
                      right: roomy ? 6 : 4,
                    }]}>
                      <View style={[styles.prayerCardCheck, {
                        backgroundColor: isNext
                          ? (highContrast ? '#000000' : 'rgba(255,255,255,0.35)')
                          : theme.primary,
                      }]}>
                        <Ionicons
                          name="checkmark"
                          size={roomy ? 9 : 7}
                          color={highContrast || isNext ? '#000000' : '#FFFFFF'}
                        />
                      </View>
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            </AnimatedPrayerCard>
          </View>
        );
      })}
    </View>
  );
});

const CompactTimeline = memo(function CompactTimeline({
  prayers, now, theme, fontScale, highContrast,
}) {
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
    return { passedCount, total: items.length, nextItem, remainingMs, ratio };
  }, [prayers, now]);

  if (data.total === 0) return null;

  return (
    <View style={[styles.compactTimeline, {
      backgroundColor: theme.surface,
      borderColor: theme.border,
      borderWidth: highContrast ? 2 : 1,
      borderRadius: RADIUS.lg,
    }]}>
      <View style={styles.compactTimelineRow}>
        <View style={[styles.compactTimelineIcon, {
          backgroundColor: highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`),
          borderWidth: highContrast ? 2 : 1,
          borderColor: highContrast ? '#FFFFFF' : `${theme.primary}33`,
          borderRadius: RADIUS.md,
        }]}>
          <MaterialCommunityIcons name="timelapse" size={20} color={theme.primary} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.compactTimelineLabel, {
            color: theme.textDim, fontSize: 10 * fontScale,
            fontWeight: highContrast ? '900' : '800',
          }]}>
            BUGÜNKÜ İLERLEME
          </Text>
          <Text style={[styles.compactTimelineValue, {
            color: theme.text, fontSize: 15 * fontScale,
            fontWeight: '900',
          }]}>
            {data.passedCount} / {data.total} vakit
            {data.nextItem
              ? ` · ${formatMinutesShort(data.remainingMs / 60000)} kaldı`
              : ' · Tamamlandı'}
          </Text>
        </View>
        <Text style={[styles.compactTimelineNext, {
          color: theme.primary, fontSize: 13 * fontScale,
          fontWeight: '900',
        }]}>
          {data.nextItem ? toTurkishUpper(data.nextItem.name) : '✓'}
        </Text>
      </View>
      <View style={[styles.compactTimelineBar, { backgroundColor: theme.border }]}>
        <View style={[styles.compactTimelineBarFill, {
          width: `${data.ratio * 100}%`, backgroundColor: theme.primary,
        }]} />
      </View>
    </View>
  );
});

const NotificationsCard = memo(function NotificationsCard({
  enabled, reminderMinutes, onOpenSettings, theme, fontScale, highContrast,
}) {
  const label = enabled
    ? (reminderMinutes === 0 ? 'Vakit girdiğinde hatırlat' : `Vakitten ${reminderMinutes} dk önce hatırlat`)
    : 'Bildirimler kapalı';
  return (
    <PressableScale
      onPress={onOpenSettings}
      accessibilityLabel={`Hatırlatmalar. ${label}. Ayarlara gitmek için dokun.`}
      style={[styles.notifCard, {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: highContrast ? 2 : 1,
      }]}
    >
      <View style={[styles.notifCardIcon, {
        backgroundColor: highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`),
        borderWidth: highContrast ? 2 : 1,
        borderColor: highContrast ? '#FFFFFF' : `${theme.primary}33`,
      }]}>
        <Ionicons
          name={enabled ? 'notifications' : 'notifications-off'}
          size={20}
          color={enabled ? theme.primary : theme.textMuted}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{
          color: theme.textDim, fontSize: 10 * fontScale,
          fontWeight: highContrast ? '900' : '800', letterSpacing: 0.6,
        }}>
          HATIRLATMALAR
        </Text>
        <Text
          style={{
            color: theme.text, fontSize: 14 * fontScale,
            fontWeight: '900', marginTop: 3,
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

const QuickAction = memo(function QuickAction({ icon, label, onPress, theme, fontScale, highContrast }) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={label}
      containerStyle={{ flex: 1 }}
      style={[styles.quickAction, {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: highContrast ? 2 : 1,
        borderRadius: RADIUS.lg,
        shadowColor: highContrast ? '#FFFFFF' : theme.text,
      }]}
    >
      <View style={[styles.quickActionIcon, {
        backgroundColor: highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`),
        borderWidth: highContrast ? 2 : 1,
        borderColor: highContrast ? '#FFFFFF' : `${theme.primary}33`,
        borderRadius: RADIUS.md,
      }]}>
        <Ionicons name={icon} size={22} color={theme.primary} />
      </View>
      <Text
        numberOfLines={1}
        style={[styles.quickActionLabel, {
          color: theme.text, fontSize: 12 * fontScale,
          fontWeight: highContrast ? '900' : '800',
        }]}
      >
        {label}
      </Text>
    </PressableScale>
  );
});

const QuickActions = memo(function QuickActions({ props, theme, fontScale, highContrast }) {
  const available = QUICK_ACTIONS.filter((a) => typeof props[a.prop] === 'function');
  if (available.length === 0) return null;

  return (
    <View style={styles.quickActionsRow}>
      {available.map((action) => (
        <QuickAction
          key={action.key}
          icon={action.icon}
          label={action.label}
          onPress={props[action.prop]}
          theme={theme}
          fontScale={fontScale}
          highContrast={highContrast}
        />
      ))}
    </View>
  );
});

const NameRow = memo(function NameRow({ item, gender, theme, fontScale, highContrast }) {
  const isFemale = gender === 'female';
  const accentColor = theme.primary;
  const accentBg = highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`);
  const iconName = isFemale ? 'female' : 'male';
  const label = isFemale ? 'KIZ İSMİ' : 'ERKEK İSMİ';
  const placeholder = isFemale ? 'Kız ismi' : 'Erkek ismi';

  return (
    <View style={styles.nameRow}>
      <View style={[styles.nameArabicBox, {
        backgroundColor: accentBg,
        borderColor: highContrast ? '#FFFFFF' : `${theme.primary}33`,
        borderWidth: highContrast ? 2 : 1,
      }]}>
        {item?.arabic ? (
          <Text
            style={[styles.nameArabicText, {
              color: accentColor, fontSize: 24 * fontScale,
              fontWeight: highContrast ? '900' : '800',
            }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
          >
            {item.arabic}
          </Text>
        ) : (
          <MaterialCommunityIcons name="star-crescent" size={26} color={accentColor} />
        )}
      </View>

      <View style={styles.nameInfo}>
        <View style={styles.nameMetaRow}>
          <View style={[styles.genderChip, {
            backgroundColor: accentBg,
            borderWidth: highContrast ? 1 : 0,
            borderColor: theme.border,
          }]}>
            <Ionicons name={iconName} size={10} color={accentColor} />
            <Text style={[styles.genderChipText, {
              color: accentColor, fontSize: 9 * fontScale,
              fontWeight: '900',
            }]}>
              {label}
            </Text>
          </View>
          {item?.origin ? (
            <Text
              style={[styles.nameOrigin, {
                color: theme.textMuted, fontSize: 10.5 * fontScale,
                fontWeight: '700',
              }]}
              numberOfLines={1}
            >
              · {item.origin}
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
          {item?.meaning || 'İsim bilgisi bulunamadı.'}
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
    }]}>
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
  icon, badge, badgeColor, onPress, theme, accessibilityLabel, active, highContrast,
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={[styles.roundButtonSmall, {
        backgroundColor: active ? (highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`)) : theme.surface,
        borderColor: active ? theme.primary : theme.border,
        borderWidth: highContrast ? 2 : 1,
      }]}
    >
      <Ionicons name={icon} size={20} color={active ? theme.primary : theme.textDim} />
      {badge ? (
        <View style={[
          styles.notifBadge,
          { backgroundColor: badgeColor || theme.primary, borderColor: theme.background },
        ]} />
      ) : null}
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
          accessibilityLabel="Kapat"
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
              accessibilityLabel="Vazgeç"
              style={[styles.sheetBtn, styles.sheetCancel]}
            >
              <Text style={{ color: theme.textDim, fontWeight: '800', fontSize: 15 * fontScale }}>Vazgeç</Text>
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
  active = true,
}) {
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
  const [loadingSubtitle, setLoadingSubtitle] = useState('Hazırlanıyor…');
  const [error, setError] = useState(null);
  const [prayerData, setPrayerData] = useState(null);
  const [islamicNames, setIslamicNames] = useState([]);
  const [hijriData, setHijriData] = useState(null);
  const [vakitContent, setVakitContent] = useState(null);
  const [notice, setNotice] = useState('');
  const [isTransitionReady, setIsTransitionReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [heroHeight, setHeroHeight] = useState(260);

  const mounted = useRef(false);
  const requestId = useRef(0);
  const lastWidgetPrayerId = useRef(null);
  const scrollRef = useRef(null);
  const showStickyRef = useRef(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [stickyAnim] = useState(() => new Animated.Value(0));
  // Height native driver ile animasyonlanamadığı için spacer ayrı, JS sürücülü değer kullanır.
  const [stickySpacerAnim] = useState(() => new Animated.Value(0));
  const [completionDayState, setCompletionDayState] = useState(() => ({
    day: getLocalDateString(),
    ids: {},
  }));

  const now = useCurrentTime(active);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const location = useMemo(() => storeLocation || {
    latitude: 41.0082, longitude: 28.9784, city: 'İstanbul', district: 'İstanbul',
  }, [storeLocation]);

  const widgetsConfig = storedWidgetsConfig || DEFAULT_WIDGETS_CONFIG;
  // getTheme reads themeMode/accentColor from the store; these deps force a rebuild.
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

  const preloadParams = useMemo(() => ({
    latitude: location.latitude, longitude: location.longitude,
    location: { city: location.city, district: location.district },
    method: prayerMethod, tuneMinutes, mealEdition,
  }), [location.latitude, location.longitude, location.city, location.district, prayerMethod, tuneMinutes, mealEdition]);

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
      // Only set error if we have a meaningful error message
      const errorMsg = result.errors[0]?.trim() || '';
      setError(errorMsg || 'Namaz vakitleri yüklenemedi.');
    } else {
      // Clear error when prayer data loads successfully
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
        setLoadingSubtitle('İçerikler hazırlanıyor…');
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
            ? 'Vakitler alınıyor…'
            : 'Konum hazırlanıyor…'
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
      .map((cfg) => ({ ...cfg, time: prayerData.times[cfg.id] }))
      .filter((p) => Boolean(p.time));
  }, [prayerData]);

  const manualCompletions = useMemo(
    () => (completionDayState.day === dayKey ? completionDayState.ids : {}),
    [completionDayState, dayKey],
  );
  const completionState = useMemo(() => {
    const state = {};
    for (const p of prayers) {
      const date = toDate(p.time, now);
      state[p.id] = manualCompletions[p.id] ?? Boolean(date && date <= now);
    }
    return state;
  }, [prayers, now, manualCompletions]);
  const togglePrayerCompletion = useCallback((id) => {
    hapticImpact('light');
    setCompletionDayState((prev) => {
      const ids = prev.day === dayKey ? prev.ids : {};
      return { day: dayKey, ids: { ...ids, [id]: !completionState[id] } };
    });
  }, [completionState, dayKey]);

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
  const vakitSeed = useMemo(() => Math.floor(now.getTime() / (60 * 60 * 1000)), [now]);

  const vakitSectionTitle = useMemo(
    () => normalizeTurkishTitle(getVakitBaslik(activePrayerId)),
    [activePrayerId],
  );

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

  const hijri = hijriData?.formatted || prayerData?.hijri || '';
  const formattedDate = useMemo(() => dateLabel(now), [now]);
  const calculationLabel = useMemo(
    () => getCalculationLabel(prayerMethod, prayerDataSource),
    [prayerMethod, prayerDataSource],
  );
  const heroDateLabel = useMemo(
    () => (hijri && homePrefs.showHijriInHeader !== false
      ? `${formattedDate} · ${hijri}`
      : formattedDate),
    [formattedDate, hijri, homePrefs.showHijriInHeader],
  );
  const dailyFemale = useMemo(() => islamicNames.find((i) => i.gender === 'Kız') || null, [islamicNames]);
  const dailyMale = useMemo(() => islamicNames.find((i) => i.gender === 'Erkek') || null, [islamicNames]);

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
      `🕌 ${location.district} — ${dateLabel(now)}`,
      '',
      ...prayers.map((p) => `${p.name.padEnd(8, ' ')}   ${p.time}`),
    ];
    if (hijri) lines.push('', `📅 ${hijri}`);
    lines.push('', '— Hilal ile paylaşıldı');
    const result = await shareText(lines.join('\n'));
    if (result === 'copied') flashNotice('Vakit bilgileri panoya kopyalandı.');
  }, [prayers, location, now, hijri, flashNotice]);

  const handleCopy = useCallback(async () => {
    if (!prayers.length) return;
    hapticImpact('medium');
    const text = prayers.map((p) => `${p.name}: ${p.time}`).join('\n');
    const ok = await copyText(text);
    if (ok) flashNotice('Vakit bilgileri panoya kopyalandı.');
    else await handleShare();
  }, [prayers, handleShare, flashNotice]);

  const handleHeroLongPress = useCallback(() => {
    if (!prayers.length) return;
    setSheetOpen(true);
  }, [prayers.length]);

  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const sheetActions = useMemo(() => ([
    { label: 'Paylaş', icon: 'share-outline', onPress: handleShare },
    { label: 'Kopyala', icon: 'copy-outline', onPress: handleCopy },
  ]), [handleShare, handleCopy]);

  const handleLocationPress = useCallback(() => {
    hapticImpact('light');
    if (onOpenLocation) onOpenLocation();
    else if (onOpenSettings) onOpenSettings();
  }, [onOpenLocation, onOpenSettings]);

  const bottomBarPadding = useBottomNavReserve();
  const stickyReserve = !isSimpleMode && Boolean(prayerData)
    && homePrefs.showStickyHero !== false;
  const greeting = getGreeting(now);
  const notificationsOn = widgetsConfig.notificationsEnabled;

  const maneviContentEnabled = homePrefs.showManeviContent !== false;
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
        subtitle={contentShowArabic ? 'Arapça + Türkçe' : 'Türkçe'}
        theme={theme}
        fontScale={fontScale}
        icon="book-open-page-variant"
        highContrast={highContrast}
      >
        {widgetsConfig.showVerseCard !== false ? (
          <VakitContentCard
            kind="ayet"
            prayerId={activePrayerId}
            seed={vakitSeed}
            theme={theme}
            fontScale={fontScale}
            mealEdition={mealEdition}
            showArabic={contentShowArabic}
            readingMode={readingMode}
            initialData={vakitContent?.ayet ?? null}
          />
        ) : null}

        {widgetsConfig.showDuaCard !== false ? (
          <VakitContentCard
            kind="dua"
            prayerId={activePrayerId}
            seed={vakitSeed}
            theme={theme}
            fontScale={fontScale}
            mealEdition={mealEdition}
            showArabic={contentShowArabic}
            readingMode={readingMode}
            initialData={vakitContent?.dua ?? null}
          />
        ) : null}

        {widgetsConfig.showEsmaCard !== false ? (
          <VakitContentCard
            kind="esma"
            prayerId={activePrayerId}
            seed={vakitSeed}
            theme={theme}
            fontScale={fontScale}
            mealEdition={mealEdition}
            showArabic={contentShowArabic}
            readingMode={readingMode}
            initialData={vakitContent?.esma ?? null}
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

          {/* ================================================================
              BASİT MOD GÖRÜNÜMÜ
              ================================================================ */}
          {isSimpleMode ? (
            <View style={[styles.page, pageMaxWidth ? { maxWidth: pageMaxWidth } : null]}>
              <View style={styles.header}>
                <View style={styles.headerText}>
                  <TouchableOpacity
                    onPress={handleLocationPress}
                    activeOpacity={0.7}
                    style={styles.locationRow}
                    accessibilityRole="button"
                    accessibilityLabel={`Konum: ${location.district}. Değiştirmek için dokun.`}
                  >
                    <Ionicons name="location-sharp" size={20} color={theme.primary} style={{ marginRight: 6 }} />
                    <Text
                      accessibilityRole="header"
                      style={[styles.brand, { color: theme.text, fontSize: 26 * fontScale, fontWeight: '900' }]}
                      numberOfLines={1}
                    >
                      {location.district}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={theme.textDim} style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                </View>

                <PressableScale
                  onPress={cycleFontScale}
                  accessibilityLabel={`Yazı boyutu: ${FONT_NAMES[fontIdx]}. Değiştirmek için dokun.`}
                  style={[styles.roundButtonSmall, {
                    width: 48,
                    height: 48,
                    backgroundColor: fontIdx > 0 ? `${theme.primary}18` : theme.surface,
                    borderColor: fontIdx > 0 ? theme.primary : theme.border,
                    borderWidth: highContrast ? 2 : 1,
                  }]}
                >
                  <Text style={{
                    color: fontIdx > 0 ? theme.primary : theme.text,
                    fontWeight: '900',
                    fontSize: 12 + fontIdx * 1.5,
                  }}>
                    {FONT_LABELS[fontIdx]}
                  </Text>
                </PressableScale>
              </View>

              <InfoAlert
                error={error}
                kerahatInfo={kerahatInfo}
                notice={notice}
                onDismissNotice={() => setNotice('')}
                onRetry={handleRefresh}
                theme={theme}
                fontScale={fontScale}
                highContrast={highContrast}
              />

              <SimpleHero
                theme={theme}
                fontScale={fontScale}
                formattedDate={heroDateLabel}
                nextPrayer={nextPrayer}
                now={now}
                isOffline={isNetworkOffline}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onShare={handleShare}
                onLongPress={handleHeroLongPress}
                highContrast={highContrast}
                kerahatInfo={kerahatInfo}
              />

              <SimplePrayerList
                prayers={prayers}
                tomorrowImsak={prayerData?.tomorrowImsak}
                now={now}
                nextPrayer={nextPrayer}
                theme={theme}
                fontScale={fontScale}
                highContrast={highContrast}
              />

              <Section
                title="Hızlı Erişim"
                theme={theme}
                fontScale={fontScale}
                highContrast={highContrast}
              >
                <QuickActions
                  props={{ onOpenQibla, onOpenZikir, onOpenDua, onOpenCalendar }}
                  theme={theme}
                  fontScale={fontScale}
                  highContrast={highContrast}
                />
              </Section>

              {islamicNames.length > 0 && homePrefs.showDailyNames !== false ? (
                <Section
                  title="Günün İsimleri"
                  subtitle="Günlük seçki"
                  theme={theme}
                  fontScale={fontScale}
                  icon="book-open-variant"
                  highContrast={highContrast}
                >
                  <DailyNamesCard
                    female={dailyFemale}
                    male={dailyMale}
                    theme={theme}
                    fontScale={fontScale}
                    highContrast={highContrast}
                  />
                </Section>
              ) : null}

              {maneviContentEnabled ? renderManeviSection() : null}
            </View>
          ) : (
            /* ================================================================
               STANDART MOD GÖRÜNÜMÜ
               ================================================================ */
            <View style={[
              styles.page,
              pageMaxWidth ? { maxWidth: pageMaxWidth } : null,
              isWide ? styles.pageRow : null,
              IS_WEB && stickyReserve && stickyVisible
                ? { scrollMarginTop: STICKY_BAR_HEIGHT }
                : null,
            ]}>
              {/* HEADER BÖLÜMÜ */}
              <View style={isWide ? styles.colLeft : styles.colFull}>
                <Reveal animStyle={group1Anim}>
                  <View style={styles.header}>
                    <View style={styles.headerText}>
                      <Text
                        style={[styles.greetingText, {
                          color: theme.textDim, fontSize: 13 * fontScale,
                          fontWeight: highContrast ? '700' : '600',
                        }]}
                        numberOfLines={1}
                      >
                        {greeting}
                      </Text>

                      <TouchableOpacity
                        onPress={handleLocationPress}
                        activeOpacity={0.7}
                        style={styles.locationRow}
                        accessibilityRole="button"
                        accessibilityLabel={`Konum: ${location.district}. Değiştirmek için dokun.`}
                      >
                        <Ionicons name="location-sharp" size={17} color={theme.primary} style={{ marginRight: 4 }} />
                        <Text
                          accessibilityRole="header"
                          style={[styles.brand, {
                            color: theme.text, fontSize: 24 * fontScale,
                            fontWeight: '900',
                          }]}
                          numberOfLines={1}
                        >
                          {location.district}
                        </Text>
                        <Ionicons name="chevron-down" size={14} color={theme.textDim} style={{ marginLeft: 4 }} />
                      </TouchableOpacity>

                    </View>

                    <View style={styles.headerActions}>
                      <PressableScale
                        onPress={cycleFontScale}
                        accessibilityLabel={`Yazı boyutu: ${FONT_NAMES[fontIdx]}. Değiştirmek için dokun.`}
                        style={[styles.roundButtonSmall, {
                          backgroundColor: fontIdx > 0
                            ? (highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`))
                            : theme.surface,
                          borderColor: fontIdx > 0 ? theme.primary : theme.border,
                          borderWidth: highContrast ? 2 : 1,
                        }]}
                      >
                        <Text style={{
                          color: fontIdx > 0 ? theme.primary : theme.text,
                          fontWeight: '900',
                          fontSize: 11 + fontIdx * 1.5,
                        }}>
                          {FONT_LABELS[fontIdx]}
                        </Text>
                      </PressableScale>

                      <HeaderIconButton
                        icon={notificationsOn ? 'notifications-outline' : 'notifications-off-outline'}
                        badge={notificationsOn}
                        badgeColor={theme.primary}
                        onPress={handleNotificationPress}
                        theme={theme}
                        active={notificationsOn}
                        highContrast={highContrast}
                        accessibilityLabel={`Bildirimler ${notificationsOn ? 'açık' : 'kapalı'}`}
                      />
                    </View>
                  </View>

                  <InfoAlert
                    error={error}
                    kerahatInfo={kerahatInfo}
                    notice={notice}
                    onDismissNotice={() => setNotice('')}
                    onRetry={handleRefresh}
                    theme={theme}
                    fontScale={fontScale}
                    highContrast={highContrast}
                  />
                </Reveal>

                {/* HERO KARTI */}
                <Reveal animStyle={group1Anim}>
                  <View style={{ marginBottom: 16 }}>
                    <Hero
                      theme={theme}
                      compact={compact}
                      fontScale={fontScale}
                      isOffline={isNetworkOffline}
                      formattedDate={heroDateLabel}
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
                    />
                  </View>
                </Reveal>

                {/* VAKİT ÇİZGİSİ & İLERLEME & BİLDİRİM KARTI */}
                <Reveal animStyle={group2Anim}>
                  {prayers.length > 0 && homePrefs.showPrayerStrip !== false ? (
                    <View style={{ marginBottom: 14 }}>
                      <PrayerStrip
                        prayers={prayers}
                        now={now}
                        nextPrayer={nextPrayer}
                        theme={theme}
                        fontScale={fontScale}
                        highContrast={highContrast}
                        viewStyle={prayerViewStyle}
                        completions={completionState}
                        onToggleCompletion={togglePrayerCompletion}
                      />
                    </View>
                  ) : null}

                  {homePrefs.showDailyProgress !== false ? (
                    <CompactTimeline
                      prayers={prayers}
                      now={now}
                      theme={theme}
                      fontScale={fontScale}
                      highContrast={highContrast}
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
                    />
                  ) : null}
                </Reveal>
              </View>

              <View style={isWide ? styles.colRight : styles.colFull}>
                {/* HIZLI KISAYOLLAR */}
                <Reveal animStyle={group3Anim}>
                  {homePrefs.showQuickActions !== false ? (
                    <Section
                      title="Keşfet"
                      theme={theme}
                      fontScale={fontScale}
                      icon="compass-rose"
                      highContrast={highContrast}
                    >
                      <QuickActions
                        props={{ onOpenQibla, onOpenZikir, onOpenDua, onOpenCalendar }}
                        theme={theme}
                        fontScale={fontScale}
                        highContrast={highContrast}
                      />
                    </Section>
                  ) : null}
                </Reveal>

                {/* GÜNÜN İSİMLERİ */}
                <Reveal animStyle={group3Anim}>
                  {islamicNames.length > 0 && homePrefs.showDailyNames !== false ? (
                    <Section
                      title="Günün İsimleri"
                      subtitle="Günlük seçki"
                      theme={theme}
                      fontScale={fontScale}
                      icon="book-open-variant"
                      highContrast={highContrast}
                    >
                      <DailyNamesCard
                        female={dailyFemale}
                        male={dailyMale}
                        theme={theme}
                        fontScale={fontScale}
                        highContrast={highContrast}
                      />
                    </Section>
                  ) : null}
                </Reveal>

                {/* MANEVİ İÇERİKLER */}
                {maneviContentEnabled ? (
                  <Reveal animStyle={group4Anim}>
                    {renderManeviSection()}
                  </Reveal>
                ) : null}
              </View>
            </View>
          )}
        </ScrollView>

        <ActionSheet
          visible={sheetOpen}
          title="Vakit Bilgileri"
          message="Ne yapmak istersiniz?"
          actions={sheetActions}
          onClose={closeSheet}
          theme={theme}
          highContrast={highContrast}
          fontScale={fontScale}
          centered={isMedium}
        />

        {!isSimpleMode && prayerData && homePrefs.showStickyHero !== false ? (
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

  loadingBadge: {
    width: 96, height: 96, borderRadius: 48, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  bismillah: {
    fontSize: 24, fontWeight: '600', textAlign: 'center',
    writingDirection: 'rtl', marginTop: 32, lineHeight: 40,
  },
  loadingSubtitle: {
    fontSize: 14, fontWeight: '500', textAlign: 'center',
    marginTop: 12, lineHeight: 22, letterSpacing: 0.3,
  },
  loadingDivider: { width: 44, height: 1, marginVertical: 24 },
  loadingStatus: {
    fontSize: 12, marginTop: 16, letterSpacing: 0.4, fontWeight: '600',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingHorizontal: 4,
    paddingTop: 6,
    gap: 10,
  },
  headerText: { flex: 1, minWidth: 0 },
  greetingText: { fontWeight: '600', letterSpacing: 0.2, marginBottom: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  brand: { fontWeight: '900', letterSpacing: 0.2 },
  hijriSubtitle: {
    marginTop: 3, fontWeight: '600',
    letterSpacing: 0.1, lineHeight: 16,
  },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  roundButtonSmall: {
    width: 42, height: 42, borderRadius: RADIUS.md, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: 6, right: 6,
    width: 8, height: 8, borderRadius: 4,
    borderWidth: 1.5,
  },

  alert: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderWidth: 1, borderRadius: RADIUS.lg, marginBottom: 14,
  },
  alertText: { flex: 1 },
  alertError: {
    backgroundColor: 'rgba(239,68,68,0.10)',
    borderColor: 'rgba(239,68,68,0.4)',
  },
  alertAction: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(239,68,68,0.15)',
  },
  kerahatCard: {
    borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.md, gap: SPACING.sm,
  },
  kerahatHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kerahatIconWrap: {
    width: 30, height: 30, borderRadius: RADIUS.sm,
    alignItems: 'center', justifyContent: 'center',
  },
  kerahatHeaderText: { flex: 1, minWidth: 0 },
  kerahatEyebrow: { fontWeight: '900', letterSpacing: 0.8, marginBottom: 1 },
  kerahatTitle: { fontWeight: '900' },
  kerahatClock: { fontWeight: '800', flexShrink: 0 },
  kerahatBody: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kerahatCountdown: { flex: 1, minWidth: 0 },
  kerahatDivider: { width: 1, alignSelf: 'stretch' },
  kerahatDetails: { flex: 1, minWidth: 0, gap: 3 },
  kerahatDetailRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  kerahatBig: { fontWeight: '900', lineHeight: undefined },
  kerahatProgressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  kerahatProgressFill: { height: '100%', borderRadius: 2 },

  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  offlinePillText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  simpleHero: {
    borderRadius: RADIUS.xxl,
    padding: 20,
    marginBottom: 16,
  },
  simpleHeroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  simpleHeroEyebrow: {
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  simpleHeroDate: {
    fontWeight: '600',
    textTransform: 'capitalize',
    flexShrink: 1,
  },
  simpleHeroMain: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 14,
    gap: 12,
  },
  simpleHeroName: {
    fontWeight: '900',
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  simpleHeroTime: {
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
  },
  simpleHeroRemainingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
  },
  simpleHeroRemainingText: {
    fontWeight: '800',
  },
  simpleHeroFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  simpleHeroActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  simpleHeroActionText: {
    fontWeight: '800',
  },

  simpleListCard: {
    borderRadius: RADIUS.xl,
    padding: 16,
    marginBottom: 20,
  },
  simpleListHeader: {
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  simpleListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    minHeight: 50,
  },
  simpleListLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  simpleListName: {
    letterSpacing: 0.1,
  },
  simpleListNextTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  simpleListNextTagText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  simpleListRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  simpleListTime: {
    fontVariant: ['tabular-nums'],
  },

  heroShadowContainer: {},
  hero: {
    padding: 20,
    overflow: 'hidden', position: 'relative',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroDatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
    flexShrink: 1,
  },
  heroDateBadge: {
    fontSize: 10.8,
    fontWeight: '700',
    textTransform: 'capitalize',
    flexShrink: 1,
  },
  heroCenter: { alignItems: 'center', marginTop: 18 },
  heroEyebrowRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    justifyContent: 'center', marginBottom: 10,
  },
  heroEyebrow: {
    fontWeight: '900', letterSpacing: 1.4, textAlign: 'center',
  },
  approachingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
  },
  approachingDot: { width: 5, height: 5, borderRadius: 2.5 },
  approachingText: {
    fontWeight: '900', letterSpacing: 0.6,
  },
  heroNameRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    justifyContent: 'center',
  },
  heroNameTextBlock: {
    flexShrink: 1, alignItems: 'flex-start', minWidth: 0,
  },
  heroIcon: {
    alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: { fontWeight: '900', letterSpacing: -0.5 },
  heroTimePill: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  heroTime: {
    fontWeight: '800', letterSpacing: 1,
    fontVariant: ['tabular-nums'],
  },
  heroProgressWrap: { marginTop: 16 },
  heroFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 0, paddingTop: 14, gap: 8,
  },
  heroFooterStatus: {
    flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, minWidth: 0,
  },
  heroFooterRemaining: { fontSize: 12, fontWeight: '700', flexShrink: 1 },
  heroFooterMethod: { fontSize: 10.5, fontWeight: '600', flexShrink: 1 },
  heroIconBtn: {
    width: 32, height: 32, borderRadius: RADIUS.sm, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },

  progressTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },

  countdownRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'center', gap: 6, marginTop: 18,
  },
  countdownBlock: { alignItems: 'center', flex: 1, maxWidth: 74 },
  countdownPill: {
    paddingHorizontal: 8, paddingVertical: 8,
    width: '100%', alignItems: 'center',
  },
  countdownValue: {
    fontWeight: '900',
    fontVariant: ['tabular-nums'], letterSpacing: 0.5,
  },
  countdownLabel: {
    fontSize: 9.5, fontWeight: '800',
    letterSpacing: 1.2, marginTop: 5, textTransform: 'uppercase',
  },
  countdownSep: {
    fontWeight: '800', marginTop: 6, fontVariant: ['tabular-nums'],
  },

  stickyMini: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 100,
    ...SHADOW_SM,
  },
  stickyMiniInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 56,
  },
  stickyMiniIcon: {
    width: 36, height: 36, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center',
  },
  stickyMiniEyebrow: {
    fontWeight: '800', letterSpacing: 1, marginBottom: 2,
  },
  stickyMiniName: {
    fontWeight: '900', letterSpacing: -0.2,
  },
  stickyMiniCountdownBox: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: RADIUS.sm, borderWidth: 1,
    minWidth: 68, alignItems: 'center',
  },
  stickyMiniCountdown: {
    fontWeight: '900',
    fontVariant: ['tabular-nums'], letterSpacing: 0.4,
  },
  stickyMiniArrow: {
    width: 24, height: 24, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },

  compactTimeline: {
    padding: 14, marginBottom: 20,
  },
  compactTimelineRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10,
  },
  compactTimelineIcon: {
    width: 38, height: 38,
    alignItems: 'center', justifyContent: 'center',
  },
  compactTimelineLabel: { fontWeight: '800', letterSpacing: 1 },
  compactTimelineValue: { fontWeight: '900', marginTop: 3 },
  compactTimelineNext: { fontWeight: '900', letterSpacing: 0.5 },
  compactTimelineBar: { height: 5, borderRadius: 3, overflow: 'hidden' },
  compactTimelineBarFill: { height: '100%', borderRadius: 3 },

  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.lg,
    marginBottom: 20,
  },
  notifCardIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  prayerStripContent: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 2,
  },
  prayerStripCell: { minWidth: 0 },
  prayerCardPress: { width: '100%' },
  prayerCard: {
    width: '100%',
    alignItems: 'center', paddingVertical: 12, paddingHorizontal: 6,
    gap: 6, position: 'relative', overflow: 'hidden', borderRadius: 14,
  },
  prayerCardActiveShadow: Platform.select({
    web: { boxShadow: '0 4px 12px rgba(0,0,0,0.22)' },
    default: {
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28, shadowRadius: 10, elevation: 4,
    },
  }),
  prayerCardIcon: {
    width: 30, height: 30, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  prayerCardName: { fontWeight: '800', letterSpacing: 0.3 },
  prayerCardTime: { fontWeight: '900', fontVariant: ['tabular-nums'] },
  prayerCardCheckTouch: {
    position: 'absolute', top: 4, right: 4,
    width: 13, height: 13,
    alignItems: 'center', justifyContent: 'center',
  },
  prayerCardCheck: {
    width: 13, height: 13, borderRadius: 6.5,
    alignItems: 'center', justifyContent: 'center',
  },

  prayerListContainer: {
    borderRadius: RADIUS.lg, overflow: 'hidden',
  },
  prayerListRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, gap: 10, minHeight: 56,
  },
  prayerListLeft: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    flexShrink: 1, minWidth: 0,
  },
  prayerListIcon: {
    width: 30, height: 30, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  prayerListName: { fontWeight: '800', flexShrink: 1 },
  prayerListBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  prayerListBadgeText: { fontWeight: '900', letterSpacing: 0.3 },
  prayerListRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prayerListTime: { fontWeight: '900', fontVariant: ['tabular-nums'] },
  prayerListCheck: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  prayerListDivider: { height: StyleSheet.hairlineWidth },

  prayerCompactContent: {
    flexDirection: 'row', flexWrap: 'nowrap', paddingVertical: 2,
  },
  prayerCompactCell: { minWidth: 0 },
  prayerCompactCard: {
    width: '100%', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4,
    gap: 3, borderRadius: 14,
  },
  prayerCompactIcon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  prayerCompactName: { fontWeight: '800', letterSpacing: 0.2 },
  prayerCompactTime: { fontWeight: '900', fontVariant: ['tabular-nums'] },
  prayerCompactDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 2 },
  prayerCardActiveDot: {
    position: 'absolute', bottom: 4, left: '50%',
    marginLeft: -3, width: 6, height: 6, borderRadius: 3,
  },
  tomorrowBadgeInline: {
    position: 'absolute',
    top: 4, right: 4,
    paddingHorizontal: 5, paddingVertical: 1,
    borderRadius: 4,
  },

  section: { marginBottom: 22 },
  sectionHeading: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', gap: 10, marginBottom: 12, paddingHorizontal: 2,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  sectionIconBox: {
    width: 30, height: 30, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { fontWeight: '900', letterSpacing: 0.2, flexShrink: 1 },

  quickActionsRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    gap: 10,
  },
  quickAction: {
    flex: 1, alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 4,
  },
  quickActionIcon: {
    width: 46, height: 46,
    alignItems: 'center', justifyContent: 'center',
  },
  quickActionLabel: { fontWeight: '800' },

  namesCard: { overflow: 'hidden' },
  nameRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 16, paddingVertical: 16,
  },
  nameArabicBox: {
    width: 72, height: 72, borderRadius: RADIUS.lg, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8,
  },
  nameArabicText: { fontWeight: '800', textAlign: 'center', writingDirection: 'rtl' },
  nameInfo: { flex: 1, minWidth: 0, gap: 4 },
  nameMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  genderChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  genderChipText: { fontWeight: '900', letterSpacing: 0.5 },
  nameOrigin: { fontStyle: 'italic', fontWeight: '700', flexShrink: 1 },
  nameTitle: { fontWeight: '900', letterSpacing: 0.2, marginTop: 2 },
  nameMeaning: { marginTop: 2, fontWeight: '500' },
  namesDivider: { height: StyleSheet.hairlineWidth },

  sheetRoot: {
    flex: 1, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.lg,
  },
  sheet: {
    width: '100%', maxWidth: 420,
    borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl,
  },
  sheetTitle: { fontWeight: '900', textAlign: 'center' },
  sheetMessage: { textAlign: 'center', marginTop: 6, fontWeight: '500' },
  sheetActions: { gap: 10, marginTop: SPACING.xl },
  sheetBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    minHeight: 52, borderRadius: RADIUS.lg, paddingHorizontal: 14,
  },
  sheetCancel: { backgroundColor: 'transparent' },
});