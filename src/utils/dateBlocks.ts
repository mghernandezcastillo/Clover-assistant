import { Lang, TimeBlockId } from '../types';

export interface OfficialTimeBlock {
  id: Exclude<TimeBlockId, '' | 'custom'>;
  nameEn: string;
  nameEs: string;
  shortRange: string;
  scriptWindow: string;
  scriptWindowEs: string;
}

export const OFFICIAL_TIME_BLOCKS: OfficialTimeBlock[] = [
  {
    id: 'morning',
    nameEn: 'Morning',
    nameEs: 'Mañana',
    shortRange: '8 AM – 12 PM',
    scriptWindow: '8:00 AM – 12:00 PM',
    scriptWindowEs: 'de 8:00 AM a 12:00 PM',
  },
  {
    id: 'afternoon',
    nameEn: 'Afternoon',
    nameEs: 'Tarde',
    shortRange: '12 – 4 PM',
    scriptWindow: '12:00 PM – 4:00 PM',
    scriptWindowEs: 'de 12:00 PM a 4:00 PM',
  },
  {
    id: 'evening',
    nameEn: 'Evening',
    nameEs: 'Noche',
    shortRange: '4 – 8 PM',
    scriptWindow: '4:00 PM – 8:00 PM',
    scriptWindowEs: 'de 4:00 PM a 8:00 PM',
  },
];

export const EMAIL_DOMAIN_PRESETS = [
  '@gmail.com',
  '@hotmail.com',
  '@yahoo.com',
  '@outlook.com',
  '@icloud.com',
  '@aol.com',
  '@comcast.net',
] as const;

export const ENGLISH_MONTHS = [
  { short: 'Jan', full: 'January' },
  { short: 'Feb', full: 'February' },
  { short: 'Mar', full: 'March' },
  { short: 'Apr', full: 'April' },
  { short: 'May', full: 'May' },
  { short: 'Jun', full: 'June' },
  { short: 'Jul', full: 'July' },
  { short: 'Aug', full: 'August' },
  { short: 'Sep', full: 'September' },
  { short: 'Oct', full: 'October' },
  { short: 'Nov', full: 'November' },
  { short: 'Dec', full: 'December' },
] as const;

export const SPANISH_MONTHS = [
  { short: 'Ene', full: 'enero' },
  { short: 'Feb', full: 'febrero' },
  { short: 'Mar', full: 'marzo' },
  { short: 'Abr', full: 'abril' },
  { short: 'May', full: 'mayo' },
  { short: 'Jun', full: 'junio' },
  { short: 'Jul', full: 'julio' },
  { short: 'Ago', full: 'agosto' },
  { short: 'Sep', full: 'septiembre' },
  { short: 'Oct', full: 'octubre' },
  { short: 'Nov', full: 'noviembre' },
  { short: 'Dic', full: 'diciembre' },
] as const;

export interface CarouselDayOption {
  iso: string; // YYYY-MM-DD
  weekdayShort: string; // Tue or Mar
  monthDayShort: string; // May 12 or 12 May
  scriptDate: string; // Tuesday, May 12 or martes, 12 de mayo
  isWeekend: boolean;
  isToday: boolean;
}

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const WEEKDAYS_SHORT_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WEEKDAYS_FULL_ES = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalIsoDate(iso: string): Date | null {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(year, month, day);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export function formatIsoToScriptDate(
  iso: string,
  scriptLang: Lang = 'en'
): string {
  const dt = parseLocalIsoDate(iso);
  if (!dt) return '';
  if (scriptLang === 'es') {
    const weekday = WEEKDAYS_FULL_ES[dt.getDay()];
    const month = SPANISH_MONTHS[dt.getMonth()].full;
    const day = dt.getDate();
    return `${weekday}, ${day} de ${month}`;
  }
  const weekday = WEEKDAYS_FULL[dt.getDay()];
  const month = ENGLISH_MONTHS[dt.getMonth()].full;
  const day = dt.getDate();
  return `${weekday}, ${month} ${day}`;
}

export function generateUpcomingDays(
  count: number,
  includeWeekends: boolean,
  scriptLang: Lang = 'en'
): CarouselDayOption[] {
  const result: CarouselDayOption[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  let offset = 0;
  while (result.length < count && offset < 45) {
    const dt = new Date(cursor);
    dt.setDate(cursor.getDate() + offset);
    const dow = dt.getDay();
    const isWeekend = dow === 0 || dow === 6;

    if (includeWeekends || !isWeekend) {
      const iso = toLocalIsoDate(dt);
      const dayNum = dt.getDate();
      if (scriptLang === 'es') {
        const monthInfo = SPANISH_MONTHS[dt.getMonth()];
        result.push({
          iso,
          weekdayShort: WEEKDAYS_SHORT_ES[dow],
          monthDayShort: `${dayNum} ${monthInfo.short}`,
          scriptDate: `${WEEKDAYS_FULL_ES[dow]}, ${dayNum} de ${monthInfo.full}`,
          isWeekend,
          isToday: offset === 0,
        });
      } else {
        const monthInfo = ENGLISH_MONTHS[dt.getMonth()];
        result.push({
          iso,
          weekdayShort: WEEKDAYS_SHORT[dow],
          monthDayShort: `${monthInfo.short} ${dayNum}`,
          scriptDate: `${WEEKDAYS_FULL[dow]}, ${monthInfo.full} ${dayNum}`,
          isWeekend,
          isToday: offset === 0,
        });
      }
    }
    offset += 1;
  }

  return result;
}

export function getBlockWindowText(
  blockId: TimeBlockId,
  customTime = '',
  scriptLang: Lang = 'en'
): string {
  if (blockId === 'custom') {
    return customTime.trim();
  }
  const found = OFFICIAL_TIME_BLOCKS.find((b) => b.id === blockId);
  if (!found) return '';
  return scriptLang === 'es' ? found.scriptWindowEs : found.scriptWindow;
}

export function buildSlotScriptString(
  dateIso: string,
  blockId: TimeBlockId,
  customTime = '',
  scriptLang: Lang = 'en'
): string {
  const datePart = dateIso ? formatIsoToScriptDate(dateIso, scriptLang) : '';
  const windowPart = getBlockWindowText(blockId, customTime, scriptLang);

  if (datePart && windowPart) {
    return `${datePart}, ${windowPart}`;
  }
  if (datePart) return datePart;
  if (windowPart) return windowPart;
  return '';
}

export function applyEmailDomain(currentValue: string, domain: string): string {
  const cleaned = currentValue.trim().replace(/\s+/g, '');
  const normalizedDomain = domain.startsWith('@') ? domain : `@${domain}`;

  if (!cleaned) {
    return normalizedDomain;
  }

  const atIndex = cleaned.indexOf('@');
  if (atIndex === -1) {
    return `${cleaned}${normalizedDomain}`;
  }

  const localPart = cleaned.slice(0, atIndex);
  return `${localPart}${normalizedDomain}`;
}
