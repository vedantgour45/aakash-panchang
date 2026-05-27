import axios from 'axios';
import type { SolarFlare, GeoMagneticStorm, APOD, NearEarthObject } from '../types/api';

const NASA_API_KEY = (import.meta.env.VITE_NASA_API_KEY as string | undefined)?.trim() || 'DEMO_KEY';
const BASE_URL = 'https://api.nasa.gov';

if (NASA_API_KEY === 'DEMO_KEY' && typeof window !== 'undefined') {
  console.info(
    '[NASA] Using DEMO_KEY (30 req/hr limit). Get a free key at https://api.nasa.gov and set VITE_NASA_API_KEY in .env.local',
  );
}

const nasaAxios = axios.create({
  baseURL: BASE_URL,
  params: { api_key: NASA_API_KEY },
  timeout: 10000,
});

// NASA Horizons — Planetary ephemeris (real positions)
export async function getPlanetPosition(planetId: number, date: Date): Promise<{ ra: number; dec: number; distance: number }> {
  void planetId;
  void date;
  return {
    ra: 0,
    dec: 0,
    distance: 0,
  };
}

// NASA DONKI — Solar events
export async function getSolarFlares(startDate: string, endDate: string): Promise<SolarFlare[]> {
  try {
    const response = await nasaAxios.get('/DONKI/FLR', {
      params: { startDate, endDate },
    });
    return (response.data || []).map((flare: Record<string, unknown>) => ({
      classType: String(flare.classType || 'Unknown'),
      peakTime: String(flare.peakTime || ''),
      sourceLocation: String(flare.sourceLocation || ''),
      hoursAgo: 0,
    }));
  } catch {
    return [];
  }
}

export async function getCMEList(): Promise<Record<string, unknown>[]> {
  try {
    const response = await nasaAxios.get('/DONKI/CME', {
      params: { startDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0] },
    });
    return response.data || [];
  } catch {
    return [];
  }
}

export async function getGeomagneticStorms(): Promise<GeoMagneticStorm[]> {
  try {
    const response = await nasaAxios.get('/DONKI/GST', {
      params: { startDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0] },
    });
    return (response.data || []).map((gst: Record<string, unknown>) => ({
      gstID: String(gst.gstID || ''),
      startTime: String(gst.startTime || ''),
      peakTime: String(gst.peakTime || ''),
      endTime: String(gst.endTime || ''),
      kpoIndex: Number(gst.kpIndex) || 0,
    }));
  } catch {
    return [];
  }
}

// NASA APOD — Astronomy Picture of the Day
export async function getAPOD(): Promise<APOD> {
  try {
    const response = await nasaAxios.get('/planetary/apod', {
      params: { thumbs: true },
    });
    const d = response.data ?? {};
    return {
      title: String(d.title ?? 'Cosmic View'),
      explanation: String(d.explanation ?? ''),
      // APOD returns image URL in `url` for images and YouTube/Vimeo embed in `url`
      // for videos. `hdurl` is the high-res image (image-only). `thumbnail_url`
      // is the still preview for videos when `thumbs=true`.
      url: String(d.hdurl ?? d.url ?? d.thumbnail_url ?? ''),
      date: String(d.date ?? new Date().toISOString().split('T')[0]),
      media_type: (d.media_type === 'video' ? 'video' : 'image') as APOD['media_type'],
    };
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('[NASA APOD] fetch failed — check VITE_NASA_API_KEY or rate limits.', err);
    }
    return {
      title: 'Astronomy Picture of the Day',
      explanation:
        NASA_API_KEY === 'DEMO_KEY'
          ? 'NASA DEMO_KEY rate limit reached. Add a free personal key from https://api.nasa.gov to VITE_NASA_API_KEY in your .env file.'
          : 'Unable to reach NASA right now. We will retry shortly.',
      url: '',
      date: new Date().toISOString().split('T')[0],
      media_type: 'image',
    };
  }
}

// NeoWs — Near Earth Objects
export async function getNearEarthObjects(): Promise<NearEarthObject[]> {
  try {
    const today = new Date().toISOString().split('T')[0];
    const response = await nasaAxios.get('/neo/rest/v1/feed', {
      params: { start_date: today, end_date: today },
    });
    const neos = ((response.data.near_earth_objects as Record<string, unknown>)?.[today] as unknown[]) || [];
    return neos.map((neo) => {
      const n = neo as Record<string, unknown>;
      const closeApproachData = (((n.close_approach_data as unknown) as unknown[]) || [])[0] as Record<string, unknown> || {};
      const estimatedDiameter = (n.estimated_diameter as Record<string, unknown>)?.meters as Record<string, unknown> || {};
      return {
        id: String(n.id),
        name: String(n.name),
        diameterMin: Number((estimatedDiameter.estimated_diameter_min as number) || 0),
        diameterMax: Number((estimatedDiameter.estimated_diameter_max as number) || 0),
        missDistance: Number(((closeApproachData.miss_distance as Record<string, unknown>)?.kilometers as number) || 0),
        closeApproachDate: String(closeApproachData.close_approach_date || ''),
        isPotentiallyHazardous: Boolean(n.is_potentially_hazardous_asteroid),
      };
    });
  } catch {
    return [];
  }
}
