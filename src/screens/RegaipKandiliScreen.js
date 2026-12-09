import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, Share, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppText as Text } from '../components/AppText';
import { PressableScale } from '../components/PressableScale';
import { useAppStore, useTheme, useReadingFontScale } from '../store/useAppStore';
import { useBottomNavReserve } from '../hooks/useBottomNavReserve';
import { getRegaipKandiliInfo } from '../utils/kandil';
import { useTranslation } from '../i18n/TranslationContext';

let Clipboard = null;
try { Clipboard = require('expo-clipboard'); } catch {}

const KANDIL_MESSAGES = [
  {
    id: 'msg-1',
    tr: 'Regaip Kandiliniz mübarek olsun. Kalbinize ferahlık, evinize bereket ve dualarınıza kabuliyet dilerim.',
    en: 'Blessed Regaip Kandili to you. Wishing peace to your heart, blessings to your home, and acceptance for your prayers.',
  },
  {
    id: 'msg-2',
    tr: 'Üç ayların ilk kandili olan Regaip Kandili’nin; gönüllerimize umut, yollarımıza hayır ve işlerimize kolaylık getirmesini dilerim.',
    en: 'May Regaip Kandili, the first kandil of the three sacred months, bring hope to our hearts, goodness to our path, and ease to our affairs.',
  },
  {
    id: 'msg-3',
    tr: 'Bu mübarek gecede edilen her samimi duanın ve dökülen her şükür damlasının hayırlara vesile olmasını temenni ederim. Regaip Kandiliniz mübarek olsun.',
    en: 'May every sincere prayer and every tear of gratitude on this blessed night lead to good. Blessed Regaip Kandili.',
  },
  {
    id: 'msg-4',
    tr: 'Regaip Kandili’nin rahmet ve mağfiret iklimi; kırgınlıkları onaran, sevgileri tazeleyen bir huzura dönüşsün.',
    en: 'May the climate of mercy and forgiveness of Regaip Kandili turn into a peace that heals rifts and renews love.',
  },
  {
    id: 'msg-5',
    tr: 'Recep ayının bu mübarek gecesinde; sağlığımıza afiyet, rızkımıza bereket ve kalbimize sükûnet niyaz ederim. Kandiliniz mübarek olsun.',
    en: 'On this blessed night of Rajab, I pray for well-being in health, blessings in sustenance, and calm in the heart. Blessed Kandil.',
  },
  {
    id: 'msg-6',
    tr: 'Gönüllerin birleştiği, duaların semaya yükseldiği Regaip Kandili’nde sevdiklerinizle birlikte sağlık ve huzur dolu günler dilerim.',
    en: 'On Regaip Kandili, when hearts unite and prayers rise, I wish you days full of health and peace with your loved ones.',
  },
  {
    id: 'msg-7',
    tr: 'Regaip Kandili; niyetlerimizi yenilemek, şükürle nefes almak ve iyilikte yarışmak için güzel bir vesile olsun. Kandiliniz mübarek olsun.',
    en: 'May Regaip Kandili be a gentle reminder to renew intentions, breathe in gratitude, and strive in goodness. Blessed Kandil.',
  },
  {
    id: 'msg-8',
    tr: 'Bu mübarek gecenin bereketi üzerinize, rahmeti yuvanıza, huzuru gönlünüze dolsun. Regaip Kandiliniz mübarek olsun.',
    en: 'May the blessings of this sacred night rest upon you, its mercy fill your home, and its peace settle in your heart. Blessed Regaip Kandili.',
  },
  {
    id: 'msg-9',
    tr: 'Üç ayların müjdecisi Regaip Kandili’nde; tüm hastalarımıza şifa, darda olanlara ferahlık ve hepimize hayırlı kapılar açılmasını dilerim.',
    en: 'On Regaip Kandili, harbinger of the sacred months, I pray for healing for the sick, relief for those in hardship, and doors of goodness for all.',
  },
  {
    id: 'msg-10',
    tr: 'Dualarınızın kabul, tövbelerinizin makbul, gönlünüzün daima aydınlık olduğu bir Regaip Kandili dilerim.',
    en: 'Wishing you a Regaip Kandili where your prayers are answered, your repentance accepted, and your heart bright.',
  },
  {
    id: 'msg-11',
    tr: 'Regaip Kandili’nin feyziyle geçmişin yorgunluğu şükre, geleceğin kaygısı ümide dönüşsün. Kandiliniz mübarek olsun.',
    en: 'With the grace of Regaip Kandili, may past weariness turn to gratitude and future worry turn to hope. Blessed Kandil.',
  },
  {
    id: 'msg-12',
    tr: 'Kalplerin yumuşadığı, ellerin duada buluştuğu bu mübarek gecede; size ve ailenize hayır ve bereket dolu bir gece dilerim.',
    en: 'On this sacred night when hearts soften and hands meet in prayer, I wish you and your family a night filled with goodness and blessings.',
  },
];

function pickRandomMessage(excludeId) {
  const pool = excludeId
    ? KANDIL_MESSAGES.filter((item) => item.id !== excludeId)
    : KANDIL_MESSAGES;
  const list = pool.length > 0 ? pool : KANDIL_MESSAGES;
  const idx = Math.floor(Math.random() * list.length);
  return list[idx];
}

const SUGGESTIONS = [
  {
    id: 'tesbih',
    icon: 'sparkles-outline',
    badgeTr: 'Zikir',
    badgeEn: 'Dhikr',
    title: '100 defa "Estağfirullah"',
    titleEn: 'Say "Astaghfirullah" 100 times',
    desc: 'Kalbi arındırmak, tövbe ve istiğfar için geceye sükûnetle başlangıç.',
    descEn: 'A calm start to the night for repentance, istighfar, and purifying the heart.',
  },
  {
    id: 'salat',
    icon: 'heart-outline',
    badgeTr: 'Salavat',
    badgeEn: 'Salawat',
    title: 'Salavat-ı Şerife getir',
    titleEn: 'Send Salawat upon the Prophet',
    desc: 'Peygamber Efendimize (s.a.v.) salat-u selam ile geceye bereket kat.',
    descEn: 'Bring blessings to the night with peace and blessings upon Prophet Muhammad (pbuh).',
  },
  {
    id: 'tevhid',
    icon: 'infinite-outline',
    badgeTr: 'Tesbih',
    badgeEn: 'Tasbih',
    title: 'Sübhanallah, Elhamdülillah, Allahu Ekber',
    titleEn: 'SubhanAllah, Alhamdulillah, Allahu Akbar',
    desc: 'Şükür ve tazim bilincini tazeleyen kısa ve derin tesbih zinciri.',
    descEn: 'A short, meaningful tasbih sequence renewing gratitude and awe.',
  },
  {
    id: 'dua',
    icon: 'hand-left-outline',
    badgeTr: 'Dua',
    badgeEn: 'Dua',
    title: 'Kendin, ailen ve tüm ümmet için dua et',
    titleEn: 'Make heartfelt dua for yourself, family & all',
    desc: 'Hidayet, afiyet, rızık bereketi ve zor durumda olanlar için niyazda bulun.',
    descEn: 'Pray for guidance, well-being, sustenance, and relief for those in need.',
  },
  {
    id: 'kuran',
    icon: 'book-outline',
    badgeTr: 'Tilavet',
    badgeEn: 'Recitation',
    title: "Kur'an-ı Kerim oku ve mealini düşün",
    titleEn: "Recite the Qur'an and reflect on its meaning",
    desc: 'Mülk, Rahman, Yasin veya sevdiğin surelerden okuyarak manasına kulak ver.',
    descEn: 'Recite from Surah Al-Mulk, Ar-Rahman, Yasin, or favorite passages and reflect.',
  },
  {
    id: 'sadaka',
    icon: 'gift-outline',
    badgeTr: 'İyilik',
    badgeEn: 'Charity',
    title: 'Sadaka ver ve gönül al',
    titleEn: 'Give charity and reach out',
    desc: 'İmkânın ölçüsünde sadaka ver; kırgınlıkları onar, büyükleri ve hastaları ara.',
    descEn: 'Give charity within your means; mend ties and check in on elders and the sick.',
  },
  {
    id: 'tefekkur',
    icon: 'leaf-outline',
    badgeTr: 'Muhasebe',
    badgeEn: 'Reflection',
    title: 'Nefis muhasebesi ve üç aylık niyet planı yap',
    titleEn: 'Practice self-reflection & plan the sacred months',
    desc: 'Recep, Şaban ve Ramazan için alışkanlıklarını gözden geçirip gerçekçi hedefler belirle.',
    descEn: 'Review habits across Rajab, Sha’ban, and Ramadan and set realistic intentions.',
  },
];

const NIGHT_PHASES = [
  {
    id: 'evening',
    icon: 'sunny-outline',
    timeTr: 'Akşam & Gece Girişi',
    timeEn: 'Evening & Nightfall',
    titleTr: 'Niyet, Sadaka ve Tevbe',
    titleEn: 'Intention, Charity & Repentance',
    descTr: 'Geceyi niyetle aç, istiğfar getir ve günün yorgunluğunu şükürle bırak.',
    descEn: 'Open the night with intention, recite istighfar, and lay down the day with gratitude.',
  },
  {
    id: 'midnight',
    icon: 'moon-outline',
    timeTr: 'Gece İlerlerken',
    timeEn: 'Deep Night',
    titleTr: 'Tilavet, Salavat ve Tefekkür',
    titleEn: 'Recitation, Salawat & Reflection',
    descTr: 'Sessizlikte Kur’an tilaveti, salavat ve kendi hayatına dair samimi muhasebe yap.',
    descEn: 'In quietude, devote time to Qur’an recitation, salawat, and honest reflection.',
  },
  {
    id: 'seher',
    icon: 'sparkles-outline',
    timeTr: 'Seher Vakti',
    timeEn: 'Pre-Dawn (Sahar)',
    titleTr: 'İstiğfar ve En İçten Dua',
    titleEn: 'Istighfar & Deepest Supplication',
    descTr: 'Seher vakti dualarını en berrak kelimelerle toparla; af ve istikamet dile.',
    descEn: 'Gather your most sincere prayers at pre-dawn, asking for forgiveness and steadfastness.',
  },
];

const SALAVAT = {
  arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
  latin: 'Allâhümme salli ve sellim alâ nebiyyinâ Muhammed.',
  meaning: 'Allah’ım, Peygamberimiz Muhammed’e salât ve selâm eyle.',
  meaningEn: 'O Allah, send blessings and peace upon our Prophet Muhammad.',
};

const REGAIP_DUA = {
  arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِي رَجَبٍ وَشَعْبَانَ وَبَلِّغْنَا رَمَضَانَ',
  latin: 'Allâhümme bârik lenâ fî Recebe ve Şa’bân ve belliğnâ Ramazân.',
  meaning: 'Allah’ım! Recep ve Şaban aylarını bize mübarek kıl ve bizi Ramazan’a ulaştır.',
  meaningEn: 'O Allah! Bless the months of Rajab and Sha’ban for us, and allow us to reach Ramadan.',
};

const ISTIGFHAR_DUA = {
  arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
  latin: 'Estağfirullâhel’azîmellezî lâ ilâhe illâ hüvel hayyel kayyûme ve etûbü ileyh.',
  meaning: 'Kendinden başka ilah bulunmayan, diri ve her şeyi ayakta tutan Yüce Allah’tan bağışlanma diler ve O’na tövbe ederim.',
  meaningEn: 'I seek the forgiveness of Allah the Almighty, there is no deity worthy of worship except Him, the Ever-Living, the Sustainer of all, and I repent to Him.',
};

const KANDIL_INFO = {
  tr: 'Regaip Kandili, Recep ayının ilk cuma gecesi idrak edilen mübarek bir gecedir. “Regaip”, kendisine rağbet edilen, arzu edilen bol ihsan ve lütuf anlamına gelir. Üç ayların manevi iklimine girişin ilk kandili olarak kabul edilir.',
  en: 'Regaip Kandili is a blessed night observed on the first Friday night of the month of Rajab. “Regaip” means abundant grace and blessings that are earnestly sought. It marks the first kandil night entering the spiritual season of the three sacred months.',
};

const KANDIL_MEANING_POINTS = [
  {
    id: 'raja',
    titleTr: 'Ümit ve Yöneliş (Recâ)',
    titleEn: 'Hope & Turning Back (Raja)',
    descTr: 'Allah’ın rahmetine ve lütfuna yönelerek kalpteki umudu diri tutmak.',
    descEn: 'Keeping hope alive in the heart by turning toward Allah’s mercy and grace.',
  },
  {
    id: 'shukr',
    titleTr: 'Şükür ve Farkındalık',
    titleEn: 'Gratitude & Mindfulness',
    descTr: 'Sahip olunan nimetleri fark edip söz ve davranışta ölçülü ve şükürkar olmak.',
    descEn: 'Recognizing everyday blessings and cultivating gratitude in word and action.',
  },
  {
    id: 'renewal',
    titleTr: 'Manevi Yenilenme',
    titleEn: 'Spiritual Renewal',
    descTr: 'Üç ayları Ramazan’a hazırlık ve kötü alışkanlıklardan arınma fırsatı olarak görmek.',
    descEn: 'Treating the three months as preparation for Ramadan and renewal of character.',
  },
];

export default function RegaipKandiliScreen({ onBack, onOpenZikir, onOpenDua }) {
  const theme = useTheme();
  const bottomReserve = useBottomNavReserve();
  const readingFontScale = useReadingFontScale();
  const highContrast = useAppStore((s) => s.highContrast);
  const largeTouchTargets = useAppStore((s) => s.largeTouchTargets);
  const isSimpleMode = useAppStore((s) => s.isSimpleMode);
  const { language } = useTranslation();
  const L = useCallback((tr, en) => ((language || 'tr') === 'en' ? en : tr), [language]);

  const [randomMsg, setRandomMsg] = useState(() => pickRandomMessage(null));

  const info = useMemo(
    () => getRegaipKandiliInfo(new Date()),
    [],
  );

  const fs = useCallback((n) => Math.round(n * (readingFontScale || 1)), [readingFontScale]);
  const minTouch = largeTouchTargets ? 52 : 44;
  const kandilTitle = L(info.message, 'Blessed Regaip Kandili');
  const activeRandomText = L(randomMsg.tr, randomMsg.en);

  const handleShuffleMessage = useCallback(() => {
    setRandomMsg((prev) => pickRandomMessage(prev?.id));
  }, []);

  const dateLabel = useMemo(() => {
    if (!info.dateKey) return '';
    const [y, m, d] = String(info.dateKey).split('-').map(Number);
    if (!y || !m || !d) return info.dateKey;
    try {
      return new Date(y, m - 1, d).toLocaleDateString(
        (language || 'tr') === 'en' ? 'en-US' : 'tr-TR',
        { day: 'numeric', month: 'long', year: 'numeric' },
      );
    } catch {
      return info.dateKey;
    }
  }, [info.dateKey, language]);

  const handleShareText = useCallback(async (textToShare) => {
    try {
      await Share.share({ message: textToShare });
    } catch {
      // sessiz
    }
  }, []);

  const handleCopyText = useCallback(async (textToCopy) => {
    try {
      if (Clipboard?.setStringAsync) {
        await Clipboard.setStringAsync(textToCopy);
        Alert.alert(
          L('Kopyalandı', 'Copied'),
          L('Metin panoya kopyalandı.', 'Text copied to clipboard.'),
        );
        return;
      }
      await Share.share({ message: textToCopy });
    } catch {
      // sessiz
    }
  }, [L]);

  const formatPrayerShare = useCallback(
    (prayer) => `${prayer.arabic}\n${prayer.latin}\n${L(prayer.meaning, prayer.meaningEn)}`,
    [L],
  );

  const cardSurface = theme.surface;
  const cardBorderColor = highContrast ? theme.text : theme.border;
  const cardBorderWidth = highContrast ? 2 : 1;
  const accentColor = highContrast ? theme.text : theme.primary;
  const badgeBg = highContrast ? '#000000' : `${theme.primary}18`;
  const badgeFg = highContrast ? '#ffffff' : theme.primary;
  const primaryBtnBg = highContrast ? theme.text : theme.primary;
  const primaryBtnFg = highContrast ? theme.bg : '#ffffff';

  if (!info.isRegaip) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]} edges={['top']}>
        <View style={[styles.header, { paddingTop: 8 }]}>
          <PressableScale
            onPress={onBack}
            style={[
              styles.backBtn,
              {
                minWidth: minTouch,
                minHeight: minTouch,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
                backgroundColor: theme.surface,
              },
            ]}
            accessibilityLabel={L('Geri dön', 'Go back')}
            accessibilityRole="button"
          >
            <Ionicons name="chevron-back" size={22} color={theme.text} />
          </PressableScale>
          <Text style={{ color: theme.text, fontSize: fs(20), fontWeight: '800', flex: 1 }}>
            Regaip Kandili
          </Text>
        </View>

        <View style={styles.emptyWrap}>
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: theme.surface,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
              },
            ]}
          >
            <View style={[styles.iconCircle, { backgroundColor: badgeBg }]}>
              <Ionicons name="moon-outline" size={30} color={badgeFg} />
            </View>
            <Text
              style={{
                color: theme.text,
                fontSize: fs(18),
                fontWeight: '800',
                marginTop: 14,
                textAlign: 'center',
              }}
            >
              {L('Bugün Regaip Kandili değil', 'Today is not Regaip Kandili')}
            </Text>
            <Text
              style={{
                color: theme.textDim,
                fontSize: fs(14),
                marginTop: 8,
                textAlign: 'center',
                lineHeight: fs(20),
              }}
            >
              {L(
                'Bu özel içerik yalnızca Regaip Kandili gününde aktif olarak görünür.',
                'This special content is actively shown only on the day of Regaip Kandili.',
              )}
            </Text>
            <Text
              style={{
                color: theme.textMuted || theme.textDim,
                fontSize: fs(12.5),
                marginTop: 12,
                textAlign: 'center',
                lineHeight: fs(18),
              }}
            >
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]} edges={['top']}>
      {/* Üst Bar */}
      <View style={[styles.header, { paddingTop: 8 }]}>
        <PressableScale
          onPress={onBack}
          style={[
            styles.backBtn,
            {
              minWidth: minTouch,
              minHeight: minTouch,
              borderColor: cardBorderColor,
              borderWidth: cardBorderWidth,
              backgroundColor: theme.surface,
            },
          ]}
          accessibilityLabel={L('Geri dön', 'Go back')}
          accessibilityRole="button"
        >
          <Ionicons name="chevron-back" size={22} color={theme.text} />
        </PressableScale>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontSize: fs(22), fontWeight: '900' }} numberOfLines={1}>
            Regaip Kandili
          </Text>
          <Text style={{ color: theme.textDim, fontSize: fs(13), marginTop: 2 }} numberOfLines={1}>
            {L('Kandil mesajları, dualar, salavat ve gece önerileri', 'Kandil messages, duas, salawat & night suggestions')}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: bottomReserve + 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Kart & Rastgele Kandil Mesajı */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: highContrast ? theme.surface : theme.primaryGlow || theme.surface,
              borderColor: cardBorderColor,
              borderWidth: cardBorderWidth,
            },
          ]}
        >
          <View style={[styles.topPill, { backgroundColor: badgeBg, borderColor: cardBorderColor }]}>
            <Ionicons name="sparkles" size={13} color={badgeFg} />
            <Text style={{ color: badgeFg, fontSize: fs(11.5), fontWeight: '800', letterSpacing: 0.4 }}>
              {L('ÜÇ AYLAR • RECEP', 'THREE SACRED MONTHS • RAJAB')}
            </Text>
          </View>

          <View style={[styles.iconCircle, { backgroundColor: badgeBg, marginTop: 14 }]}>
            <Ionicons name="moon" size={26} color={badgeFg} />
          </View>

          <Text
            style={{
              color: theme.text,
              fontSize: fs(25),
              fontWeight: '900',
              marginTop: 12,
              textAlign: 'center',
              letterSpacing: -0.3,
            }}
          >
            {kandilTitle}
          </Text>

          {dateLabel ? (
            <View style={[styles.dateBadge, { backgroundColor: badgeBg }]}>
              <Ionicons name="calendar-outline" size={13} color={badgeFg} />
              <Text style={{ color: accentColor, fontSize: fs(12.5), fontWeight: '700' }}>
                {dateLabel}
              </Text>
            </View>
          ) : null}

          <View
            style={[
              styles.quoteBox,
              {
                backgroundColor: cardSurface,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
              },
            ]}
          >
            <View style={styles.quoteHeader}>
              <Text style={{ color: accentColor, fontSize: fs(11), fontWeight: '800', letterSpacing: 0.6 }}>
                {L('GÜNÜN KANDİL MESAJI', 'KANDIL MESSAGE')}
              </Text>
              <Text style={{ color: theme.textDim, fontSize: fs(11), fontWeight: '700' }}>
                {KANDIL_MESSAGES.length} {L('seçenek', 'options')}
              </Text>
            </View>

            <Text
              style={{
                color: theme.text,
                fontSize: fs(14.5),
                lineHeight: fs(22.5),
                marginTop: 8,
                fontWeight: '600',
              }}
            >
              “{activeRandomText}”
            </Text>

            <View style={styles.quoteActions}>
              <PressableScale
                onPress={handleShuffleMessage}
                style={[
                  styles.shuffleBtn,
                  {
                    minHeight: minTouch,
                    backgroundColor: badgeBg,
                    borderColor: cardBorderColor,
                    borderWidth: cardBorderWidth,
                  },
                ]}
                accessibilityLabel={L('Yeni kandil mesajı oluştur', 'Generate new kandil message')}
                accessibilityRole="button"
              >
                <Ionicons name="shuffle-outline" size={17} color={badgeFg} />
                <Text style={{ color: badgeFg, fontSize: fs(13), fontWeight: '800' }}>
                  {L('Yeni mesaj', 'New message')}
                </Text>
              </PressableScale>

              <PressableScale
                onPress={() => handleShareText(activeRandomText)}
                style={[
                  styles.shareCompactBtn,
                  {
                    minHeight: minTouch,
                    backgroundColor: primaryBtnBg,
                    borderColor: primaryBtnBg,
                  },
                ]}
                accessibilityLabel={L('Kandil mesajını paylaş', 'Share kandil message')}
                accessibilityRole="button"
              >
                <Ionicons name="share-outline" size={17} color={primaryBtnFg} />
                <Text style={{ color: primaryBtnFg, fontSize: fs(13), fontWeight: '800' }}>
                  {L('Paylaş', 'Share')}
                </Text>
              </PressableScale>
            </View>
          </View>
        </View>

        {/* Kandil Bilgisi ve Manevi Boyutları */}
        <View
          style={[
            styles.infoCard,
            {
              marginTop: 16,
              backgroundColor: cardSurface,
              borderColor: cardBorderColor,
              borderWidth: cardBorderWidth,
            },
          ]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.rowIcon, { backgroundColor: badgeBg }]}>
              <Ionicons name="information-circle-outline" size={20} color={badgeFg} />
            </View>
            <Text style={{ color: theme.text, fontSize: fs(16), fontWeight: '800', flex: 1 }}>
              {L('Regaip Kandili nedir?', 'What is Regaip Kandili?')}
            </Text>
          </View>
          <Text
            style={{
              color: theme.textDim,
              fontSize: fs(13.5),
              marginTop: 10,
              lineHeight: fs(20.5),
            }}
          >
            {L(KANDIL_INFO.tr, KANDIL_INFO.en)}
          </Text>

          {!isSimpleMode && (
            <View style={{ marginTop: 14, gap: 10 }}>
              {KANDIL_MEANING_POINTS.map((pt) => (
                <View
                  key={pt.id}
                  style={[
                    styles.meaningItem,
                    {
                      backgroundColor: theme.bg,
                      borderColor: cardBorderColor,
                      borderWidth: highContrast ? 1.5 : StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <Text style={{ color: accentColor, fontSize: fs(13), fontWeight: '800' }}>
                    {L(pt.titleTr, pt.titleEn)}
                  </Text>
                  <Text style={{ color: theme.textDim, fontSize: fs(12.5), marginTop: 3, lineHeight: fs(18) }}>
                    {L(pt.descTr, pt.descEn)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Salavat Kartı */}
        <View
          style={[
            styles.prayerCard,
            {
              marginTop: 14,
              backgroundColor: cardSurface,
              borderColor: cardBorderColor,
              borderWidth: cardBorderWidth,
            },
          ]}
        >
          <View style={styles.prayerTopBar}>
            <View style={[styles.miniPill, { backgroundColor: badgeBg }]}>
              <Text style={{ color: badgeFg, fontSize: fs(11.5), fontWeight: '800', letterSpacing: 0.5 }}>
                {L('SALAVAT-I ŞERİFE', 'SALAWAT')}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <PressableScale
                onPress={() => handleCopyText(formatPrayerShare(SALAVAT))}
                style={[styles.iconActionBtn, { minWidth: minTouch, minHeight: minTouch, backgroundColor: badgeBg }]}
                accessibilityLabel={L('Salavatı kopyala', 'Copy salawat')}
                accessibilityRole="button"
              >
                <Ionicons name="copy-outline" size={18} color={badgeFg} />
              </PressableScale>
              <PressableScale
                onPress={() => handleShareText(formatPrayerShare(SALAVAT))}
                style={[styles.iconActionBtn, { minWidth: minTouch, minHeight: minTouch, backgroundColor: badgeBg }]}
                accessibilityLabel={L('Salavatı paylaş', 'Share salawat')}
                accessibilityRole="button"
              >
                <Ionicons name="share-social-outline" size={18} color={badgeFg} />
              </PressableScale>
            </View>
          </View>

          <Text
            style={{
              color: theme.text,
              fontSize: fs(21),
              fontWeight: '700',
              marginTop: 14,
              textAlign: 'center',
              lineHeight: fs(35),
            }}
          >
            {SALAVAT.arabic}
          </Text>
          <Text
            style={{
              color: accentColor,
              fontSize: fs(13.5),
              marginTop: 10,
              textAlign: 'center',
              fontStyle: 'italic',
              fontWeight: '600',
            }}
          >
            {SALAVAT.latin}
          </Text>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text
            style={{
              color: theme.text,
              fontSize: fs(13.5),
              textAlign: 'center',
              lineHeight: fs(20.5),
            }}
          >
            {L(SALAVAT.meaning, SALAVAT.meaningEn)}
          </Text>
        </View>

        {/* Regaip Duası Kartı */}
        <View
          style={[
            styles.prayerCard,
            {
              marginTop: 14,
              backgroundColor: cardSurface,
              borderColor: cardBorderColor,
              borderWidth: cardBorderWidth,
            },
          ]}
        >
          <View style={styles.prayerTopBar}>
            <View style={[styles.miniPill, { backgroundColor: badgeBg }]}>
              <Text style={{ color: badgeFg, fontSize: fs(11.5), fontWeight: '800', letterSpacing: 0.5 }}>
                {L('REGAİP & ÜÇ AYLAR DUASI', 'REGAIP & SACRED MONTHS DUA')}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <PressableScale
                onPress={() => handleCopyText(formatPrayerShare(REGAIP_DUA))}
                style={[styles.iconActionBtn, { minWidth: minTouch, minHeight: minTouch, backgroundColor: badgeBg }]}
                accessibilityLabel={L('Duayı kopyala', 'Copy dua')}
                accessibilityRole="button"
              >
                <Ionicons name="copy-outline" size={18} color={badgeFg} />
              </PressableScale>
              <PressableScale
                onPress={() => handleShareText(formatPrayerShare(REGAIP_DUA))}
                style={[styles.iconActionBtn, { minWidth: minTouch, minHeight: minTouch, backgroundColor: badgeBg }]}
                accessibilityLabel={L('Duayı paylaş', 'Share dua')}
                accessibilityRole="button"
              >
                <Ionicons name="share-social-outline" size={18} color={badgeFg} />
              </PressableScale>
            </View>
          </View>

          <Text
            style={{
              color: theme.text,
              fontSize: fs(20),
              fontWeight: '700',
              marginTop: 14,
              textAlign: 'center',
              lineHeight: fs(35),
            }}
          >
            {REGAIP_DUA.arabic}
          </Text>
          <Text
            style={{
              color: accentColor,
              fontSize: fs(13.5),
              marginTop: 10,
              textAlign: 'center',
              fontStyle: 'italic',
              fontWeight: '600',
            }}
          >
            {REGAIP_DUA.latin}
          </Text>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text
            style={{
              color: theme.text,
              fontSize: fs(13.5),
              textAlign: 'center',
              lineHeight: fs(20.5),
            }}
          >
            {L(REGAIP_DUA.meaning, REGAIP_DUA.meaningEn)}
          </Text>
        </View>

        {/* İstiğfar Kartı */}
        {!isSimpleMode && (
          <View
            style={[
              styles.prayerCard,
              {
                marginTop: 14,
                backgroundColor: cardSurface,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
              },
            ]}
          >
            <View style={styles.prayerTopBar}>
              <View style={[styles.miniPill, { backgroundColor: badgeBg }]}>
                <Text style={{ color: badgeFg, fontSize: fs(11.5), fontWeight: '800', letterSpacing: 0.5 }}>
                  {L('İSTİĞFAR & TÖVBE', 'ISTIGHFAR & REPENTANCE')}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <PressableScale
                  onPress={() => handleCopyText(formatPrayerShare(ISTIGFHAR_DUA))}
                  style={[styles.iconActionBtn, { minWidth: minTouch, minHeight: minTouch, backgroundColor: badgeBg }]}
                  accessibilityLabel={L('İstiğfarı kopyala', 'Copy istighfar')}
                  accessibilityRole="button"
                >
                  <Ionicons name="copy-outline" size={18} color={badgeFg} />
                </PressableScale>
                <PressableScale
                  onPress={() => handleShareText(formatPrayerShare(ISTIGFHAR_DUA))}
                  style={[styles.iconActionBtn, { minWidth: minTouch, minHeight: minTouch, backgroundColor: badgeBg }]}
                  accessibilityLabel={L('İstiğfarı paylaş', 'Share istighfar')}
                  accessibilityRole="button"
                >
                  <Ionicons name="share-social-outline" size={18} color={badgeFg} />
                </PressableScale>
              </View>
            </View>

            <Text
              style={{
                color: theme.text,
                fontSize: fs(19),
                fontWeight: '700',
                marginTop: 14,
                textAlign: 'center',
                lineHeight: fs(34),
              }}
            >
              {ISTIGFHAR_DUA.arabic}
            </Text>
            <Text
              style={{
                color: accentColor,
                fontSize: fs(13),
                marginTop: 10,
                textAlign: 'center',
                fontStyle: 'italic',
                fontWeight: '600',
                lineHeight: fs(19),
              }}
            >
              {ISTIGFHAR_DUA.latin}
            </Text>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text
              style={{
                color: theme.text,
                fontSize: fs(13.5),
                textAlign: 'center',
                lineHeight: fs(20.5),
              }}
            >
              {L(ISTIGFHAR_DUA.meaning, ISTIGFHAR_DUA.meaningEn)}
            </Text>
          </View>
        )}

        {/* Gece Akışı / Zaman Dilimleri */}
        {!isSimpleMode && (
          <View style={{ marginTop: 22 }}>
            <Text style={{ color: theme.text, fontSize: fs(16.5), fontWeight: '800', marginBottom: 4 }}>
              {L('Geceyi bölüm bölüm değerlendir', 'Pace your night in stages')}
            </Text>
            <Text style={{ color: theme.textDim, fontSize: fs(12.5), marginBottom: 12 }}>
              {L(
                'Uzun ve yorucu bir tempo yerine gecenin akışına yayılan sakin bir plan oluştur.',
                'Instead of rushing all at once, follow a calm rhythm across the night.',
              )}
            </Text>

            <View style={{ gap: 10 }}>
              {NIGHT_PHASES.map((phase) => (
                <View
                  key={phase.id}
                  style={[
                    styles.phaseCard,
                    {
                      backgroundColor: cardSurface,
                      borderColor: cardBorderColor,
                      borderWidth: cardBorderWidth,
                    },
                  ]}
                >
                  <View style={[styles.rowIcon, { backgroundColor: badgeBg }]}>
                    <Ionicons name={phase.icon} size={20} color={badgeFg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: accentColor, fontSize: fs(11.5), fontWeight: '800' }}>
                      {L(phase.timeTr, phase.timeEn)}
                    </Text>
                    <Text style={{ color: theme.text, fontSize: fs(15), fontWeight: '800', marginTop: 2 }}>
                      {L(phase.titleTr, phase.titleEn)}
                    </Text>
                    <Text style={{ color: theme.textDim, fontSize: fs(13), marginTop: 4, lineHeight: fs(19) }}>
                      {L(phase.descTr, phase.descEn)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Öneriler (Sade Metin Kartları) */}
        {!isSimpleMode && (
          <View style={{ marginTop: 22 }}>
            <Text style={{ color: theme.text, fontSize: fs(16.5), fontWeight: '800', marginBottom: 4 }}>
              {L('Bu gece için öneriler', 'Suggestions for tonight')}
            </Text>
            <Text style={{ color: theme.textDim, fontSize: fs(12.5), marginBottom: 12 }}>
              {L(
                'Bu mübarek gecede değerlendirebileceğin manevi ve insani hatırlatmalar.',
                'Spiritual and everyday reminders to reflect on during this blessed night.',
              )}
            </Text>

            {SUGGESTIONS.map((s) => (
              <View
                key={s.id}
                style={[
                  styles.rowCard,
                  {
                    backgroundColor: cardSurface,
                    borderColor: cardBorderColor,
                    borderWidth: cardBorderWidth,
                  },
                ]}
              >
                <View style={[styles.rowIcon, { backgroundColor: badgeBg }]}>
                  <Ionicons name={s.icon} size={20} color={badgeFg} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.rowTitleLine}>
                    <Text
                      style={{
                        color: theme.text,
                        fontSize: fs(15),
                        fontWeight: '700',
                        flex: 1,
                      }}
                    >
                      {L(s.title, s.titleEn)}
                    </Text>
                    <View style={[styles.tagChip, { backgroundColor: badgeBg }]}>
                      <Text style={{ color: badgeFg, fontSize: fs(11), fontWeight: '700' }}>
                        {L(s.badgeTr, s.badgeEn)}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={{
                      color: theme.textDim,
                      fontSize: fs(13),
                      marginTop: 4,
                      lineHeight: fs(18.5),
                    }}
                  >
                    {L(s.desc, s.descEn)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Hızlı Geçiş */}
        <View style={{ marginTop: 18, gap: 10 }}>
          <Text style={{ color: theme.text, fontSize: fs(16.5), fontWeight: '800', marginBottom: 2 }}>
            {L('Hızlı geçiş', 'Quick access')}
          </Text>

          <PressableScale
            onPress={onOpenZikir}
            style={[
              styles.actionBtn,
              {
                minHeight: minTouch,
                backgroundColor: cardSurface,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
              },
            ]}
            accessibilityLabel={L('Zikirmatik aç', 'Open dhikr counter')}
            accessibilityRole="button"
          >
            <View style={[styles.rowIcon, { backgroundColor: badgeBg }]}>
              <Ionicons name="radio-button-on-outline" size={20} color={badgeFg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: fs(15), fontWeight: '700' }}>
                {L('Zikirmatik', 'Dhikr counter')}
              </Text>
              <Text style={{ color: theme.textDim, fontSize: fs(12.5), marginTop: 2 }}>
                {L(
                  'Estağfirullah, tesbih ve salavat çekmek için zikir sayacına geç',
                  'Open the dhikr counter for istighfar, tasbih, and salawat',
                )}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textDim} />
          </PressableScale>

          <PressableScale
            onPress={onOpenDua}
            style={[
              styles.actionBtn,
              {
                minHeight: minTouch,
                backgroundColor: cardSurface,
                borderColor: cardBorderColor,
                borderWidth: cardBorderWidth,
              },
            ]}
            accessibilityLabel={L('Dualar sayfasını aç', 'Open duas page')}
            accessibilityRole="button"
          >
            <View style={[styles.rowIcon, { backgroundColor: badgeBg }]}>
              <Ionicons name="hand-left-outline" size={20} color={badgeFg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: fs(15), fontWeight: '700' }}>
                {L('Dualar ve okuma', 'Duas & reading')}
              </Text>
              <Text style={{ color: theme.textDim, fontSize: fs(12.5), marginTop: 2 }}>
                {L('Kandil duaları ve okuma akışına geç', 'Go to kandil duas and reading flow')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textDim} />
          </PressableScale>
        </View>

        <Text
          style={{
            color: theme.textDim,
            fontSize: fs(12),
            lineHeight: fs(17.5),
            marginTop: 22,
            textAlign: 'center',
          }}
        >
          {L(
            'Not: Bu özel sayfa yalnızca Regaip Kandili gününde aktif olur.',
            'Note: this special page is active only on the day of Regaip Kandili.',
          )}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyCard: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 8,
  },
  quoteBox: {
    width: '100%',
    borderRadius: 18,
    padding: 16,
    marginTop: 16,
  },
  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quoteActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  shuffleBtn: {
    flex: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  shareCompactBtn: {
    flex: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  infoCard: {
    borderRadius: 20,
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  meaningItem: {
    borderRadius: 14,
    padding: 12,
  },
  prayerCard: {
    borderRadius: 20,
    padding: 18,
  },
  prayerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  iconActionBtn: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
    width: '100%',
  },
  phaseCard: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  rowCard: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 10,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  actionBtn: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
