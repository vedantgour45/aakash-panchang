import { useQuery } from '@tanstack/react-query';
import { getIslamicDate, getIslamicCalendar, getIslamicHolidaysForGregorianMonth } from '../services/aladhan';

export const useIslamicDate = (date: Date = new Date()) => {
  const key = date.toISOString().split('T')[0];
  return useQuery({
    queryKey: ['islamic', 'date', key],
    queryFn: () => getIslamicDate(date),
    staleTime: 24 * 60 * 60 * 1000,
  });
};

export const useIslamicCalendar = (year: number, month: number) =>
  useQuery({
    queryKey: ['islamic', 'calendar', year, month],
    queryFn: () => getIslamicCalendar(year, month),
    staleTime: 24 * 60 * 60 * 1000,
  });

export const useIslamicHolidays = (year: number, month: number) =>
  useQuery({
    queryKey: ['islamic', 'holidays', year, month],
    queryFn: () => getIslamicHolidaysForGregorianMonth(year, month),
    staleTime: 24 * 60 * 60 * 1000,
  });
