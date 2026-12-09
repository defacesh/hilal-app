// src/data/vedaHutbesiData.js
// Not: Veda Hutbesi adıyla bilinen yaygın Türkçe metin, farklı rivayetlerde
// aktarılan konuşma parçalarının bir araya getirilmiş hâlidir. Bu nedenle
// aşağıdaki metin, tek bir hadis kitabından yapılmış kelimesi kelimesine
// aktarım olarak değerlendirilmemelidir.
// İngilizce alanlar (*En) arayüzde dil İngilizce seçildiğinde kullanılır.

export const VEDA_HUTBESI_INFO = {
  "title": "Veda Hutbesi",
  "date": "9 Zilhicce 10 (Hicrî)",
  "location": "Arafat – Veda Haccı",
  "description": "Resûlullah’ın (s.a.v.) Veda Haccı sırasında Arafat’ta ve hac günlerinin farklı duraklarında insanlara yaptığı konuşmalardan nakledilen temel mesajlar.",
  "historicalContext": "Veda Haccı, hicretin 10. yılında gerçekleşti. Peygamber Efendimiz (s.a.v.), Arafat’ta insanlara hitap ederek canın, malın ve onurun dokunulmazlığını; adaleti, emanet bilincini, aile sorumluluğunu ve kardeşliği hatırlattı.",
  "editorialNote": "Bugün “Veda Hutbesi” adıyla okunan metin, hac günlerinde farklı yerlerde yapılan konuşmalara ait rivayetlerin derlenmiş yaygın bir aktarımıdır. Rivayetlerin lafızları ve sıralaması kaynaklara göre değişebilir. Aşağıdaki başlıklar, ana mesajları anlaşılır bir dille bir araya getirir.",
  "titleEn": "The Farewell Sermon",
  "dateEn": "9 Dhu al-Hijjah 10 (Hijri)",
  "locationEn": "Arafat – Farewell Pilgrimage",
  "descriptionEn": "The core messages narrated from the speeches the Messenger of Allah (pbuh) delivered to people at Arafat and at various stops during the days of the Farewell Pilgrimage.",
  "historicalContextEn": "The Farewell Pilgrimage took place in the 10th year after the Hijrah. The Prophet (pbuh) addressed people at Arafat, reminding them of the inviolability of life, property and honor, and of justice, trustworthiness, family responsibility and brotherhood.",
  "editorialNoteEn": "The text widely known today as the \"Farewell Sermon\" is a compiled transmission of reports from speeches made in different places during the pilgrimage days. The wording and order of the narrations may vary by source. The headings below bring the main messages together in clear language."
};

export const VEDA_HUTBESI_TEXT = [
  {
    "id": "hamd-ve-nasihat",
    "title": "Hamd, Tevhid ve Nasihat",
    "category": "Başlangıç",
    "content": "Hamd Allah’a mahsustur. O’ndan yardım diler, O’ndan bağışlanma isteriz. Allah’a kulluk etmek ve O’nun gösterdiği doğru yolda yürümek, insanın en temel sorumluluğudur.\n\nEy insanlar! Sözlerimi dikkatle dinleyiniz. Bu yılın ardından sizinle burada yeniden buluşup buluşamayacağımı bilmiyorum.",
    "keyMessage": "İnsanın hayatı Allah’a karşı sorumluluk bilinciyle şekillenmeli; hakikat dikkatle dinlenmeli ve öğrenilenler yaşanmalıdır.",
    "keywords": [
      "hamd",
      "tevhid",
      "Allah",
      "nasihat",
      "sorumluluk"
    ],
    "titleEn": "Praise, Tawhid and Counsel",
    "categoryEn": "Introduction",
    "contentEn": "Praise belongs to Allah. We seek His help and His forgiveness. Worshipping Allah and walking the straight path He has shown is the most fundamental responsibility of a human being.\n\nO people! Listen carefully to my words. I do not know whether I will meet you here again after this year.",
    "keyMessageEn": "A person’s life should be shaped by a sense of responsibility toward Allah; truth should be listened to carefully and what is learned should be lived."
  },
  {
    "id": "can-mal-onur",
    "title": "Can, Mal ve Onur Dokunulmazlığı",
    "category": "İnsan hakları",
    "content": "Canlarınız, mallarınız ve onurlarınız; içinde bulunduğunuz günün, ayın ve beldenin dokunulmazlığı gibi saygındır. Bir insanın hayatına, malına ve şerefine haksız yere zarar vermek büyük bir sorumluluktur.",
    "keyMessage": "İnsanın canı, malı ve onuru korunmalıdır. Hiç kimse başkasının hakkını ihlal etme yetkisine sahip değildir.",
    "keywords": [
      "can",
      "mal",
      "onur",
      "hak",
      "dokunulmazlık",
      "adalet"
    ],
    "titleEn": "Inviolability of Life, Property and Honor",
    "categoryEn": "Human rights",
    "contentEn": "Your lives, your property and your honor are as sacred as the inviolability of this day, this month and this place you are in. Wrongfully harming a person’s life, property or honor is a grave responsibility.",
    "keyMessageEn": "A person’s life, property and honor must be protected. No one has the right to violate the rights of another."
  },
  {
    "id": "kardeslik-kan-davalari",
    "title": "Kardeşlik ve Kan Davalarının Kaldırılması",
    "category": "Toplumsal barış",
    "content": "Câhiliye döneminden kalan kan davaları ve intikam anlayışı kaldırılmıştır. Haksızlık, kabile veya aile adına sürdürülen bir düşmanlıkla meşrulaştırılamaz. İnsanlar arasında barışın, adaletin ve kardeşliğin hâkim olması gerekir.",
    "keyMessage": "Geçmişin düşmanlıkları yeni haksızlıklara gerekçe yapılmamalı; intikam yerine adalet ve barış tercih edilmelidir.",
    "keywords": [
      "kan davası",
      "intikam",
      "kardeşlik",
      "barış",
      "adalet"
    ],
    "titleEn": "Brotherhood and the Abolition of Blood Feuds",
    "categoryEn": "Social peace",
    "contentEn": "Blood feuds and the mindset of revenge inherited from the age of ignorance are abolished. Injustice cannot be justified by hostility carried on in the name of a tribe or family. Peace, justice and brotherhood must prevail among people.",
    "keyMessageEn": "The enmities of the past must not be used as excuses for new injustices; justice and peace should be chosen over revenge."
  },
  {
    "id": "emanet-ve-faiz",
    "title": "Emanet, Borç ve Faiz",
    "category": "Kul hakkı",
    "content": "Emanetler mutlaka sahiplerine iade edilmelidir. Câhiliye döneminden kalan faiz uygulamaları kaldırılmış; haksız kazanç ve başkasının malını haksız yere alma yasaklanmıştır. Borç ve alacak ilişkilerinde hakkaniyet gözetilmelidir.",
    "keyMessage": "Emanete riayet etmek, borcu adaletle ödemek ve malî ilişkilerde haksızlıktan kaçınmak müminin sorumluluğudur.",
    "keywords": [
      "emanet",
      "faiz",
      "borç",
      "alacak",
      "kul hakkı",
      "haksız kazanç"
    ],
    "titleEn": "Trusts, Debt and Interest",
    "categoryEn": "Rights of others",
    "contentEn": "Trusts must certainly be returned to their owners. Interest practices inherited from the age of ignorance are abolished; unlawful gain and taking another’s property unjustly are forbidden. Equity must be observed in relations of debt and credit.",
    "keyMessageEn": "Honoring trusts, paying debts justly and avoiding injustice in financial dealings are the responsibilities of a believer."
  },
  {
    "id": "aile-ve-kadin-haklari",
    "title": "Aile Sorumluluğu ve Kadınların Hakları",
    "category": "Aile",
    "content": "Kadınlar hakkında Allah’tan korkulması, onların haklarının gözetilmesi ve aile hayatında güzel muamele esas alınmalıdır. Aile ilişkileri emanet, karşılıklı sorumluluk, merhamet ve hakkaniyet bilinciyle yürütülmelidir.",
    "keyMessage": "Aile hayatında güç değil merhamet; ihmal değil sorumluluk; haksızlık değil güzel muamele esas olmalıdır.",
    "keywords": [
      "kadın",
      "aile",
      "hak",
      "emanet",
      "merhamet",
      "güzel muamele"
    ],
    "titleEn": "Family Responsibility and Women's Rights",
    "categoryEn": "Family",
    "contentEn": "Regarding women, fear of Allah should be observed, their rights should be protected, and kind treatment should be the basis of family life. Family relations should be conducted with a sense of trust, mutual responsibility, mercy and fairness.",
    "keyMessageEn": "In family life, the basis should be mercy, not force; responsibility, not neglect; kind treatment, not injustice."
  },
  {
    "id": "nesep-ve-hukuk",
    "title": "Hakların Korunması ve Sorumluluk",
    "category": "Hukuk ve emanet",
    "content": "İnsanların hakları, aile bağları ve sorumlulukları konusunda adaletli davranılmalıdır. Bir başkasının hakkını sahiplenmek, gerçeği çarpıtmak veya haksız iddiada bulunmak doğru değildir.",
    "keyMessage": "Hak, kişisel çıkarla değiştirilemez. Herkesin hakkı korunmalı ve sorumluluklar dürüstlükle yerine getirilmelidir.",
    "keywords": [
      "hak",
      "hukuk",
      "nesep",
      "adalet",
      "dürüstlük"
    ],
    "titleEn": "Protection of Rights and Responsibility",
    "categoryEn": "Law and trust",
    "contentEn": "People’s rights, family ties and responsibilities should be treated with justice. Claiming another’s right, distorting the truth or making false claims is not right.",
    "keyMessageEn": "A right cannot be exchanged for personal interest. Everyone’s rights must be protected and responsibilities fulfilled honestly."
  },
  {
    "id": "insanlar-arasi-esitlik",
    "title": "İnsanların Eşitliği ve Üstünlük Ölçüsü",
    "category": "Eşitlik",
    "content": "Rab birdir, insanlığın atası Âdem’dir. İnsanlar aynı insanlık ailesinin fertleridir. Bir kişinin başka birine soy, renk, dil veya kavim üzerinden üstünlük taslaması doğru değildir. Allah katındaki değer, takva ve güzel davranışlarla ilgilidir.",
    "keyMessage": "Irk, renk, dil, soy ve makam üstünlük sebebi değildir. İnsanlar birbirlerine karşı saygı ve kardeşlikle davranmalıdır.",
    "keywords": [
      "eşitlik",
      "ırk",
      "renk",
      "dil",
      "takva",
      "insanlık",
      "kardeşlik"
    ],
    "titleEn": "Equality of People and the Measure of Excellence",
    "categoryEn": "Equality",
    "contentEn": "The Lord is one, and the ancestor of humanity is Adam. People are members of the same human family. It is not right for one person to claim superiority over another on the basis of lineage, color, language or nation. Worth in the sight of Allah is related to taqwa and good conduct.",
    "keyMessageEn": "Race, color, language, lineage and rank are not grounds for superiority. People should treat each other with respect and brotherhood."
  },
  {
    "id": "kitap-ve-rehberlik",
    "title": "Allah’ın Kitabına ve Peygamberî Rehberliğe Sarılmak",
    "category": "İman ve rehberlik",
    "content": "Mümin, hayatını Allah’ın kitabının rehberliğinde şekillendirmeli; Resûlullah’ın (s.a.v.) örnekliğini ve sahih sünnetini öğrenip anlamaya gayret etmelidir. Dini bilgi güvenilir kaynaklardan öğrenmek ve öğrendiğini güzel ahlakla yaşamak önemlidir.",
    "keyMessage": "Kur’an’ı anlamak, Peygamberimizin örnekliğini öğrenmek ve bu rehberliği güzel ahlaka dönüştürmek gerekir.",
    "keywords": [
      "Kur’an",
      "Sünnet",
      "rehberlik",
      "ilim",
      "güzel ahlak"
    ],
    "titleEn": "Hold Fast to Allah's Book and the Prophet's Guidance",
    "categoryEn": "Faith and guidance",
    "contentEn": "The believer should shape his life under the guidance of Allah's book; he should strive to learn and understand the example of the Messenger of Allah (pbuh) and his authentic sunnah. It is important to learn religious knowledge from reliable sources and to live what is learned with good character.",
    "keyMessageEn": "Understanding the Qur'an, learning the example of the Prophet and turning that guidance into good character is essential."
  },
  {
    "id": "teblig-ve-sahitlik",
    "title": "Tebliğ, Şahitlik ve Mesajı Ulaştırmak",
    "category": "Sorumluluk",
    "content": "Resûlullah (s.a.v.), kendisini dinleyenlere tebliğ görevini yerine getirip getirmediğini sormuş; orada bulunanların, işittiklerini bulunmayanlara ulaştırmalarını istemiştir. Mesajın doğru anlaşılması ve güvenilir biçimde aktarılması önemlidir.",
    "keyMessage": "Duyulan iyiliği ve doğru bilgiyi emanet bilinciyle paylaşmak; aktarırken sözü çarpıtmamak gerekir.",
    "keywords": [
      "tebliğ",
      "şahitlik",
      "emanet",
      "bilgi",
      "sorumluluk"
    ],
    "titleEn": "Conveying, Bearing Witness and Delivering the Message",
    "categoryEn": "Responsibility",
    "contentEn": "The Messenger of Allah (pbuh) asked those listening whether he had fulfilled his duty of conveying; he asked those present to pass on what they heard to those who were absent. It is important that the message be understood correctly and transmitted reliably.",
    "keyMessageEn": "Sharing the good one hears and correct knowledge with a sense of trust; and not distorting the words when passing them on."
  },
  {
    "id": "son-sahitlik",
    "title": "Son Şahitlik ve Dua",
    "category": "Kapanış",
    "content": "Sahâbîler, Resûlullah’ın (s.a.v.) Allah’ın mesajını tebliğ ettiğine ve kendilerine nasihat ettiğine şahitlik ettiler. Bunun üzerine Peygamber Efendimiz’in Allah’ı şahit tutarak tebliğ görevini yerine getirdiğini vurguladığı rivayet edilir.",
    "keyMessage": "Veda Hutbesi’nin hatırlattığı esaslar, yalnızca dinlenen sözler olarak kalmamalı; günlük hayatta adalet, merhamet ve güzel ahlak olarak yaşanmalıdır.",
    "keywords": [
      "şahitlik",
      "dua",
      "tebliğ",
      "ahlak",
      "amel"
    ],
    "titleEn": "Final Testimony and Dua",
    "categoryEn": "Closing",
    "contentEn": "The Companions testified that the Messenger of Allah (pbuh) had conveyed Allah’s message and advised them. Thereupon it is narrated that the Prophet, with Allah as witness, emphasized that he had fulfilled his duty of conveying.",
    "keyMessageEn": "The principles the Farewell Sermon reminds us of should not remain mere words heard; they should be lived in daily life as justice, mercy and good character."
  }
];

export const VEDA_HUTBESI_THEMES = [
  {
    "id": "hak",
    "title": "Hak ve adalet",
    "description": "Can, mal, onur ve kul hakkını korumak.",
    "icon": "shield-checkmark-outline",
    "titleEn": "Rights and justice",
    "descriptionEn": "Protecting life, property, honor and the rights of others."
  },
  {
    "id": "emanet",
    "title": "Emanet ve dürüstlük",
    "description": "Emaneti sahibine vermek, haksız kazançtan kaçınmak.",
    "icon": "hand-left-outline",
    "titleEn": "Trust and honesty",
    "descriptionEn": "Returning trusts to their owners, avoiding unlawful gain."
  },
  {
    "id": "aile",
    "title": "Merhamet ve aile",
    "description": "Aile içinde güzel muamele ve karşılıklı sorumluluk.",
    "icon": "heart-outline",
    "titleEn": "Mercy and family",
    "descriptionEn": "Kind treatment and mutual responsibility within the family."
  },
  {
    "id": "kardeslik",
    "title": "Kardeşlik ve eşitlik",
    "description": "Soy, renk ve dil ayrımı yapmadan saygı göstermek.",
    "icon": "people-outline",
    "titleEn": "Brotherhood and equality",
    "descriptionEn": "Showing respect without distinction of lineage, color or language."
  }
];

export const PEYGAMBERIMIZI_ANMA = {
  "eyebrow": "Salât ve selâm",
  "title": "Peygamber Efendimizi Anmak",
  "description": "Resûlullah’ı (s.a.v.) sevgi ve hürmetle anmanın güzel yollarından biri ona salât ve selâm getirmek; bir diğeri de merhametini, doğruluğunu ve güzel ahlakını hayatımıza taşımaya çalışmaktır.",
  "salawatArabic": "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
  "salawatLatin": "Allahümme salli ve sellim alâ nebiyyinâ Muhammed.",
  "salawatMeaning": "Allah’ım, Peygamberimiz Muhammed’e salât ve selâm eyle.",
  "practices": [
    {
      "id": "merhamet",
      "title": "Merhameti çoğalt",
      "description": "İnsana, hayvana ve bütün canlılara karşı şefkatli ve incitmeyen bir tutum benimse.",
      "icon": "heart-outline",
      "titleEn": "Multiply mercy",
      "descriptionEn": "Adopt a compassionate, gentle attitude toward people, animals and all living beings."
    },
    {
      "id": "dogruluk",
      "title": "Doğru sözlü ol",
      "description": "Sözünde dur, güvenilir ol ve emaneti sahibine ulaştır.",
      "icon": "checkmark-circle-outline",
      "titleEn": "Be truthful",
      "descriptionEn": "Keep your word, be trustworthy and deliver what is entrusted to its owner."
    },
    {
      "id": "guzel-muamele",
      "title": "Güzel muamele et",
      "description": "Ailene, komşuna ve birlikte yaşadığın insanlara nezaketle davran.",
      "icon": "people-outline",
      "titleEn": "Treat others well",
      "descriptionEn": "Be kind to your family, neighbors and the people you live with."
    },
    {
      "id": "hakkaniyet",
      "title": "Hakkaniyeti gözet",
      "description": "Kendi aleyhine olsa bile adaletten ayrılmamaya gayret et.",
      "icon": "scale-outline",
      "titleEn": "Uphold fairness",
      "descriptionEn": "Strive not to deviate from justice even when it is against yourself."
    }
  ],
  "dua": "Allah’ım! Habibin Muhammed’e salât ve selâm eyle. Bize onu sevgiyle anmayı, güzel ahlakını öğrenmeyi ve öğrendiklerimizi hayatımızda yaşayabilmeyi nasip eyle. Âmin.",
  "eyebrowEn": "Salat and salam",
  "titleEn": "Remembering the Prophet",
  "descriptionEn": "One of the beautiful ways to remember the Messenger of Allah (pbuh) with love and reverence is to send salat and salam upon him; another is to strive to carry his mercy, truthfulness and good character into our lives.",
  "salawatMeaningEn": "O Allah, send blessings and peace upon our Prophet Muhammad.",
  "duaEn": "O Allah! Send blessings and peace upon Your beloved Muhammad. Grant us to remember him with love, to learn his good character, and to live what we learn. Amin."
};

export const VEDA_HUTBESI_REFERENCES = [
  {
    "id": "diyanet-hadislerle-islam",
    "title": "Diyanet – Hadislerle İslâm",
    "detail": "Cilt 5, sayfa 497: Veda Hutbesi ve can, mal dokunulmazlığı.",
    "url": "https://hadislerleislam.diyanet.gov.tr/sayfa.php?CILT=5&SAYFA=497"
  },
  {
    "id": "diyanet-ilmi",
    "title": "Diyanet – Vedâ Hutbesi’ndeki Temel Prensipler ve Kur’ânî Temelleri",
    "detail": "Farklı rivayetlerdeki konuşmaların bir araya getirilmesi ve temel ilkeler üzerine inceleme.",
    "url": "https://www2.diyanet.gov.tr/DiniYay%C4%B1nlarGenelMudurlugu/DergiDokumanlar/Ilmi/2016/2016-%2052_3.pdf"
  },
  {
    "id": "muslim-hajj",
    "title": "Sahîh-i Müslim – Kitâbü’l-Hac",
    "detail": "Câbir b. Abdullah’ın Veda Haccı anlatımı ve Arafat’taki hitaba ilişkin rivayetler."
  },
  {
    "id": "bukhari",
    "title": "Sahîh-i Buhârî",
    "detail": "Veda Haccı, hac menâsiki ve insan haklarına ilişkin rivayetler."
  }
];
