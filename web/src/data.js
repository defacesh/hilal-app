import {
  Bell,
  BookOpen,
  Clock3,
  CloudSun,
  Compass,
  Github,
  Heart,
  Moon,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  WifiOff,
} from 'lucide-react';

export const LINKS = {
  play: 'https://play.google.com/store/apps/details?id=com.karakaya.hilal',
  apk: 'https://github.com/defacesh/hilal-app/releases/latest/download/Hilal-App_v1.0.1.apk',
  repo: 'https://github.com/defacesh/hilal-app',
  releases: 'https://github.com/defacesh/hilal-app/releases',
  privacy: 'https://github.com/defacesh/hilal-app/blob/main/PRIVACY.md',
};

// Gerçek ana ekran görüntüsündeki örnek gün değerleri.
export const PRAYERS = [
  { id: 'imsak', name: 'İmsak', time: '06:27', Icon: Moon },
  { id: 'sunrise', name: 'Güneş', time: '07:57', Icon: Sunrise },
  { id: 'dhuhr', name: 'Öğle', time: '12:55', Icon: Sun },
  { id: 'asr', name: 'İkindi', time: '15:22', Icon: CloudSun },
  { id: 'maghrib', name: 'Akşam', time: '17:44', Icon: Sunset },
  { id: 'isha', name: 'Yatsı', time: '19:08', Icon: Moon },
];

export const STORY_LINES = [
  'Namaz vakitlerini Diyanet verileriyle takip et.',
  'Ezan hatırlatmalarını kerahat uyarılarıyla birleştir.',
  'Kıble yönünü pusula ve sensörlerle bul.',
  "Kur'an, dua ve zikri tek bir sade alanda tut.",
  'Verilerini cihazında, kontrolü elinde tut.',
];

export const STAGES = [
  {
    id: 'vakitler',
    screen: 'home',
    label: 'Vakitler',
    title: 'Günün tamamı tek ekranda',
    text: 'İmsak’tan Yatsı’ya altı vakit; 3×2 ızgara, dikey liste veya kompakt şerit. Sıradaki namaz ve geri sayım her zaman görünür.',
    bullets: ['3 vakit görünümü', 'Konuma göre hesaplama', 'Günlük ilerleme kartı'],
    Icon: Clock3,
    glow: 'rgba(5, 150, 105, 0.30)',
  },
  {
    id: 'bildirimler',
    screen: 'notifications',
    label: 'Hatırlatmalar',
    title: 'Vakti kaçırma, kerahatı da gör',
    text: 'Vakitten önce hatırlatma, ses ve titreşim ayarları. Güneş doğuşu, zeval ve batış kerahat uyarıları hazır.',
    bullets: ['Vakit bildirimleri', 'Kerahat uyarıları', 'Sessiz/sesli kanallar'],
    Icon: Bell,
    glow: 'rgba(184, 138, 50, 0.28)',
  },
  {
    id: 'kible',
    screen: 'qibla',
    label: 'Kıble',
    title: 'Yönü hızlıca bul',
    text: 'Cihazın pusula ve hareket sensörleriyle kıble yönünü gösteren buzlu cam efektli pusula arayüzü.',
    bullets: ['Pusula & sensörler', 'Hassas yön göstergesi', 'Buzlu cam arayüz'],
    Icon: Compass,
    glow: 'rgba(37, 99, 235, 0.26)',
  },
  {
    id: 'kuran',
    screen: 'quran',
    label: 'Kur’an & Dua',
    title: 'Manevi içerik yanında',
    text: "Kur'an-ı Kerim, günlük dualar, Esmaül Hüsna ve zikir araçları; çevrimdışı erişim ve okuma takibiyle.",
    bullets: ['Kur’an & dua', 'Esmaül Hüsna', 'Zikirmatik & tesbihat'],
    Icon: BookOpen,
    glow: 'rgba(124, 58, 237, 0.26)',
  },
];

export const HORIZONTAL_CARDS = [
  {
    id: 'gorunum',
    kicker: '01 / Görünüm',
    title: 'Üç vakit görünümü',
    text: 'Izgara, dikey liste ve kompakt şerit. Tercihin kalıcı olarak saklanır; her ekranda aynı düzen korunur.',
    points: ['3×2 ızgara', 'Liste & kompakt', 'Kalıcı tercih'],
    image: '/assets/screenshots/home.jpeg',
    Icon: Clock3,
  },
  {
    id: 'hatirlatici',
    kicker: '02 / Hatırlatma',
    title: 'Kerahat dahil bildirimler',
    text: 'Yerel bildirimler, vaktinden önce hatırlatma ve kerahat pencereleri için ayrı uyarılar.',
    points: ['Yerel bildirim', 'Ses & titreşim', 'Kerahat uyarısı'],
    image: '/assets/screenshots/tools.jpeg',
    Icon: Bell,
  },
  {
    id: 'gizlilik',
    kicker: '03 / Gizlilik',
    title: 'Veri cihazında kalır',
    text: 'Tercihler, okuma durumları ve zikir sayıları yerel depoda tutulur. Bulut hesabı zorunluluğu yoktur.',
    points: ['Yerel depolama', 'Çevrimdışı vakitler', 'Reklamsız'],
    image: '/assets/screenshots/quran.jpeg',
    Icon: ShieldCheck,
  },
  {
    id: 'tasarim',
    kicker: '04 / Tasarım',
    title: 'Türbe Yeşili & buzlu cam',
    text: 'Grafen ve Fildişi temaları, 30+ vurgu rengi, yuvarlak kartlar ve frosted glass gezinme çubuğu.',
    points: ['11 tema', '30+ vurgu rengi', 'Buzlu cam nav'],
    image: '/assets/screenshots/prayers.jpeg',
    Icon: Palette,
  },
];

export const BENTO = [
  { Icon: Sparkles, title: 'Expo SDK 58', desc: 'React Native 0.88 üzerinde modern, tek kod tabanlı yapı.', span: 'md:col-span-2' },
  { Icon: ShieldCheck, title: 'Gizlilik odaklı', desc: 'Veriler cihazında; izinler yalnızca gereken yerde.', span: '' },
  { Icon: WifiOff, title: 'Çevrimdışı hazır', desc: 'Son kaydedilen vakitler bağlantı olmadan da görünür.', span: '' },
  { Icon: Palette, title: '11 tema', desc: 'Grafen, Fildişi ve 30+ vurgu rengi.', span: 'md:col-span-2' },
  { Icon: Heart, title: 'Erişilebilirlik', desc: 'Büyük yazı, basit mod, yüksek kontrast.', span: '' },
  { Icon: Github, title: 'Açık kaynak', desc: 'Kaynak kod ve sürümler herkese açık.', span: '' },
];

export const DOWNLOADS = [
  { Icon: Play, label: 'Google Play', desc: 'Otomatik güncellemeler', href: LINKS.play, primary: true },
  { Icon: Github, label: 'GitHub APK', desc: 'İmzalı APK · v1.0.1', href: LINKS.apk, primary: false },
  { Icon: Github, label: 'Kaynak Kod', desc: 'İncele, fork’la, katkıda bulun', href: LINKS.repo, primary: false },
];
