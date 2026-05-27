import type { LocationCoords } from '../types/astrology';

// Last-resort fallback only — used when geolocation is denied AND IP lookup
// fails. The app prefers the visitor's real (browser-detected) location.
export const DEFAULT_LOCATION: LocationCoords = {
  lat: parseFloat(import.meta.env.VITE_DEFAULT_LAT || '19.0760'),
  lon: parseFloat(import.meta.env.VITE_DEFAULT_LON || import.meta.env.VITE_DEFAULT_LNG || '72.8777'),
  tzone: import.meta.env.VITE_DEFAULT_TZ || 'Asia/Kolkata',
};

export const DEFAULT_CITY = import.meta.env.VITE_DEFAULT_CITY || 'Mumbai';
export const DEFAULT_COUNTRY = import.meta.env.VITE_DEFAULT_COUNTRY || 'India';
