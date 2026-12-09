import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TRANSLATIONS = {
  tr: {
    language: "Dil / Language",
    settings: "Ayarlar",
    general: "Genel",
    appearance: "Görünüm",
    accessibility: "Erişilebilirlik",
    notifications: "Bildirimler",
    prayers: "Namaz Vakitleri",
    reading: "Okuma",
    quran: "Kur'an",
    quranSource: "Kur'an kaynağı",
    mealEdition: "Meal kaynağı",
    fontSize: "Yazı boyutu",
    highContrast: "Yüksek kontrast",
    dyslexiaFont: "Okuma dostu yazı tipi",
    largeTargets: "Büyük dokunma hedefleri",
    simpleMode: "Basit mod",
    reduceMotion: "Animasyonları azalt",
    haptic: "Titreşimli geri bildirim",
    privacy: "Gizlilik politikası",
    clearCache: "Önbelleği temizle",
    resetAll: "Tüm verileri sıfırla",
    about: "Uygulama hakkında",
    changelog: "Değişiklik geçmişi",
    credits: "Teşekkürler",
    feedback: "Geri bildirim gönder",
    titles: {
      reading: "Okuma ve Kur'an",
      access: "Yazı ve düğme boyutu",
      accessOkuma: "Okuma ve görme",
      accessHareket: "Hareket ve dokunma",
      data: "Depolama",
      about: "Uygulama"
    }
  },
  en: {
    language: "Language",
    settings: "Settings",
    general: "General",
    appearance: "Appearance",
    accessibility: "Accessibility",
    notifications: "Notifications",
    prayers: "Prayer Times",
    reading: "Reading",
    quran: "Qur'an",
    quranSource: "Qur'an Source",
    mealEdition: "Meal Edition",
    fontSize: "Font Size",
    highContrast: "High Contrast",
    dyslexiaFont: "Dyslexia Font",
    largeTargets: "Large Touch Targets",
    simpleMode: "Simple Mode",
    reduceMotion: "Reduce Motion",
    haptic: "Haptic Feedback",
    privacy: "Privacy Policy",
    clearCache: "Clear Cache",
    resetAll: "Reset All",
    about: "About",
    changelog: "Changelog",
    credits: "Credits",
    feedback: "Send Feedback",
    titles: {
      reading: "Reading & Qur'an",
      access: "Text & Button Size",
      accessOkuma: "Reading & Visual",
      accessHareket: "Movement & Touch",
      data: "Storage",
      about: "About"
    }
  }
};

// Module-level current language so non-React helpers can localize too.
let currentLanguage = 'tr';
export const getCurrentLanguage = () => currentLanguage;
export const tL = (tr, en) => (currentLanguage === 'en' ? en : tr);

// Get the stored language preference from async storage or use default
const getStoredLanguage = async () => {
  try {
    const storage = await AsyncStorage.getItem('app_language');
    if (storage) return storage;
  } catch (e) {
    // Ignore storage errors
  }
  return 'tr'; // Default to Turkish
};

export const TranslationContext = createContext({
  t: (key) => key, // fallback: return key itself
  language: 'tr',
  setLanguage: async (lang) => {}
});

export const useTranslation = () => useContext(TranslationContext);

export const TranslationProvider = ({ children }) => {
  const [language, setLanguage] = useState('tr');

  // Load saved language on mount
  useEffect(() => {
    let isMounted = true;
    getStoredLanguage().then((savedLang) => {
      if (isMounted && savedLang) {
        currentLanguage = savedLang;
        setLanguage(savedLang);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Set language and store it
  const changeLanguage = async (lang) => {
    try {
      await AsyncStorage.setItem('app_language', lang);
      currentLanguage = lang;
      setLanguage(lang);
    } catch (e) {
      console.warn('Could not save language preference', e);
      currentLanguage = lang;
      setLanguage(lang);
    }
  };

  // Get translation function
  const t = (key) => {
    const translations = TRANSLATIONS[language];
    if (!translations) return key;
    
    // Handle nested keys like "titles.reading"
    const parts = key.split('.');
    let value = translations;
    
    for (const part of parts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part];
      } else {
        // Key not found, return the key itself
        return key;
      }
    }
    
    return value || key;
  };

  return (
    <TranslationContext.Provider value={{ t, language, setLanguage: changeLanguage }}>
      {children}
    </TranslationContext.Provider>
  );
};
