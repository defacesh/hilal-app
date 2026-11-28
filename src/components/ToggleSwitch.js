// src/components/ToggleSwitch.js
// RN Switch yerine kullanılan, uygulama temasıyla tam uyumlu özel toggle.
// - Kapalı durum: dolu kenarlık, koyu gövde ve beyaz thumb içinde "–" ikonu.
// - Açık durum: tema vurgu rengi, check ikonu ve hafif spring geçişi.
// - Basınca thumb küçülür; reduceMotion açıksa tüm geçişler anında olur.
// - Yüksek kontrastta gölge yerine kalın kenarlık ve kesin renkler.
// - largeTouchTargets açıksa daha büyük dokunma alanı ve daha kalın gövde.
// - Haptics, kullanıcının global titreşim tercihine uyar.
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  useAppStore,
  useGlobalHaptic,
  useTheme,
} from '../store/useAppStore';
import { readableOn } from '../theme/ui';
import { EASE, MOTION, SPRING, runSpring, runTiming } from '../theme/motion';
import { useReducedMotion } from '../hooks/useMotion';

const IS_WEB = Platform.OS === 'web';

export const ToggleSwitch = memo(function ToggleSwitch({
  value = false,
  onValueChange,
  disabled = false,
  haptic = true,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}) {
  const theme = useTheme();
  const highContrast = useAppStore((s) => s.highContrast) ?? false;
  const reduceMotion = useReducedMotion();
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;
  const hapticEnabled = useGlobalHaptic();

  const checked = Boolean(value);
  const width = largeTouchTargets ? 62 : 52;
  const height = largeTouchTargets ? 36 : 32;
  const padding = 3;
  const thumbSize = height - padding * 2;
  const travel = width - thumbSize - padding * 2;

  const onTrack = highContrast ? '#FFFF00' : (theme.primary || '#10B981');
  const offTrack = highContrast ? '#000000' : (theme.border || '#CBD5E1');
  const onBorder = highContrast ? '#FFFFFF' : onTrack;
  const offBorder = highContrast ? '#FFFFFF' : (theme.textMuted || '#6B7280');
  const onThumb = highContrast
    ? (theme.onPrimary || '#000000')
    : readableOn(onTrack);
  const offThumb = '#FFFFFF';
  const onIconColor = highContrast ? onTrack : readableOn(onThumb);
  const offIconColor = highContrast ? '#000000' : readableOn(offThumb);

  // Animated.Value'ları render sırasında ref üzerinden okumamak için lazy state.
  const [progress] = useState(() => new Animated.Value(checked ? 1 : 0));
  const [thumbScale] = useState(() => new Animated.Value(1));
  const animationRef = useRef(null);
  const scaleAnimRef = useRef(null);

  useEffect(() => {
    animationRef.current?.stop();
    animationRef.current = runSpring(progress, checked ? 1 : 0, {
      reduceMotion,
      useNativeDriver: false, // renk/genişlik interpolasyonu nedeniyle JS sürücüsü
      config: SPRING.gentle,
    });
    return () => animationRef.current?.stop();
  }, [checked, progress, reduceMotion]);

  useEffect(() => () => {
    animationRef.current?.stop();
    scaleAnimRef.current?.stop();
  }, []);

  const animateThumbScale = useCallback((toValue) => {
    scaleAnimRef.current?.stop();
    scaleAnimRef.current = runTiming(thumbScale, toValue, {
      reduceMotion,
      duration: MOTION.fast,
      easing: EASE.standard,
      useNativeDriver: false,
    });
  }, [reduceMotion, thumbScale]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    if (haptic && hapticEnabled) {
      Haptics.selectionAsync?.()?.catch?.(() => {});
    }
    onValueChange?.(!checked);
  }, [checked, disabled, haptic, hapticEnabled, onValueChange]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [padding, padding + travel],
  });
  const trackBackground = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offTrack, onTrack],
    extrapolate: 'clamp',
  });
  const trackBorder = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offBorder, onBorder],
    extrapolate: 'clamp',
  });
  const trackBorderWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [highContrast ? 2 : 1.5, highContrast ? 2 : 1],
    extrapolate: 'clamp',
  });
  const thumbBackground = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [offThumb, onThumb],
    extrapolate: 'clamp',
  });
  const thumbBorder = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [highContrast ? '#000000' : offBorder, highContrast ? '#000000' : onBorder],
    extrapolate: 'clamp',
  });
  const offOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const onOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const offIconScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.6],
    extrapolate: 'clamp',
  });
  const onIconScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
    extrapolate: 'clamp',
  });
  const hint = accessibilityHint
    || (checked ? 'Kapatmak için dokunun' : 'Açmak için dokunun');

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      onPressIn={() => animateThumbScale(0.9)}
      onPressOut={() => animateThumbScale(1)}
      disabled={disabled}
      focusable={!disabled}
      hitSlop={4}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={hint}
      accessibilityState={{ checked, disabled: !!disabled }}
      style={({ pressed, focused }) => [
        styles.touch,
        {
          minHeight: largeTouchTargets ? 48 : 44,
          minWidth: width + 8,
          opacity: disabled ? 0.55 : 1,
        },
        pressed && !disabled && styles.pressed,
        IS_WEB && focused && {
          outlineStyle: 'solid',
          outlineWidth: 2,
          outlineColor: theme.primary,
          outlineOffset: 2,
          borderRadius: 12,
        },
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.track,
          {
            width,
            height,
            borderRadius: height / 2,
            borderWidth: trackBorderWidth,
            backgroundColor: trackBackground,
            borderColor: trackBorder,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumbSize,
              height: thumbSize,
              borderRadius: thumbSize / 2,
              backgroundColor: thumbBackground,
              borderWidth: highContrast ? 2 : 1,
              borderColor: thumbBorder,
              transform: [{ translateX }, { scale: thumbScale }],
            },
            !highContrast && !IS_WEB && styles.thumbShadow,
          ]}
        >
          <Animated.View style={[styles.icon, { opacity: offOpacity, transform: [{ scale: offIconScale }] }]}>
            <Ionicons name="remove" size={Math.round(thumbSize * 0.58)} color={offIconColor} />
          </Animated.View>
          <Animated.View style={[styles.icon, styles.iconOverlay, { opacity: onOpacity, transform: [{ scale: onIconScale }] }]}>
            <Ionicons name="checkmark" size={Math.round(thumbSize * 0.62)} color={onIconColor} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  touch: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.9,
  },
  track: {
    justifyContent: 'center',
  },
  thumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOverlay: {
    position: 'absolute',
    ...StyleSheet.absoluteFillObject,
  },
  thumbShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.24,
    shadowRadius: 3,
    elevation: 2,
  },
});

export default ToggleSwitch;
