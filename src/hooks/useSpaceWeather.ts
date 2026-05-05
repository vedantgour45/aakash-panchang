import { useQuery } from '@tanstack/react-query';
import { getSolarWind, getKpIndex } from '../services/spaceWeather';

export const useSolarWind = () =>
  useQuery({
    queryKey: ['solar-wind'],
    queryFn: getSolarWind,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });

export const useKpIndex = () =>
  useQuery({
    queryKey: ['kp-index'],
    queryFn: getKpIndex,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
