// src/data/tesbihatEn.js
//
// Types of Tasbihat by prayer time.
// Each type includes its own steps and its own counter memory.

export const STORAGE_PREFIX = 'nida-tesbihat-v3';
const KEY = (id) => `${STORAGE_PREFIX}:${id}`;

/* ================================================================
   COMMON STEP TEMPLATES
   ================================================================ */

const istigfarStep = {
  id: 1,
  type: 'info',
  title: 'Istighfar and Supplication of Peace',
  subtitle: 'When beginning Tasbihat after prayer',
  text:
    '3 times:\n"Astaghfirullaha\'l-\'Azim wa atubu ilayh"\n\n' +
    'Followed by:\n"Allahumma Antas-Salamu wa minkas-salam, ' +
    'tabarakta ya Dhal-Jalali wal-Ikram."',
};

const ayetelKursiStep = {
  id: 2,
  type: 'sure',
  title: 'Ayat al-Kursi',
  subtitle: 'Surah Al-Baqarah, Verse 255',
  source: 'Al-Baqarah 255',
  arabic:
    'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ ' +
    'لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ ' +
    'لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ ' +
    'مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ ' +
    'يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ ' +
    'وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ ' +
    'وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ ' +
    'وَلَا يَئُودُهُ حِفْظُهُمَا ۚ ' +
    'وَهُوَ الْعَلِيُّ الْعَظِيمُ',
  latin:
    'Allahu la ilaha illa Huwal-Hayyul-Qayyum. ' +
    'La ta\'khudhuhu sinatun wa la nawm. ' +
    'Lahu ma fis-samawati wa ma fil-ard. ' +
    'Man dhal-ladhi yashfa\'u \'indahu illa bi-idhnih. ' +
    'Ya\'lamu ma bayna aydihim wa ma khalfahum. ' +
    'Wa la yuhituna bi-shay\'in min \'ilmihi illa bima sha\'. ' +
    'Wasi\'a Kursiyyuhus-samawati wal-ard. ' +
    'Wa la ya\'uduhu hifzhuhuma. ' +
    'Wa Huwal-\'Aliyyul-\'Azim.',
  meaning:
    'Allah! There is no deity worthy of worship except Him, the Ever-Living, ' +
    'the Sustainer of all existence. Neither drowsiness overtakes Him nor ' +
    'sleep. To Him belongs whatever is in the heavens and whatever is on ' +
    'the earth. Who is it that can intercede with Him except by His ' +
    'permission? He knows what is before them and what will be after them, ' +
    'and they encompass not a thing of His knowledge except for what He ' +
    'wills. His Kursi extends over the heavens and the earth, and their ' +
    'preservation tires Him not. And He is the Most High, the Most Great.',
};

const ihlasStep = {
  id: 3,
  type: 'sure',
  title: 'Surah Al-Ikhlas',
  subtitle: 'The essence of monotheism (Tawhid), 4 verses',
  source: 'Al-Ikhlas 1-4',
  arabic:
    'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ ' +
    'لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
  latin:
    'Qul Huwallahu Ahad. Allahus-Samad. ' +
    'Lam yalid wa lam yulad. Wa lam yakun lahu kufuwan ahad.',
  meaning:
    'Say: "He is Allah, the One and Only. Allah, the Eternal Refuge (upon ' +
    'whom all depend, while He depends on none). He neither begets nor is ' +
    'born, nor is there to Him any equivalent."',
};

const felakStep = {
  id: 4,
  type: 'sure',
  title: 'Surah Al-Falaq',
  subtitle: 'Seeking refuge in the Lord of daybreak, 5 verses',
  source: 'Al-Falaq 1-5',
  arabic:
    'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ ' +
    'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ ' +
    'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ ' +
    'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
  latin:
    'Qul a\'udhu bi-Rabbil-falaq. Min sharri ma khalaq. ' +
    'Wa min sharri ghasiqin idha waqab. ' +
    'Wa min sharrin-naffathati fil-\'uqad. ' +
    'Wa min sharri hasidin idha hasad.',
  meaning:
    'Say: "I seek refuge in the Lord of daybreak, from the evil of that ' +
    'which He created, and from the evil of darkness when it settles, and ' +
    'from the evil of the blowers in knots, and from the evil of an envier ' +
    'when he envies."',
};

const nasStep = {
  id: 5,
  type: 'sure',
  title: 'Surah An-Nas',
  subtitle: 'Seeking refuge in the Lord of mankind, 6 verses',
  source: 'An-Nas 1-6',
  arabic:
    'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ ' +
    'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ ' +
    'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ ' +
    'مِنَ الْجِنَّةِ وَالنَّاسِ',
  latin:
    'Qul a\'udhu bi-Rabbin-nas. Malikin-nas. Ilahin-nas. ' +
    'Min sharril-waswasil-khannas. ' +
    'Alladhi yuwaswisu fi sudurin-nas. ' +
    'Minal-jinnati wan-nas.',
  meaning:
    'Say: "I seek refuge in the Lord of mankind, the Sovereign of mankind, ' +
    'the God of mankind, from the evil of the retreating whisperer who ' +
    'whispers into the breasts of mankind—from among the jinn and mankind."',
};

const subhanallahCounter = {
  id: 6,
  type: 'counter',
  title: 'Subhanallah',
  subtitle: 'Dhikr of glorification',
  arabic: 'سُبْحَانَ اللّٰه',
  target: 33,
};

const elhamdulillahCounter = {
  id: 7,
  type: 'counter',
  title: 'Alhamdulillah',
  subtitle: 'Dhikr of gratitude',
  arabic: 'اَلْحَمْدُ لِلّٰه',
  target: 33,
};

const allahuEkberCounter = {
  id: 8,
  type: 'counter',
  title: 'Allahu Akbar',
  subtitle: 'Dhikr of magnification',
  arabic: 'اَللّٰهُ أَكْبَر',
  target: 33,
};

const tevhidStep = {
  id: 9,
  type: 'info',
  title: 'Supplication of Tawhid',
  subtitle: 'Completion of Tasbihat',
  text:
    '"La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa ' +
    'lahul-hamdu wa Huwa \'ala kulli shay\'in Qadir."',
};

const tesbihatDuaStep = {
  id: 10,
  type: 'info',
  title: 'Tasbihat Supplication',
  subtitle: 'Raising hands in supplication',
  text:
    'Following all of these remembrances, hands are raised in supplication ' +
    'for the Ummah of Prophet Muhammad (PBUH), for the forgiveness of sins, ' +
    'and for goodness in this world and the Hereafter.',
};

/* ================================================================
   PRAYER-TIME DHIKR SET GENERATOR
   ================================================================ */
const makeVakitSteps = ({ vakitName, extraZikir }) => {
  const base = [
    { ...istigfarStep, id: 1 },
    { ...ayetelKursiStep, id: 2 },
    { ...ihlasStep, id: 3 },
    { ...felakStep, id: 4 },
    { ...nasStep, id: 5 },
    { ...subhanallahCounter, id: 6 },
    { ...elhamdulillahCounter, id: 7 },
    { ...allahuEkberCounter, id: 8 },
  ];

  if (extraZikir) {
    base.push({
      id: 9,
      type: 'counter',
      title: extraZikir.title,
      subtitle: `${vakitName} dhikr`,
      arabic: extraZikir.arabic,
      target: extraZikir.target,
    });
  }

  base.push(
    { ...tevhidStep, id: 10 },
    { ...tesbihatDuaStep, id: 11 },
  );

  return base;
};

/* ================================================================
   TASBIHAT TYPES
   ================================================================ */

export const TESBIHAT_TYPES = [
  /* ---------- GENERAL PRAYER TASBIHAT ---------- */
  {
    id: 'genel',
    name: 'Prayer Tasbihat',
    shortName: 'Prayer',
    description: 'General Tasbihat recited after every daily prayer',
    icon: 'moon-outline',
    color: '#10B981',
    vakitIds: null, // suitable for all prayer times
    steps: [
      { ...istigfarStep, id: 1 },
      { ...ayetelKursiStep, id: 2 },
      { ...ihlasStep, id: 3 },
      { ...felakStep, id: 4 },
      { ...nasStep, id: 5 },
      { ...subhanallahCounter, id: 6 },
      { ...elhamdulillahCounter, id: 7 },
      { ...allahuEkberCounter, id: 8 },
      { ...tevhidStep, id: 9 },
      { ...tesbihatDuaStep, id: 10 },
    ],
  },

  /* ---------- FAJR (AFTER DAWN / MORNING PRAYER) ---------- */
  {
    id: 'sabah',
    name: 'Fajr Tasbihat',
    shortName: 'Fajr',
    description: 'After Fajr prayer — preparation for sunrise',
    icon: 'sunny-outline',
    color: '#F59E0B',
    vakitIds: ['imsak', 'sunrise', 'sabah'],
    steps: makeVakitSteps({
      vakitName: 'Fajr',
      extraZikir: {
        title: 'Ya Hayyu Ya Qayyum',
        arabic: 'يَا حَيُّ يَا قَيُّومُ',
        target: 33,
      },
    }),
  },

  /* ---------- DHUHR ---------- */
  {
    id: 'ogle',
    name: 'Dhuhr Tasbihat',
    shortName: 'Dhuhr',
    description: 'After Dhuhr prayer — midday remembrance',
    icon: 'partly-sunny-outline',
    color: '#3B82F6',
    vakitIds: ['dhuhr', 'ogle'],
    steps: makeVakitSteps({
      vakitName: 'Dhuhr',
      extraZikir: {
        title: 'Ya Latif',
        arabic: 'يَا لَطِيفُ',
        target: 33,
      },
    }),
  },

  /* ---------- ASR ---------- */
  {
    id: 'ikindi',
    name: 'Asr Tasbihat',
    shortName: 'Asr',
    description: 'After Asr prayer — afternoon remembrance',
    icon: 'cloud-outline',
    color: '#8B5CF6',
    vakitIds: ['asr', 'ikindi'],
    steps: makeVakitSteps({
      vakitName: 'Asr',
      extraZikir: {
        title: 'Ya Ghaffar',
        arabic: 'يَا غَفَّارُ',
        target: 33,
      },
    }),
  },

  /* ---------- MAGHRIB ---------- */
  {
    id: 'aksam',
    name: 'Maghrib Tasbihat',
    shortName: 'Maghrib',
    description: 'After Maghrib prayer — sunset remembrance',
    icon: 'cloudy-outline',
    color: '#D8C17B',
    vakitIds: ['maghrib', 'aksam'],
    steps: makeVakitSteps({
      vakitName: 'Maghrib',
      extraZikir: {
        title: 'Ya Sattar',
        arabic: 'يَا سَتَّارُ',
        target: 33,
      },
    }),
  },

  /* ---------- ISHA ---------- */
  {
    id: 'yatsi',
    name: 'Isha Tasbihat',
    shortName: 'Isha',
    description: 'After Isha prayer — night remembrance',
    icon: 'moon-outline',
    color: '#1E3A5F',
    vakitIds: ['isha', 'yatsi'],
    steps: makeVakitSteps({
      vakitName: 'Isha',
      extraZikir: {
        title: 'Ya Wahid',
        arabic: 'يَا وَاحِدُ',
        target: 33,
      },
    }),
  },

  /* ---------- BEFORE SLEEP ---------- */
  {
    id: 'uyku',
    name: 'Before Sleep',
    shortName: 'Sleep',
    description: 'Short surahs and supplications recited before sleeping',
    icon: 'bed-outline',
    color: '#6366F1',
    vakitIds: null,
    steps: [
      { ...ayetelKursiStep, id: 1 },
      { ...ihlasStep, id: 2 },
      { ...felakStep, id: 3 },
      { ...nasStep, id: 4 },
      {
        id: 5,
        type: 'info',
        title: 'Bedtime Supplication',
        subtitle: 'Recited before going to sleep',
        text:
          '"Bismikallahumma amutu wa ahya" —\n' +
          '"O Allah! In Your name I die (sleep) and I live (wake)."\n\n' +
          'Then lie on your right side, keeping Allah as your final thought.',
      },
    ],
  },

  /* ---------- UPON WAKING ---------- */
  {
    id: 'sabah-kalkis',
    name: 'Upon Waking',
    shortName: 'Waking',
    description: 'Supplications of gratitude and awakening upon rising',
    icon: 'sunny-outline',
    color: '#F59E0B',
    vakitIds: null,
    steps: [
      {
        id: 1,
        type: 'info',
        title: 'Waking Supplication',
        subtitle: 'Recited upon opening the eyes',
        text:
          '"Alhamdulillahil-ladhi ahyana ba\'da ma amatana wa ilayhin-nushur."\n\n' +
          '"All praise is due to Allah who gave us life after causing us to die (sleep), and unto Him is the resurrection."',
      },
      {
        id: 2,
        type: 'counter',
        title: 'Astaghfirullah',
        subtitle: 'First istighfar of the day',
        arabic: 'أَسْتَغْفِرُ اللّٰه',
        target: 10,
      },
      {
        id: 3,
        type: 'counter',
        title: 'Alhamdulillah',
        subtitle: 'Dhikr of gratitude',
        arabic: 'اَلْحَمْدُ لِلّٰه',
        target: 10,
      },
      {
        id: 4,
        type: 'counter',
        title: 'Allahu Akbar',
        subtitle: 'Takbir',
        arabic: 'اَللّٰهُ أَكْبَر',
        target: 10,
      },
      {
        id: 5,
        type: 'info',
        title: 'Morning Supplication',
        subtitle: 'For blessings throughout the day',
        text:
          '"Allahumma bika asbahna wa bika amsayna wa bika nahya wa bika namutu wa ilaykan-nushur."\n\n' +
          '"O Allah! By Your grace we reach the morning, by Your grace we reach the evening, by Your grace we live, by Your grace we die, and unto You is the resurrection."',
      },
    ],
  },
];

/* ================================================================
   HELPERS
   ================================================================ */

export const getTesbihatTypeById = (id) =>
  TESBIHAT_TYPES.find((t) => t.id === id) ?? TESBIHAT_TYPES[0];

export const getStorageKey = (typeId) => KEY(typeId);

export const getRecitationOrder = (typeId) => {
  const type = getTesbihatTypeById(typeId);
  return type.steps.map((s, i) => ({
    idx: i,
    id: s.id,
    title: s.title,
    type: s.type,
    short:
      s.type === 'counter'
        ? `${s.target} times`
        : s.type === 'sure'
          ? s.source || 'Surah'
          : 'Dua / Dhikr',
  }));
};

export const getTotalZikirCount = (typeId) => {
  const type = getTesbihatTypeById(typeId);
  return type.steps
    .filter((s) => s.type === 'counter')
    .reduce((sum, s) => sum + (s.target || 0), 0);
};

/**
 * Finds the recommended Tasbihat type based on the current prayer time.
 * - Determines imsak / fajr / dhuhr / asr / maghrib / isha window by hour
 * - Returns the corresponding type ID
 */
export const getRecommendedTypeId = (date = new Date()) => {
  const h = date.getHours();
  if (h >= 4 && h < 7) return 'sabah';       // imsak/fajr
  if (h >= 7 && h < 12) return 'genel';      // daytime
  if (h >= 12 && h < 15) return 'ogle';      // dhuhr
  if (h >= 15 && h < 18) return 'ikindi';    // asr
  if (h >= 18 && h < 20) return 'aksam';     // maghrib
  return 'yatsi';                             // isha / night
};
