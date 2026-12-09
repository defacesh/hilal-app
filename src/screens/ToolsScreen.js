// src/screens/ToolsScreen.js
import React, {
  memo, useCallback, useState, useMemo, useRef, useEffect,
} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  FlatList,
  Animated,
  Easing,
} from 'react-native';
import { AppText as Text, AppTextInput as TextInput } from '../components/AppText';
import { PressableScale } from '../components/PressableScale';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  useAppStore,
  useReadingFontScale,
} from '../store/useAppStore';
import { useReducedMotion } from '../hooks/useMotion';
import { TOPICS } from '../data/ReligiousKnowledgeData';
import { EASE, MOTION } from '../theme/motion';
import { useBottomNavReserve } from '../hooks/useBottomNavReserve';
import { useTranslation, tL, getCurrentLanguage } from '../i18n/TranslationContext';
import SpotlightTour from '../components/SpotlightTour';
import AsyncStorage from '@react-native-async-storage/async-storage';

/* ================================================================
   Haptics & Yardımcılar
   ================================================================ */
let Haptics = null;
try { Haptics = require('expo-haptics'); } catch {}

const hapticImpact = (style = 'light') => {
  try {
    const enabled = useAppStore.getState().globalHaptic;
    if (enabled === false) return;
    if (!Haptics?.impactAsync) return;
    const map = Haptics.ImpactFeedbackStyle ?? {};
    const arg = style === 'medium' ? map.Medium : style === 'heavy' ? map.Heavy : map.Light;
    Haptics.impactAsync(arg);
  } catch {}
};

const withAlpha = (color, alpha) => {
  const hex = String(color || '').replace('#', '').trim();
  const full = hex.length === 3
    ? hex.split('').map((c) => c + c).join('')
    : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(128, 128, 128, ${alpha})`;
  const value = parseInt(full, 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
};

/* ================================================================
   Yazı ölçekleme
   ================================================================ */
const FONT_SCALES = [1.0, 1.15, 1.3];
const FONT_LABELS = ['Aa', 'Aa+', 'Aa++'];
const FONT_NAMES = ['Normal', 'Büyük', 'Çok Büyük'];

/* ================================================================
   Navigasyon durumu (module-level)
   ================================================================ */
const NAV_STATE = {
  pendingReligiousReopen: false,
};

/* ================================================================
   Shadow Tokens
   ================================================================ */
const SHADOW_SM = {
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.05,
  shadowRadius: 10,
  elevation: 2,
};
const SHADOW_LG = {
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.12,
  shadowRadius: 22,
  elevation: 8,
};

/* ================================================================
   Sabitler
   ================================================================ */
const FEATURED_TOOLS = [
  { id: 'quran-reader', title: 'Kur’an', titleEn: "Qur'an", subtitle: 'Kelime kelime', subtitleEn: 'Word by word', icon: 'book-open-page-variant-outline', iconType: 'mci', route: 'quran-reader', accent: '#C59B27', hcAccent: '#FFD700' },
  { id: 'kible', title: 'Kıble', titleEn: 'Qibla', subtitle: 'Kâbe yönü', subtitleEn: 'Direction of the Kaaba', icon: 'compass-outline', route: 'qibla', accent: '#3B82F6', hcAccent: '#00FFFF' },
  { id: 'zikirmatik', title: 'Zikirmatik', titleEn: 'Dhikr counter', subtitle: 'Esma ve zikir', subtitleEn: 'Names and dhikr', icon: 'finger-print-outline', route: 'zikir', accent: '#10B981', hcAccent: '#00FF7F' },
];

const WORSHIP_TOOLS = [
  { id: 'dualar', title: 'Dualar', titleEn: 'Duas', subtitle: 'Dualar ve sureler', subtitleEn: 'Duas and surahs', icon: 'heart-outline', route: 'dualar' },
  { id: 'takvim', title: 'Dini Takvim', titleEn: 'Islamic Calendar', subtitle: 'Hicri tarih ve özel günler', subtitleEn: 'Hijri date and special days', icon: 'calendar-outline', route: 'takvim' },
  { id: 'esma', title: 'Esmaül Hüsna', titleEn: 'Esma-ul Husna', subtitle: 'Allah’ın 99 ismi ve anlamları', subtitleEn: 'The 99 names of Allah and their meanings', icon: 'star-crescent', iconType: 'mci', route: 'esma' },
  { id: 'terimler', title: 'Dini Sözlük', titleEn: 'Religious Glossary', subtitle: 'İlmihal ve temel kavramlar', subtitleEn: 'Basic fiqh and core concepts', icon: 'library-outline', route: 'terimler' },
  { id: 'namaz-rehberi', title: 'Namaz Rehberi', titleEn: 'Prayer Guide', subtitle: 'Kılınış, rekâtlar ve dualar', subtitleEn: 'How to pray, rakats and duas', icon: 'book-open-page-variant-outline', iconType: 'mci', route: 'namaz-rehberi' },
  { id: 'tesbihat', title: 'Namaz Tesbihatı', titleEn: 'Prayer Tasbihat', subtitle: 'Adım adım tespih ve zikirler', subtitleEn: 'Step-by-step tasbih and dhikr', icon: 'radio-button-on-outline', route: 'tesbihat' },
];

const GUIDE_TOOLS = [
  { id: 'ramazan', title: 'Ramazan İmsakiyesi', titleEn: 'Ramadan Imsakiyya', subtitle: 'Sahur ve iftar vakitleri', subtitleEn: 'Sahur and iftar times', icon: 'weather-night', iconType: 'mci', route: 'ramazan' },
  { id: 'zekat', title: 'Zekât Hesaplayıcı', titleEn: 'Zakat Calculator', subtitle: 'Nakit, altın ve ticaret zekâtı', subtitleEn: 'Zakat on cash, gold and trade', icon: 'calculator-outline', route: 'zekat' },
];

const LIBRARY_TOOLS = [
  { id: 'siyer', title: 'Siyer-i Nebi', titleEn: 'Life of the Prophet', subtitle: 'Peygamber Efendimizin Hayatı', subtitleEn: 'The life of Prophet Muhammad', icon: 'book-outline', route: 'siyer' },
  { id: 'veda-hutbesi', title: 'Veda Hutbesi', titleEn: 'Farewell Sermon', subtitle: 'Peygamberimizin son hutbesi', subtitleEn: 'The final sermon of the Prophet', icon: 'document-text-outline', route: 'veda-hutbesi' },
];

const localizedTool = (tool) => ({
  ...tool,
  title: tL(tool.title, tool.titleEn),
  subtitle: tL(tool.subtitle, tool.subtitleEn),
});

/* ================================================================
   TOPIC_META — dini bilgi konularının görsel metadata haritası
   ================================================================ */
const TOPIC_META = {
  '32-farz':            { icon: 'book-open-variant',        iconType: 'mci', category: 'Farzlar' },
  '54-farz':            { icon: 'format-list-checks',       iconType: 'mci', category: 'Farzlar' },
  'iman-sartlari':      { icon: 'heart-outline',                            category: 'İman & İslam' },
  'islamin-sartlari':   { icon: 'moon-waning-crescent',     iconType: 'mci', category: 'İman & İslam' },
  'namaz-farzlari':     { icon: 'mosque',                   iconType: 'mci', category: 'Namaz' },
  'namaz-sunnetleri':   { icon: 'format-list-bulleted',     iconType: 'mci', category: 'Namaz' },
  'namaz-bozanlar':     { icon: 'alert-outline',                            category: 'Namaz' },
  'namaz-vakitleri':    { icon: 'time-outline',                             category: 'Namaz' },
  'namaz-rekatlari':    { icon: 'format-list-numbered',     iconType: 'mci', category: 'Namaz' },
  'sehiv-secdesi':      { icon: 'checkmark-circle-outline',                 category: 'Namaz' },
  'abdest-farzlari':    { icon: 'water-outline',                            category: 'Taharet' },
  'abdest-bozanlar':    { icon: 'water-off',                iconType: 'mci', category: 'Taharet' },
  'gusul-farzlari':     { icon: 'water',                                    category: 'Taharet' },
  'gusul-gerektirenler':{ icon: 'shower',                   iconType: 'mci', category: 'Taharet' },
  'teyemmum-farzlari':  { icon: 'hand-water',               iconType: 'mci', category: 'Taharet' },
  'oruc-turleri':       { icon: 'food-apple',               iconType: 'mci', category: 'Oruç' },
  'oruc-bozanlar':      { icon: 'food-off',                 iconType: 'mci', category: 'Oruç' },
  'zekat-kimlere':      { icon: 'gift-outline',                             category: 'Zekât' },
  'tevhid-iman':        { icon: 'star-four-points',        iconType: 'mci', category: 'İnanç' },
  'meleklere-iman':     { icon: 'creation',                 iconType: 'mci', category: 'İnanç' },
  'peygamberlere-iman': { icon: 'account-voice',            iconType: 'mci', category: 'İnanç' },
  'kutsal-kitaplar':    { icon: 'book',                     iconType: 'mci', category: 'İnanç' },
  'ahiret-inanci':      { icon: 'weather-sunset-up',        iconType: 'mci', category: 'İnanç' },
  'namaz-cesitleri':    { icon: 'format-list-checks',       iconType: 'mci', category: 'Namaz' },
  'hac-ve-umre':        { icon: 'mosque',                   iconType: 'mci', category: 'Hac' },
  'ahlak-esaslari':     { icon: 'heart-multiple-outline',   iconType: 'mci', category: 'Ahlak' },
};

/* ================================================================
   Statik Dini Konular (Modül seviyesinde tek seferlik ön hesaplama)
   ================================================================ */
const RELIGIOUS_TOPICS = Object.entries(TOPICS).map(([id, topic]) => {
  const meta = TOPIC_META[id] || {
    icon: 'book-outline',
    iconType: undefined,
    category: 'Diğer',
  };

  const itemCount = (topic.groups || []).reduce(
    (sum, g) => sum + (g.items?.length || 0),
    0,
  );

  const subtitleParts = [
    topic.heroTitle || null,
    itemCount > 0 ? `${itemCount} madde` : null,
  ].filter(Boolean);
  const subtitleEnParts = [
    topic.heroTitleEn || topic.heroTitle || null,
    itemCount > 0 ? `${itemCount} entries` : null,
  ].filter(Boolean);

  return {
    id,
    title: topic.title,
    titleEn: topic.titleEn || topic.title,
    subtitle: subtitleParts.join(' · '),
    subtitleEn: subtitleEnParts.join(' · '),
    icon: meta.icon,
    iconType: meta.iconType,
    category: meta.category,
  };
});

const CATEGORY_EN = {
  'Farzlar': 'Obligatory',
  'İman & İslam': 'Faith & Islam',
  'Namaz': 'Prayer',
  'Taharet': 'Purification',
  'Oruç': 'Fasting',
  'Zekât': 'Zakat',
  'İnanç': 'Belief',
  'Hac': 'Hajj',
  'Ahlak': 'Morals',
  'Diğer': 'Other',
};

const RELIGIOUS_TOPIC_COUNT = RELIGIOUS_TOPICS.length;
const RELIGIOUS_CATEGORY_COUNT = new Set(RELIGIOUS_TOPICS.map((t) => t.category)).size;

/* ================================================================
   İslami Dekor
   ================================================================ */
const IslamicDecor = memo(function IslamicDecor({ color, reduceMotion }) {
  const [floatAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, reduceMotion]);

  const animatedTransform = reduceMotion
    ? [{ rotate: '-14deg' }]
    : [
        {
          rotate: floatAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['-16deg', '-12deg'],
          }),
        },
        {
          translateY: floatAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [-2, 2],
          }),
        },
      ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <MaterialCommunityIcons
        name="star-four-points"
        size={9}
        color={color}
        style={{ position: 'absolute', right: 76, top: 18, opacity: 0.22 }}
      />
      <Animated.View
        style={{
          position: 'absolute',
          right: -28,
          bottom: -32,
          opacity: 0.08,
          transform: animatedTransform,
        }}
      >
        <MaterialCommunityIcons name="star-crescent" size={148} color={color} />
      </Animated.View>
    </View>
  );
});

/* ================================================================
   ToolIcon — güvenli fallback
   ================================================================ */
const ToolIcon = memo(function ToolIcon({ tool, size = 24, color }) {
  const name = tool?.icon || 'book-outline';
  if (tool?.iconType === 'mci') {
    return <MaterialCommunityIcons name={name} size={size} color={color} />;
  }
  return <Ionicons name={name} size={size} color={color} />;
});

/* ================================================================
   Section Header
   ================================================================ */
const SectionHeader = memo(function SectionHeader({ title, count, icon, iconType, theme, fs, highContrast }) {
  return (
    <View style={styles.sectionHeaderRow}>
      <View style={[styles.sectionIconPill, {
        backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.11),
        borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.24),
        borderWidth: highContrast ? 1.5 : 1,
      }]}>
        {icon && (
          iconType === 'mci' ? (
            <MaterialCommunityIcons name={icon} size={fs(15)} color={theme.primary} />
          ) : (
            <Ionicons name={icon} size={fs(15)} color={theme.primary} />
          )
        )}
      </View>
      <Text style={[styles.sectionLabel, { color: theme.text, fontSize: fs(13.5), fontWeight: '900' }]}>
        {title.toLocaleUpperCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR')}
      </Text>
      {typeof count === 'number' ? (
        <Text style={[styles.sectionCountLabel, { color: theme.textDim, fontSize: fs(11.5) }]}>
          {count}
        </Text>
      ) : null}
      <View style={[styles.sectionHeaderLine, { backgroundColor: withAlpha(theme.border, 0.85), height: highContrast ? 2 : 1 }]} />
    </View>
  );
});

/* ================================================================
   Featured Tile
   ================================================================ */
const FeaturedTile = memo(function FeaturedTile({
  tool, theme, onPress, fs, highContrast, animValue, reduceMotion,
}) {
  const accentColor = highContrast ? (tool.hcAccent || '#FFFF00') : tool.accent;

  const entranceStyle = !reduceMotion && animValue
    ? {
        opacity: animValue,
        transform: [
          {
            translateY: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 0],
            }),
          },
          {
            scale: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [0.98, 1],
            }),
          },
        ],
      }
    : undefined;

  return (
    <Animated.View style={[{ flex: 1 }, entranceStyle]}>
      <PressableScale
        onPress={onPress}
        accessibilityLabel={`${tool.title}. ${tool.subtitle}`}
        haptic="medium"
        reduceMotion={reduceMotion}
        containerStyle={{ flex: 1 }}
        style={[
          styles.featuredTile,
          {
            backgroundColor: theme.surface,
            borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.92),
            borderWidth: highContrast ? 2 : 1,
            paddingVertical: fs(16),
            shadowColor: theme.text,
          },
        ]}
      >
        <View
          style={[
            styles.featuredTopBar,
            { backgroundColor: highContrast ? accentColor : withAlpha(accentColor, 0.55) },
          ]}
        />

        <View style={[styles.featuredIcon, {
          backgroundColor: highContrast ? '#000000' : withAlpha(accentColor, 0.13),
          width: fs(50), height: fs(50), borderRadius: fs(17),
          borderWidth: highContrast ? 2 : 1,
          borderColor: highContrast ? '#FFFF00' : withAlpha(accentColor, 0.28),
        }]}>
          <ToolIcon tool={tool} size={fs(24)} color={accentColor} />
        </View>

        <Text
          style={[styles.featuredTitle, {
            color: theme.text,
            fontSize: fs(14.5),
            lineHeight: fs(18.5),
            fontWeight: highContrast ? '900' : '800',
          }]}
          numberOfLines={1}
        >
          {tool.title}
        </Text>
        <Text
          style={[styles.featuredSubtitle, {
            color: theme.textDim,
            fontSize: fs(11.5),
            lineHeight: fs(15.5),
            fontWeight: highContrast ? '700' : '500',
          }]}
          numberOfLines={2}
        >
          {tool.subtitle}
        </Text>
      </PressableScale>
    </Animated.View>
  );
});

/* ================================================================
   Tool Row
   ================================================================ */
const ToolRow = memo(function ToolRow({ tool, theme, onPress, showBadge = true, fs, isLast, highContrast, reduceMotion }) {
  const disabled = Boolean(tool.badge && showBadge);

  return (
    <PressableScale
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      reduceMotion={reduceMotion}
      accessibilityLabel={`${tool.title}. ${tool.subtitle}`}
      containerStyle={disabled && { opacity: 0.6 }}
      style={[
        styles.listRow,
        !isLast && {
          borderBottomWidth: highContrast ? 2 : StyleSheet.hairlineWidth,
          borderBottomColor: withAlpha(theme.border, 0.9),
        },
      ]}
    >
      <View style={[
        styles.listIcon,
        {
          backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.1),
          width: fs(44), height: fs(44), borderRadius: fs(13),
          borderWidth: highContrast ? 2 : 1,
          borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.2),
        },
      ]}>
        <ToolIcon tool={tool} color={disabled ? theme.textMuted : theme.primary} size={fs(22)} />
      </View>

      <View style={styles.listTextContainer}>
        <View style={styles.listTitleRow}>
          <Text
            style={[styles.listTitle, { color: theme.text, fontSize: fs(15.5), fontWeight: highContrast ? '900' : '800' }]}
            numberOfLines={1}
          >
            {tool.title}
          </Text>
          {disabled && tool.badge && (
            <View style={[styles.badgePill, { backgroundColor: theme.surfaceElevated, borderColor: theme.border, borderWidth: highContrast ? 2 : 1 }]}>
              <Text style={[styles.badgePillText, { color: theme.textDim, fontSize: fs(10) }]}>
                {tool.badge}
              </Text>
            </View>
          )}
        </View>
        <Text
          style={[styles.listSubtitle, { color: theme.textDim, fontSize: fs(13), fontWeight: highContrast ? '700' : '500' }]}
          numberOfLines={2}
        >
          {tool.subtitle}
        </Text>
      </View>

      <View style={[styles.listChevronWrap, {
        backgroundColor: highContrast ? '#000000' : withAlpha(theme.text, 0.04),
      }]}>
        <Ionicons
          name={disabled ? 'time-outline' : 'chevron-forward'}
          size={fs(16)}
          color={theme.textDim}
        />
      </View>
    </PressableScale>
  );
});

const GroupContainer = memo(function GroupContainer({ children, theme, highContrast }) {
  return (
    <View style={[styles.groupContainer, {
      backgroundColor: theme.surface,
      borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.92),
      borderWidth: highContrast ? 2 : 1,
      shadowColor: highContrast ? '#FFFFFF' : theme.text,
    }]}>
      {children}
    </View>
  );
});

/* ================================================================
   Kategori Header
   ================================================================ */
const CategoryHeader = memo(function CategoryHeader({
  label,
  count,
  isFirst,
  theme,
  highContrast,
  fs,
}) {
  return (
    <View style={[
      styles.categoryHeader,
      isFirst && { marginTop: 4 },
    ]}>
      <View style={styles.categoryHeaderRow}>
        <View style={[
          styles.categoryDot,
          { backgroundColor: theme.primary },
        ]} />
        <Text
          accessibilityRole="header"
          style={[
            styles.categoryLabel,
            {
              color: theme.text,
              fontSize: fs(12.5),
              fontWeight: highContrast ? '900' : '800',
            },
          ]}
        >
          {tL(label, CATEGORY_EN[label] || label).toLocaleUpperCase(getCurrentLanguage() === 'en' ? 'en-US' : 'tr-TR')}
        </Text>
        <View style={[
          styles.categoryCountBadge,
          {
            backgroundColor: highContrast
              ? '#000000'
              : withAlpha(theme.primary, 0.12),
            borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.25),
            borderWidth: highContrast ? 2 : 1,
          },
        ]}>
          <Text style={[
            styles.categoryCountText,
            {
              color: theme.primary,
              fontSize: fs(10),
              fontWeight: '900',
            },
          ]}>
            {count}
          </Text>
        </View>
        <View style={[styles.categoryDivider, { backgroundColor: theme.border }]} />
      </View>
    </View>
  );
});

/* ================================================================
   Topic Card
   ================================================================ */
const TopicCard = memo(function TopicCard({
  item,
  onPress,
  theme,
  highContrast,
  largeTouchTargets,
  reduceMotion,
  fs,
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${tL(item.title, item.titleEn)}. ${tL(item.subtitle, item.subtitleEn)}`}
      accessibilityHint={tL('Konuyu açar', 'Opens the topic')}
      haptic="light"
      reduceMotion={reduceMotion}
      style={[
        styles.topicCard,
        {
          backgroundColor: highContrast ? '#121212' : theme.surface,
          borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.9),
          borderWidth: highContrast ? 2 : 1,
          minHeight: largeTouchTargets ? 76 : 68,
          paddingVertical: largeTouchTargets ? 16 : 13,
        },
      ]}
    >
      <View
        style={[
          styles.topicIcon,
          {
            backgroundColor: highContrast
              ? '#000000'
              : withAlpha(theme.primary, 0.11),
            width: fs(42), height: fs(42), borderRadius: fs(13),
            borderWidth: highContrast ? 2 : 1,
            borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.22),
          },
        ]}
      >
        <ToolIcon tool={item} size={fs(21)} color={theme.primary} />
      </View>

      <View style={styles.topicTextCol}>
        <Text
          style={[
            styles.topicTitle,
            {
              color: theme.text,
              fontSize: fs(15.5),
              fontWeight: highContrast ? '900' : '800',
            },
          ]}
          numberOfLines={2}
        >
          {tL(item.title, item.titleEn)}
        </Text>
        {!!item.subtitle && (
          <Text
            style={[
              styles.topicSubtitle,
              {
                color: theme.textDim,
                fontSize: fs(12.5),
                fontWeight: highContrast ? '700' : '500',
              },
            ]}
            numberOfLines={2}
          >
            {tL(item.subtitle, item.subtitleEn)}
          </Text>
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={fs(18)}
        color={highContrast ? '#FFFFFF' : theme.textDim}
      />
    </PressableScale>
  );
});

/* ================================================================
   Modal — Dinî Bilgiler
   ================================================================ */
function ReligiousModal({
  visible,
  onClose,
  onSelectTopic,
  topics,
  theme,
  fs,
  highContrast,
  largeTouchTargets = false,
  reduceMotion = false,
}) {
  const insets = useSafeAreaInsets();
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  const listRef = useRef(null);
  const [query, setQuery] = useState('');

  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (!visible && query) setQuery('');
  }

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      try {
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
      } catch {}
    }, 15);
    return () => clearTimeout(t);
  }, [query, visible]);

  const grouped = useMemo(() => {
    const order = [];
    const map = {};
    topics.forEach((item) => {
      const cat = item.category || 'Diğer';
      if (!map[cat]) {
        map[cat] = [];
        order.push(cat);
      }
      map[cat].push(item);
    });
    return order.map((cat) => ({ category: cat, data: map[cat] }));
  }, [topics]);

  const flatData = useMemo(() => {
    const locale = (language || 'tr') === 'en' ? 'en-US' : 'tr-TR';
    const q = String(query).toLocaleLowerCase(locale).trim();
    const arr = [];
    grouped.forEach((g, groupIdx) => {
      const matching = !q
        ? g.data
        : g.data.filter(
            (item) =>
              item.title.toLocaleLowerCase(locale).includes(q) ||
              String(item.titleEn || '').toLocaleLowerCase(locale).includes(q) ||
              tL(item.subtitle, item.subtitleEn).toLocaleLowerCase(locale).includes(q),
          );
      if (matching.length) {
        arr.push({
          type: 'category',
          id: `cat-${g.category}`,
          label: g.category,
          count: matching.length,
          isFirst: groupIdx === 0 && arr.length === 0,
        });
        matching.forEach((item) => {
          arr.push({
            type: 'topic',
            id: item.id,
            item,
          });
        });
      }
    });
    return arr;
  }, [grouped, query, language]);

  const resultCount = useMemo(
    () => flatData.filter((it) => it.type === 'topic').length,
    [flatData],
  );

  const isSearching = query.trim().length > 0;

  return (
    <Modal
      visible={visible}
      animationType={reduceMotion ? 'fade' : 'slide'}
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
          accessibilityLabel={L('Kapat', 'Close')}
        />

        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
              borderWidth: highContrast ? 2 : 1,
              paddingBottom: Math.max(24, insets.bottom + 12),
            },
          ]}
        >
          <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

          {/* HEADER */}
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text
                accessibilityRole="header"
                style={[styles.modalTitle, { color: theme.text, fontSize: fs(21), fontWeight: '900' }]}
                numberOfLines={1}
              >
                {L('Temel Dinî Bilgiler', 'Basic Islamic Knowledge')}
              </Text>
              <Text
                style={{
                  color: theme.textDim,
                  fontSize: fs(12.5),
                  marginTop: 3,
                  fontWeight: highContrast ? '700' : '600',
                }}
                numberOfLines={1}
              >
                {isSearching
                  ? L(`${resultCount} sonuç`, `${resultCount} results`)
                  : L(`${topics.length} konu · ${grouped.length} kategori`, `${topics.length} topics · ${grouped.length} categories`)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => { hapticImpact(); onClose?.(); }}
              style={[
                styles.modalCloseButton,
                {
                  width: largeTouchTargets ? 52 : 44,
                  height: largeTouchTargets ? 52 : 44,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderWidth: highContrast ? 2 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Kapat"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={fs(21)} color={theme.text} />
            </TouchableOpacity>
          </View>

          {/* ARAMA */}
          <View
            style={[
              styles.modalSearch,
              {
                backgroundColor: theme.surface,
                borderColor: isSearching ? theme.primary : theme.border,
                borderWidth: highContrast ? 2 : 1,
                height: largeTouchTargets ? 54 : 48,
              },
            ]}
          >
            <Ionicons name="search" size={fs(19)} color={theme.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={L('Konu ara…', 'Search topics…')}
              placeholderTextColor={theme.textMuted || theme.textDim}
              style={[styles.modalSearchInput, { color: theme.text, fontSize: fs(15.5) }]}
              returnKeyType="search"
              accessibilityLabel={L('Konu ara', 'Search topics')}
            />
            {!!query && (
              <TouchableOpacity
                onPress={() => setQuery('')}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={L('Aramayı temizle', 'Clear search')}
              >
                <Ionicons name="close-circle" size={fs(20)} color={theme.textDim} />
              </TouchableOpacity>
            )}
          </View>

          {/* LİSTE */}
          <FlatList
            ref={listRef}
            data={flatData}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.modalListContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            windowSize={9}
            removeClippedSubviews={true}
            ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
            renderItem={({ item }) => {
              if (item.type === 'category') {
                return (
                  <CategoryHeader
                    label={item.label}
                    count={item.count}
                    isFirst={item.isFirst}
                    theme={theme}
                    highContrast={highContrast}
                    fs={fs}
                  />
                );
              }
              return (
                <TopicCard
                  item={item.item}
                  onPress={() => onSelectTopic?.(item.item.id)}
                  theme={theme}
                  highContrast={highContrast}
                  largeTouchTargets={largeTouchTargets}
                  reduceMotion={reduceMotion}
                  fs={fs}
                />
              );
            }}
            ListEmptyComponent={
              <View style={styles.modalEmpty}>
                <View style={[
                  styles.modalEmptyIcon,
                  {
                    backgroundColor: highContrast
                      ? '#000000'
                      : withAlpha(theme.primary, 0.1),
                    borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.25),
                    borderWidth: highContrast ? 2 : 1,
                  },
                ]}>
                  <Ionicons
                    name="search-outline"
                    size={fs(30)}
                    color={theme.primary}
                  />
                </View>
                <Text
                  style={[
                    styles.modalEmptyTitle,
                    {
                      color: theme.text,
                      fontSize: fs(16),
                      fontWeight: '900',
                    },
                  ]}
                >
                  {L('Sonuç bulunamadı', 'No results found')}
                </Text>
                <Text
                  style={[
                    styles.modalEmptyText,
                    {
                      color: theme.textDim,
                      fontSize: fs(13.5),
                      fontWeight: highContrast ? '700' : '500',
                    },
                  ]}
                  numberOfLines={2}
                >
                  {L(`“${query.trim()}” için uygun konu bulunamadı.`, `No matching topic found for “${query.trim()}”.`)}
                </Text>
                <TouchableOpacity
                  onPress={() => { hapticImpact(); setQuery(''); }}
                  style={[
                    styles.modalEmptyBtn,
                    {
                      backgroundColor: withAlpha(theme.primary, 0.1),
                      borderColor: theme.primary,
                      borderWidth: highContrast ? 2 : 1,
                      minHeight: largeTouchTargets ? 46 : 40,
                      paddingHorizontal: largeTouchTargets ? 24 : 20,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={L('Aramayı temizle', 'Clear search')}
                >
                  <Text
                    style={{
                      color: theme.primary,
                      fontSize: fs(13.5),
                      fontWeight: '800',
                    }}
                  >
                    {L('Aramayı temizle', 'Clear search')}
                  </Text>
                </TouchableOpacity>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
}

/* ================================================================
   Ana ekran
   ================================================================ */
export default function ToolsScreen({
  onOpenZikir, onOpenDua, onOpenCalendar, onOpenQibla,
  onOpenEsma, onOpenRamazan,
  onOpenZekat, onOpenNamazRehberi, onOpenTesbihat, onOpenQuranReader,
  onOpenReligiousTopic, onBack, onOpenReligiousTerms,
  onOpenSiyer, onOpenVedaHutbesi
}) {
  const { language } = useTranslation();
  const L = (tr, en) => ((language || 'tr') === 'en' ? en : tr);
  const getTheme = useAppStore((state) => state.getTheme);
  const isSimpleMode = useAppStore((state) => state.isSimpleMode);
  const setReadingFontScale = useAppStore((state) => state.setReadingFontScale);

  const readingFontScale = useReadingFontScale();
  const highContrast = useAppStore((s) => s.highContrast);
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets) ?? false;

  const rawTheme = getTheme();
  const theme = rawTheme;

  const insets = useSafeAreaInsets();
  const bottomBarPadding = useBottomNavReserve();
  const scrollRef = useRef(null);

  const [religiousModalVisible, setReligiousModalVisible] = useState(false);
  const [hasOpenedModal, setHasOpenedModal] = useState(false);
  const reduceMotion = useReducedMotion();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const TOUR_KEY = '@hilal/tools_tour_seen_v1';
  const tourFeaturedRef = useRef(null);
  const tourWorshipRef = useRef(null);
  const tourReligiousRef = useRef(null);
  const tourGuideRef = useRef(null);
  const tourLibraryRef = useRef(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(TOUR_KEY)
      .then((seen) => { if (alive && !seen) setShowTour(true); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const dismissTour = useCallback(() => {
    setShowTour(false);
    AsyncStorage.setItem(TOUR_KEY, '1').catch(() => {});
  }, []);

  /* eslint-disable react-hooks/refs */
  const tourSteps = useMemo(() => {
    const refs = {
      featured: tourFeaturedRef,
      worship: tourWorshipRef,
      religious: tourReligiousRef,
      guide: tourGuideRef,
      library: tourLibraryRef,
    };
    const icons = {
      featured: 'star-outline',
      worship: 'heart-outline',
      religious: 'book-outline',
      guide: 'compass-outline',
      library: 'library-outline',
      nav: 'menu-outline',
    };
    const steps = [];
    const push = (key, title, desc) => steps.push({ key, ref: refs[key], icon: icons[key], title, desc });
    push(
      'featured',
      tL('Öne çıkanlar', 'Featured'),
      tL('En çok kullanılan araçlar: Kur’an, kıble ve zikirmatik. Karta dokunarak açın.', 'The most used tools: the Qur’an, qibla and the dhikr counter. Tap a card to open it.'),
    );
    push(
      'worship',
      tL('İbadet araçları', 'Worship tools'),
      tL('Dualar, takvim, Esmaül Hüsna, sözlük, namaz rehberi ve tesbihat burada.', 'Duas, calendar, Esma-ul Husna, glossary, prayer guide and tasbihat are here.'),
    );
    push(
      'religious',
      tL('Dinî bilgiler', 'Religious knowledge'),
      tL('Temel dinî konuları kategorilere ayrılmış şekilde okuyabilirsiniz.', 'Read essential religious topics organized by category.'),
    );
    push(
      'guide',
      tL('Rehber', 'Guide'),
      tL('Ramazan imsakiyesi ve zekât hesaplayıcı gibi dönemsel araçlar.', 'Seasonal tools such as the Ramadan imsakiyya and the zakat calculator.'),
    );
    push(
      'library',
      tL('Kütüphane', 'Library'),
      tL('Siyer-i Nebi ve Veda Hutbesi gibi uzun okumalar bu bölümde.', 'Long reads such as the Life of the Prophet and the Farewell Sermon are in this section.'),
    );
    steps.push({
      key: 'nav',
      ref: null,
      icon: icons.nav,
      title: tL('Alt menü', 'Bottom menu'),
      desc: tL('Ana Sayfa, Araçlar ve Ayarlar arasında alt menüden geçiş yapabilirsiniz.', 'Switch between Home, Tools and Settings from the bottom menu.'),
    });
    return steps;
  }, []);
  /* eslint-enable react-hooks/refs */

  const [scrollTopAnim] = useState(() => new Animated.Value(0));
  const showScrollTopRef = useRef(false);

  const openReligiousModal = useCallback(() => {
    setHasOpenedModal(true);
    setReligiousModalVisible(true);
  }, []);

  useEffect(() => {
    if (NAV_STATE.pendingReligiousReopen) {
      NAV_STATE.pendingReligiousReopen = false;
      const t = setTimeout(() => {
        openReligiousModal();
      }, 30);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [openReligiousModal]);

  const navigateLockRef = useRef(false);

  const fontScale = readingFontScale || 1;
  const fontIdx = useMemo(() => {
    const idx = FONT_SCALES.findIndex((v) => Math.abs(v - fontScale) < 0.01);
    return idx >= 0 ? idx : 0;
  }, [fontScale]);

  const fs = useCallback((base) => Math.round(base * fontScale), [fontScale]);

  const cycleFontScale = useCallback(() => {
    hapticImpact('medium');
    const nextIdx = (fontIdx + 1) % FONT_SCALES.length;
    setReadingFontScale(FONT_SCALES[nextIdx]);
  }, [fontIdx, setReadingFontScale]);

  /* ---------------- Üste Çık Butonu Kontrolü ---------------- */
  const handleScroll = useCallback((event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const shouldShow = offsetY > 220;
    if (shouldShow === showScrollTopRef.current) return;

    showScrollTopRef.current = shouldShow;
    setShowScrollTop(shouldShow);

    if (reduceMotion) {
      scrollTopAnim.setValue(shouldShow ? 1 : 0);
      return;
    }

    Animated.spring(scrollTopAnim, {
      toValue: shouldShow ? 1 : 0,
      speed: 28,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  }, [reduceMotion, scrollTopAnim]);

  const handleScrollToTop = useCallback(() => {
    hapticImpact('light');
    scrollRef.current?.scrollTo({ y: 0, animated: !reduceMotion });
  }, [reduceMotion]);

  /* ---------------- Tek dalga açılış animasyonu ---------------- */
  const [entranceAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) {
      entranceAnim.setValue(1);
      return undefined;
    }

    const entrance = Animated.timing(entranceAnim, {
      toValue: 1,
      duration: MOTION.entrance,
      easing: EASE.enter,
      useNativeDriver: true,
    });

    entrance.start();
    return () => entrance.stop();
  }, [entranceAnim, reduceMotion]);

  const makeSlideStyle = (offset = 8) => (
    reduceMotion
      ? undefined
      : {
          opacity: entranceAnim,
          transform: [{
            translateY: entranceAnim.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }),
          }],
        }
  );

  const heroAnimStyle = reduceMotion
    ? undefined
    : {
        opacity: entranceAnim,
        transform: [
          {
            translateY: entranceAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }),
          },
          {
            scale: entranceAnim.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }),
          },
        ],
      };

  const scrollTopAnimStyle = reduceMotion
    ? { opacity: showScrollTop ? 1 : 0 }
    : {
        opacity: scrollTopAnim,
        transform: [
          {
            translateY: scrollTopAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
          },
          {
            scale: scrollTopAnim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
          },
        ],
      };

  const routeHandlers = useMemo(() => ({
    zikir: onOpenZikir,
    dualar: onOpenDua,
    takvim: onOpenCalendar,
    qibla: onOpenQibla,
    esma: onOpenEsma,
    ramazan: onOpenRamazan,
    zekat: onOpenZekat,
    'namaz-rehberi': onOpenNamazRehberi,
    tesbihat: onOpenTesbihat,
    'quran-reader': onOpenQuranReader,
    terimler: onOpenReligiousTerms,
    siyer: onOpenSiyer,
    'veda-hutbesi': onOpenVedaHutbesi,
  }), [
    onOpenZikir, onOpenDua, onOpenCalendar, onOpenQibla,
    onOpenEsma, onOpenRamazan, onOpenZekat, onOpenNamazRehberi,
    onOpenTesbihat, onOpenQuranReader, onOpenReligiousTerms,
    onOpenSiyer, onOpenVedaHutbesi
  ]);

  const handlePress = useCallback((tool) => {
    if (tool.badge) return;
    const handler = routeHandlers[tool.route];
    if (typeof handler === 'function') handler();
  }, [routeHandlers]);

  const handleReligiousTopicPress = useCallback((topicId) => {
    if (navigateLockRef.current) return;
    if (typeof onOpenReligiousTopic !== 'function') return;

    navigateLockRef.current = true;
    hapticImpact();
    setReligiousModalVisible(false);

    setTimeout(() => {
      NAV_STATE.pendingReligiousReopen = true;
      navigateLockRef.current = false;
      onOpenReligiousTopic(topicId);
    }, 100);
  }, [onOpenReligiousTopic]);

  const isLight = theme.mode === 'light' && !highContrast;
  const heroBg = highContrast ? '#121212' : (isLight ? '#134E3A' : '#0E2420');
  const heroBorder = highContrast ? '#FFFF00' : (isLight ? '#216E53' : withAlpha(theme.primary, 0.35));
  const shadowColor = highContrast ? '#FFFFFF' : (isLight ? '#134E3A' : '#000000');

  const scrollTopBtnSize = largeTouchTargets ? 54 : 48;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar
        barStyle={highContrast || theme.mode === 'dark' ? 'light-content' : 'dark-content'}
      />

      {/* HEADER */}
      <Animated.View style={[styles.header, makeSlideStyle(-8)]}>
        {onBack ? (
          <TouchableOpacity
            onPress={() => { hapticImpact(); onBack(); }}
            accessibilityRole="button"
            accessibilityLabel={L('Geri dön', 'Go back')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.headerButton, {
              width: largeTouchTargets ? 52 : 46,
              height: largeTouchTargets ? 52 : 46,
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: highContrast ? 2 : 1,
            }]}
          >
            <Ionicons name="arrow-back" size={fs(21)} color={theme.text} />
          </TouchableOpacity>
        ) : (
          <View style={styles.headerButtonPlaceholder} />
        )}

        <View style={styles.headerTitleContainer}>
          <Text
            style={[styles.headerEyebrow, { color: theme.primary, fontSize: fs(10) }]}
            numberOfLines={1}
          >
            {L('HİLAL', 'HILAL')}
          </Text>
          <Text
            accessibilityRole="header"
            style={[styles.headerTitle, { color: theme.text, fontSize: fs(21), fontWeight: '900' }]}
            numberOfLines={1}
          >
            {L('İslami Araçlar', 'Islamic Tools')}
          </Text>
        </View>

        <TouchableOpacity
          onPress={cycleFontScale}
          accessibilityRole="button"
          accessibilityLabel={L(`Yazı boyutu: ${FONT_NAMES[fontIdx]}. Değiştirmek için dokunun.`, `Text size: ${['Normal', 'Large', 'Extra large'][fontIdx] || FONT_NAMES[fontIdx]}. Tap to change.`)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={[styles.fontButton, {
            width: largeTouchTargets ? 52 : 46,
            height: largeTouchTargets ? 52 : 46,
            backgroundColor: fontIdx > 0
              ? withAlpha(theme.primary, 0.12)
              : theme.surface,
            borderColor: fontIdx > 0 ? theme.primary : theme.border,
            borderWidth: highContrast ? 2 : 1,
          }]}
        >
          <Text style={[styles.fontButtonText, {
            color: fontIdx > 0 ? theme.primary : theme.text,
            fontSize: fs(12.5) + fontIdx * 1,
            fontWeight: '900',
          }]}>
            {FONT_LABELS[fontIdx]}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomBarPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO */}
        {!isSimpleMode ? (
          <Animated.View style={heroAnimStyle}>
            <View style={[styles.heroShadowContainer, { shadowColor }]}>
              <View style={[styles.heroCard, {
                backgroundColor: heroBg,
                borderColor: heroBorder,
                borderWidth: highContrast ? 2 : 1,
              }]}>
                <IslamicDecor
                  color={highContrast ? '#FFFF00' : theme.primary}
                  reduceMotion={reduceMotion}
                />
                <View style={[styles.heroIconGlass, {
                  backgroundColor: highContrast ? '#000000' : 'rgba(255,255,255,0.09)',
                  borderColor: highContrast ? '#FFFF00' : 'rgba(255,255,255,0.16)',
                  borderWidth: highContrast ? 2 : 1,
                  width: fs(52), height: fs(52), borderRadius: fs(17),
                }]}>
                  <MaterialCommunityIcons name="compass-rose" size={fs(26)} color={highContrast ? '#FFFF00' : '#F9F1D8'} />
                </View>
                <View style={[styles.heroText, {
                  borderLeftColor: highContrast ? '#FFFF00' : 'rgba(249,241,216,0.35)',
                }]}>
                  <Text style={[styles.heroEyebrow, { color: highContrast ? '#FFFF00' : '#A7F3D0', fontSize: fs(10) }]}>
                    {L('GÜNLÜK İBADET ASİSTANI', 'DAILY WORSHIP COMPANION')}
                  </Text>
                  <Text style={[styles.heroTitle, { color: highContrast ? '#FFFF00' : '#FFFFFF', fontSize: fs(18.5), fontWeight: '900' }]}>
                    {L('İbadet Rehberiniz', 'Your Worship Guide')}
                  </Text>
                  <Text style={[styles.heroSubtitle, { color: highContrast ? '#FFFFFF' : '#D1E5DC', fontSize: fs(13.5), fontWeight: highContrast ? '700' : '500' }]}>
                    {L('Kur’an, kıble, zikir ve ilmihal kaynakları tek yerde.', "Qur'an, qibla, dhikr and reference guides in one place.")}
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        ) : null}

        {/* ÖNE ÇIKANLAR */}
        <Animated.View ref={tourFeaturedRef} style={[styles.section, makeSlideStyle(10)]}>
          <SectionHeader
            title={L('Öne Çıkanlar', 'Featured')}
            count={FEATURED_TOOLS.length}
            icon="star"
            theme={theme}
            fs={fs}
            highContrast={highContrast}
          />
          <View style={styles.featuredGrid}>
            {FEATURED_TOOLS.map((tool) => (
              <FeaturedTile
                key={tool.id}
                tool={localizedTool(tool)}
                theme={theme}
                fs={fs}
                highContrast={highContrast}
                animValue={entranceAnim}
                reduceMotion={reduceMotion}
                onPress={() => handlePress(tool)}
              />
            ))}
          </View>
        </Animated.View>

        {/* İBADET */}
        <Animated.View ref={tourWorshipRef} style={[styles.section, makeSlideStyle(10)]}>
          <SectionHeader
            title={L('İbadet', 'Worship')}
            count={WORSHIP_TOOLS.length}
            icon="heart"
            theme={theme}
            fs={fs}
            highContrast={highContrast}
          />
          <GroupContainer theme={theme} highContrast={highContrast}>
            {WORSHIP_TOOLS.map((tool, index) => (
              <ToolRow
                key={tool.id}
                tool={localizedTool(tool)}
                theme={theme}
                fs={fs}
                highContrast={highContrast}
                reduceMotion={reduceMotion}
                isLast={index === WORSHIP_TOOLS.length - 1}
                onPress={() => handlePress(tool)}
              />
            ))}
          </GroupContainer>
        </Animated.View>

        {/* DİNÎ BİLGİLER */}
        <Animated.View ref={tourReligiousRef} style={[styles.section, makeSlideStyle(10)]}>
          <SectionHeader
            title={L('Dinî Bilgiler', 'Religious Knowledge')}
            count={RELIGIOUS_TOPIC_COUNT}
            icon="information-circle"
            theme={theme}
            fs={fs}
            highContrast={highContrast}
          />
          <GroupContainer theme={theme} highContrast={highContrast}>
            <ToolRow
              tool={{
                id: 'religious-hub',
                title: L('Temel Dinî Bilgiler', 'Basic Islamic Knowledge'),
                subtitle: L(`${RELIGIOUS_TOPIC_COUNT} konu · ${RELIGIOUS_CATEGORY_COUNT} kategori`, `${RELIGIOUS_TOPIC_COUNT} topics · ${RELIGIOUS_CATEGORY_COUNT} categories`),
                icon: 'book-open-variant',
                iconType: 'mci',
              }}
              theme={theme}
              fs={fs}
              highContrast={highContrast}
              reduceMotion={reduceMotion}
              showBadge={false}
              isLast={true}
              onPress={() => { hapticImpact(); openReligiousModal(); }}
            />
          </GroupContainer>
        </Animated.View>

        {/* REHBER */}
        <Animated.View ref={tourGuideRef} style={[styles.section, makeSlideStyle(10)]}>
          <SectionHeader
            title={L('Rehber', 'Guide')}
            count={GUIDE_TOOLS.length}
            icon="compass"
            theme={theme}
            fs={fs}
            highContrast={highContrast}
          />
          <GroupContainer theme={theme} highContrast={highContrast}>
            {GUIDE_TOOLS.map((tool, index) => (
              <ToolRow
                key={tool.id}
                tool={localizedTool(tool)}
                theme={theme}
                fs={fs}
                highContrast={highContrast}
                reduceMotion={reduceMotion}
                isLast={index === GUIDE_TOOLS.length - 1}
                onPress={() => handlePress(tool)}
              />
            ))}
          </GroupContainer>
        </Animated.View>

        {/* KÜTÜPHANE & FOOTER */}
        <Animated.View ref={tourLibraryRef} style={makeSlideStyle(10)}>
          <View style={styles.section}>
            <SectionHeader
              title={L('Kütüphane', 'Library')}
              count={LIBRARY_TOOLS.length}
              icon="library"
              theme={theme}
              fs={fs}
              highContrast={highContrast}
            />
            <GroupContainer theme={theme} highContrast={highContrast}>
              {LIBRARY_TOOLS.map((tool, index) => (
                <ToolRow
                  key={tool.id}
                  tool={localizedTool(tool)}
                  theme={theme}
                  fs={fs}
                  highContrast={highContrast}
                  reduceMotion={reduceMotion}
                  isLast={index === LIBRARY_TOOLS.length - 1}
                  onPress={() => handlePress(tool)}
                />
              ))}
            </GroupContainer>
          </View>

          {!isSimpleMode ? (
            <View style={[styles.infoFooter, {
              backgroundColor: theme.surface,
              borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.border, 0.92),
              borderWidth: highContrast ? 2 : 1,
              ...SHADOW_SM,
              shadowColor: highContrast ? '#FFFFFF' : theme.text,
            }]}>
              <View style={[styles.infoFooterIconWrap, {
                backgroundColor: highContrast ? '#000000' : withAlpha(theme.primary, 0.11),
                borderWidth: highContrast ? 2 : 1,
                borderColor: highContrast ? '#FFFFFF' : withAlpha(theme.primary, 0.24),
              }]}>
                <Ionicons name="shield-checkmark" size={fs(22)} color={theme.primary} />
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoTitle, { color: theme.text, fontSize: fs(14.5), fontWeight: '900' }]}>
                  {L('Sade ve Anlaşılır', 'Simple and Clear')}
                </Text>
                <Text style={[styles.infoDescription, { color: theme.textDim, fontSize: fs(12.5), fontWeight: highContrast ? '700' : '500' }]}>
                  {L('Okuma konforunuza göre yazı boyutunu sağ üstteki Aa düğmesinden değiştirebilirsiniz.', 'Adjust text size anytime from the Aa button in the top-right corner.')}
                </Text>
              </View>
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>

      {/* ÜSTE ÇIK YÜZEN BUTON */}
      <Animated.View
        pointerEvents={showScrollTop ? 'auto' : 'none'}
        style={[
          styles.scrollTopWrap,
          scrollTopAnimStyle,
          { bottom: Math.max(82, insets.bottom + 78) },
        ]}
      >
        <PressableScale
          onPress={handleScrollToTop}
          haptic={false}
          reduceMotion={reduceMotion}
          accessibilityRole="button"
          accessibilityLabel={L('Sayfanın en üstüne çık', 'Scroll to top')}
          style={[
            styles.scrollTopBtn,
            {
              width: scrollTopBtnSize,
              height: scrollTopBtnSize,
              borderRadius: scrollTopBtnSize / 2,
              backgroundColor: highContrast ? '#000000' : (theme.surfaceElevated || theme.surface),
              borderColor: highContrast ? '#FFFF00' : theme.border,
              borderWidth: highContrast ? 2 : 1,
              shadowColor: highContrast ? '#FFFF00' : '#000000',
            },
          ]}
        >
          <Ionicons
            name="arrow-up"
            size={fs(21)}
            color={highContrast ? '#FFFF00' : theme.primary}
          />
        </PressableScale>
      </Animated.View>

      {hasOpenedModal ? (
        <ReligiousModal
          visible={religiousModalVisible}
          onClose={() => setReligiousModalVisible(false)}
          onSelectTopic={handleReligiousTopicPress}
          topics={RELIGIOUS_TOPICS}
          theme={theme}
          fs={fs}
          highContrast={highContrast}
          largeTouchTargets={largeTouchTargets}
          reduceMotion={reduceMotion}
        />
      ) : null}

      <SpotlightTour
        key={showTour ? 'tools-tour-open' : 'tools-tour-closed'}
        visible={showTour}
        steps={tourSteps}
        onFinish={dismissTour}
        theme={theme}
        fontScale={fontScale}
        highContrast={highContrast}
      />
    </SafeAreaView>
  );
}

/* ================================================================
   Stiller
   ================================================================ */
const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14,
  },
  headerButton: {
    width: 46, height: 46, borderRadius: 15, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  headerButtonPlaceholder: { width: 46, height: 46 },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  headerEyebrow: {
    fontWeight: '800', letterSpacing: 1.1, marginBottom: 2,
  },
  headerTitle: { fontWeight: '900', letterSpacing: -0.3 },

  fontButton: {
    width: 46, height: 46, borderRadius: 15, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  fontButtonText: { fontWeight: '900' },

  scrollContent: { paddingHorizontal: 20, paddingTop: 4 },

  heroShadowContainer: {
    ...SHADOW_LG,
    borderRadius: 26,
    marginBottom: 24,
  },
  heroCard: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 26, paddingHorizontal: 20, paddingVertical: 22, gap: 16,
    overflow: 'hidden', position: 'relative',
  },
  heroIconGlass: {
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, flexShrink: 0,
  },
  heroText: {
    flex: 1,
    borderLeftWidth: 2,
    paddingLeft: 12,
  },
  heroEyebrow: {
    fontWeight: '800', letterSpacing: 1, marginBottom: 3,
  },
  heroTitle: { fontWeight: '900', letterSpacing: -0.2 },
  heroSubtitle: { lineHeight: 19, marginTop: 4, fontWeight: '500' },

  section: { marginBottom: 26 },
  sectionHeaderRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginLeft: 2, gap: 8,
  },
  sectionIconPill: {
    width: 26, height: 26, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionLabel: { fontWeight: '900', letterSpacing: 0.7 },
  sectionCountLabel: { fontWeight: '700' },
  sectionHeaderLine: { flex: 1, height: 1, opacity: 0.7 },

  featuredGrid: { flexDirection: 'row', gap: 10 },
  featuredTile: {
    flex: 1,
    paddingHorizontal: 10, paddingVertical: 16,
    borderRadius: 22, borderWidth: 1, alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    ...SHADOW_SM,
  },
  featuredTopBar: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  featuredIcon: {
    alignItems: 'center', justifyContent: 'center', marginBottom: 10, marginTop: 2,
  },
  featuredTitle: { fontWeight: '900', textAlign: 'center', width: '100%' },
  featuredSubtitle: { textAlign: 'center', marginTop: 3, fontWeight: '500', width: '100%' },

  groupContainer: {
    borderRadius: 22, borderWidth: 1, overflow: 'hidden',
    ...SHADOW_SM,
  },

  listRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 15, gap: 14,
  },
  listIcon: {
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  listTextContainer: { flex: 1, minWidth: 0 },
  listTitleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap',
  },
  listTitle: { fontWeight: '800', flexShrink: 1 },
  listSubtitle: { marginTop: 3, fontWeight: '500', lineHeight: 18 },
  listChevronWrap: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  listChevron: { flexShrink: 0 },
  badgePill: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  badgePillText: { fontWeight: '800' },

  infoFooter: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 22, borderWidth: 1, padding: 18, marginTop: 4, gap: 15,
  },
  infoFooterIconWrap: {
    width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  infoTextContainer: { flex: 1, minWidth: 0 },
  infoTitle: { fontWeight: '900' },
  infoDescription: { lineHeight: 19, marginTop: 4, fontWeight: '500' },

  /* ÜSTE ÇIK BUTONU */
  scrollTopWrap: {
    position: 'absolute',
    right: 20,
    zIndex: 20,
  },
  scrollTopBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW_LG,
  },

  /* MODAL */
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalContent: {
    maxHeight: '92%',
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    borderWidth: 1, paddingHorizontal: 20, paddingTop: 12,
  },
  modalHandle: {
    width: 44, height: 5, borderRadius: 3,
    alignSelf: 'center', marginBottom: 16, opacity: 0.7,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14, gap: 12,
  },
  modalTitle: { fontWeight: '900', letterSpacing: -0.3 },
  modalCloseButton: {
    borderRadius: 15, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  modalSearch: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, marginBottom: 12,
  },
  modalSearchInput: { flex: 1, paddingVertical: 0, fontWeight: '500' },
  modalListContent: { paddingBottom: 16 },

  /* Kategori header */
  categoryHeader: {
    marginTop: 18,
    marginBottom: 10,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryLabel: {
    letterSpacing: 0.8,
  },
  categoryCountBadge: {
    minWidth: 22,
    height: 18,
    paddingHorizontal: 6,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryCountText: {
    letterSpacing: 0.2,
  },
  categoryDivider: {
    flex: 1,
    height: 1,
    opacity: 0.5,
    marginLeft: 4,
  },

  /* Topic card */
  topicCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
    gap: 13,
  },
  topicIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  topicTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  topicTitle: {
    fontWeight: '800',
    letterSpacing: -0.1,
  },
  topicSubtitle: {
    fontWeight: '500',
  },

  /* Modal boş durum */
  modalEmpty: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 10,
  },
  modalEmptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  modalEmptyTitle: {
    textAlign: 'center',
    letterSpacing: -0.1,
  },
  modalEmptyText: {
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  modalEmptyBtn: {
    marginTop: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
