// src/theme/colors.js

/* ================================================================
   WCAG 2.1 AA KONTRAST & RENK ENTERPOLASYON YARDIMCILARI
   ================================================================ */
const parseHex = (hex) => {
  const clean = String(hex || '#000000').replace('#', '');
  return {
    r: parseInt(clean.substring(0, 2), 16) || 0,
    g: parseInt(clean.substring(2, 4), 16) || 0,
    b: parseInt(clean.substring(4, 6), 16) || 0,
  };
};

const toHex = (n) =>
  Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');

const interpolateHex = (hex1, hex2, factor = 0.5) => {
  const t = Math.max(0, Math.min(1, factor));
  const c1 = parseHex(hex1);
  const c2 = parseHex(hex2);
  return `#${toHex(c1.r + (c2.r - c1.r) * t)}${toHex(c1.g + (c2.g - c1.g) * t)}${toHex(c1.b + (c2.b - c1.b) * t)}`;
};

const getLuminance = (hex) => {
  const { r: rawR, g: rawG, b: rawB } = parseHex(hex);
  const [r, g, b] = [rawR / 255, rawG / 255, rawB / 255].map((v) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  );
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};

/* ================================================================
   VARSAYILAN SABİTLER (Koyu: Grafen | Aydınlık: Fildişi | Renk: Türbe Yeşili)
   ================================================================ */
export const DEFAULT_LIGHT_THEME = 'light'; // Fildişi
export const DEFAULT_DARK_THEME = 'obsidian'; // Grafen
export const DEFAULT_ACCENT_COLOR = 'emerald'; // Türbe Yeşili

/* ================================================================
   VURGU RENKLERİ (ACCENT COLORS) - SADE & WCAG AA UYUMLU PALETLER
   ================================================================ */
export const ACCENT_COLORS = {
  /* --- Klasik & Geleneksel (Varsayılan: Türbe Yeşili / Emerald) --- */
  emerald: {
    id: 'emerald',
    name: 'Türbe Yeşili',
    nameEn: 'Tomb Green',
    primary: '#34B88A',
    dark: '#047857',
    light: '#D1FAE5',
    glow: 'rgba(52, 184, 138, 0.14)',
  },
  amber: {
    id: 'amber',
    name: 'Kehribar',
    nameEn: 'Amber',
    primary: '#CCA04B',
    dark: '#855817',
    light: '#F3E6CC',
    glow: 'rgba(204, 160, 75, 0.14)',
  },
  gold: {
    id: 'gold',
    name: 'Hilal Gold',
    nameEn: 'Hilal Gold',
    primary: '#C79B46',
    dark: '#7E5416',
    light: '#F2E5C7',
    glow: 'rgba(199, 155, 70, 0.14)',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Safir',
    nameEn: 'Sapphire',
    primary: '#5C8CE6',
    dark: '#1E40AF',
    light: '#DBEAFE',
    glow: 'rgba(92, 140, 230, 0.14)',
  },
  teal: {
    id: 'teal',
    name: 'Gökyüzü',
    nameEn: 'Sky',
    primary: '#3BA89E',
    dark: '#115E59',
    light: '#CCFBF1',
    glow: 'rgba(59, 168, 158, 0.14)',
  },

  /* --- Modern & Minimalist Pastel --- */
  nordic: {
    id: 'nordic',
    name: 'İskandinav Mavisi',
    nameEn: 'Nordic Blue',
    primary: '#7A82E6',
    dark: '#3730A3',
    light: '#E0E7FF',
    glow: 'rgba(122, 130, 230, 0.14)',
  },
  mint: {
    id: 'mint',
    name: 'Taze Nane',
    nameEn: 'Fresh Mint',
    primary: '#47B89C',
    dark: '#065F46',
    light: '#D1FAE5',
    glow: 'rgba(71, 184, 156, 0.14)',
  },
  coral: {
    id: 'coral',
    name: 'Mercan',
    nameEn: 'Coral',
    primary: '#D96B82',
    dark: '#9F1239',
    light: '#FFE4E6',
    glow: 'rgba(217, 107, 130, 0.14)',
  },
  lavender: {
    id: 'lavender',
    name: 'Lavanta',
    nameEn: 'Lavender',
    primary: '#957CE0',
    dark: '#5B21B6',
    light: '#EDE9FE',
    glow: 'rgba(149, 124, 224, 0.14)',
  },
  peach: {
    id: 'peach',
    name: 'Şeftali',
    nameEn: 'Peach',
    primary: '#D98254',
    dark: '#9A3412',
    light: '#FFEDD5',
    glow: 'rgba(217, 130, 84, 0.14)',
  },

  /* --- Cyberpunk & Canlı Neon (Sakinleştirilmiş) --- */
  electricCyan: {
    id: 'electricCyan',
    name: 'Elektrik Turkuaz',
    nameEn: 'Electric Cyan',
    primary: '#3DA5BD',
    dark: '#164E63',
    light: '#CFFAFE',
    glow: 'rgba(61, 165, 189, 0.14)',
  },
  neonPurple: {
    id: 'neonPurple',
    name: 'Neon Mor',
    nameEn: 'Neon Purple',
    primary: '#A374DB',
    dark: '#581C87',
    light: '#F3E8FF',
    glow: 'rgba(163, 116, 219, 0.14)',
  },
  sunsetOrange: {
    id: 'sunsetOrange',
    name: 'Gün Batımı',
    nameEn: 'Sunset',
    primary: '#D48C46',
    dark: '#78350F',
    light: '#FFEDD5',
    glow: 'rgba(212, 140, 70, 0.14)',
  },
  emeraldGreen: {
    id: 'emeraldGreen',
    name: 'Siber Zümrüt',
    nameEn: 'Cyber Emerald',
    primary: '#3EB089',
    dark: '#064E3B',
    light: '#D1FAE5',
    glow: 'rgba(62, 176, 137, 0.14)',
  },

  /* --- Bozkır & Sıcak Toprak Tonları --- */
  bronze: {
    id: 'bronze',
    name: 'Tunç',
    nameEn: 'Bronze',
    primary: '#BD8153',
    dark: '#6B3912',
    light: '#EAD4C1',
    glow: 'rgba(189, 129, 83, 0.14)',
  },
  copper: {
    id: 'copper',
    name: 'Bakır',
    nameEn: 'Copper',
    primary: '#C47D47',
    dark: '#78350F',
    light: '#EFE0D0',
    glow: 'rgba(196, 125, 71, 0.14)',
  },
  clay: {
    id: 'clay',
    name: 'Kiremit',
    nameEn: 'Clay',
    primary: '#C97053',
    dark: '#7C2D12',
    light: '#F0D8CE',
    glow: 'rgba(201, 112, 83, 0.14)',
  },
  ruby: {
    id: 'ruby',
    name: 'Yakut',
    nameEn: 'Ruby',
    primary: '#C9637A',
    dark: '#881337',
    light: '#FCE7EC',
    glow: 'rgba(201, 99, 122, 0.14)',
  },
  rose: {
    id: 'rose',
    name: 'Gül',
    nameEn: 'Rose',
    primary: '#D16D84',
    dark: '#9F1239',
    light: '#FCE7EC',
    glow: 'rgba(209, 109, 132, 0.14)',
  },
  saffron: {
    id: 'saffron',
    name: 'Safran',
    nameEn: 'Saffron',
    primary: '#CFA04A',
    dark: '#78350F',
    light: '#F3E6C6',
    glow: 'rgba(207, 160, 74, 0.14)',
  },
  terracotta: {
    id: 'terracotta',
    name: 'Terrakota',
    nameEn: 'Terracotta',
    primary: '#C47358',
    dark: '#7A2C14',
    light: '#F2D9D0',
    glow: 'rgba(196, 115, 88, 0.14)',
  },

  /* --- Doğa & Orman Tonları --- */
  forest: {
    id: 'forest',
    name: 'Orman',
    nameEn: 'Forest',
    primary: '#499E6A',
    dark: '#14532D',
    light: '#DCFCE7',
    glow: 'rgba(73, 158, 106, 0.14)',
  },
  sage: {
    id: 'sage',
    name: 'Adaçayı',
    nameEn: 'Sage',
    primary: '#7BA189',
    dark: '#2D4435',
    light: '#DCE8E1',
    glow: 'rgba(123, 161, 137, 0.14)',
  },
  moss: {
    id: 'moss',
    name: 'Yosun',
    nameEn: 'Moss',
    primary: '#7FA352',
    dark: '#2F4812',
    light: '#E6F0D8',
    glow: 'rgba(127, 163, 82, 0.14)',
  },
  lime: {
    id: 'lime',
    name: 'Zeytin',
    nameEn: 'Olive',
    primary: '#8EAD59',
    dark: '#365314',
    light: '#E7F0D8',
    glow: 'rgba(142, 173, 89, 0.14)',
  },

  /* --- Gece & Gökyüzü Tonları --- */
  midnight: {
    id: 'midnight',
    name: 'Gece',
    nameEn: 'Night',
    primary: '#5E8CE0',
    dark: '#1E3A8A',
    light: '#DCE7FA',
    glow: 'rgba(94, 140, 224, 0.14)',
  },
  indigo: {
    id: 'indigo',
    name: 'Çivit',
    nameEn: 'Indigo',
    primary: '#6E79DC',
    dark: '#312E81',
    light: '#E0E7FF',
    glow: 'rgba(110, 121, 220, 0.14)',
  },
  ocean: {
    id: 'ocean',
    name: 'Okyanus',
    nameEn: 'Ocean',
    primary: '#4B9CD3',
    dark: '#0C4A6E',
    light: '#DCEEFB',
    glow: 'rgba(75, 156, 211, 0.14)',
  },
  violet: {
    id: 'violet',
    name: 'Erguvan',
    nameEn: 'Violet',
    primary: '#977AE0',
    dark: '#4C1D95',
    light: '#EDE9FE',
    glow: 'rgba(151, 122, 224, 0.14)',
  },
  plum: {
    id: 'plum',
    name: 'Mürdüm',
    nameEn: 'Plum',
    primary: '#A86BA9',
    dark: '#500750',
    light: '#F0E1F0',
    glow: 'rgba(168, 107, 169, 0.14)',
  },

  /* --- Nötr & Zarif Tonlar --- */
  pearl: {
    id: 'pearl',
    name: 'İnci',
    nameEn: 'Pearl',
    primary: '#94A3B8',
    dark: '#1E293B',
    light: '#E2E8F0',
    glow: 'rgba(148, 163, 184, 0.14)',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidyen',
    nameEn: 'Obsidian',
    primary: '#8492A6',
    dark: '#0F172A',
    light: '#CBD5E1',
    glow: 'rgba(132, 146, 166, 0.14)',
  },
  cyan: {
    id: 'cyan',
    name: 'Turkuaz',
    nameEn: 'Turquoise',
    primary: '#47A6BD',
    dark: '#155E75',
    light: '#D8F1F7',
    glow: 'rgba(71, 166, 189, 0.14)',
  },
};

/* ================================================================
   TEMEL TEMALAR — VARSAYILANLAR: FİLDİŞİ (light) & GRAFEN (obsidian)
   ================================================================ */
export const BASE_THEMES = {
  light: {
    mode: 'light',
    name: 'Fildişi',
    nameEn: 'Ivory',
    descEn: 'Default warm light',
    icon: 'sunny-outline',
    desc: 'Varsayılan sıcak aydınlık',
    background: '#F7F5F0',
    surface: '#FFFFFF',
    surfaceElevated: '#EFECE4',
    border: '#E2DDD2',
    text: '#181C1A',
    textDim: '#4B5550',
    textMuted: '#737D78',
    compatibleAccents: [
      'emerald', 'nordic', 'mint', 'coral', 'lavender', 'peach',
      'amber', 'gold', 'sapphire', 'teal',
      'bronze', 'copper', 'clay', 'ruby', 'rose', 'saffron', 'terracotta',
      'forest', 'sage', 'moss', 'lime',
      'indigo', 'violet', 'plum',
      'pearl', 'obsidian',
    ],
  },

  obsidian: {
    mode: 'obsidian',
    name: 'Grafen',
    nameEn: 'Graphene',
    descEn: 'Default dark anthracite',
    icon: 'moon-outline',
    desc: 'Varsayılan koyu antrasit',
    background: '#111317',
    surface: '#181B20',
    surfaceElevated: '#20242B',
    border: '#2A2F38',
    text: '#F2F4F3',
    textDim: '#A3ABA7',
    textMuted: '#6E7672',
    compatibleAccents: [
      'emerald', 'nordic', 'mint', 'coral', 'lavender', 'peach',
      'electricCyan', 'neonPurple', 'sunsetOrange', 'emeraldGreen',
      'sapphire', 'teal',
      'ruby', 'rose', 'saffron',
      'sage', 'moss',
      'midnight', 'indigo', 'ocean', 'violet', 'plum',
      'pearl', 'obsidian', 'cyan',
    ],
  },

  modernLight: {
    mode: 'modernLight',
    name: 'Modern Açık',
    nameEn: 'Modern Light',
    descEn: 'Minimalist white',
    icon: 'sunny-outline',
    desc: 'Minimalist beyaz',
    background: '#F8F9FA',
    surface: '#FFFFFF',
    surfaceElevated: '#F1F3F5',
    border: '#DEE2E6',
    text: '#14171A',
    textDim: '#495057',
    textMuted: '#6C757D',
  },

  sepia: {
    mode: 'sepia',
    name: 'Sepya',
    nameEn: 'Sepia',
    descEn: 'Old manuscript',
    icon: 'book-outline',
    desc: 'Eski el yazması',
    background: '#F2ECE1',
    surface: '#FAF7F0',
    surfaceElevated: '#E7DFD0',
    border: '#D4C8B2',
    text: '#261D14',
    textDim: '#4F4133',
    textMuted: '#756554',
  },

  sand: {
    mode: 'sand',
    name: 'Kum',
    nameEn: 'Sand',
    descEn: 'Desert warmth',
    icon: 'hourglass-outline',
    desc: 'Çöl sıcaklığı',
    background: '#EFE9DC',
    surface: '#F9F5EC',
    surfaceElevated: '#E3DAC8',
    border: '#CFC3AC',
    text: '#211B14',
    textDim: '#4A3F33',
    textMuted: '#6E6050',
  },

  carbonNight: {
    mode: 'carbonNight',
    name: 'Gece Karbonu',
    nameEn: 'Carbon Night',
    descEn: 'Deep modern dark',
    icon: 'moon-outline',
    desc: 'Derin modern koyu',
    background: '#121418',
    surface: '#191C21',
    surfaceElevated: '#22262D',
    border: '#2D323B',
    text: '#F4F5F6',
    textDim: '#B2B8C2',
    textMuted: '#79808C',
  },

  dark: {
    mode: 'dark',
    name: 'Slate Koyu',
    nameEn: 'Slate Dark',
    descEn: 'Modern dark gray',
    icon: 'ellipse-outline',
    desc: 'Modern koyu gri',
    background: '#131820',
    surface: '#1B222D',
    surfaceElevated: '#242D3B',
    border: '#323E50',
    text: '#F1F5F9',
    textDim: '#B0BAC7',
    textMuted: '#788496',
  },

  charcoal: {
    mode: 'charcoal',
    name: 'Titanyum',
    nameEn: 'Titanium',
    descEn: 'Neutral flat dark',
    icon: 'hardware-chip-outline',
    desc: 'Nötr düz koyu',
    background: '#141414',
    surface: '#1D1D1D',
    surfaceElevated: '#262626',
    border: '#333333',
    text: '#F3F3F3',
    textDim: '#B5B5B5',
    textMuted: '#7D7D7D',
  },

  midnight: {
    mode: 'midnight',
    name: 'Gece Yarısı',
    nameEn: 'Midnight',
    descEn: 'Navy sky',
    icon: 'cloudy-night-outline',
    desc: 'Lacivert gökyüzü',
    background: '#0F1626',
    surface: '#162036',
    surfaceElevated: '#1E2B47',
    border: '#2C3D61',
    text: '#F1F5F9',
    textDim: '#AEB9CE',
    textMuted: '#75829C',
  },

  cyber: {
    mode: 'cyber',
    name: 'Siber',
    nameEn: 'Cyber',
    descEn: 'Deep purple night',
    icon: 'sparkles-outline',
    desc: 'Derin mor gece',
    background: '#13111E',
    surface: '#1B182B',
    surfaceElevated: '#25213B',
    border: '#363154',
    text: '#F3F2F8',
    textDim: '#B8B3CF',
    textMuted: '#7E7899',
    widget: {
      gold: '#B89AE8',
      goldSoft: '#6D4BA6',
      goldBright: '#E4D8F7',
    },
  },

  oled: {
    mode: 'oled',
    name: 'OLED',
    nameEn: 'OLED',
    descEn: 'Pure black',
    icon: 'phone-portrait-outline',
    desc: 'Saf siyah',
    background: '#000000',
    surface: '#111111',
    surfaceElevated: '#1A1A1A',
    border: '#262626',
    text: '#F5F5F5',
    textDim: '#B0B0B0',
    textMuted: '#787878',
  },
};

/* ================================================================
   GÜNÜN SAATİNE GÖRE KADEMELİ DİNAMİK TEMA HESAPLAYICI
- 05:30 - 07:30: Grafen -> Fildişi (Şafak / Sabah Aydınlanması)
- 07:30 - 16:30: Tam Fildişi (Gündüz Aydınlık)
- 16:30 - 18:30: Fildişi -> Sıcak İkindi/Gün Batımı Tonu (Kademeli Kısılma)
- 18:30 - 20:00: Gün Batımı -> Grafen (Akşam Kararması)
- 20:00 - 05:30: Tam Grafen (Gece Koyu)
   ================================================================ */
const blendBaseThemes = (themeA, themeB, ratio, modeLabel = 'dynamic') => {
  const bg = interpolateHex(themeA.background, themeB.background, ratio);

  return {
    mode: modeLabel,
    name: 'Dinamik',
    icon: 'contrast-outline',
    desc: 'Günün saatine göre otomatik',
    background: bg,
    surface: interpolateHex(themeA.surface, themeB.surface, ratio),
    surfaceElevated: interpolateHex(themeA.surfaceElevated, themeB.surfaceElevated, ratio),
    border: interpolateHex(themeA.border, themeB.border, ratio),
    text: interpolateHex(themeA.text, themeB.text, ratio),
    textDim: interpolateHex(themeA.textDim, themeB.textDim, ratio),
    textMuted: interpolateHex(themeA.textMuted, themeB.textMuted, ratio),
  };
};

const resolveDynamicBaseTheme = (date = new Date()) => {
  const hours = date.getHours() + date.getMinutes() / 60;
  const ivory = BASE_THEMES[DEFAULT_LIGHT_THEME]; // Fildişi
  const graphene = BASE_THEMES[DEFAULT_DARK_THEME]; // Grafen
  const duskWarm = BASE_THEMES.sand; // Gün batımı ara sıcak tonu

  // 1. Şafak Aydınlanması (05:30 -> 07:30)
  if (hours >= 5.5 && hours < 7.5) {
    const progress = (hours - 5.5) / 2.0;
    return blendBaseThemes(graphene, ivory, progress);
  }

  // 2. Tam Gündüz (07:30 -> 16:30) -> Fildişi
  if (hours >= 7.5 && hours < 16.5) {
    return { ...ivory, mode: 'dynamic' };
  }

  // 3. İkindi / Gün Batımı Yumuşak Kısılma (16:30 -> 18:30)
  if (hours >= 16.5 && hours < 18.5) {
    const progress = (hours - 16.5) / 2.0;
    return blendBaseThemes(ivory, duskWarm, progress);
  }

  // 4. Akşam Kararması (18:30 -> 20:00)
  if (hours >= 18.5 && hours < 20.0) {
    const progress = (hours - 18.5) / 1.5;
    return blendBaseThemes(duskWarm, graphene, progress);
  }

  // 5. Gece (20:00 -> 05:30) -> Grafen
  return { ...graphene, mode: 'dynamic' };
};

/* ================================================================
   OTOMATİK TÜRETİLEN LİSTELER & MATRİSLER
   ================================================================ */
export const THEME_MODES = [
  { id: 'dynamic', name: 'Dinamik', nameEn: 'Dynamic', desc: 'Günün saatine göre otomatik', descEn: 'Automatic by time of day', icon: 'contrast-outline' },
  ...Object.entries(BASE_THEMES).map(([id, theme]) => ({
    id,
    name: theme.name || id,
    nameEn: theme.nameEn || theme.name || id,
    icon: theme.icon || 'color-palette-outline',
    desc: theme.desc || '',
    descEn: theme.descEn || theme.desc || '',
  })),
];

export const VALID_THEME_MODES = THEME_MODES.map((t) => t.id);

export const VALID_WIDGET_THEME_MODES = ['auto', ...Object.keys(BASE_THEMES)];

export const THEME_ACCENT_COMPAT = Object.entries(BASE_THEMES).reduce(
  (acc, [id, theme]) => {
    acc[id] = Array.isArray(theme.compatibleAccents) ? theme.compatibleAccents : null;
    return acc;
  },
  { dynamic: null }
);


/* ================================================================
   TEMA OLUŞTURUCU (BUILDER)
- Varsayılan Koyu: Grafen (obsidian)
- Varsayılan Aydınlık: Fildişi (light)
- Varsayılan Renk: Türbe Yeşili (emerald)
   ================================================================ */
export const buildTheme = (
  themeMode = 'dynamic',
  accentId = DEFAULT_ACCENT_COLOR,
  now = new Date()
) => {
  let base;
  if (themeMode === 'dynamic') {
    base = resolveDynamicBaseTheme(now);
  } else {
    base = BASE_THEMES[themeMode] || BASE_THEMES[DEFAULT_DARK_THEME];
  }

  const accent = ACCENT_COLORS[accentId] || ACCENT_COLORS[DEFAULT_ACCENT_COLOR];
  const isLightTheme = getLuminance(base.background) > 0.42;
  const primaryColor = isLightTheme ? accent.dark : accent.primary;

  const { compatibleAccents: _c, widget: _w, ...cleanBase } = base;

  return {
    ...cleanBase,
    isLight: isLightTheme,
    primary: primaryColor,
    primaryDark: accent.dark,
    primaryLight: accent.light,
    primaryGlow: accent.glow,
  };
};

/* ================================================================
   VURGU RENGİ GRUPLARI
   ================================================================ */
export const ACCENT_GROUPS = [
  {
    name: 'Klasik',
    nameEn: 'Classic',
    ids: ['emerald', 'amber', 'gold', 'sapphire', 'teal'],
  },
  {
    name: 'Modern Pastel',
    nameEn: 'Modern Pastel',
    ids: ['nordic', 'mint', 'coral', 'lavender', 'peach'],
  },
  {
    name: 'Neon & Canlı',
    nameEn: 'Neon & Vivid',
    ids: ['electricCyan', 'neonPurple', 'sunsetOrange', 'emeraldGreen'],
  },
  {
    name: 'Sıcak Toprak',
    nameEn: 'Warm Earth',
    ids: ['ruby', 'rose', 'clay', 'terracotta', 'saffron', 'copper'],
  },
  {
    name: 'Doğa',
    nameEn: 'Nature',
    ids: ['forest', 'moss', 'sage', 'lime'],
  },
  {
    name: 'Gece & Derin',
    nameEn: 'Night & Deep',
    ids: ['midnight', 'indigo', 'violet', 'ocean', 'plum'],
  },
  {
    name: 'Nötr & Zarif',
    nameEn: 'Neutral & Elegant',
    ids: ['pearl', 'obsidian', 'bronze', 'cyan'],
  },
];