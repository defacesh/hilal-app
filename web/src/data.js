import {
  Bell,
  BookOpen,
  Clock3,
  Compass,
  Eye,
  Github,
  GraduationCap,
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

export const DEVELOPER = {
  name: 'Hasan Hüseyin KARAKAYA',
  handle: '@defacesh',
  profile: 'https://github.com/defacesh',
  email: 'krkyhsn@proton.me',
};

export const STORY_LINES = [
  'Namaz vakitlerini Diyanet verileriyle, tek bakışta takip et.',
  'Vakti kaçırma: hatırlatmalar ve kerahat uyarıları seni yakalar.',
  'Kıble yönünü sensörlerle bul, mesafeyi ve hedef açıyı gör.',
  "Kur’an, dua ve zikri reklamsız bir alanda yanında taşı.",
  'Verilerin cihazında kalsın; kodunu herkes inceleyebilsin.',
];

export const STAGES = [
  {
    id: 'vakitler',
    image: '/assets/screenshots/home.jpeg',
    label: 'Namaz Vakitleri',
    title: 'Bir bakışta bütün gün',
    text: 'Hangi vaktin girdiğini, hangisinin kaldığını ve ne kadar süre olduğunu tek ekrandan okursun. İmsak, Öğle, İkindi, Akşam ve Yatsı kartları; sıradaki namaz ve günlük ilerleme yanında. Vakit görünümünü ızgara, liste veya kompakt şerit olarak değiştirebilirsin.',
    proof: 'Gerçek ekranda: Darıca · Akşam 17:51 · 3/5 vakit · 01:14:36 kaldı',
    bullets: ['3×2 vakit kartı', 'Geri sayım & ilerleme', 'Kalıcı görünüm tercihi'],
    Icon: Clock3,
    glow: 'rgba(5, 150, 105, 0.30)',
  },
  {
    id: 'araclar',
    image: '/assets/screenshots/tools.jpeg',
    label: 'İslami Araçlar',
    title: 'Aradığın araç ilk ekranda',
    text: 'Kur’an’ı açmak, kıbleye yönelmek veya Zikirmatik’i başlatmak için menülerde gezmen gerekmez. Öne çıkanlar bölümünde bu üçü; hemen altında Dualar, Dini Takvim, Esmaül Hüsna ve Dini Sözlük seni bekler.',
    proof: 'Gerçek ekranda: Öne çıkanlar + 4 ibadet kategorisi',
    bullets: ['Kur’an & Kıble', 'Zikirmatik', 'Takvim & sözlük'],
    Icon: Grid2X2,
    glow: 'rgba(184, 138, 50, 0.26)',
  },
  {
    id: 'kible',
    image: '/assets/screenshots/qibla.jpeg',
    label: 'Kıble Pusulası',
    title: 'Yönü bilince gönül rahat eder',
    text: 'Cihazın pusula ve hareket sensörleriyle anlık yönü görürsün. Hedef kıble açısı, Kâbe’ye uzaklık ve sensör durumü aynı ekranda; “Kıble tam önünüzde!” uyarısıyla yönün doğruluğunu anlarsın.',
    proof: 'Gerçek ekranda: 151° yön · 152° hedef · 2.366 km · İyi Durumda',
    bullets: ['Anlık yön', 'Hedef açı & mesafe', 'Sensör durumu'],
    Icon: Compass,
    glow: 'rgba(37, 99, 235, 0.26)',
  },
  {
    id: 'kuran',
    image: '/assets/screenshots/quran.jpeg',
    label: 'Kur’an-ı Kerim',
    title: 'Ayetler yanında, bağlantı olmasa da',
    text: 'Fâtıha’yı açtığında ayetler sade bir akışla dizilir. Arapça, Arapça + Meal veya Sadece Türkçe görünümünü seçebilir; çevrimdışı rozetiyle metnin cihazında olduğunu görürsün.',
    proof: 'Gerçek ekranda: Fâtıha · 7 ayet · Mekke · ÇEVRİMDIŞI',
    bullets: ['3 okuma modu', 'Çevrimdışı metin', 'Sade ayet akışı'],
    Icon: BookOpen,
    glow: 'rgba(124, 58, 237, 0.26)',
  },
];

export const HORIZONTAL_CARDS = [
  {
    id: 'gorunum',
    kicker: '01 / Ana Sayfa',
    title: 'Günü bir bakışta planla',
    text: 'Akşam kartı öne çıkar; geri sayım ve 3/5 ilerleme çubuğu hemen altında. Hangi vaktin geçtiğini, hangisinin sıradaki olduğunu ayırt etmek için düşünmen gerekmez.',
    outcome: 'Sonuç: Vakti kaçırma korkusu yerini net bir güven algısına bırakır.',
    points: ['3×2 ızgara', 'Liste & kompakt', 'Kalıcı tercih'],
    image: '/assets/screenshots/home.jpeg',
    Icon: Clock3,
  },
  {
    id: 'araclar',
    kicker: '02 / Araçlar',
    title: 'Yedi araç, tek bir yer',
    text: 'Kur’an, Kıble, Zikirmatik, Dualar, Dini Takvim, Esmaül Hüsna ve Dini Sözlük. Her biri tek dokunuşla açılır; aradığın şeyi bulmak için uygulamayı karıştırmazsın.',
    outcome: 'Sonuç: İbadet için gereken her şey cebinde, düzenli ve sade.',
    points: ['7 gerçek modül', 'Tek dokunuş', 'Sade kategori yapısı'],
    image: '/assets/screenshots/tools.jpeg',
    Icon: Grid2X2,
  },
  {
    id: 'kuran',
    kicker: '03 / Kur’an',
    title: 'Bağlantı yokken de oku',
    text: 'Fâtıha’nın 7 ayeti cihazında hazır. Arapça, Arapça + Meal ve Sadece Türkçe seçenekleriyle okuma biçimini o anki ihtiyacına göre değiştirirsin.',
    outcome: 'Sonuç: Yolda, kırsalda veya uçakta Kur’an seni bekler.',
    points: ['7 ayet', 'ÇEVRİMDIŞI rozeti', '3 okuma modu'],
    image: '/assets/screenshots/quran.jpeg',
    Icon: BookOpen,
  },
  {
    id: 'dualar',
    kicker: '04 / Dualar',
    title: 'Günün duası hazır',
    text: '“Anne-Baba için” duası Arapça metni ve Türkçe anlamıyla karşılar. Sabah Duası ve Akşam Duası kartları hemen altında; kategori arama ile istediğin duayı bulursun.',
    outcome: 'Sonuç: Ne okuyacağını düşünmeye vakit kaybetmezsin.',
    points: ['Günün duası', 'Arapça + anlam', 'Kategori arama'],
    image: '/assets/screenshots/prayers.jpeg',
    Icon: Heart,
  },
];

export const BENTO = [
  { Icon: Sparkles, title: 'Hızlı & modern', desc: 'Expo SDK 58 ve React Native 0.88 ile tek kod tabanında, hızlı açılan bir deneyim.', span: 'md:col-span-2' },
  { Icon: ShieldCheck, title: 'Gizlilik odaklı', desc: 'Tercihler, okuma durumları ve zikir sayıları cihazında kalır; bulut hesabı gerekmez.', span: '' },
  { Icon: WifiOff, title: 'Çevrimdışı hazır', desc: 'Kur’an metni ve son kaydedilen vakitler internet olmadan da açılır.', span: '' },
  { Icon: Palette, title: 'Kişiselleştirme', desc: 'Vakit düzeni, ana sayfa kartları, yazı boyutu ve okuma tercihleri; görünümü ihtiyacına göre ayarla.', span: 'md:col-span-2' },
  { Icon: Heart, title: 'Herkes için', desc: 'Büyük yazı, basit mod, yüksek kontrast ve azaltılmış animasyon seçenekleri.', span: '' },
  { Icon: Github, title: 'Açık & güvenilir', desc: 'Kaynak kod, sürüm notları ve gizlilik politikası GitHub’da herkese açık.', span: '' },
];

export const FAQS = [
  {
    q: 'Hilal ücretsiz mi?',
    a: 'Evet. Reklam yok, abonelik yok. Google Play’den veya GitHub Releases sayfasından imzalı APK olarak indirebilirsin.',
  },
  {
    q: 'İnternet olmadan çalışır mı?',
    a: 'Kur’an metni ve son kaydedilen namaz vakitleri cihazında kalır. Güncel vakitleri almak için internet yeterlidir; bağlantı yoksa kayıtlı veriler gösterilir.',
  },
  {
    q: 'Konum izni neden gerekiyor?',
    a: 'Yalnızca namaz vakitlerini bulunduğun yere göre hesaplamak için kullanılır. Konum verisi başka bir yere gönderilmez.',
  },
  {
    q: 'iOS sürümü var mı?',
    a: 'Şu anda Hilal Android için yayında. iOS sürümü planlama aşamasındadır; hazır olduğunda buradan ve GitHub Releases sayfasından duyurulacak.',
  },
];

// Uygulamadaki gerçek ekran/modüllerden derlenen tam özellik kataloğu.
export const FEATURE_GROUPS = [
  {
    id: 'vakitler',
    title: 'Namaz & Vakitler',
    Icon: Clock3,
    items: [
      'Günlük vakitler: İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı',
      'Konuma göre otomatik hesaplama (şehir/ilçe/GPS)',
      'Diyanet ve Aladhan veri kaynakları',
      'Hesaplama yöntemi ve sapma dakikaları',
      'Sıradaki namaz, geri sayım ve vakit içi ilerleme',
      'Günlük ilerleme kartı (örn. 3/5 vakit)',
      'Kerahat uyarıları: güneş doğuşu, zeval, güneş batışı',
      'Üç vakit görünümü: ızgara, liste, kompakt şerit',
      'Kaydırınca üstte kalan sabit mini vakit kartı',
    ],
  },
  {
    id: 'bildirimler',
    title: 'Bildirimler & Hatırlatmalar',
    Icon: Bell,
    items: [
      'Vakit giriş bildirimleri',
      'Vakitten önce hatırlatma süresi ayarı',
      'Bildirim sesi ve titreşim kontrolü',
      'Cuma günü özel hatırlatması',
      '00:00–05:00 sessiz saatler',
      'Bildirim izinlerini uygulama içinden yönetme',
    ],
  },
  {
    id: 'kuran',
    title: 'Kur’an & Okuma',
    Icon: BookOpen,
    items: [
      'Sure ve ayet okuma (örn. Fâtıha, 7 ayet)',
      'Çevrimdışı Kur’an metni ve çevrimdışı rozeti',
      'Arapça / Arapça + Meal / Sadece Türkçe okuma modları',
      'Kur’an kaynağı seçimi (çevrimdışı, Diyanet, diğer)',
      'Meal kaynağı ve ana sayfa ayet kartı ayarı',
      'Okuma durumunu takip etme',
    ],
  },
  {
    id: 'dua-zikir',
    title: 'Dua, Zikir & Tesbihat',
    Icon: Heart,
    items: [
      'Günün duası (örn. Anne-Baba için)',
      'Sabah ve akşam duaları',
      'Dua, anlam veya kaynak arama',
      'Esmaül Hüsna: Allah’ın 99 ismi ve anlamları',
      'Zikirmatik ve günlük zikir sayacı',
      'Namaz tesbihatı, adım adım sayaç',
      'Tesbihatta otomatik ilerleme',
      'Vakte özel dua ve manevi içerik kartları',
    ],
  },
  {
    id: 'rehber',
    title: 'Rehber & Bilgi',
    Icon: GraduationCap,
    items: [
      'Namaz Rehberi: kılınış, rekâtlar ve dualar',
      'Dini Takvim: hicri tarih ve özel günler',
      'Dini Sözlük: ilmihal ve temel kavramlar',
      'Ramazan İmsakiyesi: sahur ve iftar vakitleri',
      'Zekât Hesaplayıcı: nakit, altın ve ticaret zekâtı',
      'Siyer-i Nebi: Peygamber Efendimizin hayatı',
      'Veda Hutbesi',
      'İslami rüya tabirleri',
    ],
  },
  {
    id: 'kible',
    title: 'Kıble & Sensörler',
    Icon: Compass,
    items: [
      'Kıble pusulası (örn. 151° yön, 152° hedef açı)',
      'Pusula ve hareket sensörlerinden yararlanma',
      'Kâbe uzaklığı (örn. 2.366 km)',
      'Sensör durum göstergesi (“İyi Durumda”)',
      '“Kıble tam önünüzde!” yön uyarısı',
    ],
  },
  {
    id: 'kisisellestirme',
    title: 'Kişiselleştirme',
    Icon: Palette,
    items: [
      'Grafen ve Fildişi temaları',
      '11 tema ve 30+ vurgu rengi',
      'Gezinme çubuğu: buzlu/opak, yüzen/birleşik, simge/metin',
      '5 ana sayfa düzen teması',
      'Ana sayfa bileşenlerini açıp kapatma',
      'Günün isimleri kartı',
      'Vakit ayeti, dua ve Esma kartları',
      'Vakit kartında ilerleme çubuğu ve kerahat uyarısı',
    ],
  },
  {
    id: 'erisilebilirlik',
    title: 'Erişilebilirlik',
    Icon: Eye,
    items: [
      'Kolay kullanım yazı boyutu hazır ayarları',
      'Kur’an, dua ve tesbihat için okuma yazısı boyutu',
      'Yüksek kontrast modu',
      'OpenDyslexic okuma dostu yazı tipi',
      'Büyük dokunma hedefleri',
      'Basit mod: çok büyük yazı ve sade arayüz',
      'Animasyonları azaltma',
      'Dokunuşlarda titreşimli geri bildirim',
    ],
  },
  {
    id: 'gizlilik',
    title: 'Gizlilik & Veri',
    Icon: ShieldCheck,
    items: [
      'Reklam yok, hesap zorunluluğu yok',
      'Tercihler ve okuma durumları cihazda saklanır',
      'Namaz vakitleri cihazda önbelleğe alınır',
      'İnternet kesintisinde kayıtlı vakitleri gösterme',
      'Konum ve bildirim izinlerini yönetme',
      'Gizlilik politikası ve “veri toplanmıyor” bilgisi',
      'Önbelleği temizleme',
      'Tüm verileri fabrika ayarlarına döndürme',
      'Açık kaynak kod, sürüm notları ve geri bildirim',
    ],
  },
];

export const DOWNLOADS = [
  { Icon: Play, label: 'Google Play', desc: 'Önerilen · otomatik güncelleme', href: LINKS.play, primary: true },
  { Icon: Github, label: 'Kaynak Kod', desc: 'İncele, fork’la, katkıda bulun', href: LINKS.repo, primary: false },
  { Icon: Github, label: 'APK (GitHub)', desc: 'Yalnızca gerekirse · v1.0.1', href: LINKS.apk, primary: false },
];
