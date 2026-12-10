// App.js — Optimize edilmiş ve New Architecture uyumlu
if (__DEV__) {
  const defaultHandler = global.ErrorUtils?.getGlobalHandler?.();
  global.ErrorUtils?.setGlobalHandler?.((error, isFatal) => {
    console.log('=== GLOBAL HATA ===');
    console.log('Mesaj:', error?.message);
    console.log('Stack:', error?.stack);
    console.log('Fatal:', isFatal);
    if (defaultHandler) defaultHandler(error, isFatal);
  });
}

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
} from 'react';

import {
  AppState,
  BackHandler,
  Platform,
  Pressable,
  StatusBar,
  View,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { BlurTargetView } from 'expo-blur';

import { AppText as Text } from './src/components/AppText';
import { BottomNav } from './src/components/BottomNav';
import { useAppStore, useTheme } from './src/store/useAppStore';
import { getNotifications, sendRegaipKandilGreetingOnce, reschedulePrayerNotificationsForLanguage } from './src/services/prayerNotifications';
import { isRegaipKandiliDay } from './src/utils/kandil';
import { TranslationProvider, useTranslation } from './src/i18n/TranslationContext';

// İlk açılış hızı için kritik ekranlar
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';

const MemoHome = React.memo(HomeScreen);

/* ================================================================
   Splash kontrolü
   ================================================================ */
SplashScreen.preventAutoHideAsync().catch(() => {});

/* ================================================================
   Font Haritası
   ================================================================ */
const ESSENTIAL_FONTS = {
  'Lexend-Regular': require('./assets/fonts/Lexend-Regular.ttf'),
  'Lexend-Bold': require('./assets/fonts/Lexend-Bold.ttf'),
};

const EXTRA_FONTS = {
  'Lexend-Thin': require('./assets/fonts/Lexend-Thin.ttf'),
  'Lexend-ExtraLight': require('./assets/fonts/Lexend-ExtraLight.ttf'),
  'Lexend-Light': require('./assets/fonts/Lexend-Light.ttf'),
  'Lexend-Medium': require('./assets/fonts/Lexend-Medium.ttf'),
  'Lexend-SemiBold': require('./assets/fonts/Lexend-SemiBold.ttf'),
  'Lexend-ExtraBold': require('./assets/fonts/Lexend-ExtraBold.ttf'),
  'Lexend-Black': require('./assets/fonts/Lexend-Black.ttf'),
  'OpenDyslexic-Regular': require('./assets/fonts/OpenDyslexic-Regular.otf'),
  'OpenDyslexic-Bold': require('./assets/fonts/OpenDyslexic-Bold.otf'),
  'OpenDyslexic-Italic': require('./assets/fonts/OpenDyslexic-Italic.otf'),
  'OpenDyslexic-BoldItalic': require('./assets/fonts/OpenDyslexic-BoldItalic.otf'),
};

/* ================================================================
   Ekran Kimlikleri & Tembel (Lazy) Önbellek
   ================================================================ */
const SCREENS = Object.freeze({
  home: 'home',
  qibla: 'qibla',
  settings: 'settings',
  tools: 'tools',
  zikir: 'zikir',
  dualar: 'dualar',
  takvim: 'takvim',
  esma: 'esma',
  ramazan: 'ramazan',
  zekat: 'zekat',
  namazRehberi: 'namazRehberi',
  tesbihat: 'tesbihat',
  devNotifications: 'devNotifications',
  quranReader: 'quranReader',
  terimler: 'terimler',
  regaipKandili: 'regaip-kandili',
  vedaHutbesi: 'veda-hutbesi',
  siyer: 'siyer',
});

const ROOT_STACK = Object.freeze([SCREENS.home]);

const SCREEN_LOADERS = {
  [SCREENS.qibla]: () => require('./src/screens/QiblaScreen').default,
  [SCREENS.settings]: () => require('./src/screens/SettingsScreen').default,
  [SCREENS.devNotifications]: () => require('./src/screens/NotificationTestScreen').default,
  [SCREENS.tools]: () => require('./src/screens/ToolsScreen').default,
  [SCREENS.zikir]: () => require('./src/screens/ZikirmatikScreen').default,
  [SCREENS.dualar]: () => require('./src/screens/DualarScreen').default,
  [SCREENS.quranReader]: () => require('./src/screens/QuranReaderScreen').default,
  [SCREENS.takvim]: () => require('./src/screens/CalendarScreen').default,
  [SCREENS.esma]: () => require('./src/screens/EsmaulHusnaScreen').default,
  [SCREENS.ramazan]: () => require('./src/screens/RamazanScreen').default,
  [SCREENS.terimler]: () => require('./src/screens/ReligiousTermsScreen').default,
  [SCREENS.namazRehberi]: () => require('./src/screens/NamazRehberiScreen').default,
  [SCREENS.regaipKandili]: () => require('./src/screens/RegaipKandiliScreen').default,
  [SCREENS.tesbihat]: () => require('./src/screens/TesbihatScreen').default,
  [SCREENS.zekat]: () => require('./src/screens/ZekatScreen').default,
  [SCREENS.vedaHutbesi]: () => require('./src/screens/VedaHutbesiScreen').default,
  [SCREENS.siyer]: () => require('./src/screens/SiyerScreen').default,
};

const SCREEN_CACHE = new Map();

function getScreenComponent(screenId) {
  if (SCREEN_CACHE.has(screenId)) {
    return SCREEN_CACHE.get(screenId);
  }
  const loader = SCREEN_LOADERS[screenId];
  const Component = loader
    ? loader()
    : require('./src/screens/ReligiousKnowledgeScreen').default;
  SCREEN_CACHE.set(screenId, Component);
  return Component;
}

const scheduleIdleWork = (cb, timeout = 1200) => {
  if (typeof globalThis.requestIdleCallback === 'function') {
    const id = globalThis.requestIdleCallback(cb, { timeout });
    return () => globalThis.cancelIdleCallback?.(id);
  }
  const id = setTimeout(cb, 300);
  return () => clearTimeout(id);
};

const isLightColorScheme = (theme) => Boolean(
  theme?.isLight ||
  theme?.mode === 'light' ||
  theme?.mode === 'modernLight' ||
  theme?.mode === 'sepia' ||
  theme?.mode === 'sand'
);

/* ================================================================
   ErrorBoundary (Kurtarılabilir)
   ================================================================ */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[App ErrorBoundary]', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    this.props.onResetToHome?.();
  };

  render() {
    if (this.state.hasError) {
      const theme = this.props.theme;
      return (
        <SafeAreaView
          style={[
            styles.errorContainer,
            { backgroundColor: theme?.background ?? '#0F1115' },
          ]}
        >
          <View
            style={[
              styles.errorIconBox,
              {
                backgroundColor: theme?.surfaceElevated ?? 'rgba(255,255,255,0.06)',
                borderColor: theme?.border ?? 'rgba(255,255,255,0.12)',
              },
            ]}
          >
            <Ionicons
              name="alert-circle-outline"
              size={44}
              color={theme?.primary ?? '#EF4444'}
            />
          </View>
          <Text style={[styles.errorTitle, { color: theme?.text ?? '#FFFFFF' }]}>
            Bir sorun oluştu
          </Text>
          <Text
            style={[styles.errorMessage, { color: theme?.textDim ?? '#999' }]}
            numberOfLines={5}
          >
            {this.state.error?.message ?? 'Beklenmeyen bir hata oluştu.'}
          </Text>

          <View style={styles.errorActions}>
            <Pressable
              onPress={this.handleRetry}
              accessibilityRole="button"
              accessibilityLabel="Tekrar dene"
              style={({ pressed }) => [
                styles.errorPrimaryBtn,
                {
                  backgroundColor: theme?.primary ?? '#10B981',
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Ionicons
                name="refresh"
                size={16}
                color={theme?.onPrimary ?? '#FFFFFF'}
              />
              <Text
                style={[
                  styles.errorPrimaryBtnText,
                  { color: theme?.onPrimary ?? '#FFFFFF' },
                ]}
              >
                Tekrar Dene
              </Text>
            </Pressable>

            {this.props.onResetToHome ? (
              <Pressable
                onPress={this.handleGoHome}
                accessibilityRole="button"
                accessibilityLabel="Ana sayfaya dön"
                style={({ pressed }) => [
                  styles.errorSecondaryBtn,
                  {
                    backgroundColor: theme?.surface ?? 'rgba(255,255,255,0.06)',
                    borderColor: theme?.border ?? 'rgba(255,255,255,0.15)',
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.errorSecondaryBtnText,
                    { color: theme?.text ?? '#FFFFFF' },
                  ]}
                >
                  Ana Sayfaya Dön
                </Text>
              </Pressable>
            ) : null}
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

/* ================================================================
   HydrationScreen
   ================================================================ */
// İngilizce seçildiğinde Kur'an kaynağını Quran.com'a sabitle (İngilizce meal yalnızca orada var).
function LanguageQuranSync() {
  const { language } = useTranslation();
  const quranSource = useAppStore((s) => s.quranSource);
  const setQuranSource = useAppStore((s) => s.setQuranSource);

  useEffect(() => {
    // Already-scheduled prayer notifications keep the language they were
    // booked with; re-book them in the newly selected language.
    reschedulePrayerNotificationsForLanguage().catch(() => {});
    if ((language || 'tr') !== 'en') return;
    if (quranSource === 'qurancom') return;
    setQuranSource('qurancom');
  }, [language, quranSource, setQuranSource]);

  return null;
}

function HydrationScreen({ theme }) {
  const fadeRef = useRef(new Animated.Value(0));
  // eslint-disable-next-line react-hooks/refs
  const fade = fadeRef.current;

  useEffect(() => {
    const animation = Animated.timing(fade, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [fade]);

  const isLight = isLightColorScheme(theme);

  return (
    <SafeAreaView
      style={[
        styles.hydrationContainer,
        { backgroundColor: theme.background },
      ]}
    >
      <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />
      <Animated.View style={{ alignItems: 'center', opacity: fade }}>
        <View
          style={[
            styles.hydrationBadge,
            {
              backgroundColor: theme.primaryGlow || theme.surfaceElevated,
              borderColor: theme.border,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="star-crescent"
            size={44}
            color={theme.primary}
          />
        </View>
        <Text style={[styles.hydrationBrand, { color: theme.text }]}>
          HİLAL
        </Text>
        <ActivityIndicator
          size="small"
          color={theme.primary}
          style={styles.loadingIndicator}
        />
      </Animated.View>
    </SafeAreaView>
  );
}

/* ================================================================
   App Component
   ================================================================ */
export default function App() {
  // Set status bar background immediately on mount to match splash screen
  // This prevents the navbar from showing through during launch
  useEffect(() => {
    setTimeout(() => {
      try {
        if (globalThis.StatusBar) {
          globalThis.StatusBar.setBackgroundColor('#102D27');
          globalThis.StatusBar.setBarStyle('dark-content');
          globalThis.StatusBar.hide();
        }
      } catch (e) {
        if (__DEV__) console.warn('[App] StatusBar config hatası:', e?.message);
      }
    }, 0);
  }, []);

  const isFirstLaunch = useAppStore((s) => s.isFirstLaunch);
  const hasShownIntro = useAppStore((s) => s.hasShownIntro);
  const themeMode = useAppStore((s) => s.themeMode);
  const theme = useTheme();
  const navFontScale = useAppStore((s) => s.readingFontScale) ?? 1;
  const navHighContrast = useAppStore((s) => s.highContrast) ?? false;
  const navReduceMotion = useAppStore((s) => s.reduceMotion) ?? false;

  /* ---------------- Kritik Font & Store Hydration ---------------- */
  const [essentialFontsReady, setEssentialFontsReady] = useState(false);
  const [hydrated, setHydrated] = useState(() =>
    useAppStore.persist.hasHydrated()
  );

  useEffect(() => {
    let alive = true;
    Font.loadAsync(ESSENTIAL_FONTS)
      .then(() => {
        if (alive) setEssentialFontsReady(true);
        // Splash'i fontlar bittikçe hemen gizle (full hydration beklemeden)
        // Status bar rengini splash arka plan rengine eşitle
        try {
          if (globalThis.StatusBar) {
            globalThis.StatusBar.setBackgroundColor('#102D27');
            globalThis.StatusBar.setBarStyle('dark-content');
          }
        } catch {}
        SplashScreen.hideAsync().catch(() => {});
      })
      .catch(() => {})
      .finally(() => {
        // Extra fontlar arka planda
        if (alive) scheduleIdleWork(() => {
          Font.loadAsync(EXTRA_FONTS).catch(() => {});
        }, 1200);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const persist = useAppStore.persist;
    if (persist.hasHydrated()) {
      return undefined;
    }

    const unsubscribe = persist.onFinishHydration(() => {
      setHydrated(true);
    });

    const timeout = setTimeout(() => {
      setHydrated(true);
    }, 1200);

    return () => {
      clearTimeout(timeout);
      unsubscribe?.();
    };
  }, []);

  const ready = hydrated && essentialFontsReady;

  /* ---------------- Bildirim altyapısını hazırla ----------------
     İzin istemez; yalnızca native modülü, foreground handler'ı ve
     mevcut planlanmış bildirim önbelleğini hazırlar. */
  useEffect(() => {
    if (!ready || isFirstLaunch) return undefined;

    let active = true;

    getNotifications().catch((error) => {
      if (__DEV__ && active) {
        console.warn(
          '[Hilal] Bildirim altyapısı başlatılamadı:',
          error?.message
        );
      }
    });

    return () => {
      active = false;
    };
  }, [ready, isFirstLaunch]);

  /* ---------------- Regaip Kandili tek seferlik tebrik bildirimi ---------------- */
  useEffect(() => {
    if (!ready || isFirstLaunch) return;
    const now = new Date();
    if (!isRegaipKandiliDay(now)) return;

    const enabled = useAppStore.getState()?.widgetsConfig?.notificationsEnabled !== false;
    sendRegaipKandilGreetingOnce({ date: now, enabled }).catch(() => {});
  }, [ready, isFirstLaunch]);



  /* ---------------- Ek Fontlar & Arka Plan Ekran Isıtma ---------------- */
  useEffect(() => {
    if (!ready) return undefined;

    let cancelled = false;
    const cleanups = [];

    const cancelIdle = scheduleIdleWork(() => {
      if (cancelled) return;

      const fontTimer = setTimeout(() => {
        if (!cancelled) Font.loadAsync(EXTRA_FONTS).catch(() => {});
      }, 600);
      cleanups.push(() => clearTimeout(fontTimer));

      if (!isFirstLaunch) {
        const warmupTargets = [
          SCREENS.tools,
          SCREENS.settings,
          SCREENS.qibla,
          SCREENS.dualar,
          SCREENS.zikir,
          SCREENS.quranReader,
        ];

        warmupTargets.forEach((screenId, idx) => {
          const t = setTimeout(() => {
            if (cancelled) return;

            const cancelStep = scheduleIdleWork(() => {
              if (cancelled) return;
              try {
                getScreenComponent(screenId);
              } catch {}
            }, 1500);

            cleanups.push(cancelStep);
          }, 1200 + idx * 650);

          cleanups.push(() => clearTimeout(t));
        });
      }
    }, 1500);

    return () => {
      cancelled = true;
      cancelIdle();
      cleanups.forEach((fn) => fn());
    };
  }, [ready, isFirstLaunch]);

  /* ---------------- Navigasyon ---------------- */
  const [stack, setStack] = useState(ROOT_STACK);
  const [settingsCategory, setSettingsCategory] = useState(null);
  const currentScreen = stack[stack.length - 1];

  // Onboarding bittiğinde her zaman ana sayfadan başla.
  const wasFirstLaunchRef = useRef(true);
  useEffect(() => {
    if (!ready) return;
    if (wasFirstLaunchRef.current && !isFirstLaunch) {
      setStack(ROOT_STACK);
    }
    wasFirstLaunchRef.current = isFirstLaunch;
  }, [ready, isFirstLaunch]);

  const navigate = useCallback((screen) => {
    if (!screen || typeof screen !== 'string') return;

    setStack((previous) => {
      if (previous[previous.length - 1] === screen) return previous;

      const existingIndex = previous.indexOf(screen);
      if (existingIndex !== -1) {
        return previous.slice(0, existingIndex + 1);
      }

      return [...previous, screen];
    });
  }, []);

  const goBack = useCallback(() => {
    setStack((previous) =>
      previous.length <= 1 ? previous : previous.slice(0, -1)
    );
  }, []);

  const goHome = useCallback(() => {
    setStack((previous) =>
      previous.length === 1 && previous[0] === SCREENS.home
        ? previous
        : ROOT_STACK
    );
  }, []);

  const homeHandlers = useMemo(
    () => ({
      onOpenQibla: () => navigate(SCREENS.qibla),
      onOpenSettings: () => navigate(SCREENS.settings),
      onOpenTools: () => navigate(SCREENS.tools),
      onOpenZikir: () => navigate(SCREENS.zikir),
      onOpenDua: () => navigate(SCREENS.dualar),
      onOpenCalendar: () => navigate(SCREENS.takvim),
      onOpenNotificationSettings: () => navigate(SCREENS.settings),
      onOpenQuran: () => navigate(SCREENS.quranReader),
      onOpenLocation: () => { setSettingsCategory('prayer'); navigate(SCREENS.settings); },
      onOpenRegaipKandili: () => navigate(SCREENS.regaipKandili),
    }),
    [navigate]
  );

  const toolsHandlers = useMemo(
    () => ({
      onBack: goHome,
      onOpenHome: goHome,
      onOpenZikir: () => navigate(SCREENS.zikir),
      onOpenDua: () => navigate(SCREENS.dualar),
      onOpenCalendar: () => navigate(SCREENS.takvim),
      onOpenQibla: () => navigate(SCREENS.qibla),
      onOpenSettings: () => navigate(SCREENS.settings),
      onOpenEsma: () => navigate(SCREENS.esma),
      onOpenRamazan: () => navigate(SCREENS.ramazan),
      onOpenZekat: () => navigate(SCREENS.zekat),
      onOpenNamazRehberi: () => navigate(SCREENS.namazRehberi),
      onOpenTesbihat: () => navigate(SCREENS.tesbihat),
      onOpenQuranReader: () => navigate(SCREENS.quranReader),
      onOpenReligiousTerms: () => navigate(SCREENS.terimler),
      onOpenReligiousTopic: (topicId) => navigate(topicId),
      onOpenSiyer: () => navigate(SCREENS.siyer),
      onOpenVedaHutbesi: () => navigate(SCREENS.vedaHutbesi),
    }),
    [goHome, navigate]
  );

  const navHandlers = useMemo(
    () => ({
      onHome: goHome,
      onTools: () => navigate(SCREENS.tools),
      onSettings: () => { setSettingsCategory(null); navigate(SCREENS.settings); },
    }),
    [goHome, navigate]
  );

  const navActive =
    currentScreen === SCREENS.home ? 'home'
      : currentScreen === SCREENS.tools ? 'tools'
        : currentScreen === SCREENS.settings ? 'settings'
          : null;
  const navVisible = !isFirstLaunch && navActive !== null;

  /* ---------------- Dinamik Tema Canlı Saat & AppState Senkronu ---------------- */
  const [, setThemeTick] = useState(0);

  useEffect(() => {
    if (themeMode !== 'dynamic') return undefined;

    const interval = setInterval(
      () => setThemeTick((v) => v + 1),
      60 * 1000
    );

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setThemeTick((v) => v + 1);
      }
    });

    return () => {
      clearInterval(interval);
      appStateSub.remove();
    };
  }, [themeMode]);

  /* ---------------- Android Geri Tuşu ---------------- */
  const stackRef = useRef(stack);
  const isFirstLaunchRef = useRef(isFirstLaunch);
  const blurTargetRef = useRef(null);

  /* Tüm olay işleyicileri tarafından okunan ref'leri en son render değerle senkronize et. */
  useEffect(() => {
    stackRef.current = stack;
    isFirstLaunchRef.current = isFirstLaunch;
  }, [stack, isFirstLaunch]);

  /* ---------------- Android Geri Tuşu ---------------- */
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (isFirstLaunchRef.current) return false;

        if (stackRef.current.length > 1) {
          goBack();
          return true;
        }

        return false;
      }
    );

    return () => subscription.remove();
  }, [goBack]);

  /* ---------------- Tema Yardımcıları ---------------- */
  const statusBarStyle = isLightColorScheme(theme)
    ? 'dark-content'
    : 'light-content';

  /* ---------------- Yükleme Ekranı ---------------- */
  if (!ready) {
    return (
      <GestureHandlerRootView style={styles.rootView}>
        <SafeAreaProvider>
          <TranslationProvider>
            <LanguageQuranSync />
            <HydrationScreen theme={theme} />
          </TranslationProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  const homeVisible = !isFirstLaunch && currentScreen === SCREENS.home;

  /* ---------------- Ekran Yönlendirici ---------------- */
  const renderScreen = () => {
    if (isFirstLaunch) {
      return <OnboardingScreen />;
    }

    if (currentScreen === SCREENS.home) {
      return null;
    }

    const ScreenComponent = getScreenComponent(currentScreen);

    if (currentScreen === SCREENS.settings) {
      return (
        <ScreenComponent
          onBack={goBack}
          initialCategory={settingsCategory}
          onInitialCategoryConsumed={() => setSettingsCategory(null)}
          onOpenDevNotifications={
            __DEV__ ? () => navigate(SCREENS.devNotifications) : undefined
          }
        />
      );
    }

    if (currentScreen === SCREENS.regaipKandili) {
      return (
        <ScreenComponent
          onBack={goBack}
          onOpenZikir={() => navigate(SCREENS.zikir)}
          onOpenDua={() => navigate(SCREENS.dualar)}
        />
      );
    }

    if (currentScreen === SCREENS.tools) {
      return <ScreenComponent {...toolsHandlers} />;
    }

    if (!SCREEN_LOADERS[currentScreen]) {
      return (
        <ScreenComponent
          topicId={currentScreen}
          onBack={goBack}
        />
      );
    }

    return <ScreenComponent onBack={goBack} />;
  };

  return (
    <GestureHandlerRootView style={styles.rootView}>
      <SafeAreaProvider>
        <TranslationProvider>
        <LanguageQuranSync />
        <StatusBar barStyle={statusBarStyle} />

        <View
          style={[
            styles.appContainer,
            { backgroundColor: theme.background },
          ]}
        >
          <BlurTargetView ref={blurTargetRef} style={styles.appContainer}>
            {!isFirstLaunch ? (
              <View
                style={homeVisible ? styles.layer : styles.layerHidden}
                pointerEvents={homeVisible ? 'auto' : 'none'}
              >
                <ErrorBoundary theme={theme}>
                  <MemoHome
                    hasShownIntro={hasShownIntro}
                    active={homeVisible}
                    {...homeHandlers}
                  />
                </ErrorBoundary>
              </View>
            ) : null}

            {!homeVisible ? (
              <ErrorBoundary
                key={isFirstLaunch ? 'onboarding' : currentScreen}
                theme={theme}
                onResetToHome={isFirstLaunch ? undefined : goHome}
              >
                {renderScreen()}
              </ErrorBoundary>
            ) : null}
          </BlurTargetView>

          {navVisible ? (
            <View style={styles.navLayer} pointerEvents="box-none">
              <BottomNav
                active={navActive}
                {...navHandlers}
                theme={theme}
                fontScale={navFontScale}
                highContrast={navHighContrast}
                reduceMotion={navReduceMotion}
                blurTarget={blurTargetRef}
              />
            </View>
          ) : null}
        </View>
        </TranslationProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/* ================================================================
   Stiller
   ================================================================ */
const styles = StyleSheet.create({
  rootView: { flex: 1 },
  appContainer: { flex: 1 },
  layer: { flex: 1 },
  layerHidden: { flex: 1, display: 'none' },
  navLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },

  hydrationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  hydrationBadge: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hydrationBrand: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 4,
    marginTop: 20,
  },

  loadingIndicator: { marginTop: 24 },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },

  errorIconBox: {
    width: 80,
    height: 80,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },

  errorMessage: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },

  errorActions: {
    width: '100%',
    maxWidth: 280,
    gap: 10,
  },

  errorPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 16,
  },

  errorPrimaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
  },

  errorSecondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
  },

  errorSecondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});