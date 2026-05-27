import { useQuery } from '@tanstack/react-query';
import { getWeather } from '../services/weather';
import { useLocationStore } from '../store/useLocationStore';

export const useWeather = () => {
  const coords = useLocationStore(s => s.coords);
  return useQuery({
    queryKey: ['weather', coords.lat, coords.lon],
    queryFn: () => getWeather(coords.lat, coords.lon),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    enabled: Number.isFinite(coords.lat) && Number.isFinite(coords.lon),
  });
};
