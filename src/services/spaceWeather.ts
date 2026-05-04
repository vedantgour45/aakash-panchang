import axios from 'axios';
import type { SolarWindData, KpData } from '../types/api';

const NOAA_BASE_URL = 'https://services.swpc.noaa.gov';

// NOAA SWPC — Solar wind speed, Kp index
export async function getSolarWind(): Promise<SolarWindData> {
  try {
    const response = await axios.get(`${NOAA_BASE_URL}/products/solar-wind/plasma-7-day.json`, { timeout: 10000 });
    const data = response.data;
    if (!Array.isArray(data) || data.length === 0) {
      return { speed: 0, density: 0, temperature: 0, timestamp: '' };
    }
    const latest = data[data.length - 1];
    return {
      speed: Number(latest[2]) || 0,
      density: Number(latest[3]) || 0,
      temperature: Number(latest[4]) || 0,
      timestamp: String(latest[0] || ''),
    };
  } catch {
    return { speed: 0, density: 0, temperature: 0, timestamp: '' };
  }
}

export async function getKpIndex(): Promise<KpData[]> {
  try {
    const response = await axios.get(`${NOAA_BASE_URL}/products/noaa-planetary-k-index.json`, { timeout: 10000 });
    const data = response.data;
    if (!Array.isArray(data)) return [];
    return data.map((entry: unknown[]) => {
      const kp = Number(entry[1]) || 0;
      return {
        kp,
        timestamp: String(entry[0] || ''),
        status: kp < 3 ? 'quiet' : kp < 5 ? 'unsettled' : kp < 7 ? 'active' : 'storm',
      };
    });
  } catch {
    return [];
  }
}
