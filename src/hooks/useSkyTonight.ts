import { useMemo } from 'react';
import { usePanchang } from './useAstrology';
import { useLocationStore } from '../store/useLocationStore';
import { computePlanetVisibility, type PlanetVisibility } from '../services/skyTonight';

export interface UseSkyTonightResult {
  data: PlanetVisibility[] | undefined;
  isLoading: boolean;
  isError: boolean;
}

export const useSkyTonight = (): UseSkyTonightResult => {
  const coords = useLocationStore(s => s.coords);
  const { data: panchang, isLoading, isError } = usePanchang(new Date(), coords);

  const data = useMemo(() => {
    if (!panchang) return undefined;
    return computePlanetVisibility(panchang, coords.lat, new Date());
  }, [panchang, coords.lat]);

  return { data, isLoading, isError };
};
