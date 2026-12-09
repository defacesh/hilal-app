// src/components/SpotlightTour.js
// Adım adım "nerede ne var" turu: hedef öğeyi spotlight ile vurgular,
// altında/üstünde açıklayıcı bir ipucu kartı gösterir.
import React, { memo, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText as Text } from './AppText';
import { tL } from '../i18n/TranslationContext';

const USE_NATIVE = Platform.OS !== 'web';

const SHADOW_LG = Platform.select({
  web: { boxShadow: '0 18px 40px rgba(0,0,0,0.18)' },
  default: { shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.18, shadowRadius: 24, elevation: 8 },
});

const withAlpha = (color, alpha) => {
  const hex = String(color || '').replace('#', '').trim();
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(128, 128, 128, ${alpha})`;
  const v = parseInt(full, 16);
  return `rgba(${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}, ${alpha})`;
};

const SpotlightTour = memo(function SpotlightTour({
  visible, steps, onFinish, theme, fontScale = 1, highContrast = false,
}) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const [tipHeight, setTipHeight] = useState(0);
  const [anim] = useState(() => new Animated.Value(0));
  const { height: winHeight, width: winWidth } = useWindowDimensions();
  const step = steps[index];

  useEffect(() => {
    if (!visible || !step) return undefined;
    const target = step.ref?.current;
    if (!target || !target.measureInWindow) { setRect(null); return undefined; }
    let cancelled = false;
    let attempts = 0;
    let timer = null;
    const measure = () => {
      if (cancelled) return;
      try {
        target.measureInWindow((x, y, width, height) => {
          if (cancelled) return;
          if (width > 0 && height > 0) { setRect({ x, y, width, height }); return; }
          if (attempts < 3) { attempts += 1; timer = setTimeout(measure, 200); }
          else setRect(null);
        });
      } catch { setRect(null); }
    };
    timer = setTimeout(measure, 120);
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [visible, index, step, winWidth, winHeight]);

  useEffect(() => {
    if (!visible) return undefined;
    anim.setValue(0);
    const a = Animated.timing(anim, {
      toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE,
    });
    a.start();
    return () => a.stop();
  }, [visible, index, anim]);

  if (!visible || !step) return null;

  const pad = 8;
  const rawHole = rect ? {
    x: Math.max(0, rect.x - pad),
    y: Math.max(0, rect.y - pad),
    w: rect.width + pad * 2,
    h: rect.height + pad * 2,
  } : null;
  // Hedef ekran dışındaysa (ör. aşağıda kalmışsa) spotlight gösterme;
  // aksi halde ipucu kartı ekran dışına taşabilir.
  const hole = rawHole && rawHole.y + rawHole.h > 80 && rawHole.y < winHeight - 80
    ? rawHole
    : null;

  const cardEstimate = tipHeight || 250;
  const spaceBelow = hole ? winHeight - (hole.y + hole.h) : winHeight;
  const spaceAbove = hole ? hole.y : winHeight;
  const below = hole ? (spaceBelow >= cardEstimate + 20 || spaceBelow >= spaceAbove) : true;
  const desiredTop = hole
    ? (below ? hole.y + hole.h + 14 : hole.y - cardEstimate - 14)
    : Math.round(winHeight * 0.24);
  // Kart hiçbir zaman ekran dışına taşmaz; böylece butonlar her zaman erişilebilir.
  const tooltipTop = Math.min(
    Math.max(12, desiredTop),
    Math.max(12, winHeight - cardEstimate - 12),
  );

  const isLast = index >= steps.length - 1;
  const accent = theme.primary;
  const animStyle = {
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [below ? -8 : 8, 0] }),
    }],
  };
  const descMaxHeight = Math.max(56, Math.min(150, winHeight * 0.22));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onFinish} statusBarTranslucent>
      <View style={{ flex: 1 }}>
        {hole ? (
          <>
            <View style={[styles.dim, { left: 0, right: 0, top: 0, height: hole.y }]} />
            <View style={[styles.dim, { left: 0, right: 0, top: hole.y + hole.h, bottom: 0 }]} />
            <View style={[styles.dim, { left: 0, width: hole.x, top: hole.y, height: hole.h }]} />
            <View style={[styles.dim, { left: hole.x + hole.w, right: 0, top: hole.y, height: hole.h }]} />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute', left: hole.x, top: hole.y, width: hole.w, height: hole.h,
                borderRadius: 20, borderWidth: 2, borderColor: accent,
              }}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: hole.x - 4, top: hole.y - 4,
                width: hole.w + 8, height: hole.h + 8,
                borderRadius: 24, borderWidth: 6,
                borderColor: withAlpha(accent, 0.18),
              }}
            />
          </>
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.dim]} />
        )}

        <Animated.View
          style={[
            {
              position: 'absolute', left: 0, right: 0, top: tooltipTop,
              paddingHorizontal: 16, alignItems: 'center',
            },
            animStyle,
          ]}
        >
          <View
            onLayout={(e) => {
              const h = Math.round(e.nativeEvent.layout.height);
              if (h > 0 && Math.abs(h - tipHeight) > 2) setTipHeight(h);
            }}
            style={{
              width: '100%', maxWidth: 440,
              backgroundColor: theme.surface,
              borderRadius: 20, padding: 16,
              maxHeight: Math.max(180, winHeight - 24),
              borderWidth: highContrast ? 2 : 1,
              borderColor: highContrast ? theme.text : withAlpha(accent, 0.35),
              ...SHADOW_LG,
            }}
          >
          {hole ? (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: below ? -7 : undefined,
                bottom: below ? undefined : -7,
                left: '50%',
                marginLeft: -7,
                width: 14, height: 14,
                backgroundColor: theme.surface,
                transform: [{ rotate: '45deg' }],
                borderTopWidth: highContrast ? 2 : 1,
                borderLeftWidth: highContrast ? 2 : 1,
                borderColor: highContrast ? theme.text : withAlpha(accent, 0.35),
              }}
            />
          ) : null}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{
              width: 36, height: 36, borderRadius: 13,
              alignItems: 'center', justifyContent: 'center',
              backgroundColor: withAlpha(accent, highContrast ? 0 : 0.12),
              borderWidth: highContrast ? 2 : 1,
              borderColor: highContrast ? theme.text : withAlpha(accent, 0.25),
            }}>
              <Ionicons name={step.icon || 'bulb-outline'} size={18} color={accent} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: accent, fontSize: 10 * fontScale, fontWeight: '900', letterSpacing: 0.8 }}>
                {tL('İPUCU', 'TIP')} {index + 1}/{steps.length}
              </Text>
              <Text style={{ color: theme.text, fontSize: 15.5 * fontScale, fontWeight: '900', marginTop: 2 }} numberOfLines={2}>
                {step.title}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onFinish}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={tL('Turu kapat', 'Close tour')}
              style={{
                width: 30, height: 30, borderRadius: 15,
                alignItems: 'center', justifyContent: 'center',
                backgroundColor: withAlpha(theme.text, 0.06),
              }}
            >
              <Ionicons name="close" size={16} color={theme.textDim} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ maxHeight: descMaxHeight, marginTop: 10 }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={{ color: theme.textDim, fontSize: 12.5 * fontScale, lineHeight: 18 * fontScale }}>
              {step.desc}
            </Text>
          </ScrollView>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1, overflow: 'hidden' }}>
              {steps.length <= 8 ? steps.map((st, i) => (
                <View
                  key={st.key}
                  style={{
                    width: i === index ? 16 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: i === index ? accent : withAlpha(theme.text, 0.2),
                  }}
                />
              )) : null}
            </View>
            <TouchableOpacity onPress={onFinish} hitSlop={8} accessibilityRole="button" style={{ marginRight: 10 }}>
              <Text style={{ color: theme.textDim, fontSize: 12.5 * fontScale, fontWeight: '700' }}>
                {tL('Atla', 'Skip')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { if (isLast) onFinish(); else setIndex((i) => i + 1); }}
              accessibilityRole="button"
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 4,
                backgroundColor: accent, borderRadius: 10,
                paddingHorizontal: 14, paddingVertical: 8,
              }}
            >
              <Text style={{ color: theme.onPrimary || '#FFFFFF', fontSize: 12.5 * fontScale, fontWeight: '800' }}>
                {isLast ? tL('Bitir', 'Done') : tL('Sonraki', 'Next')}
              </Text>
              <Ionicons
                name={isLast ? 'checkmark' : 'arrow-forward'}
                size={13}
                color={theme.onPrimary || '#FFFFFF'}
              />
            </TouchableOpacity>
          </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  dim: { position: 'absolute', backgroundColor: 'rgba(6,10,14,0.62)' },
});

export default SpotlightTour;
