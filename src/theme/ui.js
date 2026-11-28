// src/theme/ui.js
// Uygulama genelinde tutarlı UI ölçüleri ve yüzey stilleri.
// Yeni ekranlar kendi Magic number'larını yazmak yerine bu token'ları kullanır.

export const RADIUS = Object.freeze({
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 26,
  hero: 28,
  pill: 999,
});

export const SPACING = Object.freeze({
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
});

export const TOUCH = Object.freeze({
  sm: 36,
  md: 44,
  lg: 48,
  xl: 56,
});

/** İçerik moduna göre BottomNav çubuk yüksekliği. */
export const BOTTOM_NAV_HEIGHTS = Object.freeze({
  both: 68,
  icon: 56,
  label: 52,
});

export const getBottomNavHeight = (content = 'both') => (
  BOTTOM_NAV_HEIGHTS[content] ?? BOTTOM_NAV_HEIGHTS.both
);

/**
 * Scroll alanlarının aktif BottomNav arkasında kalmaması için gereken toplam alt boşluk.
 * Safe-area değeri zaten dahildir; ekranlar ekstra insets.bottom eklemez.
 */
export const getBottomNavReserve = ({
  layout = 'floating',
  content = 'both',
  bottomInset = 0,
} = {}) => {
  const barHeight = getBottomNavHeight(content);
  const outerGap = layout === 'docked' ? 0 : 16;
  const clearance = 12;
  return barHeight + outerGap + bottomInset + clearance;
};

/** Geriye dönük uyumluluk için varsayılan (yüzen + simge&metin) reserve. */
export const BOTTOM_NAV_RESERVE = getBottomNavReserve();

// Hareket token'larının tek kaynağı theme/motion.js'dir.
export { MOTION } from './motion';

/**
 * Yumuşak, sakin kart gölgesi.
 * Yüksek kontrast modunda gölge kaldırılır; kenarlık tek ayırt edicidir.
 */
export const softShadow = (highContrast = false, strong = false, color = '#000000') => {
  if (highContrast) return {};
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: strong ? 6 : 3 },
    shadowOpacity: strong ? 0.16 : 0.08,
    shadowRadius: strong ? 16 : 8,
    elevation: strong ? 5 : 2,
  };
};

/**
 * Standart kart yüzeyi. Tema değişse de aynı hiyerarşiyi korur.
 */
export const cardSurface = (theme, {
  highContrast = false,
  elevated = false,
  radius = RADIUS.lg,
  padding = SPACING.md,
  strongShadow = false,
} = {}) => ({
  backgroundColor: highContrast
    ? '#121212'
    : (elevated ? (theme.surfaceElevated || theme.surface) : theme.surface),
  borderColor: highContrast ? '#FFFFFF' : theme.border,
  borderWidth: highContrast ? 2 : 1,
  borderRadius: radius,
  padding,
  ...softShadow(highContrast, strongShadow),
});

/**
 * Verilen arka plan üzerinde okunabilir siyah/beyaz metin rengi döndürür.
 * Toggle thumb'ı ve benzeri küçük yüzeyler için kullanılır.
 */
export const readableOn = (bg) => {
  try {
    let hex = String(bg || '').replace('#', '');
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length !== 6) return '#FFFFFF';
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.62 ? '#000000' : '#FFFFFF';
  } catch {
    return '#FFFFFF';
  }
};
