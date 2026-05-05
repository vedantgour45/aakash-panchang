import type { FestivalCategory } from '../types/festival';

export interface CivicHoliday {
  id: string;
  name: string;
  category: Exclude<FestivalCategory, 'astronomical'>;
  rule: 'fixed' | 'easter' | 'easter-relative';
  month?: number;       // 1..12  (fixed only)
  day?: number;         // 1..31  (fixed only)
  daysFromEaster?: number; // for easter-relative (e.g. -2 for Good Friday)
  description: string;
}

/**
 * ONLY truly fixed-date or astronomically-derived (Easter) civic / Christian holidays.
 * Hindu / Islamic / lunar-based festivals are NOT here — they come from APIs
 * (panchangam-js for Hindu; Aladhan for Islamic).
 */
export const CIVIC_HOLIDAYS: CivicHoliday[] = [
  // National (India) — fixed Gregorian
  { id: 'new-year',          name: "New Year's Day",          category: 'national',  rule: 'fixed', month: 1,  day: 1,  description: 'Gregorian calendar new year' },
  { id: 'republic-day',      name: 'Republic Day',            category: 'national',  rule: 'fixed', month: 1,  day: 26, description: 'Constitution of India came into effect (1950)' },
  { id: 'ambedkar-jayanti',  name: 'Ambedkar Jayanti',        category: 'national',  rule: 'fixed', month: 4,  day: 14, description: 'Birth anniversary of Dr. B. R. Ambedkar' },
  { id: 'labour-day',        name: 'Labour Day',              category: 'national',  rule: 'fixed', month: 5,  day: 1,  description: 'International Workers\' Day' },
  { id: 'independence-day',  name: 'Independence Day',        category: 'national',  rule: 'fixed', month: 8,  day: 15, description: 'Independence of India (1947)' },
  { id: 'gandhi-jayanti',    name: 'Gandhi Jayanti',          category: 'national',  rule: 'fixed', month: 10, day: 2,  description: 'Birth anniversary of Mahatma Gandhi' },

  // Christian — fixed
  { id: 'christmas',     name: 'Christmas',     category: 'christian', rule: 'fixed', month: 12, day: 25, description: 'Commemorates the birth of Jesus' },
  { id: 'christmas-eve', name: 'Christmas Eve', category: 'christian', rule: 'fixed', month: 12, day: 24, description: 'Evening before Christmas' },
  { id: 'all-saints',    name: "All Saints' Day", category: 'christian', rule: 'fixed', month: 11, day: 1, description: 'Honors all saints, known and unknown' },

  // Christian — Easter-relative (computed)
  { id: 'good-friday',    name: 'Good Friday',    category: 'christian', rule: 'easter-relative', daysFromEaster: -2, description: 'Crucifixion of Jesus' },
  { id: 'easter-sunday',  name: 'Easter Sunday',  category: 'christian', rule: 'easter',          description: 'Resurrection of Jesus' },
  { id: 'palm-sunday',    name: 'Palm Sunday',    category: 'christian', rule: 'easter-relative', daysFromEaster: -7, description: 'Sunday before Easter' },
  { id: 'ash-wednesday',  name: 'Ash Wednesday',  category: 'christian', rule: 'easter-relative', daysFromEaster: -46, description: 'Beginning of Lent' },
];

/**
 * Anonymous Gregorian (Meeus / Butcher) algorithm. Returns Easter Sunday for the given year.
 */
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);   // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

export interface ResolvedCivicHoliday {
  id: string;
  name: string;
  category: CivicHoliday['category'];
  date: Date;
  description: string;
}

export function resolveCivicHolidaysForYear(year: number): ResolvedCivicHoliday[] {
  const easter = getEasterSunday(year);
  const out: ResolvedCivicHoliday[] = [];

  for (const h of CIVIC_HOLIDAYS) {
    let d: Date | null = null;
    if (h.rule === 'fixed' && h.month !== undefined && h.day !== undefined) {
      d = new Date(year, h.month - 1, h.day);
    } else if (h.rule === 'easter') {
      d = new Date(easter);
    } else if (h.rule === 'easter-relative' && h.daysFromEaster !== undefined) {
      d = new Date(easter);
      d.setDate(d.getDate() + h.daysFromEaster);
    }
    if (!d) continue;

    out.push({
      id: h.id,
      name: h.name,
      category: h.category,
      date: d,
      description: h.description,
    });
  }
  return out;
}

export function resolveCivicHolidaysForMonth(year: number, month: number /* 1..12 */): ResolvedCivicHoliday[] {
  return resolveCivicHolidaysForYear(year).filter(h => h.date.getFullYear() === year && h.date.getMonth() + 1 === month);
}
