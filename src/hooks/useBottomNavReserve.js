// src/hooks/useBottomNavReserve.js
// Aktif BottomNav tercihlerine göre scroll alanlarının ihtiyaç duyduğu alt boşluğu üretir.
// Safe-area değeri helper içinde dahil edilir; ekranlar tekrar insets.bottom eklemez.
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { getBottomNavReserve } from '../theme/ui';

export function useBottomNavReserve() {
  const layout = useAppStore((s) => s.navbarLayout);
  const content = useAppStore((s) => s.navbarContent);
  const insets = useSafeAreaInsets();

  return getBottomNavReserve({
    layout: layout ?? 'floating',
    content: content ?? 'both',
    bottomInset: insets.bottom,
  });
}

export default useBottomNavReserve;
