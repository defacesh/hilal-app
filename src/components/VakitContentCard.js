// src/components/VakitContentCard.js
import React, { useState, useEffect, memo, useCallback, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Share,
  Platform,
  Animated,
} from 'react-native';
import { AppText as Text } from './AppText';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  fetchVakitAyah,
  fetchVakitDua,
  fetchVakitEsma,
  getNextAyahRef,
} from '../services/ummahContentApi';
import { getVakitBaslik, DEFAULT_MEAL_EDITION } from '../data/vakitContent';
import { getCurrentLanguage, tL } from '../i18n/TranslationContext';
import { formatVerseReference, buildVerseReference } from '../utils/quranReferences';
import { useAppStore, useTheme } from '../store/useAppStore';
import { cardSurface, RADIUS, SPACING } from '../theme/ui';
import { EASE, MOTION, runTiming } from '../theme/motion';
import { useReducedMotion } from '../hooks/useMotion';

let Clipboard = null;
try {
  const mod = require('expo-clipboard');
  Clipboard = mod?.default || mod;
} catch {}

let Haptics = null;
try {
  const mod = require('expo-haptics');
  Haptics = mod?.default || mod;
} catch {}

const IS_WEB = Platform.OS === 'web';
const USE_NATIVE = !IS_WEB;

const triggerHaptic = (style = 'light') => {
  try {
    if (useAppStore.getState().globalHaptic === false) return;
    if (!Haptics || typeof Haptics.impactAsync !== 'function') return;
    const map = Haptics.ImpactFeedbackStyle ?? {};
    const arg = style === 'medium' ? map.Medium : map.Light;
    if (arg !== undefined) Haptics.impactAsync(arg);
  } catch {}
};

async function copyToClipboard(text) {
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

function safeRender(value) {
  if (value == null) return null;
  if (typeof value === 'string') return value.trim() || null;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return null;
  if (Array.isArray(value)) {
    const joined = value.map(safeRender).filter(Boolean).join(' ');
    return joined || null;
  }
  if (typeof value === 'object') {
    const v =
      value.tr ??
      value.turkish ??
      value.en ??
      value.english ??
      value.text ??
      value.value ??
      value.meaning ??
      value.description;
    if (typeof v === 'string') return v.trim() || null;
    if (v && typeof v === 'object') return safeRender(v);
    return null;
  }
  return null;
}

const ActionBtn = memo(function ActionBtn({
  onPress,
  label,
  hint,
  children,
  size = 34,
  theme,
  hc,
  active = false,
  disabled = false,
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      style={({ pressed, focused }) => [
        styles.actionIconBtn,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.32),
          backgroundColor: active
            ? (hc ? theme.primary : `${theme.primary}1F`)
            : (hc ? '#000000' : (theme.surfaceElevated || theme.background)),
          borderColor: active ? theme.primary : (hc ? '#FFFFFF' : theme.border),
          borderWidth: hc ? 1.5 : 1,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
        IS_WEB && { cursor: disabled ? 'default' : 'pointer' },
        IS_WEB && focused && { outlineStyle: 'solid', outlineWidth: 2, outlineColor: theme.primary },
      ]}
    >
      {children}
    </Pressable>
  );
});

const ScriptureBlocks = memo(function ScriptureBlocks({
  arabic,
  transliteration,
  text,
  kaynak,
  showArabicBlock,
  showLatinBlock,
  showMeaningBlock,
  arabicSize,
  arabicLineHeight,
  arabicFont,
  fontScale,
  theme,
  hc,
  badgeBg,
  badgeBorder,
}) {
  const hasArabic = showArabicBlock && !!arabic;
  const hasLatin = showLatinBlock && !!transliteration;
  const hasMeaning = showMeaningBlock && !!text;

  return (
    <>
      {hasArabic ? (
        <Text
          style={{
            color: theme.text,
            fontSize: arabicSize * fontScale,
            textAlign: 'right',
            marginTop: 4,
            lineHeight: arabicLineHeight * fontScale,
            writingDirection: 'rtl',
            fontFamily: arabicFont,
          }}
        >
          {arabic}
        </Text>
      ) : null}

      {hasLatin ? (
        <Text
          style={{
            color: theme.textDim,
            fontSize: 13 * fontScale,
            lineHeight: 20 * fontScale,
            fontStyle: 'italic',
            marginTop: hasArabic ? 10 : 4,
          }}
        >
          {transliteration}
        </Text>
      ) : null}

      {hasMeaning ? (
        <Text
          style={{
            color: theme.text,
            fontSize: 14 * fontScale,
            lineHeight: 23 * fontScale,
            marginTop: hasArabic || hasLatin ? 12 : 4,
            fontWeight: hc ? '600' : '400',
          }}
        >
          {text}
        </Text>
      ) : null}

      {kaynak ? (
        <View
          style={[
            styles.sourceBadge,
            {
              backgroundColor: badgeBg,
              borderColor: badgeBorder,
              borderWidth: hc ? 1.5 : 1,
            },
          ]}
        >
          <Text
            style={{
              color: theme.primary,
              fontSize: 11 * fontScale,
              fontWeight: '800',
            }}
          >
            {kaynak}
          </Text>
        </View>
      ) : null}
    </>
  );
});

const VakitContentCard = memo(function VakitContentCard({
  kind,
  prayerId,
  seed = 0,
  theme: themeProp,
  fontScale = 1,
  mealEdition = DEFAULT_MEAL_EDITION,
  showArabic = true,
  readingMode = 'full',
  initialData = null,
}) {
  const storeTheme = useTheme();
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;
  const reduceMotion = useReducedMotion();

  const baseTheme = themeProp || storeTheme;
  const theme = baseTheme;

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [ayahIndex, setAyahIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const refreshStepRef = useRef(0);
  const requestIdRef = useRef(0);
  const copiedTimerRef = useRef(null);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const contentFade = useRef(new Animated.Value(initialData ? 1 : 0)).current;

  useEffect(() => () => {
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
  }, []);

  const animateContentIn = useCallback(() => {
    contentFade.setValue(0);
    runTiming(contentFade, 1, {
      reduceMotion,
      duration: MOTION.normal,
      easing: EASE.standard,
      useNativeDriver: USE_NATIVE,
    });
  }, [reduceMotion, contentFade]);

  const baslik = getVakitBaslik(prayerId, getCurrentLanguage());

  const loadContent = useCallback(
    async (isRefresh = false) => {
      const reqId = ++requestIdRef.current;
      if (isRefresh) refreshStepRef.current += 1;
      const effectiveSeed = seed + refreshStepRef.current;

      setLoading(true);
      try {
        let res;
        if (kind === 'ayet') {
          res = await fetchVakitAyah(prayerId, effectiveSeed, mealEdition);
          if (reqId === requestIdRef.current && res && !isRefresh) {
            setAyahIndex(0);
          }
        } else if (kind === 'dua') {
          res = await fetchVakitDua(prayerId, effectiveSeed);
        } else {
          res = await fetchVakitEsma(prayerId, effectiveSeed);
        }
        if (reqId === requestIdRef.current) {
          setData(res);
          animateContentIn();
        }
      } catch (err) {
        if (__DEV__) console.warn(`VakitContentCard ${kind} hata:`, err?.message);
        if (reqId === requestIdRef.current) {
          setData(null);
        }
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [kind, prayerId, seed, mealEdition, animateContentIn],
  );

  useEffect(() => {
    refreshStepRef.current = 0;
    if (initialData) {
      requestIdRef.current += 1;
      setData(initialData);
      setLoading(false);
      animateContentIn();
      return;
    }
    loadContent(false);
  }, [initialData, loadContent, animateContentIn]);

  const triggerSpin = useCallback(() => {
    if (reduceMotion) return;
    spinAnim.setValue(0);
    runTiming(spinAnim, 1, {
      duration: MOTION.refresh,
      easing: EASE.standard,
      useNativeDriver: USE_NATIVE,
    });
  }, [reduceMotion, spinAnim]);

  const onRefresh = useCallback(async () => {
    triggerHaptic('light');
    triggerSpin();
    setCopied(false);

    if (kind === 'ayet') {
      const next = getNextAyahRef(prayerId, ayahIndex);
      if (!next) {
        await loadContent(true);
        return;
      }
      const reqId = ++requestIdRef.current;
      setLoading(true);
      try {
        const res = await fetchVakitAyah(prayerId, next.index, mealEdition);
        if (reqId === requestIdRef.current) {
          setData(res);
          setAyahIndex(next.index);
          animateContentIn();
        }
      } catch {
        if (reqId === requestIdRef.current) setData(null);
      } finally {
        if (reqId === requestIdRef.current) setLoading(false);
      }
    } else {
      await loadContent(true);
    }
  }, [kind, prayerId, ayahIndex, mealEdition, loadContent, triggerSpin, animateContentIn]);

  const text = safeRender(data?.text);
  const arabic = safeRender(data?.arabic);
  const transliteration = safeRender(data?.transliteration ?? data?.okunus);
  const rawKaynak = safeRender(data?.kaynak);
  const esmaName = safeRender(data?.name);
  const esmaMeaning = safeRender(data?.meaning);
  const esmaCount = safeRender(data?.zikirCount ?? data?.ebced ?? data?.count);

  const verseRefFormatted = useMemo(() => {
    if (!data || kind !== 'ayet') return null;

    const built = buildVerseReference({
      surahNumber: data?.surah?.number ?? data?.surahNumber ?? data?.surah_number,
      ayahNumber: data?.numberInSurah ?? data?.ayahNumber ?? data?.ayah_number,
      englishName: data?.surah?.englishName ?? data?.surahName,
    });

    if (built) return built;

    const fallbackRaw = data?.reference || rawKaynak;
    return fallbackRaw ? formatVerseReference(fallbackRaw) : null;
  }, [data, kind, rawKaynak]);

  const kaynak = useMemo(() => {
    if (kind === 'ayet') return verseRefFormatted;
    return rawKaynak || null;
  }, [kind, verseRefFormatted, rawKaynak]);

  const showArabicBlock = useMemo(() => {
    if (showArabic === false) return false;
    return ['full', 'arabic-only', 'arabic-latin'].includes(readingMode);
  }, [showArabic, readingMode]);

  const showLatinBlock = useMemo(
    () => ['full', 'latin-only', 'latin-meaning', 'arabic-latin'].includes(readingMode),
    [readingMode],
  );

  const showMeaningBlock = useMemo(() => {
    if (readingMode === 'arabic-only') return false;
    if (readingMode === 'latin-only' && transliteration) return false;
    if (readingMode === 'arabic-latin' && transliteration) return false;
    return true;
  }, [readingMode, transliteration]);

  const buildShareOrCopyParts = useCallback(() => {
    if (kind === 'esma') {
      return [
        showArabicBlock ? arabic : null,
        esmaName,
        showLatinBlock && transliteration && transliteration !== esmaName ? transliteration : null,
        showMeaningBlock ? esmaMeaning : null,
        esmaCount ? `Zikir adedi: ${esmaCount}` : null,
      ].filter(Boolean);
    }
    return [
      showArabicBlock ? arabic : null,
      showLatinBlock ? transliteration : null,
      showMeaningBlock ? text : null,
      kaynak,
    ].filter(Boolean);
  }, [kind, showArabicBlock, showLatinBlock, showMeaningBlock, arabic, esmaName, transliteration, esmaMeaning, esmaCount, text, kaynak]);

  const handleShare = useCallback(async () => {
    triggerHaptic('light');
    try {
      const parts = buildShareOrCopyParts();
      if (parts.length === 0) return;
      await Share.share({ message: [...parts, '— Hilal'].join('\n\n') });
    } catch {}
  }, [buildShareOrCopyParts]);

  const handleCopy = useCallback(async () => {
    triggerHaptic('medium');
    const parts = buildShareOrCopyParts();
    if (parts.length === 0) return;

    const ok = await copyToClipboard(parts.join('\n'));
    if (ok) {
      setCopied(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 1800);
    }
  }, [buildShareOrCopyParts]);

  const baslikUpper = baslik.toLocaleUpperCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR');
  const headerLabel =
    kind === 'ayet'
      ? tL(`${baslikUpper} AYETİ`, `${baslikUpper} VERSE`)
      : kind === 'dua'
      ? tL(`${baslikUpper} DUASI`, `${baslikUpper} DUA`)
      : tL('ESMAÜL HÜSNA', 'ESMA-UL HUSNA');

  const noTurkishWarning =
    !loading &&
    data &&
    !text &&
    !showArabicBlock &&
    !(kind === 'esma' && esmaMeaning);

  const btnSize = largeTouchTargets ? 42 : 34;
  const spinDeg = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const badgeBg = highContrast ? '#000000' : (theme.primaryGlow || `${theme.primary}18`);
  const badgeBorder = highContrast ? '#FFFFFF' : `${theme.primary}33`;

  return (
    <View
      style={[
        styles.card,
        cardSurface(theme, {
          highContrast,
          radius: RADIUS.xl,
          padding: SPACING.lg,
        }),
        Platform.OS === 'web' && !highContrast && {
          boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
        },
      ]}
    >
      {/* ÜST BAŞLIK VE KONTROL BUTONLARI */}
      <View style={styles.header}>
        <View style={styles.titleLine}>
          <View
            style={[
              styles.kindBadge,
              {
                backgroundColor: badgeBg,
                borderColor: badgeBorder,
                borderWidth: highContrast ? 1.5 : 1,
              },
            ]}
          >
            {kind === 'ayet' && (
              <Ionicons name="book-outline" size={15} color={theme.primary} />
            )}
            {kind === 'dua' && (
              <MaterialCommunityIcons
                name="book-open-page-variant"
                size={15}
                color={theme.primary}
              />
            )}
            {kind === 'esma' && (
              <MaterialCommunityIcons
                name="star-crescent"
                size={15}
                color={theme.primary}
              />
            )}
          </View>
          <Text
            numberOfLines={1}
            accessibilityLiveRegion="polite"
            style={{
              color: theme.primary,
              fontWeight: '900',
              fontSize: 11 * fontScale,
              letterSpacing: 0.6,
              flexShrink: 1,
            }}
          >
            {copied ? tL('KOPYALANDI', 'COPIED') : headerLabel}
          </Text>
        </View>

        <View style={styles.headerActions}>
          {data && !loading && (
            <>
              <ActionBtn
                onPress={handleCopy}
                label={copied ? tL('Kopyalandı', 'Copied') : tL('İçeriği kopyala', 'Copy content')}
                hint={tL('Metni panoya kopyalar', 'Copies the text to clipboard')}
                size={btnSize}
                theme={theme}
                hc={highContrast}
                active={copied}
              >
                <Ionicons
                  name={copied ? 'checkmark' : 'copy-outline'}
                  size={15}
                  color={copied ? (highContrast ? '#000000' : theme.primary) : theme.textDim}
                />
              </ActionBtn>

              <ActionBtn
                onPress={handleShare}
                label={tL('İçeriği paylaş', 'Share content')}
                hint={tL('Paylaşma menüsünü açar', 'Opens the share menu')}
                size={btnSize}
                theme={theme}
                hc={highContrast}
              >
                <Ionicons name="share-social-outline" size={15} color={theme.textDim} />
              </ActionBtn>
            </>
          )}

          <ActionBtn
            onPress={onRefresh}
            label={tL('Başka içerik göster', 'Show another content')}
            hint={tL('Yeni bir içerik yükler', 'Loads new content')}
            size={btnSize}
            theme={theme}
            hc={highContrast}
            disabled={loading}
          >
            <Animated.View style={{ transform: [{ rotate: spinDeg }] }}>
              <Ionicons name="refresh-outline" size={16} color={theme.textDim} />
            </Animated.View>
          </ActionBtn>
        </View>
      </View>

      <View
        style={[
          styles.divider,
          {
            backgroundColor: highContrast ? theme.text : theme.border,
            height: highContrast ? 1.5 : StyleSheet.hairlineWidth,
          },
        ]}
      />

      {/* YÜKLENİYOR DURUMU */}
      {loading && (
        <View style={styles.centerBox} accessibilityLiveRegion="polite">
          <ActivityIndicator size="small" color={theme.primary} />
          <Text
            style={{
              color: theme.textDim,
              fontSize: 11.5 * fontScale,
              marginTop: 8,
              fontWeight: '500',
            }}
          >
            {tL('İçerik yükleniyor…', 'Loading content…')}
          </Text>
        </View>
      )}

      {/* HATA / VERİ YOK DURUMU */}
      {!loading && !data && (
        <View style={styles.errorBox}>
          <Ionicons name="cloud-offline-outline" size={24} color={theme.textDim} />
          <Text
            style={{
              color: theme.textDim,
              fontSize: 12.5 * fontScale,
              marginTop: 6,
              textAlign: 'center',
            }}
          >
            {tL('İçerik yüklenemedi.', 'Content could not be loaded.')}
          </Text>
          <Pressable
            onPress={() => loadContent(true)}
            accessibilityRole="button"
            accessibilityLabel={tL('Tekrar dene', 'Try again')}
            style={({ pressed }) => [
              styles.retryButton,
              {
                borderColor: theme.primary,
                backgroundColor: highContrast ? '#000000' : `${theme.primary}12`,
                borderWidth: highContrast ? 1.5 : 1,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text
              style={{
                color: theme.primary,
                fontSize: 12 * fontScale,
                fontWeight: '800',
              }}
            >
              Tekrar Dene
            </Text>
          </Pressable>
        </View>
      )}

      {noTurkishWarning && (
        <Text
          style={{
            color: highContrast ? '#FFFF00' : '#D97706',
            fontSize: 11.5 * fontScale,
            marginTop: 8,
            fontStyle: 'italic',
            lineHeight: 17 * fontScale,
          }}
        >
          {tL('ⓘ Bu içerik için Türkçe çeviri yok. Arapça metni görmek için ayarlardan “Arapça metni göster” seçeneğini açın.', 'ⓘ No Turkish translation for this content. To see the Arabic text, enable “Show Arabic text” in settings.')}
        </Text>
      )}

      {/* AYET VE DUA İÇERİĞİ */}
      {!loading && data && (kind === 'ayet' || kind === 'dua') && (
        <Animated.View style={{ opacity: contentFade }}>
          <ScriptureBlocks
            arabic={arabic}
            transliteration={transliteration}
            text={text}
            kaynak={kaynak}
            showArabicBlock={showArabicBlock}
            showLatinBlock={showLatinBlock}
            showMeaningBlock={showMeaningBlock}
            arabicSize={kind === 'ayet' ? 22 : 20}
            arabicLineHeight={kind === 'ayet' ? 36 : 32}
            arabicFont={
              Platform.OS === 'ios'
                ? (kind === 'ayet' ? 'Traditional Arabic' : 'Geeza Pro')
                : 'sans-serif'
            }
            fontScale={fontScale}
            theme={theme}
            hc={highContrast}
            badgeBg={badgeBg}
            badgeBorder={badgeBorder}
          />
        </Animated.View>
      )}

      {/* ESMAÜL HÜSNA İÇERİĞİ */}
      {!loading && data && kind === 'esma' && (
        <Animated.View style={{ opacity: contentFade }}>
          <View style={styles.esmaTopRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              {esmaName ? (
                <Text
                  style={{
                    color: theme.text,
                    fontSize: 18 * fontScale,
                    fontWeight: '900',
                    letterSpacing: -0.2,
                  }}
                >
                  {esmaName}
                </Text>
              ) : null}

              {showLatinBlock && transliteration && transliteration !== esmaName ? (
                <Text
                  style={{
                    color: theme.primary,
                    fontSize: 12.5 * fontScale,
                    fontStyle: 'italic',
                    marginTop: 2,
                  }}
                >
                  {transliteration}
                </Text>
              ) : null}

              {showMeaningBlock && esmaMeaning ? (
                <Text
                  style={{
                    color: theme.textDim,
                    fontSize: 13.5 * fontScale,
                    lineHeight: 20 * fontScale,
                    marginTop: 5,
                    fontWeight: highContrast ? '600' : '500',
                  }}
                >
                  {esmaMeaning}
                </Text>
              ) : null}
            </View>

            {showArabicBlock && arabic ? (
              <View
                style={[
                  styles.esmaArabicBox,
                  {
                    backgroundColor: badgeBg,
                    borderColor: badgeBorder,
                    borderWidth: highContrast ? 1.5 : 1,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.primary,
                    fontSize: 24 * fontScale,
                    textAlign: 'center',
                    writingDirection: 'rtl',
                    fontFamily: Platform.OS === 'ios' ? 'Traditional Arabic' : 'sans-serif',
                  }}
                >
                  {arabic}
                </Text>
              </View>
            ) : null}
          </View>

          {esmaCount ? (
            <View
              style={[
                styles.sourceBadge,
                {
                  backgroundColor: badgeBg,
                  borderColor: badgeBorder,
                  borderWidth: highContrast ? 1.5 : 1,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.primary,
                  fontSize: 11 * fontScale,
                  fontWeight: '800',
                }}
              >
                Zikir adedi: {esmaCount}
              </Text>
            </View>
          ) : null}
        </Animated.View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    gap: 8,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
    minWidth: 0,
  },
  kindBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  actionIconBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: '100%',
    marginBottom: 12,
  },
  centerBox: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButton: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  sourceBadge: {
    alignSelf: 'flex-end',
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  esmaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  esmaArabicBox: {
    minWidth: 74,
    minHeight: 62,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VakitContentCard;