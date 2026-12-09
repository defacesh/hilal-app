// src/components/BottomNav.js
// Uygulama kökünde tek kez render edilen merkezi alt navigasyon.
// Yüzey, yerleşim ve içerik modu useAppStore'dan okunur; tüm renkler aktif temadan gelir.
import React, { memo, useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText as Text } from './AppText';
import { PressableScale } from './PressableScale';
import { useReducedMotion } from '../hooks/useMotion';
import { EASE, MOTION } from '../theme/motion';
import { getBottomNavHeight, RADIUS, readableOn, softShadow } from '../theme/ui';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../i18n/TranslationContext';

const SIDE_MARGIN = 20;
const BOTTOM_GAP = 16;
const HORIZONTAL_PAD = 8;
const ICON_LABEL_GAP = 4;
const NOOP = () => {};

const VERTICAL_PAD = Object.freeze({ both: 8, icon: 6, label: 8 });
const PILL_HEIGHTS = Object.freeze({ both: 52, icon: 44, label: 36 });
const ICON_SIZES = Object.freeze({ both: 20, icon: 22 });
const LABEL_SIZES = Object.freeze({ both: 11, label: 13 });

const TAB_DEFS = Object.freeze([
  { id: 'home', icon: 'home-outline', activeIcon: 'home', tr: 'Ana Sayfa', en: 'Home' },
  { id: 'tools', icon: 'grid-outline', activeIcon: 'grid', tr: 'Araçlar', en: 'Tools' },
  { id: 'settings', icon: 'settings-outline', activeIcon: 'settings', tr: 'Ayarlar', en: 'Settings' },
]);

/** Tema token'ından rgba üretir; hex olmayan değerlerde güvenli fallback. */
const withAlpha = (color, alpha) => {
  const hex = String(color || '').replace('#', '').trim();
  const full = hex.length === 3
    ? hex.split('').map((char) => char + char).join('')
    : hex;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(255, 255, 255, ${alpha})`;
  }

  const value = parseInt(full, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const BottomNavTab = memo(function BottomNavTab({
  tab, active, onPress, theme, fontScale, highContrast, reduceMotion,
  progress, content, pillHeight,
}) {
  const disabled = !onPress;
  const handlePress = active ? NOOP : onPress;
  const accent = theme.primary || theme.text;

  const activeBg = highContrast ? accent : withAlpha(accent, 0.16);
  const activeBorder = highContrast ? accent : withAlpha(accent, 0.35);
  const activeFg = highContrast ? readableOn(accent) : accent;
  const idleFg = highContrast
    ? theme.text
    : (theme.textMuted || theme.text);

  const fg = active ? activeFg : idleFg;
  const transparent = 'rgba(0, 0, 0, 0)';
  const showIcon = content !== 'label';
  const showLabel = content !== 'icon';

  return (
    <View style={styles.column}>
      <PressableScale
        onPress={handlePress}
        disabled={disabled}
        haptic={active ? null : 'light'}
        accessibilityRole="tab"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: active, disabled }}
        containerStyle={styles.pressContainer}
        style={styles.press}
        reduceMotion={reduceMotion}
        scaleTo={0.97}
      >
        <Animated.View
          style={[
            styles.pill,
            {
              height: pillHeight,
              backgroundColor: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [transparent, activeBg],
              }),
              borderColor: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [transparent, activeBorder],
              }),
            },
          ]}
        >
          {showIcon ? (
            <Ionicons
              name={active ? tab.activeIcon : tab.icon}
              size={ICON_SIZES[content] ?? ICON_SIZES.both}
              color={fg}
            />
          ) : null}
          {showLabel ? (
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: fg,
                  fontSize: Math.round(LABEL_SIZES[content] * fontScale),
                  fontWeight: content === 'label' ? '600' : (active ? '700' : '600'),
                  lineHeight: Math.round((content === 'label' ? 17 : 13) * fontScale),
                },
              ]}
            >
              {tab.label}
            </Text>
          ) : null}
        </Animated.View>
      </PressableScale>
    </View>
  );
});

export const BottomNav = memo(function BottomNav({
  active = 'home',
  onHome,
  onTools,
  onSettings,
  theme,
  fontScale = 1,
  highContrast = false,
  reduceMotion = false,
  blurTarget,
}) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const systemReduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion || systemReduceMotion;

  const surface = useAppStore((s) => s.navbarSurface) ?? 'frosted';
  const layout = useAppStore((s) => s.navbarLayout) ?? 'floating';
  const content = useAppStore((s) => s.navbarContent) ?? 'both';
  const { language } = useTranslation();
  const tabs = TAB_DEFS.map((tab) => ({ ...tab, label: (language || 'tr') === 'en' ? tab.en : tab.tr }));

  const handlers = { home: onHome, tools: onTools, settings: onSettings };
  const [progresses] = useState(() =>
    TAB_DEFS.map((tab) => new Animated.Value(active === tab.id ? 1 : 0))
  );

  useEffect(() => {
    const targets = TAB_DEFS.map((tab) => (active === tab.id ? 1 : 0));

    if (shouldReduceMotion) {
      targets.forEach((value, index) => progresses[index].setValue(value));
      return undefined;
    }

    const transition = Animated.parallel(
      targets.map((value, index) =>
        Animated.timing(progresses[index], {
          toValue: value,
          duration: MOTION.fast + 50,
          easing: EASE.enter,
          useNativeDriver: false,
        })
      )
    );

    transition.start();
    return () => transition.stop();
  }, [active, shouldReduceMotion, progresses]);

  const isWeb = Platform.OS === 'web';
  const isDocked = layout === 'docked';
  const useNativeBlur = surface === 'frosted' && !isWeb && !highContrast;

  const themeSurface = theme.surface || theme.background;
  const themeBorder = highContrast
    ? theme.text
    : (theme.border || withAlpha(theme.text, 0.12));
  const backgroundColor = highContrast || surface === 'solid'
    ? themeSurface
    : withAlpha(themeSurface, 0.65);
  // Koyu temada açık theme.text ile gölge, çubuğun etrafında parlak bir halo
  // (glow) oluşturuyordu. Gölge yalnızca açık temada, hafif siyah tonla kalır.
  const navbarShadow = theme.isLight && !highContrast && !isDocked
    ? (isWeb
      ? { boxShadow: `0 8px 32px ${withAlpha(theme.text, 0.14)}` }
      : softShadow(false, false, withAlpha(theme.text, 0.14)))
    : null;

  const floatingWidth = Math.max(0, Math.min(windowWidth - SIDE_MARGIN * 2, 480));
  const barHeight = getBottomNavHeight(content) + (isDocked ? insets.bottom : 0);
  const verticalPad = VERTICAL_PAD[content] ?? VERTICAL_PAD.both;
  const pillHeight = PILL_HEIGHTS[content] ?? PILL_HEIGHTS.both;

  const barStyle = [
    styles.bar,
    {
      height: barHeight,
      backgroundColor,
      borderColor: themeBorder,
      paddingHorizontal: HORIZONTAL_PAD,
      paddingTop: verticalPad,
      paddingBottom: isDocked ? verticalPad + insets.bottom : verticalPad,
    },
    isDocked
      ? {
          borderRadius: 0,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderTopWidth: 1,
          borderLeftWidth: 0,
          borderRightWidth: 0,
          borderBottomWidth: 0,
        }
      : {
          borderRadius: RADIUS.pill,
          borderWidth: 1,
        },
    navbarShadow,
    isWeb && surface === 'frosted'
      ? {
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        }
      : null,
  ];

  const renderTabs = () => tabs.map((tab, index) => (
    <BottomNavTab
      key={tab.id}
      tab={tab}
      active={active === tab.id}
      onPress={handlers[tab.id]}
      theme={theme}
      fontScale={fontScale}
      highContrast={highContrast}
      reduceMotion={shouldReduceMotion}
      progress={progresses[index]}
      content={content}
      pillHeight={pillHeight}
    />
  ));

  return (
    <View
      style={[
        styles.outer,
        isDocked
          ? styles.outerDocked
          : {
              width: floatingWidth,
              left: (windowWidth - floatingWidth) / 2,
              bottom: BOTTOM_GAP + insets.bottom,
            },
      ]}
    >
      {useNativeBlur ? (
        <BlurView
          intensity={50}
          tint={theme.isLight ? 'light' : 'dark'}
          blurTarget={blurTarget}
          blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
          style={barStyle}
          accessibilityRole="tablist"
        >
          {renderTabs()}
        </BlurView>
      ) : (
        <View style={barStyle} accessibilityRole="tablist">
          {renderTabs()}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    bottom: 0,
  },
  outerDocked: {
    left: 0,
    right: 0,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    overflow: 'hidden',
  },
  column: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  press: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ICON_LABEL_GAP,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  label: {
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default BottomNav;
