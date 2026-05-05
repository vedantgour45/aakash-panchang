import { useQuery } from '@tanstack/react-query';
import { getAPOD, getNearEarthObjects, getSolarFlares, getGeomagneticStorms } from '../services/nasa';

export const useAPOD = () =>
  useQuery({
    queryKey: ['nasa', 'apod'],
    queryFn: getAPOD,
    staleTime: 6 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });

export const useNEOs = () =>
  useQuery({
    queryKey: ['nasa', 'neos'],
    queryFn: getNearEarthObjects,
    staleTime: 60 * 60 * 1000,
  });

export const useSolarFlares = (days: number = 7) =>
  useQuery({
    queryKey: ['nasa', 'flares', days],
    queryFn: () => {
      const end = new Date().toISOString().split('T')[0];
      const start = new Date(Date.now() - days * 86400000).toISOString().split('T')[0];
      return getSolarFlares(start, end);
    },
    staleTime: 30 * 60 * 1000,
  });

export const useGeoMagneticStorms = () =>
  useQuery({
    queryKey: ['nasa', 'geomagnetic'],
    queryFn: getGeomagneticStorms,
    staleTime: 30 * 60 * 1000,
  });
