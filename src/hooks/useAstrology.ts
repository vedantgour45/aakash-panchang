import { useQuery } from '@tanstack/react-query';
import { useLocationStore } from '../store/useLocationStore';
import {
  getComprehensivePanchang,
  calculateKundli,
  calculateMatch,
  fetchUpcomingFestivals,
  getMonthlyCalendar,
} from '../services/astrologyService';
import { DEFAULT_LOCATION } from '../lib/defaults';
import type { LocationCoords } from '../types/astrology';
import type { FestivalCategory } from '@ishubhamx/panchangam-js';

const useResolvedLocation = (override?: LocationCoords): LocationCoords => {
  const stored = useLocationStore(s => s.coords);
  return override ?? stored ?? DEFAULT_LOCATION;
};

export const usePanchang = (
  date: Date = new Date(),
  location?: LocationCoords,
  birthNakshatra?: number,
  birthMoonRashi?: number,
) => {
  const loc = useResolvedLocation(location);
  const dateKey = date.toISOString().split('T')[0];
  const queryKey = ['panchang', dateKey, loc.lat, loc.lon, birthNakshatra, birthMoonRashi];

  return useQuery({
    queryKey,
    queryFn: () => getComprehensivePanchang(date, loc, birthNakshatra, birthMoonRashi),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
};

export const useKundli = (
  date: Date = new Date(),
  location?: LocationCoords,
  config?: { houseSystem?: 'whole_sign' | 'equal_house' | 'placidus'; ayanamsa?: 'lahiri' | 'raman' | 'kp' },
) => {
  const loc = useResolvedLocation(location);
  return useQuery({
    queryKey: ['kundli', date.toISOString(), loc.lat, loc.lon, config],
    queryFn: () => calculateKundli(date, loc, config),
    staleTime: 24 * 60 * 60 * 1000,
  });
};

export const useMatch = (boyDate: Date, boyLocation: LocationCoords, girlDate: Date, girlLocation: LocationCoords) =>
  useQuery({
    queryKey: ['match', boyDate.toISOString(), girlDate.toISOString(), boyLocation, girlLocation],
    queryFn: () => calculateMatch(boyDate, boyLocation, girlDate, girlLocation),
    staleTime: 24 * 60 * 60 * 1000,
  });

export const useUpcomingFestivals = (
  date: Date = new Date(),
  location?: LocationCoords,
  days: number = 30,
  categories?: FestivalCategory[],
) => {
  const loc = useResolvedLocation(location);
  return useQuery({
    queryKey: ['festivals', date.toISOString().split('T')[0], loc.lat, loc.lon, days, categories],
    queryFn: () => fetchUpcomingFestivals(date, loc, days, categories),
    staleTime: 24 * 60 * 60 * 1000,
  });
};

export const useMonthlyCalendar = (month: number, year: number, location?: LocationCoords) => {
  const loc = useResolvedLocation(location);
  return useQuery({
    queryKey: ['monthlyCalendar', month, year, loc.lat, loc.lon],
    queryFn: () => getMonthlyCalendar(month, year, loc),
    staleTime: 24 * 60 * 60 * 1000,
  });
};
