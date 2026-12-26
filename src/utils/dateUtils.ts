import type { AppLanguage } from '../i18n/transliteration';

export const HINDI_MONTHS = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
];

export const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const HINDI_WEEKDAYS_FULL = [
  'रविवार',
  'सोमवार',
  'मंगलवार',
  'बुधवार',
  'गुरुवार',
  'शुक्रवार',
  'शनिवार',
];

export const ENGLISH_WEEKDAYS_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const HINDI_WEEKDAYS_SHORT = [
  'रवि',
  'सोम',
  'मंगल',
  'बुध',
  'गुरु',
  'शुक्र',
  'शनि',
];

export const ENGLISH_WEEKDAYS_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

export function getMonthNames(lang: AppLanguage): string[] {
  return lang === 'en' ? ENGLISH_MONTHS : HINDI_MONTHS;
}

export function getShortWeekdays(lang: AppLanguage): string[] {
  return lang === 'en' ? ENGLISH_WEEKDAYS_SHORT : HINDI_WEEKDAYS_SHORT;
}

export function getTodayISO(): string {
  const now = new Date();
  return formatPartsToISO(now.getFullYear(), now.getMonth(), now.getDate());
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function pad4(year: number): string {
  return String(Math.max(1, year)).padStart(4, '0');
}

export function formatPartsToISO(year: number, monthIndex: number, day: number): string {
  return `${pad4(year)}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseISODate(iso: string): { year: number; monthIndex: number; day: number } | null {
  const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;
  return { year, monthIndex, day };
}

export function makeDate(year: number, monthIndex: number, day: number): Date {
  const d = new Date(0);
  d.setFullYear(year, monthIndex, day);
  d.setHours(12, 0, 0, 0);
  return d;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return makeDate(year, monthIndex + 1, 0).getDate();
}

export function getFirstWeekdayOfMonth(year: number, monthIndex: number): number {
  return makeDate(year, monthIndex, 1).getDay();
}

export function formatDateLocalized(iso: string, lang: AppLanguage): string {
  const parts = parseISODate(iso);
  if (!parts) return iso;
  const months = getMonthNames(lang);
  return `${parts.day} ${months[parts.monthIndex]} ${parts.year}`;
}

export function formatFullDateLocalized(iso: string, lang: AppLanguage): string {
  const parts = parseISODate(iso);
  if (!parts) return iso;
  const dateObj = makeDate(parts.year, parts.monthIndex, parts.day);
  const weekdays = lang === 'en' ? ENGLISH_WEEKDAYS_FULL : HINDI_WEEKDAYS_FULL;
  const months = getMonthNames(lang);
  return `${weekdays[dateObj.getDay()]}, ${parts.day} ${months[parts.monthIndex]} ${parts.year}`;
}

export function addDaysISO(iso: string, deltaDays: number): string {
  const parts = parseISODate(iso);
  if (!parts) return getTodayISO();
  const d = makeDate(parts.year, parts.monthIndex, parts.day);
  d.setDate(d.getDate() + deltaDays);
  return formatPartsToISO(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addYearsISO(iso: string, deltaYears: number): string {
  const parts = parseISODate(iso);
  if (!parts) return getTodayISO();
  const nextYear = Math.min(9999, Math.max(1, parts.year + deltaYears));
  const maxDay = getDaysInMonth(nextYear, parts.monthIndex);
  return formatPartsToISO(nextYear, parts.monthIndex, Math.min(parts.day, maxDay));
}

export function formatRelativeLabelLocalized(
  iso: string,
  todayIso: string,
  lang: AppLanguage
): string | null {
  if (iso === todayIso) return lang === 'en' ? 'Today' : 'आज';
  if (iso === addDaysISO(todayIso, 1)) return lang === 'en' ? 'Tomorrow' : 'कल';
  if (iso === addDaysISO(todayIso, -1)) return lang === 'en' ? 'Yesterday' : 'बीता कल';
  return null;
}

export function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)/i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function formatTimestampLocalized(ts: number, lang: AppLanguage): string {
  const d = new Date(ts);
  const iso = formatPartsToISO(d.getFullYear(), d.getMonth(), d.getDate());
  return formatDateLocalized(iso, lang);
}
