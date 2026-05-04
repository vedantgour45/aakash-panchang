import { useQuery } from '@tanstack/react-query';
import { getComprehensivePanchang, calculateKundli, calculateMatch, fetchUpcomingFestivals, getMonthlyCalendar } from '../services/astrologyService';
import type { LocationCoords } from '../types/astrology';
import type { FestivalCategory } from '@ishubhamx/panchangam-js';

const DEFAULT_LOCATION: LocationCoords = {
  lat: parseFloat(import.meta.env.VITE_DEFAULT_LAT || '12.9716'),
  lon: parseFloat(import.meta.env.VITE_DEFAULT_LON || '77.5946'),
  tzone: import.meta.env.VITE_DEFAULT_TZ || 'Asia/Kolkata'
};

export const usePanchang = (date: Date = new Date(), location: LocationCoords = DEFAULT_LOCATION, birthNakshatra?: number, birthMoonRashi?: number) => {
  const dateKey = date.toISOString().split('T')[0];
  const queryKey = ['panchang', dateKey, location.lat, location.lon, birthNakshatra, birthMoonRashi];

  return useQuery({
    queryKey,
    queryFn: () => getComprehensivePanchang(date, location, birthNakshatra, birthMoonRashi),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });
};

export const useKundli = (date: Date = new Date(), location: LocationCoords = DEFAULT_LOCATION, config?: { houseSystem?: 'whole_sign' | 'equal_house' | 'placidus'; ayanamsa?: 'lahiri' | 'raman' | 'kp' }) => {
  const queryKey = ['kundli', date.toISOString(), location.lat, location.lon, config];

  return useQuery({
    queryKey,
    queryFn: () => calculateKundli(date, location, config),
    staleTime: 1000 * 60 * 60 * 24,
  });
};

export const useMatch = (boyDate: Date, boyLocation: LocationCoords, girlDate: Date, girlLocation: LocationCoords) => {
  const queryKey = ['match', boyDate.toISOString(), girlDate.toISOString()];

  return useQuery({
    queryKey,
    queryFn: () => calculateMatch(boyDate, boyLocation, girlDate, girlLocation),
    staleTime: 1000 * 60 * 60 * 24,
  });
};

export const useUpcomingFestivals = (date: Date = new Date(), location: LocationCoords = DEFAULT_LOCATION, days: number = 30, categories?: FestivalCategory[]) => {
  const queryKey = ['festivals', date.toISOString(), location.lat, location.lon, days];

  return useQuery({
    queryKey,
    queryFn: () => fetchUpcomingFestivals(date, location, days, categories),
    staleTime: 1000 * 60 * 60 * 24,
  });
};

export const useMonthlyCalendar = (month: number, year: number, location: LocationCoords = DEFAULT_LOCATION) => {
  return useQuery({
    queryKey: ['monthlyCalendar', month, year, location.lat, location.lon],
    queryFn: () => getMonthlyCalendar(month, year, location),
    staleTime: 1000 * 60 * 60 * 24,
  });
};
