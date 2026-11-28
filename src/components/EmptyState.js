// src/components/EmptyState.js
// Arama/listeler için ortak boş durum yüzeyi.
// Dualar, Esmaülhusna ve Namaz Rehberi'ndeki kopya bileşenler burada birleşir:
// aynı ikon dairesi, aynı tipografi, aynı yüksek-kontrast davranışı.
import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText as Text } from './AppText';
import { PressableScale } from './PressableScale';
import { RADIUS, SPACING } from '../theme/ui';

export const EmptyState = memo(function EmptyState({
  icon = 'search-outline',
  title,
  subtitle,
  actionLabel,
  onAction,
  theme,
  highContrast = false,
  fontScale = 1,
  accent,
  compact = false,
  style,
}) {
  const tint = accent || theme?.primary || '#F59E0B';
  const fs = (n) => Math.max(1, Math.round(n * fontScale));
  const iconSize = compact ? 44 : 34;

  return (
    <View style={[styles.box, compact && styles.compact, style]}>
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: theme?.primaryGlow || theme?.surfaceElevated || `${tint}14`,
            borderColor: highContrast ? (theme?.text || '#FFFFFF') : tint,
            borderWidth: highContrast ? 2 : 0,
          },
        ]}
      >
        <Ionicons name={icon} size={fs(iconSize)} color={tint} />
      </View>
      <Text style={[styles.title, { color: theme?.text, fontSize: fs(18) }]}>{title}</Text>
      {!!subtitle ? (
        <Text
          style={[
            styles.subtitle,
            {
              color: theme?.textDim,
              fontSize: fs(14.5),
              lineHeight: fs(21),
              fontWeight: highContrast ? '700' : '500',
            },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
      {!!actionLabel && !!onAction ? (
        <PressableScale
          onPress={onAction}
          accessibilityLabel={actionLabel}
          style={[styles.action, { backgroundColor: tint }]}
        >
          <Text
            style={[
              styles.actionText,
              { color: highContrast ? '#000000' : '#FFFFFF', fontSize: fs(14.5) },
            ]}
          >
            {actionLabel}
          </Text>
        </PressableScale>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 56,
    paddingBottom: SPACING.xl + 10,
    paddingHorizontal: SPACING.xxl + 4,
  },
  compact: {
    padding: SPACING.xxl + 12,
  },
  iconWrap: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md + 4,
  },
  title: {
    fontWeight: '800',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  action: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl + 4,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.pill,
  },
  actionText: {
    fontWeight: '800',
  },
});

export default EmptyState;
