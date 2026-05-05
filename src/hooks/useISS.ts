import { useQuery } from '@tanstack/react-query';
import { getISSPosition, getISSCrew } from '../services/iss';

export const useISSPosition = (refetchMs: number = 5000) =>
  useQuery({
    queryKey: ['iss', 'position'],
    queryFn: getISSPosition,
    refetchInterval: refetchMs,
    staleTime: refetchMs,
  });

export const useISSCrew = () =>
  useQuery({
    queryKey: ['iss', 'crew'],
    queryFn: getISSCrew,
    staleTime: 60 * 60 * 1000,
  });
