// src/screens/EsmaulHusnaScreen.js
//
// Hilal — Esmaül Hüsna ekranı
// Tasarım dili: İslami kitap sanatları ve tezhip estetiğinden esinlenen
// geometrik çerçeveler, yıldız vinyetleri, madalyon rozetler ve 3 farklı görüntüleme biçimi
// (Liste, Izgara, Tam Sayfa Levha). Tüm ekran boyutları ve yönelimlerle tam uyumlu.

import React, {
  useState, useMemo, useCallback, memo, useEffect, useRef,
} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Pressable,
  StatusBar,
  Platform,
  Modal,
  ScrollView,
  Share,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { AppText as Text } from '../components/AppText';
import { PressableScale } from '../components/PressableScale';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore, useTheme } from '../store/useAppStore';
import { ESMA_TR_ISIMLER, ESMA_TR_ANLAMLAR, ESMA_ARAPCALAR, ESMA_EN_ISIMLER, ESMA_EN_ANLAMLAR } from '../data/vakitContent';
import { tL } from '../i18n/TranslationContext';

/* ================================================================
   Opsiyonel modüller
   ================================================================ */
let Haptics = null;
try { Haptics = require('expo-haptics'); } catch {}
let Clipboard = null;
try { Clipboard = require('expo-clipboard'); } catch {}

const IS_WEB = Platform.OS === 'web';
const USE_NATIVE = !IS_WEB;

const haptic = (style = 'light') => {
  try {
    if (useAppStore.getState().globalHaptic === false) return;
    if (!Haptics || typeof Haptics.impactAsync !== 'function') return;
    const map = Haptics.ImpactFeedbackStyle ?? {};
    const arg = style === 'medium' ? map.Medium : style === 'heavy' ? map.Heavy : map.Light;
    if (arg === undefined) Haptics.impactAsync(); else Haptics.impactAsync(arg);
  } catch {}
};

const hapticSuccess = () => {
  try {
    if (useAppStore.getState().globalHaptic === false) return;
    if (!Haptics || typeof Haptics.notificationAsync !== 'function') return;
    const types = Haptics.NotificationFeedbackType ?? {};
    if (types.Success === undefined) Haptics.notificationAsync();
    else Haptics.notificationAsync(types.Success);
  } catch {}
};

/* ================================================================
   Renk ve gölge yardımcıları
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

const SHADOW_CARD = Platform.select({
  web: { boxShadow: '0 4px 16px rgba(0,0,0,0.06)' },
  default: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
});

/* ================================================================
   Responsive Düzen Kancası (Tüm Ekran Boyutları İçin)
   ================================================================ */
function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  return useMemo(() => {
    const isNarrow = width < 365;
    const isTablet = width >= 720;
    const isWide = width >= 1024;
    const isLandscape = width > height;
    const isShort = height < 640;

    const maxShellWidth = isWide ? 1040 : isTablet ? 860 : 760;
    const shellWidth = Math.min(width, maxShellWidth);
    const sidePadding = isTablet ? 28 : isNarrow ? 14 : 20;
    const gridGap = isTablet ? 14 : isNarrow ? 10 : 12;

    let numColumns = 2;
    if (shellWidth >= 920) numColumns = 4;
    else if (shellWidth >= 600) numColumns = 3;

    const innerWidth = Math.max(240, shellWidth - sidePadding * 2);
    const gridItemWidth = Math.floor((innerWidth - gridGap * (numColumns - 1)) / numColumns);

    const screenFactor = isTablet ? 1.06 : isNarrow ? 0.94 : 1.0;

    return {
      width,
      height,
      shellWidth,
      maxShellWidth,
      innerWidth,
      sidePadding,
      gridGap,
      numColumns,
      gridItemWidth,
      isNarrow,
      isTablet,
      isWide,
      isLandscape,
      isShort,
      screenFactor,
    };
  }, [width, height]);
}

/* ================================================================
   Veri ve Sabitler
   ================================================================ */
const FULL_ESMA_LIST = Array.from({ length: 99 }, (_, i) => {
  const index = i + 1;
  return {
    id: index,
    name: ESMA_TR_ISIMLER[index] || '',
    nameEn: ESMA_EN_ISIMLER[index] || ESMA_TR_ISIMLER[index] || '',
    meaning: ESMA_TR_ANLAMLAR[index] || '',
    meaningEn: ESMA_EN_ANLAMLAR[index] || ESMA_TR_ANLAMLAR[index] || '',
    arabic: ESMA_ARAPCALAR?.[index] || '',
  };
});

const MIN_FONT_SCALE = 0.85;
const MAX_FONT_SCALE = 2.2;
const FONT_STEP = 0.15;

// Klasik tezhip / pirinç varak tonu (vurgu renginden bağımsız sıcak süsleme rengi)
const ORNAMENT_GOLD_LIGHT = '#B8892E';
const ORNAMENT_GOLD_DARK = '#DFB65D';

const VIEW_MODES = [
  { key: 'list', label: 'Liste', labelEn: 'List', icon: 'reorder-three-outline' },
  { key: 'grid', label: 'Izgara', labelEn: 'Grid', icon: 'grid-outline' },
  { key: 'page', label: 'Sayfa', labelEn: 'Page', icon: 'book-outline' },
];

/* ================================================================
   Geometrik Süsleme Bileşenleri
   ================================================================ */
const ArabesqueDivider = memo(function ArabesqueDivider({ color, compact = false }) {
  return (
    <View style={[styles.ornamentRow, compact && { marginVertical: 8 }]} pointerEvents="none">
      <View style={[styles.ornamentLine, { backgroundColor: alpha(color, 0.28) }]} />
      <View style={[styles.ornamentDiamondSmall, { borderColor: alpha(color, 0.55) }]} />
      <MaterialCommunityIcons
        name="star-four-points"
        size={compact ? 12 : 15}
        color={color}
      />
      <View style={[styles.ornamentDiamondSmall, { borderColor: alpha(color, 0.55) }]} />
      <View style={[styles.ornamentLine, { backgroundColor: alpha(color, 0.28) }]} />
    </View>
  );
});

const CornerFiligree = memo(function CornerFiligree({ color, size = 14, offset = 7 }) {
  const borderStyle = { borderColor: alpha(color, 0.45), width: size, height: size };
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.cornerBase, { top: offset, left: offset, borderTopWidth: 1.5, borderLeftWidth: 1.5, borderTopLeftRadius: 6 }, borderStyle]} />
      <View style={[styles.cornerBase, { top: offset, right: offset, borderTopWidth: 1.5, borderRightWidth: 1.5, borderTopRightRadius: 6 }, borderStyle]} />
      <View style={[styles.cornerBase, { bottom: offset, left: offset, borderBottomWidth: 1.5, borderLeftWidth: 1.5, borderBottomLeftRadius: 6 }, borderStyle]} />
      <View style={[styles.cornerBase, { bottom: offset, right: offset, borderBottomWidth: 1.5, borderRightWidth: 1.5, borderBottomRightRadius: 6 }, borderStyle]} />
    </View>
  );
});

/* ================================================================
   1. Görüntüleme Biçimi: EsmaCard (Liste Kartı)
   ================================================================ */
const EsmaCard = memo(function EsmaCard({
  item, theme, onSelect, highContrast, fontScale, reduceMotion, showArabic, largeTouchTargets, isLight, isNarrow,
}) {
  const ornamentColor = highContrast
    ? theme.text
    : (isLight ? ORNAMENT_GOLD_LIGHT : ORNAMENT_GOLD_DARK);

  const badgeSize = Math.round((largeTouchTargets ? 52 : isNarrow ? 42 : 46) * Math.min(fontScale, 1.15));
  const innerSize = badgeSize - 8;

  const cardSurface = highContrast
    ? theme.surface
    : mix(theme.surface, ornamentColor, isLight ? 0.035 : 0.05);

  const cardBorder = highContrast
    ? theme.text
    : mix(theme.border, ornamentColor, isLight ? 0.28 : 0.32);

  return (
    <PressableScale
      onPress={() => onSelect(item)}
      label={`${item.id}. ${tL(item.name, item.nameEn)}. ${tL(item.meaning, item.meaningEn)}`}
      reduceMotion={reduceMotion}
      style={[
        styles.card,
        {
          backgroundColor: cardSurface,
          borderColor: cardBorder,
          borderWidth: highContrast ? 2 : 1,
          paddingHorizontal: isNarrow ? 12 : 16,
          paddingVertical: largeTouchTargets ? 17 : 14,
        },
        !highContrast && SHADOW_CARD,
      ]}
    >
      {!highContrast ? <CornerFiligree color={ornamentColor} size={11} /> : null}

      <View
        style={[
          styles.medallionOuter,
          {
            width: badgeSize,
            height: badgeSize,
            borderRadius: badgeSize / 2,
            borderColor: alpha(ornamentColor, highContrast ? 1 : 0.45),
            backgroundColor: highContrast ? theme.surface : alpha(ornamentColor, 0.08),
            marginRight: isNarrow ? 11 : 14,
          },
        ]}
      >
        <View
          style={[
            styles.medallionInner,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
              borderColor: alpha(ornamentColor, highContrast ? 0.8 : 0.3),
              backgroundColor: highContrast ? theme.text : alpha(ornamentColor, 0.12),
            },
          ]}
        >
          <Text
            style={{
              color: highContrast ? theme.background : ornamentColor,
              fontWeight: '800',
              fontSize: Math.round(13 * fontScale),
              fontVariant: ['tabular-nums'],
            }}
          >
            {item.id}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.nameRow}>
            <Text
              style={[
                styles.name,
                {
                  color: theme.text,
                  fontWeight: '800',
                  fontSize: Math.round((isNarrow ? 15.5 : 16.5) * fontScale),
                  letterSpacing: -0.25,
                },
              ]}
              numberOfLines={1}
            >
              {tL(item.name, item.nameEn)}
            </Text>
          </View>

          {showArabic && item.arabic ? (
            <View
              style={[
                styles.arabicPill,
                {
                  backgroundColor: highContrast ? 'transparent' : alpha(ornamentColor, 0.09),
                  borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.25),
                },
              ]}
            >
              <Text
                style={[
                  styles.arabicText,
                  {
                    color: highContrast ? theme.text : mix(theme.text, ornamentColor, 0.35),
                    fontWeight: '700',
                    fontSize: Math.round((isNarrow ? 16.5 : 18) * fontScale),
                  },
                ]}
                numberOfLines={1}
              >
                {item.arabic}
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          style={{
            color: highContrast ? theme.text : (theme.textDim || theme.textMuted),
            fontWeight: highContrast ? '700' : '500',
            fontSize: Math.round(13 * fontScale),
            lineHeight: Math.round(18.5 * fontScale),
          }}
          numberOfLines={2}
        >
          {tL(item.meaning, item.meaningEn)}
        </Text>
      </View>
    </PressableScale>
  );
}, (prev, next) => (
  prev.item.id === next.item.id &&
  prev.theme.mode === next.theme.mode &&
  prev.theme.background === next.theme.background &&
  prev.highContrast === next.highContrast &&
  prev.fontScale === next.fontScale &&
  prev.reduceMotion === next.reduceMotion &&
  prev.showArabic === next.showArabic &&
  prev.largeTouchTargets === next.largeTouchTargets &&
  prev.isLight === next.isLight &&
  prev.isNarrow === next.isNarrow
));

/* ================================================================
   2. Görüntüleme Biçimi: EsmaGridCard (Sabit Genişlikli Izgara Kartı)
   ================================================================ */
const EsmaGridCard = memo(function EsmaGridCard({
  item, itemWidth, theme, onSelect, highContrast, fontScale, reduceMotion, showArabic, isLight, isNarrow,
}) {
  const ornamentColor = highContrast
    ? theme.text
    : (isLight ? ORNAMENT_GOLD_LIGHT : ORNAMENT_GOLD_DARK);

  const cardSurface = highContrast
    ? theme.surface
    : mix(theme.surface, ornamentColor, isLight ? 0.04 : 0.06);

  const cardBorder = highContrast
    ? theme.text
    : mix(theme.border, ornamentColor, isLight ? 0.3 : 0.34);

  const safeScale = Math.min(fontScale, 1.3);

  return (
    <PressableScale
      onPress={() => onSelect(item)}
      label={`${item.id}. ${tL(item.name, item.nameEn)}. ${tL(item.meaning, item.meaningEn)}`}
      reduceMotion={reduceMotion}
      style={[
        styles.gridCard,
        {
          width: itemWidth,
          maxWidth: itemWidth,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
          borderWidth: highContrast ? 2 : 1,
          paddingHorizontal: isNarrow ? 8 : 12,
          paddingVertical: isNarrow ? 13 : 16,
        },
        !highContrast && SHADOW_CARD,
      ]}
    >
      {!highContrast ? <CornerFiligree color={ornamentColor} size={10} offset={6} /> : null}

      <View
        style={[
          styles.gridNumberPill,
          {
            backgroundColor: highContrast ? theme.text : alpha(ornamentColor, 0.12),
            borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.32),
          },
        ]}
      >
        <Text
          style={{
            color: highContrast ? theme.background : ornamentColor,
            fontWeight: '800',
            fontSize: Math.round(11 * safeScale),
            fontVariant: ['tabular-nums'],
          }}
        >
          {item.id}
        </Text>
      </View>

      {showArabic && item.arabic ? (
        <Text
          style={{
            color: highContrast ? theme.text : mix(theme.text, ornamentColor, 0.32),
            fontWeight: '700',
            fontSize: Math.round((isNarrow ? 20 : 24) * safeScale),
            lineHeight: Math.round((isNarrow ? 31 : 36) * safeScale),
            textAlign: 'center',
            marginTop: 6,
            marginBottom: 3,
            width: '100%',
          }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {item.arabic}
        </Text>
      ) : null}

      <Text
        style={{
          color: theme.text,
          fontWeight: '800',
          fontSize: Math.round((isNarrow ? 13.5 : 14.5) * safeScale),
          letterSpacing: -0.2,
          textAlign: 'center',
          marginTop: showArabic && item.arabic ? 2 : 10,
          width: '100%',
        }}
        numberOfLines={1}
      >
        {tL(item.name, item.nameEn)}
      </Text>

      <Text
        style={{
          color: highContrast ? theme.text : (theme.textDim || theme.textMuted),
          fontWeight: '500',
          fontSize: Math.round(11 * safeScale),
          lineHeight: Math.round(15.5 * safeScale),
          textAlign: 'center',
          marginTop: 4,
          width: '100%',
        }}
        numberOfLines={2}
      >
        {tL(item.meaning, item.meaningEn)}
      </Text>
    </PressableScale>
  );
}, (prev, next) => (
  prev.item.id === next.item.id &&
  prev.itemWidth === next.itemWidth &&
  prev.theme.mode === next.theme.mode &&
  prev.theme.background === next.theme.background &&
  prev.highContrast === next.highContrast &&
  prev.fontScale === next.fontScale &&
  prev.reduceMotion === next.reduceMotion &&
  prev.showArabic === next.showArabic &&
  prev.isLight === next.isLight &&
  prev.isNarrow === next.isNarrow
));

/* ================================================================
   3. Görüntüleme Biçimi: EsmaPageSlide (Tam Ekran Sayfa / Levha)
   ================================================================ */
const EsmaPageSlide = memo(function EsmaPageSlide({
  item, width, theme, highContrast, fontScale, showArabic, isLight, layout,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const ornamentColor = highContrast
    ? theme.text
    : (isLight ? ORNAMENT_GOLD_LIGHT : ORNAMENT_GOLD_DARK);

  const pageSurface = highContrast
    ? theme.surface
    : mix(theme.surface, ornamentColor, isLight ? 0.045 : 0.065);

  const pageBorder = highContrast
    ? theme.text
    : mix(theme.border, ornamentColor, isLight ? 0.36 : 0.4);

  const handleCopy = async () => {
    if (typeof Clipboard?.setStringAsync !== 'function') return;
    try {
      const parts = [`${item.id}. ${tL(item.name, item.nameEn)}`];
      if (showArabic && item.arabic) parts.push(item.arabic);
      parts.push('', `${tL('Anlamı', 'Meaning')}: ${tL(item.meaning, item.meaningEn)}`, '', '— Hilal');
      await Clipboard.setStringAsync(parts.join('\n'));
      hapticSuccess();
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleShare = async () => {
    haptic();
    try {
      const parts = [
        `${item.id}. ${tL(item.name, item.nameEn)}${showArabic && item.arabic ? ` (${item.arabic})` : ''}`,
        '',
        `${tL('Anlamı', 'Meaning')}: ${tL(item.meaning, item.meaningEn)}`,
        '',
        '— Hilal',
      ];
      await Share.share({ message: parts.join('\n') });
    } catch {}
  };

  const canCopy = typeof Clipboard?.setStringAsync === 'function';
  const compactVertical = layout.isShort || layout.isLandscape;
  const arabicSize = compactVertical ? 36 : layout.isTablet ? 58 : layout.isNarrow ? 44 : 50;
  const nameSize = compactVertical ? 23 : layout.isTablet ? 34 : layout.isNarrow ? 26 : 29;

  return (
    <View style={[styles.pageSlideOuter, { width, paddingHorizontal: layout.sidePadding }]}>
      <View
        style={[
          styles.pageFolioCard,
          {
            backgroundColor: pageSurface,
            borderColor: pageBorder,
            borderWidth: highContrast ? 2 : 1.2,
            padding: compactVertical ? 7 : 10,
            borderRadius: layout.isNarrow ? 26 : 32,
          },
          !highContrast && SHADOW_CARD,
        ]}
      >
        <View
          style={[
            styles.pageInnerFrame,
            {
              borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.26),
              borderWidth: highContrast ? 1.5 : 1,
              borderRadius: layout.isNarrow ? 20 : 24,
              paddingHorizontal: layout.isTablet ? 32 : 16,
              paddingVertical: compactVertical ? 10 : 16,
            },
          ]}
        >
          {!highContrast && !compactVertical ? (
            <CornerFiligree color={ornamentColor} size={layout.isTablet ? 22 : 16} offset={10} />
          ) : null}

          {/* Sayfa Üst Bilgisi */}
          <View style={styles.pageTopBar}>
            <View
              style={[
                styles.pageMedallionBadge,
                {
                  backgroundColor: highContrast ? theme.text : alpha(ornamentColor, 0.12),
                  borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.35),
                },
              ]}
            >
              <MaterialCommunityIcons
                name="star-four-points"
                size={12}
                color={highContrast ? theme.background : ornamentColor}
              />
              <Text
                style={{
                  color: highContrast ? theme.background : ornamentColor,
                  fontWeight: '800',
                  fontSize: Math.round(12.5 * fontScale),
                  fontVariant: ['tabular-nums'],
                }}
              >
                {item.id} / 99
              </Text>
            </View>

            <View style={styles.pageActions}>
              {canCopy ? (
                <Pressable
                  onPress={handleCopy}
                  style={({ pressed }) => [
                    styles.pageActionBtn,
                    {
                      backgroundColor: theme.background,
                      borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.3),
                    },
                    pressed && { opacity: 0.75 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={tL('Kopyala', 'Copy')}
                >
                  <Ionicons
                    name={copied ? 'checkmark' : 'copy-outline'}
                    size={16}
                    color={copied ? ornamentColor : theme.text}
                  />
                </Pressable>
              ) : null}

              <Pressable
                onPress={handleShare}
                style={({ pressed }) => [
                  styles.pageActionBtn,
                  {
                    backgroundColor: theme.background,
                    borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.3),
                  },
                  pressed && { opacity: 0.75 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={tL('Paylaş', 'Share')}
              >
                <Ionicons name="share-social-outline" size={16} color={theme.text} />
              </Pressable>
            </View>
          </View>

          {/* Sayfa Orta Alan: Hat, İsim ve Anlam */}
          <ScrollView
            contentContainerStyle={[
              styles.pageCenterScroll,
              { paddingVertical: compactVertical ? 4 : 12 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {showArabic && item.arabic ? (
              <View style={[styles.pageArabicBlock, compactVertical && { marginBottom: 2 }]}>
                {!compactVertical ? (
                  <MaterialCommunityIcons
                    name="star-four-points"
                    size={13}
                    color={ornamentColor}
                    style={{ opacity: 0.85, marginBottom: 4 }}
                  />
                ) : null}
                <Text
                  style={{
                    color: theme.text,
                    fontSize: Math.round(arabicSize * fontScale),
                    lineHeight: Math.round(arabicSize * 1.56 * fontScale),
                    fontWeight: '700',
                    textAlign: 'center',
                    writingDirection: 'rtl',
                  }}
                >
                  {item.arabic}
                </Text>
              </View>
            ) : null}

            <Text
              style={{
                color: theme.text,
                fontSize: Math.round(nameSize * fontScale),
                fontWeight: '900',
                letterSpacing: -0.7,
                textAlign: 'center',
                marginTop: 2,
              }}
            >
              {tL(item.name, item.nameEn)}
            </Text>

            <ArabesqueDivider color={ornamentColor} compact={compactVertical} />

            <Text
              style={{
                color: highContrast ? theme.text : (theme.textDim || theme.text),
                fontSize: Math.round((compactVertical ? 15 : 16.5) * fontScale),
                lineHeight: Math.round((compactVertical ? 23 : 27) * fontScale),
                fontWeight: highContrast ? '700' : '500',
                textAlign: 'center',
                maxWidth: 560,
                paddingHorizontal: 8,
              }}
            >
              {tL(item.meaning, item.meaningEn)}
            </Text>
          </ScrollView>

          {/* Alt Mühür */}
          {!compactVertical ? (
            <View style={styles.pageBottomSeal}>
              <MaterialCommunityIcons
                name="star-four-points"
                size={12}
                color={ornamentColor}
                style={{ opacity: 0.75 }}
              />
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
});

const EsmaPageViewer = memo(function EsmaPageViewer({
  items, theme, highContrast, fontScale, showArabic, isLight, onPrimary, layout,
}) {
  const insets = useSafeAreaInsets();
  const pagerRef = useRef(null);
  const [measuredWidth, setMeasuredWidth] = useState(layout.shellWidth);
  const [pageIndex, setPageIndex] = useState(0);

  const pageWidth = measuredWidth > 0 ? measuredWidth : layout.shellWidth;

  const ornamentColor = highContrast
    ? theme.text
    : (isLight ? ORNAMENT_GOLD_LIGHT : ORNAMENT_GOLD_DARK);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      pagerRef.current?.scrollToIndex({ index: pageIndex, animated: false });
    });
    return () => cancelAnimationFrame(id);
  }, [pageWidth]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleContainerLayout = useCallback((e) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== measuredWidth) setMeasuredWidth(w);
  }, [measuredWidth]);

  const goToIndex = useCallback((idx) => {
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    haptic();
    setPageIndex(clamped);
    pagerRef.current?.scrollToIndex({ index: clamped, animated: true });
  }, [items.length]);

  const onMomentumEnd = useCallback((e) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / pageWidth);
    if (idx >= 0 && idx < items.length) {
      setPageIndex(idx);
    }
  }, [pageWidth, items.length]);

  const getItemLayout = useCallback((_, index) => ({
    length: pageWidth,
    offset: pageWidth * index,
    index,
  }), [pageWidth]);

  const renderPage = useCallback(({ item }) => (
    <EsmaPageSlide
      item={item}
      width={pageWidth}
      theme={theme}
      highContrast={highContrast}
      fontScale={fontScale}
      showArabic={showArabic}
      isLight={isLight}
      layout={layout}
    />
  ), [pageWidth, theme, highContrast, fontScale, showArabic, isLight, layout]);

  const progressPct = ((pageIndex + 1) / items.length) * 100;
  const compactVertical = layout.isShort || layout.isLandscape;

  return (
    <View style={styles.pageViewerContainer} onLayout={handleContainerLayout}>
      <FlatList
        ref={pagerRef}
        data={items}
        keyExtractor={(item) => `page-${item.id}`}
        renderItem={renderPage}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={getItemLayout}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={3}
        style={{ flex: 1 }}
      />

      <View
        style={[
          styles.pageControlsWrap,
          {
            paddingHorizontal: layout.sidePadding,
            paddingBottom: Math.max(insets.bottom, compactVertical ? 8 : 16),
            gap: compactVertical ? 6 : 10,
          },
        ]}
      >
        <View
          style={[
            styles.pageProgressTrack,
            { backgroundColor: alpha(ornamentColor, 0.16) },
          ]}
        >
          <View
            style={[
              styles.pageProgressFill,
              {
                width: `${progressPct}%`,
                backgroundColor: highContrast ? theme.text : ornamentColor,
              },
            ]}
          />
        </View>

        <View style={styles.pageNavRow}>
          <Pressable
            onPress={() => goToIndex(pageIndex - 1)}
            disabled={pageIndex <= 0}
            style={({ pressed }) => [
              styles.pageNavBtn,
              {
                height: compactVertical ? 42 : 48,
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.3),
                borderWidth: highContrast ? 2 : 1,
                opacity: pageIndex <= 0 ? 0.38 : (pressed ? 0.8 : 1),
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={tL('Önceki sayfa', 'Previous page')}
          >
            <Ionicons name="chevron-back" size={18} color={theme.text} />
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13.5 }}>
              {tL('Önceki', 'Previous')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => goToIndex(pageIndex === 0 ? 98 : 0)}
            style={[
              styles.pageCounterPill,
              {
                height: compactVertical ? 42 : 48,
                backgroundColor: highContrast ? theme.text : alpha(ornamentColor, 0.12),
                borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.35),
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={tL('Başa veya sona git', 'Go to start or end')}
          >
            <Text
              style={{
                color: highContrast ? theme.background : ornamentColor,
                fontWeight: '800',
                fontSize: layout.isNarrow ? 12 : 13,
                fontVariant: ['tabular-nums'],
              }}
            >
              {layout.isNarrow ? `${pageIndex + 1} / ${items.length}` : `${tL('Sayfa', 'Page')} ${pageIndex + 1} / ${items.length}`}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => goToIndex(pageIndex + 1)}
            disabled={pageIndex >= items.length - 1}
            style={({ pressed }) => [
              styles.pageNavBtn,
              {
                height: compactVertical ? 42 : 48,
                backgroundColor: theme.primary,
                opacity: pageIndex >= items.length - 1 ? 0.38 : (pressed ? 0.85 : 1),
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={tL('Sonraki sayfa', 'Next page')}
          >
            <Text style={{ color: onPrimary, fontWeight: '800', fontSize: 13.5 }}>
              {tL('Sonraki', 'Next')}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={onPrimary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
});

/* ================================================================
   DetailModal (Tüm Ekran Boyutlarına Uyumlu Alt Sayfa / Diyalog)
   ================================================================ */
const DetailModal = memo(function DetailModal({
  item, visible, onClose, onPrev, onNext, theme, totalCount, currentIndex,
  highContrast, showArabic, readingFontScale, reduceMotion, onPrimary, isLight, layout,
}) {
  const insets = useSafeAreaInsets();

  const baseFontScale = readingFontScale ?? 1.0;
  const [fontScale, setFontScale] = useState(baseFontScale);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(visible);
  const [prog] = useState(() => new Animated.Value(0));
  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setFontScale(baseFontScale);
      setCopied(false);
      setMounted(true);
    }
  }

  useEffect(() => {
    if (visible) {
      if (reduceMotion) { prog.setValue(1); return undefined; }
      const anim = Animated.timing(prog, { toValue: 1, duration: 280, useNativeDriver: USE_NATIVE });
      anim.start();
      return () => anim.stop();
    }
    if (reduceMotion) {
      prog.setValue(0);
      const id = requestAnimationFrame(() => setMounted(false));
      return () => cancelAnimationFrame(id);
    }
    const anim = Animated.timing(prog, { toValue: 0, duration: 190, useNativeDriver: USE_NATIVE });
    anim.start(({ finished }) => { if (finished) setMounted(false); });
    return () => anim.stop();
  }, [visible, reduceMotion, prog]);

  if (!mounted || !item) return null;

  const ornamentColor = highContrast
    ? theme.text
    : (isLight ? ORNAMENT_GOLD_LIGHT : ORNAMENT_GOLD_DARK);

  const isDialog = layout.isTablet || layout.isLandscape;
  const translateY = prog.interpolate({
    inputRange: [0, 1],
    outputRange: [isDialog ? 40 : layout.height, 0],
  });

  const handleShare = async () => {
    haptic();
    try {
      const parts = [
        `${item.id}. ${tL(item.name, item.nameEn)}${showArabic && item.arabic ? ` (${item.arabic})` : ''}`,
        '',
        `${tL('Anlamı', 'Meaning')}: ${tL(item.meaning, item.meaningEn)}`,
        '',
        '— Hilal',
      ];
      await Share.share({ message: parts.join('\n') });
    } catch {}
  };

  const handleCopy = async () => {
    if (typeof Clipboard?.setStringAsync !== 'function') return;
    try {
      const parts = [`${item.id}. ${tL(item.name, item.nameEn)}`];
      if (showArabic && item.arabic) parts.push(item.arabic);
      parts.push('', `${tL('Anlamı', 'Meaning')}: ${tL(item.meaning, item.meaningEn)}`, '', '— Hilal');
      await Clipboard.setStringAsync(parts.join('\n'));
      hapticSuccess();
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const bumpFont = (delta) => {
    haptic();
    setFontScale((prev) => {
      const next = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, prev + delta));
      return Number(next.toFixed(2));
    });
  };

  const resetFont = () => {
    haptic();
    setFontScale(baseFontScale);
  };

  const canCopy = typeof Clipboard?.setStringAsync === 'function';
  const isDefault = Math.abs(fontScale - baseFontScale) < 0.01;
  const compactVertical = layout.isShort || layout.isLandscape;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.modalOverlay, isDialog && styles.modalOverlayDialog]}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,10,14,0.6)', opacity: prog }]}
        />
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />

        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.modalCard,
            isDialog && styles.modalCardDialog,
            {
              backgroundColor: theme.background,
              borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.35),
              borderWidth: highContrast ? 2 : 1,
              paddingHorizontal: layout.isNarrow ? 16 : 22,
              paddingBottom: isDialog ? 20 : Math.max(insets.bottom, 20),
              maxHeight: isDialog ? Math.min(layout.height * 0.88, 680) : '90%',
              opacity: isDialog ? prog : 1,
              transform: [{ translateY }],
            },
          ]}
        >
          {!isDialog ? (
            <View style={[styles.modalHandle, { backgroundColor: alpha(ornamentColor, 0.45) }]} />
          ) : (
            <View style={{ height: 10 }} />
          )}

          <View style={styles.modalHeaderTool}>
            <View
              style={[
                styles.modalBadge,
                {
                  backgroundColor: highContrast ? theme.text : alpha(ornamentColor, 0.13),
                  borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.35),
                },
              ]}
            >
              <MaterialCommunityIcons
                name="star-four-points"
                size={12}
                color={highContrast ? theme.background : ornamentColor}
              />
              <Text
                style={{
                  color: highContrast ? theme.background : ornamentColor,
                  fontWeight: '800',
                  fontSize: Math.round(12.5 * baseFontScale),
                  fontVariant: ['tabular-nums'],
                }}
              >
                {item.id} / 99
              </Text>
            </View>

            <View style={styles.toolBtnGroup}>
              {canCopy ? (
                <Pressable
                  onPress={handleCopy}
                  style={({ pressed }) => [
                    styles.iconCircleBtn,
                    {
                      backgroundColor: theme.surface,
                      borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.25),
                      borderWidth: highContrast ? 2 : 1,
                    },
                    pressed && { opacity: 0.75 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={tL('Kopyala', 'Copy')}
                >
                  <Ionicons
                    name={copied ? 'checkmark' : 'copy-outline'}
                    size={18}
                    color={copied ? ornamentColor : theme.text}
                  />
                </Pressable>
              ) : null}

              <Pressable
                onPress={handleShare}
                style={({ pressed }) => [
                  styles.iconCircleBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.25),
                    borderWidth: highContrast ? 2 : 1,
                  },
                  pressed && { opacity: 0.75 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={tL('Paylaş', 'Share')}
              >
                <Ionicons name="share-social-outline" size={18} color={theme.text} />
              </Pressable>

              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.iconCircleBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.25),
                    borderWidth: highContrast ? 2 : 1,
                  },
                  pressed && { opacity: 0.75 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={tL('Kapat', 'Close')}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.controlBar,
              {
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.25),
                borderWidth: highContrast ? 2 : 1,
                marginBottom: compactVertical ? 12 : 18,
              },
            ]}
          >
            <View style={styles.controlLeft}>
              <Ionicons name="text-outline" size={16} color={ornamentColor} />
              <Text
                style={{
                  color: theme.text,
                  fontWeight: '700',
                  fontSize: Math.round(12.5 * baseFontScale),
                }}
              >
                {tL('Yazı boyutu', 'Text size')}
              </Text>
            </View>

            <View style={styles.fontCtrls}>
              <Pressable
                onPress={() => bumpFont(-FONT_STEP)}
                style={({ pressed }) => [
                  styles.fontBtn,
                  {
                    backgroundColor: theme.surfaceElevated || theme.background,
                    borderColor: highContrast ? theme.text : theme.border,
                    borderWidth: highContrast ? 1.5 : 0,
                  },
                  pressed && { opacity: 0.75 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={tL('Yazıyı küçült', 'Decrease text size')}
              >
                <Ionicons name="remove" size={16} color={theme.text} />
              </Pressable>

              <Pressable
                onPress={resetFont}
                disabled={isDefault}
                style={styles.fontPctContainer}
                accessibilityRole="button"
                accessibilityLabel={tL('Varsayılan yazı boyutuna dön', 'Reset to default text size')}
              >
                <Text
                  style={{
                    color: ornamentColor,
                    fontWeight: '800',
                    fontSize: Math.round(12.5 * baseFontScale),
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  %{Math.round(fontScale * 100)}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => bumpFont(FONT_STEP)}
                style={({ pressed }) => [
                  styles.fontBtn,
                  {
                    backgroundColor: theme.surfaceElevated || theme.background,
                    borderColor: highContrast ? theme.text : theme.border,
                    borderWidth: highContrast ? 1.5 : 0,
                  },
                  pressed && { opacity: 0.75 },
                ]}
                accessibilityRole="button"
                accessibilityLabel={tL('Yazıyı büyüt', 'Increase text size')}
              >
                <Ionicons name="add" size={16} color={theme.text} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {showArabic && item.arabic ? (
              <View
                style={[
                  styles.calligraphyPlate,
                  {
                    backgroundColor: highContrast
                      ? theme.surface
                      : mix(theme.surface, ornamentColor, isLight ? 0.06 : 0.08),
                    borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.42),
                    borderWidth: highContrast ? 2 : 1.2,
                    paddingVertical: compactVertical ? 14 : 20,
                    marginBottom: compactVertical ? 12 : 18,
                  },
                ]}
              >
                <CornerFiligree color={ornamentColor} size={18} />

                <View style={styles.plateSeal}>
                  <MaterialCommunityIcons name="star-four-points" size={13} color={ornamentColor} />
                </View>

                <Text
                  style={[
                    styles.modalArabic,
                    {
                      color: theme.text,
                      fontSize: Math.round((compactVertical ? 38 : 46) * fontScale),
                      lineHeight: Math.round((compactVertical ? 60 : 74) * fontScale),
                      fontWeight: '700',
                    },
                  ]}
                >
                  {item.arabic}
                </Text>

                <View style={styles.plateSeal}>
                  <MaterialCommunityIcons name="star-four-points" size={13} color={ornamentColor} />
                </View>
              </View>
            ) : null}

            <Text
              style={[
                styles.modalName,
                {
                  color: theme.text,
                  fontSize: Math.round((compactVertical ? 24 : 28) * fontScale),
                  fontWeight: '900',
                  letterSpacing: -0.6,
                },
              ]}
            >
              {tL(item.name, item.nameEn)}
            </Text>

            <ArabesqueDivider color={ornamentColor} compact />

            <Text
              style={[
                styles.modalMeaning,
                {
                  color: highContrast ? theme.text : (theme.textDim || theme.text),
                  fontSize: Math.round(16.5 * fontScale),
                  lineHeight: Math.round(27 * fontScale),
                  fontWeight: highContrast ? '700' : '500',
                },
              ]}
            >
              {tL(item.meaning, item.meaningEn)}
            </Text>
          </ScrollView>

          <View style={styles.modalFooter}>
            <Pressable
              onPress={() => { haptic(); onPrev(); }}
              disabled={currentIndex <= 0}
              style={({ pressed }) => [
                styles.navBtn,
                {
                  backgroundColor: theme.surface,
                  borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.25),
                  borderWidth: highContrast ? 2 : 1,
                  opacity: currentIndex <= 0 ? 0.4 : (pressed ? 0.8 : 1),
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={tL('Önceki isim', 'Previous name')}
            >
              <Ionicons name="chevron-back" size={18} color={theme.text} />
              <Text
                style={{
                  color: theme.text,
                  fontWeight: '700',
                  fontSize: Math.round(13.5 * baseFontScale),
                }}
              >
                {tL('Önceki', 'Previous')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => { haptic(); onClose(); }}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: theme.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={tL('Tamam', 'OK')}
            >
              <Text
                style={{
                  color: onPrimary,
                  fontWeight: '800',
                  fontSize: Math.round(14.5 * baseFontScale),
                }}
              >
                {tL('Tamam', 'OK')}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => { haptic(); onNext(); }}
              disabled={currentIndex >= totalCount - 1}
              style={({ pressed }) => [
                styles.navBtn,
                {
                  backgroundColor: theme.surface,
                  borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.25),
                  borderWidth: highContrast ? 2 : 1,
                  opacity: currentIndex >= totalCount - 1 ? 0.4 : (pressed ? 0.8 : 1),
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={tL('Sonraki isim', 'Next name')}
            >
              <Text
                style={{
                  color: theme.text,
                  fontWeight: '700',
                  fontSize: Math.round(13.5 * baseFontScale),
                }}
              >
                {tL('Sonraki', 'Next')}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={theme.text} />
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

/* ================================================================
   Ana Ekran
   ================================================================ */
export default function EsmaulHusnaScreen({ onBack }) {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid' | 'page'
  const [selectedItem, setSelectedItem] = useState(null);

  const layout = useResponsiveLayout();
  const theme = useTheme();
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const showArabic = useAppStore((s) => s.showArabic) ?? true;
  const readingFontScale = useAppStore((s) => s.readingFontScale) ?? 1.0;
  const reduceMotion = useAppStore((s) => s.reduceMotion) ?? false;
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;

  const effectiveScale = readingFontScale * layout.screenFactor;
  const isLight = luminance(theme.background) > 0.5;
  const onPrimary = highContrast
    ? '#000000'
    : (theme.onPrimary || (luminance(theme.primary) > 0.62 ? '#0B0B0B' : '#FFFFFF'));

  const ornamentColor = highContrast
    ? theme.text
    : (isLight ? ORNAMENT_GOLD_LIGHT : ORNAMENT_GOLD_DARK);

  const currentModalIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return FULL_ESMA_LIST.findIndex((item) => item.id === selectedItem.id);
  }, [selectedItem]);

  const handlePrevModal = useCallback(() => {
    if (currentModalIndex > 0) setSelectedItem(FULL_ESMA_LIST[currentModalIndex - 1]);
  }, [currentModalIndex]);

  const handleNextModal = useCallback(() => {
    if (currentModalIndex >= 0 && currentModalIndex < FULL_ESMA_LIST.length - 1) {
      setSelectedItem(FULL_ESMA_LIST[currentModalIndex + 1]);
    }
  }, [currentModalIndex]);

  const handleSelect = useCallback((item) => {
    haptic();
    setSelectedItem(item);
  }, []);

  const handleBack = useCallback(() => {
    haptic();
    onBack?.();
  }, [onBack]);

  const handleModeChange = useCallback((mode) => {
    if (mode === viewMode) return;
    haptic();
    setViewMode(mode);
  }, [viewMode]);

  const backBtnSize = largeTouchTargets ? 52 : layout.isNarrow ? 42 : 46;

  const renderListItem = useCallback(
    ({ item }) => (
      <EsmaCard
        item={item}
        theme={theme}
        onSelect={handleSelect}
        highContrast={highContrast}
        fontScale={effectiveScale}
        reduceMotion={reduceMotion}
        showArabic={showArabic}
        largeTouchTargets={largeTouchTargets}
        isLight={isLight}
        isNarrow={layout.isNarrow}
      />
    ),
    [theme, highContrast, effectiveScale, reduceMotion, showArabic, largeTouchTargets, isLight, layout.isNarrow, handleSelect],
  );

  const renderGridItem = useCallback(
    ({ item }) => (
      <EsmaGridCard
        item={item}
        itemWidth={layout.gridItemWidth}
        theme={theme}
        onSelect={handleSelect}
        highContrast={highContrast}
        fontScale={effectiveScale}
        reduceMotion={reduceMotion}
        showArabic={showArabic}
        isLight={isLight}
        isNarrow={layout.isNarrow}
      />
    ),
    [layout.gridItemWidth, theme, highContrast, effectiveScale, reduceMotion, showArabic, isLight, layout.isNarrow, handleSelect],
  );

  const listHeader = useMemo(() => (
    <View style={[styles.titleBlock, { marginBottom: layout.isTablet ? 26 : 20 }]}>
      <Text
        accessibilityRole="header"
        style={{
          color: theme.text,
          fontSize: Math.round((layout.isNarrow ? 30 : 36) * effectiveScale),
          lineHeight: Math.round((layout.isNarrow ? 36 : 42) * effectiveScale),
          fontWeight: '800',
          letterSpacing: -1.4,
          textAlign: 'center',
        }}
      >
        {tL('Esmaül Hüsna', 'Esma-ul Husna')}
      </Text>
      <Text
        style={{
          color: highContrast ? theme.text : (theme.textDim || theme.textMuted),
          fontSize: Math.round(14.5 * effectiveScale),
          fontWeight: '500',
          marginTop: 6,
          textAlign: 'center',
        }}
      >
        {tL('Allah’ın en güzel 99 ismi ve anlamları', 'The 99 most beautiful names of Allah and their meanings')}
      </Text>
      <View style={{ marginTop: 14 }}>
        <ArabesqueDivider color={ornamentColor} />
      </View>
    </View>
  ), [theme, effectiveScale, highContrast, ornamentColor, layout.isNarrow, layout.isTablet]);

  const activeColumns = viewMode === 'grid' ? layout.numColumns : 1;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />

      <View style={[styles.shell, { maxWidth: layout.maxShellWidth }]}>
        {/* Üst Navigasyon ve Görünüm Seçici */}
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: layout.sidePadding,
              paddingTop: layout.isShort ? 4 : 8,
              paddingBottom: layout.isShort ? 6 : 10,
            },
          ]}
        >
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.backBtn,
              {
                width: backBtnSize,
                height: backBtnSize,
                borderRadius: backBtnSize / 2,
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.3),
                borderWidth: highContrast ? 2 : 1,
              },
              !highContrast && SHADOW_CARD,
              pressed && { opacity: 0.75 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={tL('Geri dön', 'Go back')}
          >
            <Ionicons name="arrow-back" size={20} color={theme.text} />
          </Pressable>

          <View style={{ flex: 1, minWidth: 8 }} />

          <View
            style={[
              styles.modeSwitcher,
              {
                backgroundColor: theme.surface,
                borderColor: highContrast ? theme.text : mix(theme.border, ornamentColor, 0.3),
                borderWidth: highContrast ? 2 : 1,
              },
              !highContrast && SHADOW_CARD,
            ]}
          >
            {VIEW_MODES.map((m) => {
              const active = viewMode === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => handleModeChange(m.key)}
                  style={[
                    styles.modeBtn,
                    layout.isNarrow && { paddingHorizontal: 8, gap: 4 },
                    active && {
                      backgroundColor: highContrast ? theme.text : alpha(ornamentColor, 0.16),
                      borderColor: highContrast ? theme.text : alpha(ornamentColor, 0.4),
                      borderWidth: 1,
                    },
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${tL(m.label, m.labelEn)} ${tL('görünümü', 'view')}`}
                >
                  <Ionicons
                    name={m.icon}
                    size={layout.isNarrow ? 15 : 16}
                    color={
                      active
                        ? (highContrast ? theme.background : ornamentColor)
                        : (theme.textDim || theme.textMuted)
                    }
                  />
                  <Text
                    style={{
                      color: active
                        ? (highContrast ? theme.background : ornamentColor)
                        : (theme.textDim || theme.textMuted),
                      fontWeight: active ? '800' : '600',
                      fontSize: layout.isNarrow ? 11.5 : 12,
                    }}
                  >
                    {tL(m.label, m.labelEn)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* İçerik Alanı: Seçili Görünüm Biçimine Göre */}
        {viewMode === 'page' ? (
          <EsmaPageViewer
            items={FULL_ESMA_LIST}
            theme={theme}
            highContrast={highContrast}
            fontScale={effectiveScale}
            showArabic={showArabic}
            isLight={isLight}
            onPrimary={onPrimary}
            layout={layout}
          />
        ) : (
          <FlatList
            key={`${viewMode}-${activeColumns}-${layout.gridItemWidth}`}
            data={FULL_ESMA_LIST}
            keyExtractor={(item) => `${viewMode}-${item.id}`}
            renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
            numColumns={activeColumns}
            columnWrapperStyle={
              viewMode === 'grid'
                ? [
                    styles.gridRow,
                    {
                      justifyContent: 'space-between',
                      marginBottom: layout.gridGap,
                    },
                  ]
                : undefined
            }
            ListHeaderComponent={listHeader}
            contentContainerStyle={[
              styles.listContent,
              { paddingHorizontal: layout.sidePadding },
            ]}
            showsVerticalScrollIndicator={false}
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={6}
            removeClippedSubviews={!IS_WEB}
          />
        )}
      </View>

      {/* Detay Alt Sayfası / Diyalog */}
      <DetailModal
        item={selectedItem}
        visible={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        onPrev={handlePrevModal}
        onNext={handleNextModal}
        currentIndex={currentModalIndex}
        totalCount={FULL_ESMA_LIST.length}
        theme={theme}
        highContrast={highContrast}
        showArabic={showArabic}
        readingFontScale={effectiveScale}
        reduceMotion={reduceMotion}
        onPrimary={onPrimary}
        isLight={isLight}
        layout={layout}
      />
    </SafeAreaView>
  );
}

/* ================================================================
   Stiller
   ================================================================ */
const styles = StyleSheet.create({
  container: { flex: 1 },
  shell: { flex: 1, width: '100%', alignSelf: 'center' },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  modeSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 22,
    gap: 3,
    flexShrink: 1,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  titleBlock: {
    paddingHorizontal: 12,
  },

  /* Geometrik Süslemeler */
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ornamentLine: {
    height: 1,
    width: 44,
    borderRadius: 1,
  },
  ornamentDiamondSmall: {
    width: 6,
    height: 6,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  cornerBase: {
    position: 'absolute',
  },

  /* 1. Liste Görünümü */
  listContent: {
    paddingTop: 4,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  medallionOuter: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionInner: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
    gap: 8,
  },
  nameRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flex: 1,
  },
  arabicPill: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    flexShrink: 0,
  },
  arabicText: {
    textAlign: 'right',
  },

  /* 2. Izgara Görünümü */
  gridRow: {
    alignItems: 'stretch',
  },
  gridCard: {
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gridNumberPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
  },

  /* 3. Tam Ekran Sayfa (Levha) Görünümü */
  pageViewerContainer: {
    flex: 1,
  },
  pageSlideOuter: {
    flex: 1,
    paddingTop: 4,
    paddingBottom: 10,
  },
  pageFolioCard: {
    flex: 1,
  },
  pageInnerFrame: {
    flex: 1,
    justifyContent: 'space-between',
  },
  pageTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  pageMedallionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  pageActions: {
    flexDirection: 'row',
    gap: 8,
  },
  pageActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageCenterScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageArabicBlock: {
    alignItems: 'center',
    marginBottom: 6,
  },
  pageBottomSeal: {
    alignItems: 'center',
    paddingTop: 4,
  },
  pageControlsWrap: {
    paddingTop: 4,
  },
  pageProgressTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  pageProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  pageNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  pageNavBtn: {
    flex: 1,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pageCounterPill: {
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Modal (Telefon: Bottom Sheet / Tablet & Landscape: Merkez Diyalog) */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlayDialog: {
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 12,
  },
  modalCardDialog: {
    borderRadius: 32,
  },
  modalHandle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeaderTool: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  toolBtnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  iconCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  controlBar: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  controlLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fontCtrls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fontBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fontPctContainer: {
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalScroll: {
    width: '100%',
    flexGrow: 0,
    flexShrink: 1,
  },
  modalScrollContent: {
    paddingBottom: 14,
    alignItems: 'center',
  },
  calligraphyPlate: {
    width: '100%',
    paddingHorizontal: 18,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  plateSeal: {
    marginVertical: 2,
    opacity: 0.85,
  },
  modalArabic: {
    textAlign: 'center',
    writingDirection: 'rtl',
    marginVertical: 4,
  },
  modalName: {
    textAlign: 'center',
  },
  modalMeaning: {
    textAlign: 'center',
    paddingHorizontal: 10,
  },

  modalFooter: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    alignItems: 'center',
    paddingTop: 14,
  },
  navBtn: {
    flex: 1,
    height: 50,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  closeBtn: {
    flex: 1.2,
    height: 50,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
});