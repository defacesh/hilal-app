// src/components/DuaToolbar.js
import React, { memo, useState, useRef, useEffect, useCallback } from 'react';
import { StyleSheet, Pressable, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText as Text } from './AppText';
import { useAppStore, useTheme } from '../store/useAppStore';
import { softShadow, TOUCH } from '../theme/ui';

export const DUA_FONT_SCALES = {
  small: 0.9,
  normal: 1,
  large: 1.15,
};

const FONT_SIZES = [
  { id: 'small', label: 'A-', hint: 'Yazı boyutunu küçültür', scale: DUA_FONT_SCALES.small },
  { id: 'normal', label: 'A', hint: 'Varsayılan yazı boyutu', scale: DUA_FONT_SCALES.normal },
  { id: 'large', label: 'A+', hint: 'Yazı boyutunu büyütür', scale: DUA_FONT_SCALES.large },
];

const SHADOW_SUBTLE = {
  ...softShadow(false),
  ...Platform.select({
    web: { boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
    default: {},
  }),
};

export const DuaToolbar = memo(function DuaToolbar({
  fontScaleId = 'normal',
  onFontSizeChange,
  onCopy,
  onShare,
  theme: themeProp,
  highContrast: hcProp,
  largeTouchTargets: bigProp,
  haptic,
}) {
  const storeTheme = useTheme();
  const storeHc = useAppStore((s) => s.highContrast) ?? false;
  const storeBig = useAppStore((s) => s.largeTouchTargets) ?? false;

  const theme = themeProp || storeTheme;
  const highContrast = hcProp ?? storeHc;
  const big = bigProp ?? storeBig;

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  const handleCopy = useCallback(() => {
    haptic?.();
    onCopy?.();
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
  }, [haptic, onCopy]);

  const btnSize = big ? TOUCH.md : TOUCH.sm;
  const iconSize = big ? 20 : 18;
  const borderColor = highContrast ? theme.text : theme.border;
  const containerBg = highContrast ? '#121212' : (theme.surfaceElevated || theme.surface);
  const idleBtnBg = highContrast ? '#000000' : theme.surface;
  const activeFg = highContrast ? '#000000' : (theme.onPrimary || '#FFFFFF');

  return (
    <View
      style={[
        styles.toolbarContainer,
        {
          backgroundColor: containerBg,
          borderColor,
          borderWidth: highContrast ? 2 : 1,
        },
        !highContrast && SHADOW_SUBTLE,
      ]}
    >
      {/* Yazı Boyutu Kontrolleri */}
      <View
        style={styles.fontGroup}
        accessibilityRole="radiogroup"
        accessibilityLabel="Yazı boyutu seçenekleri"
      >
        {FONT_SIZES.map((f) => {
          const isSelected = fontScaleId === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => {
                if (isSelected) return;
                haptic?.();
                onFontSizeChange?.(f.id, f.scale);
              }}
              style={({ pressed }) => [
                styles.fontBtn,
                {
                  minWidth: btnSize,
                  height: btnSize,
                  backgroundColor: isSelected ? theme.primary : idleBtnBg,
                  borderColor: isSelected ? (highContrast ? theme.text : theme.primary) : borderColor,
                  borderWidth: highContrast ? 2 : 1,
                },
                pressed && { opacity: 0.78 },
              ]}
              accessibilityRole="radio"
              accessibilityLabel={`Yazı boyutu ${f.label}`}
              accessibilityHint={f.hint}
              accessibilityState={{ selected: isSelected, checked: isSelected }}
            >
              <Text
                style={[
                  styles.fontBtnText,
                  {
                    fontSize: big ? 14 : 13,
                    color: isSelected ? activeFg : theme.text,
                    fontWeight: isSelected || highContrast ? '900' : '700',
                  },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Aksiyon Butonları (Kopyala & Paylaş) */}
      {(typeof onCopy === 'function' || typeof onShare === 'function') && (
        <View style={styles.actionGroup}>
          {typeof onCopy === 'function' && (
            <Pressable
              onPress={handleCopy}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  width: btnSize,
                  height: btnSize,
                  borderColor: copied ? theme.primary : borderColor,
                  borderWidth: highContrast ? 2 : 1,
                  backgroundColor: copied ? `${theme.primary}1A` : idleBtnBg,
                },
                pressed && { opacity: 0.78 },
              ]}
              accessibilityRole="button"
              accessibilityLabel={copied ? 'Metin kopyalandı' : 'Metni kopyala'}
              accessibilityHint="Dua metnini panoya kopyalar"
            >
              <Ionicons
                name={copied ? 'checkmark' : 'copy-outline'}
                size={iconSize}
                color={copied ? theme.primary : theme.text}
              />
            </Pressable>
          )}

          {typeof onShare === 'function' && (
            <Pressable
              onPress={() => {
                haptic?.();
                onShare();
              }}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  width: btnSize,
                  height: btnSize,
                  borderColor,
                  borderWidth: highContrast ? 2 : 1,
                  backgroundColor: idleBtnBg,
                },
                pressed && { opacity: 0.78 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Paylaş"
              accessibilityHint="Dua metnini paylaşma menüsünü açar"
            >
              <Ionicons name="share-outline" size={iconSize} color={theme.text} />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  toolbarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 14,
    gap: 12,
  },
  fontGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fontBtn: {
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  fontBtnText: {
    letterSpacing: -0.2,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});