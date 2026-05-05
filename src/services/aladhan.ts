import axios from 'axios';
import type { IslamicDate, IslamicMonthData } from '../types/api';

const ALADHAN_BASE_URL = import.meta.env.VITE_ALADHAN_BASE_URL || 'https://api.aladhan.com/v1';

export interface IslamicHoliday {
  gregorianDay: number;       // 1..31
  hijriDay: number;
  hijriMonth: string;
  hijriYear: number;
  name: string;
}

export async function getIslamicDate(date: Date): Promise<IslamicDate> {
  try {
    const dateStr = `${date.getDate().toString().padStart(2, '0')}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getFullYear()}`;
    const response = await axios.get(`${ALADHAN_BASE_URL}/gToH/${dateStr}`, { timeout: 10000 });
    const hijri = response.data.data.hijri;
    return {
      day: Number(hijri.day) || 0,
      month: Number(hijri.month?.number) || 0,
      year: Number(hijri.year) || 0,
      monthName: String(hijri.month?.en || ''),
      weekday: String(hijri.weekday?.en || ''),
    };
  } catch {
    return { day: 0, month: 0, year: 0, monthName: '', weekday: '' };
  }
}

export async function getIslamicCalendar(year: number, month: number): Promise<IslamicMonthData> {
  try {
    const response = await axios.get(`${ALADHAN_BASE_URL}/gToHCalendar/${month}/${year}`, { timeout: 10000 });
    const data = response.data.data;
    if (!Array.isArray(data)) return { month, year, days: [] };
    return {
      month,
      year,
      days: data.map((d: Record<string, unknown>) => {
        const gregorian = (d.gregorian as Record<string, unknown>) || {};
        const weekday = (gregorian.weekday as Record<string, unknown>) || {};
        return {
          day: Number(gregorian.day) || 0,
          weekday: String(weekday.en || ''),
        };
      }),
    };
  } catch {
    return { month, year, days: [] };
  }
}

/**
 * Walks each day of the Gregorian month, asks Aladhan for its hijri equivalent,
 * and pulls any `holidays` flagged on that day.
 */
export async function getIslamicHolidaysForGregorianMonth(year: number, month: number): Promise<IslamicHoliday[]> {
  try {
    const response = await axios.get(`${ALADHAN_BASE_URL}/gToHCalendar/${month}/${year}`, { timeout: 15000 });
    const data = response.data.data;
    if (!Array.isArray(data)) return [];

    const holidays: IslamicHoliday[] = [];
    for (const d of data as Record<string, unknown>[]) {
      const gregorian = (d.gregorian as Record<string, unknown>) || {};
      const hijri = (d.hijri as Record<string, unknown>) || {};
      const month = (hijri.month as Record<string, unknown>) || {};
      const dayHolidays = (hijri.holidays as string[]) || [];
      if (dayHolidays.length === 0) continue;

      for (const name of dayHolidays) {
        holidays.push({
          gregorianDay: Number(gregorian.day) || 0,
          hijriDay: Number(hijri.day) || 0,
          hijriMonth: String(month.en || ''),
          hijriYear: Number(hijri.year) || 0,
          name: String(name),
        });
      }
    }
    return holidays;
  } catch {
    return [];
  }
}
