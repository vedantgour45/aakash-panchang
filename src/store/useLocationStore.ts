import { create } from 'zustand';
import type { LocationCoords } from '../types/astrology';
import { DEFAULT_LOCATION, DEFAULT_CITY, DEFAULT_COUNTRY } from '../lib/defaults';

export type LocationStatus = 'default' | 'detecting' | 'gps' | 'ip' | 'manual';

const STORAGE_KEY = 'akash-location';

interface PersistedLocation {
  coords: LocationCoords;
  city: string;
  country: string;
}

function readPersisted(): PersistedLocation | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedLocation;
    if (!parsed?.coords || !Number.isFinite(parsed.coords.lat) || !Number.isFinite(parsed.coords.lon)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePersisted(loc: PersistedLocation | null) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (loc) localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore quota / privacy-mode errors */
  }
}

interface LocationState {
  coords: LocationCoords;
  city: string;
  country: string;
  status: LocationStatus;
  error: string | null;
  /** Auto-detected location (GPS/IP) — not persisted. */
  setLocation: (loc: { coords: LocationCoords; city?: string; country?: string; status: LocationStatus }) => void;
  /** User-chosen location — persisted to localStorage and marked 'manual'. */
  setManualLocation: (loc: { coords: LocationCoords; city: string; country: string }) => void;
  /** Forget the manual choice and re-run auto-detection. */
  detectMyLocation: () => void;
  setError: (err: string | null) => void;
}

const persisted = readPersisted();

export const useLocationStore = create<LocationState>((set) => ({
  coords: persisted?.coords ?? DEFAULT_LOCATION,
  city: persisted?.city ?? DEFAULT_CITY,
  country: persisted?.country ?? DEFAULT_COUNTRY,
  // If we hydrated a manual choice, start as 'manual' so geo-init won't override it.
  status: persisted ? 'manual' : 'default',
  error: null,

  setLocation: ({ coords, city, country, status }) =>
    set((s) => ({
      coords,
      city: city ?? s.city,
      country: country ?? s.country,
      status,
      error: null,
    })),

  setManualLocation: ({ coords, city, country }) => {
    writePersisted({ coords, city, country });
    set({ coords, city, country, status: 'manual', error: null });
  },

  detectMyLocation: () => {
    writePersisted(null);
    // Reset to 'default' so useGeolocationInit's effect re-fires.
    set({ status: 'default', error: null });
  },

  setError: (err) => set({ error: err }),
}));
