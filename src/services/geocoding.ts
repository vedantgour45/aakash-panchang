import axios from 'axios';
import type { GeoLocation } from '../types/api';

// Reverse geocoding using free ipapi.co
export async function getCityFromCoords(lat: number, lng: number): Promise<{ city: string; country: string }> {
  try {
    const response = await axios.get(`https://ipapi.co/${lat},${lng}/json/`, { timeout: 10000 });
    return {
      city: String(response.data.city || ''),
      country: String(response.data.country_name || ''),
    };
  } catch {
    return { city: '', country: '' };
  }
}

// Get location from IP (fallback when geolocation denied)
export async function getLocationFromIP(): Promise<GeoLocation> {
  try {
    const response = await axios.get('https://ipapi.co/json/', { timeout: 10000 });
    return {
      lat: Number(response.data.latitude) || 0,
      lng: Number(response.data.longitude) || 0,
      city: String(response.data.city || ''),
      country: String(response.data.country_name || ''),
    };
  } catch {
    return { lat: 12.9716, lng: 77.5946, city: 'Bengaluru', country: 'India' };
  }
}
