// src/data/vakitContent.js

export const DEFAULT_MEAL_EDITION = 'tr.diyanet';

export const MEAL_EDITIONS = [
  { id: 'tr.diyanet', name: 'Diyanet İşleri Başkanlığı' },
  { id: 'tr.ates', name: 'Süleyman Ateş' },
  { id: 'tr.bulac', name: 'Ali Bulaç' },
  { id: 'tr.yazir', name: 'Elmalılı Hamdi Yazır' },
  { id: 'tr.ozturk', name: 'Yaşar Nuri Öztürk' },
  { id: 'tr.vakfi', name: 'Türkiye Diyanet Vakfı' },
];

export function getMealEditionName(id) {
  const found = MEAL_EDITIONS.find((m) => m.id === id);
  return found?.name ?? 'Diyanet İşleri Başkanlığı';
}

const VAKIT_BASLIK = {
  imsak: { tr: 'Sabah / İmsak Vakti', en: 'Dawn / Fajr' },
  sunrise: { tr: 'Güneş Doğuşu', en: 'Sunrise' },
  dhuhr: { tr: 'Öğle Vakti', en: 'Dhuhr' },
  asr: { tr: 'İkindi Vakti', en: 'Asr' },
  maghrib: { tr: 'Akşam Vakti', en: 'Maghrib' },
  isha: { tr: 'Yatsı Vakti', en: 'Isha' },
};

export function getVakitBaslik(prayerId, lang = 'tr') {
  const entry = VAKIT_BASLIK[prayerId];
  if (!entry) return lang === 'en' ? 'Prayer of the Day' : 'Günün Vakti';
  return lang === 'en' ? entry.en : entry.tr;
}

/* ================================================================
   ESMAÜL HÜSNA — TÜRKÇE İSİMLERİ VE ANLAMLARI
   ================================================================ */

export const ESMA_TR_ISIMLER = {
  1: 'Er-Rahmân', 2: 'Er-Rahîm', 3: 'El-Melik', 4: 'El-Kuddûs', 5: 'Es-Selâm',
  6: 'El-Mü’min', 7: 'El-Müheymin', 8: 'El-Azîz', 9: 'El-Cebbâr', 10: 'El-Mütekebbir',
  11: 'El-Hâlık', 12: 'El-Bâri', 13: 'El-Musavvir', 14: 'El-Gaffâr', 15: 'El-Kahhâr',
  16: 'El-Vehhâb', 17: 'Er-Rezzâk', 18: 'El-Fettâh', 19: 'El-Alîm', 20: 'El-Kâbıd',
  21: 'El-Bâsıt', 22: 'El-Hâfıd', 23: 'Er-Râfi‘', 24: 'El-Mü‘ızz', 25: 'El-Müzill',
  26: 'Es-Semî‘', 27: 'El-Basîr', 28: 'El-Hakem', 29: 'El-Adl', 30: 'El-Latîf',
  31: 'El-Habîr', 32: 'El-Halîm', 33: 'El-Azîm', 34: 'El-Gafûr', 35: 'Eş-Şekûr',
  36: 'El-Aliyy', 37: 'El-Kebîr', 38: 'El-Hafîz', 39: 'El-Mukît', 40: 'El-Hasîb',
  41: 'El-Celîl', 42: 'El-Kerîm', 43: 'Er-Rakîb', 44: 'El-Mücîb', 45: 'El-Vâsi‘',
  46: 'El-Hakîm', 47: 'El-Vedûd', 48: 'El-Mecîd', 49: 'El-Bâ‘ıs', 50: 'Eş-Şehîd',
  51: 'El-Hakk', 52: 'El-Vekîl', 53: 'El-Kaviyy', 54: 'El-Metîn', 55: 'El-Veliyy',
  56: 'El-Hamîd', 57: 'El-Muhsî', 58: 'El-Mübdi’', 59: 'El-Mu‘îd', 60: 'El-Muhyî',
  61: 'El-Mümît', 62: 'El-Hayy', 63: 'El-Kayyûm', 64: 'El-Vâcid', 65: 'El-Mâcid',
  66: 'El-Vâhid', 67: 'Es-Samed', 68: 'El-Kâdir', 69: 'El-Muktedir', 70: 'El-Mukaddim',
  71: 'El-Muahhir', 72: 'El-Evvel', 73: 'El-Âhir', 74: 'Ez-Zâhir', 75: 'El-Bâtın',
  76: 'El-Vâlî', 77: 'El-Müteâlî', 78: 'El-Berr', 79: 'Et-Tevvâb', 80: 'El-Müntekım',
  81: 'El-Afüvv', 82: 'Er-Raûf', 83: 'Mâlikü’l-Mülk', 84: 'Zû’l-Celâli ve’l-İkrâm',
  85: 'El-Muksıt', 86: 'El-Câmi‘', 87: 'El-Ganiyy', 88: 'El-Mugnî', 89: 'El-Mâni‘',
  90: 'Ed-Dârr', 91: 'En-Nâfi‘', 92: 'En-Nûr', 93: 'El-Hâdî', 94: 'El-Bedî‘',
  95: 'El-Bâkı', 96: 'El-Vâris', 97: 'Er-Raşîd', 98: 'Es-Sabûr', 99: 'Er-Rabb'
};

export const ESMA_TR_ANLAMLAR = {
  1: 'Dünyada yarattığı bütün mahlûkata merhamet eden, şefkat gösteren.',
  2: 'Ahirette yalnız müminlere sonsuz ikram ve merhamette bulunan.',
  3: 'Mülkün, kâinatın yegâne sahibi ve hükümdarı.',
  4: 'Her türlü eksiklikten, kusurdan uzak ve pek mukaddes olan.',
  5: 'Esenlik veren, kullarını her türlü tehlikeden selamete çıkaran.',
  6: 'Gönüllerde iman ışığını yakan, emniyet ve güven veren.',
  7: 'Kâinatın bütün işlerini gözetip koruyan, yöneten.',
  8: 'İzzet ve azamet sahibi, üstünlüğü her zaman galip gelen.',
  9: 'Dilediğini zorla yaptıran, kırılanları onaran, eksikleri tamamlayan.',
  10: 'Büyüklükte eşi ve benzeri olmayan, azametini gösteren.',
  11: 'Yaratıcı; her şeyi yoktan var eden.',
  12: 'Her şeyi kusursuz ve birbirine uygun şekilde yaratan.',
  13: 'Tasarlayan, varlıklara biçim ve şekil veren.',
  14: 'Kullarının günahlarını örten, çok bağışlayan.',
  15: 'Her şeye mutlak galip gelen, kahreden ve hakim olan.',
  16: 'Karşılıksız, bol bol hibeler ve nimetler bahşeden.',
  17: 'Bütün mahlûkatın rızkını veren ve ihtiyacını karşılayan.',
  18: 'Her türlü müşkülü çözen, hayır kapılarını açan.',
  19: 'Gizli açık her şeyi en ince detayına kadar bilen.',
  20: 'Dilediğinin rızkını ve ruhunu sıkan, daraltan.',
  21: 'Dilediğine rızkı ve lütfu bol bol veren, genişleten.',
  22: 'Kafirleri ve zalimleri alçaltan, derecelerini düşüren.',
  23: 'Müminleri yükselten, şeref ve derece bahşeden.',
  24: 'Dilediğine izzet veren, şereflendiren.',
  25: 'Dilediğini zillete düşüren, hor ve hakir kılan.',
  26: 'Gizli açık her sesi, yakarışı ve duayı işiten.',
  27: 'Karanlıktaki en küçük şeyi ve kalpten geçenleri gören.',
  28: 'Hükmeden, hakkı batıldan ayıran adil hakim.',
  29: 'Mutlak adalet sahibi, hiçbir şeyde haksızlık etmeyen.',
  30: 'Lütuf sahibi, kullarına sezdirmeden iyilik ulaştıran.',
  31: 'Her şeyin iç yüzünden ve gizli taraflarından haberdar olan.',
  32: 'Cezada acele etmeyen, yumuşaklık gösteren, halim olan.',
  33: 'Pek yüce, azametli, büyüklüğünün sınırı olmayan.',
  34: 'Bağışlaması bol olan, günahları örten ve affeden.',
  35: 'Kendi rızası için yapılan az amele çok mükafat veren.',
  36: 'Yüceler yücesi, makamı ve kadri en yüksek olan.',
  37: 'Büyüklükte dengi ve benzeri bulunmayan, pek büyük.',
  38: 'Her şeyi muhafaza eden, koruyan ve denetleyen.',
  39: 'Her mahlûkatın gıdasını ve azığını verip gözeten.',
  40: 'Kulların hesabını en iyi gören, herkese yettiğince kafi gelen.',
  41: 'Büyüklüğü ve ululuğu pek yüce olan.',
  42: 'İkramı, lütfu ve cömertliği sonsuz olan.',
  43: 'Bütün varlıkları her an gözetim altında tutan.',
  44: 'Duaları kabul eden, istekleri ve dilekleri geri çevirmeyen.',
  45: 'İlmi, ihsanı ve rahmeti sınır tanımayacak kadar geniş olan.',
  46: 'Her buyruğu ve her yarattığı hikmetli olan.',
  47: 'İtaatkar kullarını çok seven ve sevilmeye en layık olan.',
  48: 'Şanı, şerefi ve övgüsü pek yüce olan.',
  49: 'Ölüleri dirilten, peygamberler gönderen.',
  50: 'Her zaman ve her yerde hazır ve nazır olan, tanık olan.',
  51: 'Varlığı hiç değişmeden duran, gerçeğin ta kendisi.',
  52: 'Kullarının işlerini en iyi şekilde yöneten ve güvenilen.',
  53: 'Pek güçlü, kudretine hiçbir şey karşı koyamayan.',
  54: 'Kudret kaynağı sonsuz, sarsılmaz derecede güçlü.',
  55: 'İnananların dostu ve yardımcısı olan.',
  56: 'Övülmeye en layık, her türlü hamde layık olan.',
  57: 'Yaratılmış her şeyin sayısını bir bir bilen.',
  58: 'Maddesiz ve örneksiz olarak ilk defa yaratan.',
  59: 'Öldükten sonra mahlûkatı yeniden diriltecek olan.',
  60: 'Cansızlara hayat veren, can bağışlayan.',
  61: 'Canlıların hayatına son veren, ölümü yaratan.',
  62: 'Daima diri, ezeli ve ebedi hayat sahibi.',
  63: 'Kendi kendine var olan, kâinatı ayakta tutan.',
  64: 'Dilediğini istediği an bulan, hiçbir şeye muhtaç olmayan.',
  65: 'Şanı ve keremi pek yüce, cömertliği sonsuz.',
  66: 'Zatında, sıfatlarında ve fiillerinde tek ve eşsiz olan.',
  67: 'Her şeyin kendisine muhtaç olduğu, kendisi kimseye muhtaç olmayan.',
  68: 'İstediğini istediği gibi yapmaya gücü yeten.',
  69: 'Kudret sahipleri üzerinde dilediği gibi tasarruf eden.',
  70: 'Dilediğini öne alan, öne geçiren.',
  71: 'Dilediğini geride bırakan, erteleyen.',
  72: 'Başlangıcı olmayan, her şeyden önce var olan.',
  73: 'Sonu olmayan, her şey yok olduktan sonra da var kalacak olan.',
  74: 'Varlığı ve kudreti aşikar olan, eserleriyle görünen.',
  75: 'Mahiyeti akıllardan ve duyulardan gizli olan.',
  76: 'Bütün kâinatı yöneten ve idare eden tek hakim.',
  77: 'Aklın alabileceği her şeyden pek yüce ve noksansız olan.',
  78: 'İyiliği ve ihsanı bol olan, kullarına şefkat gösteren.',
  79: 'Tevbeleri kabul eden, günahları bağışlayan.',
  80: 'Zalimlerden ve suçlulardan adaletle intikam alan.',
  81: 'Affı bol olan, günahları silip yok eden.',
  82: 'Pek merhametli, kullarına çok acıyan ve koruyan.',
  83: 'Mülkün gerçek ve ebedi tek sahibi.',
  84: 'Büyüklük, ululuk ve ikram sahibi olan.',
  85: 'Bütün işleri birbirine denk, adaletle yapan.',
  86: 'İstediği varlıkları istediği zaman ve yerde toplayan.',
  87: 'Çok zengin, hiçbir şeye ve kimseye muhtaç olmayan.',
  88: 'Dilediğini zengin kılan, müstağni kılan.',
  89: 'İstediği şeylerin gerçekleşmesine engel olan, koruyan.',
  90: 'Dilediğine zarar veren veya zarar verilmesine müsaade eden.',
  91: 'Dilediğine fayda sağlayan, yararlı şeyleri yaratan.',
  92: 'Âlemleri aydınlatan, gönüllere hidayet ışığı veren.',
  93: 'Yol gösteren, kullarına doğru yolu ilham eden.',
  94: 'Örneksiz, emsalsiz ve harika şeyler yaratan.',
  95: 'Varlığının sonu olmayan, ebedi kalan.',
  96: 'Mülkün gerçek sahibi; her şey yok olduktan sonra geriye kalan.',
  97: 'Doğru yolu gösteren, her işi isabetli olan.',
  98: 'Çok sabırlı, cezalandırmada acele etmeyen.',
  99: 'Bütün varlıkları terbiye eden, gözeten ve yetiştiren Rabbimiz.'
};

/* İngilizce okunuş (UmmahAPI) */
export const ESMA_EN_ISIMLER = {
  1: "Ar-Rahman",
  2: "Ar-Raheem",
  3: "Al-Malik",
  4: "Al-Quddoos",
  5: "As-Salaam",
  6: "Al-Mu'min",
  7: "Al-Muhaymin",
  8: "Al-Azeez",
  9: "Al-Jabbaar",
  10: "Al-Mutakabbir",
  11: "Al-Khaaliq",
  12: "Al-Baari'",
  13: "Al-Musawwir",
  14: "Al-Ghaffaar",
  15: "Al-Qahhaar",
  16: "Al-Wahhaab",
  17: "Ar-Razzaaq",
  18: "Al-Fattaah",
  19: "Al-'Aleem",
  20: "Al-Qaabid",
  21: "Al-Baasit",
  22: "Al-Khaafid",
  23: "Ar-Raafi'",
  24: "Al-Mu'izz",
  25: "Al-Mudhil",
  26: "As-Samee'",
  27: "Al-Baseer",
  28: "Al-Hakam",
  29: "Al-'Adl",
  30: "Al-Lateef",
  31: "Al-Khabeer",
  32: "Al-Haleem",
  33: "Al-'Azeem",
  34: "Al-Ghafoor",
  35: "Ash-Shakoor",
  36: "Al-'Alee",
  37: "Al-Kabeer",
  38: "Al-Hafeez",
  39: "Al-Muqeet",
  40: "Al-Haseeb",
  41: "Al-Jaleel",
  42: "Al-Kareem",
  43: "Ar-Raqeeb",
  44: "Al-Mujeeb",
  45: "Al-Waasi'",
  46: "Al-Hakeem",
  47: "Al-Wadood",
  48: "Al-Majeed",
  49: "Al-Baa'ith",
  50: "Ash-Shaheed",
  51: "Al-Haqq",
  52: "Al-Wakeel",
  53: "Al-Qawiyy",
  54: "Al-Mateen",
  55: "Al-Waliyy",
  56: "Al-Hameed",
  57: "Al-Muhsee",
  58: "Al-Mubdi'",
  59: "Al-Mu'eed",
  60: "Al-Muhyee",
  61: "Al-Mumeet",
  62: "Al-Hayy",
  63: "Al-Qayyoom",
  64: "Al-Waajid",
  65: "Al-Maajid",
  66: "Al-Waahid",
  67: "Al-Ahad",
  68: "As-Samad",
  69: "Al-Qaadir",
  70: "Al-Muqtadir",
  71: "Al-Muqaddim",
  72: "Al-Mu'akhkhir",
  73: "Al-Awwal",
  74: "Al-Aakhir",
  75: "Az-Zaahir",
  76: "Al-Baatin",
  77: "Al-Waali",
  78: "Al-Muta'aali",
  79: "Al-Barr",
  80: "At-Tawwaab",
  81: "Al-Muntaqim",
  82: "Al-'Afuww",
  83: "Ar-Ra'oof",
  84: "Maalik-ul-Mulk",
  85: "Dhul-Jalaali wal-Ikraam",
  86: "Al-Muqsit",
  87: "Al-Jaami'",
  88: "Al-Ghaniyy",
  89: "Al-Mughni",
  90: "Al-Maani'",
  91: "Ad-Daarr",
  92: "An-Naafi'",
  93: "An-Noor",
  94: "Al-Haadi",
  95: "Al-Badee'",
  96: "Al-Baaqi",
  97: "Al-Waarith",
  98: "Ar-Rasheed",
  99: "As-Saboor",
};

/* İngilizce anlamlar (UmmahAPI) */
export const ESMA_EN_ANLAMLAR = {
  1: "The One who has plenty of mercy for the believers and the blasphemers in this world and especially for the believers in the hereafter.",
  2: "The One who has plenty of mercy for the believers.",
  3: "The One with the complete dominion, the One whose dominion is clear from imperfection.",
  4: "The One who is pure from any imperfection and clear from children and adversaries.",
  5: "The One who is free from every imperfection.",
  6: "The One who witnessed for Himself that no one is God but Him. And He witnessed for His believers that they are truthful in their belief that no one is God but Him.",
  7: "The One who witnesses the saying and deeds of His creatures.",
  8: "The strong, the defeater who is not defeated.",
  9: "The One that nothing happens in His dominion except that which He willed.",
  10: "The One who is clear from the attributes of the creatures and from resembling them.",
  11: "The One who brings everything from non-existence to existence.",
  12: "The maker, the creator who has the Power to turn the entities.",
  13: "The One who forms His creatures in different pictures.",
  14: "The One who forgives the sins of His slaves time and time again.",
  15: "The dominant, the One who has the perfect Power and is not unable over anything.",
  16: "The One who is Generous in giving plenty without any return.",
  17: "The One who provides all the creatures their needs.",
  18: "The One who opens for His slaves the closed worldly and religious matters.",
  19: "The One nothing is absent from His knowledge.",
  20: "The One who constricts the sustenance by His wisdom.",
  21: "The One who expands and widens.",
  22: "The One who lowers whoever He willed by His Destruction.",
  23: "The One who raises whoever He willed by His endowment.",
  24: "He gives esteem to whoever He willed, hence there is no one to degrade Him.",
  25: "The One who degrades whoever he willed, hence there is no one to give him esteem.",
  26: "The One who Hears all things that are heard by His Eternal Hearing without an ear, instrument or organ.",
  27: "The One who Sees all things that are seen by His Eternal Seeing without a pupil or any other instrument.",
  28: "The One who is the judge, the arbitrator, the One who has the complete authority to decide between the creatures.",
  29: "The One who is entitled to do what He does.",
  30: "The One who is kind to His slaves and endows upon them.",
  31: "The One who knows the truth of things.",
  32: "The One who delays the punishment for those who deserve it and then He might forgive them.",
  33: "The One deserving the attributes of Exaltment, Glory, Extolement, and complete Majesty.",
  34: "The One who forgives a lot.",
  35: "The One who gives a lot of reward for a little obedience.",
  36: "The One who is clear from the attributes of the creatures.",
  37: "The One who is greater than everything in status.",
  38: "The One who protects whatever and whoever He willed to protect.",
  39: "The One who has the Power.",
  40: "The One who gives the satisfaction.",
  41: "The One who is attributed with greatness of Power and Glory of status.",
  42: "The One who is clear from abjectness.",
  43: "The One that nothing is absent from Him.",
  44: "The One who answers the one in need if he asks Him and rescues the yearner if he calls upon Him.",
  45: "The Vast; The One whose mercy, knowledge, and provision encompass all things.",
  46: "The One who is correct in His doings.",
  47: "The One who loves His believing slaves and His believing slaves love Him.",
  48: "The One who is with perfect Power, High Status, Compassion, Generosity and Kindness.",
  49: "The One who resurrects His slaves after death for reward and/or punishment.",
  50: "The One who nothing is absent from Him.",
  51: "The One who truly exists.",
  52: "The One who gives the satisfaction and is relied upon.",
  53: "The One with the complete Power.",
  54: "The One with extreme Power which is un-interrupted and He does not get tired.",
  55: "The Protecting Friend; the Ally of those who believe, who brings them out of darkness into light.",
  56: "The praised One who deserves to be praised.",
  57: "The One who the count of things are known to him.",
  58: "The One who started the human being. That is, He created him.",
  59: "The One who brings back the creatures after death.",
  60: "The One who took out a living human from semen that does not have a soul.",
  61: "The One who renders the living dead.",
  62: "The One attributed with a life that is neither born nor is it coming to an end.",
  63: "The One who remains and does not end.",
  64: "The Rich who is never poor. Al-Wajd is Richness.",
  65: "The One who is Majid.",
  66: "The One without a partner.",
  67: "The One who is unique in His essence and attributes.",
  68: "The Master who is relied upon in matters and reverted to in ones needs.",
  69: "The One attributed with Power.",
  70: "The One with the perfect Power that nothing is withheld from Him.",
  71: "The One who puts things in their right place. He makes ahead what He wills.",
  72: "The One who puts things in their right place. He makes behind what He wills.",
  73: "The One whose Existence is without a beginning.",
  74: "The One whose Existence is without an end.",
  75: "The Manifest; the One above whom there is nothing.",
  76: "The Hidden; the One below whom there is nothing.",
  77: "The One who owns things and manages them.",
  78: "The One who is clear from the attributes of the creation.",
  79: "The One who is kind to His creatures, who covered them with His sustenance and specified whoever He willed among them by His support, protection, and special mercy.",
  80: "The One who grants repentance to whoever He willed among His creatures and accepts his repentance.",
  81: "The One who victoriously prevails over His enemies and punishes them for their sins.",
  82: "The One with wide forgiveness.",
  83: "The One with extreme Mercy. The Mercy of Allah is His will to endow upon whoever He willed among His creatures.",
  84: "The One who controls the Dominion and gives dominion to whoever He willed.",
  85: "The One who deserves to be Exalted and not denied.",
  86: "The One who is Just in His judgment.",
  87: "The One who gathers the creatures on a day that there is no doubt about, that is the Day of Judgment.",
  88: "The One who does not need the creation.",
  89: "The One who satisfies the necessities of the creatures.",
  90: "The Supporter who protects and gives victory to His pious believers.",
  91: "The One who makes harm reach to whoever He willed and benefit to whoever He willed.",
  92: "The One who gives benefit to whoever He willed.",
  93: "The Light; the Light of the heavens and the earth, who guides to His light whom He wills.",
  94: "The One whom with His Guidance His believers were guided, and with His Guidance the living beings have been guided to what is beneficial for them and protect them from what is harmful to them.",
  95: "The One who created the creation and formed it without any preceding example.",
  96: "The One that the state of non-existence is impossible for Him.",
  97: "The One whose Existence remains.",
  98: "The Guide to the Right Path; the One who directs to what is right.",
  99: "The One who does not quickly punish the sinners.",
};


/* ================================================================
   VAKİT DUALARI HAKKINDA TÜRKÇE METİNLER
   ================================================================ */

export const VAKIT_DUA_TR = {
  imsak: [
    {
      tr: 'Allahım! Bu sabahın hayrını, zaferini, yardımını, nurunu ve bereketini senden isterim.',
      kaynak: 'Sabah Duası',
    },
    {
      tr: 'Allahım! Bedenime, kulağıma ve gözüme afiyet ver. Senden sağlık ve afiyet dilerim.',
      kaynak: 'Ebû Dâvûd, Edeb, 101',
    },
  ],
  dhuhr: [
    {
      tr: 'Allahım! Seni anmak, sana şükretmek ve sana güzelce ibadet etmek için bana yardım et.',
      kaynak: 'Ebû Dâvûd, Vitir, 26',
    },
    {
      tr: 'Rabbimiz! Bizi doğru yola ilettikten sonra kalplerimizi eğriltme. Bize katından bir rahmet bağışla.',
      kaynak: 'Âl-i İmrân, 8',
    },
  ],
  asr: [
    {
      tr: 'Ey kalpleri halden hale çeviren Allahım! Kalbimi dinin ve itaatin üzere sabit kıl.',
      kaynak: 'Tirmizî, Kader, 7',
    },
    {
      tr: 'Allahım! Fayda vermeyen ilimden, huşû duymayan kalpten ve kabul olunmayan duadan sana sığınırım.',
      kaynak: 'Müslim, Zikir, 73',
    },
  ],
  maghrib: [
    {
      tr: 'Allahım! Akşamın gelişinde ve gecenin örtüsünde günahlarımızı bağışla, bizi koru.',
      kaynak: 'Akşam Duası',
    },
    {
      tr: 'Ey Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver. Bizi cehennem azabından koru!',
      kaynak: 'Bakara, 201',
    },
  ],
  isha: [
    {
      tr: 'Allahım! Senin adınla yatar, senin adınla kalkarım. Günahlarımı bağışla ve beni koru.',
      kaynak: 'Buhârî, Deavât, 13',
    },
    {
      tr: 'Rabbimiz! Üzerimize sabır yağdır, adımlarımızı sağlamlaştır ve kafirler topluluğuna karşı bize yardım et.',
      kaynak: 'Bakara, 250',
    },
  ],
};

export function pickDuaTR(prayerId, seed = 0) {
  const pool = VAKIT_DUA_TR[prayerId] ?? VAKIT_DUA_TR.imsak;
  const idx = Math.abs(Math.floor(seed)) % pool.length;
  return pool[idx];
}

/* ================================================================
   ESMA — API numarası → Türkçe isim ve anlam

   UmmahAPI standart sıralamayı kullanır: 66 El-Vâhid, 67 El-Ehad,
   68 Es-Samed ... 99 Es-Sabûr. Yukarıdaki yerel tablolarda El-Ehad
   bulunmadığı için 67'den sonrası bir geri kayar. Bu fonksiyon
   dönüşümü tek yerde yapar.
   ================================================================ */

const ESMA_EHAD = {
  name: 'El-Ehad',
  meaning: 'Zatında ve sıfatlarında tek olan, eşi ve benzeri bulunmayan.',
};

export function getEsmaTR(number) {
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1 || n > 99) return null;
  if (n === 67) return ESMA_EHAD;

  const localIndex = n > 67 ? n - 1 : n;
  const name = ESMA_TR_ISIMLER[localIndex];
  const meaning = ESMA_TR_ANLAMLAR[localIndex];
  if (!name && !meaning) return null;

  return { name: name ?? '', meaning: meaning ?? '' };
}