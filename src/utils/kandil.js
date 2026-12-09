/**
 * Kandil (holy night/day) date helpers.
 *
 * Dates are based on Diyanet takvimi (Gregorian dates for the kandil day).
 * Regaip Kandili: Recep ayının ilk cumasına denk gelen gece/gün (Diyanet günü).
 */

const REGAIP_KANDILI_DATES = new Set([
  '2024-01-11',
  '2025-01-02',
  '2025-12-25',
  '2026-12-10',
  '2027-12-02',
  '2028-11-20',
  '2029-11-09',
  '2030-10-30',
]);

export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isRegaipKandiliDay(date = new Date()) {
  const key = getLocalDateKey(date);
  return Boolean(key) && REGAIP_KANDILI_DATES.has(key);
}

export function getRegaipKandiliInfo(date = new Date()) {
  const dateKey = getLocalDateKey(date);
  return {
    isRegaip: isRegaipKandiliDay(date),
    dateKey,
    id: 'regaip',
    name: 'Regaip Kandili',
    message: 'Regaip Kandiliniz kutlu olsun',
  };
}
