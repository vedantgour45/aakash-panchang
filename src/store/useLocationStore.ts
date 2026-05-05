import { create } from 'zustand';
import type { LocationCoords } from '../types/astrology';
import { DEFAULT_LOCATION, DEFAULT_CITY, DEFAULT_COUNTRY } from '../lib/defaults';

export type LocationStatus = 'default' | 'detecting' | 'gps' | 'ip' | 'manual';

interface LocationState {
  coords: LocationCoords;
  city: string;
  country: string;
  status: LocationStatus;
  error: string | null;
  setLocation: (loc: { coords: LocationCoords; city?: string; country?: string; status: LocationStatus }) => void;
  setError: (err: string | null) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  coords: DEFAULT_LOCATION,
  city: DEFAULT_CITY,
  country: DEFAULT_COUNTRY,
  status: 'default',
  error: null,
  setLocation: ({ coords, city, country, status }) =>
    set((s) => ({
      coords,
      city: city ?? s.city,
      country: country ?? s.country,
      status,
      error: null,
    })),
  setError: (err) => set({ error: err }),
}));
