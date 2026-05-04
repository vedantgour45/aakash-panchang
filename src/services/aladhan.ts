import axios from 'axios';
import type { IslamicDate, IslamicMonthData } from '../types/api';

const ALADHAN_BASE_URL = 'https://api.aladhan.com/v1';

// Aladhan — Islamic Calendar
export async function getIslamicDate(date: Date): Promise<IslamicDate> {
  try {
    const dateStr = Math.floor(date.getTime() / 1000);
    const response = await axios.get(`${ALADHAN_BASE_URL}/gToH/${dateStr}`, { timeout: 10000 });
    const hijri = response.data.data.hijri;
    return {
      day: hijri.day,
      month: hijri.month.number,
      year: hijri.year,
      monthName: hijri.month.en,
      weekday: hijri.weekday.en,
    };
  } catch {
    return { day: 0, month: 0, year: 0, monthName: '', weekday: '' };
  }
}

export async function getIslamicCalendar(year: number, month: number): Promise<IslamicMonthData> {
  try {
    const response = await axios.get(`${ALADHAN_BASE_URL}/gMonth/${month}/${year}`, { timeout: 10000 });
    const data = response.data.data;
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
