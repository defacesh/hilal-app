// src/data/ramazanDataEn.js
// Static data + helpers for Ramadan, sacred nights (Qandils), and Islamic holidays

/* ================================================================
   Hijri month names
   ================================================================ */
export const HIJRI_MONTHS = [
  'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
  'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Sha\'ban',
  'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah',
];

/* ================================================================
   Known religious days (approx. 2025–2027)
   — Gregorian dates based on the Diyanet calendar
   — Separate calculation is performed for the month of Ramadan
   ================================================================ */
export const RELIGIOUS_DAYS = [
  // 2025
  { id: 'kandil-miraç-2025', date: '2025-01-26', name: 'Laylat al-Mi\'raj (Isra and Mi\'raj)', type: 'kandil' },
  { id: 'kandil-berat-2025', date: '2025-02-13', name: 'Laylat al-Bara\'ah (Mid-Sha\'ban)', type: 'kandil' },
  { id: 'ramazan-baslangic-2025', date: '2025-03-01', name: 'Start of Ramadan', type: 'ramazan' },
  { id: 'kadir-gecesi-2025', date: '2025-03-26', name: 'Laylat al-Qadr (Night of Power)', type: 'kandil' },
  { id: 'ramazan-bayrami-2025', date: '2025-03-30', name: 'Eid al-Fitr', type: 'bayram' },
  { id: 'kurban-bayrami-2025', date: '2025-06-06', name: 'Eid al-Adha', type: 'bayram' },

  // 2026
  { id: 'kandil-regaip-2026', date: '2026-01-15', name: 'Laylat al-Ragha\'ib', type: 'kandil' },
  { id: 'kandil-miraç-2026', date: '2026-01-16', name: 'Laylat al-Mi\'raj (Isra and Mi\'raj)', type: 'kandil' },
  { id: 'kandil-berat-2026', date: '2026-02-02', name: 'Laylat al-Bara\'ah (Mid-Sha\'ban)', type: 'kandil' },
  { id: 'ramazan-baslangic-2026', date: '2026-02-18', name: 'Start of Ramadan', type: 'ramazan' },
  { id: 'kadir-gecesi-2026', date: '2026-03-15', name: 'Laylat al-Qadr (Night of Power)', type: 'kandil' },
  { id: 'ramazan-bayrami-2026', date: '2026-03-20', name: 'Eid al-Fitr', type: 'bayram' },
  { id: 'kurban-bayrami-2026', date: '2026-05-27', name: 'Eid al-Adha', type: 'bayram' },

  // 2027
  { id: 'kandil-regaip-2027', date: '2027-01-04', name: 'Laylat al-Ragha\'ib', type: 'kandil' },
  { id: 'kandil-miraç-2027', date: '2027-01-05', name: 'Laylat al-Mi\'raj (Isra and Mi\'raj)', type: 'kandil' },
  { id: 'kandil-berat-2027', date: '2027-01-22', name: 'Laylat al-Bara\'ah (Mid-Sha\'ban)', type: 'kandil' },
  { id: 'ramazan-baslangic-2027', date: '2027-02-07', name: 'Start of Ramadan', type: 'ramazan' },
  { id: 'kadir-gecesi-2027', date: '2027-03-04', name: 'Laylat al-Qadr (Night of Power)', type: 'kandil' },
  { id: 'ramazan-bayrami-2027', date: '2027-03-09', name: 'Eid al-Fitr', type: 'bayram' },
  { id: 'kurban-bayrami-2027', date: '2027-05-16', name: 'Eid al-Adha', type: 'bayram' },
];

/* ================================================================
   English weekday / month names
   ================================================================ */
export const EN_WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Backward-compatible aliases if imported by original names
export const TR_WEEKDAYS_SHORT = EN_WEEKDAYS_SHORT;
export const TR_MONTHS = EN_MONTHS;

/* ================================================================
   Helpers
   ================================================================ */
export const pad = (v) => String(v).padStart(2, '0');

export const toLocalISO = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISOLocal = (iso) => {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

export const daysBetween = (a, b) =>
  Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));

export const formatDateEN = (d) =>
  `${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;

export const formatDateTR = formatDateEN;

export const formatDateShort = (d) =>
  `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;

export const getWeekdayShort = (d) => {
  // JS: 0=Sun, 1=Mon … 6=Sat → Monday-indexed
  const idx = (d.getDay() + 6) % 7;
  return EN_WEEKDAYS_SHORT[idx];
};

/* ================================================================
   Find Ramadan start date for a given year
   ================================================================ */
export function findRamazanStart(year) {
  const match = RELIGIOUS_DAYS.find(
    (d) => d.type === 'ramazan' && d.date.startsWith(String(year)),
  );
  return match ? parseISOLocal(match.date) : null;
}

/* ================================================================
   Find the next religious day (relative to today)
   ================================================================ */
export function getNextReligiousDay(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sorted = [...RELIGIOUS_DAYS]
    .map((d) => ({ ...d, dateObj: parseISOLocal(d.date) }))
    .filter((d) => d.dateObj && d.dateObj >= today)
    .sort((a, b) => a.dateObj - b.dateObj);
  return sorted[0] || null;
}

/* ================================================================
   Find active Ramadan info
   — If today is within Ramadan, returns { start, end, dayNumber, ... }
   — Otherwise returns info for the upcoming Ramadan
   ================================================================ */
export function getRamazanInfo(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (let year = today.getFullYear(); year <= today.getFullYear() + 2; year += 1) {
    const start = findRamazanStart(year);
    if (!start) continue;

    // Ramadan lasts ~30 days
    const end = new Date(start);
    end.setDate(end.getDate() + 29);

    if (today >= start && today <= end) {
      const dayNumber = daysBetween(start, today) + 1;
      return {
        start, end, dayNumber,
        isActive: true,
        daysUntilStart: 0,
        daysUntilEnd: daysBetween(today, end) + 1,
      };
    }

    if (today < start) {
      return {
        start, end, dayNumber: 0,
        isActive: false,
        daysUntilStart: daysBetween(today, start),
        daysUntilEnd: 0,
      };
    }
  }

  return null;
}

/* ================================================================
   Build 30-day list for Ramadan
   ================================================================ */
export function buildRamazanDays(start) {
  const days = [];
  for (let i = 0; i < 30; i += 1) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    days.push({
      index: i + 1,
      date: d,
      iso: toLocalISO(d),
    });
  }
  return days;
}

/* ================================================================
   Religious event type color code
   ================================================================ */
export function getEventTypeColor(type, theme) {
  switch (type) {
    case 'ramazan': return theme.primary;
    case 'bayram': return '#E5A93C';
    case 'kandil': return '#8B7FD4';
    default: return theme.textDim;
  }
}
