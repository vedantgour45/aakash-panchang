import type { LocationCoords } from '../types/astrology';

export const DEFAULT_LOCATION: LocationCoords = {
  lat: parseFloat(import.meta.env.VITE_DEFAULT_LAT || '12.9716'),
  lon: parseFloat(import.meta.env.VITE_DEFAULT_LON || import.meta.env.VITE_DEFAULT_LNG || '77.5946'),
  tzone: import.meta.env.VITE_DEFAULT_TZ || 'Asia/Kolkata',
};

export const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY || 'Bengaluru';
export const DEFAULT_COUNTRY = import.meta.env.VITE_DEFAULT_COUNTRY || 'India';
