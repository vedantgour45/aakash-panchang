import { useQuery } from '@tanstack/react-query';
import { getCityFromCoords } from '../services/geocoding';

export const useReverseGeocode = (lat: number | null, lon: number | null) =>
  useQuery({
    queryKey: ['reverse-geocode', lat, lon],
    queryFn: () => getCityFromCoords(lat as number, lon as number),
    enabled: lat !== null && lon !== null,
    staleTime: Infinity,
  });
