// src/services/quranReaderService.js
// 5 kaynak arasında birleştirici arayüz

import * as OfflineApi from './quranOfflineApi';
import * as QuranComApi from './quranWordByWordApi';
import * as ApacikApi from './apacikKuranApi';
import * as AcikKuranApi from './acikKuranApi';
import * as DiyanetApi from './diyanetKuranApi';
import { getCurrentLanguage } from '../i18n/TranslationContext';

// İngilizce meal yalnızca Quran.com kaynağında desteklenir.
export const ENGLISH_CAPABLE_SOURCE = 'qurancom';

/* ================================================================
   Kaynak tanımları
   ================================================================ */
export const QURAN_SOURCES = {
  offline: {
    id: 'offline',
    label: 'Çevrimdışı Kur\'an',
    labelEn: "Offline Qur'an",
    description: 'Diyanet meali · İnternet gerekmez · tam metin',
    descriptionEn: 'Diyanet translation · no internet required · full text',
    wordByWord: false,
    latin: false,
    footnotes: false,
    attribution:
      'Kur\'an-ı Kerim · Diyanet İşleri Başkanlığı meali · cihaza gömülü',
    attributionEn: "Qur'an · Diyanet Presidency translation · built in on device",
    requiresApiKey: false,
    isOffline: true,
  },
  qurancom: {
    id: 'qurancom',
    label: 'Quran.com',
    labelEn: 'Quran.com',
    description: 'Diyanet meali + kelime kelime',
    descriptionEn: 'Saheeh International translation + word by word',
    wordByWord: true,
    latin: true,
    footnotes: false,
    attribution: 'Kur\'an-ı Kerim · Diyanet İşleri Başkanlığı meali',
    attributionEn: "Qur'an · Saheeh International translation (Quran.com)",
    requiresApiKey: false,
  },
  diyanet: { // API anahtarı zorunluluğu sebebiyle kaldırmalıyız.
    id: 'diyanet',
    label: 'Diyanet (Beta)',
    labelEn: 'Diyanet (Beta)',
    description: 'Resmî API · sure başına 9 ayet',
    descriptionEn: 'Official API · 9 verses per surah',
    wordByWord: false,
    latin: true,
    footnotes: false,
    attribution:
      'Kur\'an-ı Kerim · T.C. Diyanet İşleri Başkanlığı · açık kaynak API',
    attributionEn: "Qur'an · T.C. Diyanet Presidency · open-source API",
    requiresApiKey: true,
    disclaimer:
      'Diyanet geliştirme API\'si sure başına yalnızca ilk 9 ayeti döndürür',
    disclaimerEn:
      'Diyanet development API returns only the first 9 verses per surah',
  },
  acikkuran: {
    id: 'acikkuran',
    label: 'Açık Kuran',
    labelEn: 'Acik Kuran',
    description: 'Erhan Aktaş meali + dipnotlar',
    descriptionEn: 'Erhan Aktaş translation + footnotes',
    wordByWord: false,
    latin: true,
    footnotes: true,
    attribution:
      'Kur\'an-ı Kerim · Erhan Aktaş (Kerim Kur\'an) meali · açık kaynak',
    attributionEn: "Qur'an · Erhan Aktaş (Kerim Kur'an) translation · open source",
    requiresApiKey: false,
  },
  apacik: {
    id: 'apacik',
    label: 'Apaçık Kuran',
    labelEn: 'Apacik Kuran',
    description: 'Şinasi Güneş meali',
    descriptionEn: 'Şinasi Güneş translation',
    wordByWord: false,
    latin: true,
    footnotes: false,
    attribution: 'Kur\'an-ı Kerim · Şinasi Güneş meali · Apaçık Kuran',
    attributionEn: "Qur'an · Şinasi Güneş translation · Apacik Kuran",
    requiresApiKey: false,
  },
};

// FİLTRE YOK — 5 kaynak da her build'de görünür
export const QURAN_SOURCE_LIST = Object.values(QURAN_SOURCES);

export function getSourceInfo(sourceId) {
  return QURAN_SOURCES[sourceId] || QURAN_SOURCES.offline;
}

/* ================================================================
   Birleşik fetch
   ================================================================ */
export async function fetchSurahVerses(sourceId, surahNumber, options = {}) {
  const source = getSourceInfo(sourceId);

  // Offline — bundled JSON'dan okur, internet gerekmez
  if (source.id === 'offline') {
    return await OfflineApi.fetchSurahVerses(surahNumber);
  }

  // Apaçık Kuran
  if (source.id === 'apacik') {
    return await ApacikApi.fetchSurahVerses(surahNumber);
  }

  // Açık Kuran
  if (source.id === 'acikkuran') {
    return await AcikKuranApi.fetchSurahVerses(surahNumber, {
      authorId: options.authorId ?? AcikKuranApi.DEFAULT_AUTHOR_ID,
      signal: options.signal,
      withWords: options.withWords === true,
    });
  }

  // Diyanet resmî API (Beta)
  if (source.id === 'diyanet') {
    if (!options.apiKey) {
      throw new Error(
        'Diyanet API anahtarı gerekli.\n\n' +
        'Ayarlar → İbadet → Diyanet API Anahtarı bölümünden anahtarınızı ekleyin.',
      );
    }
    return await DiyanetApi.fetchSurahVerses(
      surahNumber,
      options.apiKey,
      { signal: options.signal },
    );
  }

  // qurancom (fallback)
  const defaultTranslationId = getCurrentLanguage() === 'en'
    ? QuranComApi.DEFAULT_EN_TRANSLATION_ID
    : QuranComApi.DEFAULT_TRANSLATION_ID;
  const verses = await QuranComApi.fetchSurahWordByWord(
    surahNumber,
    options.translationId ?? defaultTranslationId,
  );

  return verses.map((v) => ({
    ...v,
    latin: v.words.map((w) => w.transliteration).filter(Boolean).join(' '),
    relatedVerses: [],
    footnotes: [],
    source: 'qurancom',
  }));
}

/* ================================================================
   Cache temizleme
   ================================================================ */
export async function clearAllQuranCache() {
  const results = await Promise.all([
    QuranComApi.clearQuranCache().catch(() => 0),
    ApacikApi.clearApacikKuranCache().catch(() => 0),
    AcikKuranApi.clearAcikKuranCache().catch(() => 0),
    DiyanetApi.clearDiyanetKuranCache().catch(() => 0),
    OfflineApi.clearOfflineCache().catch(() => 0),
  ]);
  return results.reduce((sum, n) => sum + (n || 0), 0);
}