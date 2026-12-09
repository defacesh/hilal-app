// src/data/prayerGuideEn.js
//
// Prayer Guide — comprehensive content.
// All textual content lives here; the screen only renders it.
// Rulings and practices follow the Hanafi school of thought / Diyanet conventions.
// `duaIds` field: IDs from DUAS (displays Arabic + transliteration + translation).

export const FIKIH_NOTE =
  'Information is summarized according to the Hanafi school of thought and Diyanet sources. ' +
  'When in doubt, consult a reliable fiqh manual (ilmihal) or a qualified scholar/mufti.';

/* ================================================================
   TABS
   ================================================================ */
export const SECTIONS = [
  { id: 'bilgi',    title: 'Preparation', icon: 'information-circle-outline' },
  { id: 'kilinis',  title: 'How to Pray', icon: 'footsteps-outline' },
  { id: 'namazlar', title: 'Prayers',     icon: 'list-outline' },
  { id: 'rehber',   title: 'Guide',       icon: 'book-outline' },
];

/* ================================================================
   SUPPLICATION & SURAH LIBRARY (Arabic, transliteration, translation)
   ================================================================ */
export const DUA_CATEGORIES = [
  { id: 'namaz',   title: 'Prayer Supplications' },
  { id: 'sure',    title: 'Prayer Surahs' },
];

export const DUAS = [
  /* ---------- Prayer Supplications ---------- */
  {
    id: 'tekbir', cat: 'namaz', title: 'Takbir',
    arabic: 'اَللّٰهُ اَكْبَرُ',
    translit: 'Allâhü ekber.',
    meal: 'Allah is the Greatest.',
  },
  {
    id: 'subhaneke', cat: 'namaz', title: 'Subhanaka',
    arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
    translit: 'Sübhânekellâhümme ve bihamdik, ve tebârakesmük, ve teâlâ ceddük, ve lâ ilâhe ğayrük.',
    meal: 'Glory be to You, O Allah, and praise be to You. Blessed is Your name, exalted is Your majesty, and there is no deity worthy of worship other than You.',
  },
  {
    id: 'euzu_besmele', cat: 'namaz', title: 'Ta’awwudh & Basmalah',
    arabic: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\\nبِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
    translit: 'Eûzü billâhi mineşşeytânirracîm.\\nBismillâhirrahmânirrahîm.',
    meal: 'I seek refuge in Allah from Satan, the outcast. In the name of Allah, the Most Gracious, the Most Merciful.',
  },
  {
    id: 'besmele', cat: 'namaz', title: 'Basmalah',
    arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
    translit: 'Bismillâhirrahmânirrahîm.',
    meal: 'In the name of Allah, the Most Gracious, the Most Merciful.',
  },
  {
    id: 'ruku_tesbih', cat: 'namaz', title: 'Ruku (Bowing) Tasbih',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    translit: 'Sübhâne rabbiyel azîm. (3 times)',
    meal: 'Glory be to my Lord, the Almighty.',
  },
  {
    id: 'kavme', cat: 'namaz', title: 'Qawmah (Rising from Ruku)',
    arabic: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ\\nرَبَّنَا لَكَ الْحَمْدُ',
    translit: 'Semiallâhü limen hamideh.\\nRabbenâ leke\'l-hamd.',
    meal: 'Allah hears whoever praises Him. Our Lord, to You belongs all praise.',
  },
  {
    id: 'secde_tesbih', cat: 'namaz', title: 'Sujud (Prostration) Tasbih',
    arabic: 'سُبْحَانَ رَبِّيَ الْاَعْلٰى',
    translit: 'Sübhâne rabbiyel a\'lâ. (3 times)',
    meal: 'Glory be to my Lord, the Most High.',
  },
  {
    id: 'celse', cat: 'namaz', title: 'Between the Two Prostrations',
    arabic: 'رَبِّ اغْفِرْ لِي',
    translit: 'Rabbiğfirlî.',
    meal: 'My Lord, forgive me.',
  },
  {
    id: 'tahiyyat', cat: 'namaz', title: 'At-Tahiyyat (Tashahhud)',
    arabic:
      'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ\\n' +
      'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ\\n' +
      'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ\\n' +
      'اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    translit:
      'Ettehıyyâtü lillâhi vessalevâtü vettayyibât.\\n' +
      'Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh.\\n' +
      'Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn.\\n' +
      'Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abduhû ve resûlüh.',
    meal:
      'All verbal, physical, and financial acts of worship belong to Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. ' +
      'Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity worthy of worship except Allah, and I bear witness that Muhammad is His servant and Messenger.',
  },
  {
    id: 'salli', cat: 'namaz', title: 'Allahumma Salli',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيمَ وَعَلٰى اٰلِ اِبْرَاهِيمَ اِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed, kemâ sallayte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
    meal: 'O Allah, send grace and mercy upon Muhammad and the family of Muhammad, just as You sent mercy upon Ibrahim and the family of Ibrahim. Indeed, You are Praiseworthy, Glorious.',
  },
  {
    id: 'barik', cat: 'namaz', title: 'Allahumma Barik',
    arabic: 'اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيمَ وَعَلٰى اٰلِ اِبْرَاهِيمَ اِنَّكَ حَمِيدٌ مَجِيدٌ',
    translit: 'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed, kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
    meal: 'O Allah, bestow blessing upon Muhammad and the family of Muhammad, just as You bestowed blessing upon Ibrahim and the family of Ibrahim. Indeed, You are Praiseworthy, Glorious.',
  },
  {
    id: 'rabbena_atina', cat: 'namaz', title: 'Rabbana Atina',
    arabic: 'رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    translit: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fîl-âhırati haseneten ve kınâ azâben-nâr.',
    meal: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the torment of the Fire.',
  },
  {
    id: 'rabbenagfirli', cat: 'namaz', title: 'Rabbana-ghfir Li',
    arabic: 'رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    translit: 'Rabbenağfir lî ve li-vâlideyye ve lil-mü\'minîne yevme yekûmül hisâb.',
    meal: 'Our Lord, forgive me, my parents, and all the believers on the Day when the Reckoning takes place.',
  },
  {
    id: 'kunut1', cat: 'namaz', title: 'Qunut Supplication – 1',
    arabic: 'اَللّٰهُمَّ اِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ اِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ',
    translit: 'Allâhümme innâ nesteînüke ve nestağfiruke ve nestehdîke ve nü\'minü bike ve netûbü ileyke ve netevekkelü aleyke ve nüsnî aleykel hayra küllehû neşkürüke ve lâ nekfürüke ve nahleu ve netrükü men yefcürük.',
    meal: 'O Allah, we seek Your help, ask forgiveness for our sins, and seek Your guidance. We believe in You, repent to You, and put our trust in You. We praise You by attributing all good to You. We thank You and are never ungrateful to You, and we disassociate from and forsake whoever disobeys You.',
  },
  {
    id: 'kunut2', cat: 'namaz', title: 'Qunut Supplication – 2',
    arabic: 'اَللّٰهُمَّ اِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَاِلَيْكَ نَسْعٰى وَنَحْفِدُ نَرْجُوا رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ اِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
    translit: 'Allâhümme iyyâke na\'büdü ve leke nusallî ve nescüdü ve ileyke nes\'â ve nahfidü ner\'cû rahmeteke ve nahşâ azâbeke inne azâbeke bil-küffâri mülhık.',
    meal: 'O Allah, You alone we worship. To You we pray and prostrate, and toward You we strive and hasten. We hope for Your mercy and fear Your punishment. Surely Your punishment will overtake the disbelievers.',
  },
  {
    id: 'selam', cat: 'namaz', title: 'Salam (Salutation of Peace)',
    arabic: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
    translit: 'Esselâmü aleyküm ve rahmetullâh.',
    meal: 'May the peace and mercy of Allah be upon you.',
  },
  {
    id: 'cenaze_duasi', cat: 'namaz', title: 'Funeral Supplication',
    arabic: 'اَللّٰهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا وَشَاهِدِنَا وَغَائِبِنَا وَصَغِيرِنَا وَكَبِيرِنَا وَذَكَرِنَا وَاُنْثَانَا\\nاَللّٰهُمَّ مَنْ اَحْيَيْتَهُ مِنَّا فَاَحْيِهِ عَلَى الْاِسْلَامِ وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْاِيمَانِ',
    translit: 'Allâhümmağfir li hayyinâ ve meyyitinâ ve şâhidinâ ve ğâibinâ ve sağîrinâ ve kebîrinâ ve zekerinâ ve ünsânâ.\\nAllâhümme men ahyeytehû minnâ fe-ahyihî alel-islâm, ve men teveffeytehû minnâ fe-teveffehû alel-îmân.',
    meal: 'O Allah, forgive our living and our dead, those present and those absent, our young and our old, our males and our females. O Allah, whomever among us You keep alive, keep them alive upon Islam; and whomever among us You take in death, take them upon faith.',
  },
  {
    id: 'teravih_tesbihi', cat: 'namaz', title: 'Tasbih Between Tarawih Prayers',
    arabic: 'سُبْحَانَ ذِي الْمُلْكِ وَالْمَلَكُوتِ\\nسُبْحَانَ ذِي الْعِزَّةِ وَالْعَظَمَةِ وَالْهَيْبَةِ وَالْقُدْرَةِ وَالْكِبْرِيَاءِ وَالْجَبَرُوتِ\\nسُبْحَانَ الْمَلِكِ الْحَيِّ الَّذِي لَا يَنَامُ وَلَا يَمُوتُ\\nسُبُّوحٌ قُدُّوسٌ رَبُّنَا وَرَبُّ الْمَلَائِكَةِ وَالرُّوحِ',
    translit: 'Sübhâne zil-mülki vel-melekût.\\nSübhâne zil-izzeti vel-azameti vel-heybeti vel-kudreti vel-kibriyâi vel-ceberût.\\nSübhânel-melikil-hayyillezî lâ yenâmü ve lâ yemût.\\nSübbûhun kuddûsun rabbünâ ve rabbül-melâiketi ver-rûh.',
    meal: 'Glory be to Allah, Possessor of earthly and heavenly dominion. Glory be to Allah, Possessor of might, majesty, awe, power, grandeur, and omnipotence. Glory be to the Living Sovereign who neither sleeps nor dies. Most Glorious, Most Holy is our Lord, the Lord of the angels and of Jibril (the Spirit).',
  },

  /* ---------- Surahs ---------- */
  {
    id: 'fatiha', cat: 'sure', title: 'Surah Al-Fatihah',
    arabic:
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ\\n' +
      'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ\\n' +
      'الرَّحْمٰنِ الرَّحِيمِ\\n' +
      'مَالِكِ يَوْمِ الدِّينِ\\n' +
      'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِينُ\\n' +
      'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ\\n' +
      'صِرَاطَ الَّذِينَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    translit:
      'Bismillâhirrahmânirrahîm.\\n' +
      'Elhamdü lillâhi rabbil-âlemîn.\\n' +
      'Errahmânir-rahîm.\\n' +
      'Mâliki yevmid-dîn.\\n' +
      'İyyâke na\\\'büdü ve iyyâke nesta\\\'în.\\n' +
      'İhdinessırâtal-müstakîm.\\n' +
      'Sırâtallezîne en\'amte aleyhim ğayril-mağdûbi aleyhim ve led-dâllîn. (Âmîn)',
    meal:
      'In the name of Allah, the Most Gracious, the Most Merciful. All praise is due to Allah, Lord of all worlds—the Most Gracious, the Most Merciful, Master of the Day of Judgment. ' +
      'You alone we worship, and You alone we ask for help. Guide us to the straight path: the path of those upon whom You have bestowed grace, not of those who incurred wrath nor of those who went astray.',
  },
  {
    id: 'fil', cat: 'sure', title: 'Surah Al-Fil',
    arabic: 'اَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِاَصْحَابِ الْفِيلِ\\nاَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ\\nوَاَرْسَلَ عَلَيْهِمْ طَيْرًا اَبَابِيلَ\\nتَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ\\nفَجَعَلَهُمْ كَعَصْفٍ مَأْكُولٍ',
    translit: 'Elem tera keyfe feale rabbüke bi-ashâbil-fîl.\\\\nElem yec\\\'al keydehüm fî tadlîl.\\nVe ersele aleyhim tayran ebâbîl.\\nTermîhim bihicâratin min siccîl.\\nFece\'alehüm keasfin me\'kûl.',
    meal: 'Have you not seen how your Lord dealt with the Companions of the Elephant? Did He not make their scheme go astray? He sent against them flocks of birds, pelting them with stones of baked clay, leaving them like chewed-up husks of grain.',
  },
  {
    id: 'kureys', cat: 'sure', title: 'Surah Quraysh',
    arabic: 'لِاِيلَافِ قُرَيْشٍ\\nاِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ\\nفَلْيَعْبُدُوا رَبَّ هٰذَا الْبَيْتِ\\nالَّذِي اَطْعَمَهُمْ مِنْ جُوعٍ وَاٰمَنَهُمْ مِنْ خَوْفٍ',
    translit: 'Li îlâfi kureyş.\\\\nÎlâfihim rihleteş-şitâi ves-sayf.\\\\nFelya\\\'büdû rabbe hâzel-beyt.\\nEllezî et\'amehüm min cû\'in ve âmenehüm min havf.',
    meal: 'For the accustomed security of Quraysh—their security during the winter and summer journeys—let them worship the Lord of this House (the Kaaba), who fed them against hunger and made them safe from fear.',
  },
  {
    id: 'maun', cat: 'sure', title: "Surah Al-Ma'un",
    arabic: 'اَرَاَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ\\nفَذٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ\\nوَلَا يَحُضُّ عَلٰى طَعَامِ الْمِسْكِينِ\\nفَوَيْلٌ لِلْمُصَلِّينَ\\nالَّذِينَ هُمْ عَنْ صَلَاتِهِمْ سَاهُونَ\\nالَّذِينَ هُمْ يُرَاؤُنَ\\nوَيَمْنَعُونَ الْمَاعُونَ',
    translit: 'Era\\\\\\\'eytellezî yükezzibü bid-dîn.\\\\nFezâlikellezî yedü\\\'ul-yetîm.\\nVe lâ yehuddu alâ taâmil-miskîn.\\nFe veylün lil-musallîn.\\nEllezîne hüm an salâtihim sâhûn.\\nEllezîne hüm yürâûn.\\nVe yemneûnel-mâûn.',
    meal: 'Have you seen the one who denies the Recompense? That is the one who pushes away the orphan and does not encourage feeding the needy. So woe to those who pray yet are heedless of their prayer—those who make a show of deeds and withhold even small acts of kindness.',
  },
  {
    id: 'kevser', cat: 'sure', title: 'Surah Al-Kawthar',
    arabic: 'اِنَّا اَعْطَيْنَاكَ الْكَوْثَرَ\\nفَصَلِّ لِرَبِّكَ وَانْحَرْ\\nاِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ',
    translit: 'İnnâ a\\\'taynâkel-kevser.\\nFesalli li rabbike venhar.\\nİnne şânieke hüvel-ebter.',
    meal: 'Indeed, We have granted you Al-Kawthar (abundance). So pray to your Lord and offer sacrifice. Surely the one who hates you is the one cut off.',
  },
  {
    id: 'kafirun', cat: 'sure', title: 'Surah Al-Kafirun',
    arabic: 'قُلْ يَا اَيُّهَا الْكَافِرُونَ\\nلَا اَعْبُدُ مَا تَعْبُدُونَ\\nوَلَا اَنْتُمْ عَابِدُونَ مَا اَعْبُدُ\\nوَلَا اَنَا عَابِدٌ مَا عَبَدْتُمْ\\nوَلَا اَنْتُمْ عَابِدُونَ مَا اَعْبُدُ\\nلَكُمْ دِينُكُمْ وَلِيَ دِينِ',
    translit: 'Kul yâ eyyuhel-kâfirûn.\\\\\\\\\\\\\\\\nLâ a\\\\\\\\\\\\\\\'büdü mâ ta\\\\\\\\\\\\\\\'büdûn.\\\\\\\\nVe lâ entüm âbidûne mâ a\\\\\\\'büd.\\\\nVe lâ ene âbidün mâ abedtüm.\\\\nVe lâ entüm âbidûne mâ a\\\'büd.\\nLeküm dînüküm veliye dîn.',
    meal: 'Say: O disbelievers, I do not worship what you worship, nor do you worship what I worship. I will never worship what you worship, nor will you worship what I worship. To you be your religion, and to me mine.',
  },
  {
    id: 'nasr', cat: 'sure', title: 'Surah An-Nasr',
    arabic: 'اِذَا جَاءَ نَصْرُ اللّٰهِ وَالْفَتْحُ\\nوَرَاَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللّٰهِ اَفْوَاجًا\\nفَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ اِنَّهُ كَانَ تَوَّابًا',
    translit: 'İzâ câe nasrullâhi vel-feth.\\nVe raeyten-nâse yedhulûne fî dînillâhi efvâcâ.\\nFe sebbih bihamdi rabbike vestağfirh, innehû kâne tevvâbâ.',
    meal: 'When the help of Allah and the victory come, and you see people entering the religion of Allah in crowds, glorify the praises of your Lord and seek His forgiveness. Indeed, He is ever Accepting of repentance.',
  },
  {
    id: 'tebbet', cat: 'sure', title: 'Surah Al-Masad (Tabbat)',
    arabic: 'تَبَّتْ يَدَا اَبِي لَهَبٍ وَتَبَّ\\nمَا اَغْنٰى عَنْهُ مَالُهُ وَمَا كَسَبَ\\nسَيَصْلٰى نَارًا ذَاتَ لَهَبٍ\\nوَامْرَاَتُهُ حَمَّالَةَ الْحَطَبِ\\nفِي جِيدِهَا حَبْلٌ مِنْ مَسَدٍ',
    translit: 'Tebbet yedâ ebî lehebin ve tebb.\\nMâ ağnâ anhü mâlühû ve mâ keseb.\\nSeyaslâ nâran zâte leheb.\\nVemraetühû hammâletel-hatab.\\nFî cîdihâ hablün min mesed.',
    meal: 'May the hands of Abu Lahab perish, and ruined is he! Neither his wealth nor his gains availed him. He will burn in a flaming Fire, and his wife as well, the carrier of firewood, with a twisted rope of palm fiber around her neck.',
  },
  {
    id: 'ihlas', cat: 'sure', title: 'Surah Al-Ikhlas',
    arabic: 'قُلْ هُوَ اللّٰهُ اَحَدٌ\\nاَللّٰهُ الصَّمَدُ\\nلَمْ يَلِدْ وَلَمْ يُولَدْ\\nوَلَمْ يَكُنْ لَهُ كُفُوًا اَحَدٌ',
    translit: 'Kul hüvallâhü ehad.\\nAllâhüs-samed.\\nLem yelid ve lem yûled.\\nVe lem yekün lehû küfüven ehad.',
    meal: 'Say: He is Allah, the One. Allah is As-Samad (the Self-Sufficient, upon whom all depend). He neither begets nor is born, and there is none comparable to Him.',
  },
  {
    id: 'felak', cat: 'sure', title: 'Surah Al-Falaq',
    arabic: 'قُلْ اَعُوذُ بِرَبِّ الْفَلَقِ\\nمِنْ شَرِّ مَا خَلَقَ\\nوَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ\\nوَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ\\nوَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ',
    translit: 'Kul eûzü birabbil-felak.\\nMin şerri mâ halak.\\nVe min şerri ğâsikın izâ vekab.\\nVe min şerrin-neffâsâti fîl-ukad.\\nVe min şerri hâsidin izâ hased.',
    meal: 'Say: I seek refuge in the Lord of daybreak from the evil of what He created, from the evil of darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when they envy.',
  },
  {
    id: 'nas', cat: 'sure', title: 'Surah An-Nas',
    arabic: 'قُلْ اَعُوذُ بِرَبِّ النَّاسِ\\nمَلِكِ النَّاسِ\\nاِلٰهِ النَّاسِ\\nمِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ\\nالَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ\\nمِنَ الْجِنَّةِ وَالنَّاسِ',
    translit: 'Kul eûzü birabbin-nâs.\\nMelikin-nâs.\\nİlâhin-nâs.\\nMin şerril-vesvâsil-hannâs.\\nEllezî yüvesvisü fî sudûrin-nâs.\\nMinel-cinneti ven-nâs.',
    meal: 'Say: I seek refuge in the Lord of humankind, Sovereign of humankind, God of humankind, from the evil of the sneaking whisperer who whispers into the hearts of people—from among both jinn and humankind.',
  },
  {
    id: 'ayetel_kursi', cat: 'sure', title: 'Ayat al-Kursi',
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
      'Allah—there is no deity worthy of worship except Him, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and whatever is on the earth. ' +
      'Who can intercede with Him except by His permission? He knows what is before them and what is behind them, and they encompass nothing of His knowledge except what He wills. ' +
      'His Kursi (Throne/Footstool) extends over the heavens and the earth, and preserving them does not tire Him. He is the Most High, the Most Great.',
  },
];

export const DUA_MAP = DUAS.reduce((acc, d) => { acc[d.id] = d; return acc; }, {});

/* ================================================================
   GENERAL INFO CARDS (Preparation tab)
   ================================================================ */
export const GENERAL_INFO = [
  {
    id: 'nedir',
    title: 'What Is Salah (Prayer)?',
    icon: 'help-circle-outline',
    body:
      'Literally, "salah" means supplication, worship, and glorification. ' +
      'In Islamic terminology, it is the foundational physical act of worship that begins with the opening Takbir and concludes with the Salam, comprising specific postures and recitations. It is one of the Five Pillars of Islam.',
  },
  {
    id: 'farz',
    title: 'Who Is Obligated to Pray?',
    icon: 'person-outline',
    body:
      'Performing Salah is an individual obligation (fard al-ayn) upon every Muslim who is of sound mind and has reached puberty (bulugh), male and female alike. Parents are instructed to introduce children to prayer at the age of seven and encourage them to observe it regularly at ten.',
  },
  {
    id: 'sartlar',
    title: 'The 6 External Prerequisites (Shurut)',
    icon: 'checkmark-done-outline',
    body: 'For a prayer to be valid, these six conditions must be met beforehand:',
    bullets: [
      { label: 'Purification from Ritual Impurity (Hadath)', desc: 'Performing wudu (ablution), or ghusl (full ritual bath) when required.' },
      { label: 'Purification from Physical Filth (Najasah)', desc: 'Ensuring the body, clothing, and place of prayer are clean.' },
      { label: 'Covering the Awrah (Men)', desc: 'Covering the area from the navel down to and including the knees.', audiences: ['erkek'] },
      { label: 'Covering the Awrah (Women)', desc: 'Covering the entire body except the face, hands, and feet.', audiences: ['kadin'] },
      { label: 'Covering the Awrah (Children)', desc: 'Dressing in clean, modest clothing suitable for prayer.', audiences: ['cocuk'] },
      { label: 'Facing the Qiblah', desc: 'Turning toward the direction of the Kaaba in Makkah.' },
      { label: 'Proper Time (Waqt)', desc: 'The appointed time window for that prayer must have begun.' },
      { label: 'Intention (Niyyah)', desc: 'Forming a sincere intention in the heart for the specific prayer being performed.' },
    ],
  },
  {
    id: 'rukunler',
    title: 'The 6 Internal Pillars (Arkan / Fard)',
    icon: 'layers-outline',
    body: 'Essential integral acts performed inside the prayer itself:',
    bullets: [
      { label: 'Opening Takbir (Takbirat al-Ihram)', desc: 'Entering the prayer by saying "Allahu Akbar."' },
      { label: 'Standing (Qiyam)', desc: 'Standing upright in obligatory prayers if physically able.' },
      { label: 'Recitation (Qira’ah)', desc: 'Reciting at least one long verse or three short verses from the Qur’an.' },
      { label: 'Bowing (Ruku)', desc: 'Bowing with hands resting on the knees and saying "Subhana Rabbiyal-Azim."' },
      { label: 'Prostration (Sujud)', desc: 'Prostrating with the forehead, nose, palms, knees, and toes touching the ground.' },
      { label: 'Final Sitting (Qa’dah al-Akhirah)', desc: 'Sitting at the end of the prayer long enough to recite At-Tahiyyat.' },
    ],
  },
  {
    id: 'vacipler',
    title: 'Necessary Acts (Wajibat) of Prayer',
    icon: 'ribbon-outline',
    body: 'If omitted out of forgetfulness, prostration of forgetfulness (sajdah as-sahw) is required; if omitted deliberately, the prayer must be repeated.',
    bullets: [
      { label: 'Surah Al-Fatihah', desc: 'Recited in the first two rak’ahs of fard prayers, and in every rak’ah of sunnah, nafl, and Witr prayers.' },
      { label: 'Additional Surah (Damm as-Surah)', desc: 'Reciting a surah or at least three short verses after Al-Fatihah.' },
      { label: 'Serenity in Postures (Ta’dil al-Arkan)', desc: 'Pausing calmly for at least the duration of one tasbih in ruku, sujud, qawmah, and jalsah.' },
      { label: 'First Sitting (Qa’dah al-Ula)', desc: 'Sitting after the second rak’ah in three- and four-rak’ah prayers.' },
      { label: 'Reciting Tashahhud', desc: 'Reciting At-Tahiyyat during both the first and final sittings.' },
      { label: 'Qunut in Witr', desc: 'Reciting the Qunut supplications before ruku in the third rak’ah of Witr.' },
      { label: 'Eid Takbirs', desc: 'Pronouncing the additional (zawa’id) takbirs during Eid prayers.' },
      { label: 'Concluding with Salam', desc: 'Exiting the prayer by saying "As-salamu alaykum wa rahmatullah."' },
    ],
  },
  {
    id: 'sunnetler',
    title: 'Sunnahs and Disliked Acts (Makruhat)',
    icon: 'leaf-outline',
    body: 'Observing the sunnahs perfects the beauty and reward of prayer, while makruh acts diminish its quality and should be avoided.',
    bullets: [
      { label: 'Sunnahs (Men)', desc: 'Raising the hands at the opening takbir, clasping the hands below the navel, reciting Subhanaka, keeping the back flat in ruku, keeping the elbows away from the sides in sujud, and reciting salawat and supplications.', audiences: ['erkek'] },
      { label: 'Sunnahs (Women)', desc: 'Raising the hands to shoulder level at the opening takbir, placing the hands over the chest, bowing moderately in ruku, keeping the elbows tucked in during sujud, and reciting salawat and supplications.', audiences: ['kadin'] },
      { label: 'Sunnahs (Children)', desc: 'Beginning with Takbir, reciting Subhanaka and a short surah, and offering salawat and supplications.', audiences: ['cocuk'] },
      { label: 'Disliked Acts (Makruhat)', desc: 'Fidgeting with clothing or hair, cracking knuckles, unnecessary movement, yawning with the mouth uncovered, smoothing the place of prostration, or looking around.' },
      { label: 'Disliked Times (Karahah)', desc: 'Performing voluntary prayers during prohibited/disliked time windows is makruh (see the Fiqh Corner).' },
    ],
  },
];

/* ================================================================
   WUDU · GHUSL · TAYAMMUM · SPECIAL CASES
   ================================================================ */
export const WUDU_STEPS = [
  { step: 1,  title: 'Intention & Basmalah',     desc: 'Make the intention to perform wudu and say "Bismillahir-Rahmanir-Rahim."' },
  { step: 2,  title: 'Wash the Hands',           desc: 'Wash both hands up to the wrists three times.' },
  { step: 3,  title: 'Rinse the Mouth',          desc: 'Take water into the mouth and rinse thoroughly three times (gargle if not fasting).' },
  { step: 4,  title: 'Cleanse the Nose',         desc: 'Sniff water gently into the nostrils and blow it out three times.' },
  { step: 5,  title: 'Wash the Face',            desc: 'Wash the entire face three times, from the hairline to under the chin and from earlobe to earlobe.' },
  { step: 6,  title: 'Wash the Arms',            desc: 'Wash the right arm including the elbow three times, then the left arm in the same manner.' },
  { step: 7,  title: 'Wipe the Head (Masah)',    desc: 'Wet the hands and wipe over the head once from front to back. Wiping at least one-quarter of the head is obligatory (fard).' },
  { step: 8,  title: 'Wipe the Ears',            desc: 'Wipe the inside of the ears with the index fingers and behind the ears with the thumbs.' },
  { step: 9,  title: 'Wash the Feet',            desc: 'Wash the right foot including the ankle bones three times, then the left foot likewise, washing between the toes.' },
  { step: 10, title: 'Recite the Shahadah',      desc: 'Recite: "Ashhadu an la ilaha illallah wa ashhadu anna Muhammadan abduhu wa rasuluh."' },
];

export const GUSUL_STEPS = [
  { step: 1, title: 'Intention & Basmalah',  desc: 'Make the intention to perform ghusl and say "Bismillahir-Rahmanir-Rahim."' },
  { step: 2, title: 'Wash the Hands',        desc: 'Wash both hands up to the wrists, then cleanse the private parts and any visible impurity on the body.' },
  { step: 3, title: 'Perform Wudu',          desc: 'Perform a complete wudu as for prayer. Washing the feet may be left until the end if water collects where you stand.' },
  { step: 4, title: 'Rinse the Mouth',       desc: 'Take water into the mouth and rinse every part thoroughly (fard).' },
  { step: 5, title: 'Cleanse the Nose',      desc: 'Draw water into the nostrils up to the soft cartilage and clean thoroughly (fard).' },
  { step: 6, title: 'Pour Water Over Head',  desc: 'Pour water three times over the head, then three times over the right shoulder, then three times over the left shoulder, ensuring water reaches the roots of the hair.' },
  { step: 7, title: 'Wash the Entire Body',  desc: 'Wash the entire body leaving no dry spot and no waterproof barrier (paint, waterproof makeup, nail polish, etc.) (fard). Be sure to wash the navel and between fingers and toes.' },
  { step: 8, title: 'Wash the Feet',         desc: 'If not washed during wudu, wash both feet last. Ghusl is now complete.' },
];

export const TEYEMMUM_STEPS = [
  { step: 1, title: 'Intention',         desc: 'Make the intention to perform tayammum to purify yourself from minor or major ritual impurity, and say Bismillah.' },
  { step: 2, title: 'First Strike',      desc: 'Place both hands with fingers spread onto clean earth or an earth-based surface (soil, sand, stone, lime, plaster), then lightly shake off excess dust.' },
  { step: 3, title: 'Wipe the Face',     desc: 'Wipe both hands once across the entire face so that no part is left unwiped.' },
  { step: 4, title: 'Second Strike',     desc: 'Strike both hands onto clean earth a second time and lightly shake them off.' },
  { step: 5, title: 'Wipe the Arms',     desc: 'Wipe the entire right arm from fingertips up to and including the elbow, then wipe the left arm in the same way. Tayammum is complete.' },
];

const abdestInfo = [
  {
    id: 'abdest_farz',
    title: 'The 4 Obligatory Acts (Fard) of Wudu',
    icon: 'checkmark-circle-outline',
    body: 'If any one of these is missed, wudu is invalid.',
    bullets: [
      { label: 'Washing the Face', desc: 'From the hairline to beneath the chin, and between the earlobes.' },
      { label: 'Washing Both Arms', desc: 'Washing both arms up to and including the elbows.' },
      { label: 'Wiping the Head', desc: 'Wiping at least one-quarter of the head with wet hands.' },
      { label: 'Washing Both Feet', desc: 'Washing both feet up to and including the ankle bones.' },
    ],
  },
  {
    id: 'abdest_sunnet',
    title: 'Sunnahs & Etiquette of Wudu',
    icon: 'leaf-outline',
    bullets: [
      { label: 'Intention & Basmalah', desc: 'Making the intention and beginning in the name of Allah.' },
      { label: 'Miswak / Toothbrush', desc: 'Cleaning the teeth and mouth.' },
      { label: 'Proper Order (Tartib)', desc: 'Washing limbs in sequence and starting with the right side.' },
      { label: 'Washing Three Times', desc: 'Washing each required limb three times while avoiding wasting water.' },
      { label: 'Interlacing Fingers & Beard', desc: 'Running wet fingers between the fingers/toes and through a thick beard.' },
      { label: 'Facing the Qiblah', desc: 'Facing the Qiblah during wudu when convenient.' },
    ],
  },
  {
    id: 'abdest_bozan',
    title: 'What Nullifies Wudu',
    icon: 'close-circle-outline',
    bullets: [
      { label: 'Bodily Discharges', desc: 'Urine, stool, passing gas, pre-seminal fluid (madhy), or prostatic fluid (wady).' },
      { label: 'Flowing Blood or Pus', desc: 'Blood or pus that exits the skin and flows beyond the wound.' },
      { label: 'Full-Mouth Vomiting', desc: 'Vomiting a mouthful of food, water, or bile.' },
      { label: 'Deep Sleep', desc: 'Sleeping while lying down, reclining, or leaning against a support.' },
      { label: 'Fainting or Intoxication', desc: 'Loss of consciousness or mental clarity.' },
      { label: 'Audible Laughter in Prayer', desc: 'Laughing aloud during a prayer that includes ruku and sujud.' },
    ],
  },
];

const gusulInfo = [
  {
    id: 'gusul_farz',
    title: 'The 3 Obligatory Acts (Fard) of Ghusl',
    icon: 'checkmark-circle-outline',
    bullets: [
      { label: 'Rinsing the Mouth', desc: 'Thoroughly rinsing the entire inside of the mouth.' },
      { label: 'Cleansing the Nose', desc: 'Washing inside the nostrils up to the soft cartilage.' },
      { label: 'Washing the Entire Body', desc: 'Ensuring water reaches every part of the body without leaving any dry spot.' },
    ],
  },
  {
    id: 'gusul_gerektiren',
    title: 'States Requiring Ghusl',
    icon: 'alert-circle-outline',
    bullets: [
      { label: 'Janabah (Major Ritual Impurity)', desc: 'Sexual intercourse or emission of semen accompanied by desire.', audiences: ['yetiskin'] },
      { label: 'End of Menstruation & Postpartum Bleeding', desc: 'Completion of hayd (menstruation) or nifas (postnatal bleeding).', audiences: ['kadin'] },
    ],
  },
  {
    id: 'gusul_sunnet',
    title: 'Sunnahs of Ghusl',
    icon: 'leaf-outline',
    body: 'Forming intention, saying Bismillah, washing the hands, removing any physical impurity, performing wudu, and pouring water three times each over the head, right shoulder, and left shoulder.',
  },
];

const teyemmumInfo = [
  {
    id: 'teyemmum_ne_zaman',
    title: 'When Is Tayammum Performed?',
    icon: 'help-circle-outline',
    body: 'Tayammum substitutes for wudu or ghusl when water is unavailable or when using water would cause or worsen illness or delay recovery.',
    bullets: [
      { label: 'Lack of Water', desc: 'Being roughly one mile (~1.5 km) or more away from accessible water.' },
      { label: 'Illness or Injury', desc: 'Situations where using water would harm health or delay healing.' },
      { label: 'Extreme Cold', desc: 'When severe cold makes using unheated water harmful and no means to warm it exists.' },
    ],
  },
  {
    id: 'teyemmum_farz',
    title: 'The 3 Obligatory Acts (Fard) of Tayammum',
    icon: 'checkmark-circle-outline',
    bullets: [
      { label: 'Intention', desc: 'Making the intention for ritual purification.' },
      { label: 'Wiping the Face', desc: 'Wiping across the entire face.' },
      { label: 'Wiping Both Arms', desc: 'Wiping both arms up to and including the elbows.' },
    ],
  },
  {
    id: 'teyemmum_bozan',
    title: 'What Nullifies Tayammum',
    icon: 'close-circle-outline',
    body: 'Anything that nullifies wudu also nullifies tayammum. Additionally, finding accessible water or the removal of the excuse preventing water use ends the validity of tayammum.',
  },
];

const ozelInfo = [
  {
    id: 'mest',
    title: 'Wiping Over Leather Socks (Khuff / Mest)',
    icon: 'footsteps-outline',
    body: 'Instead of washing the feet in wudu, one may wipe over leather socks (or thick, waterproof socks covering the ankles) that were put on while in a state of complete wudu.',
    bullets: [
      { label: 'Duration', desc: '24 hours (1 day and night) for a resident, and 72 hours (3 days and nights) for a traveler. The timer starts from the first invalidation of wudu after putting them on.' },
      { label: 'Conditions', desc: 'Must be put on after complete wudu, cover the foot including the ankle bones, be durable enough for walking, stay on without tying, and have no large tears.' },
      { label: 'How to Wipe', desc: 'Draw three wet fingers of each hand once over the top of the foot from the toes toward the shin.' },
      { label: 'What Ends Masah', desc: 'Expiration of the time period, removing the footwear, or entering a state requiring ghusl.' },
    ],
  },
  {
    id: 'sargi',
    title: 'Wiping Over Bandages or Casts',
    icon: 'bandage-outline',
    body: 'If washing a wound, fracture, or dressing would cause harm, wipe over the bandage or cast instead.',
    bullets: [
      { label: 'Method', desc: 'If removing the bandage is harmful, wipe over most of its surface with a wet hand and wash the healthy skin around it.' },
      { label: 'No Time Limit', desc: 'Unlike khuff, wiping over a bandage has no fixed 24/72-hour limit; it continues until the wound heals and the bandage is removed.' },
      { label: 'If It Falls Off', desc: 'If the bandage falls off before healing, simply renew the wipe; if the wound has healed, wash the area beneath.' },
    ],
  },
  {
    id: 'ozur',
    title: 'Chronic Excuse (Ma’dhur)',
    icon: 'time-outline',
    body: 'A person experiencing a continuous condition—such as urinary incontinence, chronic nosebleeds, or persistent gas—that does not stop long enough during an entire prayer time to perform wudu and pray is considered excused (ma’dhur).',
    bullets: [
      { label: 'Ruling', desc: 'They perform one wudu for each prayer time window; occurrences of that specific condition within that time window do not break their wudu.' },
      { label: 'When the Time Ends', desc: 'Once that prayer’s time expires, the wudu ends and a fresh wudu is made for the next prayer time.' },
    ],
  },
];

export const ABDEST_TOPICS = [
  { id: 'abdest',   title: 'Wudu',           icon: 'water-outline',     heroTitle: 'How to Perform Wudu',     steps: WUDU_STEPS,     info: abdestInfo },
  { id: 'gusul',    title: 'Ghusl',          icon: 'rainy-outline',     heroTitle: 'How to Perform Ghusl',    steps: GUSUL_STEPS,    info: gusulInfo },
  { id: 'teyemmum', title: 'Tayammum',       icon: 'hand-left-outline', heroTitle: 'How to Perform Tayammum', steps: TEYEMMUM_STEPS, info: teyemmumInfo },
  { id: 'ozel',     title: 'Khuff & Casts',  icon: 'bandage-outline',   heroTitle: null,                      steps: [],             info: ozelInfo },
];

/* ================================================================
   HOW TO PRAY — Prayer schedule & step generator
   ================================================================ */
// tur: 'sunnet' | 'farz' | 'vitir'
export const VAKITLER = [
  { id: 'sabah', label: 'Fajr', bolumler: [
    { ad: 'Sunnah', rakat: 2, tur: 'sunnet', muekked: true },
    { ad: 'Fard',   rakat: 2, tur: 'farz' },
  ] },
  { id: 'ogle', label: 'Dhuhr', bolumler: [
    { ad: 'First Sunnah', rakat: 4, tur: 'sunnet', muekked: true },
    { ad: 'Fard',         rakat: 4, tur: 'farz' },
    { ad: 'Final Sunnah', rakat: 2, tur: 'sunnet', muekked: true },
  ] },
  { id: 'ikindi', label: 'Asr', bolumler: [
    { ad: 'Sunnah', rakat: 4, tur: 'sunnet', muekked: false },
    { ad: 'Fard',   rakat: 4, tur: 'farz' },
  ] },
  { id: 'aksam', label: 'Maghrib', bolumler: [
    { ad: 'Fard',         rakat: 3, tur: 'farz' },
    { ad: 'Final Sunnah', rakat: 2, tur: 'sunnet', muekked: true },
  ] },
  { id: 'yatsi', label: 'Isha', bolumler: [
    { ad: 'First Sunnah', rakat: 4, tur: 'sunnet', muekked: false },
    { ad: 'Fard',         rakat: 4, tur: 'farz' },
    { ad: 'Final Sunnah', rakat: 2, tur: 'sunnet', muekked: true },
    { ad: 'Witr',         rakat: 3, tur: 'vitir' },
  ] },
];

const ZAMM_SIRASI = ['kevser', 'ihlas', 'fil', 'kureys'];

const CHILD_NOTE = ' Note for children: Take your time without rushing and try to perform every movement carefully.';

/**
 * Generates a rak'ah-by-rak'ah step list for the selected person / prayer / section.
 * Each step: { step, group, title, desc, duaIds }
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

  /* ---- Opening ---- */
  const niyetMetni = isVitir
    ? 'Form the intention in your heart: "I intend to pray the Witr prayer for the sake of Allah."'
    : `Form the intention in your heart: "I intend to pray the ${isFarz ? 'Fard' : 'Sunnah'} of the ${v.label} prayer for the sake of Allah."`;
  add({
    group: 'Opening',
    title: 'Intention (Niyyah)',
    desc: niyetMetni + (isFarz && !female ? ' For obligatory prayers, the Iqamah is recited first.' : '') + (child ? CHILD_NOTE : ''),
  });

  add({
    group: 'Opening',
    title: 'Opening Takbir',
    duaIds: ['tekbir'],
    desc: female
      ? 'Raise both hands to shoulder level with palms facing the Qiblah. Say "Allahu Akbar," then place your hands over your chest with the right hand over the left. The prayer has now begun.'
      : 'Raise both hands to ear level so the thumbs touch the earlobes, with palms facing the Qiblah. Say "Allahu Akbar," then clasp your hands below the navel with the right hand over the left. The prayer has now begun.',
  });

  add({
    group: 'Opening',
    title: 'Subhanaka',
    duaIds: ['subhaneke'],
    desc: 'With hands clasped, recite the Subhanaka supplication quietly while keeping your gaze fixed on the spot of prostration.',
  });

  /* ---- Rak'ahs ---- */
  for (let r = 1; r <= b.rakat; r += 1) {
    const group = `Rak’ah ${r}`;
    const sonRekat = r === b.rakat;
    const ilkOturus = !sonRekat && r === 2;
    const zammVar = !isFarz || r <= 2;
    const zamm = ZAMM_SIRASI[(r - 1) % ZAMM_SIRASI.length];

    if (r === 3 && gayriMuekked) {
      add({
        group,
        title: 'Subhanaka (3rd Rak’ah)',
        duaIds: ['subhaneke'],
        desc: 'In four-rak’ah non-emphasized (ghayr mu’akkadah) sunnah prayers, recite Subhanaka again upon standing for the third rak’ah.',
      });
    }

    const kiraatDua = [r === 1 ? 'euzu_besmele' : 'besmele', 'fatiha'];
    if (zammVar) kiraatDua.push(zamm);
    add({
      group,
      title: r === 1 ? 'Recitation (Qira’ah)' : `Recitation (Rak’ah ${r})`,
      duaIds: kiraatDua,
      desc:
        (r === 1 ? 'Recite Ta’awwudh and Basmalah, followed by Surah Al-Fatihah' : 'Recite Basmalah followed by Surah Al-Fatihah') +
        (zammVar
          ? ', then recite an additional surah (an example is shown below).'
          : '. In this rak’ah, no additional surah is recited; proceed directly to bowing (ruku).'),
    });

    if (isVitir && r === 3) {
      add({
        group,
        title: 'Qunut Takbir & Supplications',
        duaIds: ['tekbir', 'kunut1', 'kunut2'],
        desc: 'After recitation, say "Allahu Akbar" while raising your hands to ear level, then clasp them again. Recite the two Qunut supplications in order, then bow into ruku.',
      });
    }

    add({
      group,
      title: 'Bowing (Ruku)',
      duaIds: ['tekbir', 'ruku_tesbih'],
      desc: female
        ? 'Say "Allahu Akbar" and bow slightly—not completely horizontal like men. Place your hands on your knees with fingers kept together, and recite the ruku tasbih three times.'
        : 'Say "Allahu Akbar" and bow so your back and head are level, parallel to the ground. Grip your kneecaps with fingers spread apart, and recite the ruku tasbih three times.',
    });

    add({
      group,
      title: 'Qawmah (Rising from Ruku)',
      duaIds: ['kavme'],
      desc: 'Rise completely upright from bowing and pause calmly for a moment (ta’dil al-arkan).',
    });

    add({
      group,
      title: 'First Prostration (Sujud)',
      duaIds: ['tekbir', 'secde_tesbih'],
      desc: female
        ? 'Say "Allahu Akbar" and go down into prostration, keeping your arms tucked close to your sides and your torso close to your thighs. Your forehead, nose, palms, knees, and toes touch the ground. Recite the sujud tasbih three times.'
        : 'Say "Allahu Akbar" and go down into prostration, keeping your elbows raised off the floor and away from your sides, and your abdomen away from your thighs. Your forehead, nose, palms, knees, and toes touch the ground. Recite the sujud tasbih three times.',
    });

    add({
      group,
      title: 'Sitting Between Prostrations',
      duaIds: ['tekbir', 'celse'],
      desc: female
        ? 'Say "Allahu Akbar" and sit up, resting on your left hip with both feet angled out to the right side. Place your hands on your thighs and pause briefly.'
        : 'Say "Allahu Akbar" and sit up, resting on your flat left foot while keeping the right foot upright with toes pointing toward the Qiblah. Place your hands on your thighs and pause briefly.',
    });

    add({
      group,
      title: 'Second Prostration (Sujud)',
      duaIds: ['tekbir', 'secde_tesbih'],
      desc:
        'Say "Allahu Akbar" and prostrate a second time, reciting the tasbih three times.' +
        (sonRekat || ilkOturus
          ? ''
          : ' Then say "Allahu Akbar" and stand up for the next rak’ah.'),
    });

    if (ilkOturus) {
      add({
        group,
        title: 'First Sitting (Qa’dah al-Ula)',
        duaIds: gayriMuekked ? ['tekbir', 'tahiyyat', 'salli', 'barik'] : ['tekbir', 'tahiyyat'],
        desc: gayriMuekked
          ? 'Sit and recite At-Tahiyyat; in non-emphasized sunnah prayers, also recite Allahumma Salli and Allahumma Barik. Then say "Allahu Akbar" and stand up.'
          : 'Sit and recite only At-Tahiyyat (do not recite salawat here). Then say "Allahu Akbar" and stand up.',
      });
    }

    if (sonRekat) {
      add({
        group,
        title: 'Final Sitting (Qa’dah al-Akhirah)',
        duaIds: ['tahiyyat', 'salli', 'barik', 'rabbena_atina', 'rabbenagfirli'],
        desc: 'Sit and recite At-Tahiyyat, Allahumma Salli, Allahumma Barik, Rabbana Atina, and Rabbana-ghfir Li in order.',
      });
    }
  }

  /* ---- Closing ---- */
  add({
    group: 'Closing',
    title: 'Salam (Salutation of Peace)',
    duaIds: ['selam'],
    desc: 'Turn your head first to the right and then to the left, saying "As-salamu alaykum wa rahmatullah" each time. The prayer is now complete.' + (child ? CHILD_NOTE : ''),
  });

  add({
    group: 'Closing',
    title: 'Supplication (Dua)',
    desc: 'After completing the prayer, raise your hands in personal supplication, seek forgiveness (istighfar), and send blessings upon the Prophet.',
  });

  return out;
}

/* Summary helper: e.g., "4 rak'ahs · 30 steps" */
export function getRakatCount(vakitId, bolumAd) {
  const v = VAKITLER.find((x) => x.id === vakitId) || VAKITLER[0];
  const b = v.bolumler.find((x) => x.ad === bolumAd) || v.bolumler[0];
  return b.rakat;
}

/* ================================================================
   STEP LISTS FOR SPECIAL PRAYERS
   ================================================================ */
const CUMA_STEPS = [
  { step: 1, title: 'Preparation & Adhan', desc: 'Perform ghusl or wudu, wear clean and neat clothes, and arrive early at the mosque. Begin the sunnah prayer once the Adhan is called.' },
  { step: 2, title: 'First Sunnah (4 Rak’ahs)', desc: 'Perform four rak’ahs of sunnah prayer just like the first sunnah of Dhuhr.' },
  { step: 3, title: 'The Sermon (Khutbah)', desc: 'Once the imam begins the khutbah, speaking, eating, praying, or distracting oneself is prohibited; listen attentively in silence. Delivering the khutbah is an obligation, and listening to it is wajib.' },
  { step: 4, title: 'Jumu’ah Fard (2 Rak’ahs)', desc: 'Follow the imam in congregation for two rak’ahs of Friday fard prayer, in which the imam recites aloud. Jumu’ah takes the place of Dhuhr.' },
  { step: 5, title: 'Final Sunnah (4 Rak’ahs)', desc: 'After the fard prayer, perform four rak’ahs of final sunnah.' },
  { step: 6, title: 'Zuhr al-Akhir & Time Sunnah (Optional)', desc: 'Some fiqh manuals mention praying an additional four rak’ahs of Zuhr al-Akhir and two rak’ahs of the time’s sunnah out of precaution (making 16 rak’ahs total). Diyanet guidelines treat 10 rak’ahs (4+2+4) as standard.' },
  { step: 7, title: 'Supplication (Dua)', desc: 'Make personal supplication after completing the prayers.' },
];

const BAYRAM_STEPS = [
  { step: 1, title: 'Intention', desc: '"I intend to pray the Eid prayer for the sake of Allah, following the present imam." It is performed in congregation behind an imam.' },
  { step: 2, title: 'Opening Takbir & Subhanaka', desc: 'Pronounce the opening takbir, clasp the hands, and recite Subhanaka.' },
  { step: 3, title: '1st Rak’ah: Three Additional Takbirs', desc: 'After Subhanaka, say "Allahu Akbar" three times. Raise the hands and leave them at your sides for the first two takbirs, then clasp them on the third.' },
  { step: 4, title: '1st Rak’ah: Recitation & Ruku', desc: 'The imam recites Al-Fatihah and an additional surah; complete ruku and two prostrations, then stand for the second rak’ah.' },
  { step: 5, title: '2nd Rak’ah: Recitation', desc: 'After Al-Fatihah and an additional surah are recited, pronounce three additional takbirs before bowing into ruku.' },
  { step: 6, title: '2nd Rak’ah: Additional Takbirs', desc: 'Raise the hands and leave them at your sides for the first three takbirs, then go into ruku on the fourth takbir. Complete ruku and two prostrations, then sit.' },
  { step: 7, title: 'Salam & Khutbah', desc: 'Recite At-Tahiyyat, salawat, and supplications, then conclude with Salam. Listen to the Eid sermon afterward.' },
];

const CENAZE_STEPS = [
  { step: 1, title: 'Intention & Standing in Rows', desc: '"I intend to pray the funeral prayer for the sake of Allah and to supplicate for this deceased person." The congregation stands in straight rows facing the Qiblah.' },
  { step: 2, title: '1st Takbir & Subhanaka', desc: 'Raise the hands to ear level, say "Allahu Akbar," and clasp them. Recite Subhanaka (including the phrase "wa jalla thana’uk").', duaIds: ['subhaneke'] },
  { step: 3, title: '2nd Takbir & Salawat', desc: 'Say "Allahu Akbar" without raising the hands. Recite Allahumma Salli and Allahumma Barik.', duaIds: ['salli', 'barik'] },
  { step: 4, title: '3rd Takbir & Funeral Supplication', desc: 'Say "Allahu Akbar" without raising the hands and recite the funeral supplication.', duaIds: ['cenaze_duasi'] },
  { step: 5, title: '4th Takbir & Salam', desc: 'Say "Allahu Akbar," release the hands to the sides, and give Salam first to the right and then to the left. There is no bowing or prostration in the funeral prayer.', duaIds: ['selam'] },
];

const TERAVIH_STEPS = [
  { step: 1, title: 'Time & Sequence', desc: 'Performed only on nights of Ramadan after the fard and final sunnah of Isha, and before Witr. Praying it in congregation is a communal sunnah (sunnah al-kifayah).' },
  { step: 2, title: 'Number of Rak’ahs', desc: 'Total of 20 rak’ahs, typically prayed in sets of two rak’ahs with 10 salams.' },
  { step: 3, title: 'Rest After Every Four Rak’ahs', desc: 'A brief pause (tarwihah) is taken after every four rak’ahs, during which the Tarawih tasbih and salawat are recited.' },
  { step: 4, title: 'Witr Prayer', desc: 'Following Tarawih, the Witr prayer is performed in congregation.' },
];

const SEHIV_STEPS = [
  { step: 1, title: 'Continue the Prayer Normally', desc: 'After the cause for forgetfulness occurs, continue praying until the final sitting.' },
  { step: 2, title: 'Recite Tashahhud', desc: 'In the final sitting, recite only At-Tahiyyat.', duaIds: ['tahiyyat'] },
  { step: 3, title: 'Salam to the Right', desc: 'Give Salam to the right side only.' },
  { step: 4, title: 'Two Prostrations', desc: 'Say "Allahu Akbar" and perform two prostrations with a brief sitting between them.' },
  { step: 5, title: 'Sit Again & Conclude', desc: 'Sit upright, recite At-Tahiyyat, Allahumma Salli, Allahumma Barik, and supplications, then conclude with Salam to both sides.', duaIds: ['tahiyyat', 'salli', 'barik', 'rabbena_atina'] },
];

const TILAVET_STEPS = [
  { step: 1, title: 'Preparation', desc: 'Be in a state of wudu and face the Qiblah. Perform the prostration promptly upon reciting or hearing a verse of prostration.' },
  { step: 2, title: 'Go into Prostration', desc: 'While standing, say "Allahu Akbar" without raising the hands and go straight into prostration.', duaIds: ['tekbir'] },
  { step: 3, title: 'Tasbih', desc: 'In prostration, recite "Subhana Rabbiyal-A’la" at least three times.', duaIds: ['secde_tesbih'] },
  { step: 4, title: 'Rise', desc: 'Say "Allahu Akbar" and rise back up. Neither Tashahhud nor Salam is recited.' },
];

/* ================================================================
   CATEGORIES OF PRAYER
   ================================================================ */
export const PRAYER_CATEGORIES = [
  {
    title: 'Obligatory (Fard) Prayers',
    description: 'The five daily prayers explicitly commanded by Allah as mandatory.',
    items: [
      {
        id: 'sabah',
        name: 'Fajr (Dawn) Prayer',
        rakats: '2 Sunnah + 2 Fard = 4 Rak’ahs',
        details: 'First pray 2 rak’ahs of sunnah (the most strongly emphasized sunnah prayer). Then recite the Iqamah and pray 2 rak’ahs of fard.',
        duas: 'Subhanaka, Al-Fatihah, an additional surah, At-Tahiyyat, Salli-Barik, and Rabbana supplications.',
        vakit: 'From true dawn (imsak / fajr sadiq) until sunrise.',
        quick: { vakitId: 'sabah' },
      },
      {
        id: 'ogle',
        name: 'Dhuhr (Noon) Prayer',
        rakats: '4 First Sunnah + 4 Fard + 2 Final Sunnah = 10 Rak’ahs',
        details: 'First pray 4 rak’ahs of sunnah, followed by 4 rak’ahs of fard, and conclude with 2 rak’ahs of final sunnah.',
        duas: 'In the 4-rak’ah fard, recite Al-Fatihah and an additional surah in rak’ahs 1 and 2, and only Al-Fatihah in rak’ahs 3 and 4. Recite only At-Tahiyyat in the first sitting, and At-Tahiyyat, Salli-Barik, and Rabbana supplications in the final sitting.',
        vakit: 'From just after solar noon (zawal) until the Asr time begins.',
        quick: { vakitId: 'ogle' },
      },
      {
        id: 'ikindi',
        name: 'Asr (Afternoon) Prayer',
        rakats: '4 Sunnah + 4 Fard = 8 Rak’ahs',
        details: 'First pray 4 rak’ahs of sunnah (ghayr mu’akkadah), followed by 4 rak’ahs of fard.',
        duas: 'In the ghayr mu’akkadah sunnah, also recite salawat in the first sitting and repeat Subhanaka at the start of the 3rd rak’ah. In the fard, recite only Al-Fatihah in rak’ahs 3 and 4.',
        vakit: 'From the end of Dhuhr time until sunset.',
        quick: { vakitId: 'ikindi' },
      },
      {
        id: 'aksam',
        name: 'Maghrib (Sunset) Prayer',
        rakats: '3 Fard + 2 Sunnah = 5 Rak’ahs',
        details: 'First pray 3 rak’ahs of fard, followed by 2 rak’ahs of sunnah. In the fard, sit after the 2nd rak’ah (reciting only At-Tahiyyat), recite only Al-Fatihah in the 3rd rak’ah, and then perform the final sitting.',
        duas: 'Al-Fatihah and an additional surah in rak’ahs 1 and 2; only Al-Fatihah in rak’ah 3. At-Tahiyyat, Salli-Barik, and Rabbana supplications in the final sitting.',
        vakit: 'From sunset until twilight disappears (the start of Isha time).',
        quick: { vakitId: 'aksam' },
      },
      {
        id: 'yatsi',
        name: 'Isha (Night) Prayer',
        rakats: '4 First Sunnah + 4 Fard + 2 Final Sunnah + 3 Witr = 13 Rak’ahs',
        details: 'Pray in order: 4 rak’ahs of sunnah (ghayr mu’akkadah), 4 rak’ahs of fard, 2 rak’ahs of final sunnah, and the 3-rak’ah wajib Witr prayer.',
        duas: 'In the 3rd rak’ah of Witr, after Al-Fatihah and an additional surah, pronounce a takbir and recite the Qunut supplications before ruku.',
        vakit: 'From the disappearance of twilight until true dawn (imsak).',
        quick: { vakitId: 'yatsi' },
      },
      {
        id: 'cuma',
        name: 'Jumu’ah (Friday) Prayer',
        rakats: '4 First Sunnah + 2 Fard + 4 Final Sunnah = 10 Rak’ahs',
        details: 'Performed on Fridays at Dhuhr time in congregation with a sermon (khutbah), taking the place of Dhuhr. Conditions: being male, a resident (not traveling), in good health, and having a valid congregation.',
        duas: 'Listen silently to the khutbah, then pray 2 rak’ahs of fard behind the imam, preceded and followed by 4 rak’ahs of sunnah.',
        vakit: 'Dhuhr time on Fridays.',
        steps: CUMA_STEPS,
        stepsTitle: 'Jumu’ah Prayer',
        audiences: ['erkek'],
      },
      {
        id: 'cuma_kadin',
        name: 'Jumu’ah Prayer (For Women)',
        rakats: '2 Fard + 4 First Sunnah + 4 Final Sunnah',
        details: 'Jumu’ah prayer is not obligatory upon women. If they wish, they may listen to the khutbah and pray in congregation or pray Dhuhr individually; participating in Jumu’ah suffices in place of that day’s Dhuhr.',
        duas: 'Listen silently to the khutbah; recite Al-Fatihah and an additional surah in prayer, and At-Tahiyyat, Salli-Barik, and Rabbana supplications in the sittings.',
        vakit: 'Dhuhr time on Fridays.',
        steps: CUMA_STEPS,
        stepsTitle: 'Jumu’ah Prayer (For Women)',
        audiences: ['kadin'],
      },
      {
        id: 'cuma_cocuk',
        name: 'Friday Prayer for Children',
        rakats: 'Like Dhuhr prayer',
        details: 'Jumu’ah prayer is not obligatory upon children. When attending the mosque with family, listen quietly to the khutbah and follow the congregation.',
        duas: 'Recite Al-Fatihah, a short surah, At-Tahiyyat, and salawat supplications.',
        vakit: 'Dhuhr time on Fridays.',
        audiences: ['cocuk'],
      },
    ],
  },
  {
    title: 'Wajib & Special Prayers',
    description: 'Prayers that are necessary (wajib) or performed on special occasions.',
    items: [
      {
        id: 'vitir',
        name: 'Witr Prayer',
        rakats: '3 Rak’ahs (Wajib)',
        details: 'A 3-rak’ah wajib prayer performed after Isha. Sit after the 2nd rak’ah to recite only At-Tahiyyat; in the 3rd rak’ah, after Al-Fatihah and an additional surah, pronounce a takbir and recite the Qunut supplications before ruku.',
        duas: 'Qunut supplications (Allahumma inna nasta’inuka... and Allahumma iyyaka na’budu...).',
        vakit: 'After Isha prayer until true dawn (imsak).',
        quick: { vakitId: 'yatsi', bolum: 'Vitir' },
      },
      {
        id: 'bayram',
        name: 'Eid Prayer',
        rakats: '2 Rak’ahs (Wajib)',
        details: 'A 2-rak’ah wajib prayer performed in congregation on the first morning of Eid al-Fitr and Eid al-Adha. The khutbah is delivered after the prayer.',
        duas: 'In the Hanafi school, three additional (zawa’id) takbirs are pronounced in each rak’ah (3+3).',
        vakit: 'From roughly 45 minutes after sunrise on Eid day until solar noon (zawal).',
        steps: BAYRAM_STEPS,
        stepsTitle: 'Eid Prayer',
      },
      {
        id: 'cenaze',
        name: 'Funeral Prayer (Salat al-Janazah)',
        rakats: 'No ruku or sujud',
        details: 'A communal obligation (fard al-kifayah) performed standing in congregation for a deceased Muslim, consisting of four takbirs.',
        duas: 'Recite Subhanaka after the 1st takbir, Salli-Barik after the 2nd, the funeral supplication after the 3rd, and conclude with Salam after the 4th.',
        vakit: 'After death and before burial (may also be prayed during disliked time windows).',
        steps: CENAZE_STEPS,
        stepsTitle: 'Funeral Prayer',
      },
      {
        id: 'teravih',
        name: 'Tarawih Prayer',
        rakats: '20 Rak’ahs (Sunnah)',
        details: 'Performed on Ramadan nights after the fard and final sunnah of Isha and before Witr, prayed in sets of 2 rak’ahs with a brief pause every 4 rak’ahs.',
        duas: 'The Tarawih tasbih is recited during the intervals.',
        vakit: 'On Ramadan nights after Isha until imsak.',
        steps: TERAVIH_STEPS,
        stepsTitle: 'Tarawih Prayer',
      },
    ],
  },
  {
    title: 'Voluntary (Nafl) Prayers',
    description: 'Optional prayers performed beyond fard and wajib to seek extra reward and closeness to Allah.',
    items: [
      {
        id: 'teheccud',
        name: 'Tahajjud (Night Vigil) Prayer',
        rakats: '2 to 12 Rak’ahs',
        details: 'A voluntary prayer performed after waking up from sleep during the night, counted among the most virtuous optional acts of worship.',
        duas: 'Recommended to be prayed in sets of two rak’ahs.',
        vakit: 'After waking from sleep following Isha, until true dawn (imsak).',
      },
      {
        id: 'duha',
        name: 'Duha (Forenoon) Prayer',
        rakats: '2, 4, 8, or 12 Rak’ahs',
        details: 'Performed after the sun has risen well above the horizon (post-Ishraq) until just before solar noon (zawal).',
        duas: 'One of the most rewarding voluntary daytime prayers.',
        vakit: 'From roughly 45 minutes after sunrise until shortly before Dhuhr.',
      },
      {
        id: 'tahiyye',
        name: 'Tahiyyat al-Masjid (Greeting the Mosque)',
        rakats: '2 Rak’ahs',
        details: 'A 2-rak’ah voluntary prayer performed upon entering a mosque before sitting down. Performing an obligatory or regular sunnah prayer upon entering fulfills this as well.',
        duas: 'Prayed like a standard 2-rak’ah nafl prayer.',
        vakit: 'Upon entering a mosque (outside disliked prayer times).',
      },
      {
        id: 'istihare',
        name: 'Istikharah Prayer (Seeking Guidance)',
        rakats: '2 Rak’ahs',
        details: 'A 2-rak’ah voluntary prayer performed when seeking Allah’s guidance in an important decision, followed by the Istikharah supplication.',
        duas: 'Recite the Istikharah supplication taught by the Prophet (peace be upon him) after finishing the prayer.',
        vakit: 'Any time outside disliked prayer windows.',
      },
      {
        id: 'hacet',
        name: 'Salat al-Hajah (Prayer of Need)',
        rakats: '2 or 4 Rak’ahs',
        details: 'Performed when seeking Allah’s help and relief for a lawful need or aspiration.',
        duas: 'Offer personal supplication for your need after completing the prayer.',
        vakit: 'Any time outside disliked prayer windows.',
      },
      {
        id: 'tesbih',
        name: 'Salat at-Tasbih',
        rakats: '4 Rak’ahs',
        details: 'A special 4-rak’ah voluntary prayer in which "Subhanallahi wal-hamdulillahi wa la ilaha illallahu wallahu akbar" is recited 300 times in total (75 times per rak’ah).',
        duas: 'Recite the tasbih 15 times after Subhanaka, 10 after recitation, 10 in ruku, 10 in qawmah, 10 in each sujud, and 10 between the two prostrations.',
        vakit: 'Any time outside disliked prayer windows.',
      },
      {
        id: 'evvabin',
        name: 'Awwabin Prayer',
        rakats: '6 Rak’ahs',
        details: 'A voluntary prayer performed after the sunnah of Maghrib, meaning "the prayer of those who constantly turn to Allah in repentance."',
        duas: 'Prayed in sets of two rak’ahs.',
        vakit: 'After Maghrib prayer until the start of Isha time.',
      },
    ],
  },
  {
    title: 'Missed Prayers, Travel & Congregation',
    description: 'Rules for making up missed prayers (qada), traveling, and praying in congregation.',
    items: [
      {
        id: 'kaza',
        name: 'Make-Up (Qada) Prayers',
        rakats: 'Missed fard and wajib prayers',
        details: 'A missed prayer is made up as soon as remembered rather than waiting for the next day’s corresponding time. Specify the prayer in your intention: "I intend to make up the earliest missed Dhuhr fard prayer for the sake of Allah." Sunnah prayers are not made up (except Fajr sunnah if missed together with Fajr fard and made up before zawal).',
        duas: 'Performed identically to the original prayer, differing only in intention. Recite the Iqamah before making up a fard prayer.',
        vakit: 'Any time outside the three disliked prayer windows.',
      },
      {
        id: 'sefer',
        name: 'Traveler’s Prayer (Safar / Qasr)',
        rakats: '4-rak’ah fard prayers are shortened to 2 rak’ahs',
        details: 'Someone who leaves their town/city intending to travel roughly 90 km (56 miles) or more becomes a traveler (musafir). They shorten the fard of Dhuhr, Asr, and Isha to 2 rak’ahs, while Fajr, Maghrib, and Witr remain unchanged. Sunnah prayers may be omitted if pressed for time, though emphasized ones are encouraged when settled.',
        duas: 'If a traveler prays behind a resident imam, they complete the full 4 rak’ahs with the imam.',
        vakit: 'Traveler status begins upon leaving one’s hometown limits and ends upon returning, or upon intending to stay in one destination for 15 days or more.',
      },
      {
        id: 'cemaat',
        name: 'Congregational Prayer & Following the Imam',
        rakats: '27 times greater reward in congregation',
        details: 'When forming intention, include "I follow the present imam." Never precede the imam in bowing or prostration; follow his movements closely. When the imam recites aloud or silently, the congregation listens quietly without reciting Al-Fatihah or a surah (Hanafi).',
        duas: 'The congregation remains silent during the imam’s Qur’anic recitation, while still reciting tasbih, At-Tahiyyat, and supplications.',
        vakit: 'All daily obligatory prayers.',
      },
      {
        id: 'mesbuk',
        name: 'Joining Late (Masbuq)',
        rakats: 'Complete missed rak’ahs independently after the imam finishes',
        details: 'A latecomer (masbuq) joins the imam immediately. Once the imam concludes with both Salams, stand up without saying Salam and complete the missed rak’ahs. Your first missed rak’ah counts as your 1st rak’ah (reciting Al-Fatihah and an additional surah). Catching the imam in ruku counts as catching that rak’ah.',
        duas: 'Follow the imam in the rak’ahs caught with him; when he gives Salam, say "Allahu Akbar" to stand and complete your remaining rak’ahs.',
        vakit: 'Any prayer performed in congregation.',
      },
    ],
  },
];

/* ================================================================
   FIQH CORNER
   ================================================================ */
export const FIKIH_TOPICS = [
  {
    id: 'sehiv',
    title: 'Prostration of Forgetfulness (Sajdah as-Sahw)',
    icon: 'repeat-outline',
    body: 'Anyone who inadvertently omits or delays a wajib act in prayer rectifies the omission by performing two prostrations at the end of the prayer.',
    bullets: [
      { label: 'When Required', desc: 'Forgetting Al-Fatihah or an additional surah, missing the first sitting, forgetting Qunut in Witr, or delaying a pillar or wajib (such as reciting another surah before Al-Fatihah).' },
      { label: 'When Performed', desc: 'In the final sitting after reciting At-Tahiyyat, give Salam to the right side only and perform two prostrations.' },
      { label: 'Afterward', desc: 'Sit back up, recite At-Tahiyyat, Salli-Barik, and supplications, then conclude with Salam to both sides.' },
      { label: 'When Not Enough', desc: 'If an obligatory pillar (fard)—such as a prostration—is missed, Sajdah as-Sahw does not suffice; it must be made up immediately if possible, or the prayer must be repeated.' },
    ],
    steps: SEHIV_STEPS,
    stepsTitle: 'Prostration of Forgetfulness',
  },
  {
    id: 'tilavet',
    title: 'Prostration of Recitation (Sajdah at-Tilawah)',
    icon: 'arrow-down-circle-outline',
    body: 'There are 14 verses of prostration in the Qur’an. Reciting or hearing any of them makes performing Sajdah at-Tilawah wajib (Hanafi).',
    bullets: [
      { label: 'Verses of Prostration', desc: 'Al-A’raf 206, Ar-Ra’d 15, An-Nahl 50, Al-Isra 109, Maryam 58, Al-Hajj 18, Al-Furqan 60, An-Naml 26, As-Sajdah 15, Sad 24, Fussilat 38, An-Najm 62, Al-Inshiqaq 21, Al-Alaq 19.' },
      { label: 'How to Perform', desc: 'With wudu and facing the Qiblah, say "Allahu Akbar" without raising the hands, go into prostration, say "Subhana Rabbiyal-A’la" three times, and rise saying "Allahu Akbar." There is no Tashahhud or Salam.' },
      { label: 'During Prayer', desc: 'If recited during prayer, immediately bow or prostrate to fulfill it within the prayer.' },
    ],
    steps: TILAVET_STEPS,
    stepsTitle: 'Prostration of Recitation',
  },
  {
    id: 'kerahet',
    title: 'Disliked Prayer Times (Karahah)',
    icon: 'time-outline',
    body: 'Performing voluntary (nafl) or make-up (qada) prayers is prohibited/disliked during three specific windows, with exceptions such as that very day’s Asr fard and funeral prayers.',
    bullets: [
      { label: 'At Sunrise', desc: 'From the moment the sun begins to rise until it has risen roughly a spear’s length above the horizon (~45 minutes).' },
      { label: 'At Solar Noon (Zawal)', desc: 'The brief period right before the sun passes its zenith (the start of Dhuhr time).' },
      { label: 'At Sunset', desc: 'From when the sun turns pale and can be looked at without glare until it sets completely (that day’s Asr fard may still be prayed during this window).' },
      { label: 'Additional Restrictions', desc: 'Voluntary prayers are also disliked after Fajr fard until sunrise finishes, and after Asr fard until sunset.' },
      { label: 'Note', desc: 'Exact minutes vary by location and season; always rely on the app’s calculated prayer timetable.' },
    ],
  },
  {
    id: 'kadin_ozur',
    title: 'Rulings Specific to Women',
    icon: 'female-outline',
    body: 'During menstruation (hayd) and postpartum bleeding (nifas), prayer is not performed; once bleeding ends, ghusl is performed. Missed prayers from these periods are not made up.',
    bullets: [
      { label: 'Menstruation (Hayd)', desc: 'Neither prayer nor fasting is observed during menstruation; perform ghusl upon purification.' },
      { label: 'Postpartum Bleeding (Nifas)', desc: 'The same ruling applies during postnatal bleeding, which lasts up to a maximum of 40 days according to the majority of scholars.' },
      { label: 'Jumu’ah', desc: 'Friday prayer is not obligatory upon women; they pray Dhuhr at its appointed time.' },
    ],
    audiences: ['kadin'],
  },
  {
    id: 'cocuk_alistirma',
    title: 'Introducing Children to Prayer',
    icon: 'happy-outline',
    body: 'Children are gently introduced to prayer at age seven and encouraged to observe it regularly at age ten. Starting with small steps builds a lasting habit.',
    bullets: [
      { label: 'Age 7', desc: 'Introduce them gradually to intention, takbir, basic postures, and short surahs.' },
      { label: 'Age 10', desc: 'Encourage consistent prayer through warmth, praise, and setting a good example.' },
      { label: 'Keep It Simple', desc: 'Start with 2-rak’ah prayers and demonstrate each posture slowly and clearly.' },
    ],
    audiences: ['cocuk'],
  },
  {
    id: 'erkek_cemaat',
    title: 'Congregational Prayer for Men',
    icon: 'people-outline',
    body: 'Praying the five daily obligatory prayers in congregation is an emphasized sunnah (sunnah mu’akkadah) for men. Joining the rows in the mosque and following the imam carries great merit.',
    bullets: [
      { label: 'Straightening Rows', desc: 'Fill the front rows first, keep lines straight, and align shoulders evenly.' },
      { label: 'Intention', desc: 'Include "I follow the present imam" in your intention.' },
      { label: 'Iqamah', desc: 'The Iqamah is recited before commencing an obligatory prayer in congregation.' },
    ],
    audiences: ['erkek'],
  },
];

export const FAQ = [
  { id: 'faq_gulme', title: 'Does laughing during prayer break my wudu?', body: 'Laughing aloud (audible to those nearby) during a prayer with ruku and sujud invalidates both the prayer and wudu. Chuckling audible only to oneself invalidates the prayer but not wudu. Smiling silently invalidates neither. In a funeral prayer or prostration of recitation, laughing aloud invalidates only the prayer.' },
  { id: 'faq_rekat', title: 'What if I lose count of which rak’ah I am in?', body: 'If this doubt happens for the very first time in your life, end the prayer and restart it. If doubts happen frequently, act upon your strongest conviction; if neither side outweighs the other, build upon the lower number you are certain of and perform Sajdah as-Sahw at the end.' },
  { id: 'faq_oje', title: 'Do nail polish and waterproof makeup prevent wudu?', body: 'Anything that forms a waterproof barrier preventing water from reaching the skin or nails (such as conventional nail polish, waterproof cosmetics, paint, or glue) invalidates wudu and ghusl. Henna and breathable/water-permeable products do not block water.' },
  { id: 'faq_kan', title: 'Does bleeding break my wudu?', body: 'If blood or pus exits the skin and flows beyond the wound site, it breaks wudu. If it merely appears at the surface without flowing (such as slight gum bleeding or a pinpoint drop on a minor cut), wudu remains valid.' },
  { id: 'faq_hamam', title: 'Where is it improper to pray?', body: 'Prayer should not be performed in bathrooms, restrooms, or impure places, nor where facing the Qiblah is impossible. Pray on a clean surface, prayer rug, or clean cloth. Keeping a phone in your pocket is permissible as long as it is silenced and causes no distraction.' },
  { id: 'faq_hastalik', title: 'How do I pray if I cannot stand?', body: 'If unable to stand in an obligatory prayer, pray seated; if unable to sit, pray lying down using head gestures for bowing and prostration, inclining the head slightly lower for prostration than for bowing.' },
  { id: 'faq_kadin_adet', title: 'Prayer during menstruation and postpartum bleeding?', body: 'Prayer is not performed during menstruation (hayd) or postpartum bleeding (nifas), nor are those prayers made up afterward. Perform ghusl once bleeding ends and resume praying.', audiences: ['kadin'] },
  { id: 'faq_ezan', title: 'What should I do when the Adhan is called?', body: 'Listen attentively in silence and softly repeat the phrases spoken by the mu’adhdhin, followed by the post-Adhan supplication.' },

  /* Audience-specific questions */
  { id: 'faq_erkek_cuma', title: 'Who is obligated to attend Jumu’ah prayer?', body: 'Jumu’ah prayer is obligatory upon sane, adult, free, resident (non-traveling), and healthy men. It is not obligatory upon women, travelers, or the ill, though they may attend if they wish.', audiences: ['erkek'] },
  { id: 'faq_erkek_cemaat', title: 'What is the ruling on congregational prayer for men?', body: 'Praying the daily obligatory prayers in congregation is an emphasized sunnah (sunnah mu’akkadah) for men and is strongly encouraged whenever possible.', audiences: ['erkek'] },
  { id: 'faq_kadin_cuma', title: 'Can women pray Jumu’ah prayer?', body: 'Jumu’ah prayer is not obligatory upon women. If they wish, they may attend in a suitable area of the mosque or pray Dhuhr at home.', audiences: ['kadin'] },
  { id: 'faq_kadin_ozur', title: 'How is prayer performed during a chronic excuse?', body: 'No prayer is performed during menstruation or postpartum bleeding. For other continuous medical discharges, a fresh wudu is made at the start of each prayer time; if unable to stand, one may pray seated.', audiences: ['kadin'] },
  { id: 'faq_cocuk_yas', title: 'When do children start learning to pray?', body: 'Children are gently introduced to prayer at age seven and encouraged to observe it regularly at age ten. Beginning with intention, takbir, and short surahs makes learning easy.', audiences: ['cocuk'] },
  { id: 'faq_cocuk_kisa', title: 'What if a child does not know any short surahs yet?', body: 'Until they memorize Al-Fatihah, they can recite "Subhanakallahumma wa bihamdik" or any remembrance they know. What matters most is building the habit step by step.', audiences: ['cocuk'] },
];

/* ================================================================
   ACTIONS THAT INVALIDATE PRAYER
   ================================================================ */
export const BREAKING_REASONS = [
  { title: 'Speaking', desc: 'Uttering even a single word, whether intentionally or unintentionally, invalidates the prayer.' },
  { title: 'Eating or Drinking', desc: 'Consuming any food or drink during prayer.' },
  { title: 'Laughing Aloud', desc: 'Laughing loud enough for someone nearby to hear invalidates both the prayer and wudu; a silent smile does not.' },
  { title: 'Turning the Chest Away from the Qiblah', desc: 'Turning the torso away from the direction of the Qiblah without a valid excuse.' },
  { title: 'Losing Wudu', desc: 'Any event occurring during prayer that nullifies wudu.' },
  { title: 'Uncovering the Awrah', desc: 'Exposure of a required body area that is not covered back immediately.' },
  { title: 'Excessive External Movement (Amal Kathir)', desc: 'Performing actions unrelated to prayer or making consecutive large movements.' },
  { title: 'Finding Water (During Tayammum)', desc: 'Becoming able to access water while praying with tayammum.' },
  { title: 'Sunrise (During Fajr)', desc: 'The sun rising before completing Fajr prayer. (Sunset during Asr does not invalidate that day’s Asr, though delaying until sunset is makruh.)' },
  { title: 'Expiration of Time (Jumu’ah / Eid)', desc: 'Dhuhr time ending before Jumu’ah is completed, or solar noon (zawal) arriving during Eid prayer.' },
];

/* ================================================================
   AUDIENCE CONTENT FILTER
   ----------------------------------------------------------------
   Items tagged with `audiences` appear only on matching views.
   The 'yetiskin' tag applies to both male ('erkek') and female ('kadin') views.
   Untagged items are shared across all views.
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
