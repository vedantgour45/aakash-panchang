import axios from 'axios';
import type { GeoLocation } from '../types/api';

export interface CityResult {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  admin1?: string;
  lat: number;
  lon: number;
  timezone: string;
}

/**
 * Forward city search via Open-Meteo's free geocoding API (no key required).
 * Returns name, coordinates, country and IANA timezone for each match.
 */
export async function searchCities(query: string): Promise<CityResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: q, count: 8, language: 'en', format: 'json' },
      timeout: 8000,
    });
    const results = (response.data?.results ?? []) as Array<Record<string, unknown>>;
    return results.map((r) => ({
      id: Number(r.id),
      name: String(r.name ?? ''),
      country: String(r.country ?? ''),
      countryCode: r.country_code ? String(r.country_code) : undefined,
      admin1: r.admin1 ? String(r.admin1) : undefined,
      lat: Number(r.latitude),
      lon: Number(r.longitude),
      timezone: String(r.timezone ?? 'UTC'),
    }));
  } catch {
    return [];
  }
}

/**
 * Reverse geocoding (coords → city/country) via BigDataCloud's free
 * client endpoint — no API key, CORS-enabled, and purpose-built for turning
 * GPS coordinates into a place name (unlike ipapi.co's IP-oriented path).
 */
export async function getCityFromCoords(lat: number, lng: number): Promise<{ city: string; country: string }> {
  try {
    const response = await axios.get('https://api.bigdatacloud.net/data/reverse-geocode-client', {
      params: { latitude: lat, longitude: lng, localityLanguage: 'en' },
      timeout: 8000,
    });
    const d = response.data ?? {};
    const city = String(d.city || d.locality || d.principalSubdivision || '').trim();
    const country = String(d.countryName || '').trim();
    return { city, country };
  } catch {
    // Fallback to Open-Meteo's reverse search if BigDataCloud is unreachable.
    try {
      const r = await axios.get('https://geocoding-api.open-meteo.com/v1/reverse', {
        params: { latitude: lat, longitude: lng, count: 1, language: 'en' },
        timeout: 8000,
      });
      const res = (r.data?.results ?? [])[0] as Record<string, unknown> | undefined;
      return {
        city: String(res?.name ?? '').trim(),
        country: String(res?.country ?? '').trim(),
      };
    } catch {
      return { city: '', country: '' };
    }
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
    return { lat: 19.0760, lng: 72.8777, city: 'Mumbai', country: 'India' };
  }
}
