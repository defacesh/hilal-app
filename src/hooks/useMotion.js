// src/hooks/useMotion.js
// Uygulama tercihi + cihaz erişilebilirlik ayarını birleştiren tek hareket hook'u.
// Sistem dinleyicisi modül bazında tek kurulur; yüzlerce bileşende tekrarlanmaz.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import {
  EASE,
  MOTION,
  SPRING,
  runParallel,
  runSpring,
  runTiming,
} from '../theme/motion';

let systemReduceMotion = false;
const listeners = new Set();
let subscriptionReady = false;

function ensureSystemSubscription() {
  if (subscriptionReady) return;
  subscriptionReady = true;

  AccessibilityInfo.isReduceMotionEnabled?.()
    .then((value) => {
      systemReduceMotion = Boolean(value);
      listeners.forEach((notify) => notify(systemReduceMotion));
    })
    .catch(() => {});

  AccessibilityInfo.addEventListener?.('reduceMotionChanged', (value) => {
    systemReduceMotion = Boolean(value);
    listeners.forEach((notify) => notify(systemReduceMotion));
  });
}

/** Uygulama tercihi veya cihaz ayarı açıksa hareket azaltılır. */
export function useReducedMotion() {
  const preference = useAppStore((s) => s.reduceMotion) ?? false;
  const [system, setSystem] = useState(systemReduceMotion);

  useEffect(() => {
    listeners.add(setSystem);
    ensureSystemSubscription();
    return () => listeners.delete(setSystem);
  }, []);

  return preference || system;
}

/** Animasyon oluşturucuları reduceMotion tercihine bağlayan yardımcı API. */
export function useMotion() {
  const reduceMotion = useReducedMotion();

  const timing = useCallback(
    (value, toValue, config) =>
      runTiming(value, toValue, { reduceMotion, ...config }),
    [reduceMotion],
  );

  const spring = useCallback(
    (value, toValue, config) =>
      runSpring(value, toValue, { reduceMotion, ...config }),
    [reduceMotion],
  );

  const parallel = useCallback(
    (tracks, config) =>
      runParallel(tracks, { reduceMotion, ...config }),
    [reduceMotion],
  );

  return useMemo(() => ({
    reduceMotion,
    timing,
    spring,
    parallel,
    MOTION,
    EASE,
    SPRING,
  }), [reduceMotion, timing, spring, parallel]);
}

export default useMotion;
