import {
  BookOpen,
  Clock3,
  Compass,
  Github,
  Grid2X2,
  Heart,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';

export const LINKS = {
  play: 'https://play.google.com/store/apps/details?id=com.karakaya.hilal',
  apk: 'https://github.com/defacesh/hilal-app/releases/latest/download/Hilal-App_v1.0.1.apk',
  repo: 'https://github.com/defacesh/hilal-app',
  releases: 'https://github.com/defacesh/hilal-app/releases',
  privacy: 'https://github.com/defacesh/hilal-app/blob/main/PRIVACY.md',
};

export const STORY_LINES = [
  'Namaz vakitlerini Diyanet verileriyle takip et.',
  'Ezan hatırlatmalarını kerahat uyarılarıyla birleştir.',
  'Kıble yönünü pusula ve sensörlerle bul.',
  "Kur'an, dua ve zikri tek bir sade alanda tut.",
  'Verilerini cihazında, kontrolü elinde tut.',
];

// Her adım, uygulamadan alınmış gerçek bir ekran görüntüsünü kullanır.
export const STAGES = [
  {
    id: 'vakitler',
    image: '/assets/screenshots/home.jpeg',
    label: 'Namaz Vakitleri',
    title: 'Günün tamamı tek ekranda',
    text: 'Darıca için Akşam 17:51, geri sayım ve 3/5 günlük ilerleme. İmsak, Öğle, İkindi, Akşam ve Yatsı kartları tek bakışta.',
    bullets: ['3×2 vakit kartı', 'Sıradaki namaz', 'Günlük ilerleme'],
    Icon: Clock3,
    glow: 'rgba(5, 150, 105, 0.30)',
  },
  {
    id: 'araclar',
    image: '/assets/screenshots/tools.jpeg',
    label: 'İslami Araçlar',
    title: 'Her ihtiyaç tek listede',
    text: 'Kur’an, Kıble ve Zikirmatik öne çıkanlarda; Dualar, Dini Takvim, Esmaül Hüsna ve Dini Sözlük tek bir araç ekranında.',
    bullets: ['Kur’an & Kıble', 'Zikirmatik', 'Takvim & sözlük'],
    Icon: Grid2X2,
    glow: 'rgba(184, 138, 50, 0.26)',
  },
  {
    id: 'kible',
    image: '/assets/screenshots/qibla.jpeg',
    label: 'Kıble Pusulası',
    title: 'Yönü hızlıca bul',
    text: 'Darıca, Kocaeli için 151° yön ve 152° hedef kıble açısı. Kâbe uzaklığı 2.366 km, sensör durumu “İyi Durumda”.',
    bullets: ['151° yön', '152° hedef açı', '2.366 km mesafe'],
    Icon: Compass,
    glow: 'rgba(37, 99, 235, 0.26)',
  },
  {
    id: 'kuran',
    image: '/assets/screenshots/quran.jpeg',
    label: 'Kur’an-ı Kerim',
    title: 'Ayetler sade bir akışta',
    text: 'Fâtıha, 7 ayet, Mekke. Çevrimdışı erişim ve Arapça / Arapça + Meal / Sadece Türkçe görünüm seçenekleri.',
    bullets: ['Fâtıha · 7 ayet', 'Çevrimdışı', 'Arapça + meal'],
    Icon: BookOpen,
    glow: 'rgba(124, 58, 237, 0.26)',
  },
];

// Kart başlıkları, yanındaki gerçek ekran görüntüsüyle birebir eşleşir.
export const HORIZONTAL_CARDS = [
  {
    id: 'gorunum',
    kicker: '01 / Ana Sayfa',
    title: 'Üç vakit görünümü',
    text: 'Izgarada Akşam kartı öne çıkar; gerçek ekranda Darıca için 17:51 vakti, 01:14:36 geri sayım ve 3/5 ilerleme görünür.',
    points: ['3×2 ızgara', 'Liste & kompakt', 'Kalıcı tercih'],
    image: '/assets/screenshots/home.jpeg',
    Icon: Clock3,
  },
  {
    id: 'araclar',
    kicker: '02 / Araçlar',
    title: 'İslami araçlar tek yerde',
    text: 'Öne çıkanlar ve İbadet bölümü; Kur’an, Kıble, Zikirmatik, Dualar, Dini Takvim, Esmaül Hüsna ve Dini Sözlük.',
    points: ['Kur’an & Kıble', 'Zikirmatik', 'Takvim & sözlük'],
    image: '/assets/screenshots/tools.jpeg',
    Icon: Grid2X2,
  },
  {
    id: 'kuran',
    kicker: '03 / Kur’an',
    title: 'Çevrimdışı okuma',
    text: 'Fâtıha suresinde 7 ayet, Mekke etiketi ve çevrimdışı rozeti. Okuma modu Arapça, meal veya sadece Türkçe olabilir.',
    points: ['7 ayet', 'ÇEVRİMDIŞI rozeti', '3 okuma modu'],
    image: '/assets/screenshots/quran.jpeg',
    Icon: BookOpen,
  },
  {
    id: 'dualar',
    kicker: '04 / Dualar',
    title: 'Günün duası hazır',
    text: 'Anne-Baba için dua, Arapça metin ve Türkçe anlamıyla öne çıkar; Sabah Duası ve Akşam Duası kartları hemen altında.',
    points: ['Günün duası', 'Arapça + anlam', 'Kategori arama'],
    image: '/assets/screenshots/prayers.jpeg',
    Icon: Heart,
  },
];

export const BENTO = [
  { Icon: Sparkles, title: 'Expo SDK 58', desc: 'React Native 0.88 üzerinde modern, tek kod tabanlı yapı.', span: 'md:col-span-2' },
  { Icon: ShieldCheck, title: 'Gizlilik odaklı', desc: 'Veriler cihazında; izinler yalnızca gereken yerde.', span: '' },
  { Icon: WifiOff, title: 'Çevrimdışı hazır', desc: 'Kur’an ve son kaydedilen vakitler bağlantı olmadan da görünür.', span: '' },
  { Icon: Palette, title: '11 tema', desc: 'Grafen, Fildişi ve 30+ vurgu rengi.', span: 'md:col-span-2' },
  { Icon: Heart, title: 'Erişilebilirlik', desc: 'Büyük yazı, basit mod, yüksek kontrast.', span: '' },
  { Icon: Github, title: 'Açık kaynak', desc: 'Kaynak kod ve sürümler herkese açık.', span: '' },
];

export const DOWNLOADS = [
  { Icon: Play, label: 'Google Play', desc: 'Otomatik güncellemeler', href: LINKS.play, primary: true },
  { Icon: Github, label: 'GitHub APK', desc: 'İmzalı APK · v1.0.1', href: LINKS.apk, primary: false },
  { Icon: Github, label: 'Kaynak Kod', desc: 'İncele, fork’la, katkıda bulun', href: LINKS.repo, primary: false },
];
