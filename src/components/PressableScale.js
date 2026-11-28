// src/components/PressableScale.js
// Uygulama genelinde tek basınç geri bildirimi:
// - Aynı yay eğrisi ve ölçek aralığı
// - reduceMotion açıksa ölçek animasyonu tamamen devre dışı
// - Eski ekran prop'ları (label / haptics / h) uyumluluk için desteklenir
// - Web'de odak halkası ve imleç, dokunmatikte haptic geri bildirimi
import React, { memo, useCallback, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '../store/useAppStore';
import { useReducedMotion } from '../hooks/useMotion';
import { SPRING, runSpring } from '../theme/motion';

const IS_WEB = Platform.OS === 'web';

const impact = (style) => {
  if (!style || useAppStore.getState().globalHaptic === false) return;
  const styles = Haptics.ImpactFeedbackStyle ?? {};
  const feedback = style === 'medium' ? styles.Medium
    : style === 'heavy' ? styles.Heavy
      : styles.Light;
  if (feedback !== undefined) Haptics.impactAsync?.(feedback)?.catch?.(() => {});
};

export const PressableScale = memo(function PressableScale({
  onPress,
  onLongPress,
  children,
  style,
  containerStyle,
  scaleTo = 0.96,
  disabled = false,
  accessibilityLabel,
  label,
  accessibilityHint,
  accessibilityState,
  accessibilityRole = 'button',
  activeOpacity = 0.85,
  delayLongPress = 400,
  haptic = 'light',
  haptics,
  h,
  reduceMotion: reduceMotionProp = false,
  hitSlop,
  testID,
}) {
  const reduceMotion = useReducedMotion() || reduceMotionProp === true;
  const [scale] = useState(() => new Animated.Value(1));

  const animate = useCallback((toValue) => {
    if (reduceMotion) {
      scale.setValue(toValue);
      return;
    }
    runSpring(scale, toValue, {
      useNativeDriver: !IS_WEB,
      config: SPRING.snappy,
    });
  }, [reduceMotion, scale]);

  const pressIn = useCallback(() => animate(scaleTo), [animate, scaleTo]);
  const pressOut = useCallback(() => animate(1), [animate]);

  const handlePress = useCallback((event) => {
    impact(haptics ?? h ?? haptic);
    onPress?.(event);
  }, [onPress, haptic, haptics, h]);

  const handleLongPress = useCallback((event) => {
    onLongPress?.(event);
  }, [onLongPress]);

  return (
    <Animated.View
      style={[containerStyle, !reduceMotion && { transform: [{ scale }] }]}
    >
      <Pressable
        testID={testID}
        hitSlop={hitSlop}
        onPress={handlePress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onLongPress={onLongPress ? handleLongPress : undefined}
        delayLongPress={delayLongPress}
        disabled={disabled}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={accessibilityState}
        style={(state) => [
          typeof style === 'function' ? style(state) : style,
          state.pressed && !disabled && { opacity: activeOpacity },
          IS_WEB && { cursor: disabled ? 'default' : 'pointer' },
          IS_WEB && state.focused && styles.focusRing,
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  focusRing: {
    outlineStyle: 'solid',
    outlineWidth: 2,
    outlineOffset: 2,
    outlineColor: '#2563EB',
    borderRadius: 12,
  },
});

export default PressableScale;
