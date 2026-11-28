// src/theme/motion.js
// Uygulama genelinde tek hareket dili: süreler, easing'ler ve güvenli
// animasyon çalıştırıcılar. reduceMotion açıkken animasyon atlanır ve
// değer doğrudan hedefe set edilir.
import { Animated, Easing } from 'react-native';

export const MOTION = Object.freeze({
  fast: 160,
  normal: 240,
  slow: 360,
  entrance: 280,
  stagger: 40,
  toast: 220,
  refresh: 420,
  loop: 2400,
});

export const EASE = Object.freeze({
  standard: Easing.out(Easing.cubic),
  enter: Easing.bezier(0.22, 1, 0.36, 1),
  exit: Easing.in(Easing.cubic),
  gentle: Easing.inOut(Easing.ease),
  linear: Easing.linear,
});

export const SPRING = Object.freeze({
  gentle: Object.freeze({ damping: 22, stiffness: 300, mass: 0.6 }),
  snappy: Object.freeze({ speed: 60, bounciness: 5 }),
});

const timingConfig = (toValue, {
  duration = MOTION.normal,
  easing = EASE.standard,
  useNativeDriver = true,
  ...rest
} = {}) => ({
  toValue,
  duration,
  easing,
  useNativeDriver,
  ...rest,
});

/**
 * Tek bir Animated.Value'u timing ile hedefe taşır.
 * reduceMotion açıksa animasyon oluşturulmadan değer set edilir.
 */
export const runTiming = (value, toValue, {
  reduceMotion = false,
  ...config
} = {}) => {
  if (reduceMotion) {
    value.setValue(toValue);
    return null;
  }
  const animation = Animated.timing(value, timingConfig(toValue, config));
  animation.start();
  return animation;
};

/**
 * Spring geçişi. config, SPRING.gentle veya SPRING.snappy olabilir.
 */
export const runSpring = (value, toValue, {
  reduceMotion = false,
  useNativeDriver = true,
  config = SPRING.gentle,
  ...rest
} = {}) => {
  if (reduceMotion) {
    value.setValue(toValue);
    return null;
  }
  const animation = Animated.spring(value, {
    toValue,
    useNativeDriver,
    ...config,
    ...rest,
  });
  animation.start();
  return animation;
};

/**
 * Birden fazla timing animasyonunu parallel başlatır.
 * tracks: [{ value, toValue, duration?, easing?, delay? }, ...]
 */
export const runParallel = (tracks, { reduceMotion = false } = {}) => {
  if (reduceMotion) {
    tracks.forEach(({ value, toValue }) => value.setValue(toValue));
    return null;
  }
  const composite = Animated.parallel(
    tracks.map(({ value, toValue, ...config }) =>
      Animated.timing(value, timingConfig(toValue, config))),
  );
  composite.start();
  return composite;
};
