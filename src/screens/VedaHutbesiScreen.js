// src/screens/VedaHutbesiScreen.js
import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  useEffect,
  memo,
} from 'react';
import {
  Alert,
  Linking,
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
import { AppText as Text, AppTextInput as TextInput } from '../components/AppText';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useAppFont } from '../hooks/useAppFont';
import { tL, getCurrentLanguage } from '../i18n/TranslationContext';
import {
  PEYGAMBERIMIZI_ANMA,
  VEDA_HUTBESI_INFO,
  VEDA_HUTBESI_REFERENCES,
  VEDA_HUTBESI_TEXT,
  VEDA_HUTBESI_THEMES,
} from '../data/vedaHutbesiData';

/* ================================================================
   Güvenli modül yüklemeleri
   ================================================================ */
let Haptics = null;
try { Haptics = require('expo-haptics'); } catch {}

let Clipboard = null;
try { Clipboard = require('expo-clipboard'); } catch {}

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

const PROGRESS_KEY = '@nida/veda_hutbesi_progress_v1';

const TOTAL_SECTIONS = VEDA_HUTBESI_TEXT.length;

const safeLower = (value) =>
  String(value ?? '').toLocaleLowerCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR');

const estimateReadMinutes = (section) => {
  const content = tL(section?.content, section?.contentEn) || '';
  const keyMessage = tL(section?.keyMessage, section?.keyMessageEn) || '';
  const len = content.length + keyMessage.length;
  return Math.max(1, Math.ceil(len / 1200));
};

const findSectionIndex = (sectionId) => {
  if (!sectionId) return -1;
  return VEDA_HUTBESI_TEXT.findIndex((s) => s.id === sectionId);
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

const localizeSection = (section) => (section ? {
  ...section,
  title: tL(section.title, section.titleEn),
  category: tL(section.category, section.categoryEn),
  content: tL(section.content, section.contentEn),
  keyMessage: tL(section.keyMessage, section.keyMessageEn),
} : section);

const sectionShareText = (section) => {
  const sec = localizeSection(section);
  return `${sec.title}\n\n${sec.content}\n\n${tL('Hatırda Kalsın', 'Keep in Mind')}: ${sec.keyMessage}\n\n— ${tL('Veda Hutbesi (HİLAL)', 'Farewell Sermon (HILAL)')}`;
};

/* ================================================================
   Stiller Context
   ================================================================ */
const StylerContext = React.createContext(null);
const useStyler = () => React.useContext(StylerContext) || defaultStyles;

/* ================================================================
   Progress hook
   ================================================================ */
function useHutbeProgress() {
  const [state, setState] = useState({ lastId: null, readSections: {}, lastReadAt: 0 });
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
            lastId: parsed?.lastId ?? null,
            readSections: parsed?.readSections ?? {},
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

  const markRead = useCallback((id) => {
    setState((prev) => {
      if (prev.lastId === id && prev.readSections[id]) return prev;
      const next = {
        lastId: id,
        readSections: { ...prev.readSections, [id]: true },
        lastReadAt: Date.now(),
      };
      persist(next);
      return next;
    });
  }, [persist]);

  const resetProgress = useCallback(() => {
    const next = { lastId: null, readSections: {}, lastReadAt: 0 };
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
            accessibilityLabel={tL(`Yazı boyutu: ${opt.label}`, `Text size: ${opt.labelEn}`)}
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
              {tL(opt.label, opt.labelEn)}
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
  theme, pal, highContrast, isSimpleMode, progress, bottomInset, largeTouchTargets,
  onStart, onContinue, onToc, onShareAll, onExit,
}) {
  const styles = useStyler();
  const lastIndex = findSectionIndex(progress.lastId);
  const hasProgress = !!progress.lastId && lastIndex > 0;

  const totalRead = useMemo(() => Object.keys(progress.readSections).length, [progress.readSections]);
  const overallRatio = TOTAL_SECTIONS > 0 ? totalRead / TOTAL_SECTIONS : 0;

  const continueInfo = useMemo(() => {
    if (!hasProgress) return null;
    const section = VEDA_HUTBESI_TEXT[lastIndex];
    if (!section) return null;
    return {
      section,
      index: lastIndex,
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

  const dateText = tL(VEDA_HUTBESI_INFO.date, VEDA_HUTBESI_INFO.dateEn);
  const locationText = tL(VEDA_HUTBESI_INFO.location, VEDA_HUTBESI_INFO.locationEn);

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
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={onShareAll}
            accessibilityLabel={tL('Veda Hutbesi metninin tamamını paylaş', 'Share the full Farewell Sermon text')}
            style={iconBtnStyle}
          >
            <Ionicons name="share-outline" size={20} color={theme.text} />
          </Pressable>
          <Pressable onPress={onToc} accessibilityLabel={tL('İçindekiler ve ilkeler', 'Contents and principles')} style={iconBtnStyle}>
            <Ionicons name="list" size={22} color={theme.text} />
          </Pressable>
        </View>
      </View>

      {/* Editoryal Başlık Alanı */}
      <View style={styles.coverHero}>
        <View style={[styles.coverPill, { backgroundColor: pal.goldSoft, borderColor: pal.gold }]}>
          <Text style={[styles.coverPillText, { color: pal.gold }]}>
            {tL('VEDA HACCI · 10 HİCRİ', 'FAREWELL PILGRIMAGE · 10 AH')}
          </Text>
        </View>

        <Text style={[styles.heroBesmele, { color: pal.gold }]}>{BESMELE}</Text>

        <Text style={[styles.heroTitle, { color: theme.text }]}>
          {tL(VEDA_HUTBESI_INFO.title, VEDA_HUTBESI_INFO.titleEn)}
        </Text>

        <Text style={[styles.heroSubtitle, { color: highContrast ? theme.text : theme.textDim }]}>
          {tL('Son Nasihatler, Kalıcı İlkeler', 'Final Counsel, Lasting Principles')}
        </Text>

        {/* Tarih & Konum Satırları */}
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
            <Ionicons name="calendar-outline" size={15} color={pal.gold} />
            <Text style={[styles.metaRowText, { color: theme.text }]} numberOfLines={2}>
              {dateText}
            </Text>
          </View>

          {locationText ? (
            <>
              <View style={[styles.metaDivider, { backgroundColor: theme.border }]} />
              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={15} color={pal.gold} />
                <Text style={[styles.metaRowText, { color: theme.text }]} numberOfLines={2}>
                  {locationText}
                </Text>
              </View>
            </>
          ) : null}

          <View style={[styles.metaDivider, { backgroundColor: theme.border }]} />
          <View style={styles.metaRow}>
            <Ionicons name="layers-outline" size={15} color={pal.gold} />
            <Text style={[styles.metaRowText, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL(`${TOTAL_SECTIONS} Başlık · ${VEDA_HUTBESI_THEMES.length} Temel İlke`, `${TOTAL_SECTIONS} Sections · ${VEDA_HUTBESI_THEMES.length} Core Principles`)}
            </Text>
          </View>
        </View>

        {/* Açıklama ve Editoryal Not */}
        <Text style={[styles.coverDescText, { color: highContrast ? theme.text : theme.textDim }]}>
          {tL(VEDA_HUTBESI_INFO.description, VEDA_HUTBESI_INFO.descriptionEn)}
        </Text>

        {!isSimpleMode && VEDA_HUTBESI_INFO.editorialNote ? (
          <View
            style={[
              styles.editorialNoteCard,
              {
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : theme.border,
                borderWidth: highContrast ? 2 : 1,
                borderLeftColor: pal.gold,
                borderLeftWidth: 3.5,
              },
            ]}
          >
            <Ionicons name="information-circle-outline" size={17} color={pal.gold} style={{ marginTop: 1 }} />
            <Text style={[styles.editorialNoteText, { color: theme.text }]}>
              {tL(VEDA_HUTBESI_INFO.editorialNote, VEDA_HUTBESI_INFO.editorialNoteEn)}
            </Text>
          </View>
        ) : null}

        {/* Aksiyonlar */}
        <View style={styles.coverActions}>
          {hasProgress && continueInfo ? (
            <Pressable
              onPress={onContinue}
              accessibilityRole="button"
              accessibilityLabel={tL(`Kaldığın yerden devam et. ${localizeSection(continueInfo.section).title}, ${continueInfo.index + 1}. başlık${lastReadText ? `. Son okuma ${lastReadText}` : ''}`, `Continue where you left off. ${localizeSection(continueInfo.section).title}, section ${continueInfo.index + 1}${lastReadText ? `. Last read ${lastReadText}` : ''}`)}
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
                  {localizeSection(continueInfo.section).title} · {continueInfo.index + 1}/{TOTAL_SECTIONS}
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
                  {totalRead} / {TOTAL_SECTIONS} · {tL(`%${Math.round(overallRatio * 100)}`, `${Math.round(overallRatio * 100)}%`)}
                </Text>
              </View>
              <ProgressBar ratio={overallRatio} height={5} trackColor={theme.border} fillColor={pal.gold} radius={3} />
            </View>
          ) : null}

          <Pressable
            onPress={onToc}
            accessibilityRole="button"
            accessibilityLabel={tL('İçindekiler ve temel ilkeler', 'Contents and core principles')}
            style={({ pressed }) => [
              styles.ctaTertiary,
              { opacity: pressed ? 0.65 : 1, minHeight: largeTouchTargets ? 52 : 42 },
            ]}
          >
            <Ionicons name="list" size={16} color={pal.gold} />
            <Text style={[styles.ctaTertiaryText, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL('İçindekiler ve İlkeler', 'Contents and Principles')}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
});

/* ================================================================
   İÇİNDEKİLER & İLKELER (TocView)
   ================================================================ */
const TocView = memo(function TocView({
  theme, pal, highContrast, isSimpleMode, progress, bottomInset, largeTouchTargets,
  onSectionPress, onOpenReference, onBack,
}) {
  const styles = useStyler();
  const [searchText, setSearchText] = useState('');

  const totalRead = useMemo(() => Object.keys(progress.readSections).length, [progress.readSections]);
  const overallRatio = TOTAL_SECTIONS > 0 ? totalRead / TOTAL_SECTIONS : 0;

  const filteredSections = useMemo(() => {
    const query = safeLower(searchText.trim());
    if (!query) return VEDA_HUTBESI_TEXT;
    return VEDA_HUTBESI_TEXT.filter((section) => {
      const searchable = [
        section.title,
        section.titleEn,
        section.category,
        section.categoryEn,
        section.content,
        section.contentEn,
        section.keyMessage,
        section.keyMessageEn,
        ...(section.keywords || []),
      ]
        .map(safeLower)
        .join(' ');
      return searchable.includes(query);
    });
  }, [searchText]);

  const isSearching = searchText.trim().length > 0;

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
            {tL(`${TOTAL_SECTIONS} başlık · ${VEDA_HUTBESI_THEMES.length} ilke`, `${TOTAL_SECTIONS} sections · ${VEDA_HUTBESI_THEMES.length} principles`)}
          </Text>
        </View>
        <View style={{ width: largeTouchTargets ? 52 : 44 }} />
      </View>

      <View
        style={[
          styles.searchBox,
          {
            minHeight: largeTouchTargets ? 54 : 46,
            backgroundColor: theme.surface,
            borderColor: isSearching ? pal.gold : (highContrast ? theme.text : theme.border),
            borderWidth: isSearching || highContrast ? 2 : 1,
          },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={isSearching ? pal.gold : (highContrast ? theme.text : theme.textDim)} />
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder={tL('Hutbede ara: adalet, emanet, kardeşlik...', 'Search the sermon: justice, trust, brotherhood...')}
          placeholderTextColor={theme.textDim}
          selectionColor={pal.gold}
          returnKeyType="search"
          accessibilityLabel={tL('Veda Hutbesi içinde ara', 'Search within the Farewell Sermon')}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {searchText.length > 0 && (
          <Pressable
            onPress={() => setSearchText('')}
            accessibilityLabel={tL('Aramayı temizle', 'Clear search')}
            style={{ padding: 4 }}
          >
            <Ionicons name="close-circle" size={19} color={highContrast ? theme.text : theme.textDim} />
          </Pressable>
        )}
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.tocScroll, { paddingBottom: Math.max(32, bottomInset + 16) }]}
        showsVerticalScrollIndicator={false}
      >
        {!isSearching && (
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
                  {tL(`${totalRead} / ${TOTAL_SECTIONS} başlık okundu`, `${totalRead} / ${TOTAL_SECTIONS} sections read`)}
                </Text>
              </View>
              <Text style={[styles.tocProgressPct, { color: pal.gold }]}>
                {tL(`%${Math.round(overallRatio * 100)}`, `${Math.round(overallRatio * 100)}%`)}
              </Text>
            </View>
            <ProgressBar ratio={overallRatio} height={6} trackColor={theme.border} fillColor={pal.gold} radius={3} />
          </View>
        )}

        <Text style={[styles.tocSectionLabel, { color: highContrast ? theme.text : theme.textDim }]}>
          {isSearching
            ? tL(`ARAMA SONUÇLARI (${filteredSections.length})`, `SEARCH RESULTS (${filteredSections.length})`)
            : tL('HUTBENİN MESAJLARI', 'MESSAGES OF THE SERMON')}
        </Text>

        {filteredSections.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : theme.border,
                borderWidth: highContrast ? 2 : 1,
              },
            ]}
          >
            <Ionicons name="search-outline" size={28} color={highContrast ? theme.text : theme.textDim} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {tL('Eşleşen başlık bulunamadı', 'No matching sections found')}
            </Text>
            <Text style={[styles.emptyDesc, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL('Farklı bir kelime deneyebilir veya aramayı temizleyebilirsin.', 'Try a different word or clear the search.')}
            </Text>
          </View>
        ) : (
          filteredSections.map((section) => {
            const originalIdx = VEDA_HUTBESI_TEXT.findIndex((s) => s.id === section.id);
            const isRead = Boolean(progress.readSections[section.id]);
            const isCurrent = progress.lastId === section.id;
            const mins = estimateReadMinutes(section);
            const localized = localizeSection(section);

            return (
              <Pressable
                key={section.id}
                onPress={() => onSectionPress(originalIdx)}
                accessibilityRole="button"
                accessibilityLabel={tL(`Başlık ${originalIdx + 1}: ${localized.title}. Yaklaşık ${mins} dakika`, `Section ${originalIdx + 1}: ${localized.title}. About ${mins} minutes`)}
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
                    {String(originalIdx + 1).padStart(2, '0')}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <Text
                      style={[styles.tocChapterTitle, { color: theme.text }]}
                      numberOfLines={1}
                    >
                      {localized.title}
                    </Text>
                    {isCurrent ? (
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
                    ) : isRead ? (
                      <View style={[styles.tocBadge, { backgroundColor: pal.goldSoft }]}>
                        <Ionicons name="checkmark" size={10} color={pal.gold} />
                        <Text style={[styles.tocBadgeText, { color: pal.gold }]}>{tL('Okundu', 'Read')}</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                    <Text style={[styles.tocChapterMeta, { color: pal.gold }]}>
                      {localized.category}
                    </Text>
                    <Text style={[styles.tocChapterMeta, { color: highContrast ? theme.text : theme.textMuted }]}>·</Text>
                    <Text style={[styles.tocChapterMeta, { color: highContrast ? theme.text : theme.textMuted }]}>
                      ~{mins} {tL('dk', 'min')}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={19} color={highContrast ? theme.text : theme.textDim} />
              </Pressable>
            );
          })
        )}

        {!isSimpleMode && !isSearching && (
          <View style={{ marginTop: 18 }}>
            <Text style={[styles.tocSectionLabel, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL('HUTBENİN ANA İLKELERİ', 'CORE PRINCIPLES OF THE SERMON')}
            </Text>
            <View style={styles.themeGrid}>
              {VEDA_HUTBESI_THEMES.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: highContrast ? theme.text : theme.border,
                      borderWidth: highContrast ? 2 : 1,
                    },
                  ]}
                >
                  <View style={[styles.themeIcon, { backgroundColor: pal.goldSoft }]}>
                    <Ionicons name={item.icon} size={18} color={pal.gold} />
                  </View>
                  <Text style={[styles.themeTitle, { color: theme.text }]}>
                    {tL(item.title, item.titleEn)}
                  </Text>
                  <Text style={[styles.themeDescription, { color: highContrast ? theme.text : theme.textDim }]}>
                    {tL(item.description, item.descriptionEn)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {!isSearching && (
          <View style={{ marginTop: 22 }}>
            <Text style={[styles.tocSectionLabel, { color: highContrast ? theme.text : theme.textDim }]}>
              {tL('KAYNAK VE OKUMA NOTU', 'SOURCES AND READING NOTE')}
            </Text>
            <View
              style={[
                styles.referencesCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: highContrast ? theme.text : theme.border,
                  borderWidth: highContrast ? 2 : 1,
                },
              ]}
            >
              {VEDA_HUTBESI_REFERENCES.map((reference, index) => {
                const canOpen = Boolean(reference.url);
                return (
                  <Pressable
                    key={reference.id}
                    disabled={!canOpen}
                    onPress={() => onOpenReference(reference)}
                    accessibilityRole={canOpen ? 'link' : 'text'}
                    accessibilityLabel={canOpen ? tL(`${reference.title} kaynağını aç`, `Open the source: ${reference.title}`) : reference.title}
                    style={({ pressed }) => [
                      styles.referenceRow,
                      index < VEDA_HUTBESI_REFERENCES.length - 1 && {
                        borderBottomColor: theme.border,
                        borderBottomWidth: StyleSheet.hairlineWidth,
                      },
                      { opacity: pressed && canOpen ? 0.7 : 1 },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.referenceTitle, { color: theme.text }]}>
                        {reference.title}
                      </Text>
                      <Text style={[styles.referenceDetail, { color: highContrast ? theme.text : theme.textDim }]}>
                        {reference.detail}
                      </Text>
                    </View>
                    <Ionicons
                      name={canOpen ? 'open-outline' : 'book-outline'}
                      size={17}
                      color={canOpen ? pal.gold : (highContrast ? theme.text : theme.textDim)}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
});

/* ================================================================
   OKUYUCU (ReaderView)
   ================================================================ */
const ReaderView = memo(function ReaderView({
  index, theme, pal, highContrast, fontScale, readingFontScale,
  showSizeBar, onToggleSizeBar, onFontChange,
  bottomInset, largeTouchTargets,
  onPrev, onNext, onBack, onToc, onShare, onCopy, onRestart, onExit,
}) {
  const styles = useStyler();
  const scrollRef = useRef(null);
  const section = VEDA_HUTBESI_TEXT[index];

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
  }, [index]);

  if (!section) return null;

  const isLastSection = index === TOTAL_SECTIONS - 1;
  const overallProgress = (index + 1) / TOTAL_SECTIONS;
  const primaryColor = highContrast ? '#000000' : (theme.onPrimary || '#FFF');
  const readMins = estimateReadMinutes(section);
  const localized = localizeSection(section);

  const bodySize = 17 * fontScale;
  const bodyLineHeight = Math.round(bodySize * (fontScale >= 1.3 ? 1.85 : 1.75));
  const titleSize = 26 * fontScale;
  const titleLineHeight = Math.round(titleSize * (fontScale >= 1.3 ? 1.45 : 1.35));

  return (
    <View style={{ flex: 1 }}>
      {/* Üst Bar */}
      <View style={styles.readerTopBar}>
        <Pressable
          onPress={onBack}
          accessibilityLabel={tL('Kapağa dön', 'Back to cover')}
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
            {tL(`BAŞLIK ${index + 1} / ${TOTAL_SECTIONS}`, `SECTION ${index + 1} / ${TOTAL_SECTIONS}`)}
          </Text>
          <Text style={[styles.readerChapterTitle, { color: theme.text }]} numberOfLines={1}>
            {localized.category}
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

      {/* İlerleme Çizgisi */}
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

      {/* İçerik Alanı */}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.readerContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.readerContentInner}>
          <View style={[
            styles.readerMetaPill,
            {
              backgroundColor: theme.surface,
              borderColor: highContrast ? theme.text : theme.border,
              borderWidth: highContrast ? 1.5 : 1,
            },
          ]}>
            <Text style={[styles.readerDate, { color: pal.gold, marginBottom: 0 }]}>
              {localized.category.toLocaleUpperCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR')}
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
            {localized.title}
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
            {localized.content}
          </Text>

          {section.keyMessage ? (
            <View
              style={[
                styles.keyMessageBox,
                {
                  backgroundColor: theme.surface,
                  borderColor: highContrast ? theme.text : theme.border,
                  borderWidth: highContrast ? 2 : 1,
                  borderLeftColor: pal.gold,
                  borderLeftWidth: 3.5,
                },
              ]}
            >
              <Text style={[styles.keyMessageLabel, { color: pal.gold }]}>
                {tL('HATIRDA KALSIN', 'KEEP IN MIND')}
              </Text>
              <Text
                style={[
                  styles.keyMessageText,
                  {
                    color: theme.text,
                    fontSize: 14.5 * fontScale,
                    lineHeight: Math.round(14.5 * fontScale * 1.6),
                  },
                ]}
              >
                {localized.keyMessage}
              </Text>
            </View>
          ) : null}

          <View style={styles.readerActions}>
            <Pressable
              onPress={() => onCopy(sectionShareText(section))}
              accessibilityLabel={tL(`${localized.title} bölümünü kopyala`, `Copy the section ${localized.title}`)}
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
              <Ionicons name="copy-outline" size={15} color={highContrast ? theme.text : theme.textDim} />
              <Text style={[styles.readerShareText, { color: highContrast ? theme.text : theme.textDim }]}>{tL('Kopyala', 'Copy')}</Text>
            </Pressable>

            <Pressable
              onPress={() => onShare(section)}
              accessibilityLabel={tL(`${localized.title} bölümünü paylaş`, `Share the section ${localized.title}`)}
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

          {/* Hutbe Sonu */}
          {isLastSection ? (
            <View style={styles.readerEndBlock}>
              <Ornament pal={pal} style={{ marginVertical: 26 }} />
              <Text style={[styles.readerEndTitle, { color: pal.gold }]}>{tL('— SON —', '— THE END —')}</Text>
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
                {PEYGAMBERIMIZI_ANMA.salawatLatin}
              </Text>
              <Text
                style={[
                  styles.readerEndMeaning,
                  {
                    color: highContrast ? theme.text : theme.textDim,
                    fontSize: 13 * fontScale,
                    lineHeight: Math.round(13 * fontScale * 1.6),
                  },
                ]}
              >
                {tL(PEYGAMBERIMIZI_ANMA.salawatMeaning, PEYGAMBERIMIZI_ANMA.salawatMeaningEn)}
              </Text>

              <View
                style={[
                  styles.endCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: highContrast ? theme.text : theme.border,
                    borderWidth: highContrast ? 2 : 1,
                  },
                ]}
              >
                <Text style={[styles.endCardHeading, { color: theme.text }]}>
                  {tL('Onu anmayı davranışlarımızda yaşatalım', 'Let us keep his memory alive in our actions')}
                </Text>
                {PEYGAMBERIMIZI_ANMA.practices.map((practice, pIdx) => (
                  <View
                    key={practice.id}
                    style={[
                      styles.practiceRow,
                      pIdx < PEYGAMBERIMIZI_ANMA.practices.length - 1 && {
                        borderBottomColor: theme.border,
                        borderBottomWidth: StyleSheet.hairlineWidth,
                      },
                    ]}
                  >
                    <View style={[styles.practiceIcon, { backgroundColor: pal.goldSoft }]}>
                      <Ionicons name={practice.icon} size={17} color={pal.gold} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.practiceTitle, { color: theme.text }]}>
                        {tL(practice.title, practice.titleEn)}
                      </Text>
                      <Text style={[styles.practiceDesc, { color: highContrast ? theme.text : theme.textDim }]}>
                        {tL(practice.description, practice.descriptionEn)}
                      </Text>
                    </View>
                  </View>
                ))}

                <View style={[styles.duaSection, { borderTopColor: theme.border }]}>
                  <Text style={[styles.duaLabel, { color: pal.gold }]}>{tL('BİR DUA', 'A DUA')}</Text>
                  <Text
                    style={[
                      styles.duaText,
                      {
                        color: theme.text,
                        fontSize: 14 * fontScale,
                        lineHeight: Math.round(14 * fontScale * 1.65),
                      },
                    ]}
                  >
                    {tL(PEYGAMBERIMIZI_ANMA.dua, PEYGAMBERIMIZI_ANMA.duaEn)}
                  </Text>
                  <Pressable
                    onPress={() => onCopy(tL(PEYGAMBERIMIZI_ANMA.dua, PEYGAMBERIMIZI_ANMA.duaEn))}
                    accessibilityLabel={tL('Dua metnini kopyala', 'Copy the dua text')}
                    style={({ pressed }) => [
                      styles.readerShareBtn,
                      {
                        alignSelf: 'flex-start',
                        marginTop: 10,
                        backgroundColor: theme.background,
                        borderColor: highContrast ? theme.text : theme.border,
                        borderWidth: highContrast ? 2 : 1,
                        opacity: pressed ? 0.65 : 1,
                        minHeight: largeTouchTargets ? 44 : 34,
                        paddingHorizontal: 12,
                      },
                    ]}
                  >
                    <Ionicons name="copy-outline" size={14} color={highContrast ? theme.text : theme.textDim} />
                    <Text style={[styles.readerShareText, { color: highContrast ? theme.text : theme.textDim, fontSize: 12 }]}>
                      {tL('Duayı kopyala', 'Copy dua')}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* Sayfa Sonu Aksiyonları: Kapat & Baştan Başla */}
              <View style={styles.endActionsWrap}>
                {onExit ? (
                  <Pressable
                    onPress={onExit}
                    accessibilityRole="button"
                    accessibilityLabel={tL('Okumayı tamamla ve sayfayı kapat', 'Finish reading and close the page')}
                    style={({ pressed }) => [
                      styles.readerRestartBtn,
                      {
                        backgroundColor: theme.primary,
                        opacity: pressed ? 0.9 : 1,
                        minHeight: largeTouchTargets ? 58 : 50,
                      },
                    ]}
                  >
                    <Ionicons name="checkmark-circle-outline" size={20} color={primaryColor} />
                    <Text style={[styles.readerRestartText, { color: primaryColor }]}>
                      {tL('Sayfayı kapat', 'Close the page')}
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={onRestart}
                  accessibilityRole="button"
                  accessibilityLabel={tL('Baştan başla', 'Start over')}
                  style={({ pressed }) => [
                    onExit ? styles.readerSecondaryRestartBtn : styles.readerRestartBtn,
                    onExit
                      ? {
                          borderColor: highContrast ? theme.text : theme.border,
                          borderWidth: highContrast ? 2 : 1,
                          backgroundColor: theme.surface,
                          opacity: pressed ? 0.85 : 1,
                          minHeight: largeTouchTargets ? 54 : 46,
                        }
                      : {
                          backgroundColor: theme.primary,
                          opacity: pressed ? 0.9 : 1,
                          minHeight: largeTouchTargets ? 58 : 50,
                        },
                  ]}
                >
                  <Ionicons
                    name="refresh"
                    size={18}
                    color={onExit ? theme.text : primaryColor}
                  />
                  <Text
                    style={[
                      styles.readerRestartText,
                      { color: onExit ? theme.text : primaryColor },
                    ]}
                  >
                    {tL('Baştan başla', 'Start over')}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Alt Navigasyon Barı */}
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
          accessibilityLabel={tL('Önceki başlık', 'Previous section')}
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
          accessibilityLabel={tL('İçindekiler', 'Contents')}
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

        {isLastSection && onExit ? (
          <Pressable
            onPress={onExit}
            accessibilityRole="button"
            accessibilityLabel={tL('Bitir ve sayfayı kapat', 'Finish and close the page')}
            style={({ pressed }) => [
              styles.readerNavBtn,
              {
                backgroundColor: theme.primary,
                opacity: pressed ? 0.85 : 1,
                minHeight: largeTouchTargets ? 56 : 46,
              },
            ]}
          >
            <Text style={[styles.readerNavText, { color: primaryColor }]}>{tL('Bitir', 'Finish')}</Text>
            <Ionicons name="checkmark" size={20} color={primaryColor} />
          </Pressable>
        ) : (
          <Pressable
            onPress={onNext}
            disabled={isLastSection}
            accessibilityLabel={tL('Sonraki başlık', 'Next section')}
            style={({ pressed }) => [
              styles.readerNavBtn,
              {
                backgroundColor: isLastSection ? 'transparent' : pal.goldSoft,
                borderColor: !isLastSection && highContrast ? pal.gold : 'transparent',
                borderWidth: !isLastSection && highContrast ? 1.5 : 0,
                opacity: isLastSection ? 0.35 : (pressed ? 0.7 : 1),
                minHeight: largeTouchTargets ? 56 : 46,
              },
            ]}
          >
            <Text style={[styles.readerNavText, { color: pal.gold }]}>{tL('Sonraki', 'Next')}</Text>
            <Ionicons name="chevron-forward" size={20} color={pal.gold} />
          </Pressable>
        )}
      </View>
    </View>
  );
});

/* ================================================================
   ANA EKRAN
   ================================================================ */
export default function VedaHutbesiScreen({ onBack }) {
  const getTheme = useAppStore((s) => s.getTheme);
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;
  const isSimpleMode = useAppStore((s) => s.isSimpleMode) ?? false;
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

  const { progress, loaded, markRead, resetProgress } = useHutbeProgress();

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
    const section = VEDA_HUTBESI_TEXT[readerIndex];
    if (!section) return;
    markRead(section.id);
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
    const idx = findSectionIndex(progress.lastId);
    setReaderIndex(idx >= 0 ? idx : 0);
    setView('reader');
  }, [progress.lastId]);

  const handleSectionPress = useCallback((idx) => {
    hapticMedium();
    setReaderIndex(idx >= 0 ? idx : 0);
    setView('reader');
  }, []);

  const handlePrev = useCallback(() => {
    if (readerIndex <= 0) return;
    hapticLight();
    setReaderIndex((i) => Math.max(0, i - 1));
  }, [readerIndex]);

  const handleNext = useCallback(() => {
    if (readerIndex >= TOTAL_SECTIONS - 1) return;
    hapticLight();
    setReaderIndex((i) => Math.min(TOTAL_SECTIONS - 1, i + 1));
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

  const handleOpenToc = useCallback(() => {
    hapticLight();
    setView('toc');
  }, []);

  const handleTocBack = useCallback(() => {
    hapticLight();
    setView('cover');
  }, []);

  const handleExitScreen = useCallback(() => {
    hapticMedium();
    onBack?.();
  }, [onBack]);

  const handleShareAll = useCallback(async () => {
    hapticLight();
    try {
      const sections = VEDA_HUTBESI_TEXT.map((raw, idx) => {
        const section = localizeSection(raw);
        return `${idx + 1}. ${section.title}\n${section.content}`;
      }).join('\n\n');

      const infoTitle = tL(VEDA_HUTBESI_INFO.title, VEDA_HUTBESI_INFO.titleEn);
      const message = [
        infoTitle,
        `${tL(VEDA_HUTBESI_INFO.date, VEDA_HUTBESI_INFO.dateEn)} · ${tL(VEDA_HUTBESI_INFO.location, VEDA_HUTBESI_INFO.locationEn)}`,
        tL(VEDA_HUTBESI_INFO.description, VEDA_HUTBESI_INFO.descriptionEn),
        '',
        sections,
        '',
        PEYGAMBERIMIZI_ANMA.salawatLatin,
        '',
        tL('HİLAL – İslami Rehber', 'HILAL – Islamic Guide'),
      ].join('\n');

      await Share.share({ message, title: infoTitle });
    } catch {}
  }, []);

  const handleShareSection = useCallback(async (section) => {
    hapticLight();
    try {
      await Share.share({
        message: sectionShareText(section),
        title: localizeSection(section).title,
      });
    } catch {}
  }, []);

  const handleCopyText = useCallback(async (value) => {
    hapticLight();
    try {
      if (Clipboard?.setStringAsync) {
        await Clipboard.setStringAsync(value);
        Alert.alert(tL('Kopyalandı', 'Copied'), tL('Metin panoya kopyalandı.', 'Text copied to clipboard.'));
        return;
      }
      await Share.share({ message: value, title: tL('Metni paylaş', 'Share text') });
    } catch {}
  }, []);

  const handleOpenReference = useCallback(async (reference) => {
    if (!reference?.url) return;
    hapticLight();
    try {
      await Linking.openURL(reference.url);
    } catch {
      Alert.alert(tL('Bağlantı açılamadı', 'Link could not be opened'), tL('Kaynağa şu anda ulaşılamıyor.', 'The source is currently unavailable.'));
    }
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
            isSimpleMode={isSimpleMode}
            progress={progress}
            bottomInset={insets.bottom}
            largeTouchTargets={largeTouchTargets}
            onStart={handleStart}
            onContinue={handleContinue}
            onToc={handleOpenToc}
            onShareAll={handleShareAll}
            onExit={onBack ? handleExitScreen : undefined}
          />
        ) : view === 'toc' ? (
          <TocView
            theme={theme}
            pal={pal}
            highContrast={highContrast}
            isSimpleMode={isSimpleMode}
            progress={progress}
            bottomInset={insets.bottom}
            largeTouchTargets={largeTouchTargets}
            onSectionPress={handleSectionPress}
            onOpenReference={handleOpenReference}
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
            onToc={handleOpenToc}
            onShare={handleShareSection}
            onCopy={handleCopyText}
            onRestart={handleRestart}
            onExit={onBack ? handleExitScreen : undefined}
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
    editorialNoteCard: {
      width: '100%',
      maxWidth: 440,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      padding: 14,
      borderRadius: 14,
      marginTop: 14,
    },
    editorialNoteText: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 12.5,
      lineHeight: 19,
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
      paddingBottom: 12,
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
    searchBox: {
      marginHorizontal: 20,
      marginBottom: 12,
      borderRadius: 15,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    searchInput: {
      flex: 1,
      minHeight: 40,
      fontSize: 14,
      paddingVertical: Platform.OS === 'ios' ? 9 : 6,
    },
    tocScroll: { paddingHorizontal: 20, paddingBottom: 40 },
    tocProgressCard: { padding: 16, borderRadius: 18, marginBottom: 20, marginTop: 2 },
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
      fontSize: 17,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    tocChapterTitle: {
      fontFamily: fonts.bold,
      fontSize: 15.5,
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
    emptyState: {
      borderRadius: 18,
      padding: 26,
      alignItems: 'center',
      marginBottom: 12,
    },
    emptyTitle: {
      fontFamily: fonts.bold,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 10,
    },
    emptyDesc: {
      fontFamily: fonts.regular,
      fontSize: 12.5,
      textAlign: 'center',
      marginTop: 4,
      lineHeight: 18,
    },
    themeGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    themeCard: {
      flexBasis: '47%',
      flexGrow: 1,
      minWidth: 140,
      borderRadius: 16,
      padding: 14,
    },
    themeIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    themeTitle: {
      fontFamily: fonts.bold,
      fontSize: 13.5,
      fontWeight: '700',
      marginBottom: 4,
    },
    themeDescription: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      lineHeight: 17,
    },
    referencesCard: {
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 6,
    },
    referenceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      gap: 10,
    },
    referenceTitle: {
      fontFamily: fonts.bold,
      fontSize: 13,
      fontWeight: '700',
    },
    referenceDetail: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      lineHeight: 16,
      marginTop: 2,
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

    readerMetaPill: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      marginBottom: 14,
    },
    readerDate: {
      fontFamily: fonts.bold,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.8,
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

    keyMessageBox: {
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginTop: 22,
    },
    keyMessageLabel: {
      fontFamily: fonts.bold,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.1,
      marginBottom: 5,
    },
    keyMessageText: {
      fontFamily: fonts.medium,
      fontWeight: '600',
    },

    readerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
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
    readerEndMeaning: {
      fontFamily: fonts.regular,
      textAlign: 'center',
      marginTop: 6,
    },

    endCard: {
      width: '100%',
      borderRadius: 18,
      padding: 16,
      marginTop: 24,
    },
    endCardHeading: {
      fontFamily: fonts.bold,
      fontSize: 15.5,
      fontWeight: '700',
      marginBottom: 8,
    },
    practiceRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      paddingVertical: 11,
    },
    practiceIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    practiceTitle: {
      fontFamily: fonts.bold,
      fontSize: 13.5,
      fontWeight: '700',
      marginBottom: 2,
    },
    practiceDesc: {
      fontFamily: fonts.regular,
      fontSize: 12.5,
      lineHeight: 18,
    },
    duaSection: {
      borderTopWidth: StyleSheet.hairlineWidth,
      marginTop: 8,
      paddingTop: 14,
    },
    duaLabel: {
      fontFamily: fonts.bold,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1,
      marginBottom: 6,
    },
    duaText: {
      fontFamily: fonts.medium,
      fontWeight: '500',
    },

    endActionsWrap: {
      width: '100%',
      alignItems: 'center',
      gap: 10,
      marginTop: 26,
    },
    readerRestartBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 28,
      borderRadius: 22,
      minWidth: 210,
    },
    readerSecondaryRestartBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 24,
      borderRadius: 22,
      minWidth: 210,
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
