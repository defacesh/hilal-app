// src/screens/SiyerScreen.js
import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  useEffect,
  memo,
} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  Share,
  Platform,
  BackHandler,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText as Text } from '../components/AppText';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useAppFont } from '../hooks/useAppFont';
import { SIYER_INFO, SIYER_PERIODS } from '../data/siyerData';
import { SIYER_INFO as SIYER_INFO_EN, SIYER_PERIODS as SIYER_PERIODS_EN } from '../data/siyerDataEn';
import { useTranslation, getCurrentLanguage, tL } from '../i18n/TranslationContext';

/* ================================================================
   Güvenli modül yüklemeleri
   ================================================================ */
let Haptics = null;
try { Haptics = require('expo-haptics'); } catch {}

let AsyncStorage = null;
try {
  const mod = require('@react-native-async-storage/async-storage');
  AsyncStorage = mod?.default ?? mod;
} catch {}

const hapticLight = () => {
  try {
    if (useAppStore.getState().globalHaptic === false) return;
    if (!Haptics || typeof Haptics.impactAsync !== 'function') return;
    const map = Haptics.ImpactFeedbackStyle ?? {};
    Haptics.impactAsync(map.Light);
  } catch {}
};
const hapticMedium = () => {
  try {
    if (useAppStore.getState().globalHaptic === false) return;
    if (!Haptics || typeof Haptics.impactAsync !== 'function') return;
    const map = Haptics.ImpactFeedbackStyle ?? {};
    Haptics.impactAsync(map.Medium);
  } catch {}
};

/* ================================================================
   Sabitler
   ================================================================ */
const SIZE_OPTIONS = [
  { value: 1.0,  label: 'Normal',    labelEn: 'Normal',      preview: 14 },
  { value: 1.15, label: 'Büyük',     labelEn: 'Large',       preview: 17 },
  { value: 1.3,  label: 'Çok büyük', labelEn: 'Extra large', preview: 21 },
];

const BESMELE = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const SALAVAT_AR =
  'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ';
const SALAVAT_TR =
  'Allâhümme salli ve sellim alâ Seyyidinâ Muhammedin ve alâ âlihî ve sahbihî ecmaîn.';

const PROGRESS_KEY = '@nida/siyer_progress_v1';

/* ================================================================
   Aktif dildeki Siyer verisi
   ================================================================ */
let ACTIVE_INFO = SIYER_INFO;
let ACTIVE_PERIODS = SIYER_PERIODS;
let ALL_EVENTS = [];
let TOTAL_EVENTS = 0;
let _siyerLang = null;

function syncSiyerData(langOverride) {
  const lang = (langOverride || getCurrentLanguage()) === 'en' ? 'en' : 'tr';
  if (_siyerLang === lang) return;
  _siyerLang = lang;

  ACTIVE_INFO = lang === 'en' ? SIYER_INFO_EN : SIYER_INFO;
  ACTIVE_PERIODS = lang === 'en' ? SIYER_PERIODS_EN : SIYER_PERIODS;

  const flat = [];
  ACTIVE_PERIODS.forEach((period, pIdx) => {
    const events = period.events || [];
    events.forEach((event, eIdx) => {
      flat.push({
        period,
        event,
        chapterIdx: pIdx,
        eventIdx: eIdx,
        isFirstInChapter: eIdx === 0,
        isLastInChapter: eIdx === events.length - 1,
        isFirstOfBook: pIdx === 0 && eIdx === 0,
        isLastOfBook: pIdx === ACTIVE_PERIODS.length - 1 && eIdx === events.length - 1,
      });
    });
  });
  ALL_EVENTS = flat;
  TOTAL_EVENTS = flat.length;
}

syncSiyerData();

const eventKey = (periodId, eventId) => `${periodId}::${eventId}`;

const estimateReadMinutes = (event) => {
  const len = (event?.description || '').length;
  return Math.max(1, Math.ceil(len / 1200));
};

const findChapterStartIndex = (periodId, readEvents) => {
  const chapterEvents = ALL_EVENTS.filter((e) => e.period.id === periodId);
  if (chapterEvents.length === 0) return 0;
  for (const item of chapterEvents) {
    const key = eventKey(item.period.id, item.event.id);
    if (!readEvents[key]) return ALL_EVENTS.indexOf(item);
  }
  return ALL_EVENTS.indexOf(chapterEvents[0]);
};

const findLastPositionIndex = (lastKey) => {
  if (!lastKey) return -1;
  return ALL_EVENTS.findIndex(
    (e) => eventKey(e.period.id, e.event.id) === lastKey
  );
};

const luminance = (hex) => {
  if (typeof hex !== 'string' || hex[0] !== '#') return null;
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length < 6) return null;
  const n = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return null;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

const timeAgo = (timestamp) => {
  if (!timestamp) return null;
  const diff = Date.now() - timestamp;
  const m = Math.floor(diff / 60000);
  if (m < 1) return tL('Az önce', 'Just now');
  if (m < 60) return tL(`${m} dk önce`, `${m} min ago`);
  const h = Math.floor(m / 60);
  if (h < 24) return tL(`${h} saat önce`, `${h} hr ago`);
  const d = Math.floor(h / 24);
  if (d === 1) return tL('Dün', 'Yesterday');
  if (d < 7) return tL(`${d} gün önce`, `${d} days ago`);
  return tL(`${Math.floor(d / 7)} hafta önce`, `${Math.floor(d / 7)} weeks ago`);
};

/* ================================================================
   Stiller Context
   ================================================================ */
const StylerContext = React.createContext(null);
const useStyler = () => React.useContext(StylerContext) || defaultStyles;

/* ================================================================
   Progress hook
   ================================================================ */
function useSiyerProgress() {
  const [state, setState] = useState({ lastKey: null, readEvents: {}, lastReadAt: 0 });
  const [loaded, setLoaded] = useState(!AsyncStorage);

  useEffect(() => {
    if (!AsyncStorage) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(PROGRESS_KEY);
        if (!cancelled && raw) {
          const parsed = JSON.parse(raw);
          setState({
            lastKey: parsed?.lastKey ?? null,
            readEvents: parsed?.readEvents ?? {},
            lastReadAt: parsed?.lastReadAt ?? 0,
          });
        }
      } catch {}
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, []);

  const persist = useCallback((next) => {
    if (!AsyncStorage) return;
    AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const markRead = useCallback((key) => {
    setState((prev) => {
      if (prev.lastKey === key && prev.readEvents[key]) return prev;
      const next = {
        lastKey: key,
        readEvents: { ...prev.readEvents, [key]: true },
        lastReadAt: Date.now(),
      };
      persist(next);
      return next;
    });
  }, [persist]);

  const resetProgress = useCallback(() => {
    const next = { lastKey: null, readEvents: {}, lastReadAt: 0 };
    setState(next);
    persist(next);
  }, [persist]);

  return { progress: state, loaded, markRead, resetProgress };
}

/* ================================================================
   Küçük bileşenler
   ================================================================ */
const RubStar = memo(function RubStar({ size = 12, color, outline = false, strokeWidth = 1, style }) {
  const a = size / Math.SQRT2;
  const base = outline
    ? { borderWidth: strokeWidth, borderColor: color }
    : { backgroundColor: color };
  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={[{ position: 'absolute', width: a, height: a }, base]} />
      <View style={[{ position: 'absolute', width: a, height: a, transform: [{ rotate: '45deg' }] }, base]} />
    </View>
  );
});

const Ornament = memo(function Ornament({ pal, children, style }) {
  const styles = useStyler();
  return (
    <View style={[styles.ornament, style]}>
      <View style={[styles.ornamentLine, { backgroundColor: pal.goldSoft }]} />
      {children || <RubStar size={11} color={pal.gold} />}
      <View style={[styles.ornamentLine, { backgroundColor: pal.goldSoft }]} />
    </View>
  );
});

const ProgressBar = memo(function ProgressBar({
  ratio, height = 5, trackColor, fillColor, radius = 3,
}) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <View style={{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: trackColor }}>
      <View style={{ height, width: `${clamped * 100}%`, backgroundColor: fillColor, borderRadius: radius }} />
    </View>
  );
});

const SizeBar = memo(function SizeBar({
  selectedValue, theme, pal, highContrast, onChange, largeTouchTargets,
}) {
  const styles = useStyler();
  return (
    <View style={[styles.sizeBar, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
      {SIZE_OPTIONS.map((opt) => {
        const selected = Math.abs(selectedValue - opt.value) < 0.01;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`Yazı boyutu: ${opt.label}`}
            style={[
              styles.sizeOption,
              {
                borderColor: selected ? pal.gold : theme.border,
                borderWidth: selected || highContrast ? 2 : 1,
                backgroundColor: selected ? pal.goldSoft : theme.background,
                minHeight: largeTouchTargets ? 74 : 58,
              },
            ]}
          >
            <Text
              style={{
                fontSize: opt.preview * (largeTouchTargets ? 1.1 : 1),
                color: selected ? pal.gold : theme.text,
                fontWeight: selected ? '800' : '600',
              }}
            >
              Aa
            </Text>
            <Text style={[styles.sizeLabel, { color: selected ? pal.gold : theme.textDim }]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

/* ================================================================
   AÇILIŞ / EDİTORYAL SAYFA (CoverView)
   ================================================================ */
const CoverView = memo(function CoverView({
  theme, pal, highContrast, progress, bottomInset, largeTouchTargets,
  onStart, onContinue, onToc, onExit,
}) {
  const styles = useStyler();
  const lastIndex = findLastPositionIndex(progress.lastKey);
  const hasProgress = !!progress.lastKey && lastIndex > 0;

  const totalRead = useMemo(() => Object.keys(progress.readEvents).length, [progress.readEvents]);
  const overallRatio = TOTAL_EVENTS > 0 ? totalRead / TOTAL_EVENTS : 0;

  const continueInfo = useMemo(() => {
    if (!hasProgress) return null;
    const item = ALL_EVENTS[lastIndex];
    if (!item) return null;
    return {
      period: item.period,
      event: item.event,
      eventIdx: item.eventIdx,
      chapterTotal: item.period.events.length,
    };
  }, [hasProgress, lastIndex]);

  const lastReadText = useMemo(() => timeAgo(progress.lastReadAt), [progress.lastReadAt]);
  const onPrimary = highContrast ? '#000000' : (theme.onPrimary || '#FFF');

  const iconBtnStyle = [
    styles.iconBtn,
    {
      borderColor: highContrast ? theme.text : theme.border,
      borderWidth: highContrast ? 2 : 1,
      backgroundColor: theme.surface,
      width: largeTouchTargets ? 52 : 44,
      height: largeTouchTargets ? 52 : 44,
      borderRadius: largeTouchTargets ? 26 : 22,
    },
  ];

  const firstRange = ACTIVE_PERIODS[0]?.dateRange;
  const lastRange = ACTIVE_PERIODS[ACTIVE_PERIODS.length - 1]?.dateRange;
  const eraSummary = firstRange && lastRange
    ? `${firstRange} · ${lastRange}`
    : tL("HZ. MUHAMMED (S.A.V.)'İN HAYATI", 'THE LIFE OF THE PROPHET MUHAMMAD (PBUH)');

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.coverScroll, { paddingBottom: Math.max(44, bottomInset + 28) }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Üst Navigasyon */}
      <View style={styles.coverTopBar}>
        {onExit ? (
          <Pressable onPress={onExit} accessibilityLabel={tL('Geri dön', 'Go back')} style={iconBtnStyle}>
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>
        ) : (
          <View style={{ width: largeTouchTargets ? 52 : 44 }} />
        )}
        <View style={{ flex: 1 }} />
        <Pressable onPress={onToc} accessibilityLabel={tL('İçindekiler', 'Contents')} style={iconBtnStyle}>
          <Ionicons name="list" size={22} color={theme.text} />
        </Pressable>
      </View>

      {/* Editoryal Başlık Alanı */}
      <View style={styles.coverHero}>
        <View style={[styles.coverPill, { backgroundColor: pal.goldSoft, borderColor: pal.gold }]}>
          <Text style={[styles.coverPillText, { color: pal.gold }]}>
            {tL("SİYER-İ NEBİ · HZ. MUHAMMED (S.A.V.)", 'SEERAH · PROPHET MUHAMMAD (PBUH)')}
          </Text>
        </View>

        <Text style={[styles.heroBesmele, { color: pal.gold }]}>{BESMELE}</Text>

        <Text style={[styles.heroTitle, { color: theme.text }]}>
          {ACTIVE_INFO.title}
        </Text>

        <Text style={[styles.heroSubtitle, { color: highContrast ? theme.text : theme.textDim }]}>
          {ACTIVE_INFO.subtitle}
        </Text>

        {/* Dönem & Kapsam Şeridi */}
        <View
          style={[
            styles.metaStrip,
            {
              backgroundColor: theme.surface,
              borderColor: highContrast ? theme.text : theme.border,
              borderWidth: highContrast ? 2 : 1,
            },
          ]}
        >
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={15} color={pal.gold} />
            <Text style={[styles.metaRowText, { color: theme.text }]} numberOfLines={2}>
              {eraSummary}
            </Text>
          </View>

          <View style={[styles.metaDivider, { backgroundColor: theme.border }]} />

          <View style={styles.metaRow}>
            <Ionicons name="layers-outline" size={15} color={pal.gold} />
            <Text style={[styles.metaRowText, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL(`${ACTIVE_PERIODS.length} Bölüm · ${TOTAL_EVENTS} Olay`, `${ACTIVE_PERIODS.length} Chapters · ${TOTAL_EVENTS} Events`)}
            </Text>
          </View>
        </View>

        {/* Açıklama */}
        <Text style={[styles.coverDescText, { color: highContrast ? theme.text : theme.textDim }]}>
          {ACTIVE_INFO.description}
        </Text>

        {/* Aksiyonlar */}
        <View style={styles.coverActions}>
          {hasProgress && continueInfo ? (
            <Pressable
              onPress={onContinue}
              accessibilityRole="button"
              accessibilityLabel={tL(`Kaldığın yerden devam et. ${continueInfo.period.title}, ${continueInfo.eventIdx + 1}. olay${lastReadText ? `. Son okuma ${lastReadText}` : ''}`, `Continue where you left off. ${continueInfo.period.title}, event ${continueInfo.eventIdx + 1}${lastReadText ? `. Last read ${lastReadText}` : ''}`)}
              style={({ pressed }) => [
                styles.ctaPrimary,
                {
                  backgroundColor: theme.primary,
                  opacity: pressed ? 0.9 : 1,
                  minHeight: largeTouchTargets ? 76 : 68,
                  paddingVertical: 13,
                },
              ]}
            >
              <View style={[styles.ctaIconBadge, { backgroundColor: highContrast ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.16)' }]}>
                <Ionicons name="bookmark" size={18} color={onPrimary} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={[styles.ctaPrimaryTitle, { color: onPrimary }]}
                  numberOfLines={1}
                >
                  {tL('Kaldığın yerden devam et', 'Continue where you left off')}
                </Text>
                <Text
                  style={[styles.ctaPrimarySub, { color: highContrast ? '#000000' : (onPrimary + 'D4') }]}
                  numberOfLines={1}
                >
                  {continueInfo.period.title} · {tL('Olay', 'Event')} {continueInfo.eventIdx + 1}/{continueInfo.chapterTotal}
                </Text>
                {lastReadText ? (
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    marginTop: 3,
                    alignSelf: 'flex-start',
                  }}>
                    <Ionicons name="time-outline" size={11} color={highContrast ? '#000000' : (onPrimary + 'B8')} />
                    <Text style={{
                      color: highContrast ? '#000000' : (onPrimary + 'B8'),
                      fontSize: 10.5,
                      fontWeight: '600',
                    }}>
                      {tL('Son', 'Last')}: {lastReadText}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Ionicons name="arrow-forward" size={20} color={onPrimary} />
            </Pressable>
          ) : null}

          <Pressable
            onPress={onStart}
            accessibilityRole="button"
            accessibilityLabel={hasProgress ? tL('Baştan başla', 'Start over') : tL('Okumaya başla', 'Start reading')}
            style={({ pressed }) => [
              hasProgress ? styles.ctaSecondary : styles.ctaPrimary,
              hasProgress
                ? {
                    borderColor: highContrast ? theme.text : theme.border,
                    borderWidth: highContrast ? 2 : 1,
                    backgroundColor: theme.surface,
                    opacity: pressed ? 0.9 : 1,
                    minHeight: largeTouchTargets ? 62 : 54,
                  }
                : {
                    backgroundColor: theme.primary,
                    opacity: pressed ? 0.9 : 1,
                    minHeight: largeTouchTargets ? 68 : 60,
                  },
            ]}
          >
            <Ionicons
              name={hasProgress ? 'refresh' : 'book'}
              size={19}
              color={hasProgress ? theme.text : onPrimary}
            />
            <Text
              style={[
                styles.ctaPrimaryTitle,
                {
                  color: hasProgress ? theme.text : onPrimary,
                  flex: 1,
                },
              ]}
            >
              {hasProgress ? tL('Baştan başla', 'Start over') : tL('Okumaya başla', 'Start reading')}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={hasProgress ? theme.text : onPrimary}
            />
          </Pressable>

          {hasProgress ? (
            <View style={[
              styles.coverOverallWrap,
              {
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : theme.border,
                borderWidth: highContrast ? 2 : 1,
              },
            ]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
                <Text style={[styles.coverOverallLabel, { color: highContrast ? theme.text : theme.textDim }]}>
                  {tL('Genel okuma', 'Overall reading')}
                </Text>
                <Text style={[styles.coverOverallValue, { color: pal.gold }]}>
                  {totalRead} / {TOTAL_EVENTS} · {tL(`%${Math.round(overallRatio * 100)}`, `${Math.round(overallRatio * 100)}%`)}
                </Text>
              </View>
              <ProgressBar ratio={overallRatio} height={5} trackColor={theme.border} fillColor={pal.gold} radius={3} />
            </View>
          ) : null}

          <Pressable
            onPress={onToc}
            accessibilityRole="button"
            accessibilityLabel={tL('İçindekiler', 'Contents')}
            style={({ pressed }) => [
              styles.ctaTertiary,
              { opacity: pressed ? 0.65 : 1, minHeight: largeTouchTargets ? 52 : 42 },
            ]}
          >
            <Ionicons name="list" size={16} color={pal.gold} />
            <Text style={[styles.ctaTertiaryText, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL('İçindekiler', 'Contents')}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
});

/* ================================================================
   İÇİNDEKİLER
   ================================================================ */
const TocView = memo(function TocView({
  theme, pal, highContrast, progress, bottomInset, largeTouchTargets,
  onChapterPress, onBack,
}) {
  const styles = useStyler();
  const totalRead = useMemo(() => Object.keys(progress.readEvents).length, [progress.readEvents]);
  const overallRatio = TOTAL_EVENTS > 0 ? totalRead / TOTAL_EVENTS : 0;
  const lastIndex = findLastPositionIndex(progress.lastKey);
  const lastPeriodId = lastIndex >= 0 ? ALL_EVENTS[lastIndex]?.period?.id : null;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.tocTopBar}>
        <Pressable
          onPress={onBack}
          accessibilityLabel={tL('Geri dön', 'Go back')}
          style={[
            styles.iconBtn,
            {
              borderColor: highContrast ? theme.text : theme.border,
              borderWidth: highContrast ? 2 : 1,
              backgroundColor: theme.surface,
              width: largeTouchTargets ? 52 : 44,
              height: largeTouchTargets ? 52 : 44,
              borderRadius: largeTouchTargets ? 26 : 22,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center', minWidth: 0 }}>
          <Text style={[styles.tocTitle, { color: theme.text }]}>{tL('İçindekiler', 'Contents')}</Text>
          <Text style={[styles.tocSubtitle, { color: highContrast ? theme.text : theme.textDim }]}>
            {tL(`${ACTIVE_PERIODS.length} bölüm · ${TOTAL_EVENTS} olay`, `${ACTIVE_PERIODS.length} chapters · ${TOTAL_EVENTS} events`)}
          </Text>
        </View>
        <View style={{ width: largeTouchTargets ? 52 : 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.tocScroll, { paddingBottom: Math.max(32, bottomInset + 16) }]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.tocProgressCard,
            {
              backgroundColor: theme.surface,
              borderColor: highContrast ? theme.text : theme.border,
              borderWidth: highContrast ? 2 : 1,
            },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 11 }}>
            <View style={[styles.tocProgressIcon, { backgroundColor: pal.goldSoft }]}>
              <Ionicons name="bookmarks" size={18} color={pal.gold} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.tocProgressLabel, { color: highContrast ? theme.text : theme.textDim }]}>
                {tL('GENEL İLERLEME', 'OVERALL PROGRESS')}
              </Text>
              <Text style={[styles.tocProgressValue, { color: theme.text }]} numberOfLines={1}>
                {tL(`${totalRead} / ${TOTAL_EVENTS} olay okundu`, `${totalRead} / ${TOTAL_EVENTS} events read`)}
              </Text>
            </View>
            <Text style={[styles.tocProgressPct, { color: pal.gold }]}>
              {tL(`%${Math.round(overallRatio * 100)}`, `${Math.round(overallRatio * 100)}%`)}
            </Text>
          </View>
          <ProgressBar ratio={overallRatio} height={6} trackColor={theme.border} fillColor={pal.gold} radius={3} />
        </View>

        <Text style={[styles.tocSectionLabel, { color: highContrast ? theme.text : theme.textDim }]}>{tL('BÖLÜMLER', 'CHAPTERS')}</Text>

        {ACTIVE_PERIODS.map((period, idx) => {
          const chapterEvents = period.events || [];
          const readCount = chapterEvents.filter(
            (e) => progress.readEvents[eventKey(period.id, e.id)]
          ).length;
          const isComplete = readCount === chapterEvents.length && chapterEvents.length > 0;
          const isCurrent = lastPeriodId === period.id;
          const ratio = chapterEvents.length > 0 ? readCount / chapterEvents.length : 0;
          const totalChapterMins = chapterEvents.reduce((s, e) => s + estimateReadMinutes(e), 0);

          return (
            <Pressable
              key={period.id}
              onPress={() => onChapterPress(period.id)}
              accessibilityRole="button"
              accessibilityLabel={tL(`Bölüm ${idx + 1}: ${period.title}. ${readCount} / ${chapterEvents.length} olay okundu. Yaklaşık ${totalChapterMins} dakika`, `Chapter ${idx + 1}: ${period.title}. ${readCount} / ${chapterEvents.length} events read. About ${totalChapterMins} minutes`)}
              style={({ pressed }) => [
                styles.tocChapter,
                {
                  backgroundColor: isCurrent ? pal.goldSoft : theme.surface,
                  borderColor: isCurrent ? pal.gold : (highContrast ? theme.text : theme.border),
                  borderWidth: isCurrent || highContrast ? 2 : 1,
                  opacity: pressed ? 0.85 : 1,
                  padding: largeTouchTargets ? 18 : 14,
                },
              ]}
            >
              <View
                style={[
                  styles.tocChapterNum,
                  { backgroundColor: isCurrent ? pal.gold : pal.goldSoft },
                ]}
              >
                <Text
                  style={[
                    styles.tocChapterNumText,
                    { color: isCurrent ? (highContrast ? '#000' : '#FFF') : pal.gold },
                  ]}
                >
                  {idx + 1}
                </Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text
                    style={[styles.tocChapterTitle, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {period.title}
                  </Text>
                  {isComplete ? (
                    <View style={[styles.tocBadge, { backgroundColor: pal.goldSoft }]}>
                      <Ionicons name="checkmark" size={10} color={pal.gold} />
                      <Text style={[styles.tocBadgeText, { color: pal.gold }]}>{tL('Tamam', 'Done')}</Text>
                    </View>
                  ) : isCurrent ? (
                    <View style={[styles.tocBadge, { backgroundColor: pal.gold }]}>
                      <Ionicons name="bookmark" size={9} color={highContrast ? '#000' : '#FFF'} />
                      <Text
                        style={[
                          styles.tocBadgeText,
                          { color: highContrast ? '#000' : '#FFF' },
                        ]}
                      >
                        {tL('Kaldığın yer', 'Last position')}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                  <Text style={[styles.tocChapterMeta, { color: pal.gold }]}>
                    {period.dateRange}
                  </Text>
                  <Text style={[styles.tocChapterMeta, { color: highContrast ? theme.text : theme.textMuted }]}>·</Text>
                  <Text style={[styles.tocChapterMeta, { color: highContrast ? theme.text : theme.textMuted }]}>
                    {readCount} / {chapterEvents.length}
                  </Text>
                  <Text style={[styles.tocChapterMeta, { color: highContrast ? theme.text : theme.textMuted }]}>·</Text>
                  <Text style={[styles.tocChapterMeta, { color: highContrast ? theme.text : theme.textMuted }]}>
                    ~{totalChapterMins} {tL('dk', 'min')}
                  </Text>
                </View>
                <View style={{ marginTop: 8 }}>
                  <ProgressBar ratio={ratio} height={3} trackColor={theme.border} fillColor={pal.gold} radius={2} />
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={highContrast ? theme.text : theme.textDim} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
});

/* ================================================================
   OKUYUCU
   ================================================================ */
const ReaderView = memo(function ReaderView({
  index, theme, pal, highContrast, fontScale, readingFontScale,
  showSizeBar, onToggleSizeBar, onFontChange,
  bottomInset, largeTouchTargets,
  onPrev, onNext, onBack, onToc, onShare, onRestart,
}) {
  const styles = useStyler();
  const scrollRef = useRef(null);
  const item = ALL_EVENTS[index];
  if (!item) return null;

  const { period, event, eventIdx, chapterIdx, isFirstInChapter, isLastOfBook } = item;
  const chapterTotal = period.events.length;
  const overallProgress = (index + 1) / TOTAL_EVENTS;
  const primaryColor = highContrast ? '#000000' : (theme.onPrimary || '#FFF');
  const readMins = estimateReadMinutes(event);

  const bodySize = 17 * fontScale;
  const bodyLineHeight = Math.round(bodySize * (fontScale >= 1.3 ? 1.85 : 1.75));
  const titleSize = 26 * fontScale;
  const titleLineHeight = Math.round(titleSize * (fontScale >= 1.3 ? 1.45 : 1.35));

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
  }, [index]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.readerTopBar}>
        <Pressable
          onPress={onBack}
          accessibilityLabel={tL('Kitap kapağına dön', 'Back to book cover')}
          style={[
            styles.iconBtn,
            {
              borderColor: highContrast ? theme.text : theme.border,
              borderWidth: highContrast ? 2 : 1,
              backgroundColor: theme.surface,
              width: largeTouchTargets ? 52 : 44,
              height: largeTouchTargets ? 52 : 44,
              borderRadius: largeTouchTargets ? 26 : 22,
            },
          ]}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center', minWidth: 0 }}>
          <Text style={[styles.readerChapterLabel, { color: pal.gold }]} numberOfLines={1}>
            {tL('BÖLÜM', 'CHAPTER')} {chapterIdx + 1} · {eventIdx + 1} / {chapterTotal}
          </Text>
          <Text style={[styles.readerChapterTitle, { color: theme.text }]} numberOfLines={1}>
            {period.title}
          </Text>
        </View>
        <Pressable
          onPress={onToggleSizeBar}
          accessibilityLabel={tL('Yazı boyutunu ayarla', 'Adjust text size')}
          accessibilityState={{ expanded: showSizeBar }}
          style={[
            styles.iconBtn,
            {
              borderColor: showSizeBar ? pal.gold : (highContrast ? theme.text : theme.border),
              borderWidth: showSizeBar || highContrast ? 2 : 1,
              backgroundColor: showSizeBar ? pal.goldSoft : theme.surface,
              width: largeTouchTargets ? 52 : 44,
              height: largeTouchTargets ? 52 : 44,
              borderRadius: largeTouchTargets ? 26 : 22,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="format-size"
            size={20}
            color={showSizeBar ? pal.gold : theme.text}
          />
        </Pressable>
      </View>

      <View
        style={[styles.readerProgressTrack, { backgroundColor: pal.goldSoft }]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(overallProgress * 100) }}
      >
        <View
          style={[
            styles.readerProgressBar,
            { width: `${overallProgress * 100}%`, backgroundColor: pal.gold },
          ]}
        />
      </View>

      {showSizeBar ? (
        <SizeBar
          selectedValue={readingFontScale}
          theme={theme}
          pal={pal}
          highContrast={highContrast}
          onChange={onFontChange}
          largeTouchTargets={largeTouchTargets}
        />
      ) : null}

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.readerContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.readerContentInner}>
          {isFirstInChapter ? (
            <View style={styles.readerChapterMark}>
              <Text style={[styles.readerChapterMarkLabel, { color: pal.gold }]}>
                {tL('BÖLÜM', 'CHAPTER')} {chapterIdx + 1}
              </Text>
              <Ornament pal={pal} style={{ marginVertical: 14 }} />
              <Text style={[styles.readerChapterMarkTitle, { color: theme.text }]}>
                {period.title}
              </Text>
              <Text style={[styles.readerChapterMarkRange, { color: highContrast ? theme.text : theme.textDim }]}>
                {period.dateRange}
              </Text>
            </View>
          ) : null}

          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            marginBottom: 12,
          }}>
            <Text style={[styles.readerDate, { color: pal.gold, marginBottom: 0 }]}>
              {event.date}
            </Text>
            <Text style={{ color: highContrast ? theme.text : theme.textMuted, fontSize: 12, fontWeight: '600' }}>·</Text>
            <Ionicons name="time-outline" size={12} color={highContrast ? theme.text : theme.textMuted} />
            <Text style={{ color: highContrast ? theme.text : theme.textMuted, fontSize: 12, fontWeight: '600' }}>
              ~{readMins} {tL('dk', 'min')}
            </Text>
          </View>

          <Text
            accessibilityRole="header"
            style={[
              styles.readerTitle,
              {
                color: theme.text,
                fontSize: titleSize,
                lineHeight: titleLineHeight,
              },
            ]}
          >
            {event.title}
          </Text>

          <Ornament pal={pal} style={{ marginVertical: 18 }} />

          <Text
            selectable
            style={[
              styles.readerBody,
              {
                color: theme.text,
                fontSize: bodySize,
                lineHeight: bodyLineHeight,
              },
            ]}
          >
            {event.description}
          </Text>

          <View style={styles.readerActions}>
            <Pressable
              onPress={() => onShare(event)}
              accessibilityLabel={tL(`${event.title} olayını paylaş`, `Share the event ${event.title}`)}
              style={({ pressed }) => [
                styles.readerShareBtn,
                {
                  backgroundColor: theme.surface,
                  borderColor: highContrast ? theme.text : theme.border,
                  borderWidth: highContrast ? 2 : 1,
                  opacity: pressed ? 0.65 : 1,
                  minHeight: largeTouchTargets ? 48 : 38,
                  paddingHorizontal: largeTouchTargets ? 16 : 13,
                },
              ]}
            >
              <Ionicons name="share-outline" size={15} color={highContrast ? theme.text : theme.textDim} />
              <Text style={[styles.readerShareText, { color: highContrast ? theme.text : theme.textDim }]}>{tL('Paylaş', 'Share')}</Text>
            </Pressable>
          </View>

          {isLastOfBook ? (
            <View style={styles.readerEndBlock}>
              <Ornament pal={pal} style={{ marginVertical: 26 }} />
              <Text style={[styles.readerEndTitle, { color: pal.gold }]}>— SON —</Text>
              <Text style={[styles.readerEndAr, { color: pal.gold }]}>{SALAVAT_AR}</Text>
              <Text
                style={[
                  styles.readerEndTr,
                  {
                    color: highContrast ? theme.text : theme.textDim,
                    fontSize: 14 * fontScale,
                    lineHeight: Math.round(14 * fontScale * 1.7),
                  },
                ]}
              >
                {SALAVAT_TR}
              </Text>
              <Pressable
                onPress={onRestart}
                accessibilityRole="button"
                accessibilityLabel={tL('Baştan başla', 'Start over')}
                style={({ pressed }) => [
                  styles.readerRestartBtn,
                  {
                    backgroundColor: theme.primary,
                    opacity: pressed ? 0.9 : 1,
                    minHeight: largeTouchTargets ? 58 : 50,
                  },
                ]}
              >
                <Ionicons name="refresh" size={18} color={primaryColor} />
                <Text style={[styles.readerRestartText, { color: primaryColor }]}>
                  {tL('Baştan başla', 'Start over')}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={[
          styles.readerBottomBar,
          {
            borderTopColor: highContrast ? theme.text : theme.border,
            borderTopWidth: highContrast ? 2 : StyleSheet.hairlineWidth,
            backgroundColor: theme.surface,
            paddingBottom: Math.max(12, bottomInset + 4),
          },
        ]}
      >
        <Pressable
          onPress={onPrev}
          disabled={index === 0}
          accessibilityLabel={tL('Önceki olay', 'Previous event')}
          style={({ pressed }) => [
            styles.readerNavBtn,
            {
              backgroundColor: index === 0 ? 'transparent' : pal.goldSoft,
              borderColor: index > 0 && highContrast ? pal.gold : 'transparent',
              borderWidth: index > 0 && highContrast ? 1.5 : 0,
              opacity: index === 0 ? 0.35 : (pressed ? 0.7 : 1),
              minHeight: largeTouchTargets ? 56 : 46,
            },
          ]}
        >
          <Ionicons name="chevron-back" size={20} color={pal.gold} />
          <Text style={[styles.readerNavText, { color: pal.gold }]}>{tL('Önceki', 'Previous')}</Text>
        </Pressable>

        <Pressable
          onPress={onToc}
          accessibilityLabel="İçindekiler"
          style={({ pressed }) => [
            styles.readerTocBtn,
            {
              backgroundColor: theme.background,
              borderColor: highContrast ? theme.text : theme.border,
              borderWidth: highContrast ? 2 : 1,
              opacity: pressed ? 0.65 : 1,
              width: largeTouchTargets ? 56 : 46,
              height: largeTouchTargets ? 56 : 46,
            },
          ]}
        >
          <Ionicons name="list" size={18} color={highContrast ? theme.text : theme.textDim} />
        </Pressable>

        <Pressable
          onPress={onNext}
          disabled={index === TOTAL_EVENTS - 1}
          accessibilityLabel={tL('Sonraki olay', 'Next event')}
          style={({ pressed }) => [
            styles.readerNavBtn,
            {
              backgroundColor: index === TOTAL_EVENTS - 1 ? 'transparent' : pal.goldSoft,
              borderColor: index < TOTAL_EVENTS - 1 && highContrast ? pal.gold : 'transparent',
              borderWidth: index < TOTAL_EVENTS - 1 && highContrast ? 1.5 : 0,
              opacity: index === TOTAL_EVENTS - 1 ? 0.35 : (pressed ? 0.7 : 1),
              minHeight: largeTouchTargets ? 56 : 46,
            },
          ]}
        >
          <Text style={[styles.readerNavText, { color: pal.gold }]}>{tL('Sonraki', 'Next')}</Text>
          <Ionicons name="chevron-forward" size={20} color={pal.gold} />
        </Pressable>
      </View>
    </View>
  );
});

/* ================================================================
   ANA EKRAN
   ================================================================ */
export default function SiyerScreen({ onBack }) {
  const { language } = useTranslation();
  syncSiyerData(language);
  const getTheme = useAppStore((s) => s.getTheme);
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;
  const readingFontScale = useAppStore((s) => s.readingFontScale) ?? 1.0;
  const setReadingFontScale = useAppStore((s) => s.setReadingFontScale);
  const themeModeSel = useAppStore((s) => s.themeMode);
  const accentSel = useAppStore((s) => s.accentColor);

  const appFont = useAppFont();
  const insets = useSafeAreaInsets();

  const rawTheme = useMemo(
    () => getTheme(),
    [getTheme, themeModeSel, accentSel, highContrast]
  );
  const theme = rawTheme;

  const styles = useMemo(
    () => makeStyles(appFont, largeTouchTargets),
    [appFont, largeTouchTargets]
  );

  const [view, setView] = useState('cover');
  const [readerIndex, setReaderIndex] = useState(0);
  const [showSizeBar, setShowSizeBar] = useState(false);

  const { progress, loaded, markRead, resetProgress } = useSiyerProgress();

  const fontScale = readingFontScale;

  const pal = useMemo(() => {
    const lum = luminance(theme.background);
    const dark = lum !== null && lum < 0.5;
    return {
      dark,
      gold: highContrast ? '#FFD400' : dark ? '#D9B66F' : '#8A6726',
      goldSoft: highContrast
        ? 'rgba(255,212,0,0.28)'
        : dark
        ? 'rgba(217,182,111,0.16)'
        : 'rgba(138,103,38,0.12)',
    };
  }, [theme.background, highContrast]);

  useEffect(() => {
    if (view !== 'reader') return;
    const item = ALL_EVENTS[readerIndex];
    if (!item) return;
    markRead(eventKey(item.period.id, item.event.id));
  }, [view, readerIndex, markRead]);

  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view === 'reader') { setView('cover'); return true; }
      if (view === 'toc') { setView('cover'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [view]);

  const handleStart = useCallback(() => {
    hapticMedium();
    resetProgress();
    setReaderIndex(0);
    setView('reader');
  }, [resetProgress]);

  const handleContinue = useCallback(() => {
    hapticMedium();
    const idx = findLastPositionIndex(progress.lastKey);
    setReaderIndex(idx >= 0 ? idx : 0);
    setView('reader');
  }, [progress.lastKey]);

  const handleChapterPress = useCallback((periodId) => {
    hapticMedium();
    setReaderIndex(findChapterStartIndex(periodId, progress.readEvents));
    setView('reader');
  }, [progress.readEvents]);

  const handlePrev = useCallback(() => {
    if (readerIndex <= 0) return;
    hapticLight();
    setReaderIndex((i) => Math.max(0, i - 1));
  }, [readerIndex]);

  const handleNext = useCallback(() => {
    if (readerIndex >= TOTAL_EVENTS - 1) return;
    hapticLight();
    setReaderIndex((i) => Math.min(TOTAL_EVENTS - 1, i + 1));
  }, [readerIndex]);

  const handleRestart = useCallback(() => {
    hapticMedium();
    resetProgress();
    setReaderIndex(0);
  }, [resetProgress]);

  const handleReaderBack = useCallback(() => {
    hapticLight();
    setView('cover');
  }, []);

  const handleReaderToc = useCallback(() => {
    hapticLight();
    setView('toc');
  }, []);

  const handleTocBack = useCallback(() => {
    hapticLight();
    setView('cover');
  }, []);

  const handleCoverExit = useCallback(() => {
    hapticLight();
    onBack?.();
  }, [onBack]);

  const handleShareEvent = useCallback(async (event) => {
    hapticLight();
    try {
      const message = `${event.title} (${event.date})\n\n${event.description}\n\n— ${tL("Siyer-i Nebi (Hz. Muhammed s.a.v'in Hayatı)", 'Life of the Prophet (Muhammad, pbuh)')}`;
      await Share.share({ message });
    } catch {}
  }, []);

  const toggleSizeBar = useCallback(() => {
    hapticLight();
    setShowSizeBar((v) => !v);
  }, []);

  const handleFontChange = useCallback((value) => {
    hapticLight();
    setReadingFontScale(value);
  }, [setReadingFontScale]);

  return (
    <StylerContext.Provider value={styles}>
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
        edges={['top', 'left', 'right']}
      >
        {!loaded ? (
          <View style={styles.loadingView}>
            <ActivityIndicator color={theme.primary} />
          </View>
        ) : view === 'cover' ? (
          <CoverView
            theme={theme}
            pal={pal}
            highContrast={highContrast}
            progress={progress}
            bottomInset={insets.bottom}
            largeTouchTargets={largeTouchTargets}
            onStart={handleStart}
            onContinue={handleContinue}
            onToc={handleReaderToc}
            onExit={onBack ? handleCoverExit : undefined}
          />
        ) : view === 'toc' ? (
          <TocView
            theme={theme}
            pal={pal}
            highContrast={highContrast}
            progress={progress}
            bottomInset={insets.bottom}
            largeTouchTargets={largeTouchTargets}
            onChapterPress={handleChapterPress}
            onBack={handleTocBack}
          />
        ) : (
          <ReaderView
            index={readerIndex}
            theme={theme}
            pal={pal}
            highContrast={highContrast}
            fontScale={fontScale}
            readingFontScale={readingFontScale}
            showSizeBar={showSizeBar}
            onToggleSizeBar={toggleSizeBar}
            onFontChange={handleFontChange}
            bottomInset={insets.bottom}
            largeTouchTargets={largeTouchTargets}
            onPrev={handlePrev}
            onNext={handleNext}
            onBack={handleReaderBack}
            onToc={handleReaderToc}
            onShare={handleShareEvent}
            onRestart={handleRestart}
          />
        )}
      </SafeAreaView>
    </StylerContext.Provider>
  );
}

/* ================================================================
   Stil fabrikası
   ================================================================ */
const defaultStyles = StyleSheet.create({
  container: { flex: 1 },
  loadingView: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconBtn: { alignItems: 'center', justifyContent: 'center' },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch' },
  ornamentLine: { flex: 1, height: 1 },
});

function makeStyles(fonts, largeTouchTargets) {
  const touchBase = largeTouchTargets ? 52 : 44;
  const navHeight = largeTouchTargets ? 56 : 46;

  return StyleSheet.create({
    container: { flex: 1 },
    loadingView: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    iconBtn: {
      width: touchBase,
      height: touchBase,
      borderRadius: touchBase / 2,
      borderWidth: StyleSheet.hairlineWidth * 2,
      alignItems: 'center',
      justifyContent: 'center',
    },

    ornament: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch' },
    ornamentLine: { flex: 1, height: 1 },

    /* ===== AÇILIŞ / EDİTORYAL SAYFA ===== */
    coverScroll: { paddingBottom: 40 },
    coverTopBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 6,
      paddingBottom: 8,
      gap: 8,
    },
    coverHero: {
      alignItems: 'center',
      paddingHorizontal: 22,
      paddingTop: 6,
    },
    coverPill: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: 16,
    },
    coverPillText: {
      fontFamily: fonts.bold,
      fontSize: 10.5,
      fontWeight: '800',
      letterSpacing: 1.3,
    },
    heroBesmele: {
      fontSize: 21,
      lineHeight: 36,
      textAlign: 'center',
      writingDirection: 'rtl',
      marginBottom: 14,
    },
    heroTitle: {
      fontFamily: fonts.bold,
      fontSize: 34,
      lineHeight: 42,
      fontWeight: '700',
      textAlign: 'center',
      letterSpacing: -0.4,
    },
    heroSubtitle: {
      fontFamily: fonts.italic,
      fontSize: 15,
      fontStyle: 'italic',
      textAlign: 'center',
      marginTop: 6,
      marginBottom: 20,
    },

    metaStrip: {
      width: '100%',
      maxWidth: 440,
      borderRadius: 16,
      paddingVertical: 4,
      paddingHorizontal: 14,
      marginBottom: 18,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
    },
    metaRowText: {
      flex: 1,
      fontFamily: fonts.medium,
      fontSize: 12.5,
      fontWeight: '600',
      lineHeight: 17,
    },
    metaDivider: {
      height: StyleSheet.hairlineWidth,
    },

    coverDescText: {
      width: '100%',
      maxWidth: 440,
      fontFamily: fonts.regular,
      fontSize: 14.5,
      lineHeight: 23,
      textAlign: 'center',
    },

    coverActions: { marginTop: 22, width: '100%', maxWidth: 440, gap: 10 },
    ctaPrimary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      borderRadius: 18,
    },
    ctaIconBadge: {
      width: 36,
      height: 36,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ctaPrimaryTitle: {
      fontFamily: fonts.bold,
      fontSize: 15.5,
      fontWeight: '700',
    },
    ctaPrimarySub: {
      fontFamily: fonts.regular,
      fontSize: 12,
      marginTop: 2,
      fontWeight: '500',
    },
    ctaSecondary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      borderRadius: 16,
      borderWidth: 1,
    },
    ctaTertiary: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 4,
    },
    ctaTertiaryText: {
      fontFamily: fonts.medium,
      fontSize: 13.5,
      fontWeight: '600',
    },

    coverOverallWrap: { marginTop: 4, padding: 14, borderRadius: 16 },
    coverOverallLabel: {
      fontFamily: fonts.medium,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.4,
      textTransform: 'uppercase',
    },
    coverOverallValue: {
      fontFamily: fonts.bold,
      fontSize: 12,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },

    /* ===== İÇİNDEKİLER ===== */
    tocTopBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 14,
      gap: 8,
    },
    tocTitle: {
      fontFamily: fonts.bold,
      fontSize: 20,
      fontWeight: '700',
      textAlign: 'center',
    },
    tocSubtitle: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      marginTop: 2,
      textAlign: 'center',
    },
    tocScroll: { paddingHorizontal: 20, paddingBottom: 40 },
    tocProgressCard: { padding: 16, borderRadius: 18, marginBottom: 20, marginTop: 4 },
    tocProgressIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tocProgressLabel: {
      fontFamily: fonts.medium,
      fontSize: 10.5,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
    tocProgressValue: {
      fontFamily: fonts.bold,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 2,
    },
    tocProgressPct: {
      fontFamily: fonts.bold,
      fontSize: 20,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    tocSectionLabel: {
      fontFamily: fonts.bold,
      fontSize: 10.5,
      fontWeight: '800',
      letterSpacing: 1.4,
      marginBottom: 10,
      marginLeft: 4,
    },
    tocChapter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderRadius: 16,
      marginBottom: 10,
    },
    tocChapterNum: {
      width: 42,
      height: 42,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tocChapterNumText: {
      fontFamily: fonts.bold,
      fontSize: 18,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    tocChapterTitle: {
      fontFamily: fonts.bold,
      fontSize: 16,
      fontWeight: '700',
      flexShrink: 1,
    },
    tocChapterMeta: {
      fontFamily: fonts.medium,
      fontSize: 11.5,
      fontWeight: '600',
    },
    tocBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingHorizontal: 7,
      paddingVertical: 2.5,
      borderRadius: 7,
    },
    tocBadgeText: {
      fontFamily: fonts.bold,
      fontSize: 9.5,
      fontWeight: '800',
      letterSpacing: 0.2,
    },

    /* ===== OKUYUCU ===== */
    readerTopBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 10,
      gap: 8,
    },
    readerChapterLabel: {
      fontFamily: fonts.bold,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.2,
      textAlign: 'center',
    },
    readerChapterTitle: {
      fontFamily: fonts.bold,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 2,
      textAlign: 'center',
    },
    readerProgressTrack: { height: 3, overflow: 'hidden' },
    readerProgressBar: { height: 3 },

    readerContent: {
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 40,
      alignItems: 'center',
    },
    readerContentInner: { width: '100%', maxWidth: 640 },

    readerChapterMark: { alignItems: 'center', marginBottom: 28, paddingBottom: 20 },
    readerChapterMarkLabel: {
      fontFamily: fonts.bold,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    readerChapterMarkTitle: {
      fontFamily: fonts.bold,
      fontSize: 26,
      fontWeight: '700',
      textAlign: 'center',
      lineHeight: 34,
    },
    readerChapterMarkRange: {
      fontFamily: fonts.medium,
      fontSize: 13,
      fontWeight: '600',
      marginTop: 6,
    },

    readerDate: {
      fontFamily: fonts.bold,
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.5,
      textAlign: 'center',
      marginBottom: 12,
    },
    readerTitle: {
      fontFamily: fonts.bold,
      fontWeight: '700',
      textAlign: 'center',
      letterSpacing: -0.3,
    },
    readerBody: {
      fontFamily: fonts.regular,
      fontWeight: '400',
      textAlign: 'left',
      letterSpacing: 0.1,
    },

    readerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      marginTop: 22,
    },
    readerShareBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 8,
      borderRadius: 11,
      borderWidth: 1,
    },
    readerShareText: {
      fontFamily: fonts.medium,
      fontSize: 13,
      fontWeight: '600',
    },

    readerEndBlock: { marginTop: 24, alignItems: 'center' },
    readerEndTitle: {
      fontFamily: fonts.bold,
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: 4,
      marginVertical: 14,
    },

    readerEndAr: {
      fontSize: 20,
      lineHeight: 36,
      textAlign: 'center',
      writingDirection: 'rtl',
      marginTop: 8,
    },

    readerEndTr: {
      fontFamily: fonts.italic,
      fontStyle: 'italic',
      textAlign: 'center',
      marginTop: 12,
    },
    readerRestartBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 24,
      borderRadius: 22,
      marginTop: 28,
    },
    readerRestartText: {
      fontFamily: fonts.bold,
      fontSize: 14.5,
      fontWeight: '700',
    },

    sizeBar: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    sizeOption: {
      flex: 1,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    sizeLabel: {
      fontFamily: fonts.medium,
      fontSize: 11,
      fontWeight: '600',
    },

    readerBottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
    },
    readerNavBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      borderRadius: 13,
      minHeight: navHeight,
    },
    readerNavText: {
      fontFamily: fonts.bold,
      fontSize: 14,
      fontWeight: '700',
    },
    readerTocBtn: {
      borderRadius: 13,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
