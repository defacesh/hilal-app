// src/data/siyerDataEn.js

export const SIYER_INFO = {
  title: "Sirah al-Nabawiyyah",
  subtitle: "The Blessed Life of Prophet Muhammad (PBUH)",
  description: "The most comprehensive Sirah guide spanning from the Age of Ignorance (Jahiliyyah) through the Prophet's birth, youth, prophethood, expeditions, years of diplomacy, noble character (Shama'il), and farewell.",
  version: "2.0",
  totalPeriods: 12,
  note: "This guide has been prepared based on Ibn Hisham's Al-Sirah al-Nabawiyyah, Ibn Sa'd's Tabaqat, Al-Tabari's History, the hadith collections of Bukhari and Muslim, and contemporary Sirah studies (M. Hamidullah, Ibrahim Saricam, Casim Avci)."
};

export const SIYER_PERIODS = [
  /* ============================================================
     PERIOD 1: PRE-ISLAMIC ERA (JAHILIYYAH)
     ============================================================ */
  {
    id: "pre-islamic-era",
    title: "Pre-Islamic Era (Jahiliyyah)",
    dateRange: "BCE - 571",
    icon: "history",
    events: [
      {
        id: "e1_1",
        title: "Structure of the Arabian Peninsula",
        date: "Pre-Islamic",
        description: "Geographically, the Arabian Peninsula had a desert climate. There was no political unity, and tribalism (asabiyyah) prevailed. Two social classes existed: Bedouins (desert dwellers) and Hadaris (city dwellers). The peninsula was wedged between major empires: the Byzantines to the north, the Sassanids (Persia) to the northeast, and Abyssinia to the south.",
        lesson: "Geography and political fragmentation demonstrate how critical Islam's unifying message was.",
        reference: "Ibn Hisham, Sirah, I, 8-15."
      },
      {
        id: "e1_2",
        title: "Beliefs and Idolatry in Jahiliyyah",
        date: "Pre-Islamic",
        description: "Idolatry dominated society. There were 360 idols around the Kaaba (Hubal, Al-Lat, Al-Manat, and Al-Uzza being the most famous). Christianity, Judaism, Zoroastrianism, and the Hanifs—who followed the monotheistic religion of Prophet Ibrahim—were minorities. Christianity was widespread in Yemen, while Judaism was prevalent in Medina and Khaybar.",
        lesson: "A society that loses the belief in Tawhid (monotheism) stands on the brink of moral collapse.",
        reference: "Ibn al-Kalbi, Kitab al-Asnam; Ibn Hisham, Sirah, I, 60-85."
      },
      {
        id: "e1_3",
        title: "The Noble Lineage (Nasab al-Sharif)",
        date: "Pre-Islamic",
        description: "The lineage of the Prophet (PBUH) traces back to Prophet Ismail (AS) and Prophet Ibrahim (AS). He belonged to the Banu Hashim clan of the Quraysh tribe. His father was Abdullah, and his mother was Aminah bint Wahb. Lineage chain: Muhammad ibn Abdullah ibn Abdul-Muttalib ibn Hashim ibn Abd Manaf...",
        lesson: "Although our Prophet came from the noblest lineage, he emphasized that superiority lies not in ancestry, but in Taqwa (God-consciousness).",
        reference: "Ibn Hisham, Sirah, I, 157-162."
      },
      {
        id: "e1_4",
        title: "Prophet Ibrahim, Ismail, and the Kaaba",
        date: "Historical Background",
        description: "The Kaaba was built by Prophet Ibrahim and his son Prophet Ismail. With the emergence of the Zamzam well and the construction of the Kaaba, Mecca became a sacred center of trade and pilgrimage. The Jurhum tribe settled in the city, followed later by the Quraysh tribe.",
        lesson: "Mecca's sanctity stems from the monotheistic faith that built the Kaaba—a legacy revived centuries later by Prophet Muhammad.",
        reference: "Holy Quran, Al-Baqarah 2/125-127; Ibn Hisham, Sirah, I, 112-125."
      },
      {
        id: "e1_5",
        title: "The Incident of the Elephant and Abdul-Muttalib",
        date: "571",
        description: "Abraha, the governor of Yemen, marched on Mecca with an army supported by elephants to destroy the Kaaba. The Prophet's grandfather, Abdul-Muttalib, took a resolute stance. Flocks of Ababil birds destroyed the army. This event is narrated in Surah Al-Fil of the Quran, and the year of the Prophet's birth is known as the 'Year of the Elephant.'",
        lesson: "Allah is fully capable of protecting His House; the army that came to destroy the Kaaba was annihilated.",
        reference: "Holy Quran, Al-Fil 105/1-5; Ibn Hisham, Sirah, I, 43-56."
      },
      {
        id: "e1_6",
        title: "The Quraysh Tribe and Meccan Governance",
        date: "Pre-Islamic",
        description: "Quraysh was the most powerful tribe in Mecca. Duties within the tribe were divided into roles such as Hijabah (custodianship of the Kaaba's keys), Siqayah (providing water to pilgrims), Rifadah (feeding pilgrims), Nadwah (consultative council), Liwa (banner bearing), and Qiyadah (military command). These roles formed the basis of power struggles.",
        lesson: "Despite the division of duties, justice was absent; Islam replaced tribal partisanship with the consciousness of the Ummah.",
        reference: "Ibn Hisham, Sirah, I, 128-142."
      },
      {
        id: "e1_7",
        title: "Women and Slaves in Jahiliyyah",
        date: "Pre-Islamic",
        description: "Women received no share of inheritance, and female infants were buried alive (wa'd). Male and female slaves were forced into the hardest labor and bought and sold like merchandise. A woman's consent was not sought in marriage, and polygamy was unrestricted.",
        lesson: "Islam introduced revolutionary rulings that protected girls, granted women rights to inheritance and property, and encouraged the emancipation of slaves.",
        reference: "Holy Quran, An-Nahl 16/58-59, At-Takwir 81/8-9; Bukhari, Nikah."
      },
      {
        id: "e1_8",
        title: "Morality and Literature in Jahiliyyah",
        date: "Pre-Islamic",
        description: "Arabs excelled in the art of eloquence (balaghah); poetry competitions were held at the Ukaz fairs, and the winning 'Mu'allaqat al-Sab'a' (Seven Hanging Odes) were hung on the Kaaba walls. Alongside this, lying, deceit, alcohol, gambling, adultery, and blood feuds were widespread, though virtues like generosity, hospitality, and keeping one's word also existed.",
        lesson: "Islam crowned the eloquence of the Arabic language with the miraculous style of the Quran while reforming moral flaws.",
        reference: "Al-Jahiz, Al-Bayan wa al-Tabyin; Ibn Qutaybah, Al-Shi'r wa al-Shu'ara."
      }
    ]
  },

  /* ============================================================
     PERIOD 2: BIRTH, CHILDHOOD, AND YOUTH
     ============================================================ */
  {
    id: "birth-and-youth",
    title: "Birth, Childhood, and Youth",
    dateRange: "571 - 610",
    icon: "baby-carriage",
    events: [
      {
        id: "e2_1",
        title: "Arrival into the World",
        date: "571 (12 Rabi' al-Awwal)",
        description: "He was born in Mecca on the 12th night of Rabi' al-Awwal (Year of the Elephant). His father Abdullah had passed away before his birth. His grandfather named him 'Muhammad' (The Most Praised). Authentic sources record extraordinary signs on the night of his birth, such as the collapse of pillars in Khosrow's palace in Persia and the drying up of Lake Sawa.",
        lesson: "Our Prophet was born an orphan; throughout his life, he showed that orphanhood is not a humiliation, but a means for compassion.",
        reference: "Ibn Hisham, Sirah, I, 157-168; Ibn Sa'd, Tabaqat, I, 100."
      },
      {
        id: "e2_2",
        title: "Wet Nurse Halimah and Shaqq al-Sadr",
        date: "571 - 575",
        description: "Due to Mecca's harsh climate, he was entrusted to Halimah al-Sa'diyyah in the desert as a wet nurse. He became a source of blessing there; their sheep yielded abundant milk, and prosperity entered their home. The splitting and cleansing of his chest (Shaqq al-Sadr) occurred in this desert, interpreted as spiritual preparation for prophethood.",
        lesson: "Allah nurtured His Prophet from a young age with special spiritual upbringing.",
        reference: "Muslim, Iman, 261; Ibn Hisham, Sirah, I, 172-176."
      },
      {
        id: "e2_3",
        title: "Passing of His Mother and Grandfather",
        date: "577 - 579",
        description: "At age 6, while returning from Medina with his mother Aminah, he lost her at Abwa and wept by her grave. He stayed with his grandfather Abdul-Muttalib until age 8. Upon his grandfather's death, he came under the care of his uncle Abu Talib, becoming orphaned of both parents.",
        lesson: "The childhood hardships of our Prophet laid the foundation for his lifelong compassion toward orphans and the destitute.",
        reference: "Ibn Hisham, Sirah, I, 177-180; Bukhari, Jana'iz."
      },
      {
        id: "e2_4",
        title: "Years as a Shepherd",
        date: "575 - 583",
        description: "At a young age, he herded his uncles' sheep. Through the hadith 'Every prophet has herded sheep,' he stated that shepherding is a shared trait of prophethood. Herding teaches patience, responsibility, observation of nature, and gentleness.",
        lesson: "Responsibility and patience are part of an educational process that begins early in life.",
        reference: "Bukhari, Ijarah; Ibn Hisham, Sirah, I, 181."
      },
      {
        id: "e2_5",
        title: "Trade and Monk Bahira",
        date: "583",
        description: "At age 12, he joined his uncle on a trade caravan to Syria. In Bosra, Monk Bahira saw the Seal of Prophethood on him and the miracle of a cloud shading him, warning his uncle to protect him. This event highlights how remarkable young Muhammad's character already was.",
        lesson: "Good character and honesty distinguish a person, even at a young age.",
        reference: "Ibn Hisham, Sirah, I, 187-190; Tirmidhi, Manaqib."
      },
      {
        id: "e2_6",
        title: "The Fijar Wars and Hilf al-Fudul",
        date: "590",
        description: "In his youth, he witnessed the Fijar Wars between Quraysh and Hawazin, though he only gathered arrows and shed no blood. Soon after, he joined the Alliance of the Virtuous (Hilf al-Fudul), established in Mecca to protect the oppressed and uphold the rights of wronged victims.",
        lesson: "Standing beside truth and justice was the defining hallmark of Prophet Muhammad's youth.",
        reference: "Ibn Hisham, Sirah, I, 121-128; Ibn Sa'd, Tabaqat, I, 128-129."
      },
      {
        id: "e2_7",
        title: "Marriage to Khadijah (RA)",
        date: "595",
        description: "His honesty in trade earned him the title 'Muhammad al-Amin.' At age 25, he married the 40-year-old Khadijah (RA). She became the first to believe in him, his earliest supporter, and his most devoted life partner. They had six children: Qasim, Abdullah, Zaynab, Ruqayyah, Umm Kulthum, and Fatimah.",
        lesson: "The foundation of marriage is not age, wealth, or lineage, but moral character and mutual trust.",
        reference: "Bukhari, Nikah; Ibn Hisham, Sirah, I, 188-191."
      },
      {
        id: "e2_8",
        title: "Arbitration at the Kaaba",
        date: "605",
        description: "After the Kaaba's renovation, a dispute over which tribe would place the Black Stone (Hajar al-Aswad) was resolved through his arbitration. He placed the stone on a cloak, had every tribe hold an edge, and placed it himself with his own hands, demonstrating how deeply trusted and respected he was in Mecca.",
        lesson: "Justice and wisdom are the keys to resolving conflicts.",
        reference: "Ibn Hisham, Sirah, I, 192-197."
      },
      {
        id: "e2_9",
        title: "Seclusion in the Cave of Hira",
        date: "605 - 610",
        description: "In the final years before prophethood, he withdrew during Ramadan to the Cave of Hira on Mount Nur for deep contemplation (tahannuth). Troubled by society's idolatry and moral decay, he sought the truth. This served as spiritual preparation for receiving revelation.",
        lesson: "A heart that seeks the truth becomes worthy of receiving divine guidance.",
        reference: "Bukhari, Bad' al-Wahy, 3; Ibn Hisham, Sirah, I, 236-237."
      },
      {
        id: "e2_10",
        title: "His Character in Youth",
        date: "590 - 610",
        description: "Despite living in Jahiliyyah society, he never prostrated to idols, drank alcohol, gambled, or lied. He never cheated in trade or betrayed a trust, earning the title 'Al-Amin' (The Most Trustworthy). He was known as the finest in character, most chaste, and most truthful of his generation.",
        lesson: "Morality is a product of personal choice, not merely the society one lives in.",
        reference: "Ibn Hisham, Sirah, I, 183-186; Ahmad ibn Hanbal, Musnad."
      },
      {
        id: "e2_11",
        title: "Care of Umm Ayman",
        date: "577 - 590",
        description: "Umm Ayman (Barakah), inherited from his father, cared for the Prophet throughout his childhood and youth. He used to address her as 'My mother after my mother.' He looked after her until his passing and raised her son, Usamah ibn Zayd, in his household.",
        lesson: "Our Prophet's loyalty to those who served him lasted throughout his entire life.",
        reference: "Ibn Sa'd, Tabaqat, VIII, 222-226."
      },
      {
        id: "e2_12",
        title: "Mercantile Life and Trustworthiness",
        date: "595 - 610",
        description: "He managed Khadijah's trade caravans, traveling to Syria and Yemen. He strictly observed ethical boundaries in commerce, and his business partners attested to his integrity. This brought substantial profit and further elevated his trustworthiness in society.",
        lesson: "Ethics in trade is the key to success in both this world and the Hereafter.",
        reference: "Ibn Hisham, Sirah, I, 188; Ibn Sa'd, Tabaqat, I, 130."
      },
      {
        id: "e2_13",
        title: "Upbringing of Ali (RA)",
        date: "605 - 610",
        description: "Due to his uncle Abu Talib's financial hardship, the Prophet took his cousin Ali into his household and raised him. Ali grew up under the Prophet's care, became the first child to embrace Islam, and left a profound mark on Islamic history. The Prophet praised him, saying, 'I am the city of knowledge, and Ali is its gate.'",
        lesson: "Caring for and mentoring the young helps nurture the finest members of society.",
        reference: "Tirmidhi, Manaqib; Ibn Sa'd, Tabaqat, I, 134."
      },
      {
        id: "e2_14",
        title: "Adoption of Zayd ibn Harithah",
        date: "605",
        description: "He purchased Khadijah's slave Zayd ibn Harithah, freed him, and adopted him. For a time, Zayd was called 'Zayd ibn Muhammad,' until Islamic rulings abrogated lineage-based adoption, restoring his name to 'Zayd ibn Harithah.' Zayd became one of the Prophet's most devoted companions.",
        lesson: "Islam paved the way for abolishing slavery through education and gradual legal reforms.",
        reference: "Ibn Hisham, Sirah, I, 190; Al-Ahzab 33/4-5."
      }
    ]
  },

  /* ============================================================
     PERIOD 3: THE MECCAN PERIOD AND PROPHETHOOD
     ============================================================ */
  {
    id: "meccan-prophethood",
    title: "The Meccan Period and Prophethood",
    dateRange: "610 - 622",
    icon: "book-open-variant",
    events: [
      {
        id: "e3_1",
        title: "The First Revelation",
        date: "610 (Ramadan)",
        description: "At age 40, in the Cave of Hira, the first five verses of Surah Al-Alaq ('Read!') were revealed through Angel Jibril (AS). Returning home trembling, he sought comfort from Khadijah (RA), who reassured him. Her cousin Waraqah ibn Nawfal confirmed his prophethood. A brief pause in revelation (Fatrat al-Wahy) followed.",
        lesson: "The very first command is 'Read'; Islam commands knowledge and learning against ignorance.",
        reference: "Bukhari, Bad' al-Wahy, 1-3; Ibn Hisham, Sirah, I, 250-255."
      },
      {
        id: "e3_2",
        title: "Fatrat al-Wahy (Pause in Revelation)",
        date: "610",
        description: "Following the initial revelation, revelation paused for a period. The Prophet felt immense grief and distress during this interval. Eventually, the verses 'O you who covers himself! Arise and warn!' (Al-Muddaththir 74/1-7) were revealed, and revelation resumed regularly.",
        lesson: "Allah refines His servants through trials; relief inevitably follows patience.",
        reference: "Bukhari, Bad' al-Wahy; Al-Muddaththir 74/1-7."
      },
      {
        id: "e3_3",
        title: "Secret Call and Dar al-Arqam",
        date: "610 - 613",
        description: "With Surah Al-Muddaththir, conveying the message was commanded. For three years, the call was conducted discreetly. The House of Al-Arqam (Dar al-Arqam) at the foot of Mount Safa became Islam's first secret headquarters and school, where early Muslims like Abu Bakr, Ali, Zayd, and Khadijah were nurtured.",
        lesson: "Inviting to the truth is done with wisdom, gradual progression, and sensitivity to circumstances.",
        reference: "Ibn Hisham, Sirah, I, 260-290."
      },
      {
        id: "e3_4",
        title: "The Earliest Muslims",
        date: "610",
        description: "The first to accept Islam were Khadijah (first woman), Abu Bakr (first free man), Ali (first child), and Zayd ibn Harithah (first freed slave). They were soon followed by Uthman, Talhah, Zubayr, Abdurrahman ibn Awf, Sa'd ibn Abi Waqqas, and Abu Ubaydah.",
        lesson: "Islam addresses everyone without distinction of gender, age, or social status.",
        reference: "Ibn Hisham, Sirah, I, 265-275; Ibn Sa'd, Tabaqat, III."
      },
      {
        id: "e3_5",
        title: "Public Proclamation at Mount Safa",
        date: "613",
        description: "Upon the command 'Proclaim openly what you are commanded,' the Prophet climbed Mount Safa and publicly invited all of Mecca to Islam. Abu Lahab fiercely opposed him, igniting open hostility, and Surah Al-Masad (Tabbat) was revealed concerning Abu Lahab and his wife.",
        lesson: "Speaking the truth cannot be delayed regardless of the cost; prophets proclaimed truth even before their closest relatives.",
        reference: "Ibn Hisham, Sirah, I, 280-282; Ash-Shu'ara 26/214; Al-Masad 111/1-5."
      },
      {
        id: "e3_6",
        title: "Persecutions and the First Martyrs",
        date: "614 - 615",
        description: "The polytheists began torturing vulnerable Muslims. Bilal (RA) was laid upon scorching sands. Yasir and his wife Sumayyah (RA) were martyred by Abu Jahl, becoming the first martyrs of Islam. Ammar ibn Yasir endured severe torture yet never wavered. This era was one of steadfast patience.",
        lesson: "True faith is unwavering resolve even in the face of torture.",
        reference: "Ibn Hisham, Sirah, I, 317-320; Ibn Sa'd, Tabaqat, III, 233-239."
      },
      {
        id: "e3_7",
        title: "Migrations to Abyssinia",
        date: "615 - 616",
        description: "As persecution intensified, with the Prophet's permission, Muslims migrated in two waves to Abyssinia (Ethiopia), ruled by the just King Negus (Najashi). Ja'far ibn Abi Talib delivered a eloquent defense before the king; upon hearing Surah Maryam, Negus and his bishops wept, and Negus granted the Muslims protection.",
        lesson: "Migrating away from oppression is a legitimate means of preserving religious freedom.",
        reference: "Ibn Hisham, Sirah, I, 343-365; Ahmad ibn Hanbal, Musnad."
      },
      {
        id: "e3_8",
        title: "Conversion of Hamzah and Umar (RA)",
        date: "616",
        description: "Angered by an insult directed at the Prophet, his uncle Hamzah embraced Islam, giving Muslims a formidable protector. Shortly afterward, Umar ibn al-Khattab set out to kill the Prophet, but upon hearing the Quran along the way, he embraced Islam, enabling Muslims to pray openly at the Kaaba.",
        lesson: "Allah sometimes strengthens Islam through the most unexpected individuals.",
        reference: "Ibn Hisham, Sirah, I, 315-330; Ibn Sa'd, Tabaqat, III, 267-275."
      },
      {
        id: "e3_9",
        title: "The Boycott (Shi'b Abi Talib)",
        date: "616 - 619",
        description: "The polytheists banished Banu Hashim to the valley of Abu Talib, imposing a brutal three-year social and economic boycott. The boycott scroll was hung inside the Kaaba. Believers were forced to eat tree leaves as children cried from hunger. Eventually, termites ate the scroll, and the boycott was lifted.",
        lesson: "Oppression is short-lived, and the prayer of the oppressed is answered.",
        reference: "Ibn Hisham, Sirah, I, 350-380; Ibn Sa'd, Tabaqat, I, 209."
      },
      {
        id: "e3_10",
        title: "The Year of Sorrow (Am al-Huzn)",
        date: "619",
        description: "Shortly after the boycott ended, the Prophet's greatest supporters—his uncle Abu Talib and his beloved wife Khadijah (RA)—passed away one after another. This year became known as the Year of Sorrow. Despite losing his two main pillars of support, he never ceased his mission.",
        lesson: "Calamities do not weaken faith; rather, they deepen patience and reliance on Allah.",
        reference: "Ibn Hisham, Sirah, II, 57-60; Ibn Sa'd, Tabaqat, I, 209-211."
      },
      {
        id: "e3_11",
        title: "Journey to Ta'if and Addas",
        date: "620",
        description: "Accompanied by Zayd ibn Harithah, he traveled to Ta'if to invite its people to Islam. The Thaqif tribe pelted him with stones and drove him out while Zayd shielded him. Resting in an orchard, a Christian slave named Addas embraced Islam. The Prophet prayed not for Ta'if's destruction, but for their guidance: 'O Allah! Guide my people, for they do not know.'",
        lesson: "Conveying the message is done with gentle words and patience—through supplication, not curses.",
        reference: "Ibn Hisham, Sirah, II, 60-64; Bukhari, Bad' al-Khalq."
      },
      {
        id: "e3_12",
        title: "The Miracle of Isra and Mi'raj",
        date: "621 (27 Rajab)",
        description: "He was taken by night from Masjid al-Haram to Masjid al-Aqsa in Jerusalem (Isra), and ascended through the heavens to Sidrat al-Muntaha (Mi'raj). The five daily prayers and the final verses of Surah Al-Baqarah were gifted that night, serving as immense spiritual solace after the Year of Sorrow and Ta'if. Abu Bakr believed without hesitation, earning the title 'Al-Siddiq.'",
        lesson: "Prayer (Salah) is the Mi'raj of the believer; the highest spiritual elevation lies in worship.",
        reference: "Al-Isra 17/1; An-Najm 53/1-18; Bukhari, Salat; Muslim, Iman."
      },
      {
        id: "e3_13",
        title: "The Pledges of Aqabah",
        date: "621 - 622",
        description: "Members of the Aws and Khazraj tribes visiting from Medina met the Prophet secretly at Aqabah, embraced Islam, and pledged protection (First and Second Pledges of Aqabah), opening the door for the Hijrah. After the Second Pledge, twelve leaders were appointed, establishing Islam's first foothold in a city.",
        lesson: "The success of a mission lies in connecting with the right people at the right time.",
        reference: "Ibn Hisham, Sirah, II, 291-311."
      },
      {
        id: "e3_14",
        title: "Dispatching Mus'ab ibn Umayr to Medina",
        date: "621",
        description: "Following the First Pledge of Aqabah, Mus'ab ibn Umayr was sent to Medina as a teacher to instruct people in Islam. Coming from one of Mecca's wealthiest families, Mus'ab spearheaded the rapid spread of Islam within a year, preparing Medina to welcome the Prophet.",
        lesson: "A single dedicated teacher can transform the destiny of an entire city.",
        reference: "Ibn Hisham, Sirah, II, 295-300."
      },
      {
        id: "e3_15",
        title: "Jibril Teaching the Prayer",
        date: "610 - 615",
        description: "Shortly after the first revelation, Angel Jibril taught the Prophet how to perform Salah. Initially prayed as two units (rak'ahs) morning and evening, it was established as five daily prayers during the Mi'raj. Early Muslims prayed in secret until months later when open prayer became possible at the Kaaba.",
        lesson: "Prayer is the primary and most foundational act of worship in Islam.",
        reference: "Bukhari, Salat; Muslim, Salat."
      },
      {
        id: "e3_16",
        title: "Patience and Solidarity of the Companions",
        date: "613 - 622",
        description: "In Mecca, Muslims faced torture, boycotts, ridicule, and exile. Abu Bakr served with his wealth, Umar with his strength, Hamzah with his courage, Khadijah with her fortune, Bilal with his endurance, and Ammar with his resolve—solidifying the foundations of Islam.",
        lesson: "The patience endured during Islam's early years laid the bedrock for future victories.",
        reference: "Ibn Hisham, Sirah, I, 317-350; Ibn Sa'd, Tabaqat, III."
      },
      {
        id: "e3_17",
        title: "Early Meccan Revelations and Surahs",
        date: "610 - 622",
        description: "Surahs revealed in Mecca were concise, eloquent, and focused on faith and morality—such as Al-Alaq, Al-Qalam, Al-Muzzammil, Al-Muddaththir, Al-Fatihah, Al-Kawthar, Al-Ikhlas, Al-Falaq, and An-Nas. They emphasized monotheism, the Hereafter, ethics, and perseverance, memorized directly by the first believers.",
        lesson: "The Quran was revealed gradually in accordance with the needs of the society it addressed.",
        reference: "Holy Quran; Al-Zarqani, Manahil al-Irfan."
      },
      {
        id: "e3_18",
        title: "Acceptance of Islam by the Jinn",
        date: "620",
        description: "While spending the night at Batn Nakhlah on his return from Ta'if, a group of jinn listened to the Prophet reciting the Quran and embraced Islam, as recounted in Surah Al-Jinn. This demonstrates that Islam addresses not only humanity, but all sentient creation.",
        lesson: "The divine message reaches beyond humanity; the Quran is guidance for all worlds.",
        reference: "Al-Jinn 72/1-15; Ibn Hisham, Sirah, II, 64-65."
      },
      {
        id: "e3_19",
        title: "Permission to Migrate to Medina",
        date: "622",
        description: "After the Second Pledge of Aqabah, as persecution in Mecca escalated, the Prophet permitted Muslims to migrate to Medina. Believers departed in discreet groups, quickly forming a thriving Muslim community in Medina.",
        lesson: "The Hijrah was not merely a migration, but the laying of the cornerstone for the Islamic state.",
        reference: "Ibn Hisham, Sirah, II, 311-320."
      },
      {
        id: "e3_20",
        title: "The Assassination Plot at Dar al-Nadwah",
        date: "622",
        description: "Meccan polytheists gathered at Dar al-Nadwah and plotted to assassinate the Prophet by selecting one young warrior from each tribe so Banu Hashim could not seek blood vengeance against all tribes. However, Allah protected His Prophet, and their plot was foiled on the night of the Hijrah.",
        lesson: "Allah protects His Messenger; those who plot evil fall into their own traps.",
        reference: "Ibn Hisham, Sirah, II, 320-327; Al-Anfal 8/30."
      }
    ]
  },

  /* ============================================================
     PERIOD 4: THE HIJRAH AND ARRIVAL IN MEDINA
     ============================================================ */
  {
    id: "hijrah-medina",
    title: "The Hijrah and Arrival in Medina",
    dateRange: "622",
    icon: "walk",
    events: [
      {
        id: "e4_1",
        title: "The Hijrah Decision and Cave of Thawr",
        date: "622",
        description: "Following the Dar al-Nadwah plot, the Prophet left Ali (RA) in his bed to return trusts and departed with Abu Bakr (RA). They hid in the Cave of Thawr for three days, shielded by a spider's web and nesting doves. When pursuers stood at the cave's entrance and Abu Bakr worried, the Prophet said, 'Do not grieve; indeed, Allah is with us.'",
        lesson: "Tawakkul (trust in Allah) means taking every practical precaution and then relying completely upon Allah.",
        reference: "At-Tawbah 9/40; Bukhari, Manaqib; Ibn Hisham, Sirah, II, 327-337."
      },
      {
        id: "e4_2",
        title: "Pursuit by Suraqah ibn Malik",
        date: "622",
        description: "Quraysh placed a bounty of 100 camels on the Prophet's capture. Suraqah ibn Malik pursued them on horseback, but each time he neared, his horse's hooves sank deep into the sand. He pleaded for safety and was spared; Suraqah later embraced Islam and participated in the Persian conquests.",
        lesson: "No one can capture whom Allah protects; even an enemy can become a friend in time.",
        reference: "Bukhari, Manaqib; Ibn Hisham, Sirah, II, 337-341."
      },
      {
        id: "e4_3",
        title: "The Tent of Umm Ma'bad",
        date: "622",
        description: "Along the migration route, they stopped at the tent of Umm Ma'bad, where a frail, dry ewe miraculously produced abundant milk at the Prophet's touch. Umm Ma'bad's eloquent description of the Prophet became a foundational source for 'Hilyah al-Sharif' literature, and her husband and son later accepted Islam.",
        lesson: "The Prophet's blessing touched every place and person he encountered.",
        reference: "Ibn Hisham, Sirah, II, 341-344; Ibn Sa'd, Tabaqat, I, 231."
      },
      {
        id: "e4_4",
        title: "Quba Mosque and the First Friday Prayer",
        date: "622",
        description: "Before entering Medina, he stayed in the village of Quba and built Islam's first mosque, founded upon piety (At-Tawbah 9/108). Proceeding to the Ranuna Valley, he led the first Friday (Jumu'ah) prayer in Islamic history and delivered the first khutbah.",
        lesson: "Building the first mosque underscores the centrality of community life in Islam.",
        reference: "At-Tawbah 9/108; Ibn Hisham, Sirah, II, 344-347."
      },
      {
        id: "e4_5",
        title: "Entry into Medina",
        date: "622",
        description: "The people of Yathrib welcomed the Prophet (PBUH) with immense joy, singing 'Tala'al Badru Alayna.' The city became known as Al-Madinah al-Munawwarah (The Illuminated City). He stayed as a guest at the home of Abu Ayyub al-Ansari, where his camel Qaswa knelt, residing there for seven months.",
        lesson: "The warmth shown by Medina's residents was the first sign of the Ansar's legendary selflessness.",
        reference: "Ibn Hisham, Sirah, II, 348-353; Bukhari, Manaqib."
      },
      {
        id: "e4_6",
        title: "Al-Masjid al-Nabawi and Al-Suffah",
        date: "623",
        description: "Al-Masjid al-Nabawi, the heart of the Islamic state, was built simply yet functionally from mudbrick and palm trunks. Adjacent to it, the Suffah school was established for impoverished, homeless companions to reside and study. The mosque served simultaneously as administrative center, courthouse, military headquarters, and academy.",
        lesson: "The mosque is the spiritual, social, and intellectual heart of the Muslim community.",
        reference: "Ibn Hisham, Sirah, II, 353-359; Bukhari, Salat."
      },
      {
        id: "e4_7",
        title: "The First Adhan and Bilal al-Habashi",
        date: "623",
        description: "The Adhan (call to prayer) was instituted to announce prayer times, and Bilal al-Habashi (RA) became Islam's first muezzin with his resonant, melodic voice. Rising from slavery to become the voice of Islam, Bilal stood as a living symbol of Islamic equality.",
        lesson: "In Islam, superiority is measured not by race, color, or class, but by piety (Taqwa).",
        reference: "Bukhari, Adhan; Ibn Sa'd, Tabaqat, III, 232-239."
      },
      {
        id: "e4_8",
        title: "Brotherhood (Mu'akhat) and the Charter of Medina",
        date: "623",
        description: "An extraordinary bond of brotherhood (Mu'akhat) paired each Meccan Muhajir with a Medinan Ansari, sharing homes and wealth. Simultaneously, the Charter of Medina—history's first written constitution—was ratified with Jewish and pagan tribes, guaranteeing religious freedom, security of life and property, and mutual defense.",
        lesson: "Islam established the legal framework for peaceful coexistence among diverse faith communities in Medina.",
        reference: "Ibn Hisham, Sirah, II, 360-370; M. Hamidullah, Al-Watha'iq al-Siyasiyyah."
      },
      {
        id: "e4_9",
        title: "Early Challenges in Medina",
        date: "622 - 624",
        description: "The Muhajirun faced severe poverty, with many residing in Al-Suffah and going days without food, alongside outbreaks of Medinan fever. Meanwhile, hostile factions and hypocrites stirred internal discord, which Muslims overcame through patience and solidarity.",
        lesson: "The Muslim community overcomes hardship through brotherhood and mutual support.",
        reference: "Bukhari, Manaqib al-Ansar; Ibn Hisham, Sirah, II, 370-380."
      },
      {
        id: "e4_10",
        title: "Conversion of Abdullah ibn Salam",
        date: "622 - 623",
        description: "Abdullah ibn Salam, one of Medina's foremost Jewish scholars, looked upon the Prophet's face and declared, 'This is not the face of a liar,' embracing Islam along with members of his family, confirming the Prophet's descriptions foretold in earlier scriptures.",
        lesson: "A sincere scholar seeking truth does not hesitate when truth appears.",
        reference: "Bukhari, Manaqib; Ibn Hisham, Sirah, II, 373."
      }
    ]
  },

  /* ============================================================
     PERIOD 5: MEDINAN PERIOD: EXPEDITIONS AND CAMPAIGNS
     ============================================================ */
  {
    id: "medinan-expeditions",
    title: "Medinan Period: Expeditions and Campaigns",
    dateRange: "622 - 632",
    icon: "sword-cross",
    events: [
      {
        id: "e5_1",
        title: "Change of the Qiblah",
        date: "624 (Sha'ban)",
        description: "After 16 months of praying toward Masjid al-Aqsa, revelation descended during noon prayer at Masjid al-Qiblatayn redirecting the Qiblah toward Masjid al-Haram (the Kaaba). Critics questioned the shift, which the Quran clarified (Al-Baqarah 2/142-150).",
        lesson: "The Qiblah is the symbol of the Ummah's unity, with the Kaaba as Islam's spiritual center.",
        reference: "Al-Baqarah 2/142-150; Bukhari, Salat; Ibn Hisham, Sirah, II, 258."
      },
      {
        id: "e5_2",
        title: "The Battle of Badr",
        date: "624 (17 Ramadan)",
        description: "An army of 313 believers decisively defeated a fully equipped Meccan army of 1,000 led by Abu Jahl. Fourteen Muslims were martyred, while 70 polytheists—including Abu Jahl—were killed and 70 captured. Literate captives were freed in exchange for teaching ten children to read and write, marking Islam's first major military victory.",
        lesson: "Allah's aid accompanies preparation and trust; a small, faithful force can overcome a much larger one.",
        reference: "Al Imran 3/123-127; Al-Anfal 8/1-19; Bukhari, Maghazi; Ibn Hisham, Sirah, II, 257-310."
      },
      {
        id: "e5_3",
        title: "Captives of Badr and Ransom",
        date: "624",
        description: "Among the captives of Badr was the Prophet's son-in-law Abu al-As. Captives paid ransom according to their means, the poor were freed unconditionally, and literate prisoners earned freedom by teaching ten children literacy—highlighting Islam's commitment to education.",
        lesson: "Knowledge and education are among the highest paths to liberation.",
        reference: "Ibn Hisham, Sirah, II, 285-295; Ahmad ibn Hanbal, Musnad."
      },
      {
        id: "e5_4",
        title: "The Battle of Uhud and the Archers",
        date: "625 (Shawwal)",
        description: "Meccans marched with 3,000 troops seeking revenge. When archers on Mount Aynayn left their posts, the Muslim army was ambushed, and 70 companions—including Hamzah (RA)—were martyred. The Prophet was injured, losing a tooth and having helmet rings pierce his cheek, yet he prayed: 'O Allah, forgive my people, for they do not know.'",
        lesson: "Obedience is the key to victory; disobedience can undermine even the strongest army.",
        reference: "Al Imran 3/139-180; Bukhari, Maghazi; Ibn Hisham, Sirah, III, 60-155."
      },
      {
        id: "e5_5",
        title: "Martyrdom of Hamzah (RA)",
        date: "625 (Uhud)",
        description: "The Prophet's uncle and foster brother Hamzah (RA) was martyred at Uhud by Wahshi ibn Harb. Weeping over his body, the Prophet honored him with the title 'Sayyid al-Shuhada' (Master of Martyrs).",
        lesson: "Martyrdom in the path of truth holds one of the highest stations in Islam.",
        reference: "Bukhari, Maghazi; Ibn Hisham, Sirah, III, 130-140."
      },
      {
        id: "e5_6",
        title: "The Battle of the Trench (Al-Ahzab)",
        date: "627 (Shawwal)",
        description: "A confederate force of 10,000 Meccans, Ghatafan tribes, and allies besieged Medina. Following Salman al-Farisi's proposal, a defensive trench was dug, halting the siege for a month until bitter cold, hunger, and fierce winds routed the enemy, as narrated in Surah Al-Ahzab.",
        lesson: "Consultation (Shura) and strategic innovation play a vital role in overcoming adversity.",
        reference: "Al-Ahzab 33/9-27; Bukhari, Maghazi; Ibn Hisham, Sirah, III, 224-289."
      },
      {
        id: "e5_7",
        title: "Campaign of Banu Qurayzah",
        date: "627",
        description: "After Banu Qurayzah violated their pact during the Battle of the Trench by conspiring with the besiegers to attack Medina from behind, they were besieged and judged—at their own request—by Sa'd ibn Mu'adh according to the rulings of their own scripture, the Torah.",
        lesson: "Treason carries grave consequences, yet even in punishment, due legal process was upheld.",
        reference: "Al-Ahzab 33/26-27; Ibn Hisham, Sirah, III, 289-315."
      },
      {
        id: "e5_8",
        title: "Relations with the Medinan Jewish Tribes",
        date: "624 - 627",
        description: "Banu Qaynuqa, Banu Nadir, and Banu Qurayzah were exiled or penalized only after violating the Charter of Medina through assassination plots and wartime collaboration with enemies. Until those treaties were breached, the Prophet honored every agreement and sought peaceful coexistence.",
        lesson: "Fidelity to treaties is fundamental; treason nullifies a covenant.",
        reference: "Ibn Hisham, Sirah, III, 45-75, 195-224, 289-315."
      },
      {
        id: "e5_9",
        title: "Treaty of Hudaybiyyah and Bay'at al-Ridwan",
        date: "628 (Dhu al-Qa'dah)",
        description: "Setting out for Umrah, Muslims were halted by Quraysh. After taking the Pledge of Ridwan (loyalty unto death), a ten-year truce was signed. Though seemingly unfavorable on the surface, Surah Al-Fath hailed it as a 'Manifest Victory,' marking a turning point in Islamic diplomacy.",
        lesson: "What appears to be a setback on the surface can be a monumental victory; diplomacy is a form of triumph.",
        reference: "Al-Fath 48/1-29; Bukhari, Shurut; Ibn Hisham, Sirah, III, 321-346."
      },
      {
        id: "e5_10",
        title: "Conquest of Khaybar",
        date: "628 (Muharram)",
        description: "The fortified stronghold of Khaybar, a hub of hostility against Medina, was conquered through the extraordinary valor of Ali (RA), who famously lifted a heavy fortress gate as a shield. This secured the northern Syrian trade route, and Ja'far ibn Abi Talib returned from Abyssinia at this time.",
        lesson: "Securing strategic fronts establishes lasting peace and stability.",
        reference: "Bukhari, Maghazi; Ibn Hisham, Sirah, III, 346-380."
      },
      {
        id: "e5_11",
        title: "The Battle of Mu'tah",
        date: "629 (Jumada al-Ula)",
        description: "Triggered by the murder of a Muslim envoy, this was the first clash with Byzantine forces. Commanders Zayd ibn Harithah, Ja'far ibn Abi Talib, and Abdullah ibn Rawahah fell successively as martyrs before Khalid ibn al-Walid skillfully withdrew the army safely, earning the title 'Sayfullah' (Sword of Allah).",
        lesson: "Even when leaders fall, disciplined consultation and strategy preserve the community.",
        reference: "Bukhari, Maghazi; Ibn Hisham, Sirah, IV, 15-27."
      },
      {
        id: "e5_12",
        title: "The Conquest of Mecca",
        date: "630 (20 Ramadan)",
        description: "After Quraysh broke the Hudaybiyyah truce, the Prophet entered Mecca peacefully with 10,000 troops, cleansing the Kaaba of its 360 idols while reciting 'Truth has come, and falsehood has perished.' He granted general amnesty to his former persecutors, saying, 'No blame will there be upon you today.'",
        lesson: "True victory lies in the power to forgive; mercy, not vengeance, defines Islam.",
        reference: "Al-Fath 48/18-25; Bukhari, Maghazi; Ibn Hisham, Sirah, IV, 40-60."
      },
      {
        id: "e5_13",
        title: "Battle of Hunayn and Siege of Ta'if",
        date: "630 (Shawwal)",
        description: "Following Mecca's conquest, the Hawazin confederation ambushed Muslim forces in the Valley of Hunayn; after an initial rout, the Muslims rallied and won. Ta'if was briefly besieged and soon embraced Islam voluntarily. War spoils were generously distributed to reconcile hearts (Mu'allafat al-Qulub).",
        lesson: "Winning hearts is far more valuable than conquering territory.",
        reference: "At-Tawbah 9/25-27; Bukhari, Maghazi; Ibn Hisham, Sirah, IV, 88-130."
      },
      {
        id: "e5_14",
        title: "The Expedition of Tabuk (Ghazwat al-Usrah)",
        date: "630 (Rajab)",
        description: "Amid reports of a Byzantine mobilization during scorching summer heat ('Hour of Difficulty'), 30,000 Muslims marched north to Tabuk. No battle occurred, yet the authority of the Islamic state was firmly established, marked by monumental financial sacrifices from Uthman, Abu Bakr, and Umar (RA).",
        lesson: "Sacrifice in times of hardship is the truest measure of sincere faith.",
        reference: "At-Tawbah 9/38-99; Bukhari, Maghazi; Ibn Hisham, Sirah, IV, 159-170."
      },
      {
        id: "e5_15",
        title: "Expedition of Banu Mustaliq",
        date: "626",
        description: "A campaign was launched against Banu Mustaliq as they prepared to attack Medina, ending in victory. On the return, hypocrite leader Abdullah ibn Ubayy tried to sow division between Muhajirun and Ansar, but the sedition was swiftly exposed and neutralized.",
        lesson: "Vigilance and wisdom neutralize attempts to divide the Muslim community from within.",
        reference: "Al-Munafiqun 63/1-11; Ibn Hisham, Sirah, III, 289-302."
      },
      {
        id: "e5_16",
        title: "The Incident of Ifk (Slander)",
        date: "626 (Return from Banu Mustaliq)",
        description: "Hypocrites spread a malicious slander against A'ishah (RA), causing deep distress among believers. After a month, verses of Surah An-Nur were revealed declaring her complete innocence and establishing strict laws against defamation.",
        lesson: "Slander is a grave sin, while patient endurance is followed by divine vindication.",
        reference: "An-Nur 24/11-26; Bukhari, Maghazi; Ibn Hisham, Sirah, III, 302-312."
      },
      {
        id: "e5_17",
        title: "Era of Peace After Hudaybiyyah",
        date: "628 - 630",
        description: "Following the Treaty of Hudaybiyyah, Islam spread rapidly. Envoys were sent to rulers, Muslim numbers doubled within two years, and prominent strategists like Khalid ibn al-Walid and Amr ibn al-As embraced Islam.",
        lesson: "Peace provides the most fertile environment for truth to spread.",
        reference: "Ibn Hisham, Sirah, IV, 5-15; Al-Waqidi, Maghazi."
      },
      {
        id: "e5_18",
        title: "Sacrifices of the Companions",
        date: "622 - 632",
        description: "The Companions left behind wealth, homes, and kin for the Hijrah, stood firm at Badr despite being outnumbered, shielded the Prophet with their bodies at Uhud, and endured starvation at the Trench—forming the bedrock of Islamic civilization.",
        lesson: "Islam reached future generations through the unmatched devotion of its first believers.",
        reference: "Ibn Sa'd, Tabaqat, III-IV; Bukhari, Manaqib."
      },
      {
        id: "e5_19",
        title: "Treaty with the Christians of Najran",
        date: "630 - 631",
        description: "A Christian delegation from Najran visited Medina and engaged in theological dialogue (Mubahalah, Al Imran 3/61). A formal treaty was signed guaranteeing the security of their lives, property, churches, and freedom of worship in exchange for jizyah.",
        lesson: "Islam legally guarantees the life, property, and religious freedom of non-Muslim citizens.",
        reference: "Al Imran 3/61; Ibn Hisham, Sirah, II, 199-215."
      },
      {
        id: "e5_20",
        title: "Wadi al-Qura and Fadak",
        date: "628 - 629",
        description: "Following Khaybar, peaceful agreements were concluded with the inhabitants of Wadi al-Qura and Fadak, securing Medina's northern borders. Revenues from Fadak were dedicated to supporting the poor of Al-Suffah and travelers.",
        lesson: "Public revenues should prioritize the needy and the common good.",
        reference: "Ibn Hisham, Sirah, III, 380-395."
      },
      {
        id: "e5_21",
        title: "Sariyyahs and Strengthening of the State",
        date: "623 - 630",
        description: "Over 50 sariyyahs (expeditionary detachments led by companions) were dispatched during the Prophet's lifetime to safeguard borders, convey Islam to tribes, and deter hostilities, beginning with Abdullah ibn Jahsh's expedition to Nakhlah.",
        lesson: "Proactive strategic measures ensure security alongside diplomacy.",
        reference: "Al-Waqidi, Maghazi; Ibn Sa'd, Tabaqat, II."
      },
      {
        id: "e5_22",
        title: "Structure of the Islamic State",
        date: "622 - 632",
        description: "Under the Prophet's leadership, a mosque-centered, consultative, legal, and administrative state emerged—appointing governors, judges, teachers, zakat collectors, and commanders, laying the institutional blueprint for subsequent caliphates.",
        lesson: "Islam provides a comprehensive moral and institutional framework for society.",
        reference: "M. Hamidullah, The Prophet of Islam; Ibn Sa'd, Tabaqat, I-II."
      }
    ]
  },

  /* ============================================================
     PERIOD 6: DIPLOMACY AND LETTERS OF INVITATION
     ============================================================ */
  {
    id: "diplomacy",
    title: "Diplomacy and Letters of Invitation",
    dateRange: "628 - 631",
    icon: "email-newsletter",
    events: [
      {
        id: "e6_1",
        title: "Inviting Monarchs to Islam",
        date: "628",
        description: "After the Treaty of Hudaybiyyah, envoys carried letters inviting world rulers to Islam—including Byzantine Emperor Heraclius, Sassanid Emperor Khosrow II, the Negus of Abyssinia, and Muqawqis of Egypt—proclaiming the universal message of prophethood.",
        lesson: "Islam is a universal message addressed to all humanity, not a single region.",
        reference: "Bukhari, Bad' al-Wahy; Ibn Hisham, Sirah, IV, 260-290."
      },
      {
        id: "e6_2",
        title: "Letter and Dialogue with Heraclius",
        date: "628",
        description: "Dihyah al-Kalbi delivered the Prophet's letter to Emperor Heraclius, who summoned Abu Sufyan—then in Syria for trade and not yet Muslim—to question him. Abu Sufyan truthfully testified to the Prophet's honesty, lineage, and trustworthiness. Heraclius recognized the truth of his prophethood but refrained from converting out of fear of his court.",
        lesson: "Recognizing the truth is not enough; courage is required to embrace it.",
        reference: "Bukhari, Bad' al-Wahy, 6; Ibn Hisham, Sirah, IV, 271-280."
      },
      {
        id: "e6_3",
        title: "Letter to Khosrow and Its Tearing",
        date: "628",
        description: "Abdullah ibn Hudhafah delivered the letter to Sassanid King Khosrow II, who tore it apart in arrogance. Upon hearing this, the Prophet said, 'May his kingdom be torn apart likewise.' Shortly thereafter, the Sassanid Empire collapsed into internal turmoil.",
        lesson: "Arrogance against truth leads to one's own downfall.",
        reference: "Bukhari, Bad' al-Wahy; Ibn Hisham, Sirah, IV, 280-285."
      },
      {
        id: "e6_4",
        title: "Letter to the Negus of Abyssinia",
        date: "628",
        description: "Amr ibn Umayyah delivered a letter to Negus Ashamah of Abyssinia, who treated it with deep reverence and affirmed his faith, though political constraints kept him from migrating. Upon his passing, the Prophet led the funeral prayer in absentia (Salat al-Gha'ib) for him.",
        lesson: "Those with hearts open to truth honor it even under the most difficult circumstances.",
        reference: "Bukhari, Jana'iz; Ibn Hisham, Sirah, IV, 285-290."
      },
      {
        id: "e6_5",
        title: "Letter to Muqawqis and Mariyah",
        date: "628",
        description: "Hatib ibn Abi Balta'ah carried the letter to Muqawqis, ruler of Egypt, who responded graciously with gifts, including Mariyah al-Qibtiyyah. Mariyah embraced Islam and gave birth to the Prophet's son, Ibrahim.",
        lesson: "Diplomatic courtesy can open hearts and build lasting goodwill.",
        reference: "Ibn Hisham, Sirah, IV, 290-295; Ibn Sa'd, Tabaqat, I, 259."
      },
      {
        id: "e6_6",
        title: "The Year of Delegations (Am al-Wufud)",
        date: "631 (9 AH)",
        description: "Following the Conquest of Mecca, tribal leaders and delegations poured into Medina from across Arabia to embrace Islam and pledge allegiance. Known as the 'Year of Delegations,' nearly the entire Arabian Peninsula entered Islam, fulfilling Surah An-Nasr (110/2).",
        lesson: "Patience and sincerity can bring even the fiercest opponents to embrace truth.",
        reference: "An-Nasr 110/1-3; Ibn Hisham, Sirah, IV, 275-320; Ibn Sa'd, Tabaqat, I, 291-345."
      }
    ]
  },

  /* ============================================================
     PERIOD 7: THE FAREWELL YEAR AND PASSING
     ============================================================ */
  {
    id: "farewell-year",
    title: "The Farewell Year and Passing",
    dateRange: "632",
    icon: "star-crescent",
    events: [
      {
        id: "e7_1",
        title: "The Farewell Pilgrimage and Sermon",
        date: "632 (Dhu al-Hijjah)",
        description: "The Prophet (PBUH) performed his first and final pilgrimage alongside over 100,000 companions. In his Farewell Sermon at Arafat, he abolished blood feuds and usury, upheld women's rights, and proclaimed universal human equality: 'O people! Your Lord is one, and your father is one. An Arab has no superiority over a non-Arab, nor a non-Arab over an Arab, except by piety (Taqwa).'",
        lesson: "The Farewell Sermon stands as one of history's earliest and most comprehensive declarations of human rights.",
        reference: "Bukhari, Hajj; Muslim, Hajj; Ibn Hisham, Sirah, IV, 275-290."
      },
      {
        id: "e7_2",
        title: "Core Principles of the Farewell Sermon",
        date: "632",
        description: "Key pillars of the Farewell Sermon: (1) Sanctity of life, property, and honor, (2) Abolition of usury (riba), (3) Abolition of blood feuds, (4) Protection of women's rights, (5) Fulfillment of trusts, (6) Equality of all humanity, (7) Holding fast to the Quran and Sunnah, (8) Accountability in the Hereafter, and (9) Sincere devotion to Allah.",
        lesson: "The Farewell Sermon encapsulates the universal ethical principles of Islam.",
        reference: "Bukhari, Hajj; Muslim, Hajj."
      },
      {
        id: "e7_3",
        title: "Illness and Final Days",
        date: "632",
        description: "Shortly after returning to Medina from the Farewell Pilgrimage, he fell ill with a high fever. As his illness intensified, he appointed Abu Bakr (RA) to lead the congregational prayers. One night he visited Al-Baqi cemetery to pray for the departed, and in his final days urged: 'Guard the prayer and treat those under your care well.'",
        lesson: "Carrying concern for the community until one's final breath is the pinnacle of prophetic character.",
        reference: "Bukhari, Maghazi; Ibn Hisham, Sirah, IV, 310-320."
      },
      {
        id: "e7_4",
        title: "Final Sermon and Testament",
        date: "632",
        description: "Before his illness grew too severe, he delivered a final address in the mosque, seeking clearance from anyone he might have owed a right and urging unity among believers: 'I leave behind among you two things; if you hold fast to them, you will never go astray: the Book of Allah and the Sunnah of His Prophet.'",
        lesson: "The Quran and Sunnah serve as the unfailing compass for Muslims at every crossroads.",
        reference: "Malik, Muwatta; Ibn Hisham, Sirah, IV, 320-325."
      },
      {
        id: "e7_5",
        title: "Passing and Burial",
        date: "632 (12 Rabi' al-Awwal)",
        description: "At age 63, in A'ishah's chamber, he passed away uttering 'To the Highest Companion (Al-Rafiq al-A'la).' He was washed and buried in the very room where he passed (Rawdah al-Mutahharah) inside Masjid al-Nabawi. Abu Bakr declared: 'Whoever worshipped Muhammad, know that Muhammad has died; whoever worships Allah, know that Allah is Ever-Living and never dies.'",
        lesson: "The Prophet's passing signified the completion of revelation, not the end of Islam.",
        reference: "Bukhari, Maghazi; Ibn Hisham, Sirah, IV, 325-340."
      },
      {
        id: "e7_6",
        title: "Selection of Abu Bakr (RA) as Caliph",
        date: "632",
        description: "Following the Prophet's passing, Abu Bakr (RA) was chosen as the first Caliph at the Saqifah gathering. In his inaugural address, he stated: 'I have been given authority over you, though I am not the best of you. If I do well, help me; if I do wrong, correct me.'",
        lesson: "Leadership in Islam is grounded in consultation (Shura), accountability, and public consent.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Hisham, Sirah, IV, 340-350."
      },
      {
        id: "e7_7",
        title: "After the Prophet's Passing",
        date: "632",
        description: "Though the Prophet's passing deeply shook the Muslim community, the Companions carried his legacy forward—compiling the Quran into a single codex during Abu Bakr's caliphate and spreading Islam across three continents within decades.",
        lesson: "The Prophet's passing marked not an end, but a new chapter in the global spread of Islam.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, II-III."
      }
    ]
  },

  /* ============================================================
     PERIOD 8: SHAMA'IL AL-SHARIF AND PROPHETIC CHARACTER
     ============================================================ */
  {
    id: "shamail",
    title: "Shama'il al-Sharif and Prophetic Character",
    dateRange: "Thematic Module",
    icon: "flower-tulip",
    events: [
      {
        id: "e8_1",
        title: "Physical Appearance (Hilyah al-Sharif)",
        date: "Shama'il",
        description: "He was of medium height, broad-shouldered, with a luminous face and dark eyes. His hair reached his shoulders, black with a few strands of silver in his hair and beard. His gaze was dignified yet his smile radiated warmth. Between his shoulder blades was the Seal of Prophethood; his perspiration smelled like roses, and his face shone like the full moon.",
        lesson: "Our Prophet's outward beauty was a reflection of his inward moral perfection.",
        reference: "Tirmidhi, Shama'il; Ibn Sa'd, Tabaqat, I, 373-430."
      },
      {
        id: "e8_2",
        title: "His Miracles",
        date: "Shama'il",
        description: "His greatest miracle is the Holy Quran. Authentic sources also record physical miracles such as water flowing from his fingers (Hudaybiyyah), the splitting of the moon (Shaqq al-Qamar), multiplication of scarce food, trees greeting him, milk flowing from Umm Ma'bad's dry ewe, and the weeping of the palm trunk.",
        lesson: "Miracles confirm prophethood, yet true faith stems from the heart's recognition of truth.",
        reference: "Bukhari, Maghazi, Manaqib; Muslim, Fada'il; Qadi Iyad, Al-Shifa."
      },
      {
        id: "e8_3",
        title: "Worship and Supplications",
        date: "Shama'il",
        description: "He stood in night prayer (Tahajjud) until his feet swelled, saying, 'Should I not be a grateful servant?' He remembered Allah in every state, fasted frequently, prolonged his standing and prostration in prayer, and offered concise yet all-encompassing supplications.",
        lesson: "Worship is not merely outward form, but deep spiritual presence of the heart.",
        reference: "Bukhari, Tahajjud; Muslim, Salat al-Musafirin; Tirmidhi, Shama'il."
      },
      {
        id: "e8_4",
        title: "Mercy and Justice",
        date: "Shama'il",
        description: "He mended his own clothes, played with children, and treated women with utmost courtesy. He upheld absolute justice—declaring that even if his own daughter Fatimah committed theft, the law would apply—while letting his grandsons Hasan and Husayn climb onto his back during prostration.",
        lesson: "Justice and mercy coexist in harmony; each is incomplete without the other.",
        reference: "Bukhari, Hudud; Muslim, Fada'il; Tirmidhi, Shama'il."
      },
      {
        id: "e8_5",
        title: "Generosity and Humility",
        date: "Shama'il",
        description: "He never said 'no' when asked for something in need; once a Bedouin asked for a sheep, and the Prophet gifted him an entire flock. He repaired his own sandals, milked his own sheep, and said, 'I am not a king-prophet, but a servant-prophet.'",
        lesson: "Generosity and humility are the natural fruits of genuine faith.",
        reference: "Tirmidhi, Shama'il; Ibn Sa'd, Tabaqat, I, 350-370."
      },
      {
        id: "e8_6",
        title: "Courage and Patience",
        date: "Shama'il",
        description: "When ranks scattered at Uhud, he stood firm without retreating; at Badr he stood in the front lines, and at the Trench he endured days of hunger. Beyond the battlefield, his courage shone in speaking truth to power and forgiving personal wrongs without seeking revenge.",
        lesson: "True courage is standing up for truth and having the strength to forgive.",
        reference: "Bukhari, Maghazi, Jihad; Muslim, Fada'il."
      },
      {
        id: "e8_7",
        title: "Sources of Shama'il al-Sharif",
        date: "Shama'il",
        description: "The discipline recording the Prophet's physical and moral traits is known as 'Shama'il' or 'Hilyah.' Imam Tirmidhi's 'Al-Shama'il al-Muhammadiyyah' is the most renowned work in this field, inspiring master calligraphers like Hafiz Osman and Yesarizade Mustafa Izzet to craft exquisite Hilyah panels.",
        lesson: "Learning the Prophet's noble traits is the pathway to knowing and loving him.",
        reference: "Tirmidhi, Shama'il; Qadi Iyad, Al-Shifa; Hilyah Panels of Hafiz Osman."
      },
      {
        id: "e8_8",
        title: "Manner of Speech",
        date: "Shama'il",
        description: "He spoke clearly, unhurriedly, and concisely, never indulging in idle talk, and repeated important points three times so listeners understood fully. He neither shouted nor whispered, listened attentively to everyone, and never uttered a falsehood.",
        lesson: "Kind, clear, and honest speech is the most effective means of conveying truth.",
        reference: "Tirmidhi, Shama'il; Bukhari, Adab."
      },
      {
        id: "e8_9",
        title: "Food, Clothing, and Daily Life",
        date: "Shama'il",
        description: "His diet was simple—barley bread, dates, milk, and raisins—often going days without a cooked meal. He dressed modestly without ostentation, loved pleasant fragrance, used the miswak regularly, assisted his wives with household chores, and shopped in the market himself.",
        lesson: "The Prophet's simple lifestyle reflects detachment from worldly luxury.",
        reference: "Tirmidhi, Shama'il; Ibn Sa'd, Tabaqat, I, 400-430."
      },
      {
        id: "e8_10",
        title: "Compassion for Nature and Animals",
        date: "Shama'il",
        description: "He commanded kindness toward animals—warning of punishment for starving a cat and praising a sinner forgiven for giving water to a thirsty dog. He forbade wastefulness, encouraged planting trees even at the final hour, and regarded all creation as a trust from Allah.",
        lesson: "Care for the environment and compassion for animals are integral parts of faith.",
        reference: "Bukhari, Adab, Musaqat; Muslim, Birr wa Silah."
      }
    ]
  },

  /* ============================================================
     PERIOD 9: AHL AL-BAYT AND THE NOBLE COMPANIONS
     ============================================================ */
  {
    id: "ahl-al-bayt-companions",
    title: "Ahl al-Bayt and the Noble Companions",
    dateRange: "Thematic Module",
    icon: "account-group",
    events: [
      {
        id: "e9_1",
        title: "Mothers of the Believers (Azwaj al-Tahirat)",
        date: "Ahl al-Bayt",
        description: "The Prophet's wives are honored as 'Mothers of the Believers' (Ummahat al-Mu'minin), beginning with Khadijah (RA), followed by Sawdah, A'ishah, Hafsah, Zaynab bint Jahsh, Umm Salamah, Safiyyah, and Maymunah. They served as Islam's earliest female scholars, nurses, and advisors.",
        lesson: "The Prophet's wives played a vital role in spreading Islam and preserving sacred knowledge.",
        reference: "Ibn Sa'd, Tabaqat, VIII; Ahmad ibn Hanbal, Musnad."
      },
      {
        id: "e9_2",
        title: "His Children and Grandchildren",
        date: "Ahl al-Bayt",
        description: "With Khadijah (RA) he had Qasim, Abdullah, Zaynab, Ruqayyah, Umm Kulthum, and Fatimah; with Mariyah (RA) he had Ibrahim. His lineage continued through Fatimah and Ali's sons, Hasan and Husayn, whom he affectionately called 'the masters of the youth of Paradise.'",
        lesson: "The Prophet's noble lineage continued through the Ahl al-Bayt.",
        reference: "Ibn Hisham, Sirah, I, 190; Tirmidhi, Manaqib."
      },
      {
        id: "e9_3",
        title: "The Ten Promised Paradise (Al-Asharah al-Mubashsharah)",
        date: "Companions",
        description: "Ten companions given glad tidings of Paradise in their lifetime: (1) Abu Bakr, (2) Umar, (3) Uthman, (4) Ali, (5) Talhah ibn Ubaydullah, (6) Zubayr ibn al-Awwam, (7) Abdurrahman ibn Awf, (8) Sa'd ibn Abi Waqqas, (9) Sa'id ibn Zayd, and (10) Abu Ubaydah ibn al-Jarrah.",
        lesson: "Al-Asharah al-Mubashsharah represent the foremost pioneers of early Islam.",
        reference: "Tirmidhi, Manaqib; Ahmad ibn Hanbal, Musnad."
      },
      {
        id: "e9_4",
        title: "Prominent Companions",
        date: "Companions",
        description: "Scribes of revelation like Zayd ibn Thabit, dedicated scholars of Al-Suffah like Abu Hurayrah (who narrated 5,374 hadiths), and courageous female companions like Nusaybah bint Ka'b (Umm Umarah) formed the finest generation in Islamic history.",
        lesson: "The Companions are the generation most instrumental in preserving and transmitting Islam.",
        reference: "Ibn Sa'd, Tabaqat, III-VII; Bukhari, Fada'il al-Sahabah."
      },
      {
        id: "e9_5",
        title: "The Rightly Guided Caliphs (Al-Khulafa al-Rashidun)",
        date: "Companions",
        description: "The four great caliphs: Abu Bakr (632-634), who compiled the Quran; Umar (634-644), renowned for justice and institutional expansion; Uthman (644-656), who standardized and distributed Quranic copies; and Ali (656-661), celebrated for deep knowledge and valor.",
        lesson: "Al-Khulafa al-Rashidun exemplify just and principled governance in early Islam.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, III."
      },
      {
        id: "e9_6",
        title: "People of the Bench (Ashab al-Suffah)",
        date: "Companions",
        description: "Al-Suffah was the shaded portico beside Masjid al-Nabawi where devoted, impoverished companions—including Abu Hurayrah, Ibn Umar, Ibn Mas'ud, Salman al-Farisi, Suhayb al-Rumi, and Bilal—lived and studied Quran, hadith, and literacy, forming Islam's first university.",
        lesson: "Al-Suffah was Islam's first educational institution, proving that knowledge is the greatest treasure.",
        reference: "Ibn Sa'd, Tabaqat, II; Bukhari, Ilm."
      },
      {
        id: "e9_7",
        title: "Islam's First Female Scholars",
        date: "Companions",
        description: "Mothers of the Believers such as Khadijah, A'ishah, Hafsah, and Umm Salamah were pioneering educators. A'ishah (RA) narrated 2,210 hadiths and became one of Islam's foremost jurists, alongside prominent female companions like Umm Atiyyah, Asma bint Abi Bakr, and Nusaybah.",
        lesson: "Women have always been active contributors to scholarship and education in Islamic history.",
        reference: "Ibn Sa'd, Tabaqat, VIII; Bukhari, Fada'il al-Sahabah."
      },
      {
        id: "e9_8",
        title: "Brotherhood of Muhajirun and Ansar",
        date: "Companions",
        description: "The Muhajirun migrated from Mecca to Medina, while the Ansar were the native Medinan Muslims who welcomed them and shared their wealth selflessly—a bond immortalized and praised in the Quran (Al-Hashr 59/9).",
        lesson: "Islamic brotherhood is rooted in shared faith rather than race, land, or self-interest.",
        reference: "Al-Hashr 59/9; Bukhari, Manaqib al-Ansar."
      },
      {
        id: "e9_9",
        title: "Most Prolific Hadith Narrators",
        date: "Companions",
        description: "The companions who narrated the most hadiths: Abu Hurayrah (5,374), Abdullah ibn Umar (2,630), Anas ibn Malik (2,286), A'ishah bint Abi Bakr (2,210), Abdullah ibn Abbas (1,660), Jabir ibn Abdullah (1,540), and Abu Sa'id al-Khudri (1,170), safeguarding the Prophetic Sunnah.",
        lesson: "The Prophetic Sunnah was preserved through the meticulous transmission chains of the Companions.",
        reference: "Bukhari, Ilm; Ibn Sa'd, Tabaqat; Al-Dhahabi, Siyar."
      },
      {
        id: "e9_10",
        title: "Martyred Companions",
        date: "Companions",
        description: "Starting with Yasir and Sumayyah (RA), companions gave their lives at Badr (14), Uhud (70), the Trench (6), Khaybar (20), and Mu'tah (3), alongside Hamzah ('Master of Martyrs'), Uthman, Ali, and Husayn (RA).",
        lesson: "The message of Islam was safeguarded by the ultimate sacrifices of its devoted believers.",
        reference: "Ibn Sa'd, Tabaqat, III; Bukhari, Jihad."
      }
    ]
  },

  /* ============================================================
     PERIOD 10: THE FIRST MUSLIMS AND THEIR LIVES
     ============================================================ */
  {
    id: "first-muslims",
    title: "The First Muslims and Their Lives",
    dateRange: "Thematic Module",
    icon: "account-heart",
    events: [
      {
        id: "e10_1",
        title: "Khadijah bint Khuwaylid (d. 619)",
        date: "First Muslim Woman",
        description: "The Prophet's first wife and the first person to embrace Islam. A noble, chaste, and successful merchant, she immediately affirmed his prophethood and dedicated her wealth to Islam. The Prophet said, 'Her love was nurtured in my heart by Allah.'",
        lesson: "Islam's earliest supporter was a woman, setting a timeless precedent for female leadership.",
        reference: "Bukhari, Manaqib al-Ansar; Ibn Sa'd, Tabaqat, VIII, 11-22."
      },
      {
        id: "e10_2",
        title: "Abu Bakr al-Siddiq (d. 634)",
        date: "First Caliph",
        description: "The Prophet's closest friend and the first Caliph. A wealthy merchant, he spent his fortune freeing enslaved Muslims like Bilal, earned the title 'Al-Siddiq' for immediately affirming Isra and Mi'raj, accompanied the Prophet in the Hijrah, and compiled the Quran during his caliphate.",
        lesson: "The title Al-Siddiq exemplifies the highest degree of unwavering truthfulness and loyalty.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, III, 169-233."
      },
      {
        id: "e10_3",
        title: "Umar ibn al-Khattab (d. 644)",
        date: "Second Caliph",
        description: "Islam's second Caliph, titled 'Al-Faruq' (he who distinguishes truth from falsehood). Once a fierce opponent, his conversion strengthened the early community. During his ten-year caliphate, the Islamic state expanded across three continents under his legendary standard of impartial justice.",
        lesson: "Justice is the cornerstone of governance, epitomized by Umar's impartial rule.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, III, 269-315."
      },
      {
        id: "e10_4",
        title: "Uthman ibn Affan (d. 656)",
        date: "Third Caliph",
        description: "Islam's third Caliph, known as 'Dhun-Nurayn' (Possessor of Two Lights) for marrying two of the Prophet's daughters. Renowned for generosity—equipping the Tabuk army and purchasing the Well of Rumah for public use—he standardized copies of the Quran and established the first Muslim navy.",
        lesson: "Generosity and service to the Quran were the defining hallmarks of Uthman (RA).",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, III, 53-77."
      },
      {
        id: "e10_5",
        title: "Ali ibn Abi Talib (d. 661)",
        date: "Fourth Caliph",
        description: "The Prophet's cousin, son-in-law, and the first youth to embrace Islam. Celebrated as the gate to prophetic knowledge, a symbol of courage at Badr, Uhud, the Trench, and Khaybar, and a paragon of justice, he served as the fourth Caliph during turbulent times before his martyrdom.",
        lesson: "Ali (RA) united profound scholarly wisdom with unmatched courage and integrity.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, III, 19-40."
      },
      {
        id: "e10_6",
        title: "Bilal al-Habashi (d. 640)",
        date: "First Muezzin",
        description: "An Abyssinian slave tortured on scorching desert sands for accepting Islam, yet steadfastly proclaiming 'Ahad! Ahad!' (One! One!). Purchased and freed by Abu Bakr (RA), he became Islam's first muezzin and a beloved companion of the Prophet.",
        lesson: "Bilal's rise from slavery to the first muezzin embodies Islam's principle of human equality.",
        reference: "Bukhari, Adhan, Manaqib; Ibn Sa'd, Tabaqat, III, 232-239."
      },
      {
        id: "e10_7",
        title: "Hamzah ibn Abdul-Muttalib (d. 625)",
        date: "Master of Martyrs",
        description: "The Prophet's uncle and foster brother, famed for his bravery. Accepting Islam in defense of the Prophet, he fought heroically at Badr and was martyred at Uhud, earning the eternal title 'Sayyid al-Shuhada' (Master of Martyrs).",
        lesson: "Hamzah (RA) channeled his courage entirely in defense of truth and justice.",
        reference: "Bukhari, Maghazi; Ibn Hisham, Sirah, III, 130-140."
      },
      {
        id: "e10_8",
        title: "A'ishah bint Abi Bakr (d. 678)",
        date: "Mother of the Believers",
        description: "The Prophet's wife and daughter of Abu Bakr (RA), she became one of Islam's greatest jurists and scholars, narrating 2,210 hadiths and teaching generations of companions and successors.",
        lesson: "A'ishah (RA) stands as one of the foremost pillars of Islamic scholarship.",
        reference: "Bukhari, Fada'il al-Sahabah; Ibn Sa'd, Tabaqat, VIII, 39-83."
      }
    ]
  },

  /* ============================================================
     PERIOD 11: MEDINAN PERIOD: SOCIAL AND CULTURAL LIFE
     ============================================================ */
  {
    id: "medinan-social-life",
    title: "Medinan Period: Social and Cultural Life",
    dateRange: "622 - 632",
    icon: "city-variant-outline",
    events: [
      {
        id: "e11_1",
        title: "Functions of Al-Masjid al-Nabawi",
        date: "Social Life",
        description: "Al-Masjid al-Nabawi served not only as a place of worship, but also as seat of governance, courthouse, school, military headquarters, guesthouse, clinic, and community center where delegations were received and matters decided through consultation.",
        lesson: "The mosque is the living heart and civic center of the Muslim community.",
        reference: "Ibn Hisham, Sirah, II, 353-359; Bukhari, Salat."
      },
      {
        id: "e11_2",
        title: "The Market of Medina and Economy",
        date: "Social Life",
        description: "The Prophet established a transparent market in Medina where fraud, usury, black-marketeering, and hoarding were prohibited, and honest weights and measures were enforced alongside institutionalized zakat and charity.",
        lesson: "Economic life thrives when regulated by ethics, transparency, and social solidarity.",
        reference: "Ibn Hisham, Sirah, II, 370; Bukhari, Buyu'."
      },
      {
        id: "e11_3",
        title: "Education and Learning",
        date: "Social Life",
        description: "Declaring 'Seeking knowledge is obligatory upon every Muslim,' the Prophet fostered literacy and scholarship in Al-Suffah, freed Badr captives in exchange for teaching children, and dedicated specific days to educating women.",
        lesson: "Education and knowledge constitute the community's most valuable asset.",
        reference: "Bukhari, Ilm; Ibn Majah, Muqaddimah."
      },
      {
        id: "e11_4",
        title: "Role of Women in Social Life",
        date: "Social Life",
        description: "Islam granted women rights to inheritance, property ownership, education, and commerce. Women excelled in scholarship (A'ishah), commerce (Khadijah), medicine (Umm Atiyyah), and civic life, pledging allegiance and expressing their views directly.",
        lesson: "Islam accorded women an honorable, active, and protected role in public and private life.",
        reference: "Bukhari, Ilm; Ibn Sa'd, Tabaqat, VIII."
      },
      {
        id: "e11_5",
        title: "Children and Family Life",
        date: "Social Life",
        description: "The Prophet treated children with warmth and playfulness, carried his grandsons on his shoulders, upheld compassion and mutual respect in family life, and instituted special protections for orphans and the vulnerable.",
        lesson: "A healthy, compassionate family is the foundation of a healthy society.",
        reference: "Bukhari, Adab; Muslim, Fada'il."
      },
      {
        id: "e11_6",
        title: "The Justice System",
        date: "Social Life",
        description: "Justice was applied impartially without privilege—requiring clear evidence, witnesses, and oaths, and holding even the closest relatives accountable before the law.",
        lesson: "Impartial justice without exception is the bedrock of an Islamic society.",
        reference: "Bukhari, Hudud, Ahkam; Muslim, Hudud."
      },
      {
        id: "e11_7",
        title: "Relations with Non-Muslims",
        date: "Social Life",
        description: "Through the Charter of Medina and treaties like that with Najran, non-Muslims were guaranteed protection of life, property, and freedom of worship, exemption from military service via jizyah, and full neighborly rights.",
        lesson: "Peaceful coexistence and religious freedom are foundational principles in Islam.",
        reference: "Ibn Hisham, Sirah, II, 360-370; M. Hamidullah, Al-Watha'iq al-Siyasiyyah."
      },
      {
        id: "e11_8",
        title: "Health and Hygiene",
        date: "Social Life",
        description: "Emphasizing 'Cleanliness is half of faith,' the Prophet promoted dental hygiene with the miswak, visiting the sick, medical treatment, and quarantine measures during plagues ('If you hear of an outbreak in a land, do not enter it; if it breaks out where you are, do not leave').",
        lesson: "Cleanliness, hygiene, and public health are integral to preserving life and faith.",
        reference: "Muslim, Taharah, Salam; Bukhari, Tibb."
      },
      {
        id: "e11_9",
        title: "Urban Development of Medina",
        date: "Social Life",
        description: "Medina flourished rapidly with new roads, markets, wells—such as the Well of Rumah purchased and endowed as a waqf by Uthman (RA)—and social welfare funded by zakat, establishing the first model of Islamic urban civilization.",
        lesson: "Civic development and public endowments reflect the constructive spirit of Islamic civilization.",
        reference: "Ibn Hisham, Sirah, II; Bukhari, Manaqib al-Ansar."
      },
      {
        id: "e11_10",
        title: "Innovations of the Charter of Medina",
        date: "Social Life",
        description: "As history's first written constitution, the Charter of Medina enshrined (1) freedom of religion and conscience, (2) security of life and property, (3) collective defense, (4) equality before the law, (5) fidelity to covenants, and (6) peaceful judicial arbitration.",
        lesson: "Islam pioneered the concepts of constitutional governance and the social contract.",
        reference: "Ibn Hisham, Sirah, II, 360-370; M. Hamidullah, Al-Watha'iq al-Siyasiyyah."
      }
    ]
  },

  /* ============================================================
     PERIOD 12: MIRACLES AND PROOFS OF PROPHETHOOD
     ============================================================ */
  {
    id: "miracles",
    title: "Miracles and Proofs of Prophethood",
    dateRange: "Thematic Module",
    icon: "star-four-points",
    events: [
      {
        id: "e12_1",
        title: "The Holy Quran: The Greatest Miracle",
        date: "Miracle",
        description: "The Prophet's supreme and eternal miracle is the Holy Quran—miraculous in its unmatched eloquence, inimitability (i'jaz), knowledge of the unseen, and timeless guidance: 'If mankind and the jinn gathered to produce the like of this Quran, they could not produce the like of it' (Al-Isra 17/88).",
        lesson: "The Quran is an enduring, living miracle accessible to intellects until the Day of Judgment.",
        reference: "Al-Isra 17/88; Al-Baqarah 2/23-24; Qadi Iyad, Al-Shifa."
      },
      {
        id: "e12_2",
        title: "Shaqq al-Qamar (Splitting of the Moon)",
        date: "Miracle",
        description: "When Meccan polytheists demanded a sign, the Prophet pointed toward the moon and it split into two distinct halves witnessed by the people of Mecca, though stubborn deniers dismissed it as magic, as recorded in Surah Al-Qamar (54/1).",
        lesson: "Physical miracles cannot compel a stubborn heart; faith is ultimately a choice of the heart.",
        reference: "Al-Qamar 54/1-2; Bukhari, Manaqib; Muslim, Qiyamah."
      },
      {
        id: "e12_3",
        title: "Water Flowing from His Fingers",
        date: "Miracle",
        description: "During Hudaybiyyah and other expeditions when water grew scarce, the Prophet placed his hand into a vessel and crystal-clear water gushed forth from between his fingers, sufficient for the entire army to drink and perform ablution.",
        lesson: "Divine blessing through the Prophet relieved the community in moments of acute hardship.",
        reference: "Bukhari, Manaqib; Muslim, Fada'il; Ibn Hisham, Sirah, III, 330."
      },
      {
        id: "e12_4",
        title: "Multiplication of Scarce Food",
        date: "Miracle",
        description: "On numerous occasions—most famously during the Battle of the Trench when Jabir ibn Abdullah's modest meal fed an entire army of a thousand men—small portions of food multiplied through the Prophet's blessing.",
        lesson: "True abundance (barakah) is a divine gift bestowed upon sincere generosity.",
        reference: "Bukhari, Maghazi, Manaqib; Muslim, Fada'il."
      },
      {
        id: "e12_5",
        title: "Weeping of the Palm Trunk",
        date: "Miracle",
        description: "Before a pulpit (minbar) was built in Medina, the Prophet delivered sermons leaning against a palm trunk. When he stepped onto the new pulpit, the trunk sobbed like a child until the Prophet descended and comforted it.",
        lesson: "Even inanimate creation felt spiritual devotion toward the Messenger of Allah.",
        reference: "Bukhari, Jumu'ah, Manaqib; Ibn Majah, Iqamah."
      },
      {
        id: "e12_6",
        title: "Communication with Animals",
        date: "Miracle",
        description: "Authentic narrations recount incidents where animals recognized and responded to the Prophet—such as a camel complaining of mistreatment, sheep greeting him, and Umm Ma'bad's dry ewe yielding abundant milk.",
        lesson: "The Prophet's mercy and spiritual authority encompassed all living creatures.",
        reference: "Bukhari, Manaqib; Muslim, Fada'il; Ibn Hisham, Sirah."
      },
      {
        id: "e12_7",
        title: "Prophecies of Future Events",
        date: "Miracle",
        description: "The Prophet foretold numerous future events that later materialized exactly as stated—including the conquest of Constantinople, the fall of the Sassanid and Byzantine empires, Khosrow's demise, Hasan's role in reconciling Muslims, and the martyrdoms of several companions.",
        lesson: "Accurate foreknowledge of the unseen stands among the clear proofs of prophethood.",
        reference: "Bukhari, Manaqib, Maghazi; Muslim, Fada'il, Fitan."
      },
      {
        id: "e12_8",
        title: "The Miracle of His Shama'il and Presence",
        date: "Miracle",
        description: "His radiant countenance, noble bearing, fragrance, and profound transformation during revelation captivated all who beheld him, serving as a living sign of his truthfulness.",
        lesson: "His outward grace mirrored the purity and perfection of his prophetic soul.",
        reference: "Tirmidhi, Shama'il; Qadi Iyad, Al-Shifa."
      },
      {
        id: "e12_9",
        title: "Spiritual Dimension of Isra and Mi'raj",
        date: "Miracle",
        description: "Beyond a physical journey from Mecca to Jerusalem and through the heavens, Isra and Mi'raj was a supreme spiritual ascension in which he met earlier prophets and received the gift of five daily prayers.",
        lesson: "Salah is the believer's daily spiritual ascension toward Allah.",
        reference: "Al-Isra 17/1; An-Najm 53/1-18; Bukhari, Salat; Muslim, Iman."
      },
      {
        id: "e12_10",
        title: "The Wisdom Behind Miracles",
        date: "Miracle",
        description: "Miracles serve to confirm prophethood rather than coerce belief; the Prophet was sent primarily with clear teaching and the enduring intellectual miracle of the Quran, so faith remains a conscious choice of reason, heart, and free will.",
        lesson: "True faith flourishes through reason, conscience, and free will rather than compulsion.",
        reference: "Al-Baqarah 2/118; Al-An'am 6/109; Qadi Iyad, Al-Shifa."
      }
    ]
  }
];
