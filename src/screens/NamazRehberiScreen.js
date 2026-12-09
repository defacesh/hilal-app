// src/screens/NamazRehberiScreen.js
//
// Namaz Rehberi — Geliştirilmiş Sürüm 3
// UI/UX: modern kartlar ve sekmeler, karşılama alanı, gecikmesiz arama + debounce filtre,
// ilerleme göstergeli adım rehberi, erişilebilir temalı bileşenler.
import React, {
  useState, useMemo, useCallback, useRef, useEffect, memo, createContext, useContext,
} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StatusBar,
  Modal,
  Share,
  PanResponder,
  Animated,
  Easing,
  useWindowDimensions,
  Linking,
  Clipboard,
  Keyboard,
} from 'react-native';
import { AppText as Text, AppTextInput as TextInput } from '../components/AppText';
import { EmptyState } from '../components/EmptyState';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, useTheme } from '../store/useAppStore';

import * as PrayerGuideTR from '../data/prayerGuide';
import * as PrayerGuideEN from '../data/prayerGuideEn';
import { useTranslation, getCurrentLanguage, tL } from '../i18n/TranslationContext';

// Aktif dildeki rehber verisini döndürür.
const pg = () => (getCurrentLanguage() === 'en' ? PrayerGuideEN : PrayerGuideTR);

/* ================================================================
   Opsiyonel modüller
   ================================================================ */
let Haptics = null;
try { Haptics = require('expo-haptics'); } catch {}

const hapticLight = () => {
  try {
    if (useAppStore.getState().globalHaptic === false) return;
    if (!Haptics || typeof Haptics.impactAsync !== 'function') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle?.Light);
  } catch {}
};

/* ================================================================
   Sabitler & yardımcılar
   ================================================================ */
const arr = (x) => (Array.isArray(x) ? x : []);

// Ekranda büyük/küçük harfe çevirirken aktif dilin kurallarını kullanır.
const upperLabel = (s) => String(s || '').toLocaleUpperCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR');
const lowerLabel = (s) => String(s || '').toLocaleLowerCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR');

const LOCAL_MIN = 0.85;
const LOCAL_MAX = 1.6;
const LOCAL_STEP = 0.15;

const QUICK_TILES = [
  { id: 'bilgi',    label: 'Abdest',    labelEn: 'Wudu',        icon: 'water-outline' },
  { id: 'kilinis',  label: 'Kılınış',   labelEn: 'How to Pray', icon: 'footsteps-outline' },
  { id: 'namazlar', label: 'Namazlar',  labelEn: 'Prayers',     icon: 'list-outline' },
  { id: 'rehber',   label: 'Dua & Sure', labelEn: 'Duas & Surahs', icon: 'book-outline' },
];

const KISILER_GRUP = [
  {
    grupKey: 'yetiskin',
    grupBaslik: 'Yetişkin',
    grupBaslikEn: 'Adult',
    secenekler: [
      { id: 'erkek', label: 'Erkek', labelEn: 'Men' },
      { id: 'kadin', label: 'Kadın', labelEn: 'Women' },
    ],
  },
  {
    grupKey: 'cocuk',
    grupBaslik: 'Çocuk',
    grupBaslikEn: 'Children',
    secenekler: [
      { id: 'erkek_cocuk', label: 'Erkek Çocuk', labelEn: 'Boys' },
      { id: 'kiz_cocuk', label: 'Kız Çocuk', labelEn: 'Girls' },
    ],
  },
];

// Sayfanın renk kimliği uygulama vurgusundan bağımsızdır.
// Açık temada koyu, koyu temada açık ton kullanılır; böylece metin kontrastı korunur.

const AUDIENCE_PAGES = [
  {
    id: 'erkek',
    label: 'Erkek',
    labelEn: 'Men',
    icon: 'man-outline',
    desc: 'Erkekler için namazın adım adım kılınışı.',
    descEn: 'Step-by-step prayer guide for men.',
    heroTitle: 'Erkekler için namaz rehberi',
    heroTitleEn: 'Prayer guide for men',
    heroDesc: 'Farz, sünnet ve vacip namazların kılınışı; abdest, dua ve hükümler tek yerde.',
    heroDescEn: 'How to perform obligatory, sunnah and witr prayers; wudu, duas and rulings in one place.',
  },
  {
    id: 'kadin',
    label: 'Kadın',
    labelEn: 'Women',
    icon: 'woman-outline',
    desc: 'Kadınlar için namazın adım adım kılınışı.',
    descEn: 'Step-by-step prayer guide for women.',
    heroTitle: 'Kadınlar için namaz rehberi',
    heroTitleEn: 'Prayer guide for women',
    heroDesc: 'Kadınlara özel kılınış farklarıyla tüm namaz bilgileri sade anlatımda.',
    heroDescEn: 'All prayer knowledge in plain language, including differences specific to women.',
  },
  {
    id: 'cocuk',
    label: 'Çocuklar',
    labelEn: 'Children',
    icon: 'happy-outline',
    desc: 'Çocuklara özel sade ve anlaşılır kılınış rehberi.',
    descEn: 'A simple, clear prayer guide made for children.',
    heroTitle: 'Çocuklar için namaz rehberi',
    heroTitleEn: 'Prayer guide for children',
    heroDesc: 'Büyük adımlar, kolay anlatım. Çocuklar namazı adım adım buradan öğrenir.',
    heroDescEn: 'Big steps, easy explanation. Children learn the prayer step by step here.',
  },
];

const AUDIENCE_FIKIH_NOTE = {
  erkek: 'Erkekler için farz, sünnet ve cuma hükümleri bu sayfada özetlenir.',
  kadin: 'Kadınlara özel hayız/nifas ve cuma hükümleri bu sayfada özetlenir.',
  cocuk: 'Çocuklar için namaz alışkanlığı ve yaş hükümleri sade anlatımla verilir.',
};
const AUDIENCE_FIKIH_NOTE_EN = {
  erkek: 'Obligatory, sunnah and Friday prayer rulings for men are summarized on this page.',
  kadin: 'Menstruation/postpartum and Friday prayer rulings specific to women are summarized on this page.',
  cocuk: 'Prayer habits and age-related rulings for children are explained simply.',
};

const PRAYER_VIDEOS = {
  erkek:       { sabah: 'pU-x5CYt4Fw', ogle: '2xMTmJQWCDI', ikindi: '_UXr9tfrizA', aksam: '-3v6598LbA4', yatsi: 'Hs-HXG3d44M' },
  kadin:       { sabah: 'RTSu8LU97_A', ogle: 'GVPt-vx35aA', ikindi: '4moVSUJx4yo', aksam: 'RumkyLipX7A', yatsi: 'TZ6PKJnxsc4' },
  erkek_cocuk: { sabah: 'Bu8v8eqbJB4', ogle: 'Ag1jsxewYns', ikindi: '7gQF-0v7NJE', aksam: 'DemueN8b6yo', yatsi: 'vrk6um9Ej6Q' },
  kiz_cocuk:   { sabah: 'gJH2-yHMRZE', ogle: '4LUa_ta2bxU', ikindi: 'LzsJ7aY5tY0', aksam: 'vGjtX9vdRTU', yatsi: 'RqFSeFOCLSs' },
};

function getRakatStructure(vakitId, bolumAdi, rakatCount) {
  const n = Number(rakatCount) || 2;
  const isFarz = bolumAdi.toLocaleLowerCase('tr-TR').includes('farz');
  const isVitir = vakitId === 'yatsi' && bolumAdi.toLocaleLowerCase('tr-TR').includes('vitir');
  const isIkindiIlkSunnet = vakitId === 'ikindi' && bolumAdi.toLocaleLowerCase('tr-TR').includes('sünnet');
  const isYatsiIlkSunnet = vakitId === 'yatsi' && bolumAdi.toLocaleLowerCase('tr-TR').includes('ilk');

  const items = [];
  for (let i = 1; i <= n; i += 1) {
    let okuma = tL('Fatiha + Zamm-ı Sure', 'Fatiha + additional surah');
    if (isFarz && i >= 3) okuma = tL('Sadece Fatiha', 'Only Fatiha');
    if (i === 1) okuma = tL(`Sübhaneke + ${okuma}`, `Subhanaka + ${okuma}`);
    if ((isIkindiIlkSunnet || isYatsiIlkSunnet) && i === 3) okuma = tL(`Sübhaneke + ${okuma}`, `Subhanaka + ${okuma}`);
    if (isVitir && i === 3) okuma = tL('Fatiha + Sure + Kunut', 'Fatiha + Surah + Qunut');

    let durum = tL('Kıyam → Rüku → Secde', 'Standing → Bowing → Prostration');
    if (i === 2 && n > 2) {
      durum = (isIkindiIlkSunnet || isYatsiIlkSunnet)
        ? tL('1. Oturuş (Tahiyyat + Salli-Barik)', '1st Sitting (Tahiyyat + Salawat)')
        : tL('1. Oturuş (Tahiyyat)', '1st Sitting (Tahiyyat)');
    } else if (i === n) {
      durum = tL('Son Oturuş → Selam', 'Final Sitting → Salam');
    }
    items.push({ rakat: i, okuma, durum });
  }
  return items;
}

const normalizeForSearch = (str) => {
  if (!str) return '';
  return String(str)
    .toLocaleLowerCase('tr-TR')
    .replace(/[âàáä]/g, 'a')
    .replace(/[îíï]/g, 'i')
    .replace(/[ûùúü]/g, 'u')
    .replace(/[êèéë]/g, 'e')
    .replace(/[ôòóö]/g, 'o')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ç/g, 'c')
    .replace(/[’']/g, '')
    .trim();
};

const rekatLabel = (rakats) => {
  const s = String(rakats || '');
  const list = s.match(/^\s*(\d+(?:\s*(?:,|veya|ile)\s*\d+)+)\s*Rek/i);
  if (list) {
    const joined = list[1].replace(/\s*(?:,|veya|ile)\s*/gi, '–').replace(/\s+/g, '');
    return tL(`${joined} rekât`, `${joined} rakats`);
  }
  const single = s.match(/(\d+)\s*Rek/i);
  if (single) return tL(`${single[1]} rekât`, `${single[1]} rakats`);
  return null;
};

const resultLabel = (n) => tL(`${n} sonuç`, `${n} results`);

const CATEGORY_ICONS = {
  'Farz Namazlar': 'sunny-outline',
  'Vacip ve Özel Namazlar': 'star-outline',
  'Nafile Namazlar': 'moon-outline',
  'Kaza, Sefer ve Cemaat': 'people-outline',
};

const readableOn = (bg) => {
  try {
    let h = String(bg || '').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (h.length < 6) return '#000000';
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return '#000000';
    return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#111111' : '#FFFFFF';
  } catch {
    return '#000000';
  }
};

// Yumuşak gölge — yüksek kontrast modunda devre dışı
const softShadow = (a, strong = false) =>
  a?.highContrast
    ? null
    : {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: strong ? 6 : 3 },
        shadowOpacity: strong ? 0.11 : 0.06,
        shadowRadius: strong ? 20 : 14,
        elevation: strong ? 5 : 3,
      };

/* ================================================================
   Erişilebilirlik / tema bağlamı
   ================================================================ */
const A11yContext = createContext(null);
const useA11y = () => useContext(A11yContext);

function buildA11y(theme, prefs) {
  const { highContrast, reduceMotion, largeTouch, dyslexia, readingScale } = prefs;
  const scale = Math.min(Math.max(Number(readingScale) || 1, 1), 1.5);
  const lineMul = dyslexia ? 1.75 : 1.45;

  const isDarkTheme = theme.mode !== 'light' && theme.mode !== 'sepia' && theme.mode !== 'sand';
  const fallbackDim = isDarkTheme ? '#D1D5DB' : '#4B5563';
  const fallbackMuted = isDarkTheme ? '#9CA3AF' : '#6B7280';

  const textDim = theme.textDim || fallbackDim;
  const textMuted = theme.textMuted || fallbackMuted;

  return {
    theme,
    highContrast,
    reduceMotion,
    largeTouch,
    dyslexia,
    scale,
    border: highContrast ? theme.text : (theme.border || fallbackMuted),
    bw: highContrast ? 2 : 1,
    dim: highContrast ? theme.text : textDim,
    muted: highContrast ? theme.text : textMuted,
    glow: theme.primaryGlow || theme.surfaceElevated,
    onPrimary: readableOn(theme.primary),
    danger: highContrast ? '#FF6B6B' : (theme.isLight ? '#B91C1C' : '#F87171'),
    minTouch: largeTouch ? 56 : 48,
    fs: (n, mult = 1) => Math.round(n * scale * mult),
    t: (size, weight = '500', color, mult = 1) => {
      const fontSize = Math.round(size * scale * mult);
      const w = highContrast && Number(weight) < 700 ? '700' : weight;
      return {
        fontSize,
        lineHeight: Math.round(fontSize * lineMul),
        fontWeight: w,
        color: color || theme.text,
        letterSpacing: dyslexia ? 0.5 : 0,
      };
    },
  };
}

/* ================================================================
   TEK SEGMENTED CONTROL STANDARDI
   Bu sayfadaki tüm sekme / filtre / kategori geçişleri bu bileşeni kullanır.
   - Kapsayıcı: tam yuvarlatılmış, yükseltilmiş koyu yüzey şeridi
   - Aktif: koyu vurgu dolgusu + ince vurgu kenarlığı + vurgu rengi metin
   - Pasif: sönük metin; hover'da yumuşak geçişle belirginleşme
   - Tek satır, taşma yok; gerekirse çubuğu gizlenmiş yatay kaydırma
   - Ok tuşlarıyla klavye gezinmesi, aktif öğeyi görünür tutma
   ================================================================ */
const Segment = memo(function Segment({
  option, selected, accent, role, onSelect, onKey, onFocus, onLayoutItem, index, equal,
}) {
  const a = useA11y();
  const [hovered, setHovered] = useState(false);
  const hoverAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    let animation;
    try {
      animation = Animated.timing(hoverAnim, {
        toValue: hovered ? 1 : 0,
        duration: 150,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      });
      animation.start();
    } catch {}
    return () => { try { animation?.stop(); } catch {} };
  }, [hovered, hoverAnim]);

  const isLightTheme = Boolean(a.theme?.isLight);
  const idleFg = a.highContrast
    ? '#FFFFFF'
    : (isLightTheme ? a.theme.textDim : 'rgba(255, 255, 255, 0.68)');
  const fg = selected ? (a.highContrast ? readableOn(accent) : accent) : idleFg;

  return (
    <Pressable
      onPress={onSelect}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onKeyDown={onKey}
      onFocus={onFocus}
      accessible
      accessibilityRole={role}
      accessibilityState={{ selected }}
      accessibilityLabel={`${option.label}${selected ? tL(', seçili', ', selected') : ''}`}
      onLayout={(e) => onLayoutItem(index, e.nativeEvent.layout.x)}
      style={[
        styles.segment,
        equal ? styles.segmentEqual : null,
        {
          minHeight: a.minTouch - 4,
          backgroundColor: selected ? (a.highContrast ? accent : `${accent}2E`) : 'transparent',
          borderColor: selected ? (a.highContrast ? '#FFFFFF' : accent) : 'transparent',
          borderWidth: selected ? (a.highContrast ? 2 : 1) : 0,
        },
      ]}
    >
      {!selected ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.segmentHover,
            {
              backgroundColor: a.highContrast
                ? 'rgba(255, 255, 255, 0.16)'
                : (isLightTheme ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.10)'),
              opacity: hoverAnim,
            },
          ]}
        />
      ) : null}
      {option.icon ? <Ionicons name={option.icon} size={a.fs(14)} color={fg} /> : null}
      <Text numberOfLines={1} style={[a.t(12.5, selected ? '800' : '600', fg), styles.segmentLabel]}>
        {option.label}
      </Text>
    </Pressable>
  );
});

const SegmentedControl = memo(function SegmentedControl({
  options, value, onChange, multiple = false, layout = 'equal', accentFor,
  accessibilityLabel, role = 'tab', haptic = true, style,
}) {
  const a = useA11y();
  const scrollRef = useRef(null);
  const offsetsRef = useRef([]);
  const items = arr(options);

  const isSelected = (opt) => (multiple ? !!value?.[opt.id] : value === opt.id);
  const selectedIndex = items.findIndex(isSelected);

  const onLayoutItem = useCallback((index, x) => { offsetsRef.current[index] = x; }, []);

  const reveal = useCallback((index) => {
    if (layout !== 'scroll' || index < 0) return;
    const x = offsetsRef.current[index];
    if (typeof x !== 'number') return;
    try { scrollRef.current?.scrollTo({ x: Math.max(0, x - 16), animated: !a.reduceMotion }); } catch {}
  }, [layout, a.reduceMotion]);

  useEffect(() => { reveal(selectedIndex); }, [selectedIndex, reveal]);

  const handleKey = (e, index) => {
    if (items.length < 2) return;
    const key = e?.nativeEvent?.key || e?.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    try { e.preventDefault?.(); } catch {}
    const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
    const next = (index + step + items.length) % items.length;
    onChange(items[next].id);
    reveal(next);
  };

  return (
    <View
      style={[
        styles.segmentTrack,
        {
          backgroundColor: a.highContrast
            ? '#000000'
            : (a.theme?.isLight ? (a.theme.surfaceElevated || a.theme.surface) : '#121C25'),
          borderColor: a.highContrast
            ? '#FFFFFF'
            : (a.theme?.isLight ? a.theme.border : 'rgba(255, 255, 255, 0.10)'),
          borderWidth: a.highContrast ? 2 : 1,
        },
        style,
      ]}
    >
      {layout === 'scroll' ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          bounces={false}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.segmentScrollContent}
        >
          {items.map((opt, index) => (
            <Segment
              key={opt.id}
              index={index}
              option={opt}
              equal={false}
              role={role}
              selected={isSelected(opt)}
              accent={accentFor ? accentFor(opt) : (a.segmentAccent || a.pageAccent)}
              onSelect={() => { if (haptic) hapticLight(); onChange(opt.id); }}
              onKey={(e) => handleKey(e, index)}
              onFocus={() => reveal(index)}
              onLayoutItem={onLayoutItem}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.segmentRow}>
          {items.map((opt, index) => (
            <Segment
              key={opt.id}
              index={index}
              option={opt}
              equal
              role={role}
              selected={isSelected(opt)}
              accent={accentFor ? accentFor(opt) : (a.segmentAccent || a.pageAccent)}
              onSelect={() => { if (haptic) hapticLight(); onChange(opt.id); }}
              onKey={(e) => handleKey(e, index)}
              onFocus={() => reveal(index)}
              onLayoutItem={onLayoutItem}
            />
          ))}
        </View>
      )}
    </View>
  );
});

const Card = memo(function Card({ children, style }) {
  const a = useA11y();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: a.theme.surface, borderColor: a.border, borderWidth: a.bw },
        softShadow(a),
        style,
      ]}
    >
      {children}
    </View>
  );
});

const IconButton = memo(function IconButton({ name, onPress, label }) {
  const a = useA11y();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={tL('Dokunarak işlemi gerçekleştirin', 'Tap to perform the action')}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={[
        styles.iconBtn,
        {
          width: a.minTouch,
          height: a.minTouch,
          backgroundColor: a.theme.surfaceElevated,
          borderColor: a.border,
          borderWidth: a.highContrast ? 2 : 1,
        },
      ]}
    >
      <Ionicons name={name} size={a.fs(20)} color={a.theme.text} />
    </TouchableOpacity>
  );
});

const SectionTitle = memo(function SectionTitle({ children, rightLabel, icon }) {
  const a = useA11y();
  const { theme } = a;
  return (
    <View style={styles.sectionTitleRow}>
      <View style={[styles.sectionIcon, { backgroundColor: a.glow }]}>
        <Ionicons name={icon || 'layers-outline'} size={a.fs(15)} color={a.pageAccent} />
      </View>
      <Text accessibilityRole="header" style={[a.t(16, '900'), styles.sectionTitle]}>
        {children}
      </Text>
      {rightLabel ? (
        <View style={[styles.sectionCount, { backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.bw }]}>
          <Text style={a.t(11, '800', a.dim)}>{rightLabel}</Text>
        </View>
      ) : null}
    </View>
  );
});

const SearchBar = memo(function SearchBar({ value, onChangeText, placeholder, label }) {
  const a = useA11y();
  const { theme } = a;
  return (
    <View style={[styles.searchBox, { minHeight: a.minTouch, backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.bw }, softShadow(a)]}>
      <View style={[styles.searchIcon, { backgroundColor: a.glow }]}>
        <Ionicons name="search" size={a.fs(17)} color={a.pageAccent} />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={a.muted}
        style={[styles.searchInput, a.t(14, '500'), { lineHeight: undefined }]}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={() => { try { Keyboard.dismiss(); } catch {} }}
        accessibilityLabel={label}
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel={tL('Aramayı temizle', 'Clear search')}>
          <Ionicons name="close-circle" size={a.fs(18)} color={a.muted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
});

const StepRow = memo(function StepRow({ st, onPress, completed }) {
  const a = useA11y();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={tL(`Adım ${st.step}: ${st.title}${completed ? ', tamamlandı' : ''}`, `Step ${st.step}: ${st.title}${completed ? ', completed' : ''}`)}
      accessibilityHint={tL('Detayları görmek için dokunun', 'Tap to see details')}
      style={[
        styles.stepRow,
        { minHeight: a.minTouch + 12, backgroundColor: a.theme.surface, borderColor: a.border, borderWidth: a.bw },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: completed ? a.glow : a.pageAccent, borderColor: a.pageAccent, borderWidth: 1.5 }]}>
        {completed ? (
          <Ionicons name="checkmark" size={a.fs(16)} color={a.pageAccent} />
        ) : (
          <Text style={a.t(13, '900', a.onPrimary)}>{st.step}</Text>
        )}
      </View>
      <View style={styles.flex1}>
        <Text style={a.t(14.5, '800')} numberOfLines={2}>{st.title}</Text>
        <Text style={[a.t(12.5, '500', a.dim), { marginTop: 2 }]} numberOfLines={2}>{st.desc}</Text>
      </View>
      <View style={[styles.roundChevron, { backgroundColor: a.glow }]}>
        <Ionicons name="chevron-forward" size={a.fs(15)} color={a.pageAccent} />
      </View>
    </TouchableOpacity>
  );
});

const HeroCard = memo(function HeroCard({ eyebrow, title, desc, onPress, icon = 'play', color }) {
  const a = useA11y();
  const cardColor = color || a.pageAccent;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${desc}`}
      style={[
        styles.hero,
        { minHeight: a.minTouch + 40, backgroundColor: a.glow, borderColor: cardColor, borderWidth: a.highContrast ? 2 : 1 },
        softShadow(a),
      ]}
    >
      <View style={[styles.heroAccent, { backgroundColor: cardColor }]} />
      <View style={styles.flex1}>
        <Text style={[a.t(10.5, '800', cardColor), styles.eyebrow]}>{eyebrow}</Text>
        <Text style={[a.t(19, '900'), { marginTop: 2 }]}>{title}</Text>
        <Text style={[a.t(13, '500', a.dim), { marginTop: 2 }]}>{desc}</Text>
      </View>
      <View style={[styles.playBtn, { backgroundColor: cardColor }, softShadow(a, true)]}>
        <Ionicons name={icon} size={a.fs(18)} color={readableOn(cardColor)} />
      </View>
    </TouchableOpacity>
  );
});

const ActionButton = memo(function ActionButton({ label, icon, onPress, secondary }) {
  const a = useA11y();
  const { theme } = a;
  const bg = secondary ? theme.surfaceElevated : a.pageAccent;
  const fg = secondary ? theme.text : a.onPrimary;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.actionBtn, { minHeight: a.minTouch, backgroundColor: bg, borderColor: secondary ? a.border : a.pageAccent, borderWidth: a.bw }]}
    >
      {icon ? <Ionicons name={icon} size={a.fs(18)} color={fg} /> : null}
      <Text style={a.t(14, '800', fg)}>{label}</Text>
    </TouchableOpacity>
  );
});

const QuickTile = memo(function QuickTile({ label, icon, onPress, style }) {
  const a = useA11y();
  const { theme } = a;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.quickTile,
        {
          minHeight: a.minTouch + 36,
          backgroundColor: theme.surface,
          borderColor: a.highContrast ? a.border : `${a.pageAccent}2E`,
          borderWidth: a.bw,
        },
        softShadow(a),
        style,
      ]}
    >
      <View style={[styles.tileIcon, { backgroundColor: a.glow }]}>
        <Ionicons name={icon} size={a.fs(22)} color={a.pageAccent} />
      </View>
      <View style={styles.tileBottom}>
        <Text style={a.t(14, '700')} numberOfLines={2}>{label}</Text>
        <Ionicons name="arrow-forward" size={a.fs(14)} color={a.pageAccent} />
      </View>
    </TouchableOpacity>
  );
});

// Rekât Özeti Şeridi (Her rekâtta ne okunur, nerede oturulur)
const RakatSummaryStrip = memo(function RakatSummaryStrip({ structure }) {
  const a = useA11y();
  const { theme } = a;
  if (!structure || structure.length === 0) return null;

  return (
    <Card style={styles.rakatCard}>
      <Text style={[a.t(11, '800', a.pageAccent), styles.eyebrow, { marginBottom: 10 }]}>{tL('REKÂT AKIŞ ÖZETİ', 'RAKAT FLOW SUMMARY')}</Text>
      <View style={{ gap: 8 }}>
        {structure.map((item) => (
          <View
            key={item.rakat}
            style={[styles.rakatRow, { backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.highContrast ? 1 : 0 }]}
          >
            <View style={[styles.badgeSm, { backgroundColor: a.pageAccent }]}>
              <Text style={a.t(11, '900', a.onPrimary)}>{item.rakat}</Text>
            </View>
            <View style={styles.flex1}>
              <Text style={a.t(13, '800')}>{item.okuma}</Text>
              <Text style={a.t(12, '500', a.dim)}>{item.durum}</Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
});

// Arapça + okunuş + meal bloğu (Tek dokunuşla kopyalama destekli)
const DuaBlock = memo(function DuaBlock({ dua, show, mult = 1 }) {
  const a = useA11y();
  const { theme } = a;
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    if (!dua) return;
    hapticLight();
    try {
      Clipboard.setString(`${dua.title}\n\n${dua.arabic}\n\n${dua.translit}\n\n${dua.meal}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }, [dua]);

  if (!dua) return null;
  const s = show || { ar: true, tr: true, ml: true };
  return (
    <View style={[styles.duaBox, { backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.bw }]}>
      <View style={styles.duaHeaderRow}>
        <Text style={[a.t(12, '800', a.pageAccent), styles.flex1]}>{upperLabel(dua.title)}</Text>
        <TouchableOpacity
          onPress={handleCopy}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={tL(`${dua.title} metnini kopyala`, `Copy ${dua.title} text`)}
          style={styles.copyBtn}
        >
          <Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={a.fs(16)} color={copied ? a.pageAccent : a.muted} />
          <Text style={a.t(11.5, '700', copied ? a.pageAccent : a.muted)}>{copied ? tL('Kopyalandı', 'Copied') : tL('Kopyala', 'Copy')}</Text>
        </TouchableOpacity>
      </View>
      {s.ar ? (
        <Text style={[a.t(26, '500', theme.text, mult), styles.arabic, { lineHeight: Math.round(a.fs(26, mult) * 1.9) }]}>
          {dua.arabic}
        </Text>
      ) : null}
      {s.tr ? <Text style={[a.t(14, '600', theme.text, mult), styles.translit]}>{dua.translit}</Text> : null}
      {s.ml ? <Text style={[a.t(13, '500', a.dim, mult), styles.meal]}>{dua.meal}</Text> : null}
    </View>
  );
});

// Kütüphane kartı (akordeon)
const DuaCard = memo(function DuaCard({ dua, isOpen, onToggle, onShare }) {
  const a = useA11y();
  return (
    <Card>
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={`${dua.title}. ${isOpen ? tL('Açık', 'Open') : tL('Kapalı', 'Closed')}`}
        style={[styles.infoHead, { minHeight: a.minTouch }]}
      >
        <View style={[styles.infoIcon, { backgroundColor: a.glow }]}>
          <Ionicons name="book-outline" size={a.fs(18)} color={a.pageAccent} />
        </View>
        <View style={styles.flex1}>
          <Text style={a.t(15, '800', a.pageAccent)}>{dua.title}</Text>
          {!isOpen ? (
            <Text style={[a.t(12.5, '500', a.dim), { marginTop: 2 }]} numberOfLines={1}>{dua.translit.split('\n')[0]}</Text>
          ) : null}
        </View>
        <View style={[styles.roundChevron, { backgroundColor: a.glow }]}>
          <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={a.fs(16)} color={a.pageAccent} />
        </View>
      </TouchableOpacity>
      {isOpen ? (
        <View style={{ marginTop: 10, gap: 10 }}>
          <DuaBlock dua={dua} />
          <ActionButton label={tL('Paylaş', 'Share')} icon="share-social-outline" onPress={onShare} secondary />
        </View>
      ) : null}
    </Card>
  );
});

/* ================================================================
   Özel Uyarı Modalı
   ================================================================ */
const CustomConfirmModal = memo(function CustomConfirmModal({ visible, title, message, onConfirm, onCancel }) {
  const a = useA11y();
  const { theme } = a;

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.confirmOverlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onCancel} accessibilityLabel={tL('Kapat', 'Close')} />
        <View
          style={[
            styles.confirmCard,
            { backgroundColor: theme.surface, borderColor: a.border, borderWidth: a.bw },
          ]}
        >
          <View style={[styles.confirmIconWrap, { backgroundColor: 'rgba(255,0,0,0.1)' }]}>
            <Ionicons name="logo-youtube" size={a.fs(28)} color="#FF0000" />
          </View>
          <Text accessibilityRole="header" style={[a.t(18, '900'), { textAlign: 'center', marginBottom: 6 }]}>{title}</Text>
          <Text style={[a.t(13.5, '500', a.dim), { textAlign: 'center', marginBottom: 20, lineHeight: 20 }]}>{message}</Text>

          <View style={styles.confirmBtnRow}>
            <TouchableOpacity
              onPress={onCancel}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={tL('Vazgeç', 'Cancel')}
              style={[
                styles.confirmBtn,
                {
                  minHeight: a.minTouch,
                  backgroundColor: theme.surfaceElevated,
                  borderColor: a.border,
                  borderWidth: a.bw,
                },
              ]}
            >
              <Text style={a.t(14, '700', a.muted)}>{tL('Vazgeç', 'Cancel')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onConfirm}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={tL('Devam Et', 'Continue')}
              style={[
                styles.confirmBtn,
                {
                  minHeight: a.minTouch,
                  backgroundColor: a.pageAccent,
                  borderColor: a.pageAccent,
                  borderWidth: a.bw,
                },
              ]}
            >
              <Text style={a.t(14, '800', a.onPrimary)}>{tL('Devam Et', 'Continue')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});

/* ================================================================
   Video Kutusu (geliştirilmiş: oynatma overlay'i ile)
   ================================================================ */
const VideoBox = memo(function VideoBox({ videoId, onOpenAlert }) {
  const a = useA11y();
  const { theme } = a;

  // İngilizce için video içerikleri gösterilmez.
  if (!videoId || getCurrentLanguage() === 'en') return null;

  return (
    <View style={styles.videoWrap}>
      <TouchableOpacity
        onPress={() => { hapticLight(); onOpenAlert(videoId); }}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={tL('Anlatım Videosunu İzle. YouTube uygulamasında açılır.', 'Watch the explanation video. Opens in the YouTube app.')}
        style={[
          styles.videoButtonCard,
          {
            minHeight: a.minTouch + 8,
            backgroundColor: theme.surfaceElevated,
            borderColor: a.border,
            borderWidth: a.bw,
          },
        ]}
      >
        <View style={styles.youtubeIconWrap}>
          <Ionicons name="logo-youtube" size={a.fs(24)} color="#FF0000" />
        </View>
        <View style={styles.flex1}>
          <Text style={a.t(14, '800')}>{tL('Anlatım Videosunu İzle', 'Watch the Explanation Video')}</Text>
          <Text style={[a.t(12, '500', a.dim), { marginTop: 2 }]}>{tL('YouTube uygulamasında açılır', 'Opens in the YouTube app')}</Text>
        </View>
        <View style={[styles.playBtn, { backgroundColor: '#FF0000', width: 40, height: 40 }, softShadow(a)]}>
          <Ionicons name="play" size={a.fs(18)} color="#FFFFFF" />
        </View>
      </TouchableOpacity>
    </View>
  );
});

/* ================================================================
   Adım adım rehber modalı
   ================================================================ */
const StepModal = memo(function StepModal({ guide, onClose, onProgressChange, onOpenAlert }) {
  const a = useA11y();
  const { theme } = a;
  const { height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const steps = arr(guide?.steps);
  const total = steps.length;
  const startIndex = Math.min(Math.max(guide?.initialIndex || 0, 0), Math.max(total - 1, 0));

  const [index, setIndex] = useState(startIndex);
  const [localMult, setLocalMult] = useState(1);
  const [show, setShow] = useState({ ar: true, tr: true, ml: true });
  const toggleShow = useCallback((k) => { hapticLight(); setShow((p) => ({ ...p, [k]: !p[k] })); }, []);

  const fadeRef = useRef(new Animated.Value(1));
  const slideRef = useRef(new Animated.Value(0));
  const scrollRef = useRef(null);

  const indexRef = useRef(startIndex);
  const totalRef = useRef(total);
  const changeRef = useRef(() => {});

  // totalRef'i render dışında güncelle (ref mutasyonu render sırasında yapılamaz)
  useEffect(() => {
    totalRef.current = total;
  }, [total]);

  useEffect(() => {
    if (onProgressChange) {
      onProgressChange(index, index === total - 1);
    }
  }, [index, total, onProgressChange]);

  const changeStep = useCallback((next, dir) => {
    if (next < 0 || next >= totalRef.current || next === indexRef.current) return;
    hapticLight();
    indexRef.current = next;
    setIndex(next);
    try { scrollRef.current?.scrollTo({ y: 0, animated: false }); } catch {}
    if (a.reduceMotion) return;
    slideRef.current.setValue(dir === 'next' ? 36 : -36);
    fadeRef.current.setValue(0);
    Animated.parallel([
      Animated.timing(fadeRef.current, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slideRef.current, { toValue: 0, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [a.reduceMotion]);

  // changeRef'i render dışında güncelle
  useEffect(() => {
    changeRef.current = changeStep;
  }, [changeStep]);

  const panResponderRef = useRef(
    // eslint-disable-next-line react-hooks/refs
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 22 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.6,
      onPanResponderRelease: (_, gs) => {
        if (Math.abs(gs.dx) < 60) return;
        if (gs.dx < 0) changeRef.current(indexRef.current + 1, 'next');
        else changeRef.current(indexRef.current - 1, 'prev');
      },
    }),
  );
  const panResponder = panResponderRef.current;

  const bump = useCallback((d) => {
    hapticLight();
    setLocalMult((m) => Math.min(LOCAL_MAX, Math.max(LOCAL_MIN, Math.round((m + d) * 100) / 100)));
  }, []);

  const onShare = useCallback(async () => {
    const stepList = arr(guide?.steps);
    const st = stepList[index];
    if (!st) return;
    try {
      await Share.share({
        message: `${guide?.title || tL('Namaz Rehberi', 'Prayer Guide')}\n\n${tL('Adım', 'Step')} ${st.step}: ${st.title}\n${st.desc}\n\nHİLAL — ${tL('Namaz Rehberi', 'Prayer Guide')}`,
      });
    } catch {}
  }, [index, guide]);

  if (!guide || total === 0) return null;
  const st = steps[index];
  if (!st) return null;
  const duas = arr(st.duaIds).map((id) => pg().DUA_MAP[id]).filter(Boolean);

  const isFirst = index === 0;
  const isLast = index === total - 1;
  const cardHeight = Math.min(winH * 0.92, winH - insets.top - 8);
  const atMin = localMult <= LOCAL_MIN + 0.001;
  const atMax = localMult >= LOCAL_MAX - 0.001;

  return (
    <Modal visible transparent animationType={a.reduceMotion ? 'none' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} accessibilityLabel={tL('Kapat', 'Close')} />

        <View
          style={[
            styles.sheet,
            {
              height: cardHeight,
              paddingBottom: Math.max(insets.bottom, 12),
              backgroundColor: theme.surface,
              borderColor: a.border,
              borderWidth: a.bw,
            },
            softShadow(a, true),
          ]}
        >
          <View style={[styles.handle, { backgroundColor: a.border }]} />

          <View style={styles.sheetTop}>
            <View style={styles.flex1}>
              <Text style={[a.t(10, '800', a.pageAccent), styles.eyebrow]}>{tL('ADIM ADIM REHBER', 'STEP-BY-STEP GUIDE')}</Text>
              <Text accessibilityRole="header" style={[a.t(17, '900'), { marginTop: 2 }]} numberOfLines={2}>{guide.title}</Text>
              {guide.subtitle ? (
                <Text style={[a.t(12, '600', a.muted), { marginTop: 2 }]} numberOfLines={1}>{guide.subtitle}</Text>
              ) : null}
            </View>
            <IconButton name="share-social-outline" onPress={onShare} label={tL('Paylaş', 'Share')} />
            <IconButton name="close" onPress={onClose} label={tL('Kapat', 'Close')} />
          </View>

          <View style={styles.progressRow}>
            <View style={[styles.progressPill, { backgroundColor: a.glow }]}>
              <Text style={a.t(11.5, '800', a.pageAccent)}>{tL('Adım', 'Step')} {index + 1} / {total}</Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.surfaceElevated, height: a.highContrast ? 8 : 6 }]}>
              <View style={[styles.trackFill, { backgroundColor: a.pageAccent, width: `${((index + 1) / total) * 100}%` }]} />
            </View>
            <Text style={a.t(11, '800', a.muted)}>{Math.round(((index + 1) / total) * 100)}%</Text>
          </View>

          <View style={styles.flex1} {...panResponder.panHandlers} // eslint-disable-line react-hooks/refs
          >
            <ScrollView
              ref={scrollRef}
              style={styles.flex1}
              contentContainerStyle={styles.sheetScroll}
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
            >
              {guide.videoId ? <VideoBox videoId={guide.videoId} onOpenAlert={onOpenAlert} /> : null}

              <Animated.View style={{ opacity: fadeRef.current, transform: [{ translateX: slideRef.current }] }} // eslint-disable-line react-hooks/refs
              >
                {st.group ? (
                  <View style={[styles.groupPill, { backgroundColor: a.glow }]}>
                    <Text style={[a.t(10.5, '800', a.pageAccent), styles.eyebrow]}>{upperLabel(st.group)}</Text>
                  </View>
                ) : null}
                <View style={styles.titleRow}>
                  <View style={[styles.titleBadge, { backgroundColor: a.pageAccent, borderColor: a.border, borderWidth: a.highContrast ? 2 : 0 }, softShadow(a)]}>
                    <Text style={a.t(15, '900', a.onPrimary)}>{st.step}</Text>
                  </View>
                  <Text style={[a.t(21, '900', theme.text, localMult), styles.flex1]}>{st.title}</Text>
                </View>
                <Text style={a.t(15.5, '500', a.dim, localMult)}>{st.desc}</Text>

                {duas.length > 0 ? (
                  <View style={styles.duaStack}>
                    <SegmentedControl
                      options={[
                        { id: 'ar', label: tL('Arapça', 'Arabic') },
                        { id: 'tr', label: tL('Okunuş', 'Transliteration') },
                        { id: 'ml', label: tL('Meal', 'Meaning') },
                      ]}
                      value={show}
                      onChange={toggleShow}
                      multiple
                      role="button"
                      accessibilityLabel={tL('Gösterilecek içerik', 'Content to show')}
                    />
                    {duas.map((d) => <DuaBlock key={d.id} dua={d} show={show} mult={localMult} />)}
                  </View>
                ) : null}
              </Animated.View>
            </ScrollView>
          </View>

          {total <= 14 ? (
            <View style={styles.dots}>
              {steps.map((_, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => changeStep(i, i > index ? 'next' : 'prev')}
                  hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={tL(`Adım ${i + 1}`, `Step ${i + 1}`)}
                  style={[styles.dot, { backgroundColor: i === index ? a.pageAccent : a.border, width: i === index ? 20 : 7 }]}
                />
              ))}
            </View>
          ) : null}

          <View style={[styles.fontBar, { borderTopColor: a.border }]}>
            <View style={styles.fontLabel}>
              <Ionicons name="text-outline" size={a.fs(15)} color={a.pageAccent} />
              <Text style={a.t(12, '700', a.muted)}>{tL('Yazı boyutu', 'Text size')}</Text>
            </View>
            <View style={styles.fontCtl}>
              <TouchableOpacity
                onPress={() => bump(-LOCAL_STEP)} disabled={atMin} accessibilityLabel={tL('Yazıyı küçült', 'Decrease text size')}
                style={[styles.fontBtn, { width: a.minTouch - 8, height: a.minTouch - 8, borderColor: a.border, borderWidth: a.bw, backgroundColor: theme.surfaceElevated, opacity: atMin ? 0.4 : 1 }]}
              >
                <Ionicons name="remove" size={a.fs(16)} color={theme.text} />
              </TouchableOpacity>
              <Text style={[a.t(11.5, '800', a.pageAccent), styles.fontPct]}>{Math.round(localMult * 100)}%</Text>
              <TouchableOpacity
                onPress={() => bump(LOCAL_STEP)} disabled={atMax} accessibilityLabel={tL('Yazıyı büyüt', 'Increase text size')}
                style={[styles.fontBtn, { width: a.minTouch - 8, height: a.minTouch - 8, borderColor: a.border, borderWidth: a.bw, backgroundColor: theme.surfaceElevated, opacity: atMax ? 0.4 : 1 }]}
              >
                <Ionicons name="add" size={a.fs(16)} color={theme.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.navRow}>
            <TouchableOpacity
              onPress={() => changeStep(index - 1, 'prev')} disabled={isFirst}
              accessibilityRole="button"
              accessibilityLabel={tL('Önceki adım', 'Previous step')}
              style={[styles.navBtn, { minHeight: a.minTouch + 4, backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.bw, opacity: isFirst ? 0.4 : 1 }]}
            >
              <Ionicons name="chevron-back" size={a.fs(20)} color={theme.text} />
              <Text style={a.t(14, '700')}>{tL('Önceki', 'Previous')}</Text>

            </TouchableOpacity>
            <TouchableOpacity
              onPress={isLast ? onClose : () => changeStep(index + 1, 'next')}
              accessibilityRole="button"
              accessibilityLabel={isLast ? tL('Bitir', 'Finish') : tL('Sonraki adım', 'Next step')}
              style={[styles.navBtn, { minHeight: a.minTouch + 4, backgroundColor: a.pageAccent, borderColor: a.pageAccent, borderWidth: a.bw }, softShadow(a)]}
            >
              <Text style={a.t(14, '800', a.onPrimary)}>{isLast ? tL('Bitir', 'Finish') : tL('Sonraki', 'Next')}</Text>
              <Ionicons name={isLast ? 'checkmark' : 'chevron-forward'} size={a.fs(20)} color={a.onPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});

/* ================================================================
   Namaz detay modalı
   ================================================================ */
const PrayerDetailModal = memo(function PrayerDetailModal({ item, onClose, onOpenSteps, onOpenKilinis }) {
  const a = useA11y();
  const { theme } = a;
  const { height: winH } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const onShare = useCallback(async () => {
    if (!item) return;
    try {
      await Share.share({
        message: `${item.name}\n${item.rakats || ''}\n\n${item.details || ''}\n\n${tL('Vakit', 'Time')}: ${item.vakit || '-'}\n\nHİLAL — ${tL('Namaz Rehberi', 'Prayer Guide')}`,
      });
    } catch {}
  }, [item]);

  if (!item) return null;

  const blocks = [
    { label: tL('Kılınışı', 'How to Pray'), text: item.details, icon: 'footsteps-outline' },
    { label: tL('Okunan Dualar', 'Recited Duas'), text: item.duas, icon: 'book-outline' },
    { label: tL('Vakit', 'Time'), text: item.vakit, icon: 'time-outline' },
  ].filter((b) => !!b.text);

  return (
    <Modal visible transparent animationType={a.reduceMotion ? 'none' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} accessibilityLabel={tL('Kapat', 'Close')} />
        <View
          style={[
            styles.sheet,
            { maxHeight: Math.min(winH * 0.88, winH - insets.top - 8), paddingBottom: Math.max(insets.bottom, 12), backgroundColor: theme.surface, borderColor: a.border, borderWidth: a.bw },
            softShadow(a, true),
          ]}
        >
          <View style={[styles.handle, { backgroundColor: a.border }]} />
          <View style={styles.sheetTop}>
            <View style={styles.flex1}>
              <Text style={[a.t(10, '800', a.pageAccent), styles.eyebrow]}>{tL('NAMAZ REHBERİ', 'PRAYER GUIDE')}</Text>
              <Text accessibilityRole="header" style={[a.t(19, '900'), { marginTop: 2 }]} numberOfLines={2}>{item.name}</Text>
              {item.rakats ? (
                <View style={[styles.progressPill, { backgroundColor: a.glow, alignSelf: 'flex-start', marginTop: 6, maxWidth: '100%' }]}>
                  <Text style={a.t(11.5, '800', a.pageAccent)} numberOfLines={2}>{item.rakats}</Text>
                </View>
              ) : null}
            </View>
            <IconButton name="share-social-outline" onPress={onShare} label={tL('Paylaş', 'Share')} />
            <IconButton name="close" onPress={onClose} label={tL('Kapat', 'Close')} />
          </View>

          <ScrollView style={styles.detailScroll} contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator>
            {blocks.length === 0 ? (
              <Text style={a.t(14, '500', a.dim)}>{tL('Bu namaz için ayrıntılı bilgi bulunamadı.', 'No detailed information found for this prayer.')}</Text>
            ) : blocks.map((b) => (
              <View key={b.label} style={[styles.detailBox, { backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.bw }]}>
                <View style={styles.detailLabelRow}>
                  <View style={[styles.detailIcon, { backgroundColor: a.glow }]}>
                    <Ionicons name={b.icon} size={a.fs(14)} color={a.pageAccent} />
                  </View>
                  <Text style={[a.t(11, '800', a.pageAccent), styles.eyebrow]}>{b.label.toUpperCase()}</Text>
                </View>
                <Text style={a.t(14.5, '500')}>{b.text}</Text>
              </View>
            ))}
            {item.steps ? (
              <ActionButton label={tL('Adım Adım Göster', 'Show Step by Step')} icon="play" onPress={() => onOpenSteps && onOpenSteps(item)} />
            ) : null}
            {item.quick ? (
              <ActionButton label={tL('Kılınışı Göster', 'Show How to Pray')} icon="footsteps-outline" onPress={() => onOpenKilinis && onOpenKilinis(item.quick)} secondary />
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});

/* ================================================================
   Genel bilgi — akordeon kartı
   ================================================================ */
const InfoCard = memo(function InfoCard({ data, isOpen, onToggle, onOpenSteps }) {
  const a = useA11y();
  const { theme } = a;
  const bullets = arr(data?.bullets);

  return (
    <Card>
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={`${data?.title} ${tL('bilgisi', 'info')}. ${isOpen ? tL('Açık, kapatmak için dokunun', 'Open, tap to close') : tL('Kapalı, açmak için dokunun', 'Closed, tap to open')}`}
        style={[styles.infoHead, { minHeight: a.minTouch }]}
      >
        <View style={[styles.infoIcon, { backgroundColor: a.glow, borderColor: a.border, borderWidth: a.highContrast ? 2 : 0 }]}>
          <Ionicons name={data?.icon || 'book-outline'} size={a.fs(20)} color={a.pageAccent} />
        </View>
        <View style={styles.flex1}>
          <Text style={a.t(15, '800')}>{data?.title}</Text>
          {!isOpen && bullets.length > 0 ? (
            <View style={[styles.sectionCount, { backgroundColor: a.glow, alignSelf: 'flex-start', marginTop: 4 }]}>
              <Text style={a.t(11, '700', a.pageAccent)}>{tL(`${bullets.length} madde`, `${bullets.length} items`)}</Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.roundChevron, { backgroundColor: a.glow }]}>
          <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={a.fs(16)} color={a.pageAccent} />
        </View>
      </TouchableOpacity>

      {data?.body ? (
        <Text style={[a.t(13.5, '500', a.dim), { marginTop: 8 }]} numberOfLines={isOpen ? undefined : 2}>
          {data.body}
        </Text>
      ) : null}

      {isOpen && bullets.length > 0 ? (
        <View style={styles.bullets}>
          {bullets.map((b, i) => (
            <View key={`${b.label}-${i}`} style={[styles.bulletRow, { backgroundColor: theme.surfaceElevated, borderColor: a.border, borderWidth: a.highContrast ? 1 : 0 }]}>
              <View style={[styles.badgeSm, { backgroundColor: a.pageAccent }]}>
                <Text style={a.t(11, '900', a.onPrimary)}>{i + 1}</Text>
              </View>
              <View style={styles.flex1}>
                <Text style={a.t(13.5, '800')}>{b.label}</Text>
                <Text style={[a.t(12.5, '500', a.dim), { marginTop: 1 }]}>{b.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {isOpen && data?.steps && onOpenSteps ? (
        <View style={{ marginTop: 12 }}>
          <ActionButton label={tL('Adım Adım Göster', 'Show Step by Step')} icon="play" onPress={() => onOpenSteps(data)} />
        </View>
      ) : null}
    </Card>
  );
});

/* ================================================================
   Karşılama kartı
   ================================================================ */
const BrandHeader = memo(function BrandHeader({ audience }) {
  const a = useA11y();
  const info = audience || AUDIENCE_PAGES[0];
  return (
    <View
      style={[
        styles.brand,
        { backgroundColor: a.glow, borderColor: a.highContrast ? a.pageAccent : `${a.pageAccent}45`, borderWidth: a.highContrast ? 2 : 1 },
        softShadow(a),
      ]}
    >
      <View style={[styles.brandDeco, { backgroundColor: a.pageAccent }]} />
      <View style={styles.brandText}>
        <View style={styles.brandEyebrowRow}>
          <Ionicons name={info.icon} size={a.fs(12)} color={a.pageAccent} />
          <Text style={[a.t(10.5, '800', a.pageAccent), styles.brandEyebrow]}>HİLAL · {upperLabel(tL(info.label, info.labelEn))}</Text>
        </View>
        <Text style={[a.t(20, '800'), styles.brandTitle]}>{tL(info.heroTitle, info.heroTitleEn)}</Text>
        <Text style={[a.t(12.5, '500', a.dim), styles.brandSub]}>{tL(info.heroDesc, info.heroDescEn)}</Text>
      </View>
      <View style={[styles.brandOrb, { backgroundColor: a.pageAccent }, softShadow(a)]}>
        <Ionicons name={info.icon} size={a.fs(26)} color={a.onPrimary} />
      </View>
    </View>
  );
});

/* ================================================================
   Ana ekran
   ================================================================ */
export default function NamazRehberiScreen({ onBack }) {
  const { language } = useTranslation();
  const PG = useMemo(
    () => ((language || 'tr') === 'en' ? PrayerGuideEN : PrayerGuideTR),
    [language],
  );
  const theme = useTheme();
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const reduceMotion = useAppStore((s) => s.reduceMotion) ?? false;
  const largeTouch = useAppStore((s) => s.largeTouchTargets) ?? false;
  const dyslexia = useAppStore((s) => s.dyslexiaFont) ?? false;
  const isSimpleMode = useAppStore((s) => s.isSimpleMode) ?? false;
  const readingScale = useAppStore((s) => s.readingFontScale) ?? 1;

  const [audience, setAudience] = useState('erkek');
  // Sayfa vurgusu uygulama temasıyla uyumludur; kişi seçimi yalnızca simge/etiketle ayrışır.
  const pageAccent = useMemo(
    () => (highContrast ? theme.text : theme.primary),
    [theme, highContrast],
  );

  const a11y = useMemo(() => {
    const base = buildA11y(theme, { highContrast, reduceMotion, largeTouch, dyslexia, readingScale });
    return {
      ...base,
      pageAccent,
      segmentAccent: highContrast ? theme.text : theme.primary,
      segmentAccentFor: () => (highContrast ? theme.text : theme.primary),
      onPrimary: readableOn(pageAccent),
      glow: highContrast ? theme.surfaceElevated : `${pageAccent}1F`,
    };
  }, [theme, highContrast, reduceMotion, largeTouch, dyslexia, readingScale, pageAccent]);

  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const isCompact = winW < 360;
  const isWide = winW >= 700;
  const pagePad = isCompact ? 14 : isWide ? 28 : 20;
  const contentMax = isWide ? 860 : 720;
  const quickTileWidth = isCompact ? '100%' : isWide ? '23%' : '48%';

  const statusBarStyle = highContrast || !theme.isLight ? 'light-content' : 'dark-content';

  const sections = useMemo(() => arr(PG.SECTIONS).filter((sec) => sec.id !== 'tesbihat'), [PG]);

  const [activeTab, setActiveTab] = useState(sections[0]?.id || 'bilgi');
  const [childGender, setChildGender] = useState('erkek_cocuk');
  const guideData = useMemo(() => PG.getGuideForAudience(audience), [audience, PG]);

  const [openInfoId, setOpenInfoId] = useState(guideData.GENERAL_INFO[0]?.id ?? null);
  const [prayerDetail, setPrayerDetail] = useState(null);
  const [guide, setGuide] = useState(null);
  const [lastBookmark, setLastBookmark] = useState(null);
  const [searchQuery, setSearchQuery] = useState(''); // filtreye uygulanan değer
  const [searchInput, setSearchInput] = useState(''); // anlık giriş (gecikmesiz)
  const [showFab, setShowFab] = useState(false);
  const [vakitId, setVakitId] = useState('sabah');
  const [bolumAdi, setBolumAdi] = useState('Farz');
  const [abdestSub, setAbdestSub] = useState('abdest');
  const [openFikihId, setOpenFikihId] = useState(null);
  const [openDuaId, setOpenDuaId] = useState(null);
  const [duaCat, setDuaCat] = useState('all');
  const [duaQuery, setDuaQuery] = useState('');
  const [duaInput, setDuaInput] = useState('');
  const [rehberSub, setRehberSub] = useState('dua');
  const [confirmModalData, setConfirmModalData] = useState(null);

  const scrollRef = useRef(null);
  const guideKey = useRef(0);

  const searchDebounceRef = useRef(null);

  const handleTabChange = useCallback((id) => {
    if (id === activeTab) return;
    hapticLight();
    // Bekleyen arama zamanlayıcısı yeni sekmeye eski kelimeyi taşımasın
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
    setActiveTab(id);
    setSearchQuery('');
    setSearchInput('');
    setDuaQuery('');
    setDuaInput('');
    try { scrollRef.current?.scrollTo({ y: 0, animated: false }); } catch {}
  }, [activeTab]);

  const handleVakitChange = useCallback((newVakitId) => {
    hapticLight();
    setVakitId(newVakitId);
    const vObj = pg().VAKITLER.find((v) => v.id === newVakitId);
    if (vObj && vObj.bolumler?.length > 0) {
      setBolumAdi(vObj.bolumler[0].ad);
    }
  }, []);

  // Sayfanın tamamı bu kitleye göre çalışır; kılınış/metodlar da `person` üzerinden beslenir.
  const person = audience === 'cocuk' ? childGender : audience;
  const audienceInfo = AUDIENCE_PAGES.find((a) => a.id === audience) || AUDIENCE_PAGES[0];

  const vakitObj = useMemo(() => PG.VAKITLER.find((v) => v.id === vakitId) || PG.VAKITLER[0], [vakitId, PG]);
  const rakatCount = useMemo(() => PG.getRakatCount(vakitId, bolumAdi), [vakitId, bolumAdi, PG]);
  const rakatStructure = useMemo(() => getRakatStructure(vakitId, bolumAdi, rakatCount), [vakitId, bolumAdi, rakatCount]);
  const kilinisSteps = useMemo(() => PG.buildPrayerSteps(person, vakitId, bolumAdi), [person, vakitId, bolumAdi, PG]);

  const handleAudienceChange = useCallback((id) => {
    if (id === audience) return;
    hapticLight();
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
    setSearchQuery('');
    setSearchInput('');
    setDuaQuery('');
    setDuaInput('');
    setAudience(id);
    setLastBookmark(null);
    setOpenFikihId(null);
    setOpenInfoId(pg().getGuideForAudience(id).GENERAL_INFO[0]?.id ?? null);
    setOpenDuaId(null);
    setRehberSub('dua');
    setActiveTab(sections[0]?.id || 'bilgi');
    try { scrollRef.current?.scrollTo({ y: 0, animated: false }); } catch {}
  }, [audience, sections]);

  const filteredCategories = useMemo(() => {
    const q = normalizeForSearch(searchQuery);
    const cats = arr(guideData.PRAYER_CATEGORIES);
    if (!q) return cats;
    return cats
      .map((cat) => ({
        ...cat,
        items: arr(cat.items).filter((it) =>
          normalizeForSearch(it.name).includes(q) ||
          normalizeForSearch(it.rakats).includes(q) ||
          normalizeForSearch(it.details).includes(q) ||
          normalizeForSearch(it.duas).includes(q) ||
          normalizeForSearch(it.vakit).includes(q)),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [searchQuery, guideData]);

  const openGuide = useCallback((payload) => {
    if (!payload || arr(payload.steps).length === 0) return;
    hapticLight();
    guideKey.current += 1;
    setGuide({ ...payload, key: guideKey.current });
  }, []);

  const handleProgressChange = useCallback((stepIdx, isCompleted) => {
    setGuide((cur) => {
      if (!cur) return cur;
      if (isCompleted) {
        setLastBookmark(null);
      } else if (stepIdx > 0) {
        setLastBookmark({
          title: cur.title,
          subtitle: tL(`Adım ${stepIdx + 1} / ${cur.steps.length} — ${cur.steps[stepIdx]?.title || ''}`, `Step ${stepIdx + 1} / ${cur.steps.length} — ${cur.steps[stepIdx]?.title || ''}`),
          payload: { ...cur, initialIndex: stepIdx },
        });
      }
      return cur;
    });
  }, []);

  const openKilinis = useCallback((initialIndex = 0) => {
    const tumKategoriler = KISILER_GRUP.flatMap((g) => g.secenekler);
    const secilenKisiObj = tumKategoriler.find((k) => k.id === person);
    const kisiLabel = secilenKisiObj ? tL(secilenKisiObj.label, secilenKisiObj.labelEn) : '';
    openGuide({
      title: tL(`${vakitObj.label} Namazı (${bolumAdi}) — ${kisiLabel}`, `${vakitObj.label} Prayer (${bolumAdi}) — ${kisiLabel}`),
      subtitle: tL(`${kilinisSteps.length} adımda kılınış`, `How to pray in ${kilinisSteps.length} steps`),
      steps: kilinisSteps,
      videoId: getCurrentLanguage() === 'en' ? null : (PRAYER_VIDEOS[person]?.[vakitId] || null),
      initialIndex,
    });
  }, [openGuide, person, vakitObj, bolumAdi, kilinisSteps, vakitId]);

  const handleOpenAlert = useCallback((videoId) => {
    setConfirmModalData({
      title: tL('Uygulamadan Ayrılıyorsunuz', 'You are leaving the app'),
      message: tL('Anlatım videosunu izlemek için YouTube uygulamasına veya tarayıcınıza yönlendirileceksiniz. Devam etmek istiyor musunuz?', 'You will be redirected to the YouTube app or your browser to watch the explanation video. Do you want to continue?'),
      onConfirm: () => {
        setConfirmModalData(null);
        Linking.openURL(`https://www.youtube.com/watch?v=${videoId}`).catch(() => {});
      },
    });
  }, []);

  const handleScroll = useCallback((e) => {
    const show = e.nativeEvent.contentOffset.y > 400;
    setShowFab((prev) => (prev === show ? prev : show));
  }, []);

  const scrollToTop = useCallback(() => {
    hapticLight();
    try { scrollRef.current?.scrollTo({ y: 0, animated: !reduceMotion }); } catch {}
  }, [reduceMotion]);

  const abdestTopic = useMemo(
    () => arr(guideData.ABDEST_TOPICS).find((t) => t.id === abdestSub) || guideData.ABDEST_TOPICS[0],
    [abdestSub, guideData],
  );

  const filteredDuas = useMemo(() => {
    const q = normalizeForSearch(duaQuery);
    return arr(guideData.DUAS).filter((d) =>
      (duaCat === 'all' || d.cat === duaCat) &&
      (!q ||
        normalizeForSearch(d.title).includes(q) ||
        normalizeForSearch(d.translit).includes(q) ||
        normalizeForSearch(d.meal).includes(q)));
  }, [duaCat, duaQuery, guideData]);

  // Kitleye özel sorular prayerGuide tarafında sıralanır; erkek sayfasında kadın soruları yoktur.
  const faqItems = guideData.FAQ;

  const openSteps = useCallback((title, steps, subtitle, extra = {}) => {
    openGuide({ title, subtitle: subtitle || tL(`${arr(steps).length} adım`, `${arr(steps).length} steps`), steps, videoId: null, initialIndex: 0, ...extra });
  }, [openGuide]);

  const jumpToKilinis = useCallback((q) => {
    if (!q) return;
    const v = pg().VAKITLER.find((x) => x.id === q.vakitId);
    if (!v) return;
    hapticLight();
    setPrayerDetail(null);
    setVakitId(v.id);
    setBolumAdi(q.bolum || (v.bolumler.find((b) => b.tur === 'farz') || v.bolumler[0]).ad);
    setActiveTab('kilinis');
    try { scrollRef.current?.scrollTo({ y: 0, animated: false }); } catch {}
  }, []);

  const shareDua = useCallback(async (d) => {
    try {
      await Share.share({ message: `${d.title}\n\n${d.arabic}\n\n${d.translit}\n\n${d.meal}\n\nHİLAL — ${tL('Namaz Rehberi', 'Prayer Guide')}` });
    } catch {}
  }, []);

  const toggleInfo = useCallback((id) => {
    hapticLight();
    setOpenInfoId((p) => (p === id ? null : id));
  }, []);

  /* Debounce'lu arama */
  const debouncedSetSearchQuery = useCallback((value) => {
    setSearchInput(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    if (!value) {
      setSearchQuery('');
      searchDebounceRef.current = null;
      return;
    }
    searchDebounceRef.current = setTimeout(() => setSearchQuery(value), 150);
  }, []);

  const debouncedSetDuaQuery = useCallback((value) => {
    setDuaInput(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    if (!value) {
      setDuaQuery('');
      searchDebounceRef.current = null;
      return;
    }
    searchDebounceRef.current = setTimeout(() => setDuaQuery(value), 150);
  }, []);

  useEffect(() => () => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
  }, []);

  const renderBilgi = () => (
    <>
      {lastBookmark ? (
        <HeroCard
          eyebrow={tL('KALDIĞIN YERDEN DEVAM ET', 'CONTINUE WHERE YOU LEFT OFF')}
          title={lastBookmark.title}
          desc={lastBookmark.subtitle}
          icon="arrow-forward"
          onPress={() => openGuide(lastBookmark.payload)}
        />
      ) : null}

      <SectionTitle icon="flash-outline">{tL('Hızlı Erişim', 'Quick Access')}</SectionTitle>
      <View style={styles.quickGrid}>
        {QUICK_TILES.map((q) => (
          <QuickTile
            key={q.id}
            label={tL(q.label, q.labelEn)}
            icon={q.icon}
            onPress={() => handleTabChange(q.id)}
            style={{ width: quickTileWidth }}
          />
        ))}
      </View>

      <SectionTitle icon="water-outline">{tL('Namaza Hazırlık', 'Preparing for Prayer')}</SectionTitle>
      {arr(guideData.GENERAL_INFO).map((item) => (
        <InfoCard
          key={item.id}
          data={item}
          isOpen={openInfoId === item.id}
          onToggle={() => toggleInfo(item.id)}
        />
      ))}
    </>
  );

  const renderAbdest = () => {
    const topic = abdestTopic;
    const steps = arr(topic.steps);
    return (
      <>
        <SegmentedControl
          options={arr(guideData.ABDEST_TOPICS).map((t) => ({ id: t.id, label: t.title, icon: t.icon }))}
          value={abdestSub}
          onChange={setAbdestSub}
          layout="scroll"
          accessibilityLabel={tL('Abdest konuları', 'Wudu topics')}
        />

        {steps.length > 0 ? (
          <HeroCard
            eyebrow={tL('ADIM ADIM REHBER', 'STEP-BY-STEP GUIDE')}
            title={topic.heroTitle}
            desc={tL(`${steps.length} adım — dokun ve başla`, `${steps.length} steps — tap to start`)}
            onPress={() => openSteps(topic.heroTitle, steps, tL(`${steps.length} adımda ${lowerLabel(topic.title)}`, `${lowerLabel(topic.title)} in ${steps.length} steps`))}
          />
        ) : null}

        {arr(topic.info).map((item) => (
          <InfoCard key={item.id} data={item} isOpen={openInfoId === item.id} onToggle={() => toggleInfo(item.id)} />
        ))}

        {steps.length > 0 ? (
          <>
            {!isSimpleMode ? <SectionTitle rightLabel={tL(`${steps.length} adım`, `${steps.length} steps`)}>{tL('Adımlar', 'Steps')}</SectionTitle> : null}
            {steps.map((st, i) => (
              <StepRow
                key={st.step}
                st={st}
                onPress={() => openGuide({ title: topic.heroTitle, subtitle: tL(`${steps.length} adım`, `${steps.length} steps`), steps, videoId: null, initialIndex: i })}
              />
            ))}
          </>
        ) : null}
      </>
    );
  };

  const renderKilinis = () => {
    const tumKategoriler = KISILER_GRUP.flatMap((g) => g.secenekler);
    const secilenKisiObj = tumKategoriler.find((k) => k.id === person);
    const kisiLabel = secilenKisiObj ? tL(secilenKisiObj.label, secilenKisiObj.labelEn) : '';
    const videosEnabled = getCurrentLanguage() !== 'en';
    const hasVideo = videosEnabled && !!PRAYER_VIDEOS[person]?.[vakitId];

    return (
      <>
        <Card style={styles.pickerCard}>
          {audience === 'cocuk' ? (
            <>
              <Text style={[a11y.t(11, '800', a11y.muted), styles.pickerLabel, { marginTop: 12 }]}>{tL('ÇOCUK SEÇİMİ', 'CHILD SELECTION')}</Text>
              <SegmentedControl
                options={(KISILER_GRUP.find((g) => g.grupKey === 'cocuk')?.secenekler || []).map((item) => ({ id: item.id, label: tL(item.label, item.labelEn) }))}
                value={childGender}
                onChange={setChildGender}
                accessibilityLabel={tL('Çocuk seçimi', 'Child selection')}
              />
            </>
          ) : null}

          <Text style={[a11y.t(12, '800', a11y.muted), styles.pickerLabel, { marginTop: 14 }]}>{tL('NAMAZ VAKTİ', 'PRAYER TIME')}</Text>
          <SegmentedControl
            options={pg().VAKITLER.map((v) => ({ id: v.id, label: v.label }))}
            value={vakitId}
            onChange={handleVakitChange}
            layout="scroll"
            haptic={false}
            accessibilityLabel={tL('Namaz vakti', 'Prayer time')}
          />

          {vakitObj.bolumler && vakitObj.bolumler.length > 1 ? (
            <>
              <Text style={[a11y.t(12, '800', a11y.muted), styles.pickerLabel, { marginTop: 14 }]}>{tL('KILINACAK BÖLÜM', 'SECTION TO PRAY')}</Text>
              <SegmentedControl
                options={vakitObj.bolumler.map((bolum) => ({ id: bolum.ad, label: `${bolum.ad} (${bolum.rakat})` }))}
                value={bolumAdi}
                onChange={setBolumAdi}
                layout="scroll"
                accessibilityLabel={tL('Kılınacak bölüm', 'Section to pray')}
              />
            </>
          ) : null}

          <View style={[styles.rekapBox, { backgroundColor: a11y.glow, borderColor: a11y.pageAccent, borderWidth: a11y.bw }]}>
            <View style={styles.rekapHeader}>
              <Ionicons name="checkmark-circle" size={a11y.fs(15)} color={a11y.pageAccent} />
              <Text style={[a11y.t(10.5, '800', a11y.pageAccent), styles.eyebrow]}>{tL('SEÇİM ÖZETİ', 'SELECTION SUMMARY')}</Text>
            </View>
            <View style={styles.rekapRow}>
              <View style={styles.flex1}>
                <Text style={[a11y.t(11, '700', a11y.muted), { textTransform: 'uppercase' }]}>{tL('Seçili Kişi', 'Selected Person')}</Text>
                <Text style={a11y.t(14, '800', a11y.pageAccent)}>{kisiLabel}</Text>
              </View>
              <View style={styles.flex1}>
                <Text style={[a11y.t(11, '700', a11y.muted), { textTransform: 'uppercase' }]}>{tL('Vakit', 'Time')}</Text>
                <Text style={a11y.t(14, '800', a11y.pageAccent)}>{vakitObj.label}</Text>
              </View>
              <View style={styles.flex1}>
                <Text style={[a11y.t(11, '700', a11y.muted), { textTransform: 'uppercase' }]}>{tL('Rekât', 'Rakats')}</Text>
                <Text style={a11y.t(14, '800', a11y.pageAccent)}>{rakatCount}</Text>
              </View>
            </View>
            <View style={[styles.rekapDivider, { backgroundColor: a11y.border, opacity: 0.35 }]} />
            <View style={styles.rekapRow}>
              <View style={styles.flex1}>
                <Text style={[a11y.t(11, '700', a11y.muted), { textTransform: 'uppercase' }]}>{tL('Bölüm', 'Section')}</Text>
                <Text style={a11y.t(14, '800', a11y.pageAccent)}>{bolumAdi}</Text>
              </View>
              <View style={styles.flex1}>
                <Text style={[a11y.t(11, '700', a11y.muted), { textTransform: 'uppercase' }]}>{tL('Adım', 'Step')}</Text>
                <Text style={a11y.t(14, '800', a11y.pageAccent)}>{kilinisSteps.length}</Text>
              </View>
              {videosEnabled ? (
                <View style={styles.flex1}>
                  <Text style={[a11y.t(11, '700', a11y.muted), { textTransform: 'uppercase' }]}>Video</Text>
                  <Text style={a11y.t(14, '800', a11y.pageAccent)}>{hasVideo ? tL('Var', 'Yes') : tL('Yok', 'No')}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </Card>

        <HeroCard
          eyebrow={`${upperLabel(vakitObj.label)} · ${upperLabel(bolumAdi)}`}
          title={tL(`${kisiLabel} Kılınışı`, `How to Pray: ${kisiLabel}`)}
          desc={tL(`${rakatCount} rekât · ${kilinisSteps.length} adım${hasVideo ? ' · video mevcut' : ''}`, `${rakatCount} rakats · ${kilinisSteps.length} steps${hasVideo ? ' · video available' : ''}`)}
          onPress={() => openKilinis(0)}
        />

        {!isSimpleMode ? <RakatSummaryStrip structure={rakatStructure} /> : null}

        {kilinisSteps.map((st, i) => (
          <React.Fragment key={st.step}>
            {i === 0 || kilinisSteps[i - 1].group !== st.group ? (
              <SectionTitle>{st.group}</SectionTitle>
            ) : null}
            <StepRow st={st} onPress={() => openKilinis(i)} />
          </React.Fragment>
        ))}
      </>
    );
  };

  const renderNamazlar = () => (
    <>
      <SearchBar
        value={searchInput}
        onChangeText={debouncedSetSearchQuery}
        placeholder={tL('Namaz ara (ör. vitir, 2 rekât)', 'Search prayers (e.g. witr, 2 rakats)')}
        label={tL('Namaz ara', 'Search prayers')}
      />

      {searchQuery ? (
        <View style={[styles.resultCount, { backgroundColor: theme.surfaceElevated, borderColor: a11y.border, borderWidth: a11y.bw }]}>
          <Text accessibilityLiveRegion="polite" style={a11y.t(11.5, '700', a11y.muted)}>
            {resultLabel(filteredCategories.reduce((n, c) => n + arr(c.items).length, 0))}
          </Text>
        </View>
      ) : null}

      {filteredCategories.length === 0 ? (
        <EmptyState
          theme={a11y.theme}
          highContrast={highContrast}
          fontScale={readingScale}
          accent={a11y.pageAccent}
          compact
          icon="search-outline"
          title={tL('Eşleşen namaz bulunamadı', 'No matching prayers found')}
          subtitle={tL(`"${searchQuery}" ile ilgili sonuç yok. Başka bir kelime deneyin.`, `No results for "${searchQuery}". Try another word.`)}
        />
      ) : filteredCategories.map((cat) => (
        <View key={cat.title} style={styles.catBlock}>
          <View style={[styles.catHead, { backgroundColor: a11y.glow }]}>
            <View style={[styles.catIcon, { backgroundColor: a11y.pageAccent }]}>
              <Ionicons name={cat.icon || CATEGORY_ICONS[cat.title] || 'book-outline'} size={a11y.fs(16)} color={a11y.onPrimary} />
            </View>
            <Text accessibilityRole="header" style={[a11y.t(15.5, '900'), styles.catTitle]}>{cat.title}</Text>
            <View style={[styles.sectionCount, { backgroundColor: theme.surface }]}>
              <Text style={a11y.t(10.5, '800', a11y.muted)}>{arr(cat.items).length}</Text>
            </View>
          </View>
          {cat.description && !isSimpleMode ? (
            <Text style={[a11y.t(12.5, '500', a11y.dim), styles.catDesc]}>{cat.description}</Text>
          ) : null}
          {arr(cat.items).map((item) => {
            const badge = rekatLabel(item.rakats);
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => { hapticLight(); setPrayerDetail(item); }}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}. ${item.rakats || ''}`}
                accessibilityHint={tL('Ayrıntıları görmek için dokunun', 'Tap to see details')}
                style={[styles.prayerRow, { minHeight: a11y.minTouch + 12, backgroundColor: theme.surface, borderColor: a11y.border, borderWidth: a11y.bw }, softShadow(a11y)]}
              >
                <View style={styles.flex1NoMin}>
                  <View style={styles.prayerNameRow}>
                    <Text style={[a11y.t(15, '800', a11y.pageAccent), styles.prayerName]} numberOfLines={2}>{item.name}</Text>
                    {badge ? (
                      <View style={[styles.rakatBadge, { backgroundColor: a11y.glow, borderColor: a11y.border, borderWidth: a11y.bw }]}>
                        <Text style={a11y.t(11, '800', a11y.pageAccent)} numberOfLines={1}>{badge}</Text>
                      </View>
                    ) : null}
                  </View>
                  {item.rakats ? (
                    <Text style={[a11y.t(12, '500', a11y.dim), styles.prayerSub]} numberOfLines={2}>{item.rakats}</Text>
                  ) : null}
                  {item.vakit ? (
                    <Text style={[a11y.t(11.5, '500', a11y.muted), styles.prayerSub]} numberOfLines={1}>{item.vakit}</Text>
                  ) : null}
                </View>
                <View style={[styles.roundChevron, { backgroundColor: a11y.glow }]}>
                  <Ionicons name="chevron-forward" size={a11y.fs(15)} color={a11y.pageAccent} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </>
  );

  const renderBozanlar = () => (
    <>
      <View style={[styles.warning, { backgroundColor: highContrast ? theme.surface : `${a11y.danger}18`, borderColor: a11y.danger, borderWidth: a11y.bw }]}>
        <Ionicons name="warning" size={a11y.fs(22)} color={a11y.danger} />
        <Text style={[a11y.t(13, '600'), styles.flex1]}>
          {tL('Aşağıdaki durumlardan biri gerçekleştiğinde namaz bozulur ve yeniden kılınması gerekir.', 'If any of the following happens, the prayer is invalidated and must be performed again.')}
        </Text>
      </View>
      {arr(guideData.BREAKING_REASONS).map((r, i) => (
        <Card key={`${r.title}-${i}`} style={styles.reasonCard}>
          <Ionicons name="close-circle" size={a11y.fs(22)} color={a11y.danger} style={styles.reasonIcon} />
          <View style={styles.flex1}>
            <Text style={a11y.t(14.5, '800')}>{r.title}</Text>
            <Text style={[a11y.t(13, '500', a11y.dim), { marginTop: 2 }]}>{r.desc}</Text>
          </View>
        </Card>
      ))}
    </>
  );

  const renderDualar = () => (
    <>
      <SearchBar
        value={duaInput}
        onChangeText={debouncedSetDuaQuery}
        placeholder={tL('Dua veya sure ara (ör. ihlas, kunut)', 'Search duas or surahs (e.g. ihlas, qunut)')}
        label={tL('Dua veya sure ara', 'Search duas or surahs')}
      />

      {duaQuery ? (
        <View style={[styles.resultCount, { backgroundColor: theme.surfaceElevated, borderColor: a11y.border, borderWidth: a11y.bw }]}>
          <Text accessibilityLiveRegion="polite" style={a11y.t(11.5, '700', a11y.muted)}>
            {resultLabel(filteredDuas.length)}
          </Text>
        </View>
      ) : null}

      <SegmentedControl
        options={[
          { id: 'all', label: tL('Tümü', 'All') },
          ...pg().DUA_CATEGORIES.map((c) => ({ id: c.id, label: c.title })),
        ]}
        value={duaCat}
        onChange={setDuaCat}
        layout="scroll"
        accessibilityLabel={tL('Dua kategorileri', 'Dua categories')}
      />

      {filteredDuas.length === 0 ? (
        <EmptyState
          theme={a11y.theme}
          highContrast={highContrast}
          fontScale={readingScale}
          accent={a11y.pageAccent}
          compact
          icon="search-outline"
          title={tL('Eşleşen dua bulunamadı', 'No matching duas found')}
          subtitle={tL(`"${duaQuery}" ile ilgili sonuç yok.`, `No results for "${duaQuery}".`)}
        />
      ) : filteredDuas.map((d) => (
        <DuaCard
          key={d.id}
          dua={d}
          isOpen={openDuaId === d.id}
          onToggle={() => { hapticLight(); setOpenDuaId((p) => (p === d.id ? null : d.id)); }}
          onShare={() => shareDua(d)}
        />
      ))}
    </>
  );

  const renderFikih = () => (
    <>
      <View style={[styles.warning, { backgroundColor: theme.surfaceElevated, borderColor: a11y.border, borderWidth: a11y.bw }]}>
        <Ionicons name="information-circle" size={a11y.fs(22)} color={a11y.pageAccent} />
        <Text style={[a11y.t(12.5, '600', a11y.dim), styles.flex1]}>{pg().FIKIH_NOTE}</Text>
      </View>

      <View style={[styles.pageNote, { backgroundColor: a11y.glow, borderColor: pageAccent, borderWidth: a11y.bw }]}>
        <Ionicons name={audienceInfo.icon} size={a11y.fs(16)} color={pageAccent} />
        <Text style={[a11y.t(12, '600', a11y.dim), styles.flex1]}>{tL(AUDIENCE_FIKIH_NOTE[audience], AUDIENCE_FIKIH_NOTE_EN[audience])}</Text>
      </View>

      {arr(guideData.FIKIH_TOPICS).map((item) => (
        <InfoCard
          key={item.id}
          data={item}
          isOpen={openFikihId === item.id}
          onToggle={() => { hapticLight(); setOpenFikihId((p) => (p === item.id ? null : item.id)); }}
          onOpenSteps={(d) => openSteps(d.stepsTitle || d.title, d.steps)}
        />
      ))}

      <SectionTitle icon="help-circle-outline">{tL('Sık Sorulan Sorular', 'Frequently Asked Questions')}</SectionTitle>
      {faqItems.map((item) => (
        <InfoCard
          key={item.id}
          data={item}
          isOpen={openFikihId === item.id}
          onToggle={() => { hapticLight(); setOpenFikihId((p) => (p === item.id ? null : item.id)); }}
        />
      ))}
    </>
  );

  const content = {
    bilgi: () => (
      <>
        {renderBilgi()}
        <SectionTitle icon="water-outline">{tL('Abdest & Gusül', 'Wudu & Ghusl')}</SectionTitle>
        {renderAbdest()}
      </>
    ),
    kilinis: renderKilinis,
    namazlar: () => (
      <>
        {renderNamazlar()}
        <SectionTitle icon="alert-circle-outline">{tL('Namazı Bozanlar', 'Invalidators of Prayer')}</SectionTitle>
        {renderBozanlar()}
      </>
    ),
    rehber: () => (
      <>
        <SegmentedControl
          options={[
            { id: 'dua', label: tL('Dualar', 'Duas') },
            { id: 'fikih', label: tL('Fıkıh & SSS', 'Fiqh & FAQ') },
          ]}
          value={rehberSub}
          onChange={setRehberSub}
          accessibilityLabel={tL('Bilgi bölümü', 'Information section')}
        />
        {rehberSub === 'fikih' ? (
          <>
            <SectionTitle icon="school-outline">{tL('Fıkıh Köşesi', 'Fiqh Corner')}</SectionTitle>
            {renderFikih()}
          </>
        ) : (
          <>
            <SectionTitle icon="book-outline">{tL('Dua & Sure', 'Duas & Surahs')}</SectionTitle>
            {renderDualar()}
          </>
        )}
      </>
    ),
  }[activeTab];

  return (
    <A11yContext.Provider value={a11y}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
        <StatusBar barStyle={statusBarStyle} />

        <View style={[styles.header, { paddingHorizontal: pagePad }]}>
          {onBack ? (
            <IconButton name="arrow-back" onPress={onBack} label={tL('Geri', 'Back')} />
          ) : (
            <View style={{ width: a11y.minTouch }} />
          )}
          <View style={styles.headerTitleWrap}>
            <Text style={[a11y.t(9.5, '800', pageAccent), styles.headerEyebrow]}>
              HİLAL · {upperLabel(tL(audienceInfo.label, audienceInfo.labelEn))}
            </Text>
            <Text accessibilityRole="header" style={[a11y.t(19, '900'), styles.headerTitle]} numberOfLines={1}>
              {tL('Namaz Rehberi', 'Prayer Guide')}
            </Text>
          </View>
          <View
            style={[
              styles.headerMark,
              { width: a11y.minTouch, height: a11y.minTouch, borderRadius: a11y.minTouch / 2, backgroundColor: `${pageAccent}1F`, marginRight: 6 },
            ]}
          >
            <Ionicons name={audienceInfo.icon} size={a11y.fs(18)} color={pageAccent} />
          </View>
        </View>

        <View style={[styles.audienceSwitchWrap, { paddingHorizontal: pagePad }]}>
          <View style={{ width: '100%', maxWidth: contentMax, alignSelf: 'center' }}>
            <SegmentedControl
              options={AUDIENCE_PAGES.map((item) => ({ id: item.id, label: tL(item.label, item.labelEn), icon: item.icon }))}
              value={audience}
              onChange={handleAudienceChange}
              accentFor={(opt) => a11y.segmentAccentFor(opt.id)}
              haptic={false}
              accessibilityLabel={tL('Kitle seçimi', 'Audience selection')}
            />
          </View>
        </View>

        <View style={[styles.tabsWrap, { paddingHorizontal: pagePad }]}>
          <View style={{ width: '100%', maxWidth: contentMax, alignSelf: 'center' }}>
            <SegmentedControl
              options={sections.map((sec) => ({ id: sec.id, label: sec.title }))}
              value={activeTab}
              onChange={handleTabChange}
              haptic={false}
              accessibilityLabel={tL('Bölümler', 'Sections')}
            />
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.flex1}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: pagePad,
              paddingBottom: Math.max(insets.bottom, 12) + 40,
              width: '100%',
              maxWidth: contentMax,
              alignSelf: 'center',
            },
          ]}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={64}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.stack}>
            {activeTab === 'bilgi' ? <BrandHeader audience={audienceInfo} /> : null}
            {content ? content() : null}
          </View>
        </ScrollView>

        {showFab ? (
          <TouchableOpacity
            onPress={scrollToTop}
            accessibilityRole="button"
            accessibilityLabel={tL('Yukarı çık', 'Scroll to top')}
            style={[
              styles.fab,
              { bottom: Math.max(insets.bottom, 12) + 16, width: a11y.minTouch + 6, height: a11y.minTouch + 6, borderRadius: (a11y.minTouch + 6) / 2, backgroundColor: a11y.pageAccent, borderColor: highContrast ? theme.text : 'transparent', borderWidth: highContrast ? 2 : 0 },
            ]}
          >
            <Ionicons name="arrow-up" size={a11y.fs(22)} color={a11y.onPrimary} />
          </TouchableOpacity>
        ) : null}

        {guide ? (
          <StepModal
            key={guide.key}
            guide={guide}
            onClose={() => setGuide(null)}
            onProgressChange={handleProgressChange}
            onOpenAlert={handleOpenAlert}
          />
        ) : null}

        {prayerDetail ? (
          <PrayerDetailModal
            item={prayerDetail}
            onClose={() => setPrayerDetail(null)}
            onOpenSteps={(it) => { setPrayerDetail(null); openSteps(it.stepsTitle || it.name, it.steps); }}
            onOpenKilinis={jumpToKilinis}
          />
        ) : null}

        <CustomConfirmModal
          visible={!!confirmModalData}
          title={confirmModalData?.title}
          message={confirmModalData?.message}
          onConfirm={confirmModalData?.onConfirm}
          onCancel={() => setConfirmModalData(null)}
        />
      </SafeAreaView>
    </A11yContext.Provider>
  );
}

/* ================================================================
   Stiller
   ================================================================ */
const styles = StyleSheet.create({
  container: { flex: 1 },
  flex1: { flex: 1 },
  flex1NoMin: { flex: 1, minWidth: 0 },
  stack: { gap: 12 },

  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 10, paddingBottom: 14, gap: 10 },
  headerTitleWrap: { flex: 1, alignItems: 'center' },
  headerEyebrow: { letterSpacing: 1.4, marginBottom: 1 },
  headerTitle: { textAlign: 'center' },
  headerMark: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  iconBtn: { borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },

  tabsWrap: { marginBottom: 14, alignItems: 'center' },
  // Tek segmented control standardı — tüm sekme/filtre/kategori geçişleri
  segmentTrack: { width: '100%', borderRadius: 999, padding: 3, overflow: 'hidden' },
  segmentRow: { flexDirection: 'row', alignItems: 'stretch', gap: 3 },
  segmentScrollContent: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 2, flexGrow: 0 },
  segment: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 999, overflow: 'hidden' },
  segmentEqual: { flex: 1, minWidth: 0, paddingHorizontal: 4 },
  segmentLabel: { flexShrink: 1 },
  segmentHover: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 999 },

  pickerCard: { padding: 14 },
  audienceSwitchWrap: { marginBottom: 10, alignItems: 'center' },
  pageNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 20 },
  pickerLabel: { marginBottom: 8, letterSpacing: 0.6 },

  scrollContent: { paddingTop: 6 },

  card: { borderRadius: 24, padding: 16 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 2, marginTop: 14, marginBottom: 4 },
  sectionTitle: { flexShrink: 1 },
  sectionIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionCount: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },

  brand: { borderRadius: 26, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden' },
  brandDeco: { position: 'absolute', width: 130, height: 130, borderRadius: 65, top: -70, right: -40, opacity: 0.08 },
  brandText: { flex: 1, minWidth: 0 },
  brandEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  brandEyebrow: { letterSpacing: 1.4 },
  brandTitle: { lineHeight: undefined },
  brandSub: { marginTop: 10, lineHeight: 20 },
  brandOrb: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },

  infoHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  bullets: { marginTop: 12, gap: 8 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 10, borderRadius: 12 },
  badgeSm: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },

  rakatCard: { padding: 14 },
  rakatRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 },

  hero: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingLeft: 18, borderRadius: 22, gap: 12, overflow: 'hidden' },
  heroAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  playBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },

  stepRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, gap: 12 },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },

  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  searchIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  searchInput: { flex: 1, paddingVertical: 8 },
  resultCount: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  roundChevron: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { letterSpacing: 1.1, textTransform: 'uppercase' },
  catBlock: { gap: 8, marginTop: 4 },
  catHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 14 },
  catIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  catTitle: { flexShrink: 1 },
  catDesc: { marginLeft: 40, marginBottom: 2, lineHeight: 17 },
  prayerRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, gap: 10 },
  prayerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  prayerName: { flexShrink: 1 },
  prayerSub: { marginTop: 3, lineHeight: 17 },
  rakatBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, flexShrink: 0 },

  warning: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 22 },
  reasonCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  reasonIcon: { marginTop: 1 },

  fab: { position: 'absolute', right: 20, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { width: '100%', alignSelf: 'center', maxWidth: 720, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 18, paddingTop: 10 },
  handle: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 10 },
  sheetTop: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },

  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  progressPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  track: { flex: 1, borderRadius: 999, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 999 },
  groupPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 10 },
  sheetScroll: { paddingVertical: 10, flexGrow: 1 },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  dot: { height: 7, borderRadius: 4 },
  fontBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, marginBottom: 8, gap: 8 },
  fontLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fontCtl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fontBtn: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  fontPct: { minWidth: 44, textAlign: 'center' },
  navRow: { flexDirection: 'row', gap: 10 },
  navBtn: { flex: 1, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 8 },

  videoWrap: { marginBottom: 14 },
  videoButtonCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16 },
  youtubeIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,0,0,0.1)', alignItems: 'center', justifyContent: 'center' },

  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  confirmCard: { width: '100%', maxWidth: 380, borderRadius: 24, padding: 22, alignItems: 'center' },
  confirmIconWrap: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  confirmBtnRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 4 },
  confirmBtn: { flex: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },

  detailScroll: { flexShrink: 1 },
  detailContent: { paddingVertical: 8, gap: 12 },
  detailBox: { borderRadius: 18, padding: 14, gap: 8 },
  detailLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailIcon: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },

  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingHorizontal: 14 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickTile: { borderRadius: 22, padding: 16, gap: 16, justifyContent: 'space-between' },
  tileIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  tileBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  titleBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  duaStack: { marginTop: 14, gap: 10 },
  duaBox: { borderRadius: 14, padding: 14 },
  duaHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2, paddingHorizontal: 6 },
  arabic: { textAlign: 'right', writingDirection: 'rtl', marginTop: 10 },
  translit: { marginTop: 10, fontStyle: 'italic' },
  meal: { marginTop: 8 },

  rekapBox: { marginTop: 14, borderRadius: 18, padding: 14, gap: 10 },
  rekapHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  rekapRow: { flexDirection: 'row', gap: 8 },
  rekapDivider: { height: StyleSheet.hairlineWidth },
});
