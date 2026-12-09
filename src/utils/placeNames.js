// src/utils/placeNames.js
// Konum adlarının İngilizce gösterimi: bilinen egzonimler + Türkçe harflerin
// Latin karşılıkları. Saklanan/aranan değerler değiştirilmez; yalnızca gösterim.

const PLACE_NAME_EN = {
  // Ülke / bölge
  'Türkiye': 'Türkiye',
  'Avusturya': 'Austria',
  'Almanya': 'Germany',
  'Fransa': 'France',
  'Hollanda': 'Netherlands',
  'Birleşik Krallık': 'United Kingdom',
  'Azerbaycan': 'Azerbaijan',
  'Bosna-Hersek': 'Bosnia and Herzegovina',
  'Amerika Birleşik Devletleri': 'United States',
  'Suudi Arabistan': 'Saudi Arabia',
  'Filistin': 'Palestine',
  // Şehirler
  'Viyana': 'Vienna',
  'Londra': 'London',
  'Köln': 'Cologne',
  'Bakü': 'Baku',
  'Saraybosna': 'Sarajevo',
  'Mekke': 'Mecca',
  'Medine': 'Medina',
  'Kudüs': 'Jerusalem',
  // İlçe adı olarak kullanılan genel sözcük
  'Merkez': 'Center',
  // GPS ile bulunan konum için yer tutucu
  'Konumum': 'My location',
};

export function toLatinPlaceName(name) {
  return String(name ?? '')
    .replace(/İ/g, 'I').replace(/ı/g, 'i')
    .replace(/Ş/g, 'S').replace(/ş/g, 's')
    .replace(/Ğ/g, 'G').replace(/ğ/g, 'g')
    .replace(/Ü/g, 'U').replace(/ü/g, 'u')
    .replace(/Ö/g, 'O').replace(/ö/g, 'o')
    .replace(/Ç/g, 'C').replace(/ç/g, 'c')
    .replace(/â/g, 'a').replace(/Â/g, 'A')
    .replace(/î/g, 'i').replace(/û/g, 'u');
}

export function localizePlaceName(name, enName) {
  if (!name) return name;
  if (enName) return enName;
  const mapped = PLACE_NAME_EN[name];
  if (mapped) return mapped;
  return toLatinPlaceName(name);
}

const TURKEY_COUNTRY_NAMES = new Set(['türkiye', 'turkiye', 'turkey', 'tr']);

// Konum Türkiye'de mi? Diyanet API yalnızca Türkiye şehirlerini tanır.
export function isTurkeyLocation(location) {
  const country = String(location?.country ?? '').trim().toLocaleLowerCase('tr-TR');
  if (country) return TURKEY_COUNTRY_NAMES.has(country);
  const lat = Number(location?.latitude);
  const lon = Number(location?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return true;
  return lat >= 35.5 && lat <= 42.5 && lon >= 25.5 && lon <= 45;
}
