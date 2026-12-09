// src/data/ReligiousKnowledgeData.js
// Temel Dini Bilgiler - genisletilmis kutuphane.
// Toplam: 26 konu, ~243 madde.
// Ingilizce alanlar (*En) arayuzde dil Ingilizce secildiginde kullanilir.

export const TOPICS = {
  "32-farz": {
    "title": "32 Farz",
    "heroTitle": "32 Farz Külliyatı",
    "intro": "İman, İslam ve temel ibadetlerle ilgili 32 farzın özeti.",
    "note": "Yaygın Hanefî öğretimindeki sınıflandırma esas alınmıştır. Teyemmümün farzları konusunda farklı anlatımlar olabilir.",
    "groups": [
      {
        "title": "İmanın şartları · 6",
        "items": [
          "Allah’a inanmak",
          "Meleklere inanmak",
          "Kitaplara inanmak",
          "Peygamberlere inanmak",
          "Ahiret gününe inanmak",
          "Kadere inanmak"
        ],
        "titleEn": "Articles of faith · 6",
        "itemsEn": [
          "Belief in Allah",
          "Belief in the angels",
          "Belief in the books",
          "Belief in the prophets",
          "Belief in the Hereafter",
          "Belief in divine decree"
        ]
      },
      {
        "title": "İslam’ın şartları · 5",
        "items": [
          "Kelime-i şehadet getirmek",
          "Namaz kılmak",
          "Ramazan orucunu tutmak",
          "Zekât vermek",
          "Gücü yetenin hacca gitmesi"
        ],
        "titleEn": "Pillars of Islam · 5",
        "itemsEn": [
          "Declaring the testimony of faith (shahada)",
          "Performing the prayer",
          "Fasting in Ramadan",
          "Giving zakat",
          "Performing the hajj for those who are able"
        ]
      },
      {
        "title": "Namazın dışındaki farzlar · 6",
        "items": [
          "Hadesten taharet",
          "Necasetten taharet",
          "Setr-i avret",
          "İstikbal-i kıble",
          "Vakit",
          "Niyet"
        ],
        "titleEn": "Obligatory acts outside the prayer · 6",
        "itemsEn": [
          "Purification from ritual impurity (hadath)",
          "Purification from physical impurity (najasa)",
          "Covering the awrah",
          "Facing the qibla",
          "Praying within the prescribed time",
          "Intention"
        ]
      },
      {
        "title": "Namazın içindeki farzlar · 6",
        "items": [
          "İftitah tekbiri",
          "Kıyam",
          "Kıraat",
          "Rükû",
          "Secde",
          "Ka’de-i ahîre"
        ],
        "titleEn": "Obligatory acts within the prayer · 6",
        "itemsEn": [
          "The opening takbir",
          "Standing (qiyam)",
          "Recitation (qira'ah)",
          "Bowing (ruku)",
          "Prostration (sujud)",
          "The final sitting (qada al-akhirah)"
        ]
      },
      {
        "title": "Abdestin farzları · 4",
        "items": [
          "Yüzü yıkamak",
          "Kolları dirseklerle birlikte yıkamak",
          "Başın dörtte birini mesh etmek",
          "Ayakları topuklarla birlikte yıkamak"
        ],
        "titleEn": "Obligatory acts of wudu · 4",
        "itemsEn": [
          "Washing the face",
          "Washing the arms together with the elbows",
          "Wiping a quarter of the head",
          "Washing the feet together with the ankles"
        ]
      },
      {
        "title": "Guslün farzları · 3",
        "items": [
          "Ağzı yıkamak",
          "Burnu yıkamak",
          "Bütün bedeni yıkamak"
        ],
        "titleEn": "Obligatory acts of ghusl · 3",
        "itemsEn": [
          "Rinsing the mouth",
          "Rinsing the nose",
          "Washing the whole body"
        ]
      },
      {
        "title": "Teyemmümün farzları · 2",
        "items": [
          "Teyemmüme niyet etmek",
          "Yüzü ve kolları mesh etmek"
        ],
        "titleEn": "Obligatory acts of tayammum · 2",
        "itemsEn": [
          "Intending tayammum",
          "Wiping the face and arms"
        ]
      }
    ],
    "titleEn": "The 32 Obligatory Acts",
    "heroTitleEn": "The Compendium of the 32 Obligatory Acts",
    "introEn": "A summary of the 32 obligatory acts related to faith, Islam, and the basic acts of worship.",
    "noteEn": "The classification commonly used in Hanafi teaching is taken as the basis. There may be differing accounts regarding the obligatory acts of tayammum."
  },
  "iman-sartlari": {
    "title": "İmanın Şartları",
    "heroTitle": "İmanın Altı Şartı",
    "intro": "İmanın altı şartı ve kısa açıklamaları.",
    "groups": [
      {
        "title": "İmanın altı şartı",
        "items": [
          "Allah’a inanmak",
          "Meleklere inanmak",
          "Kitaplara inanmak",
          "Peygamberlere inanmak",
          "Ahiret gününe inanmak",
          "Kadere inanmak"
        ],
        "titleEn": "The six articles of faith",
        "itemsEn": [
          "Belief in Allah",
          "Belief in the angels",
          "Belief in the books",
          "Belief in the prophets",
          "Belief in the Hereafter",
          "Belief in divine decree"
        ]
      }
    ],
    "titleEn": "Articles of Faith",
    "heroTitleEn": "The Six Articles of Faith",
    "introEn": "The six articles of faith with brief explanations.",
    "noteEn": ""
  },
  "tevhid-iman": {
    "title": "Tevhid ve İman Esasları",
    "heroTitle": "Tevhidin Özü ve İmanın Mahiyeti",
    "intro": "İslam inancının temeli olan tevhid, iman-amel ilişkisi ve şirkin sınırları.",
    "note": "Ehl-i sünnet ve’l-cemaat çizgisindeki klasik kelam kaynakları esas alınmıştır. Bazı kavramların ayrıntısı mezhebe ve kaynağa göre farklılık gösterebilir.",
    "groups": [
      {
        "title": "Tevhid ve iman",
        "items": [
          "Tevhid nedir",
          "Tevhidin kısımları",
          "İmanın tanımı ve amelle ilişkisi",
          "Şirk nedir, çeşitleri nelerdir",
          "Münafıklık ve küfür sınırı"
        ],
        "titleEn": "Tawhid and faith",
        "itemsEn": [
          "What is tawhid?",
          "The categories of tawhid",
          "The definition of faith and its relationship with deeds",
          "What is shirk and what are its types?",
          "The boundary between hypocrisy and disbelief"
        ]
      }
    ],
    "titleEn": "Tawhid and the Foundations of Faith",
    "heroTitleEn": "The Essence of Tawhid and the Nature of Faith",
    "introEn": "Tawhid, the foundation of Islamic belief, the relationship between faith and deeds, and the boundaries of shirk.",
    "noteEn": "Classical kalam sources in the tradition of Ahl al-Sunnah wa'l-Jama'ah are taken as the basis. The details of some concepts may vary according to the school and the source."
  },
  "meleklere-iman": {
    "title": "Meleklere İman",
    "heroTitle": "Meleklerin Mahiyeti ve Görevleri",
    "intro": "Nurdan yaratılan, gözle görülmeyen meleklerin özellikleri ve insan hayatındaki rolleri.",
    "groups": [
      {
        "title": "Melekler hakkında",
        "items": [
          "Melek nedir, mahiyeti nasıldır",
          "Meleklerin ortak özellikleri",
          "Dört büyük melek ve görevleri",
          "Kirâmen Kâtibîn ve sorgu melekleri",
          "Meleklere imanın insan hayatına etkisi"
        ],
        "titleEn": "About angels",
        "itemsEn": [
          "What is an angel and what is its nature?",
          "The common characteristics of angels",
          "The four great angels and their duties",
          "The noble scribes (Kiraman Katibin) and the questioning angels",
          "The effect of belief in angels on human life"
        ]
      }
    ],
    "titleEn": "Belief in Angels",
    "heroTitleEn": "The Nature and Duties of Angels",
    "introEn": "The characteristics of angels, created from light and invisible to the eye, and their roles in human life.",
    "noteEn": ""
  },
  "peygamberlere-iman": {
    "title": "Peygamberlere İman",
    "heroTitle": "Nübüvvet Anlayışı ve Peygamberler",
    "intro": "Peygamberliğin mahiyeti, nebî-resûl farkı ve peygamberlerin ortak sıfatları.",
    "groups": [
      {
        "title": "Peygamberlik",
        "items": [
          "Peygamber nedir, niçin gönderilmiştir",
          "Nebî ile resûl arasındaki fark",
          "Peygamberlerin ortak sıfatları",
          "Ulü’l-azm peygamberler",
          "Hz. Muhammed’in nübüvvet özellikleri"
        ],
        "titleEn": "Prophethood",
        "itemsEn": [
          "What is a prophet and why was he sent?",
          "The difference between a nabi and a rasul",
          "The common attributes of the prophets",
          "The prophets of resolve (Ulul Azm)",
          "The prophetic characteristics of Prophet Muhammad"
        ]
      }
    ],
    "titleEn": "Belief in the Prophets",
    "heroTitleEn": "The Concept of Prophethood and the Prophets",
    "introEn": "The nature of prophethood, the difference between a nabi and a rasul, and the common attributes of the prophets.",
    "noteEn": ""
  },
  "kutsal-kitaplar": {
    "title": "Kutsal Kitaplar",
    "heroTitle": "İlâhî Kitaplar ve Vahiy Geleneği",
    "intro": "Allah tarafından peygamberlere indirilen büyük kitaplar ve suhuflar.",
    "groups": [
      {
        "title": "İlâhî kitaplar",
        "items": [
          "Dört büyük kitap ve peygamberleri",
          "Tevrat, Zebur ve İncil’in ortak özellikleri",
          "Kur’ân-ı Kerîm’in temel özellikleri",
          "Suhuf nedir, hangi peygamberlere verilmiştir"
        ],
        "titleEn": "Divine books",
        "itemsEn": [
          "The four major books and their prophets",
          "The common characteristics of the Torah, the Psalms, and the Gospel",
          "The fundamental characteristics of the Holy Qur'an",
          "What are the suhuf and to which prophets were they given?"
        ]
      }
    ],
    "titleEn": "The Sacred Books",
    "heroTitleEn": "Divine Books and the Tradition of Revelation",
    "introEn": "The major books and scrolls revealed by Allah to the prophets.",
    "noteEn": ""
  },
  "ahiret-inanci": {
    "title": "Ahiret İnancı",
    "heroTitle": "Ölümden Sonra Hayat",
    "intro": "Kıyamet, haşir, hesap, cennet ve cehennem ile ilgili temel bilgiler.",
    "groups": [
      {
        "title": "Ahiret merhaleleri",
        "items": [
          "Ahiret nedir, niçin inanılır",
          "Kabir hayatı ve berzah",
          "Kıyamet ve yeniden diriliş",
          "Mahşer, mîzân ve sırat",
          "Cennet ve cehennem"
        ],
        "titleEn": "Stages of the Hereafter",
        "itemsEn": [
          "What is the Hereafter and why believe in it?",
          "The life of the grave and the barzakh",
          "The Day of Judgment and resurrection",
          "The gathering (mahshar), the scales (mizan), and the sirat bridge",
          "Paradise and Hell"
        ]
      }
    ],
    "titleEn": "Belief in the Hereafter",
    "heroTitleEn": "Life after Death",
    "introEn": "Basic information about the Day of Judgment, the gathering, the reckoning, Paradise, and Hell.",
    "noteEn": ""
  },
  "islamin-sartlari": {
    "title": "İslam’ın Şartları",
    "heroTitle": "İslam’ın Beş Şartı",
    "intro": "İslam’ın beş şartı ve temel anlamları.",
    "groups": [
      {
        "title": "İslam’ın beş şartı",
        "items": [
          "Kelime-i şehadet getirmek",
          "Namaz kılmak",
          "Ramazan orucunu tutmak",
          "Zekât vermek",
          "Gücü yetenin hacca gitmesi"
        ],
        "titleEn": "The five pillars of Islam",
        "itemsEn": [
          "Declaring the testimony of faith (shahada)",
          "Performing the prayer",
          "Fasting during Ramadan",
          "Giving zakat",
          "Performing hajj for those who are able"
        ]
      }
    ],
    "titleEn": "Pillars of Islam",
    "heroTitleEn": "The Five Pillars of Islam",
    "introEn": "The five pillars of Islam and their basic meanings.",
    "noteEn": ""
  },
  "namaz-farzlari": {
    "title": "Namazın Farzları",
    "heroTitle": "Namazın Farzları Rehberi",
    "intro": "Hanefî sınıflandırmasında namazın altı şartı ve altı rüknü.",
    "groups": [
      {
        "title": "Namazın dışındaki şartlar · 6",
        "items": [
          "Hadesten taharet",
          "Necasetten taharet",
          "Setr-i avret",
          "İstikbal-i kıble",
          "Vakit",
          "Niyet"
        ],
        "titleEn": "Conditions outside the prayer · 6",
        "itemsEn": [
          "Purification from ritual impurity",
          "Purification from material impurity",
          "Covering the parts of the body that must be concealed",
          "Facing the qibla",
          "Prayer time",
          "Intention"
        ]
      },
      {
        "title": "Namazın içindeki rükünler · 6",
        "items": [
          "İftitah tekbiri",
          "Kıyam",
          "Kıraat",
          "Rükû",
          "Secde",
          "Ka’de-i ahîre"
        ],
        "titleEn": "Essential parts within the prayer · 6",
        "itemsEn": [
          "Opening takbir",
          "Standing",
          "Recitation",
          "Bowing",
          "Prostration",
          "Final sitting"
        ]
      }
    ],
    "titleEn": "Obligatory Acts of the Prayer",
    "heroTitleEn": "A Guide to the Obligatory Acts of the Prayer",
    "introEn": "The six conditions and six essential parts of the prayer in the Hanafi classification.",
    "noteEn": ""
  },
  "namaz-sunnetleri": {
    "title": "Namazın Sünnetleri",
    "heroTitle": "Namazın Sünnet ve Âdâbı",
    "intro": "Hanefî mezhebine göre namazın sünnetleri ve namaz içinde uygulanan edepler.",
    "note": "Sünnetlerin bilerek terk edilmesi namazı bozmaz; ancak sevabını azaltır ve tekrarında sehiv secdesi gerekebilir.",
    "groups": [
      {
        "title": "Namazın sünnetleri",
        "items": [
          "İftitah tekbirinde elleri kaldırmak",
          "Kıyamda elleri bağlamak",
          "Sübhâneke duası okumak",
          "Eûzü-Besmele çekmek",
          "Fâtiha’dan sonra zamm-ı sûre okumak",
          "Fâtiha bitince “Âmîn” demek",
          "Rükûda üç kere “Sübhâne Rabbiye’l-Azîm” demek",
          "Secdede üç kere “Sübhâne Rabbiye’l-A’lâ” demek",
          "İki secde arasında oturmak",
          "Ka’de-i ûlâ (ilk oturuş)",
          "Tahiyyât duası okumak",
          "Son oturuşta salavât ve dua okumak",
          "Rükû ve secdelere giderken tekbir getirmek"
        ],
        "titleEn": "Sunnahs of the prayer",
        "itemsEn": [
          "Raising the hands at the opening takbir",
          "Clasping the hands while standing",
          "Reciting the Subhanaka supplication",
          "Seeking refuge and saying the Basmala",
          "Reciting an additional surah after al-Fatiha",
          "Saying 'Amin' after al-Fatiha",
          "Saying 'Subhana Rabbiya al-Azim' three times while bowing",
          "Saying 'Subhana Rabbiya al-A'la' three times in prostration",
          "Sitting between the two prostrations",
          "First sitting (al-qa'dah al-ula)",
          "Reciting the Tahiyyat supplication",
          "Reciting salawat and supplication in the final sitting",
          "Saying the takbir when moving into and out of bowing and prostration"
        ]
      }
    ],
    "titleEn": "Sunnahs of the Prayer",
    "heroTitleEn": "Sunnahs and Etiquettes of the Prayer",
    "introEn": "The sunnahs of the prayer and the etiquettes observed during it according to the Hanafi school.",
    "noteEn": "Deliberately omitting the sunnahs does not invalidate the prayer, but it diminishes its reward, and the prostration of forgetfulness may be required."
  },
  "namaz-bozanlar": {
    "title": "Namazı Bozan Şeyler",
    "heroTitle": "Namazı Bozan Durumlar",
    "intro": "Namazın geçersiz olmasına sebep olan temel durumlar (Hanefî mezhebine göre).",
    "groups": [
      {
        "title": "Namazı bozan durumlar",
        "items": [
          "Namazda konuşmak",
          "Namazda sesli gülmek",
          "Namazda yiyip içmek",
          "Kıbleden göğsü çevirmek",
          "Amel-i kesîr (yoğun hareket)",
          "Namazın farzlarından birini terk etmek",
          "Namazda abdestin bozulması",
          "Namazda “âh” gibi anlamlı sesler çıkarmak"
        ],
        "titleEn": "Situations that invalidate the prayer",
        "itemsEn": [
          "Talking during the prayer",
          "Laughing aloud during the prayer",
          "Eating or drinking during the prayer",
          "Turning the chest away from the qibla",
          "Excessive movement (amal al-kathir)",
          "Omitting one of the obligatory acts of the prayer",
          "Invalidation of wudu during the prayer",
          "Making meaningful sounds such as 'ah' during the prayer"
        ]
      }
    ],
    "titleEn": "Things That Invalidate the Prayer",
    "heroTitleEn": "Situations That Invalidate the Prayer",
    "introEn": "The main situations that render the prayer invalid (according to the Hanafi school).",
    "noteEn": ""
  },
  "namaz-vakitleri": {
    "title": "Namaz Vakitleri",
    "heroTitle": "Beş Vakit ve Kerahat",
    "intro": "Beş vaktin başlangıç ve bitişleri ile kerahat vakitleri hakkında özet.",
    "groups": [
      {
        "title": "Ana vakitler",
        "items": [
          "İmsak (Sabah namazının başlangıcı)",
          "Güneş doğuşu (Sabah namazının sonu)",
          "Öğle (Zeval sonrası)",
          "İkindi",
          "Akşam (Güneş batışı sonrası)",
          "Yatsı",
          "Vitir vakti"
        ],
        "titleEn": "Main prayer times",
        "itemsEn": [
          "Imsak (beginning of the dawn prayer)",
          "Sunrise (end of the dawn prayer)",
          "Noon (after the sun passes its zenith)",
          "Afternoon",
          "Evening (after sunset)",
          "Night",
          "Witr prayer time"
        ]
      },
      {
        "title": "Kerahat vakitleri",
        "items": [
          "Kerahat vakitleri"
        ],
        "titleEn": "Disliked times",
        "itemsEn": [
          "Disliked times"
        ]
      }
    ],
    "titleEn": "Prayer Times",
    "heroTitleEn": "The Five Prayer Times and the Disliked Times",
    "introEn": "A summary of when the five prayer times begin and end, along with the disliked times.",
    "noteEn": ""
  },
  "namaz-rekatlari": {
    "title": "Beş Vaktin Rekatları",
    "heroTitle": "Rekat Dökümü",
    "intro": "Hanefî mezhebine göre beş vakit namazın sünnet, farz ve vitir rekatları.",
    "note": "Sünnetlerin sünnet-i müekkede / gayr-i müekkede ayrımı ve kaza hükümleri farklı kaynaklarda değişebilir.",
    "groups": [
      {
        "title": "Vakitlere göre rekatlar",
        "items": [
          "Sabah: 2 sünnet + 2 farz",
          "Öğle: 4 ilk sünnet + 4 farz + 2 son sünnet",
          "İkindi: 4 sünnet + 4 farz",
          "Akşam: 3 farz + 2 sünnet",
          "Yatsı: 4 ilk sünnet + 4 farz + 2 son sünnet + 3 vitir",
          "Cuma: 4 ilk sünnet + 2 farz + 4 son sünnet"
        ],
        "titleEn": "Rakahs by prayer time",
        "itemsEn": [
          "Dawn: 2 sunnah + 2 obligatory",
          "Noon: 4 sunnah before + 4 obligatory + 2 sunnah after",
          "Afternoon: 4 sunnah + 4 obligatory",
          "Evening: 3 obligatory + 2 sunnah",
          "Night: 4 sunnah before + 4 obligatory + 2 sunnah after + 3 witr",
          "Friday: 4 sunnah before + 2 obligatory + 4 sunnah after"
        ]
      }
    ],
    "titleEn": "Rakahs of the Five Daily Prayers",
    "heroTitleEn": "Rakah Breakdown",
    "introEn": "The sunnah, obligatory and witr rakahs of the five daily prayers according to the Hanafi school.",
    "noteEn": "The distinction between emphasized (mu'akkadah) and non-emphasized (ghayr mu'akkadah) sunnahs, as well as the rulings on making up missed prayers, may vary between sources."
  },
  "namaz-cesitleri": {
    "title": "Namaz Çeşitleri",
    "heroTitle": "Farzdan Nâfileye Namazlar",
    "intro": "Farz, vacip, sünnet ve nâfile namazların sınıflandırması; kaza ve cemaat kavramları.",
    "note": "Bu sınıflandırma Hanefî mezhebi esas alınarak hazırlanmıştır. Diğer mezheplerde vacip kavramı ve bayram namazlarının hükmü farklılık gösterebilir.",
    "groups": [
      {
        "title": "Namaz türleri",
        "items": [
          "Farz namazlar",
          "Vacip namazlar",
          "Sünnet namazlar",
          "Nâfile namazlar",
          "Kaza namazı",
          "Cemaatle namaz"
        ],
        "titleEn": "Types of prayer",
        "itemsEn": [
          "Obligatory prayers",
          "Wajib prayers",
          "Sunnah prayers",
          "Voluntary prayers (nafl)",
          "Making up missed prayers (qada)",
          "Congregational prayer"
        ]
      }
    ],
    "titleEn": "Types of Prayer",
    "heroTitleEn": "From Obligatory to Voluntary Prayers",
    "introEn": "The classification of obligatory, wajib, sunnah and voluntary prayers, together with the concepts of qada and congregational prayer.",
    "noteEn": "This classification is based on the Hanafi school. In other schools, the concept of wajib and the ruling on the Eid prayers may differ."
  },
  "sehiv-secdesi": {
    "title": "Sehiv Secdesi",
    "heroTitle": "Yanılma Secdesi",
    "intro": "Namazdaki unutma veya yanılma sebebiyle yapılan sehiv secdesinin tanımı ve uygulanışı.",
    "groups": [
      {
        "title": "Temel bilgiler",
        "items": [
          "Sehiv secdesi nedir",
          "Ne zaman yapılır",
          "Nasıl yapılır",
          "Sehiv secdesini gerektiren durumlar",
          "Sehiv secdesini gerektirmeyen durumlar",
          "Sehiv secdesinde yanılma"
        ],
        "titleEn": "Basic information",
        "itemsEn": [
          "What is the prostration of forgetfulness?",
          "When is it performed?",
          "How is it performed?",
          "Situations that require the prostration of forgetfulness",
          "Situations that do not require the prostration of forgetfulness",
          "Making a mistake during the prostration of forgetfulness"
        ]
      }
    ],
    "titleEn": "Prostration of Forgetfulness",
    "heroTitleEn": "Prostration for Mistakes",
    "introEn": "The definition and practice of the prostration of forgetfulness (sahw) performed for omissions or mistakes in the prayer.",
    "noteEn": ""
  },
  "abdest-farzlari": {
    "title": "Abdestin Farzları",
    "heroTitle": "Abdest Rehberi",
    "intro": "Hanefî mezhebine göre abdestin dört farzı.",
    "groups": [
      {
        "title": "Dört farz",
        "items": [
          "Yüzü yıkamak",
          "Kolları dirseklerle birlikte yıkamak",
          "Başın dörtte birini mesh etmek",
          "Ayakları topuklarla birlikte yıkamak"
        ],
        "titleEn": "The four obligatory acts",
        "itemsEn": [
          "Washing the face",
          "Washing the arms together with the elbows",
          "Wiping a quarter of the head",
          "Washing the feet together with the ankles"
        ]
      }
    ],
    "titleEn": "The Obligatory Acts of Wudu",
    "heroTitleEn": "Wudu Guide",
    "introEn": "The four obligatory acts of wudu according to the Hanafi school.",
    "noteEn": ""
  },
  "abdest-bozanlar": {
    "title": "Abdesti Bozan Şeyler",
    "heroTitle": "Abdesti Bozan Haller",
    "intro": "Abdestin bozulmasına sebep olan durumlar (Hanefî mezhebine göre).",
    "groups": [
      {
        "title": "Abdesti bozan haller",
        "items": [
          "Önden veya arkadan bir şey çıkması",
          "Yellenmek",
          "Uyku",
          "Bayılmak veya delirmek",
          "Namazda sesli gülmek",
          "Kan veya irin gibi sıvıların yayılması",
          "Ağız dolusu kusmak",
          "Cinsel ilişki",
          "Hayız veya nifas hâli"
        ],
        "titleEn": "Situations that invalidate wudu",
        "itemsEn": [
          "Something exiting from the front or the back",
          "Passing wind",
          "Sleep",
          "Fainting or losing one's reason",
          "Laughing aloud during the prayer",
          "Spreading of liquids such as blood or pus",
          "Vomiting a mouthful",
          "Sexual intercourse",
          "Menstruation or postnatal bleeding"
        ]
      }
    ],
    "titleEn": "Things That Invalidate Wudu",
    "heroTitleEn": "Situations That Invalidate Wudu",
    "introEn": "Situations that cause wudu to be invalidated (according to the Hanafi school).",
    "noteEn": ""
  },
  "gusul-farzlari": {
    "title": "Guslün Farzları",
    "heroTitle": "Gusül Rehberi",
    "intro": "Hanefî mezhebine göre guslün üç farzı.",
    "groups": [
      {
        "title": "Üç farz",
        "items": [
          "Ağzı yıkamak",
          "Burnu yıkamak",
          "Bütün bedeni yıkamak"
        ],
        "titleEn": "The three obligatory acts",
        "itemsEn": [
          "Washing the mouth",
          "Washing the nose",
          "Washing the entire body"
        ]
      }
    ],
    "titleEn": "The Obligatory Acts of Ghusl",
    "heroTitleEn": "Ghusl Guide",
    "introEn": "The three obligatory acts of ghusl according to the Hanafi school.",
    "noteEn": ""
  },
  "gusul-gerektirenler": {
    "title": "Guslü Gerektiren Haller",
    "heroTitle": "Guslü Gerektiren Durumlar",
    "intro": "Gusül abdesti almayı zorunlu kılan hâller.",
    "groups": [
      {
        "title": "Guslü gerektiren hâller",
        "items": [
          "Cinsel ilişki",
          "Cünüplük (meni çıkması)",
          "İhtilam (uykuda meni çıkması)",
          "Hayız hâlinin sona ermesi",
          "Nifas hâlinin sona ermesi"
        ],
        "titleEn": "Situations that require ghusl",
        "itemsEn": [
          "Sexual intercourse",
          "Janabah (discharge of semen)",
          "Nocturnal emission (semen discharge during sleep)",
          "The end of menstruation",
          "The end of postnatal bleeding"
        ]
      }
    ],
    "titleEn": "Situations That Require Ghusl",
    "heroTitleEn": "Conditions That Require Ghusl",
    "introEn": "Situations that make performing ghusl obligatory.",
    "noteEn": ""
  },
  "teyemmum-farzlari": {
    "title": "Teyemmümün Farzları",
    "heroTitle": "Teyemmüm Rehberi",
    "intro": "Hanefî mezhebine göre teyemmümün yaygın öğretilen iki farzı.",
    "groups": [
      {
        "title": "İki farz",
        "items": [
          "Niyet etmek",
          "Yüzü ve kolları mesh etmek"
        ],
        "titleEn": "The two obligatory acts",
        "itemsEn": [
          "Making the intention",
          "Wiping the face and arms"
        ]
      }
    ],
    "titleEn": "The Obligatory Acts of Tayammum",
    "heroTitleEn": "Tayammum Guide",
    "introEn": "The two commonly taught obligatory acts of tayammum according to the Hanafi school.",
    "noteEn": ""
  },
  "oruc-turleri": {
    "title": "Oruç Türleri",
    "heroTitle": "Oruç Sınıflandırması",
    "intro": "Farz, vacip, sünnet, nafile ve haram oruç türlerinin kısa tanıtımı.",
    "groups": [
      {
        "title": "Oruç türleri",
        "items": [
          "Farz oruç (Ramazan)",
          "Vacip oruç (Kaza, adak)",
          "Nafile oruç",
          "Sünnet oruç",
          "Mekruh oruç",
          "Haram oruç (Bayram günlerinde)"
        ],
        "titleEn": "Types of fasting",
        "itemsEn": [
          "Obligatory fasting (Ramadan)",
          "Wajib fasting (make-up, vows)",
          "Voluntary (nafl) fasting",
          "Sunnah fasting",
          "Disliked (makruh) fasting",
          "Forbidden (haram) fasting (on the days of Eid)"
        ]
      }
    ],
    "titleEn": "Types of Fasting",
    "heroTitleEn": "Classification of Fasting",
    "introEn": "A brief introduction to the types of fasting: obligatory (fard), wajib, sunnah, voluntary (nafl) and forbidden (haram).",
    "noteEn": ""
  },
  "oruc-bozanlar": {
    "title": "Orucu Bozan Şeyler",
    "heroTitle": "Orucu Bozan Durumlar",
    "intro": "Orucu bozan ve bozmayan temel durumlar hakkında özet.",
    "groups": [
      {
        "title": "Orucu bozan hâller",
        "items": [
          "Bilerek yiyip içmek",
          "Cinsel ilişki",
          "Bilerek kusmak",
          "Hayız veya nifas başlaması",
          "Sigara içmek",
          "Ağız yoluyla ilaç almak",
          "Boğaza kan gitmesi"
        ],
        "titleEn": "Situations that break the fast",
        "itemsEn": [
          "Eating or drinking deliberately",
          "Sexual intercourse",
          "Vomiting deliberately",
          "Onset of menstruation or postpartum bleeding",
          "Smoking",
          "Taking medicine by mouth",
          "Blood reaching the throat"
        ]
      },
      {
        "title": "Orucu bozmayan hâller",
        "items": [
          "Unutarak yiyip içmek",
          "Yalan ve iftira (sevabını giderir)"
        ],
        "titleEn": "Situations that do not break the fast",
        "itemsEn": [
          "Eating or drinking forgetfully",
          "Lying and slander (they remove the reward)"
        ]
      }
    ],
    "titleEn": "Things That Break the Fast",
    "heroTitleEn": "Situations That Break the Fast",
    "introEn": "A summary of the main situations that break the fast and those that do not.",
    "noteEn": ""
  },
  "zekat-kimlere": {
    "title": "Zekât Kimlere Verilir",
    "heroTitle": "Zekât Verilecek Sekiz Sınıf",
    "intro": "Kur’an-ı Kerim’de belirtilen zekât verilecek sınıflar ve zekât verilmeyecek kimseler.",
    "note": "Zekâtın kimlere verileceği Tevbe sûresi 60. âyette belirtilmiştir. Fıkhî ayrıntılar mezhebe ve kaynağa göre değişebilir.",
    "groups": [
      {
        "title": "Zekât verilebilecek sınıflar · 8",
        "items": [
          "Fakirler",
          "Miskinler",
          "Zekât toplama görevlileri",
          "Kalpleri İslam’a ısındırılacak olanlar",
          "Köleler (klasik dönem)",
          "Borçlular",
          "Allah yolunda olanlar",
          "Yolda kalmışlar"
        ],
        "titleEn": "Categories eligible for zakat · 8",
        "itemsEn": [
          "The poor",
          "The needy (miskin)",
          "Those employed to collect zakat",
          "Those whose hearts are to be reconciled to Islam",
          "Slaves (classical era)",
          "Those in debt",
          "Those in the cause of Allah",
          "Travelers stranded without means"
        ]
      },
      {
        "title": "Zekât verilmeyecek kimseler",
        "items": [
          "Zenginler",
          "Güçlü ve çalışabilecek durumda olanlar",
          "Zekât verenin anne-babası ve üstsoyu",
          "Zekât verenin çocukları ve altsoyu",
          "Zekât verenin eşi"
        ],
        "titleEn": "Those not eligible for zakat",
        "itemsEn": [
          "The wealthy",
          "The strong and able to work",
          "The giver's parents and ancestors",
          "The giver's children and descendants",
          "The giver's spouse"
        ]
      }
    ],
    "titleEn": "Who Is Entitled to Zakat",
    "heroTitleEn": "The Eight Categories Entitled to Zakat",
    "introEn": "The categories entitled to zakat as specified in the Qur'an, and those who are not entitled to it.",
    "noteEn": "Those entitled to zakat are specified in verse 60 of Surah al-Tawbah. Legal details may vary by school of law and source."
  },
  "hac-ve-umre": {
    "title": "Hac ve Umre",
    "heroTitle": "Kutsal Yolculuğun Esasları",
    "intro": "Hac ve umre ibadetinin mahiyeti, farzları, vacipleri ve temel menasiki.",
    "note": "Hac menasikinin uygulanışı mezhebe göre kısmi farklılıklar gösterebilir. Ayrıntılı bilgi için güvenilir bir ilmihal kaynağına başvurulmalıdır.",
    "groups": [
      {
        "title": "Hac ve umre bilgileri",
        "items": [
          "Hac nedir, kimlere farzdır",
          "Haccın farzları",
          "Haccın vacipleri",
          "Umre nedir, hükmü nedir",
          "İhram ve yasakları",
          "Tavaf, sa’y ve Arafat vakfesi"
        ],
        "titleEn": "Hajj and umrah essentials",
        "itemsEn": [
          "What hajj is and who is obligated to perform it",
          "The obligatory acts of hajj",
          "The required duties (wajib) of hajj",
          "What umrah is and its ruling",
          "Ihram and its restrictions",
          "Tawaf, sa'i, and the standing at Arafat"
        ]
      }
    ],
    "titleEn": "Hajj and Umrah",
    "heroTitleEn": "Foundations of the Sacred Journey",
    "introEn": "The nature of hajj and umrah, their obligatory acts, required duties, and essential rites.",
    "noteEn": "The performance of hajj rites may differ in some details among schools of law. Consult a reliable fiqh manual for further detail."
  },
  "ahlak-esaslari": {
    "title": "Ahlak Esasları",
    "heroTitle": "Güzel Ahlakın Temelleri",
    "intro": "İslam ahlakının temel erdemleri ve bu erdemlerin kişi ve toplum hayatındaki yeri.",
    "groups": [
      {
        "title": "Temel erdemler",
        "items": [
          "İslam ahlakının temeli",
          "Dürüstlük ve doğru sözlülük",
          "Emanet ve güvenilirlik",
          "Adalet ve hakkaniyet",
          "Merhamet ve şefkat",
          "Tevazu ve alçakgönüllülük"
        ],
        "titleEn": "Core virtues",
        "itemsEn": [
          "The foundation of Islamic morality",
          "Honesty and truthfulness",
          "Trustworthiness and reliability",
          "Justice and fairness",
          "Compassion and kindness",
          "Humility and modesty"
        ]
      }
    ],
    "titleEn": "Foundations of Morality",
    "heroTitleEn": "Foundations of Good Character",
    "introEn": "The core virtues of Islamic morality and their place in individual and social life.",
    "noteEn": ""
  },
  "54-farz": {
    "title": "54 Farz",
    "heroTitle": "Ahlak ve Sorumluluk Rehberi",
    "intro": "Geleneksel ilmihallerde öğretilen 54 maddelik ahlak, ibadet ve sorumluluk özeti.",
    "note": "Bu, geleneksel listelerden birinin sadeleştirilmiş aktarımıdır. Sıralamalar ve ifadeler kaynaklara göre değişebilir.",
    "groups": [
      {
        "title": "Geleneksel 54 Farz listesi",
        "items": [
          "Allah’ı bir bilmek ve O’nu zikretmek",
          "Helalinden kazanılmış temiz elbise giymek",
          "Abdest almak",
          "Beş vakit namaz kılmak",
          "Cünüplükten gusletmek",
          "Rızık konusunda Allah’a tevekkül etmek",
          "Helalinden yiyip içmek",
          "Allah’ın taksimine kanaat etmek",
          "Allah’a tevekkül etmek",
          "Allah’ın hükmüne razı olmak",
          "Nimetlere şükretmek",
          "Belalara sabretmek",
          "Günahlardan tövbe etmek",
          "İbadetleri ihlasla yapmak",
          "Şeytanı düşman bilmek",
          "Kur’an-ı Kerim’i dinî rehber kabul etmek",
          "Ölüme hazırlıklı olmak",
          "İyiliği emretmek ve kötülükten sakındırmak",
          "Gıybet etmemek ve kötü sözleri dinlememek",
          "Anne ve babaya iyilik etmek",
          "Akrabaları ziyaret etmek",
          "Emanete ihanet etmemek",
          "Uygunsuz şaka ve davranışlardan kaçınmak",
          "Allah’a ve Resulüne itaat etmek",
          "Günahtan kaçınmak ve Allah’a sığınmak",
          "Allah için sevmek ve Allah için buğzetmek",
          "Olaylardan ibret almak",
          "Tefekkür etmek",
          "İlim öğrenmeye çalışmak",
          "Kötü zandan sakınmak",
          "İnsanlarla alay etmemek",
          "Harama bakmamak",
          "Doğru sözlü olmak",
          "Şımarıklık ve azgınlıktan kaçınmak",
          "Sihir yapmamak",
          "Ölçü ve tartıda dürüst olmak",
          "Allah’ın azabından korkmak",
          "Allah’ın rahmetinden ümit kesmemek",
          "Yoksullara yardım etmek",
          "Nefsin haram arzularına uymamak",
          "İhtiyaç sahibini doyurmak",
          "Geçimini sağlamak için çalışmak",
          "Zekât ve öşür yükümlülüklerini yerine getirmek",
          "Hayız ve nifas dönemlerinde cinsel ilişkiden kaçınmak",
          "Kalbi günahlardan temiz tutmak",
          "Kibirden sakınmak",
          "Yetimin malını korumak",
          "Cinsel davranışlarda haramdan sakınmak",
          "Farz namazları vaktinde kılmak",
          "Allah’a şirk koşmamak",
          "Zinadan kaçınmak",
          "İçki içmemek",
          "Yalan yere yemin etmemek",
          "Başkalarının malını haksız yere almamak"
        ],
        "titleEn": "The traditional list of 54 obligatory acts",
        "itemsEn": [
          "Believing in the oneness of Allah and remembering Him",
          "Wearing clean clothing earned from lawful sources",
          "Performing wudu",
          "Performing the five daily prayers",
          "Performing ghusl after major ritual impurity (janabah)",
          "Placing trust in Allah regarding sustenance",
          "Eating and drinking what is lawful",
          "Being content with Allah's apportionment",
          "Trusting in Allah",
          "Being pleased with Allah's decree",
          "Giving thanks for blessings",
          "Being patient in hardships",
          "Repenting of sins",
          "Performing acts of worship with sincerity",
          "Regarding Satan as an enemy",
          "Accepting the Qur'an as a religious guide",
          "Being prepared for death",
          "Enjoining good and forbidding evil",
          "Not backbiting and not listening to evil words",
          "Being good to one's parents",
          "Visiting one's relatives",
          "Not betraying a trust",
          "Avoiding inappropriate jokes and behavior",
          "Obeying Allah and His Messenger",
          "Avoiding sin and seeking refuge in Allah",
          "Loving for the sake of Allah and disliking for the sake of Allah",
          "Taking lessons from events",
          "Reflecting deeply",
          "Striving to acquire knowledge",
          "Avoiding evil suspicion",
          "Not mocking people",
          "Not looking at what is unlawful",
          "Being truthful",
          "Avoiding arrogance and transgression",
          "Not practicing magic",
          "Being honest in measure and weight",
          "Fearing Allah's punishment",
          "Not despairing of Allah's mercy",
          "Helping the poor",
          "Not following the self's unlawful desires",
          "Feeding the needy",
          "Working to earn a livelihood",
          "Fulfilling the obligations of zakat and ushr (tithe)",
          "Avoiding sexual intercourse during menstruation and postpartum bleeding",
          "Keeping the heart free from sins",
          "Avoiding arrogance",
          "Protecting the orphan's property",
          "Avoiding what is unlawful in sexual conduct",
          "Performing the obligatory prayers on time",
          "Not associating partners with Allah",
          "Avoiding unlawful sexual intercourse (zina)",
          "Not drinking alcohol",
          "Not swearing falsely",
          "Not taking others' property unjustly"
        ]
      }
    ],
    "titleEn": "The 54 Obligatory Acts",
    "heroTitleEn": "A Guide to Morality and Responsibility",
    "introEn": "A summary of 54 points covering morality, worship, and responsibility as taught in traditional catechisms.",
    "noteEn": "This is a simplified rendering of one traditional list. The ordering and wording may vary by source."
  }
};

export const EXPLANATIONS = {
  "Allah’a inanmak": "Allah’ın varlığına, birliğine ve ibadete layık tek ilah olduğuna iman etmektir.",
  "Meleklere inanmak": "Allah’ın yarattığı, kendilerine verilen görevleri yerine getiren meleklere iman etmektir.",
  "Kitaplara inanmak": "Allah’ın peygamberlerine vahyettiği ilahî kitapların asıllarına iman etmektir. Kur’an-ı Kerim Müslümanların temel kitabıdır.",
  "Peygamberlere inanmak": "Allah’ın insanlara rehberlik etmek üzere gönderdiği peygamberlere iman etmektir.",
  "Ahiret gününe inanmak": "Ölümden sonraki dirilişe, hesap gününe ve ahiret hayatına iman etmektir.",
  "Kadere inanmak": "Allah’ın her şeyi bilmesine ve takdir etmesine iman etmektir. Bu inanç, insanın kendi tercih ve sorumluluğunu ortadan kaldırmaz.",
  "Kelime-i şehadet getirmek": "Allah’ın birliğine ve Hz. Muhammed’in Allah’ın elçisi olduğuna şahitlik etmektir.",
  "Namaz kılmak": "Müslümanın belirli vakitlerde, şartlarına ve rükünlerine uygun şekilde namaz ibadetini yerine getirmesidir.",
  "Ramazan orucunu tutmak": "Ramazan ayında, oruç tutmakla yükümlü olan kişinin tan yerinin ağarmasından güneş batımına kadar orucu bozan şeylerden uzak durmasıdır.",
  "Zekât vermek": "Gerekli şartları taşıyan malın belirli bir kısmını dinen zekât alabilecek kişilere vermektir.",
  "Gücü yetenin hacca gitmesi": "Sağlık, maddi imkân ve yol güvenliği gibi şartları taşıyan Müslümanın hac ibadetini yerine getirmesidir.",
  "Hadesten taharet": "Namaz gibi ibadetler için gerekli olan abdest veya gusül ile hükmî kirlilikten temizlenmektir.",
  "Necasetten taharet": "Namaz için beden, elbise ve namaz kılınacak yerde dinen necis sayılan maddelerin temizlenmesidir.",
  "Setr-i avret": "Namazda örtülmesi gereken beden bölgelerini dinî ölçülere uygun biçimde örtmektir.",
  "İstikbal-i kıble": "Namaz sırasında kıble yönüne dönmektir. Acizlik veya benzeri özel durumların hükümleri ayrıca değerlendirilir.",
  "Vakit": "Her farz namazı kendisi için belirlenmiş vakit içinde kılmaktır.",
  "Niyet": "Kılınacak namazı kalben belirlemek ve hangi ibadetin yapıldığının bilincinde olmaktır.",
  "İftitah tekbiri": "Namaza Allahu ekber diyerek başlamaktır.",
  "Kıyam": "Gücü yeten kişinin farz namazda ayakta durmasıdır.",
  "Kıraat": "Namazda gerekli olan Kur’an kıraatini yerine getirmektir.",
  "Rükû": "Namazda belirli ölçüde eğilerek rükû rüknünü yerine getirmektir.",
  "Secde": "Namazda usulüne uygun şekilde secde yapmaktır.",
  "Ka’de-i ahîre": "Namazın sonunda, ilgili mezhebin belirlediği süre ve biçimde son oturuşu gerçekleştirmektir.",
  "Kolları dirseklerle birlikte yıkamak": "Abdestte iki kolu, dirsekler dâhil yıkamaktır.",
  "Başın dörtte birini mesh etmek": "Hanefî mezhebinde abdest sırasında başın en az dörtte birini ıslak elle mesh etmektir.",
  "Ayakları topuklarla birlikte yıkamak": "Abdestte her iki ayağı topuklar dâhil yıkamaktır.",
  "Yüzü yıkamak": "Abdestte yüzü, normal saç bitiminden çene altına ve iki kulak arasına kadar yıkamaktır.",
  "Ağzı yıkamak": "Hanefî mezhebine göre gusülde ağzın içini suyla yıkamaktır.",
  "Burnu yıkamak": "Hanefî mezhebine göre gusülde burnun iç kısmına su ulaştırmaktır.",
  "Bütün bedeni yıkamak": "Gusülde bedenin tamamına, kuru yer kalmayacak şekilde su ulaştırmaktır.",
  "Teyemmüme niyet etmek": "Su bulunmadığında veya suyu kullanmaya geçerli bir engel olduğunda, dinî şartlara uygun teyemmüm için niyet etmektir.",
  "Niyet etmek": "Yapılacak ibadeti kalben kastetmektir. Teyemmümün ayrıntılı uygulanışı mezhep hükümlerine göre öğrenilmelidir.",
  "Yüzü ve kolları mesh etmek": "Teyemmümde temiz toprak cinsinden uygun bir maddeyle yüzü ve kolları, mezhebe uygun şekilde mesh etmektir.",
  "Allah’ı bir bilmek ve O’nu zikretmek": "Allah’ın birliğine inanmayı ve O’nu anmayı ifade eder.",
  "Helalinden kazanılmış temiz elbise giymek": "Kazançta ve giyimde helal-haram duyarlılığına dikkat etmektir.",
  "Abdest almak": "Namaz gibi ibadetler için gerekli olduğunda, abdestin farzlarına uygun şekilde temizlenmektir.",
  "Beş vakit namaz kılmak": "Yükümlü Müslümanın beş vakit farz namazı yerine getirmesidir.",
  "Cünüplükten gusletmek": "Guslü gerektiren hâllerden sonra, dinî usule uygun biçimde bütün bedeni yıkayarak temizlenmektir.",
  "Rızık konusunda Allah’a tevekkül etmek": "Geçim için meşru çaba gösterirken sonucu Allah’a bırakmak ve O’na güvenmektir.",
  "Helalinden yiyip içmek": "Yiyecek ve içeceklerde dinen helal kabul edilen şeyleri tercih etmektir.",
  "Allah’ın taksimine kanaat etmek": "İnsan elinden geleni yaptıktan sonra sahip olduğu nimetleri küçümsememeye ve kanaatkâr olmaya çalışmasıdır.",
  "Allah’a tevekkül etmek": "Gerekli çabayı gösterdikten sonra Allah’a güvenmek ve sonucu O’na bırakmaktır.",
  "Allah’ın hükmüne razı olmak": "İnsanın her şeyi kontrol edemediğini kabul etmesi ve başına gelenlere sabırla karşılık vermeye çalışmasıdır.",
  "Nimetlere şükretmek": "Nimetlerin kıymetini bilmek, Allah’a teşekkür etmek ve nimetleri doğru şekilde kullanmaktır.",
  "Belalara sabretmek": "Zorluklar karşısında umutsuzluğa kapılmadan, yanlış davranışlardan uzak durarak dayanma gayreti göstermektir.",
  "Günahlardan tövbe etmek": "Yanlışı bırakmak, pişmanlık duymak ve tekrar etmemeye karar vermektir. Kul hakkı varsa hakkı telafi etmek de önemlidir.",
  "İbadetleri ihlasla yapmak": "İbadeti gösteriş için değil, Allah rızasını gözeterek yerine getirmektir.",
  "Şeytanı düşman bilmek": "İnsanı kötülüğe yönelten vesveselere karşı dikkatli olmak ve dinî-ahlaki sorumlulukları korumaktır.",
  "Kur’an-ı Kerim’i dinî rehber kabul etmek": "Kur’an’ı temel vahiy kaynağı kabul etmek, anlamını öğrenmeye çalışmaktır.",
  "Ölüme hazırlıklı olmak": "Ömrünü sorumluluk bilinciyle yaşamak, ibadet ve iyiliklere yönelmek, kul haklarından sakınmaktır.",
  "İyiliği emretmek ve kötülükten sakındırmak": "İyiliği uygun bir dille teşvik etmek, yanlışlardan sakındırırken hikmet ve zarar vermeme ilkelerini gözetmektir.",
  "Gıybet etmemek ve kötü sözleri dinlememek": "Bir kişinin arkasından hoşlanmayacağı biçimde konuşmaktan ve zarar veren sözleri yaymaktan kaçınmaktır.",
  "Anne ve babaya iyilik etmek": "Anne babaya saygı ve iyilik göstermek; dinen yanlış konularda itaatin sınırlarını da bilmektir.",
  "Akrabaları ziyaret etmek": "Akrabalık bağlarını korumak, hâl hatır sormak ve imkân ölçüsünde yardım etmektir.",
  "Emanete ihanet etmemek": "Kişiye güvenilerek bırakılan malı, bilgiyi veya sorumluluğu korumak ve sahibine hakkıyla teslim etmektir.",
  "Uygunsuz şaka ve davranışlardan kaçınmak": "İnsanları aşağılayan, inciten veya dinî-ahlaki sınırları aşan şaka ve davranışlardan sakınmaktır.",
  "Allah’a ve Resulüne itaat etmek": "İslam’ın temel kaynaklarını öğrenmek ve dinî sorumlulukları bilinçli şekilde yerine getirmeye çalışmaktır.",
  "Günahtan kaçınmak ve Allah’a sığınmak": "Yanlış davranışlardan uzak durmak, hata edildiğinde tövbe etmek ve Allah’tan yardım dilemektir.",
  "Allah için sevmek ve Allah için buğzetmek": "Sevgi ve karşı çıkışlarında kişisel çıkar yerine ahlaki ilkeleri gözetmektir.",
  "Olaylardan ibret almak": "Yaşanan olayları düşünerek sonuç çıkarmak ve aynı hataları tekrarlamamaya çalışmaktır.",
  "Tefekkür etmek": "Yaratılış, hayat, sorumluluklar ve Allah’ın nimetleri üzerine düşünmektir.",
  "İlim öğrenmeye çalışmak": "Dinî ve dünyevi sorumlulukları doğru yerine getirmeye yardımcı olan faydalı bilgileri öğrenmeye gayret etmektir.",
  "Kötü zandan sakınmak": "Somut dayanak olmadan başkaları hakkında kötü hüküm vermekten kaçınmaktır.",
  "İnsanlarla alay etmemek": "Bir kişiyi görünüşü, dili, durumu veya başka bir özelliği nedeniyle küçümsememektir.",
  "Harama bakmamak": "Bakışlarını dinî ve ahlaki sınırlar içinde tutmaya, mahremiyete saygı göstermeye çalışmaktır.",
  "Doğru sözlü olmak": "Yalan söylememek, gerçeği çarpıtmamak ve verilen sözlerde dürüst davranmaktır.",
  "Şımarıklık ve azgınlıktan kaçınmak": "Güç, mal veya başarı sebebiyle başkalarını küçümsememek ve sınırları aşmaktan sakınmaktır.",
  "Sihir yapmamak": "İslamî gelenekte yasaklanan sihir ve büyü uygulamalarından uzak durmaktır.",
  "Ölçü ve tartıda dürüst olmak": "Alım satımda miktarları doğru ölçmek, hile yapmamak ve karşı tarafın hakkını korumaktır.",
  "Allah’ın azabından korkmak": "Yanlış davranışların sonuçlarını ciddiye alarak sorumluluk bilinciyle yaşamaktır.",
  "Allah’ın rahmetinden ümit kesmemek": "Hata ve günahlar karşısında tövbe kapısının açık olduğunu bilmektir.",
  "Yoksullara yardım etmek": "İhtiyaç sahiplerine imkân ölçüsünde maddi veya manevi destek vermektir.",
  "Nefsin haram arzularına uymamak": "İstekleri sorgulamak ve dinî-ahlaki açıdan yanlış olan davranışlardan kaçınmaktır.",
  "İhtiyaç sahibini doyurmak": "Açlık çeken kimselere gücü yettiğince yiyecek sağlamak ve ihtiyaçlarını gözetmektir.",
  "Geçimini sağlamak için çalışmak": "Kendinin ve sorumluluğu altındakilerin meşru ihtiyaçlarını karşılamak için helal yollardan çaba göstermektir.",
  "Zekât ve öşür yükümlülüklerini yerine getirmek": "Zekât ve öşür, şartları ve hesaplanması farklı olabilen mali ibadetlerdir.",
  "Hayız ve nifas dönemlerinde cinsel ilişkiden kaçınmak": "İlgili dinî hükümlere uymak; özel durumların ayrıntılarını güvenilir ilmihal kaynağından öğrenmektir.",
  "Kalbi günahlardan temiz tutmak": "Kibir, haset, riya ve benzeri kötü tutumlardan arınmaya çalışmaktır.",
  "Kibirden sakınmak": "Kendini başkalarından üstün görmemek, insanları küçümsememek ve tevazu sahibi olmaya çalışmaktır.",
  "Yetimin malını korumak": "Anne veya babasını kaybetmiş çocuğun malını haksız kullanımdan korumak ve hakkını gözetmektir.",
  "Cinsel davranışlarda haramdan sakınmak": "Cinsellikle ilgili dinî ve ahlaki sınırlara uymaktır.",
  "Farz namazları vaktinde kılmak": "Namazları belirlenmiş vakitlerinde yerine getirmek ve sebepsiz yere ertelememeye çalışmaktır.",
  "Allah’a şirk koşmamak": "Allah’a ait ilahlık ve ibadet hakkını başkasına vermemek, O’nun birliğine inanmak demektir.",
  "Zinadan kaçınmak": "İslam’ın cinsel ahlakla ilgili hükümlerine uymak ve başkalarının haklarını korumaktır.",
  "İçki içmemek": "İslam’da yasaklanan sarhoş edici içeceklerden uzak durmaktır.",
  "Yalan yere yemin etmemek": "Bir iddiayı desteklemek için bilerek gerçeğe aykırı yemin etmemektir.",
  "Başkalarının malını haksız yere almamak": "Hırsızlık, dolandırıcılık, gasp ve benzeri yollarla başkasının hakkını ihlal etmemektir.",
  "İftitah tekbirinde elleri kaldırmak": "Namaza başlarken “Allahu ekber” derken elleri kulak hizasına (erkekler) veya omuz hizasına (kadınlar) kaldırmak sünnettir.",
  "Kıyamda elleri bağlamak": "Erkeklerde göbek altına, kadınlarda göğüs üstüne sağ eli sol el üzerine koyarak bağlamak sünnettir.",
  "Sübhâneke duası okumak": "Namaza başlarken Fâtiha’dan önce okunan açılış duasıdır.",
  "Eûzü-Besmele çekmek": "Her rekâtta Fâtiha’dan önce “Eûzü billâhi mineşşeytânirracîm” ve “Bismillâhirrahmânirrahîm” demek sünnettir.",
  "Fâtiha’dan sonra zamm-ı sûre okumak": "Farzların ilk iki rekâtında ve diğer namazların her rekâtında Fâtiha’ya ek olarak Kur’an’dan bir bölüm okumak sünnettir.",
  "Fâtiha bitince “Âmîn” demek": "Fâtiha sûresi bitince “Âmîn” demek sünnettir.",
  "Rükûda üç kere “Sübhâne Rabbiye’l-Azîm” demek": "Rükûda en az üç defa söylenmesi sünnettir.",
  "Secdede üç kere “Sübhâne Rabbiye’l-A’lâ” demek": "Secdede en az üç defa söylenmesi sünnettir.",
  "İki secde arasında oturmak": "İki secde arasında kısa bir süre oturmak sünnettir.",
  "Ka’de-i ûlâ (ilk oturuş)": "Üç veya dört rekâtlı namazların ikinci rekâtının sonunda yapılan ilk oturuş.",
  "Tahiyyât duası okumak": "Her oturuşta okunan “Ettehiyyâtü” duasıdır.",
  "Son oturuşta salavât ve dua okumak": "Son oturuşta Tahiyyât’tan sonra salavât ve uygun dualar okumak sünnettir.",
  "Rükû ve secdelere giderken tekbir getirmek": "Rükûya, secdeye inerken ve kalkarken tekbir getirmek sünnettir.",
  "Namazda konuşmak": "Namaz içinde bilerek konuşmak namazı bozar.",
  "Namazda sesli gülmek": "Namazda sesli gülmek namazı ve (Hanefî’de) abdesti bozar.",
  "Namazda yiyip içmek": "Namaz içinde bilerek yemek veya içmek namazı bozar.",
  "Kıbleden göğsü çevirmek": "Göğüs kıble yönünden çevrildiğinde namaz bozulur.",
  "Amel-i kesîr (yoğun hareket)": "Namaz dışı bir iş için art arda yoğun hareket etmek (amel-i kesîr) namazı bozar.",
  "Namazın farzlarından birini terk etmek": "Kıyam, kıraat, rükû, secde gibi farzlardan birinin bilerek terk edilmesi namazı bozar.",
  "Namazda abdestin bozulması": "Namaz içinde abdest bozulursa namaz da bozulur.",
  "Namazda “âh” gibi anlamlı sesler çıkarmak": "İnleme veya “âh” gibi anlamlı sesler namazı bozar.",
  "İmsak (Sabah namazının başlangıcı)": "Fecr-i sâdık ile sabah namazı vakti başlar ve güneş doğuncaya kadar devam eder.",
  "Güneş doğuşu (Sabah namazının sonu)": "Güneş doğmaya başladığında sabah namazının vakti sona erer.",
  "Öğle (Zeval sonrası)": "Güneşin tam tepe noktasından batıya doğru kaymasıyla öğle vakti girer.",
  "İkindi": "İkindi vakti, öğle vaktinin bitiminden güneş batımına kadar devam eder.",
  "Akşam (Güneş batışı sonrası)": "Güneş batınca akşam namazı vakti girer.",
  "Yatsı": "Akşam vaktinin bitiminden itibaren yatsı vakti girer ve imsak vaktine kadar devam eder.",
  "Vitir vakti": "Vitir namazı yatsı namazından sonra kılınır; sabah namazının başlamasıyla vakti sona erer.",
  "Kerahat vakitleri": "Güneşin doğuşu, tam tepe noktasında olması ve batışı sırasında kerahet vakitleri vardır. Bu vakitlerde nafile namaz kılmak uygun görülmez.",
  "Sabah: 2 sünnet + 2 farz": "Sabah namazı 2 sünnet ve 2 farz olmak üzere 4 rekâttır.",
  "Öğle: 4 ilk sünnet + 4 farz + 2 son sünnet": "Öğle namazı 4 ilk sünnet, 4 farz ve 2 son sünnet olmak üzere 10 rekâttır.",
  "İkindi: 4 sünnet + 4 farz": "İkindi namazı 4 sünnet ve 4 farz olmak üzere 8 rekâttır.",
  "Akşam: 3 farz + 2 sünnet": "Akşam namazı 3 farz ve 2 sünnet olmak üzere 5 rekâttır.",
  "Yatsı: 4 ilk sünnet + 4 farz + 2 son sünnet + 3 vitir": "Yatsı namazı 4 ilk sünnet, 4 farz, 2 son sünnet ve 3 vitir olmak üzere 13 rekâttır.",
  "Cuma: 4 ilk sünnet + 2 farz + 4 son sünnet": "Cuma namazı 4 ilk sünnet, 2 farz ve 4 son sünnet olmak üzere 10 rekâttır. Bazı kaynaklarda son sünnetten sonra 2 sünnet daha kılındığı rivayet edilir.",
  "Sehiv secdesi nedir": "Namazda unutma veya yanılma sebebiyle yapılan eksiklik/fazlalığı telafi eden iki secdedir.",
  "Ne zaman yapılır": "Namazın sünnetlerinden birinin unutulması gibi hallerde, son oturuşta Tahiyyât’tan sonra sağa selam verilir ve iki secde ile telafi edilir.",
  "Nasıl yapılır": "Son oturuşta Tahiyyât okunur, sağa selam verilir, iki secde yapılır, tekrar oturulur; Tahiyyât, salavât ve dua okunup iki tarafa selam verilir.",
  "Sehiv secdesini gerektiren durumlar": "Namazın sünnet veya vaciplerinden birinin bilerek yapılmaması ya da unutulması sehiv secdesini gerektirebilir. Ayrıntılar için güvenilir bir ilmihale başvurulmalıdır.",
  "Sehiv secdesini gerektirmeyen durumlar": "Namazın farzlarından birinin terk edilmesi sehivle telafi edilemez; namazın yeniden kılınması gerekir.",
  "Sehiv secdesinde yanılma": "Sehiv secdesi sırasında yanılma olursa ayrı bir sehiv secdesi gerekmez; namaz tamamlanır.",
  "Önden veya arkadan bir şey çıkması": "İdrar, gaita, meni gibi şeylerin çıkması abdesti bozar.",
  "Yellenmek": "Arkadan gaz çıkarmak abdesti bozar.",
  "Uyku": "Yatarak, dayanarak veya derin uykuya dalarak uyumak abdesti bozar.",
  "Bayılmak veya delirmek": "Şuur kaybı abdesti bozar.",
  "Kan veya irin gibi sıvıların yayılması": "Vücuttan çıkan kan, irin gibi necasetin namaza engel olacak kadar yayılması abdesti bozar.",
  "Ağız dolusu kusmak": "Ağız dolusu kusmak abdesti bozar.",
  "Cinsel ilişki": "Cinsel ilişki hem abdesti hem de guslü gerektirir.",
  "Hayız veya nifas hâli": "Kadınlarda hayız veya nifas başlaması abdesti bozar.",
  "Cünüplük (meni çıkması)": "Şehvetle meni çıkması guslü gerektirir.",
  "İhtilam (uykuda meni çıkması)": "Uykuda meni çıkması (ihtilam) guslü gerektirir.",
  "Hayız hâlinin sona ermesi": "Kadınlarda hayız hâli bittikten sonra gusletmek gerekir.",
  "Nifas hâlinin sona ermesi": "Lohusalık (nifas) hâli bittikten sonra gusletmek gerekir.",
  "Farz oruç (Ramazan)": "Ramazan ayı orucu, oruç tutmakla yükümlü her Müslümana farzdır.",
  "Vacip oruç (Kaza, adak)": "Kaza veya adak sebebiyle tutulması gereken oruçlar vacip oruçlardandır.",
  "Nafile oruç": "Ramazan dışında sevap kazanmak amacıyla tutulan oruçlardır.",
  "Sünnet oruç": "Pazartesi-Perşembe, Aşure, Şevval ayı oruçları gibi sünnet kabul edilen oruçlar.",
  "Mekruh oruç": "Sadece Cuma veya sadece Cumartesi gibi tek gün tutulan oruçlar bazı âlimlerce mekruh sayılmıştır.",
  "Haram oruç (Bayram günlerinde)": "Ramazan ve Kurban Bayramı günlerinde oruç tutmak haramdır.",
  "Bilerek yiyip içmek": "Oruçlu iken bilerek bir şey yiyip içmek orucu bozar ve kaza gerektirir.",
  "Bilerek kusmak": "Ağız dolusu bilerek kusmak orucu bozar.",
  "Hayız veya nifas başlaması": "Kadınlarda hayız veya nifas hâlinin başlaması orucu bozar; sonrasında kaza gerekir.",
  "Sigara içmek": "Oruçlu iken sigara içmek orucu bozar.",
  "Ağız yoluyla ilaç almak": "Ağız yoluyla ilaç almak orucu bozar.",
  "Boğaza kan gitmesi": "Diş çekimi veya kan aldırma sırasında boğaza kan gitmesi hâlinde oruç bozulabilir; ayrıntılar için ilmihale başvurulmalıdır.",
  "Unutarak yiyip içmek": "Unutarak yiyip içmek orucu bozmaz; kişi orucuna devam eder.",
  "Yalan ve iftira (sevabını giderir)": "Yalan ve iftira orucu bozmaz; ancak orucun sevabını azaltır.",
  "Fakirler": "Nisap miktarından az mala sahip olan veya hiç malı olmayan Müslümanlar zekât alabilir.",
  "Miskinler": "Hiçbir şeyi olmayan, çok zor durumda olan kimseler zekât alabilir.",
  "Zekât toplama görevlileri": "Zekâtı toplamak ve dağıtmakla görevli kişiler zekât alabilir.",
  "Kalpleri İslam’a ısındırılacak olanlar": "İslam’a ısındırılmak istenen veya İslam’a bağlılığı güçlendirilmek istenen kişiler zekât alabilir.",
  "Köleler (klasik dönem)": "Klasik dönemde özgürlüğüne kavuşmak isteyen köleler zekât alabilirdi. Günümüzde bu hüküm doğrudan uygulanmaz; ağır borç altındaki kişiler “borçlular” sınıfında değerlendirilir.",
  "Borçlular": "Borcu sebebiyle zor durumda olan kimseler zekât alabilir.",
  "Allah yolunda olanlar": "Allah yolunda ilim, davet veya cihat gibi hizmetlerde bulunanlar zekât alabilir.",
  "Yolda kalmışlar": "Yolculuk sırasında maddi sıkıntıya düşen kimseler zekât alabilir.",
  "Zenginler": "Nisap miktarından fazla mala sahip olan zenginlere zekât verilmez.",
  "Güçlü ve çalışabilecek durumda olanlar": "Sağlıklı ve çalışabilecek durumda olan yoksullara, çalışmıyor olmaları sebebiyle zekât verilmesi uygun görülmez.",
  "Zekât verenin anne-babası ve üstsoyu": "Kişi anne-babasına, dede-nine gibi üstsoyuna zekât veremez.",
  "Zekât verenin çocukları ve altsoyu": "Kişi çocuklarına, torunlarına zekât veremez.",
  "Zekât verenin eşi": "Kişi eşine zekât veremez.",
  "Tevhid nedir": "Tevhid, Allah’ın bir ve tek olduğuna, eşi ve benzeri bulunmadığına, kâinatın tek yaratıcısı ve tek ilâhı olduğuna inanmaktır. İslam’ın temeli olup tüm peygamberlerin tebliğ ettiği esasların başıdır. Kelime-i şehadetin ilk bölümü olan “Lâ ilâhe illallah” tevhidin öz ifadesidir.",
  "Tevhidin kısımları": "Klasik kelam âlimleri tevhidi üç boyutta ele alır: Rubûbiyet tevhidi (Allah’ın yaratıcı, tek idareci ve rızık verici olduğuna iman), Ulûhiyet tevhidi (ibadete layık tek ilâhın Allah olduğuna iman) ve Esmâ-Sıfât tevhidi (Allah’ın isim ve sıfatlarında eşsiz ve benzersiz olduğuna iman).",
  "İmanın tanımı ve amelle ilişkisi": "İman; kalp ile tasdik, dil ile ikrar ve amelle desteklenen bir bütündür. Ehl-i sünnete göre iman, ibadet ve itaatle artar, günah ve isyanla zayıflar. Ancak büyük günah işlemek kişiyi İslam dairesinden çıkarmaz; tövbe kapısı her zaman açıktır.",
  "Şirk nedir, çeşitleri nelerdir": "Şirk, Allah’a ait olan ilahlık, yaratıcılık veya ibadet hakkını başka bir varlığa vermektir. İslam’da en büyük günah sayılır. Büyük şirk kişiyi İslam dairesinden çıkarır; küçük şirk (riya, gösteriş gibi) ise imanı zayıflatır ve amelin sevabını azaltır.",
  "Münafıklık ve küfür sınırı": "Münafıklık, inanmadığı hâlde Müslüman görünmektir. İtikâdî münafıklık İslam’dan çıkarır; amelî münafıklık ise imanı zayıflatır ve kişi İslam dairesinde kalır. Küfür ise iman esaslarını inkâr etmektir; kişiyi dinden çıkarır. Bu sınırların tespiti için samimiyetle ilim öğrenmek ve ehline danışmak esastır.",
  "Melek nedir, mahiyeti nasıldır": "Melekler; Allah’ın nurdan yarattığı, gözle görülmeyen, cinsiyeti olmayan, yemeyen-içmeyen, kendilerine verilen emirleri eksiksiz yerine getiren ve günah işlemeyen şuurlu varlıklardır. Vahiy, kâinatın işleyişi ve insan hayatıyla ilgili görevleri vardır.",
  "Meleklerin ortak özellikleri": "Melekler masumdur; günah işlemez ve emrolunmadıkları işi yapmazlar. Çok hızlı hareket edebilir, Allah’ın izniyle farklı şekillere girebilirler. Sayıları yalnızca Allah tarafından bilinir; ibadetle meşguldürler ve asla isyan etmezler.",
  "Dört büyük melek ve görevleri": "Cebrâil (a.s.) peygamberlere vahiy getirir; Mîkâil (a.s.) tabiat olayları, rızık ve yağmurla ilgili emirleri uygular; İsrâfil (a.s.) kıyamet günü sûra üflemekle görevlidir; Azrâil (a.s.) eceli gelenlerin ruhunu alır. Bu dört melek “melek-i mukarrebîn” olarak da anılır.",
  "Kirâmen Kâtibîn ve sorgu melekleri": "Her insanın sağında ve solunda iki melek bulunur; biri iyilikleri, diğeri kötülükleri yazar. Bunlara Kirâmen Kâtibîn denir. Kabirde ise Münker ve Nekir isimli iki melek sorgu ile görevlidir.",
  "Meleklere imanın insan hayatına etkisi": "Meleklere iman, kişide sorumluluk bilinci, iyiliğe teşvik ve kötülükten sakınma duygusu oluşturur. Amellerin kayıt altına alındığını bilmek, kişiyi daha dikkatli ve ahlaklı davranmaya yönlendirir. Ayrıca kâinatın düzenli bir şekilde idare edildiğini fark ettirir.",
  "Peygamber nedir, niçin gönderilmiştir": "Peygamber, Allah’ın insanlar arasından seçip kendi mesajlarını tebliğ etmekle görevlendirdiği seçkin kuldur. Peygamberler beşer olup vahiy dışında diğer insanlar gibidir; ancak günahtan korunmuşlardır. İnsanlara tevhid inancını, ibadet esaslarını ve güzel ahlakı öğretmek için gönderilmişlerdir.",
  "Nebî ile resûl arasındaki fark": "Nebî, kendisine vahiy gelen ve önceki şeriatı devam ettiren peygamberdir. Resûl ise yeni bir şeriat ve kitapla gönderilen peygamberdir. Bu tanıma göre her resûl nebidir; ancak her nebi resûl değildir.",
  "Peygamberlerin ortak sıfatları": "Peygamberlerin ortak sıfatları beştir: Sıdk (doğru sözlülük), Emânet (güvenilirlik), Tebliğ (Allah’ın emirlerini eksiksiz iletme), Fetânet (yüksek akıl ve zekâ) ve İsmet (büyük günahlardan korunmuşluk). Bu sıfatlar onların güvenilir rehberler olduğunu gösterir.",
  "Ulü’l-azm peygamberler": "Ulü’l-azm; en büyük sıkıntılara göğüs geren, yeni şeriatlarla gönderilen ve üstün azim gösteren beş peygambere denir: Hz. Nûh, Hz. İbrâhim, Hz. Mûsâ, Hz. Îsâ ve Hz. Muhammed (s.a.v.). Bu peygamberler, risalet zincirinin en önemli halkalarıdır.",
  "Hz. Muhammed’in nübüvvet özellikleri": "Hz. Muhammed (s.a.v.), peygamberlerin sonuncusudur; kendisinden sonra peygamber gelmeyecektir. Tüm insanlığa gönderilmiş, risaleti kıyamete kadar geçerli olan “hâtemü’n-nebiyyîn”dir. Kendisine Kur’ân-ı Kerîm vahyedilmiş; en büyük mucizesi de Kur’ân olmuştur.",
  "Dört büyük kitap ve peygamberleri": "Allah tarafından peygamberlere indirilen dört büyük kitap vardır: Tevrat (Hz. Mûsâ), Zebur (Hz. Dâvûd), İncil (Hz. Îsâ) ve Kur’ân-ı Kerîm (Hz. Muhammed). Bunların dışında bazı peygamberlere küçük ilahî sayfalar (suhuf) verilmiştir.",
  "Tevrat, Zebur ve İncil’in ortak özellikleri": "Bu üç kitap, kendi dönemlerine ait ilahî vahiylerdir ve asli hallerinde hak üzereydiler. Ancak zamanla tahrif edilmiş, değiştirilmiş ve orijinal metinleri korunamamıştır. Bu kitaplardaki bazı hakikatler Kur’ân tarafından tasdik edilmiş, bazı tahrif edilmiş hükümler ise düzeltilmiştir.",
  "Kur’ân-ı Kerîm’in temel özellikleri": "Kur’ân-ı Kerîm, Hz. Muhammed’e vahyedilen son ilahî kitaptır. Kıyamete kadar korunacağı Allah tarafından garanti edilmiştir; hiçbir değişikliğe uğramamıştır. Tüm insanlığa hitap eder, evrensel ve son şeriattır. Hem lafzı hem de manası itibarıyla mucizedir.",
  "Suhuf nedir, hangi peygamberlere verilmiştir": "Suhuf, büyük kitaplardan önce bazı peygamberlere verilen küçük ilahî sayfalardır. Rivayete göre Hz. Âdem’e 10, Hz. Şît’e 50, Hz. İdrîs’e 30 ve Hz. İbrâhim’e 10 suhuf verilmiştir. Günümüze asli halleriyle ulaşmamışlardır.",
  "Ahiret nedir, niçin inanılır": "Ahiret, ölümden sonra başlayan ebedî hayattır. Kur’an’da pek çok âyette ahiret inancı vurgulanır. Ahiret inancı, insanın dünyadaki davranışlarının bir hesabı olduğu bilinciyle ahlaklı yaşamasını sağlar. Aynı zamanda ümit ve sabır kaynağıdır.",
  "Kabir hayatı ve berzah": "Berzah, ölüm ile kıyamet arasındaki geçiş dönemidir. Kabirde insan ruhu belli bir idrak içinde olur; iyi kullar huzur, kötüler sıkıntı içinde olurlar. Kabir hayatının mahiyeti tam olarak bilinmez; ancak Kur’an ve hadislerde bildirilen esaslar çerçevesinde kabul edilir.",
  "Kıyamet ve yeniden diriliş": "Kıyamet, İsrâfil’in sûra üflemesiyle başlayacak olan kozmik son durumdur. Ardından yeniden diriliş (ba’s) gerçekleşecek, tüm insanlar Allah’ın huzurunda toplanacaktır. Bu, Allah’ın kudretinin bir göstergesi ve her insanın hesap vereceği kesin bir gerçektir.",
  "Mahşer, mîzân ve sırat": "Mahşer, yeniden dirilen insanların toplanacağı büyük meydandır. Mîzân, amellerin tartılacağı adalet ölçüsüdür. Sırat, cehennem üzerinden cennete uzanan köprüdür; müminler kolaylıkla geçerken, inkârcılar zorlukla karşılaşırlar. Bu merhaleler Kur’an ve hadislerde bildirilmiştir.",
  "Cennet ve cehennem": "Cennet, iyi kulların ebedî mükâfat yurdudur; cehennem ise inkâr ve isyanda ısrar edenlerin cezalandırılacağı yerdir. Müminler için cennet nihai mutluluk; tövbe edip iman üzere ölen her insan için ümit kapısı açıktır. Cennet ve cehennem ebedîdir; ancak bazı günahkâr müminler cezalarını çektikten sonra cennete girebilirler.",
  "Farz namazlar": "Günde beş vakit namaz (sabah, öğle, ikindi, akşam, yatsı) her yükümlü Müslümana farzdır. Cuma namazı da cuma günü öğle namazı yerine farz olarak kılınır. Farz namazların inkârı kişiyi dinden çıkarır; tembellik sebebiyle kılmamak ise büyük günahtır.",
  "Vacip namazlar": "Hanefî mezhebinde vacip, farz kadar kesin olmayan ancak sünnetten daha kuvvetli olan hükümdür. Vitir namazı ve bayram namazları Hanefî’de vacip kabul edilir. Vacibin inkârı dinden çıkarmaz; ancak özürsüz terk edilmesi günah ve kazayı gerektirir.",
  "Sünnet namazlar": "Sünnet namazlar, farz namazlara eşlik eden ve Peygamberimizin devamlı kıldığı namazlardır. “Sünnet-i müekkede” (kuvvetle tavsiye edilen) ve “sünnet-i gayr-i müekkede” (tavsiye edilen) olarak iki kısımdır. Beş vaktin sünnetleri genellikle müekkededir; ancak ikindi ve yatsının ilk sünnetleri gayr-i müekkede kabul edilir.",
  "Nâfile namazlar": "Nâfile; farz ve vacip dışında, sevap kazanmak amacıyla kılınan gönüllü namazlardır. Kuşluk (duhâ), teheccüd, istihâre, tesbih ve hâcet namazları bunlara örnektir. Nafile namazlar, farz namazlardaki eksiklikleri tamamlar ve manevi dereceleri yükseltir.",
  "Kaza namazı": "Kaza namazı, vaktinde kılınamayan farz veya vacip namazların sonradan kılınmasıdır. Özürsüz terk edilen namazlar için kaza gerekir ve geciktirmek ayrıca günahtır. Mazeret (uyku, unutma gibi) sebebiyle kaçırılan namazın da kazası yapılır. Nafile namazlar için kaza gerekmez.",
  "Cemaatle namaz": "Cemaatle namaz, imam ve en az bir kişinin birlikte kıldığı namazdır. Farz namazlarda cemaat sünnet-i müekkede olup büyük sevap içerir. Cemaatte imama uyma şartları, safların düzeni ve imamın arkasında yapılması gerekenler fıkhî olarak belirlenmiştir. Camide cemaate katılmak ayrıca sosyal birlik ve dayanışmayı güçlendirir.",
  "Hac nedir, kimlere farzdır": "Hac, ömürde bir kez olmak üzere imkânı olan her Müslümana farzdır. Haccın farz olması için şu şartlar gereklidir: Müslüman olmak, akıl sağlığı, ergenlik çağına gelmiş olmak, hür olmak, yol güvenliği ve maddi imkân. Hac, belirli zaman diliminde (Zilhicce ayı) Mekke ve çevresindeki kutsal mekânlarda yapılan ibadettir.",
  "Haccın farzları": "Haccın üç farzı vardır: İhrâma girmek (niyet), Arafat’ta vakfe yapmak (Zilhicce’nin 9. günü) ve Kâbe’yi tavaf etmek (ziyaret tavafı). Bu üç farzdan birinin yapılmaması haccı geçersiz kılar.",
  "Haccın vacipleri": "Haccın vacipleri arasında şunlar sayılır: Saç tıraşı olmak veya saçı kısaltmak, Mina’da şeytan taşlamak, kurban kesmek (temettû ve kırân haccında), Safâ ile Merve arasında sa’y yapmak, ihram yasaklarından sakınmak. Vaciplerden birinin terk edilmesi ceza (dem) gerektirir; ancak haccı bozmaz.",
  "Umre nedir, hükmü nedir": "Umre, belirli bir zaman dilimiyle sınırlı olmayan; ihrama girip Kâbe’yi tavaf etmek ve Safâ-Merve arasında sa’y yapmaktan ibaret olan bir ibadettir. Hanefî’de sünnet-i müekkede; Şâfiî ve Hanbelî mezheplerinde ise ömürde bir kez farzdır.",
  "İhram ve yasakları": "İhram, hac veya umre niyetiyle normalde mubah olan bazı fiilleri kendine yasaklamaktır. İhramlı kişi; saç-sakal kesemez, tırnak kesemez, koku sürünemez, evlenemez, cinsel ilişkide bulunamaz, avlanamaz, dikilmiş dikişli elbise giyemez (erkekler). Bu yasaklardan birinin ihlali ceza gerektirir.",
  "Tavaf, sa’y ve Arafat vakfesi": "Tavaf, Kâbe’nin etrafında yedi kez dönmektir. Sa’y, Safâ ile Merve arasında yedi kez gidip gelmektir. Arafat vakfesi ise Zilhicce’nin 9. günü Arafat’ta bir süre durmaktır; hac menasikinin en önemli rüknüdür. Bu üç merasim, hac ve umrenin temel unsurlarıdır.",
  "İslam ahlakının temeli": "İslam ahlakı; Kur’an, sünnet ve İslam âlimlerinin ortaya koyduğu temel değerler üzerine kurulmuştur. Ahlakın temeli; iman, takva, doğruluk, emanet ve Allah’a karşı sorumluluk bilincidir. Peygamberimiz (s.a.v.) “Ben ancak güzel ahlakı tamamlamak için gönderildim” buyurmuştur.",
  "Dürüstlük ve doğru sözlülük": "Dürüstlük; sözde, özde ve amelde doğru olmaktır. Yalan söylememek, verdiği sözü tutmak, gerçeği gizlememek Müslümanın temel ahlaki özellikleridir. Kur’an’da “Ey iman edenler! Allah’a karşı gelmekten sakının ve doğru söz söyleyin” (Ahzâb, 70) buyrulur.",
  "Emanet ve güvenilirlik": "Emanet, kendisine bırakılan malı, sırrı, bilgiyi veya sorumluluğu korumaktır. Peygamberimiz “Emaneti olmayanın imanı yoktur” buyurmuştur. Müslüman, hem maddi hem manevi emanetleri en iyi şekilde koruyan güvenilir bir kişidir.",
  "Adalet ve hakkaniyet": "Adalet, her hak sahibine hakkını vermek; hakkaniyet ise aynı durumdaki kişilere eşit davranmaktır. Adalet, kişisel duygulardan bağımsız uygulanmalıdır. Kur’an “Bir topluluğa olan kininiz sizi adaletsizliğe sürüklemesin” (Mâide, 8) buyurur. İslam’da adalet, sosyal hayatın temelidir.",
  "Merhamet ve şefkat": "Merhamet, acı çekene şefkatle yaklaşmak ve onu rahatlatmaya çalışmaktır. Peygamberimiz “Merhamet etmeyene merhamet edilmez” buyurmuştur. Merhamet; çocuklara, yaşlılara, hayvanlara ve tüm mahlûkata karşı gösterilir. Ancak merhamet, hakkın kaybedilmesine sebep olacak kadar sınırsız değildir.",
  "Tevazu ve alçakgönüllülük": "Tevazu, kendini başkalarından üstün görmemek, kibirden sakınmaktır. Alçakgönüllü kişi, hem Allah’a karşı hem de insanlara karşı mütevazı davranır. Peygamberimiz “Kim Allah için alçakgönüllü olursa, Allah onu yükseltir” buyurmuştur. Kibir ise ahlaki hastalıkların başında gelir."
};

export const EXPLANATIONS_EN = {
  "Allah’a inanmak": "To believe in Allah's existence, His oneness, and that He is the only deity worthy of worship.",
  "Meleklere inanmak": "To believe in the angels created by Allah, who carry out the duties assigned to them.",
  "Kitaplara inanmak": "To believe in the original divine books that Allah revealed to His prophets. The Holy Qur'an is the fundamental book of Muslims.",
  "Peygamberlere inanmak": "To believe in the prophets whom Allah sent to guide people.",
  "Ahiret gününe inanmak": "To believe in the resurrection after death, the Day of Reckoning, and the life of the Hereafter.",
  "Kadere inanmak": "To believe that Allah knows and decrees everything. This belief does not eliminate a person's own choice and responsibility.",
  "Kelime-i şehadet getirmek": "To bear witness that Allah is one and that Prophet Muhammad is the Messenger of Allah.",
  "Namaz kılmak": "A Muslim's performance of the prayer at its appointed times, in accordance with its conditions and essential parts.",
  "Ramazan orucunu tutmak": "During the month of Ramadan, the person obligated to fast refrains from things that break the fast, from the first light of dawn until sunset.",
  "Zekât vermek": "Giving a defined portion of wealth that meets the required conditions to those who are religiously eligible to receive zakat.",
  "Gücü yetenin hacca gitmesi": "The performance of the hajj by a Muslim who meets conditions such as health, financial means and safety of the journey.",
  "Hadesten taharet": "Purification from ritual impurity through wudu or ghusl, which is required for acts of worship such as the prayer.",
  "Necasetten taharet": "Cleansing the body, clothing and place of prayer from substances that are religiously impure.",
  "Setr-i avret": "Covering the parts of the body that must be covered during the prayer, in accordance with religious standards.",
  "İstikbal-i kıble": "Turning toward the qibla during the prayer. The rulings for incapacity or similar special circumstances are assessed separately.",
  "Vakit": "Performing each obligatory prayer within the time appointed for it.",
  "Niyet": "Determining the prayer in the heart and being conscious of which act of worship is being performed.",
  "İftitah tekbiri": "Beginning the prayer by saying 'Allahu akbar'.",
  "Kıyam": "Standing in the obligatory prayer for those who are able to do so.",
  "Kıraat": "Fulfilling the recitation of the Qur'an that is required in the prayer.",
  "Rükû": "Fulfilling the essential part of bowing by inclining to the required extent in the prayer.",
  "Secde": "Performing prostration properly in the prayer.",
  "Ka’de-i ahîre": "The final sitting at the end of the prayer, for the duration and in the manner determined by the relevant school of law.",
  "Yüzü yıkamak": "In wudu, washing the face from the normal hairline down to below the chin and between the two ears.",
  "Kolları dirseklerle birlikte yıkamak": "In wudu, washing both arms, including the elbows.",
  "Başın dörtte birini mesh etmek": "In the Hanafi school, wiping at least a quarter of the head with a wet hand during wudu.",
  "Ayakları topuklarla birlikte yıkamak": "In wudu, washing both feet, including the ankles.",
  "Ağzı yıkamak": "According to the Hanafi school, washing the inside of the mouth with water during ghusl.",
  "Burnu yıkamak": "According to the Hanafi school, bringing water into the inner part of the nose during ghusl.",
  "Bütün bedeni yıkamak": "Bringing water to the whole body during ghusl so that no dry spot remains.",
  "Teyemmüme niyet etmek": "When water is unavailable or there is a valid obstacle to using it, to intend tayammum in accordance with religious conditions.",
  "Yüzü ve kolları mesh etmek": "In tayammum, wiping the face and arms with a suitable clean material of the earth kind, in accordance with one's school of law.",
  "Tevhid nedir": "Tawhid is the belief that Allah is one and unique, that He has no equal or likeness, and that He is the sole creator and sole deity of the universe. It is the foundation of Islam and the foremost of the principles conveyed by all the prophets. The first part of the testimony of faith, 'La ilaha illallah' (there is no deity but Allah), is the essential expression of tawhid.",
  "Tevhidin kısımları": "Classical theologians discuss tawhid in three dimensions: the oneness of Lordship (belief that Allah is the creator, the sole administrator, and the provider of sustenance), the oneness of Divinity (belief that Allah is the only deity worthy of worship), and the oneness of Names and Attributes (belief that Allah is unique and incomparable in His names and attributes).",
  "İmanın tanımı ve amelle ilişkisi": "Faith is a whole composed of affirmation by the heart, declaration by the tongue, and support through deeds. According to Ahl al-Sunnah, faith increases through worship and obedience and weakens through sin and disobedience. However, committing a major sin does not take a person outside the fold of Islam; the door of repentance is always open.",
  "Şirk nedir, çeşitleri nelerdir": "Shirk is attributing to another being what belongs to Allah: divinity, creative power, or the right to be worshipped. It is regarded as the greatest sin in Islam. Major shirk takes a person outside the fold of Islam, while minor shirk (such as showing off) weakens faith and diminishes the reward of deeds.",
  "Münafıklık ve küfür sınırı": "Hypocrisy (nifaq) is appearing as a Muslim while not believing. Hypocrisy in belief takes a person out of Islam, whereas hypocrisy in action weakens faith and the person remains within the fold of Islam. Disbelief (kufr), on the other hand, is denying the principles of faith and takes a person out of the religion. To determine these boundaries, it is essential to sincerely seek knowledge and consult those qualified.",
  "Melek nedir, mahiyeti nasıldır": "Angels are conscious beings created by Allah from light. They are invisible to the eye, have no gender, do not eat or drink, carry out the commands given to them without fail, and do not commit sin. They have duties relating to revelation, the functioning of the universe, and human life.",
  "Meleklerin ortak özellikleri": "Angels are sinless; they do not commit sin and do not do what they are not commanded. They can move very swiftly and, by Allah's permission, assume different forms. Their number is known only to Allah; they are occupied with worship and never disobey.",
  "Dört büyük melek ve görevleri": "Jibril (Gabriel) brings revelation to the prophets; Mikail (Michael) carries out the commands concerning natural events, sustenance, and rain; Israfil is charged with blowing the horn on the Day of Judgment; Azrail (the angel of death) takes the souls of those whose appointed time has come. These four angels are also called 'melek-i mukarrebîn' (the angels brought near).",
  "Kirâmen Kâtibîn ve sorgu melekleri": "Two angels accompany every person, one on the right and one on the left; one records good deeds and the other records bad deeds. They are called Kiraman Katibin (the noble scribes). In the grave, two angels named Munkar and Nakir are charged with questioning.",
  "Meleklere imanın insan hayatına etkisi": "Belief in angels fosters in a person a sense of responsibility, an encouragement toward good, and a wariness of evil. Knowing that one's deeds are recorded leads a person to act more carefully and morally. It also brings awareness that the universe is governed in an orderly manner.",
  "Peygamber nedir, niçin gönderilmiştir": "A prophet is a chosen servant whom Allah selects from among people and entrusts with conveying His messages. Prophets are human beings and, apart from revelation, are like other people; however, they are protected from sin. They were sent to teach people the belief in tawhid, the principles of worship, and good moral character.",
  "Nebî ile resûl arasındaki fark": "A nabi is a prophet who receives revelation and continues the previous divine law. A rasul is a prophet sent with a new divine law and book. According to this definition, every rasul is a nabi, but not every nabi is a rasul.",
  "Peygamberlerin ortak sıfatları": "The prophets share five attributes: truthfulness (sidq), trustworthiness (amanah), conveying the message (tabligh, delivering Allah's commands completely), intelligence (fatanah, high intellect and wisdom), and protection from major sins (ismah). These attributes show that they are reliable guides.",
  "Ulü’l-azm peygamberler": "Ulul Azm refers to the five prophets who endured the greatest hardships, were sent with new divine laws, and displayed outstanding resolve: Nuh (Noah), Ibrahim (Abraham), Musa (Moses), Isa (Jesus), and Muhammad (peace be upon him). These prophets are the most important links in the chain of prophethood.",
  "Hz. Muhammed’in nübüvvet özellikleri": "Prophet Muhammad (peace be upon him) is the last of the prophets; no prophet will come after him. He was sent to all humanity and is 'hatem al-nabiyyin' (the seal of the prophets), whose message remains valid until the Day of Judgment. The Holy Qur'an was revealed to him, and the Qur'an itself is his greatest miracle.",
  "Dört büyük kitap ve peygamberleri": "There are four major books revealed by Allah to the prophets: the Torah (to Musa), the Psalms (to Dawud), the Gospel (to Isa), and the Holy Qur'an (to Muhammad). Besides these, small divine scrolls (suhuf) were given to some prophets.",
  "Tevrat, Zebur ve İncil’in ortak özellikleri": "These three books were divine revelations for their own times and were true in their original form. However, over time they were distorted and altered, and their original texts were not preserved. Some truths in these books are confirmed by the Qur'an, while some altered rulings have been corrected.",
  "Kur’ân-ı Kerîm’in temel özellikleri": "The Holy Qur'an is the final divine book revealed to Prophet Muhammad. Allah has guaranteed that it will be preserved until the Day of Judgment; it has undergone no change. It addresses all humanity and is the universal and final divine law. It is a miracle in both its wording and its meaning.",
  "Suhuf nedir, hangi peygamberlere verilmiştir": "Suhuf are small divine pages given to some prophets before the major books. According to reports, 10 scrolls were given to Adam, 50 to Shith (Seth), 30 to Idris, and 10 to Ibrahim. They have not reached us in their original form.",
  "Ahiret nedir, niçin inanılır": "The Hereafter is the eternal life that begins after death. Belief in the Hereafter is emphasized in many verses of the Qur'an. It enables a person to live morally, conscious that there will be a reckoning for one's actions in this world. It is also a source of hope and patience.",
  "Kabir hayatı ve berzah": "The barzakh is the transitional period between death and the Day of Judgment. In the grave, the human soul has a certain awareness; the righteous servants are in comfort, while the wicked are in distress. The exact nature of the life of the grave is not fully known, but it is accepted within the principles conveyed by the Qur'an and the hadith.",
  "Kıyamet ve yeniden diriliş": "The Day of Judgment is the final cosmic event, which will begin with Israfil blowing the horn. After that, the resurrection (ba'th) will take place, and all people will be gathered before Allah. This is a sign of Allah's power and a certain reality that every person will give account.",
  "Mahşer, mîzân ve sırat": "The mahshar is the great plain where resurrected people will be gathered. The mizan is the scale of justice on which deeds will be weighed. The sirat is the bridge extending over Hell toward Paradise; the believers will cross it with ease, while the disbelievers will face hardship. These stages have been conveyed in the Qur'an and the hadith.",
  "Cennet ve cehennem": "Paradise is the eternal abode of reward for the righteous; Hell is the place where those who persist in denial and rebellion will be punished. For believers, Paradise is the ultimate happiness; for anyone who repents and dies in faith, the door of hope remains open. Paradise and Hell are eternal; however, some sinful believers may enter Paradise after serving their punishment.",
  "İftitah tekbirinde elleri kaldırmak": "It is a sunnah to raise the hands to ear level (for men) or shoulder level (for women) while saying 'Allahu akbar' at the beginning of the prayer.",
  "Kıyamda elleri bağlamak": "It is a sunnah to clasp the hands with the right hand over the left, below the navel for men and on the chest for women.",
  "Sübhâneke duası okumak": "This is the opening supplication recited after starting the prayer and before al-Fatiha.",
  "Eûzü-Besmele çekmek": "It is a sunnah to say 'A'udhu billahi min ash-shaytan ir-rajim' and 'Bismillah ir-Rahman ir-Rahim' before al-Fatiha in every rakah.",
  "Fâtiha’dan sonra zamm-ı sûre okumak": "It is a sunnah to recite a passage from the Qur'an in addition to al-Fatiha in the first two rakahs of the obligatory prayers and in every rakah of the other prayers.",
  "Fâtiha bitince “Âmîn” demek": "It is a sunnah to say 'Amin' after finishing Surah al-Fatiha.",
  "Rükûda üç kere “Sübhâne Rabbiye’l-Azîm” demek": "It is a sunnah to say 'Subhana Rabbiya al-Azim' at least three times while bowing.",
  "Secdede üç kere “Sübhâne Rabbiye’l-A’lâ” demek": "It is a sunnah to say 'Subhana Rabbiya al-A'la' at least three times in prostration.",
  "İki secde arasında oturmak": "It is a sunnah to sit briefly between the two prostrations.",
  "Ka’de-i ûlâ (ilk oturuş)": "The first sitting, performed at the end of the second rakah of prayers consisting of three or four rakahs.",
  "Tahiyyât duası okumak": "This is the 'At-Tahiyyat' supplication recited in every sitting.",
  "Son oturuşta salavât ve dua okumak": "It is a sunnah to recite salawat and appropriate supplications after the Tahiyyat in the final sitting.",
  "Rükû ve secdelere giderken tekbir getirmek": "It is a sunnah to say the takbir when going into bowing and prostration and when rising from them.",
  "Namazda konuşmak": "Speaking deliberately during the prayer invalidates it.",
  "Namazda sesli gülmek": "Laughing aloud during the prayer invalidates the prayer and, according to the Hanafi school, wudu as well.",
  "Namazda yiyip içmek": "Eating or drinking deliberately during the prayer invalidates it.",
  "Kıbleden göğsü çevirmek": "When the chest is turned away from the direction of the qibla, the prayer is invalidated.",
  "Amel-i kesîr (yoğun hareket)": "Moving continuously and excessively for something unrelated to the prayer (amal al-kathir) invalidates it.",
  "Namazın farzlarından birini terk etmek": "Deliberately omitting one of the obligatory acts, such as standing, recitation, bowing or prostration, invalidates the prayer.",
  "Namazda abdestin bozulması": "If wudu is invalidated during the prayer, the prayer is invalidated as well.",
  "Namazda “âh” gibi anlamlı sesler çıkarmak": "Groaning or making meaningful sounds such as 'ah' invalidates the prayer.",
  "İmsak (Sabah namazının başlangıcı)": "The time of the dawn prayer begins with the true dawn (fajr as-sadiq) and continues until sunrise.",
  "Güneş doğuşu (Sabah namazının sonu)": "When the sun begins to rise, the time of the dawn prayer comes to an end.",
  "Öğle (Zeval sonrası)": "The noon prayer time begins when the sun passes its zenith and moves toward the west.",
  "İkindi": "The afternoon prayer time continues from the end of the noon time until sunset.",
  "Akşam (Güneş batışı sonrası)": "The evening prayer time begins when the sun sets.",
  "Yatsı": "The night prayer time begins when the evening time ends and continues until imsak.",
  "Vitir vakti": "The witr prayer is performed after the night prayer; its time ends when the dawn prayer begins.",
  "Kerahat vakitleri": "There are disliked times at sunrise, when the sun is at its zenith, and at sunset. Performing voluntary prayers at these times is not considered appropriate.",
  "Sabah: 2 sünnet + 2 farz": "The dawn prayer consists of 4 rakahs: 2 sunnah and 2 obligatory.",
  "Öğle: 4 ilk sünnet + 4 farz + 2 son sünnet": "The noon prayer consists of 10 rakahs: 4 sunnah before, 4 obligatory and 2 sunnah after.",
  "İkindi: 4 sünnet + 4 farz": "The afternoon prayer consists of 8 rakahs: 4 sunnah and 4 obligatory.",
  "Akşam: 3 farz + 2 sünnet": "The evening prayer consists of 5 rakahs: 3 obligatory and 2 sunnah.",
  "Yatsı: 4 ilk sünnet + 4 farz + 2 son sünnet + 3 vitir": "The night prayer consists of 13 rakahs: 4 sunnah before, 4 obligatory, 2 sunnah after and 3 witr.",
  "Cuma: 4 ilk sünnet + 2 farz + 4 son sünnet": "The Friday prayer consists of 10 rakahs: 4 sunnah before, 2 obligatory and 4 sunnah after. Some sources report that 2 more sunnah rakahs are performed after the final sunnah.",
  "Farz namazlar": "The five daily prayers (dawn, noon, afternoon, evening and night) are obligatory for every accountable Muslim. The Friday prayer is also obligatory on Fridays in place of the noon prayer. Denying the obligatory prayers takes a person out of the religion, while neglecting them out of laziness is a major sin.",
  "Vacip namazlar": "In the Hanafi school, wajib is a ruling that is not as certain as obligatory but is stronger than sunnah. The witr prayer and the Eid prayers are considered wajib by the Hanafis. Denying a wajib act does not take a person out of the religion, but omitting it without excuse is a sin and requires making it up.",
  "Sünnet namazlar": "Sunnah prayers are those performed alongside the obligatory prayers, which the Prophet regularly prayed. They are divided into two categories: sunnah mu'akkadah (strongly recommended) and sunnah ghayr mu'akkadah (recommended). The sunnahs of the five daily prayers are generally mu'akkadah, though the sunnahs before the afternoon and night prayers are considered ghayr mu'akkadah.",
  "Nâfile namazlar": "Nafl prayers are voluntary prayers performed to earn reward, apart from the obligatory and wajib prayers. Examples include the duha (mid-morning), tahajjud, istikhara, tasbih and hajah prayers. Voluntary prayers make up for shortcomings in the obligatory prayers and raise one's spiritual rank.",
  "Kaza namazı": "Qada is the later performance of obligatory or wajib prayers that were missed at their proper time. Prayers omitted without excuse must be made up, and delaying them further is an additional sin. Prayers missed for a valid reason (such as sleep or forgetfulness) are also made up. Voluntary prayers do not need to be made up.",
  "Cemaatle namaz": "Congregational prayer is prayer performed together by an imam and at least one other person. For the obligatory prayers, congregation is a strongly recommended sunnah that carries great reward. The conditions for following the imam, the arrangement of the rows and what must be done behind the imam are defined in Islamic jurisprudence. Joining the congregation at the mosque also strengthens social unity and solidarity.",
  "Sehiv secdesi nedir": "These are two prostrations that make up for an omission or excess caused by forgetfulness or error in the prayer.",
  "Ne zaman yapılır": "In cases such as forgetting one of the sunnahs of the prayer, after the Tashahhud in the final sitting one gives the salutation to the right, and the omission is made up for with two prostrations.",
  "Nasıl yapılır": "In the final sitting the Tashahhud is recited, the salutation is given to the right, two prostrations are performed, and one sits again; then the Tashahhud, salawat and supplication are recited, and the salutation is given to both sides.",
  "Sehiv secdesini gerektiren durumlar": "Deliberately omitting or forgetting one of the sunnah or wajib parts of the prayer may require the prostration of forgetfulness. A reliable catechism (ilmihal) should be consulted for details.",
  "Sehiv secdesini gerektirmeyen durumlar": "Omitting one of the obligatory (fard) parts of the prayer cannot be made up for by the prostration of forgetfulness; the prayer must be performed again.",
  "Sehiv secdesinde yanılma": "If a mistake occurs during the prostration of forgetfulness, a separate prostration of forgetfulness is not required; the prayer is completed.",
  "Önden veya arkadan bir şey çıkması": "The exiting of things such as urine, stool or semen invalidates wudu.",
  "Yellenmek": "Passing gas from the back invalidates wudu.",
  "Uyku": "Sleeping while lying down, leaning on something, or in deep sleep invalidates wudu.",
  "Bayılmak veya delirmek": "Loss of consciousness invalidates wudu.",
  "Kan veya irin gibi sıvıların yayılması": "The spread of impurity such as blood or pus coming from the body, to the extent that it would prevent the prayer, invalidates wudu.",
  "Ağız dolusu kusmak": "Vomiting a mouthful invalidates wudu.",
  "Cinsel ilişki": "Sexual intercourse requires both wudu and ghusl.",
  "Hayız veya nifas hâli": "The onset of menstruation or postnatal bleeding in women invalidates wudu.",
  "Cünüplük (meni çıkması)": "The discharge of semen with desire requires ghusl.",
  "İhtilam (uykuda meni çıkması)": "The discharge of semen during sleep (nocturnal emission) requires ghusl.",
  "Hayız hâlinin sona ermesi": "In women, ghusl becomes necessary after menstruation ends.",
  "Nifas hâlinin sona ermesi": "Ghusl becomes necessary after the postpartum (nifas) period ends.",
  "Niyet etmek": "Intending the act of worship in the heart. The detailed application of tayammum should be learned according to the rulings of one's school of law.",
  "Farz oruç (Ramazan)": "Fasting in the month of Ramadan is obligatory for every Muslim who is obligated to fast.",
  "Vacip oruç (Kaza, adak)": "Fasts that must be observed as make-up (qada) or because of a vow are among the wajib fasts.",
  "Nafile oruç": "These are fasts observed outside Ramadan with the aim of earning reward.",
  "Sünnet oruç": "Fasts regarded as sunnah, such as fasting on Mondays and Thursdays, on Ashura, and in the month of Shawwal.",
  "Mekruh oruç": "Fasts kept on a single day, such as only Friday or only Saturday, have been considered makruh by some scholars.",
  "Haram oruç (Bayram günlerinde)": "Fasting on the days of Eid al-Fitr and Eid al-Adha is forbidden (haram).",
  "Bilerek yiyip içmek": "Deliberately eating or drinking while fasting breaks the fast and requires making it up (qada).",
  "Bilerek kusmak": "Deliberately vomiting a mouthful breaks the fast.",
  "Hayız veya nifas başlaması": "For women, the onset of menstruation (hayd) or postpartum bleeding (nifas) breaks the fast; it must be made up afterwards.",
  "Sigara içmek": "Smoking while fasting breaks the fast.",
  "Ağız yoluyla ilaç almak": "Taking medicine by mouth breaks the fast.",
  "Boğaza kan gitmesi": "If blood reaches the throat during a tooth extraction or blood letting, the fast may be broken; consult a reliable fiqh manual for details.",
  "Unutarak yiyip içmek": "Eating or drinking forgetfully does not break the fast; the person continues fasting.",
  "Yalan ve iftira (sevabını giderir)": "Lying and slander do not break the fast, but they diminish its reward.",
  "Fakirler": "Muslims who own less than the threshold amount (nisab) or nothing at all may receive zakat.",
  "Miskinler": "People who have nothing and are in extreme hardship may receive zakat.",
  "Zekât toplama görevlileri": "Those charged with collecting and distributing zakat may receive zakat.",
  "Kalpleri İslam’a ısındırılacak olanlar": "People who are to be reconciled to Islam, or whose commitment to it is to be strengthened, may receive zakat.",
  "Köleler (klasik dönem)": "In the classical era, slaves seeking freedom could receive zakat. Today this ruling is not applied directly; those under heavy debt are considered in the “debtors” category.",
  "Borçlular": "Those in hardship because of debt may receive zakat.",
  "Allah yolunda olanlar": "Those engaged in services for the sake of Allah such as scholarship, calling to Islam, or struggle may receive zakat.",
  "Yolda kalmışlar": "Travelers who run into financial difficulty during a journey may receive zakat.",
  "Zenginler": "Zakat is not given to the wealthy who own more than the threshold amount (nisab).",
  "Güçlü ve çalışabilecek durumda olanlar": "Giving zakat to the poor who are healthy and able to work is not considered appropriate merely because they are not working.",
  "Zekât verenin anne-babası ve üstsoyu": "A person cannot give zakat to their parents or ancestors such as grandparents.",
  "Zekât verenin çocukları ve altsoyu": "A person cannot give zakat to their children or grandchildren.",
  "Zekât verenin eşi": "A person cannot give zakat to their spouse.",
  "Hac nedir, kimlere farzdır": "Hajj is obligatory once in a lifetime for every Muslim who has the means. The conditions for it being obligatory are: being Muslim, sound mind, having reached puberty, being free, safety of the route, and financial means. Hajj is a worship performed in sacred places in and around Mecca during a specific period (the month of Dhul-Hijjah).",
  "Haccın farzları": "Hajj has three obligatory acts: entering ihram (with intention), standing at Arafat (on the 9th of Dhul-Hijjah), and circumambulating the Kaaba (the tawaf of visitation). Omitting any one of these invalidates the hajj.",
  "Haccın vacipleri": "The required duties of hajj include: shaving the head or trimming the hair, stoning the devil in Mina, offering a sacrifice (in the tamattu' and qiran forms of hajj), performing sa'i between Safa and Marwa, and observing the restrictions of ihram. Omitting one of these requires a penalty (dam), but does not invalidate the hajj.",
  "Umre nedir, hükmü nedir": "Umrah is a worship not confined to a specific time; it consists of entering ihram, circumambulating the Kaaba, and performing sa'i between Safa and Marwa. In the Hanafi school it is a strongly recommended sunnah; in the Shafi'i and Hanbali schools it is obligatory once in a lifetime.",
  "İhram ve yasakları": "Ihram means, with the intention of hajj or umrah, making certain normally permissible acts forbidden to oneself. A person in ihram cannot cut hair or beard, cut nails, apply perfume, marry, have sexual intercourse, hunt, or wear stitched clothing (for men). Violating any of these restrictions requires a penalty.",
  "Tavaf, sa’y ve Arafat vakfesi": "Tawaf is circling the Kaaba seven times. Sa'i is going back and forth between Safa and Marwa seven times. The standing at Arafat is staying at Arafat for a time on the 9th of Dhul-Hijjah; it is the most important pillar of the hajj rites. These three rites are essential elements of hajj and umrah.",
  "İslam ahlakının temeli": "Islamic morality is built on the Qur'an, the sunnah, and the core values set out by Islamic scholars. Its foundation is faith, God-consciousness (taqwa), truthfulness, trustworthiness, and a sense of responsibility before Allah. The Prophet (peace be upon him) said: “I was sent only to perfect good character.”",
  "Dürüstlük ve doğru sözlülük": "Honesty means being true in word, intention, and deed. Not lying, keeping one's promises, and not concealing the truth are fundamental moral traits of a Muslim. The Qur'an says: “O you who believe! Fear Allah and speak words of truth” (Al-Ahzab, 70).",
  "Emanet ve güvenilirlik": "Trustworthiness (amanah) means safeguarding property, secrets, knowledge, or responsibilities entrusted to one. The Prophet said: “There is no faith in one who has no trustworthiness.” A Muslim is a reliable person who protects both material and spiritual trusts in the best manner.",
  "Adalet ve hakkaniyet": "Justice means giving each rightful owner their due; fairness means treating people in the same situation equally. Justice must be applied independently of personal feelings. The Qur'an says: “Let not hatred of a people lead you to injustice” (Al-Ma'idah, 8). In Islam, justice is the foundation of social life.",
  "Merhamet ve şefkat": "Compassion means approaching the suffering with kindness and trying to relieve them. The Prophet said: “He who shows no mercy will be shown no mercy.” Compassion is shown to children, the elderly, animals, and all creation. However, it is not so unlimited as to cause rights to be lost.",
  "Tevazu ve alçakgönüllülük": "Humility means not regarding oneself as superior to others and avoiding arrogance. A humble person behaves modestly both toward Allah and toward people. The Prophet said: “Whoever humbles himself for Allah, Allah raises him.” Arrogance, by contrast, is among the foremost moral diseases.",
  "Allah’ı bir bilmek ve O’nu zikretmek": "This means believing in Allah's oneness and remembering Him.",
  "Helalinden kazanılmış temiz elbise giymek": "This means being mindful of what is lawful and unlawful in one's earnings and clothing.",
  "Abdest almak": "This means purifying oneself in accordance with the obligatory elements of wudu when it is required for acts of worship such as prayer.",
  "Beş vakit namaz kılmak": "This is the accountable Muslim's performance of the five obligatory daily prayers.",
  "Cünüplükten gusletmek": "After situations that require ghusl, this means purifying oneself by washing the whole body according to the religious procedure.",
  "Rızık konusunda Allah’a tevekkül etmek": "This means making lawful effort for one's livelihood while leaving the outcome to Allah and trusting in Him.",
  "Helalinden yiyip içmek": "This means choosing what is religiously lawful in food and drink.",
  "Allah’ın taksimine kanaat etmek": "This is a person's effort, after doing their best, not to belittle the blessings they have and to be content.",
  "Allah’a tevekkül etmek": "This means trusting in Allah after making the necessary effort and leaving the result to Him.",
  "Allah’ın hükmüne razı olmak": "This is a person's acceptance that they cannot control everything and their effort to respond to what befalls them with patience.",
  "Nimetlere şükretmek": "This means appreciating blessings, thanking Allah, and using them in the right way.",
  "Belalara sabretmek": "This means enduring difficulties without falling into despair, making an effort to persevere while avoiding wrong behavior.",
  "Günahlardan tövbe etmek": "This means abandoning the wrong, feeling remorse, and resolving not to repeat it. If the rights of others were violated, making restitution is also important.",
  "İbadetleri ihlasla yapmak": "This means performing worship seeking Allah's pleasure, not for show.",
  "Şeytanı düşman bilmek": "This means being wary of the whisperings that lead a person toward evil and safeguarding one's religious and moral responsibilities.",
  "Kur’an-ı Kerim’i dinî rehber kabul etmek": "This means accepting the Qur'an as the primary source of revelation and striving to learn its meaning.",
  "Ölüme hazırlıklı olmak": "This means living one's life with a sense of responsibility, turning to worship and good deeds, and avoiding violating the rights of others.",
  "İyiliği emretmek ve kötülükten sakındırmak": "This means encouraging good with appropriate words and, when discouraging wrong, observing the principles of wisdom and causing no harm.",
  "Gıybet etmemek ve kötü sözleri dinlememek": "This means avoiding speaking about a person behind their back in a way they would dislike, and avoiding spreading harmful words.",
  "Anne ve babaya iyilik etmek": "This means showing respect and kindness to one's parents, while also knowing the limits of obedience in matters that are religiously wrong.",
  "Akrabaları ziyaret etmek": "This means maintaining family ties, checking on relatives, and helping them as far as one is able.",
  "Emanete ihanet etmemek": "This means protecting the property, knowledge, or responsibility entrusted to one and returning it to its owner as due.",
  "Uygunsuz şaka ve davranışlardan kaçınmak": "This means refraining from jokes and behavior that demean or hurt people or overstep religious and moral limits.",
  "Allah’a ve Resulüne itaat etmek": "This means learning the fundamental sources of Islam and striving to fulfill religious responsibilities consciously.",
  "Günahtan kaçınmak ve Allah’a sığınmak": "This means staying away from wrongdoing, repenting when one errs, and seeking Allah's help.",
  "Allah için sevmek ve Allah için buğzetmek": "This means being guided by moral principles rather than personal interest in one's loves and aversions.",
  "Olaylardan ibret almak": "This means reflecting on events and drawing conclusions, striving not to repeat the same mistakes.",
  "Tefekkür etmek": "This means contemplating creation, life, responsibilities, and Allah's blessings.",
  "İlim öğrenmeye çalışmak": "This means endeavoring to learn beneficial knowledge that helps one fulfill religious and worldly responsibilities correctly.",
  "Kötü zandan sakınmak": "This means refraining from forming bad judgments about others without concrete grounds.",
  "İnsanlarla alay etmemek": "This means not belittling a person because of their appearance, language, situation, or any other trait.",
  "Harama bakmamak": "This means keeping one's gaze within religious and moral limits and striving to respect privacy.",
  "Doğru sözlü olmak": "This means not lying, not distorting the truth, and being honest in one's promises.",
  "Şımarıklık ve azgınlıktan kaçınmak": "This means not belittling others because of power, wealth, or success, and refraining from overstepping limits.",
  "Sihir yapmamak": "This means staying away from magic and sorcery practices prohibited in Islamic tradition.",
  "Ölçü ve tartıda dürüst olmak": "This means measuring quantities accurately in trade, not cheating, and protecting the other party's rights.",
  "Allah’ın azabından korkmak": "This means taking the consequences of wrongdoing seriously and living with a sense of responsibility.",
  "Allah’ın rahmetinden ümit kesmemek": "This means knowing that the door of repentance remains open despite errors and sins.",
  "Yoksullara yardım etmek": "This means giving material or moral support to those in need as far as one is able.",
  "Nefsin haram arzularına uymamak": "This means questioning one's desires and avoiding behavior that is religiously and morally wrong.",
  "İhtiyaç sahibini doyurmak": "This means providing food to the hungry as far as one can and attending to their needs.",
  "Geçimini sağlamak için çalışmak": "This means making lawful effort to meet the legitimate needs of oneself and those in one's care.",
  "Zekât ve öşür yükümlülüklerini yerine getirmek": "Zakat and ushr are financial acts of worship whose conditions and calculation may differ.",
  "Hayız ve nifas dönemlerinde cinsel ilişkiden kaçınmak": "This means observing the relevant religious rulings and learning the details of these special circumstances from a reliable fiqh manual.",
  "Kalbi günahlardan temiz tutmak": "This means striving to purify oneself from arrogance, envy, showing off, and similar vices.",
  "Kibirden sakınmak": "This means not regarding oneself as superior to others, not belittling people, and striving to be humble.",
  "Yetimin malını korumak": "This means protecting the property of a child who has lost a parent from unfair use and safeguarding their rights.",
  "Cinsel davranışlarda haramdan sakınmak": "This means observing the religious and moral limits regarding sexuality.",
  "Farz namazları vaktinde kılmak": "This means performing the prayers at their appointed times and striving not to delay them without reason.",
  "Allah’a şirk koşmamak": "This means not attributing divinity or the right of worship to anyone other than Allah, and believing in His oneness.",
  "Zinadan kaçınmak": "This means observing Islam's rulings on sexual morality and protecting the rights of others.",
  "İçki içmemek": "This means staying away from intoxicating drinks prohibited in Islam.",
  "Yalan yere yemin etmemek": "This means not knowingly swearing to something contrary to the truth to support a claim.",
  "Başkalarının malını haksız yere almamak": "This means not violating another's rights through theft, fraud, seizure, or similar means."
};

export const FALLBACK_EXPLANATION = "Bu madde, ilgili dinî sorumluluğun temel anlamını ifade eder. Ayrıntılı hüküm ve istisnalar için güvenilir bir ilmihal kaynağına başvurabilirsin.";

export const FALLBACK_EXPLANATION_EN = "This entry expresses the basic meaning of the related religious responsibility. For detailed rulings and exceptions, consult a reliable fiqh source.";
