import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchCities } from '../services/geocoding';

/** Debounce any fast-changing value. */
function useDebounced<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export const useCitySearch = (query: string) => {
  const debounced = useDebounced(query, 350);
  return useQuery({
    queryKey: ['city-search', debounced],
    queryFn: () => searchCities(debounced),
    enabled: debounced.trim().length >= 2,
    staleTime: 60 * 60 * 1000,
  });
};
