// src/data/prayerGuide.js
//
// Namaz Rehberi — kapsamlı içerik.
// Tüm metinsel içerik burada; ekran sadece render eder.
// Hüküm ve uygulamalar Hanefi mezhebi / Diyanet anlayışına göre yazılmıştır.
// `duaIds` alanı: DUAS içindeki id'ler (Arapça + okunuş + meal gösterilir).

export const FIKIH_NOTE =
  'Bilgiler Hanefi mezhebine ve Diyanet kaynaklarına göre özetlenmiştir. ' +
  'Tereddüt ettiğiniz durumlarda bir ilmihale veya müftülüğe danışın.';

/* ================================================================
   SEKMELER
   ================================================================ */
export const SECTIONS = [
  { id: 'bilgi',    title: 'Hazırlık',    icon: 'information-circle-outline' },
  { id: 'kilinis',  title: 'Kılınış',     icon: 'footsteps-outline' },
  { id: 'namazlar', title: 'Namazlar',    icon: 'list-outline' },
  { id: 'rehber',   title: 'Bilgi',       icon: 'book-outline' },
];

/* ================================================================
   DUA & SURE KÜTÜPHANESİ (Arapça, okunuş, meal)
   ================================================================ */
export const DUA_CATEGORIES = [
  { id: 'namaz',   title: 'Namaz Duaları' },
  { id: 'sure',    title: 'Namaz Sureleri' },
];

export const DUAS = [
  /* ---------- Namaz duaları ---------- */
  {
    id: 'tekbir', cat: 'namaz', title: 'Tekbir',
    arabic: 'اَللّٰهُ اَكْبَرُ',
    translit: 'Allâhü ekber.',
    meal: 'Allah en büyüktür.',
  },
  {
    id: 'subhaneke', cat: 'namaz', title: 'Sübhâneke',
    arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
    translit: 'Sübhânekellâhümme ve bihamdik, ve tebârakesmük, ve teâlâ ceddük, ve lâ ilâhe ğayrük.',
    meal: 'Allah\'ım! Seni noksan sıfatlardan tenzih ederim. Sana hamd ederim. Senin adın mübarektir. Senin şanın yücedir. Senden başka ilah yoktur.',
  },
  {
    id: 'euzu_besmele', cat: 'namaz', title: 'Eûzü - Besmele',
    arabic: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nبِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
    translit: 'Eûzü billâhi mineşşeytânirracîm.\nBismillâhirrahmânirrahîm.',
    meal: 'Kovulmuş şeytanın şerrinden Allah\'a sığınırım. Rahman ve Rahim olan Allah\'ın adıyla.',
  },
  {
    id: 'besmele', cat: 'namaz', title: 'Besmele',
    arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
    translit: 'Bismillâhirrahmânirrahîm.',
    meal: 'Rahman ve Rahim olan Allah\'ın adıyla.',
  },
  {
    id: 'ruku_tesbih', cat: 'namaz', title: 'Rükû Tesbihi',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    translit: 'Sübhâne rabbiyel azîm. (3 kere)',
    meal: 'Büyük olan Rabbimi her türlü noksanlıktan tenzih ederim.',
  },
  {
    id: 'kavme', cat: 'namaz', title: 'Kavme (Doğrulma)',
    arabic: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ\nرَبَّنَا لَكَ الْحَمْدُ',
    translit: 'Semiallâhü limen hamideh.\nRabbenâ leke\'l-hamd.',
    meal: 'Allah, kendisine hamd edeni işitir. Rabbimiz, hamd sanadır.',
  },
  {
    id: 'secde_tesbih', cat: 'namaz', title: 'Secde Tesbihi',
    arabic: 'سُبْحَانَ رَبِّيَ الْاَعْلٰى',
    translit: 'Sübhâne rabbiyel a\'lâ. (3 kere)',
    meal: 'Yüce olan Rabbimi her türlü noksanlıktan tenzih ederim.',
  },
  {
    id: 'celse', cat: 'namaz', title: 'İki Secde Arası',
    arabic: 'رَبِّ اغْفِرْ لِي',
    translit: 'Rabbiğfirlî.',
    meal: 'Rabbim! Beni bağışla.',
  },
  {
    id: 'tahiyyat', cat: 'namaz', title: 'Ettehıyyâtü',
    arabic:
      'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ\n' +
      'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ\n' +
      'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ\n' +
      'اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    translit:
      'Ettehıyyâtü lillâhi vessalevâtü vettayyibât.\n' +
      'Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh.\n' +
      'Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn.\n' +
      'Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abduhû ve resûlüh.',
    meal:
      'Dil ile, beden ve mal ile yapılan bütün ibadetler Allah\'a mahsustur. Ey Peygamber! Allah\'ın selamı, rahmeti ve bereketi senin üzerine olsun. ' +
      'Selam bizim üzerimize ve Allah\'ın salih kulları üzerine olsun. Şahitlik ederim ki Allah\'tan başka ilah yoktur ve yine şahitlik ederim ki Muhammed O\'nun kulu ve elçisidir.',
  },
  {
    id: 'salli', cat: 'namaz', title: 'Allâhümme Salli',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيمَ وَعَلٰى اٰلِ اِبْرَاهِيمَ اِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed, kemâ sallayte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
    meal: 'Allah\'ım! İbrahim\'e ve ailesine rahmet ettiğin gibi, Muhammed\'e ve ailesine de rahmet eyle. Şüphesiz sen övülmeye layıksın, şan ve şeref sahibisin.',
  },
  {
    id: 'barik', cat: 'namaz', title: 'Allâhümme Bârik',
    arabic: 'اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيمَ وَعَلٰى اٰلِ اِبْرَاهِيمَ اِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed, kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
    meal: 'Allah\'ım! İbrahim\'e ve ailesine bereket verdiğin gibi, Muhammed\'e ve ailesine de bereket ver. Şüphesiz sen övülmeye layıksın, şan ve şeref sahibisin.',
  },
  {
    id: 'rabbena_atina', cat: 'namaz', title: 'Rabbenâ Âtinâ',
    arabic: 'رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    translit: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fîl-âhırati haseneten ve kınâ azâben-nâr.',
    meal: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
  },
  {
    id: 'rabbenagfirli', cat: 'namaz', title: 'Rabbenağfirlî',
    arabic: 'رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    translit: 'Rabbenağfir lî ve li-vâlideyye ve lil-mü\'minîne yevme yekûmül hisâb.',
    meal: 'Rabbimiz! Hesabın görüleceği gün beni, annemi babamı ve bütün müminleri bağışla.',
  },
  {
    id: 'kunut1', cat: 'namaz', title: 'Kunut Duası - 1',
    arabic: 'اَللّٰهُمَّ اِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ اِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ',
    translit: 'Allâhümme innâ nesteînüke ve nestağfiruke ve nestehdîke ve nü\'minü bike ve netûbü ileyke ve netevekkelü aleyke ve nüsnî aleykel hayra küllehû neşkürüke ve lâ nekfürüke ve nahleu ve netrükü men yefcürük.',
    meal: 'Allah\'ım! Senden yardım dileriz, günahlarımızın bağışlanmasını isteriz, doğru yola iletmeni isteriz. Sana inanırız, sana tövbe ederiz, sana güveniriz. Bütün hayırları sana nispet ederek seni överiz. Sana şükreder, nankörlük etmeyiz. Sana isyan edenleri terk eder, onlarla ilgimizi keseriz.',
  },
  {
    id: 'kunut2', cat: 'namaz', title: 'Kunut Duası - 2',
    arabic: 'اَللّٰهُمَّ اِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَاِلَيْكَ نَسْعٰى وَنَحْفِدُ نَرْجُوا رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ اِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
    translit: 'Allâhümme iyyâke na\'büdü ve leke nusallî ve nescüdü ve ileyke nes\'â ve nahfidü ner\'cû rahmeteke ve nahşâ azâbeke inne azâbeke bil-küffâri mülhık.',
    meal: 'Allah\'ım! Yalnız sana ibadet ederiz. Namazı sana kılar, sana secde ederiz. Sana koşar, sana yönelir, rahmetini umar, azabından korkarız. Şüphesiz senin azabın kâfirlere ulaşacaktır.',
  },
  {
    id: 'selam', cat: 'namaz', title: 'Selam',
    arabic: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
    translit: 'Esselâmü aleyküm ve rahmetullâh.',
    meal: 'Allah\'ın selamı ve rahmeti üzerinize olsun.',
  },
  {
    id: 'cenaze_duasi', cat: 'namaz', title: 'Cenaze Duası',
    arabic: 'اَللّٰهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَشَاهِدِنَا وَغَائِبِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَاُنْثَانَا\nاَللّٰهُمَّ مَنْ اَحْيَيْتَهُ مِنَّا فَاَحْيِهِ عَلَى الْاِسْلَامِ وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْاِيمَانِ',
    translit: 'Allâhümmağfir li hayyinâ ve meyyitinâ ve şâhidinâ ve ğâibinâ ve sağîrinâ ve kebîrinâ ve zekerinâ ve ünsânâ.\nAllâhümme men ahyeytehû minnâ fe-ahyihî alel-islâm, ve men teveffeytehû minnâ fe-teveffehû alel-îmân.',
    meal: 'Allah\'ım! Dirilerimizi, ölülerimizi, hazır olanlarımızı, olmayanlarımızı, küçüklerimizi, büyüklerimizi, erkeklerimizi ve kadınlarımızı bağışla. Allah\'ım! Bizden yaşattığını İslam üzere yaşat, vefat ettirdiğini iman üzere vefat ettir.',
  },
  {
    id: 'teravih_tesbihi', cat: 'namaz', title: 'Teravih Arası Tesbih',
    arabic: 'سُبْحَانَ ذِي الْمُلْكِ وَالْمَلَكُوتِ\nسُبْحَانَ ذِي الْعِزَّةِ وَالْعَظَمَةِ وَالْهَيْبَةِ وَالْقُدْرَةِ وَالْكِبْرِيَاءِ وَالْجَبَرُوتِ\nسُبْحَانَ الْمَلِكِ الْحَيِّ الَّذِي لَا يَنَامُ وَلَا يَمُوتُ\nسُبُّوحٌ قُدُّوسٌ رَبُّنَا وَرَبُّ الْمَلَائِكَةِ وَالرُّوحِ',
    translit: 'Sübhâne zil-mülki vel-melekût.\nSübhâne zil-izzeti vel-azameti vel-heybeti vel-kudreti vel-kibriyâi vel-ceberût.\nSübhânel-melikil-hayyillezî lâ yenâmü ve lâ yemût.\nSübbûhun kuddûsun rabbünâ ve rabbül-melâiketi ver-rûh.',
    meal: 'Mülk ve melekût sahibi Allah\'ı tenzih ederim. İzzet, azamet, heybet, kudret, kibriya ve ceberut sahibi Allah\'ı tenzih ederim. Ölmeyen, uyumayan, diri Melik olan Allah\'ı tenzih ederim. Rabbimiz, meleklerin ve Cebrail\'in Rabbi, her türlü noksanlıktan uzaktır, mukaddestir.',
  },

  /* ---------- Sureler ---------- */
  {
    id: 'fatiha', cat: 'sure', title: 'Fâtiha Suresi',
    arabic:
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ\n' +
      'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ\n' +
      'الرَّحْمٰنِ الرَّحِيمِ\n' +
      'مَالِكِ يَوْمِ الدِّينِ\n' +
      'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِينُ\n' +
      'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ\n' +
      'صِرَاطَ الَّذِينَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    translit:
      'Bismillâhirrahmânirrahîm.\n' +
      'Elhamdü lillâhi rabbil-âlemîn.\n' +
      'Errahmânir-rahîm.\n' +
      'Mâliki yevmid-dîn.\n' +
      'İyyâke na\'büdü ve iyyâke nesta\'în.\n' +
      'İhdinessırâtal-müstakîm.\n' +
      'Sırâtallezîne en\'amte aleyhim ğayril-mağdûbi aleyhim ve led-dâllîn. (Âmîn)',
    meal:
      'Rahman ve Rahim olan Allah\'ın adıyla. Hamd, âlemlerin Rabbi Allah\'a mahsustur. O, Rahman\'dır, Rahim\'dir. Din gününün sahibidir. ' +
      'Yalnız sana kulluk eder, yalnız senden yardım dileriz. Bizi doğru yola ilet; kendilerine nimet verdiklerinin yoluna; gazaba uğrayanların ve sapkınların yoluna değil.',
  },
  {
    id: 'fil', cat: 'sure', title: 'Fîl Suresi',
    arabic: 'اَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِاَصْحَابِ الْفِيلِ\nاَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ\nوَاَرْسَلَ عَلَيْهِمْ طَيْرًا اَبَابِيلَ\nتَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ\nفَجَعَلَهُمْ كَعَصْفٍ مَأْكُولٍ',
    translit: 'Elem tera keyfe feale rabbüke bi-ashâbil-fîl.\nElem yec\'al keydehüm fî tadlîl.\nVe ersele aleyhim tayran ebâbîl.\nTermîhim bihicâratin min siccîl.\nFece\'alehüm keasfin me\'kûl.',
    meal: 'Rabbinin fil sahiplerine ne yaptığını görmedin mi? Onların tuzaklarını boşa çıkarmadı mı? Üzerlerine sürü sürü kuşlar gönderdi. Onlara pişmiş balçıktan taşlar atıyorlardı. Böylece onları yenmiş ekin yaprağı gibi yaptı.',
  },
  {
    id: 'kureys', cat: 'sure', title: 'Kureyş Suresi',
    arabic: 'لِاِيلَافِ قُرَيْشٍ\nاِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ\nفَلْيَعْبُدُوا رَبَّ هٰذَا الْبَيْتِ\nالَّذِي اَطْعَمَهُمْ مِنْ جُوعٍ وَاٰمَنَهُمْ مِنْ خَوْفٍ',
    translit: 'Li îlâfi kureyş.\nÎlâfihim rihleteş-şitâi ves-sayf.\nFelya\'büdû rabbe hâzel-beyt.\nEllezî et\'amehüm min cû\'in ve âmenehüm min havf.',
    meal: 'Kureyş\'in alışkanlığı için; onların kış ve yaz yolculuklarına alışkanlıkları için; bu evin (Kâbe\'nin) Rabbine kulluk etsinler. O ki onları açlıktan doyurdu ve korkudan emin kıldı.',
  },
  {
    id: 'maun', cat: 'sure', title: 'Mâûn Suresi',
    arabic: 'اَرَاَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ\nفَذٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ\nوَلَا يَحُضُّ عَلٰى طَعَامِ الْمِسْكِينِ\nفَوَيْلٌ لِلْمُصَلِّينَ\nالَّذِينَ هُمْ عَنْ صَلَاتِهِمْ سَاهُونَ\nالَّذِينَ هُمْ يُرَاؤُنَ\nوَيَمْنَعُونَ الْمَاعُونَ',
    translit: 'Era\'eytellezî yükezzibü bid-dîn.\nFezâlikellezî yedü\'ul-yetîm.\nVe lâ yehuddu alâ taâmil-miskîn.\nFe veylün lil-musallîn.\nEllezîne hüm an salâtihim sâhûn.\nEllezîne hüm yürâûn.\nVe yemneûnel-mâûn.',
    meal: 'Dini yalanlayanı gördün mü? İşte o, yetimi itip kakar; yoksulu doyurmaya teşvik etmez. Yazıklar olsun o namaz kılanlara ki onlar namazlarından gafildirler; gösteriş yaparlar ve en küçük yardımı bile esirgerler.',
  },
  {
    id: 'kevser', cat: 'sure', title: 'Kevser Suresi',
    arabic: 'اِنَّا اَعْطَيْنَاكَ الْكَوْثَرَ\nفَصَلِّ لِرَبِّكَ وَانْحَرْ\nاِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ',
    translit: 'İnnâ a\'taynâkel-kevser.\nFesalli li rabbike venhar.\nİnne şânieke hüvel-ebter.',
    meal: 'Şüphesiz biz sana Kevser\'i verdik. Öyleyse Rabbin için namaz kıl ve kurban kes. Asıl soyu kesik olan, sana kin besleyendir.',
  },
  {
    id: 'kafirun', cat: 'sure', title: 'Kâfirûn Suresi',
    arabic: 'قُلْ يَا اَيُّهَا الْكَافِرُونَ\nلَا اَعْبُدُ مَا تَعْبُدُونَ\nوَلَا اَنْتُمْ عَابِدُونَ مَا اَعْبُدُ\nوَلَا اَنَا عَابِدٌ مَا عَبَدْتُمْ\nوَلَا اَنْتُمْ عَابِدُونَ مَا اَعْبُدُ\nلَكُمْ دِينُكُمْ وَلِيَ دِينِ',
    translit: 'Kul yâ eyyuhel-kâfirûn.\nLâ a\'büdü mâ ta\'büdûn.\nVe lâ entüm âbidûne mâ a\'büd.\nVe lâ ene âbidün mâ abedtüm.\nVe lâ entüm âbidûne mâ a\'büd.\nLeküm dînüküm veliye dîn.',
    meal: 'De ki: Ey kâfirler! Ben sizin taptıklarınıza tapmam. Siz de benim ibadet ettiğime ibadet edecek değilsiniz. Ben sizin taptıklarınıza tapacak değilim. Siz de benim ibadet ettiğime ibadet edecek değilsiniz. Sizin dininiz size, benim dinim banadır.',
  },
  {
    id: 'nasr', cat: 'sure', title: 'Nasr Suresi',
    arabic: 'اِذَا جَاءَ نَصْرُ اللّٰهِ وَالْفَتْحُ\nوَرَاَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللّٰهِ اَفْوَاجًا\nفَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ اِنَّهُ كَانَ تَوَّابًا',
    translit: 'İzâ câe nasrullâhi vel-feth.\nVe raeyten-nâse yedhulûne fî dînillâhi efvâcâ.\nFe sebbih bihamdi rabbike vestağfirh, innehû kâne tevvâbâ.',
    meal: 'Allah\'ın yardımı ve fetih geldiğinde, insanların bölük bölük Allah\'ın dinine girdiklerini gördüğünde, Rabbini överek tesbih et ve O\'ndan bağışlanma dile. Çünkü O, tövbeleri çokça kabul edendir.',
  },
  {
    id: 'tebbet', cat: 'sure', title: 'Tebbet Suresi',
    arabic: 'تَبَّتْ يَدَا اَبِي لَهَبٍ وَتَبَّ\nمَا اَغْنٰى عَنْهُ مَالُهُ وَمَا كَسَبَ\nسَيَصْلٰى نَارًا ذَاتَ لَهَبٍ\nوَامْرَاَتُهُ حَمَّالَةَ الْحَطَبِ\nفِي جِيدِهَا حَبْلٌ مِنْ مَسَدٍ',
    translit: 'Tebbet yedâ ebî lehebin ve tebb.\nMâ ağnâ anhü mâlühû ve mâ keseb.\nSeyaslâ nâran zâte leheb.\nVemraetühû hammâletel-hatab.\nFî cîdihâ hablün min mesed.',
    meal: 'Ebû Leheb\'in iki eli kurusun, kurudu da. Malı ve kazandığı ona fayda vermedi. O, alevli bir ateşe girecek. Karısı da odun taşıyıcı olarak; boynunda bükülmüş bir ip olduğu halde.',
  },
  {
    id: 'ihlas', cat: 'sure', title: 'İhlâs Suresi',
    arabic: 'قُلْ هُوَ اللّٰهُ اَحَدٌ\nاَللّٰهُ الصَّمَدُ\nلَمْ يَلِدْ وَلَمْ يُولَدْ\nوَلَمْ يَكُنْ لَهُ كُفُوًا اَحَدٌ',
    translit: 'Kul hüvallâhü ehad.\nAllâhüs-samed.\nLem yelid ve lem yûled.\nVe lem yekün lehû küfüven ehad.',
    meal: 'De ki: O, Allah\'tır, bir tektir. Allah sameddir (hiçbir şeye muhtaç değildir, her şey O\'na muhtaçtır). Doğurmamış ve doğurulmamıştır. Hiçbir şey O\'na denk değildir.',
  },
  {
    id: 'felak', cat: 'sure', title: 'Felak Suresi',
    arabic: 'قُلْ اَعُوذُ بِرَبِّ الْفَلَقِ\nمِنْ شَرِّ مَا خَلَقَ\nوَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ\nوَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ\nوَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ',
    translit: 'Kul eûzü birabbil-felak.\nMin şerri mâ halak.\nVe min şerri ğâsikın izâ vekab.\nVe min şerrin-neffâsâti fîl-ukad.\nVe min şerri hâsidin izâ hased.',
    meal: 'De ki: Yarattığı şeylerin şerrinden, çöktüğü zaman karanlığın şerrinden, düğümlere üfleyenlerin şerrinden ve haset ettiği zaman hasetçinin şerrinden sabahın Rabbine sığınırım.',
  },
  {
    id: 'nas', cat: 'sure', title: 'Nâs Suresi',
    arabic: 'قُلْ اَعُوذُ بِرَبِّ النَّاسِ\nمَلِكِ النَّاسِ\nاِلٰهِ النَّاسِ\nمِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ\nالَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ\nمِنَ الْجِنَّةِ وَالنَّاسِ',
    translit: 'Kul eûzü birabbin-nâs.\nMelikin-nâs.\nİlâhin-nâs.\nMin şerril-vesvâsil-hannâs.\nEllezî yüvesvisü fî sudûrin-nâs.\nMinel-cinneti ven-nâs.',
    meal: 'De ki: İnsanların Rabbine, insanların Melikine, insanların İlahına sığınırım; sinsi vesvesecinin şerrinden. O ki insanların kalplerine vesvese verir; gerek cinlerden gerek insanlardan.',
  },
  {
    id: 'ayetel_kursi', cat: 'sure', title: 'Âyetü\'l-Kürsî',
    arabic:
      'اَللّٰهُ لَا اِلٰهَ اِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمٰوَاتِ وَمَا فِي الْاَرْضِ ' +
      'مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ اِلَّا بِاِذْنِهِ يَعْلَمُ مَا بَيْنَ اَيْدِيهِمْ وَمَا خَلْفَهُمْ ' +
      'وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ اِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمٰوَاتِ وَالْاَرْضَ ' +
      'وَلَا يَؤُدُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    translit:
      'Allâhü lâ ilâhe illâ hû, el-hayyül-kayyûm. Lâ te\'huzühû sinetün ve lâ nevm. Lehû mâ fîs-semâvâti ve mâ fîl-ard. ' +
      'Men zellezî yeşfeu indehû illâ bi-iznih. Ya\'lemü mâ beyne eydîhim ve mâ halfehüm. ' +
      'Ve lâ yühîtûne bi-şey\'in min ilmihî illâ bimâ şâe. Vesia kürsiyyühüs-semâvâti vel-ard. ' +
      'Ve lâ yeûdühû hıfzuhümâ, ve hüvel-aliyyül-azîm.',
    meal:
      'Allah, kendisinden başka hiçbir ilah olmayandır. O, diridir, her şeyi ayakta tutandır. O\'nu ne bir uyuklama tutar ne de uyku. Göklerde ve yerde ne varsa O\'nundur. ' +
      'İzni olmadan O\'nun katında kim şefaat edebilir? O, kulların önlerindekini ve arkalarındakini bilir. Onlar, O\'nun dilediği kadarının dışında ilminden hiçbir şeyi kavrayamazlar. ' +
      'O\'nun kürsüsü gökleri ve yeri kaplayacak kadar geniştir. Onları korumak O\'na ağır gelmez. O, yücedir, büyüktür.',
  },
];

export const DUA_MAP = DUAS.reduce((acc, d) => { acc[d.id] = d; return acc; }, {});

/* ================================================================
   GENEL BİLGİ KARTLARI (Hazırlık sekmesi)
   ================================================================ */
export const GENERAL_INFO = [
  {
    id: 'nedir',
    title: 'Namaz Nedir?',
    icon: 'help-circle-outline',
    body:
      'Namaz, sözlükte "dua etmek, ibadet etmek, yüceltmek" manasına gelir. ' +
      'Dini terim olarak ise tekbirle başlayıp selamla biten, belirli hareketleri ' +
      've duaları içeren en temel bedenî ibadettir. İslam\'ın beş şartından biridir.',
  },
  {
    id: 'farz',
    title: 'Kime Farzdır?',
    icon: 'person-outline',
    body:
      'Namaz kılmak; Müslüman, akıl sağlığı yerinde ve ergenlik çağına (bülûğ) ' +
      'gelmiş olan her erkek ve kadına farz-ı ayn\'dır. Çocuklara 7 yaşından ' +
      'itibaren namaz alışkanlığı kazandırılması, 10 yaşında ise namaz kılmaları ' +
      'konusunda teşvik edilmesi emredilmiştir.',
  },
  {
    id: 'sartlar',
    title: 'Namazın Dışındaki 6 Şart',
    icon: 'checkmark-done-outline',
    body: 'Namazın geçerli olabilmesi için şu 6 şart yerine getirilmelidir:',
    bullets: [
      { label: 'Hadesten Taharet', desc: 'Abdest almak, gerekirse gusletmek.' },
      { label: 'Necasetten Taharet', desc: 'Bedenin, elbisenin ve yerin temiz olması.' },
      { label: 'Setr-i Avret (Erkek)', desc: 'Göbek ile diz kapağı arası (diz dahil) örtülür.', audiences: ['erkek'] },
      { label: 'Setr-i Avret (Kadın)', desc: 'Yüz, el ve ayaklar hariç tüm beden örtülür.', audiences: ['kadin'] },
      { label: 'Setr-i Avret (Çocuk)', desc: 'Temiz ve uygun bir elbiseyle beden örtülür.', audiences: ['cocuk'] },
      { label: 'İstikbal-i Kıble', desc: 'Kâbe yönüne (kıbleye) yönelmek.' },
      { label: 'Vakit', desc: 'Namazın kendi vaktinin girmesi.' },
      { label: 'Niyet', desc: 'Kılınacak namaz için kalben niyet etmek.' },
    ],
  },
  {
    id: 'rukunler',
    title: 'Namazın İçindeki 6 Rükün (Farz)',
    icon: 'layers-outline',
    body: 'Namazın içinde yerine getirilmesi gereken rükünler:',
    bullets: [
      { label: 'İftitah Tekbiri', desc: '"Allahu Ekber" diyerek namaza başlamak.' },
      { label: 'Kıyam', desc: 'Farz namazlarda ayakta durmak.' },
      { label: 'Kıraat', desc: 'Kur\'an\'dan en az bir uzun veya üç kısa ayet okumak.' },
      { label: 'Rükû', desc: 'Eğilip elleri dizlere koyarak "Sübhâne Rabbiyel-Azîm" demek.' },
      { label: 'Secde', desc: 'Alın, burun, avuç içi, dizler ve ayak parmakları yere değecek şekilde secdeye varmak.' },
      { label: 'Kade-i Ahire', desc: 'Son oturuşta "Et-Tahiyyât" okuyacak kadar oturmak.' },
    ],
  },
  {
    id: 'vacipler',
    title: 'Namazın Vacipleri',
    icon: 'ribbon-outline',
    body: 'Unutularak terk edilirse sehiv secdesi gerekir; bilerek terk edilirse namaz yeniden kılınmalıdır.',
    bullets: [
      { label: 'Fâtiha Suresi', desc: 'Farzın ilk iki rekâtında, sünnet/nafile/vitirde her rekâtta okunur.' },
      { label: 'Zamm-ı Sure', desc: 'Fâtiha\'dan sonra bir sure veya en az üç kısa ayet eklemek.' },
      { label: 'Ta\'dîl-i Erkân', desc: 'Rükû, secde, kavme ve celsede bir tesbih süresi kadar sakin durmak.' },
      { label: 'Ka\'de-i Ûlâ', desc: 'Üç ve dört rekâtlı namazlarda ilk oturuşu yapmak.' },
      { label: 'Tahiyyât Okumak', desc: 'Her iki oturuşta da Ettehıyyâtü okumak.' },
      { label: 'Vitirde Kunut', desc: 'Üçüncü rekâtta rükûdan önce kunut dualarını okumak.' },
      { label: 'Bayram Tekbirleri', desc: 'Bayram namazında zevâit (ek) tekbirleri almak.' },
      { label: 'Selam Vermek', desc: 'Namazdan "Esselâmü aleyküm ve rahmetullâh" diyerek çıkmak.' },
    ],
  },
  {
    id: 'sunnetler',
    title: 'Sünnetler ve Mekruhlar',
    icon: 'leaf-outline',
    body: 'Namazın güzelliği ve sevabı için sünnetlere uyulur, mekruhlardan kaçınılır.',
    bullets: [
      { label: 'Sünnetler (Erkek)', desc: 'Tekbirde elleri kaldırmak, elleri bağlamak, Sübhâneke okumak, rükûda sırtı düz tutmak, secdede dirsekleri açık tutmak, salavat ve dua okumak.', audiences: ['erkek'] },
      { label: 'Sünnetler (Kadın)', desc: 'Tekbirde elleri kaldırmak, Sübhâneke okumak, rükûda ölçülü eğilmek, secdede dirsekleri kapalı tutmak, salavat ve dua okumak.', audiences: ['kadin'] },
      { label: 'Sünnetler (Çocuk)', desc: 'Tekbir ile başlamak, Sübhâneke ve kısa bir sure okumak, salavat ve dua etmek.', audiences: ['cocuk'] },
      { label: 'Mekruhlar', desc: 'Elbise veya sakalla oynamak, parmak çıtlatmak, gereksiz hareket, esneyip ağzı açık bırakmak, secde yerini düzeltmek, etrafa bakınmak.' },
      { label: 'Kerahet', desc: 'Kerahet vakitlerinde nafile namaz kılmak mekruhtur (Fıkıh Köşesi\'ne bakın).' },
    ],
  },
];

/* ================================================================
   ABDEST · GUSÜL · TEYEMMÜM · ÖZEL DURUMLAR
   ================================================================ */
export const WUDU_STEPS = [
  { step: 1,  title: 'Niyet ve Besmele',        desc: 'Abdest almaya niyet edilir ve "Bismillâhirrahmânirrahîm" denir.' },
  { step: 2,  title: 'Elleri Yıkamak',          desc: 'Bileklere kadar elleri 3 kere yıkamak.' },
  { step: 3,  title: 'Ağza Su Vermek',          desc: 'Ağza 3 kere su alıp çalkalamak (oruçlu değilse gargara yapılır).' },
  { step: 4,  title: 'Burna Su Vermek',         desc: 'Burna 3 kere su çekip temizlemek.' },
  { step: 5,  title: 'Yüzü Yıkamak',            desc: 'Alın saç bitiminden çene altına, iki kulak yumuşağı arasına kadar 3 kere yıkamak.' },
  { step: 6,  title: 'Kolları Yıkamak',         desc: 'Sağ kol dirseklerle birlikte 3 kere, sonra sol kol aynı şekilde yıkanır.' },
  { step: 7,  title: 'Başı Meshetmek',          desc: 'Elleri ıslatıp alın ön kısmından başın arkasına doğru bir kere geçirmek. Başın en az dörtte biri meshedilmelidir (farz).' },
  { step: 8,  title: 'Kulakları Meshetmek',     desc: 'İşaret parmaklarıyla kulak içlerini, başparmaklarla kulak arkalarını meshetmek.' },
  { step: 9,  title: 'Ayakları Yıkamak',        desc: 'Sağ ayak topuklarla birlikte 3 kere, sonra sol ayak aynı şekilde yıkanır. Parmak araları ihmal edilmez.' },
  { step: 10, title: 'Kelime-i Şehadet Okumak', desc: '"Eşhedü en lâ ilâhe illallah ve eşhedü enne Muhammeden abdühû ve rasûlüh" duası okunur.' },
];

export const GUSUL_STEPS = [
  { step: 1, title: 'Niyet ve Besmele',     desc: 'Gusle niyet edilir ve "Bismillâhirrahmânirrahîm" denir.' },
  { step: 2, title: 'Elleri Yıkamak',       desc: 'Eller bileklere kadar yıkanır; ardından avret yeri ve bedende görünen pislikler temizlenir.' },
  { step: 3, title: 'Abdest Almak',         desc: 'Namaz abdesti gibi abdest alınır. Ayaklar, suyun birikeceği yerde guslün sonuna bırakılabilir.' },
  { step: 4, title: 'Ağza Su Vermek',       desc: 'Ağza su alınıp bütün ağız çalkalanır (farz).' },
  { step: 5, title: 'Burna Su Vermek',      desc: 'Burna su çekilip burnun yumuşak kısmına kadar yıkanır (farz).' },
  { step: 6, title: 'Başa Su Dökmek',       desc: 'Önce başa, sonra sağ omuza, ardından sol omuza üçer kere su dökülür. Saç dipleri ıslanmalıdır.' },
  { step: 7, title: 'Bütün Bedeni Yıkamak', desc: 'Vücutta kuru yer, su geçirmeyen tabaka (boya, ruj, oje vb.) kalmayacak şekilde bütün beden yıkanır (farz). Göbek çukuru ve parmak araları unutulmaz.' },
  { step: 8, title: 'Ayakları Yıkamak',     desc: 'Abdestte yıkanmadıysa ayaklar son olarak yıkanır. Gusül tamamlanmış olur.' },
];

export const TEYEMMUM_STEPS = [
  { step: 1, title: 'Niyet',            desc: 'Abdestsizlikten veya cünüplükten temizlenmek için teyemmüme niyet edilir ve besmele çekilir.' },
  { step: 2, title: 'Birinci Darp',     desc: 'Parmaklar açık olarak iki el temiz toprağa (toprak, kum, taş, kireç, alçı gibi toprak cinsi bir yüzeye) vurulur. Eller silkelenir.' },
  { step: 3, title: 'Yüzü Meshetmek',   desc: 'Eller yüzün tamamına, hiçbir yer açıkta kalmayacak şekilde bir kere sürülür.' },
  { step: 4, title: 'İkinci Darp',      desc: 'Eller ikinci defa toprağa vurulup silkelenir.' },
  { step: 5, title: 'Kolları Meshetmek', desc: 'Sağ kol, sonra sol kol; parmak uçlarından dirseklerle birlikte bütünüyle meshedilir. Teyemmüm tamamlanır.' },
];

const abdestInfo = [
  {
    id: 'abdest_farz',
    title: 'Abdestin Farzları (4)',
    icon: 'checkmark-circle-outline',
    body: 'Bunlardan biri eksik olursa abdest geçerli olmaz.',
    bullets: [
      { label: 'Yüzü Yıkamak', desc: 'Alın saç bitiminden çene altına, kulak yumuşakları arasına kadar.' },
      { label: 'Kolları Yıkamak', desc: 'Dirsekler dahil iki kolu yıkamak.' },
      { label: 'Başı Meshetmek', desc: 'Başın en az dörtte birini ıslak elle meshetmek.' },
      { label: 'Ayakları Yıkamak', desc: 'Topuklar (aşık kemikleri) dahil iki ayağı yıkamak.' },
    ],
  },
  {
    id: 'abdest_sunnet',
    title: 'Abdestin Sünnet ve Âdâbı',
    icon: 'leaf-outline',
    bullets: [
      { label: 'Niyet ve Besmele', desc: 'Abdeste niyet edip besmele ile başlamak.' },
      { label: 'Misvak / Diş Fırçası', desc: 'Ağız temizliği yapmak.' },
      { label: 'Tertip', desc: 'Organları sırasıyla yıkamak; sağdan başlamak.' },
      { label: 'Üçer Kere Yıkamak', desc: 'Yıkanacak yerleri üçer kere yıkamak, israftan kaçınmak.' },
      { label: 'Parmak Aralarını Hilallemek', desc: 'Parmak aralarını ve sakal diplerini ıslatmak.' },
      { label: 'Kıbleye Dönmek', desc: 'Mümkünse kıbleye yönelip abdest almak.' },
    ],
  },
  {
    id: 'abdest_bozan',
    title: 'Abdesti Bozan Durumlar',
    icon: 'close-circle-outline',
    bullets: [
      { label: 'Ön ve Arka Yoldan Çıkanlar', desc: 'İdrar, dışkı, gaz, mezi, vedi vb.' },
      { label: 'Vücuttan Kan / İrin Akması', desc: 'Çıktığı yerden akıp yayılan kan veya irin.' },
      { label: 'Ağız Dolusu Kusmak', desc: 'Ağzı dolduracak miktarda kusmak.' },
      { label: 'Uyumak', desc: 'Yan yatarak, bir yere dayanarak veya yaslanarak uyumak.' },
      { label: 'Bayılmak / Sarhoş Olmak', desc: 'Akıl dengesini kaybetmek.' },
      { label: 'Namazda Sesli Gülmek', desc: 'Rükûlu ve secdeli namazda kahkaha ile gülmek.' },
    ],
  },
];

const gusulInfo = [
  {
    id: 'gusul_farz',
    title: 'Guslün Farzları (3)',
    icon: 'checkmark-circle-outline',
    bullets: [
      { label: 'Ağıza Su Vermek', desc: 'Bütün ağzı yıkamak.' },
      { label: 'Burna Su Vermek', desc: 'Burnun yumuşak yerine kadar yıkamak.' },
      { label: 'Bütün Bedeni Yıkamak', desc: 'Vücutta kuru yer bırakmamak.' },
    ],
  },
  {
    id: 'gusul_gerektiren',
    title: 'Gusül Gerektiren Haller',
    icon: 'alert-circle-outline',
    bullets: [
      { label: 'Cünüplük', desc: 'Cinsel ilişki veya şehvetle meni gelmesi.', audiences: ['yetiskin'] },
      { label: 'Hayız ve Nifas', desc: 'Hayız (adet) ve lohusalık hallerinin bitmesi.', audiences: ['kadin'] },
    ],
  },
  {
    id: 'gusul_sunnet',
    title: 'Guslün Sünnetleri',
    icon: 'leaf-outline',
    body: 'Niyet, besmele, ellerin yıkanması, necasetin giderilmesi, abdest alınması ve suyun sırasıyla baş, sağ omuz, sol omuz üzerine üçer kere dökülmesi.',
  },
];

const teyemmumInfo = [
  {
    id: 'teyemmum_ne_zaman',
    title: 'Teyemmüm Ne Zaman Yapılır?',
    icon: 'help-circle-outline',
    body: 'Abdest veya gusül için su bulunamadığında ya da suyu kullanmak hastalığı artıracağında/geciktireceğinde, bunların yerine geçer.',
    bullets: [
      { label: 'Su Yoksa', desc: 'Yerleşim yerinden yaklaşık bir mil (yaklaşık 1,5 km) uzakta ve suya ulaşılamıyorsa.' },
      { label: 'Hastalık', desc: 'Su kullanmanın zarar vereceği veya iyileşmeyi geciktireceği durumlar.' },
      { label: 'Aşırı Soğuk', desc: 'Suyu ısıtmak veya ısınmak mümkün değilse ve zarar görülecekse.' },
    ],
  },
  {
    id: 'teyemmum_farz',
    title: 'Teyemmümün Farzları (3)',
    icon: 'checkmark-circle-outline',
    bullets: [
      { label: 'Niyet', desc: 'Temizlenmeye niyet etmek.' },
      { label: 'Yüzü Meshetmek', desc: 'Yüzün tamamını meshetmek.' },
      { label: 'Kolları Meshetmek', desc: 'Dirseklerle birlikte iki kolu meshetmek.' },
    ],
  },
  {
    id: 'teyemmum_bozan',
    title: 'Teyemmümü Bozanlar',
    icon: 'close-circle-outline',
    body: 'Abdesti bozan her şey teyemmümü de bozar. Ayrıca suyun bulunması veya su kullanmaya engel halin kalkması teyemmümü sona erdirir.',
  },
];

const ozelInfo = [
  {
    id: 'mest',
    title: 'Mest Üzerine Mesh',
    icon: 'footsteps-outline',
    body: 'Abdestli iken giyilen mestlerin (veya su geçirmez, topuğu örten çorapların) üzerine, ayakları yıkamak yerine mesh yapılabilir.',
    bullets: [
      { label: 'Süre', desc: 'Mukim (yerleşik) için 1 gün 1 gece (24 saat), yolcu için 3 gün 3 gece (72 saat). Süre, mest giydikten sonraki ilk abdest bozulmasından başlar.' },
      { label: 'Şartlar', desc: 'Abdestli iken giyilmiş, ayağı topuklarla birlikte örten, su geçirmeyen ve yürümeye elverişli olmalıdır. Büyük delik/yırtık olmamalıdır.' },
      { label: 'Nasıl Yapılır?', desc: 'Islak elin üç parmağıyla ayağın üstü, parmak uçlarından bacağa doğru bir kere meshedilir.' },
      { label: 'Mesh Bozulur', desc: 'Süre dolması, mestin çıkarılması veya gusül gerekmesi hâlinde.' },
    ],
  },
  {
    id: 'sargi',
    title: 'Sargı / Alçı Üzerine Mesh',
    icon: 'bandage-outline',
    body: 'Yara, kırık veya çıbanın üzerindeki sargıya, suyla temas zarar veriyorsa mesh yapılır.',
    bullets: [
      { label: 'Yapılışı', desc: 'Sargı çözülemiyorsa sargının çoğunluğu ıslak elle meshedilir. Çevresindeki sağlam yerler yıkanır.' },
      { label: 'Süre Sınırı', desc: 'Sargı üzerine meshin süresi yoktur; yara iyileşip sargı çıkarılana kadar devam eder.' },
      { label: 'Sargı Düşerse', desc: 'Yara iyileşmeden sargı düşerse meshi yenilemek yeterlidir; iyileşmişse alttaki yer yıkanır.' },
    ],
  },
  {
    id: 'ozur',
    title: 'Özür Hali',
    icon: 'time-outline',
    body: 'Sürekli idrar kaçırma, devamlı burun kanaması, gaz kaçırma gibi, bir namaz vakti boyunca durmayan bir rahatsızlığı olan kişi "özürlü" sayılır.',
    bullets: [
      { label: 'Hüküm', desc: 'Her namaz vakti için yeni abdest alır; o vaktin içinde özrü olan hâl abdestini bozmaz.' },
      { label: 'Vakit Çıkınca', desc: 'Vakit çıkınca abdest bozulur ve yenisi alınır.' },
    ],
  },
];

export const ABDEST_TOPICS = [
  { id: 'abdest',   title: 'Abdest',       icon: 'water-outline',     heroTitle: 'Abdest Alınışı',     steps: WUDU_STEPS,     info: abdestInfo },
  { id: 'gusul',    title: 'Gusül',        icon: 'rainy-outline',     heroTitle: 'Gusül Alınışı',      steps: GUSUL_STEPS,    info: gusulInfo },
  { id: 'teyemmum', title: 'Teyemmüm',     icon: 'hand-left-outline', heroTitle: 'Teyemmüm Yapılışı', steps: TEYEMMUM_STEPS, info: teyemmumInfo },
  { id: 'ozel',     title: 'Mest & Sargı', icon: 'bandage-outline',   heroTitle: null,                 steps: [],             info: ozelInfo },
];

/* ================================================================
   KILINIŞ — Vakit / bölüm planı ve adım üretici
   ================================================================ */
// tur: 'sunnet' | 'farz' | 'vitir'
export const VAKITLER = [
  { id: 'sabah', label: 'Sabah', bolumler: [
    { ad: 'Sünnet', rakat: 2, tur: 'sunnet', muekked: true },
    { ad: 'Farz',   rakat: 2, tur: 'farz' },
  ] },
  { id: 'ogle', label: 'Öğle', bolumler: [
    { ad: 'İlk Sünnet',  rakat: 4, tur: 'sunnet', muekked: true },
    { ad: 'Farz',        rakat: 4, tur: 'farz' },
    { ad: 'Son Sünnet',  rakat: 2, tur: 'sunnet', muekked: true },
  ] },
  { id: 'ikindi', label: 'İkindi', bolumler: [
    { ad: 'Sünnet', rakat: 4, tur: 'sunnet', muekked: false },
    { ad: 'Farz',   rakat: 4, tur: 'farz' },
  ] },
  { id: 'aksam', label: 'Akşam', bolumler: [
    { ad: 'Farz',        rakat: 3, tur: 'farz' },
    { ad: 'Son Sünnet',  rakat: 2, tur: 'sunnet', muekked: true },
  ] },
  { id: 'yatsi', label: 'Yatsı', bolumler: [
    { ad: 'İlk Sünnet',  rakat: 4, tur: 'sunnet', muekked: false },
    { ad: 'Farz',        rakat: 4, tur: 'farz' },
    { ad: 'Son Sünnet',  rakat: 2, tur: 'sunnet', muekked: true },
    { ad: 'Vitir',       rakat: 3, tur: 'vitir' },
  ] },
];

const ZAMM_SIRASI = ['kevser', 'ihlas', 'fil', 'kureys'];

const CHILD_NOTE = ' Çocuklar için not: Acele etmeden, her hareketi güzelce yapmaya çalış.';

/**
 * Seçilen kişi / vakit / bölüm için rekât rekât adım listesi üretir.
 * Her adım: { step, group, title, desc, duaIds }
 */
export function buildPrayerSteps(person, vakitId, bolumAd) {
  const v = VAKITLER.find((x) => x.id === vakitId) || VAKITLER[0];
  const b = v.bolumler.find((x) => x.ad === bolumAd) || v.bolumler[0];
  const female = person === 'kadin' || person === 'kiz_cocuk';
  const child = person === 'erkek_cocuk' || person === 'kiz_cocuk';
  const isFarz = b.tur === 'farz';
  const isVitir = b.tur === 'vitir';
  const gayriMuekked = b.tur === 'sunnet' && b.muekked === false;

  const out = [];
  const add = (o) => out.push({ step: out.length + 1, ...o });

  /* ---- Başlangıç ---- */
  const niyetMetni = isVitir
    ? `Kalpten niyet edilir: "Niyet ettim Allah rızası için vitir namazını kılmaya."`
    : `Kalpten niyet edilir: "Niyet ettim Allah rızası için ${v.label} namazının ${isFarz ? 'farzını' : 'sünnetini'} kılmaya."`;
  add({
    group: 'Başlangıç',
    title: 'Niyet',
    desc: niyetMetni + (isFarz && !female ? ' Farz namazlarda önce kamet getirilir.' : '') + (child ? CHILD_NOTE : ''),
  });

  add({
    group: 'Başlangıç',
    title: 'İftitah Tekbiri',
    duaIds: ['tekbir'],
    desc: female
      ? 'Eller omuz hizasına kaldırılır, avuç içleri kıbleye bakar. "Allahu Ekber" denir ve eller göğüs üzerinde, sağ el sol elin üstünde olacak şekilde bağlanır. Namaz başlamış olur.'
      : 'Eller kulak hizasına kaldırılır, başparmaklar kulak yumuşağına değer, avuç içleri kıbleye bakar. "Allahu Ekber" denir ve eller göbek altında, sağ el sol elin üstünde olacak şekilde bağlanır. Namaz başlamış olur.',
  });

  add({
    group: 'Başlangıç',
    title: 'Sübhâneke',
    duaIds: ['subhaneke'],
    desc: 'Bağlanmış ellerle Sübhâneke duası okunur. Bakışlar secde yerine yönelir.',
  });

  /* ---- Rekâtlar ---- */
  for (let r = 1; r <= b.rakat; r += 1) {
    const group = `${r}. Rekât`;
    const sonRekat = r === b.rakat;
    const ilkOturus = !sonRekat && r === 2;
    const zammVar = !isFarz || r <= 2;
    const zamm = ZAMM_SIRASI[(r - 1) % ZAMM_SIRASI.length];

    if (r === 3 && gayriMuekked) {
      add({
        group,
        title: 'Sübhâneke (3. Rekât)',
        duaIds: ['subhaneke'],
        desc: 'Gayri müekked dört rekâtlı sünnetlerde, üçüncü rekâta kalkınca tekrar Sübhâneke okunur.',
      });
    }

    const kiraatDua = [r === 1 ? 'euzu_besmele' : 'besmele', 'fatiha'];
    if (zammVar) kiraatDua.push(zamm);
    add({
      group,
      title: r === 1 ? 'Kıraat' : `Kıraat (${r}. Rekât)`,
      duaIds: kiraatDua,
      desc:
        (r === 1 ? 'Eûzü-besmele çekilir, Fâtiha okunur' : 'Besmele ile Fâtiha okunur') +
        (zammVar
          ? ', ardından bir zamm-ı sure okunur (aşağıda örnek olarak gösterilmiştir).'
          : '. Bu rekâtta zamm-ı sure okunmaz; doğrudan rükûya gidilir.'),
    });

    if (isVitir && r === 3) {
      add({
        group,
        title: 'Kunut Tekbiri ve Duaları',
        duaIds: ['tekbir', 'kunut1', 'kunut2'],
        desc: 'Kıraattan sonra "Allahu Ekber" denilerek eller kulak hizasına kaldırılıp tekrar bağlanır. Sırasıyla iki kunut duası okunur. Ardından rükûya gidilir.',
      });
    }

    add({
      group,
      title: 'Rükû',
      duaIds: ['tekbir', 'ruku_tesbih'],
      desc: female
        ? '"Allahu Ekber" denip hafifçe eğilinir; erkekler kadar düz eğilmez. Eller dizlerin üzerine konur, parmaklar bitişik tutulur. 3 kere rükû tesbihi okunur.'
        : '"Allahu Ekber" denip sırt ve baş yere paralel olacak şekilde eğilinir. Eller diz kapaklarını kavrar, parmaklar açıktır. 3 kere rükû tesbihi okunur.',
    });

    add({
      group,
      title: 'Kavme (Doğrulma)',
      duaIds: ['kavme'],
      desc: 'Rükûdan tam olarak doğrulunur ve bir an sakin durulur (ta\'dîl-i erkân).',
    });

    add({
      group,
      title: '1. Secde',
      duaIds: ['tekbir', 'secde_tesbih'],
      desc: female
        ? '"Allahu Ekber" ile secdeye varılır; kollar vücuda bitişik, karın uyluklara yakındır. Alın, burun, avuç içi, dizler ve ayak parmakları yere değer. 3 kere secde tesbihi okunur.'
        : '"Allahu Ekber" ile secdeye varılır; dirsekler yere değmez, yanlara açık tutulur, karın uyluklardan uzaktır. Alın, burun, avuç içi, dizler ve ayak parmakları yere değer. 3 kere secde tesbihi okunur.',
    });

    add({
      group,
      title: 'İki Secde Arası',
      duaIds: ['tekbir', 'celse'],
      desc: female
        ? '"Allahu Ekber" ile doğrulup oturulur; ayaklar sağ tarafa çıkarılır, sol kalçanın üzerine oturulur. Eller dizlerin üzerindedir. Kısa bir süre durulur.'
        : '"Allahu Ekber" ile doğrulup oturulur; sol ayak yatırılıp üzerine oturulur, sağ ayağın parmakları kıbleye dönük dik tutulur. Eller dizlerin üzerindedir. Kısa bir süre durulur.',
    });

    add({
      group,
      title: '2. Secde',
      duaIds: ['tekbir', 'secde_tesbih'],
      desc:
        '"Allahu Ekber" ile tekrar secdeye varılır, tesbih 3 kere okunur.' +
        (sonRekat || ilkOturus
          ? ''
          : ' Ardından "Allahu Ekber" diyerek ayağa kalkılır.'),
    });

    if (ilkOturus) {
      add({
        group,
        title: 'İlk Oturuş (Ka\'de-i Ûlâ)',
        duaIds: gayriMuekked ? ['tekbir', 'tahiyyat', 'salli', 'barik'] : ['tekbir', 'tahiyyat'],
        desc: gayriMuekked
          ? 'Oturulur ve Ettehıyyâtü okunur; gayri müekked sünnetlerde Allâhümme Salli ve Bârik de okunur. Ardından "Allahu Ekber" diyerek ayağa kalkılır.'
          : 'Oturulur ve yalnız Ettehıyyâtü okunur (salavat okunmaz). Ardından "Allahu Ekber" diyerek ayağa kalkılır.',
      });
    }

    if (sonRekat) {
      add({
        group,
        title: 'Son Oturuş (Ka\'de-i Ahîre)',
        duaIds: ['tahiyyat', 'salli', 'barik', 'rabbena_atina', 'rabbenagfirli'],
        desc: 'Oturulur; sırasıyla Ettehıyyâtü, Allâhümme Salli, Allâhümme Bârik, Rabbenâ Âtinâ ve Rabbenâğfirlî okunur.',
      });
    }
  }

  /* ---- Bitiş ---- */
  add({
    group: 'Bitiş',
    title: 'Selam',
    duaIds: ['selam'],
    desc: 'Baş önce sağa, sonra sola çevrilerek "Esselâmü aleyküm ve rahmetullâh" denir. Namaz tamamlanır.' + (child ? CHILD_NOTE : ''),
  });

  add({
    group: 'Bitiş',
    title: 'Dua',
    desc: 'Namaz tamamlandıktan sonra eller açılıp dua edilir, istiğfar ve salavat getirilir.',
  });

  return out;
}

/* Kılınış özeti: "4 rekât · 30 adım" gibi gösterim için */
export function getRakatCount(vakitId, bolumAd) {
  const v = VAKITLER.find((x) => x.id === vakitId) || VAKITLER[0];
  const b = v.bolumler.find((x) => x.ad === bolumAd) || v.bolumler[0];
  return b.rakat;
}

/* ================================================================
   ÖZEL NAMAZLAR İÇİN ADIM LİSTELERİ
   ================================================================ */
const CUMA_STEPS = [
  { step: 1, title: 'Hazırlık ve Ezan', desc: 'Gusül veya abdest alınır, temiz ve güzel giyinilip camiye erkenden gidilir. Ezan okununca sünnete başlanır.' },
  { step: 2, title: 'İlk Sünnet (4 Rekât)', desc: 'Öğlenin ilk sünneti gibi 4 rekât sünnet kılınır.' },
  { step: 3, title: 'Hutbe', desc: 'İmam hutbeye başlayınca konuşmak, yemek, namaz kılmak ve oyalanmak yasaktır; hutbe sessizce dinlenir. Hutbe farz-ı ayndır, dinlemek vaciptir.' },
  { step: 4, title: 'Cuma Farzı (2 Rekât)', desc: 'İmama uyularak cemaatle 2 rekât Cuma farzı kılınır. İmam kıraati açıktan yapar. Cuma, öğle namazının yerine geçer.' },
  { step: 5, title: 'Son Sünnet (4 Rekât)', desc: 'Farzdan sonra 4 rekât son sünnet kılınır.' },
  { step: 6, title: 'Ahir Zuhr ve Vakit Sünneti (İsteğe Bağlı)', desc: 'Bazı fıkıh kaynaklarında ihtiyat olarak 4 rekât ahir zuhr ve 2 rekât vaktin sünneti de kılınır; böylece toplam 16 rekât olur. Diyanet kaynaklarında 10 rekât (4+2+4) esastır.' },
  { step: 7, title: 'Dua', desc: 'Namazdan sonra dua edilir.' },
];

const BAYRAM_STEPS = [
  { step: 1, title: 'Niyet', desc: '"Niyet ettim Allah rızası için bayram namazını kılmaya, uydum hazır olan imama." İmama uyularak cemaatle kılınır.' },
  { step: 2, title: 'İftitah ve Sübhâneke', desc: 'İftitah tekbiri alınır, eller bağlanır, Sübhâneke okunur.' },
  { step: 3, title: '1. Rekât: Üç Zevâit Tekbiri', desc: 'Sübhâneke\'den sonra 3 kere "Allahu Ekber" denir. İlk iki tekbirde eller kaldırılıp yanlara salınır; üçüncüsünde eller bağlanır.' },
  { step: 4, title: '1. Rekât: Kıraat ve Rükû', desc: 'İmam Fâtiha ve zamm-ı sure okur; rükû ve iki secde yapılıp ikinci rekâta kalkılır.' },
  { step: 5, title: '2. Rekât: Kıraat', desc: 'Fâtiha ve zamm-ı sure okunduktan sonra rükûdan önce yine 3 kere tekbir alınır.' },
  { step: 6, title: '2. Rekât: Zevâit Tekbirleri', desc: 'İlk üç tekbirde eller kaldırılıp salınır; dördüncü tekbirle rükûya gidilir. Rükû ve iki secdeden sonra oturulur.' },
  { step: 7, title: 'Selam ve Hutbe', desc: 'Tahiyyât, salavat ve dualar okunup selam verilir. Namazdan sonra hutbe dinlenir.' },
];

const CENAZE_STEPS = [
  { step: 1, title: 'Niyet ve Saf', desc: '"Niyet ettim Allah rızası için cenaze namazını kılmaya, bu ölüye dua etmeye." Cemaat tek sıra veya sıralar hâlinde, ayakta durur.' },
  { step: 2, title: '1. Tekbir ve Sübhâneke', desc: 'Eller kulak hizasına kaldırılıp "Allahu Ekber" denir ve bağlanır. Sübhâneke okunur ("ve celle senâük" ilavesiyle).', duaIds: ['subhaneke'] },
  { step: 3, title: '2. Tekbir ve Salavat', desc: 'Eller kaldırılmadan "Allahu Ekber" denir. Allâhümme Salli ve Allâhümme Bârik okunur.', duaIds: ['salli', 'barik'] },
  { step: 4, title: '3. Tekbir ve Cenaze Duası', desc: '"Allahu Ekber" denip cenaze duası okunur.', duaIds: ['cenaze_duasi'] },
  { step: 5, title: '4. Tekbir ve Selam', desc: '"Allahu Ekber" denilir, ardından eller yana salınır. Önce sağa sonra sola selam verilir. Cenaze namazında rükû ve secde yoktur.', duaIds: ['selam'] },
];

const TERAVIH_STEPS = [
  { step: 1, title: 'Vakit ve Sıra', desc: 'Sadece Ramazan gecelerinde, yatsı farzı ve son sünnetinden sonra, vitirden önce kılınır. Cemaatle kılmak sünnet-i kifâyedir.' },
  { step: 2, title: 'Rekât Sayısı', desc: 'Toplam 20 rekâttır; ikişer rekâtta bir selam verilerek 10 selamla kılınır.' },
  { step: 3, title: 'Dört Rekâtta Bir Dinlenme', desc: 'Her dört rekâttan sonra kısa süre oturulur (terviha). Bu aralarda teravih tesbihi okunur, salavat getirilir.' },
  { step: 4, title: 'Vitir', desc: 'Teravihten sonra cemaatle vitir namazı kılınır.' },
];

const SEHIV_STEPS = [
  { step: 1, title: 'Namazı Normal Sürdür', desc: 'Sehiv sebebi oluştuktan sonra namaza devam edilir ve son oturuşa kadar gelinir.' },
  { step: 2, title: 'Tahiyyât Oku', desc: 'Son oturuşta yalnız Ettehıyyâtü okunur.', duaIds: ['tahiyyat'] },
  { step: 3, title: 'Sağa Selam', desc: 'Yalnız sağ tarafa selam verilir.' },
  { step: 4, title: 'İki Secde', desc: '"Allahu Ekber" diyerek iki secde yapılır; arada kısa oturulur.' },
  { step: 5, title: 'Tekrar Otur ve Bitir', desc: 'Oturulur; Ettehıyyâtü, Allâhümme Salli, Bârik ve dualar okunur, iki yana selam verilerek namaz bitirilir.', duaIds: ['tahiyyat', 'salli', 'barik', 'rabbena_atina'] },
];

const TILAVET_STEPS = [
  { step: 1, title: 'Hazırlık', desc: 'Abdestli ve kıbleye dönük olunur. Ayet okununca veya dinlenince, hemen secde edilir.' },
  { step: 2, title: 'Secdeye Var', desc: '"Allahu Ekber" diyerek ayakta iken secdeye varılır; eller kaldırılmaz.', duaIds: ['tekbir'] },
  { step: 3, title: 'Tesbih', desc: 'Secdede en az üç kere secde tesbihi okunur (Sübhâne rabbiyel a\'lâ).', duaIds: ['secde_tesbih'] },
  { step: 4, title: 'Kalk', desc: '"Allahu Ekber" diyerek doğrulunur. Tahiyyât okunmaz, selam verilmez.' },
];

/* ================================================================
   NAMAZ ÇEŞİTLERİ
   ================================================================ */
export const PRAYER_CATEGORIES = [
  {
    title: 'Farz Namazlar',
    description: 'Allah\'ın kesin olarak emrettiği, kılınması zorunlu 5 vakit namaz.',
    items: [
      {
        id: 'sabah',
        name: 'Sabah Namazı',
        rakats: '2 Sünnet + 2 Farz = 4 Rekât',
        details: 'Önce 2 rekât sünnet kılınır (sabah sünneti en kuvvetli müekked sünnettir). Ardından kamet getirilerek 2 rekât farz kılınır.',
        duas: 'Sübhâneke, Fâtiha, zamm-ı sure, Ettehıyyâtü, Salli-Bârik ve Rabbenâ duaları okunur.',
        vakit: 'İmsaktan (fecr-i sâdık) güneşin doğuşuna kadar.',
        quick: { vakitId: 'sabah' },
      },
      {
        id: 'ogle',
        name: 'Öğle Namazı',
        rakats: '4 İlk Sünnet + 4 Farz + 2 Son Sünnet = 10 Rekât',
        details: 'İlk 4 rekât sünnet kılınır. Ardından 4 rekât farz, son olarak da 2 rekât son sünnet kılınır.',
        duas: 'Dört rekâtlı farzın 1. ve 2. rekâtında Fâtiha ve zamm-ı sure, 3. ve 4. rekâtında yalnız Fâtiha okunur; ilk oturuşta yalnız Tahiyyât, son oturuşta Tahiyyât, Salli-Bârik ve Rabbenâ duaları okunur.',
        vakit: 'Zeval vakti geçtikten sonra ikindi vaktine kadar.',
        quick: { vakitId: 'ogle' },
      },
      {
        id: 'ikindi',
        name: 'İkindi Namazı',
        rakats: '4 Sünnet + 4 Farz = 8 Rekât',
        details: 'Önce 4 rekât sünnet (gayri müekked), ardından 4 rekât farz kılınır.',
        duas: 'Gayri müekked sünnette ilk oturuşta salavat da okunur, 3. rekâtta tekrar Sübhâneke okunur. Farzda 3. ve 4. rekâtta yalnız Fâtiha okunur.',
        vakit: 'Öğle vaktinin çıkmasından güneşin batışına kadar.',
        quick: { vakitId: 'ikindi' },
      },
      {
        id: 'aksam',
        name: 'Akşam Namazı',
        rakats: '3 Farz + 2 Sünnet = 5 Rekât',
        details: 'Önce 3 rekât farz kılınır, ardından 2 rekât sünnet kılınır. Farzın 2. rekâtında ilk oturuş yapılır (yalnız Tahiyyât okunur), 3. rekâtta yalnız Fâtiha okunur ve son oturuş yapılır.',
        duas: '1. ve 2. rekâtta Fâtiha ve zamm-ı sure, 3. rekâtta yalnız Fâtiha. Son oturuşta Tahiyyât, Salli-Bârik ve Rabbenâ duaları.',
        vakit: 'Güneş battıktan sonra şafağın kaybolmasına (yatsı vaktine) kadar.',
        quick: { vakitId: 'aksam' },
      },
      {
        id: 'yatsi',
        name: 'Yatsı Namazı',
        rakats: '4 İlk Sünnet + 4 Farz + 2 Son Sünnet + 3 Vitir = 13 Rekât',
        details: 'Sırasıyla 4 rekât sünnet (gayri müekked), 4 rekât farz, 2 rekât son sünnet ve vacip olan 3 rekât Vitir namazı kılınır.',
        duas: 'Vitir namazının 3. rekâtında Fâtiha ve zamm-ı suredan sonra, rükûdan önce Kunut duaları okunur.',
        vakit: 'Şafak kaybolduktan sonra imsak vaktine kadar.',
        quick: { vakitId: 'yatsi' },
      },
      {
        id: 'cuma',
        name: 'Cuma Namazı',
        rakats: '4 İlk Sünnet + 2 Farz + 4 Son Sünnet = 10 Rekât',
        details: 'Cuma günü öğle vakti, hutbe ile birlikte cemaatle kılınır. Öğle namazı yerine geçer. Şartları: erkek, mukim, sağlıklı olmak ve cemaatin bulunması.',
        duas: 'Hutbe sessizce dinlenir; ardından imamla 2 rekât farz kılınır. Öncesinde ve sonrasında 4\'er rekât sünnet vardır.',
        vakit: 'Cuma günü öğle vakti.',
        steps: CUMA_STEPS,
        stepsTitle: 'Cuma Namazı',
        audiences: ['erkek'],
      },
      {
        id: 'cuma_kadin',
        name: 'Cuma Namazı (Kadınlar İçin)',
        rakats: '2 Farz + 4 İlk Sünnet + 4 Son Sünnet',
        details: 'Cuma namazı kadınlara farz değildir. Dilerseler hutbeyi dinleyip cemaatle veya tek başlarına öğle vaktinde 2 rekât farz kılabilirler. Cuma, kadınlar için öğle namazının yerine geçmez.',
        duas: 'Hutbe sessizce dinlenir; namazda Fâtiha ve zamm-ı sure okunur, oturuşlarda Tahiyyât, Salli-Bârik ve Rabbenâ duaları okunur.',
        vakit: 'Cuma günü öğle vakti.',
        steps: CUMA_STEPS,
        stepsTitle: 'Cuma Namazı (Kadınlar İçin)',
        audiences: ['kadin'],
      },
      {
        id: 'cuma_cocuk',
        name: 'Cuma Günü Namazı',
        rakats: 'Öğle namazı gibi',
        details: 'Cuma namazı çocuklara farz değildir. Aileyle camiye gidilirse hutbe sessizce dinlenir; öğle namazı usulünde 4 rekât farz kılınır.',
        duas: 'Fâtiha, kısa bir sure, Tahiyyât ve salavat duaları okunur.',
        vakit: 'Cuma günü öğle vakti.',
        audiences: ['cocuk'],
      },
    ],
  },
  {
    title: 'Vacip ve Özel Namazlar',
    description: 'Vacip olan veya özel durumlarda kılınan namazlar.',
    items: [
      {
        id: 'vitir',
        name: 'Vitir Namazı',
        rakats: '3 Rekât (Vacip)',
        details: 'Yatsı namazından sonra kılınan 3 rekâtlık vacip namaz. 2. rekâtta oturulup yalnız Tahiyyât okunur; 3. rekâtta Fâtiha ve zamm-ı sureden sonra tekbir alınıp rükûdan önce Kunut duaları okunur.',
        duas: 'Kunut duaları (Allâhümme innâ nesteînüke... ve Allâhümme iyyâke na\'büdü...).',
        vakit: 'Yatsı namazından sonra, imsak vaktine kadar.',
        quick: { vakitId: 'yatsi', bolum: 'Vitir' },
      },
      {
        id: 'bayram',
        name: 'Bayram Namazı',
        rakats: '2 Rekât (Vacip)',
        details: 'Ramazan ve Kurban Bayramı\'nın ilk günü, cemaatle kılınan 2 rekâtlık vacip namaz. Hutbe namazdan sonra okunur.',
        duas: 'Hanefi mezhebinde her rekâtta 3\'er zevâit tekbiri alınır (3+3).',
        vakit: 'Bayram günü güneş doğup bir kerahet vakti (yaklaşık 45 dk) geçtikten sonra, zevale kadar.',
        steps: BAYRAM_STEPS,
        stepsTitle: 'Bayram Namazı',
      },
      {
        id: 'cenaze',
        name: 'Cenaze Namazı',
        rakats: 'Rükû ve secdesi yok',
        details: 'Vefat eden Müslüman için cemaatle kılınan farz-ı kifâye namaz. Ayakta 4 tekbirle kılınır.',
        duas: '1. tekbirden sonra Sübhâneke, 2.\'den sonra Salli-Bârik, 3.\'den sonra cenaze duası okunur; 4. tekbirden sonra selam verilir.',
        vakit: 'Vefat sonrası, definden önce (kerahet vakitlerinde de kılınabilir).',
        steps: CENAZE_STEPS,
        stepsTitle: 'Cenaze Namazı',
      },
      {
        id: 'teravih',
        name: 'Teravih Namazı',
        rakats: '20 Rekât (Sünnet)',
        details: 'Ramazan gecelerinde yatsının farzı ve son sünnetinden sonra, vitirden önce kılınır. 2\'şer rekâtta bir selam verilir; her 4 rekâtta bir kısa dinlenme yapılır.',
        duas: 'Dinlenme aralarında teravih tesbihi okunur.',
        vakit: 'Ramazan gecelerinde yatsıdan sonra imsaka kadar.',
        steps: TERAVIH_STEPS,
        stepsTitle: 'Teravih Namazı',
      },
    ],
  },
  {
    title: 'Nafile Namazlar',
    description: 'Farz ve vacip dışında, sevap kazanmak için kılınan gönüllü namazlar.',
    items: [
      {
        id: 'teheccud',
        name: 'Teheccüd Namazı',
        rakats: '2 ile 12 Rekât Arası',
        details: 'Gece uykusundan uyandıktan sonra kılınan nafile namazdır. En faziletli nafile ibadetlerdendir.',
        duas: 'İkişer rekât hâlinde kılınması tavsiye edilir.',
        vakit: 'Yatsıdan sonra uyuyup kalkıldığında, imsak vaktine kadar.',
      },
      {
        id: 'duha',
        name: 'Duha (Kuşluk) Namazı',
        rakats: '2, 4, 8 veya 12 Rekât',
        details: 'Güneş doğup yükseldikten (işrak vakti geçtikten) zeval vaktine kadar kılınır.',
        duas: 'Gündüz kılınan faziletli nafile namazlardandır.',
        vakit: 'Güneş doğduktan yaklaşık 45 dk sonra, öğle vaktine kadar.',
      },
      {
        id: 'tahiyye',
        name: 'Tahiyyetü\'l-Mescid',
        rakats: '2 Rekât',
        details: 'Camiye girince oturmadan önce kılınan, mescidi selamlama niteliğindeki 2 rekâtlık nafile namazdır. Farz veya sünnet namaz kılınırsa onlar yerine geçer.',
        duas: 'Normal 2 rekâtlık nafile gibi kılınır.',
        vakit: 'Mescide girildiğinde (kerahet vakitleri hariç).',
      },
      {
        id: 'istihare',
        name: 'İstihare Namazı',
        rakats: '2 Rekât',
        details: 'Bir işin hayırlı olup olmadığını anlamak için kılınan nafile namaz. Ardından istihare duası yapılır.',
        duas: 'Namazdan sonra Peygamberimiz\'in öğrettiği istihare duası okunur.',
        vakit: 'Herhangi bir vakit (kerahet vakitleri hariç).',
      },
      {
        id: 'hacet',
        name: 'Hacet Namazı',
        rakats: '2 veya 4 Rekât',
        details: 'Meşru bir dileği veya ihtiyacı olan kişinin Allah\'a yakınlaşmak ve yardım istemek için kıldığı namaz.',
        duas: 'Namazdan sonra hacet duası yapılır.',
        vakit: 'Kerahet vakitleri dışında her vakit.',
      },
      {
        id: 'tesbih',
        name: 'Tesbih Namazı',
        rakats: '4 Rekât',
        details: 'Dört rekâtta toplam 300 kere "Sübhânallâhi velhamdülillâhi ve lâ ilâhe illallâhü vallâhü ekber" okunan özel nafile namazdır (her rekâtta 75 kere).',
        duas: 'Sübhâneke\'den sonra 15, kıraattan sonra 10, rükûda 10, kavmede 10, her secdede 10, secdeler arasında 10 kere tesbih okunur.',
        vakit: 'Kerahet vakitleri dışında her vakit.',
      },
      {
        id: 'evvabin',
        name: 'Evvâbîn Namazı',
        rakats: '6 Rekât',
        details: 'Akşam namazının sünnetinden sonra kılınan nafile namaz. "Tevbe edenlerin namazı" anlamına gelir.',
        duas: 'İkişer rekât hâlinde kılınır.',
        vakit: 'Akşam namazından sonra, yatsı vaktine kadar.',
      },
    ],
  },
  {
    title: 'Kaza, Sefer ve Cemaat',
    description: 'Vakti çıkmış namazlar, yolculuk ve cemaatle namaz kuralları.',
    items: [
      {
        id: 'kaza',
        name: 'Kaza Namazları',
        rakats: 'Vaktinde kılınamayan farz ve vacipler',
        details: 'Kazaya kalan namaz, vakti gelince değil; hatırlandığında kılınır. Niyette hangi günün hangi namazı olduğu belirtilir: "Niyet ettim Allah rızası için üzerimdeki ilk öğle namazının kazasını kılmaya." Sünnetlerin kazası yoktur (sabah sünneti farzla birlikte kaçmışsa zeval öncesine kadar kazası yapılabilir).',
        duas: 'Kaza namazı, aynı vaktin namazı gibi kılınır; yalnız niyet farklıdır. Kaza ederken kamet getirilir.',
        vakit: 'Kerahet vakitleri dışında her zaman.',
      },
      {
        id: 'sefer',
        name: 'Seferî (Yolcu) Namazı',
        rakats: '4 rekâtlık farzlar 2 rekât kılınır',
        details: 'Yaklaşık 90 km veya daha uzak bir yere gitme niyetiyle yerleşim yerinden ayrılan kişi "yolcu" sayılır. Öğle, ikindi ve yatsının farzlarını 2 rekât olarak kılar. Sabah, akşam ve vitir aynen kılınır. Sünnetleri kılmak şart değildir (müekked olanlar kılınabilir).',
        duas: 'Yolcu, mukim bir imama uyarsa imamla birlikte tam (4 rekât) kılar.',
        vakit: 'Seferilik, yerleşim yerinden ayrılınca başlar; dönüşte yerleşim yerine girince biter. Bir yerde 15 gün veya daha fazla kalma niyeti yolculuğu bitirir.',
      },
      {
        id: 'cemaat',
        name: 'Cemaatle Namaz ve İmama Uyma',
        rakats: 'Cemaatle 27 kat sevap',
        details: 'İmama uymak için niyette "uydum hazır olan imama" denir. İmamdan önce rükû ve secdeye gidilmez, hareketler imamla birlikte veya hemen ardından yapılır. İmam fâtiha ve sureyi açıktan okuduğunda cemaat sessizce dinler (Hanefi).',
        duas: 'Cemaat, imam kıraat yaparken Fâtiha okumaz; tesbih, tahiyyat ve dualar cemaat tarafından okunur.',
        vakit: 'Tüm vakit namazlarında.',
      },
      {
        id: 'mesbuk',
        name: 'Mesbuk (Cemaate Sonradan Yetişen)',
        rakats: 'Eksik kalan rekâtları kendisi tamamlar',
        details: 'İmamın bir kısmını kaçıranlara mesbuk denir. İmama hemen uyulur; imam selam verdiğinde kalkıp kaçırılan rekâtlar tek başına tamamlanır. Kaçırılan ilk rekât, mesbukun ilk rekâtı kabul edilir ve Fâtiha ile zamm-ı sure okunur. İmamla rükûya yetişen o rekâtı kılmış sayılır.',
        duas: 'İmamla kılınan rekâtlarda imamla birlikte hareket edilir; imam selam verince "Allahu Ekber" diye kalkılır, selam verilmez.',
        vakit: 'Cemaat ile kılınan tüm namazlarda.',
      },
    ],
  },
];

/* ================================================================
   FIKIH KÖŞESİ
   ================================================================ */
export const FIKIH_TOPICS = [
  {
    id: 'sehiv',
    title: 'Sehiv Secdesi (Yanılma Secdesi)',
    icon: 'repeat-outline',
    body: 'Namazda bir vacibi unutarak terk eden veya geciktiren kişi, namazın sonunda iki secde yaparak bu eksikliği telafi eder.',
    bullets: [
      { label: 'Gerektiren Durumlar', desc: 'Fâtiha\'yı veya zamm-ı sureyi unutmak, ilk oturuşu unutmak, kunutu unutmak, bir rükün veya vacibi geciktirmek (örneğin Fâtiha\'dan önce başka bir şey okumak).' },
      { label: 'Ne Zaman Yapılır?', desc: 'Son oturuşta Tahiyyât okunduktan sonra, bir tarafa selam verilip iki secde yapılır.' },
      { label: 'Sonra', desc: 'Tekrar oturulup Tahiyyât, Salli-Bârik ve dualar okunur, selamla namaz bitirilir.' },
      { label: 'Gerekmeyen', desc: 'Farz olan bir şey unutulmuşsa (örneğin secdeyi atlamak) sehiv yetmez; geri dönülüp telafi edilir veya namaz yeniden kılınır.' },
    ],
    steps: SEHIV_STEPS,
    stepsTitle: 'Sehiv Secdesi',
  },
  {
    id: 'tilavet',
    title: 'Tilavet Secdesi',
    icon: 'arrow-down-circle-outline',
    body: 'Kur\'an\'da 14 yerde secde ayeti vardır. Bu ayetler okunduğunda veya dinlendiğinde tilavet secdesi yapmak vaciptir (Hanefi).',
    bullets: [
      { label: 'Secde Ayetleri', desc: 'A\'râf 206, Ra\'d 15, Nahl 50, İsrâ 109, Meryem 58, Hac 18, Furkan 60, Neml 26, Secde 15, Sâd 24, Fussilet 38, Necm 62, İnşikak 21, Alak 19.' },
      { label: 'Nasıl?', desc: 'Abdestli ve kıbleye dönük olarak "Allahu Ekber" ile secdeye varılır, 3 kere secde tesbihi okunur, "Allahu Ekber" ile kalkılır. Tahiyyât ve selam yoktur.' },
      { label: 'Namazda', desc: 'Namazda secde ayeti okunursa hemen rükû veya secde ile birleştirilerek yapılır.' },
    ],
    steps: TILAVET_STEPS,
    stepsTitle: 'Tilavet Secdesi',
  },
  {
    id: 'kerahet',
    title: 'Kerahet Vakitleri',
    icon: 'time-outline',
    body: 'Üç vakitte nafile namaz kılmak ve kaza namazı kılmak mekruhtur; yalnız o günün ikindi farzı ve cenaze namazı gibi istisnalar vardır.',
    bullets: [
      { label: 'Güneş Doğarken', desc: 'Güneşin doğmaya başlamasından bir mızrak boyu (yaklaşık 45 dk) yükselene kadar.' },
      { label: 'Güneş Tam Tepedeyken', desc: 'Zeval (öğle vaktinin girişi) anından hemen önceki kısa süre.' },
      { label: 'Güneş Batarken', desc: 'Güneş sararıp gözle bakılabilecek hale geldikten, tam batışına kadar. O günün ikindi farzı bu vakitte de kılınabilir.' },
      { label: 'Ek Kısıtlar', desc: 'Sabah farzından sonra güneş doğup yükselene kadar ve ikindi farzından sonra akşama kadar nafile namaz kılınmaz.' },
      { label: 'Not', desc: 'Dakikalar yere ve mevsime göre değişir; uygulamanın namaz vakitleri ekranını esas alın.' },
    ],
  },
  {
    id: 'kadin_ozur',
    title: 'Kadınlara Özel Hükümler',
    icon: 'female-outline',
    body: 'Hayız ve nifas dönemlerinde namaz kılınmaz; temizlenince gusül yapılır. Bu dönemlerde kaza namazı da gerekmez.',
    bullets: [
      { label: 'Hayız', desc: 'Adet döneminde namaz kılınmaz, oruç tutulmaz; temizlenince gusül yapılır.' },
      { label: 'Nifas', desc: 'Lohusalık süresince aynı hüküm geçerlidir; çoğu âlime göre en fazla 40 gündür.' },
      { label: 'Cuma', desc: 'Cuma namazı kadınlara farz değildir; dilerlerse öğle vaktinde namaz kılarlar.' },
    ],
    audiences: ['kadin'],
  },
  {
    id: 'cocuk_alistirma',
    title: 'Çocuklara Namazı Alıştırmak',
    icon: 'happy-outline',
    body: 'Yedi yaşında namaza alıştırılır, on yaşında kılması teşvik edilir. Kısa adımlarla başlamak kalıcı alışkanlık kazandırır.',
    bullets: [
      { label: '7 Yaş', desc: 'Niyet, tekbir ve kısa surelerle birlikte namaza alıştırılır.' },
      { label: '10 Yaş', desc: 'Namaz kılması teşvik edilir; övgü ve güzel örnek en etkili yoldur.' },
      { label: 'Kolaylaştırma', desc: 'Önce 2 rekâtlık namazlarla başlanır, hareketler yavaş gösterilir.' },
    ],
    audiences: ['cocuk'],
  },
  {
    id: 'erkek_cemaat',
    title: 'Erkekler İçin Cemaat Namazı',
    icon: 'people-outline',
    body: 'Farz namazları cemaatle kılmak erkekler için sünneti müekkededir. Camide saflara katılmak ve imama uymak önemlidir.',
    bullets: [
      { label: 'Saflar', desc: 'Önce ön saflar doldurulur, saf düz tutulur ve omuzlar hizalanır.' },
      { label: 'Niyet', desc: 'İmama uymak için "uydum hazır olan imama" denir.' },
      { label: 'Kamet', desc: 'Cemaatle kılınacak farzdan önce kamet getirilir.' },
    ],
    audiences: ['erkek'],
  },
];

export const FAQ = [
  { id: 'faq_gulme', title: 'Namazda gülersem abdestim bozulur mu?', body: 'Rükûlu ve secdeli namazda sesli (kahkaha ile) gülmek hem namazı hem abdesti bozar. Yalnızca kendisinin duyduğu (kıkırdama şeklindeki) gülme namazı bozar ama abdesti bozmaz. Sessiz tebessüm hiçbirini bozmaz. Cenaze namazında ve tilavet secdesinde sesli gülme yalnız namazı bozar.' },
  { id: 'faq_rekat', title: 'Kaçıncı rekâtta olduğumu şaşırırsam ne yapmalıyım?', body: 'Hayatında ilk defa şüphe yaşayan kişi namazı bozup yeniden kılar. Sık sık şüphe edenler ise kuvvetli kanaatine göre, kanaat oluşmazsa en az sayıya göre devam eder ve namazın sonunda sehiv secdesi yapar.' },
  { id: 'faq_oje', title: 'Oje / makyaj abdeste engel midir?', body: 'Suyun cilde geçmesini engelleyen her şey (oje, su geçirmeyen makyaj, boya, yapışkan vb.) abdest ve guslü geçersiz kılar. Ojeli tırnaklar yıkanmış sayılmaz. Kına ve su geçiren ürünler engel değildir.' },
  { id: 'faq_kan', title: 'Vücudumdan kan çıkarsa abdestim bozulur mu?', body: 'Kan veya irin çıktığı yerden akıp yayılırsa abdesti bozar. Yalnızca görünüp akmıyorsa (örneğin diş etinde hafif sızıntı, küçük bir kesikten bir damla çıkması) bozmaz.' },
  { id: 'faq_hamam', title: 'Hangi yerlerde namaz kılınmaz?', body: 'Tuvalet, hamam gibi necasetin bulunduğu veya kıbleye dönük yapılması mümkün olmayan yerlerde namaz kılınmaz. Temiz bir yerde seccade veya temiz örtü üzerinde kılmak esastır. Telefon cepte bulunması namaza engel değildir; ancak sesi kapalı olmalı ve dikkat dağıtmamalıdır.' },
  { id: 'faq_hastalik', title: 'Ayakta duramıyorsam nasıl kılarım?', body: 'Farz namazlarda kıyama gücü yetmeyen oturarak, oturamayan yatarak ve işaretle kılar. Rükû ve secde için baş ile işaret edilir; secde için eğilme rükûdan daha fazla olmalıdır.' },
  { id: 'faq_kadin_adet', title: 'Hayız ve nifas döneminde namaz?', body: 'Hayız ve nifas döneminde namaz kılınmaz ve sonradan kaza edilmez. Temizlenince gusül yapılıp namaza başlanır.', audiences: ['kadin'] },
  { id: 'faq_ezan', title: 'Ezan okunurken ne yapılır?', body: 'Ezan sessizce dinlenir ve müezzinin söylediği ifadeler tekrarlanır. Ezandan sonra ezan duası okunur.' },

  /* Kitleye özel sorular */
  { id: 'faq_erkek_cuma', title: 'Cuma namazı kimlere farzdır?', body: 'Cuma namazı; akıl baliğ, hür, mukim (yolcu olmayan) ve sağlıklı erkekler için farzdır. Kadınlar, yolcular ve hastalar için farz değildir; isterlerse kılabilirler.', audiences: ['erkek'] },
  { id: 'faq_erkek_cemaat', title: 'Cemaatle namaz erkekler için nasıldır?', body: 'Farz namazları cemaatle kılmak erkekler için sünneti müekkededir. Mümkün olduğunda camide veya cemaatle kılınması tavsiye edilir.', audiences: ['erkek'] },
  { id: 'faq_kadin_cuma', title: 'Kadınlar Cuma namazı kılabilir mi?', body: 'Cuma namazı kadınlara farz değildir. Dilerseler öğle namazı vaktinde, uygun bir yerde cemaatle veya tek başlarına namaz kılabilirler.', audiences: ['kadin'] },
  { id: 'faq_kadin_ozur', title: 'Özür hâlinde namaz nasıl kılınır?', body: 'Hayız ve nifas hâlinde namaz kılınmaz, kaza da gerekmez. Temizlik sonrası gusül yapılıp namaza başlanır; özür devam ederse oturarak veya işaretle kılınabilir.', audiences: ['kadin'] },
  { id: 'faq_cocuk_yas', title: 'Çocuklar namaza ne zaman başlar?', body: 'Yedi yaşında namaza alıştırılır, on yaşında ise kılması teşvik edilir. Önce niyet, tekbir ve kısa surelerle başlamak en kolay yoldur.', audiences: ['cocuk'] },
  { id: 'faq_cocuk_kisa', title: 'Çocuk kısa sure bile bilmiyorsa ne yapar?', body: 'Fatiha’yı öğrenene kadar “Sübhânekellâhümme ve bihamdik” veya bildiği bir zikri söyleyebilir. Önemli olan adım adım alışmaktır.', audiences: ['cocuk'] },
];

/* ================================================================
   NAMAZI BOZAN HALLER
   ================================================================ */
export const BREAKING_REASONS = [
  { title: 'Konuşmak', desc: 'Bilerek veya bilmeyerek bir kelime bile söylemek namazı bozar.' },
  { title: 'Yemek / İçmek', desc: 'Namaz içinde yemek veya içmek.' },
  { title: 'Sesli Gülmek', desc: 'Yanındakilerin duyacağı şekilde gülmek hem namazı hem abdesti bozar. Tebessüm bozmaz.' },
  { title: 'Göğsü Kıbleden Çevirmek', desc: 'Göğsün kıble yönünden başka tarafa döndürülmesi.' },
  { title: 'Abdestin Bozulması', desc: 'Namaz içinde abdesti bozan bir hâl meydana gelmesi.' },
  { title: 'Avret Yerinin Açılması', desc: 'Örtülmesi gereken yerin açılması ve hemen örtülmemesi.' },
  { title: 'Yabancı İş / Çok Hareket', desc: 'Namaza yabancı bir iş yapmak veya ard arda çok hareket etmek.' },
  { title: 'Suyu Görmek (Teyemmüm)', desc: 'Teyemmüm edenin namaz kılarken suyu görmesi.' },
  { title: 'Güneşin Doğması', desc: 'Sabah namazı kılınırken güneşin doğması. (İkindi namazında güneşin batması namazı bozmaz; o günün ikindisi kerahetle tamamlanır.)' },
  { title: 'Vaktin Çıkması (Cuma / Bayram)', desc: 'Cuma namazında vaktin çıkması veya bayram namazında zevalin olması.' },
];

/* ================================================================
   KİTLEYE GÖRE İÇERİK FİLTRESİ
   ----------------------------------------------------------------
   `audiences` etiketi olan madde yalnızca ilgili sayfada görünür.
   'yetiskin' etiketi hem erkek hem kadın sayfasında geçerlidir.
   Etiketsiz maddeler tüm sayfalarda ortaktır.
   ================================================================ */
const AUDIENCE_TAGS = {
  erkek: ['erkek', 'yetiskin'],
  kadin: ['kadin', 'yetiskin'],
  cocuk: ['cocuk'],
};

const matchesAudience = (item, audience) => {
  const tags = item?.audiences;
  if (!tags || !tags.length) return true;
  const allowed = AUDIENCE_TAGS[audience] || [audience];
  return tags.some((tag) => allowed.includes(tag));
};

const filterAudienceDeep = (list, audience) =>
  (Array.isArray(list) ? list : [])
    .filter((item) => matchesAudience(item, audience))
    .map((item) => {
      const copy = { ...item };
      ['bullets', 'items', 'info', 'steps', 'bolumler'].forEach((key) => {
        if (Array.isArray(copy[key])) copy[key] = filterAudienceDeep(copy[key], audience);
      });
      return copy;
    });

export function getGuideForAudience(audience) {
  return {
    GENERAL_INFO: filterAudienceDeep(GENERAL_INFO, audience),
    ABDEST_TOPICS: filterAudienceDeep(ABDEST_TOPICS, audience),
    PRAYER_CATEGORIES: filterAudienceDeep(PRAYER_CATEGORIES, audience),
    FIKIH_TOPICS: filterAudienceDeep(FIKIH_TOPICS, audience),
    FAQ: filterAudienceDeep(FAQ, audience),
    BREAKING_REASONS: filterAudienceDeep(BREAKING_REASONS, audience),
    DUAS: filterAudienceDeep(DUAS, audience),
  };
}