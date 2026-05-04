import { useMemo } from 'react';
import { NAKSHATRAS } from '../data/nakshatras';
import type { NakshatraPanchang } from '../types/nakshatra';

export function useNakshatra(moonLongitude: number): NakshatraPanchang {
  return useMemo(() => {
    const index = Math.floor(moonLongitude / (360 / 27)) % 27;
    const degreeInNakshatra = moonLongitude % (360 / 27);
    const nakshatra = NAKSHATRAS[index];
    const pada = Math.floor(degreeInNakshatra / ((360 / 27) / 4)) + 1;
    
    return {
      index,
      name: nakshatra?.name || 'Unknown',
      nameHindi: nakshatra?.nameHindi || 'अज्ञात',
      lord: nakshatra?.lord || 'Unknown',
      degreeInNakshatra,
      pada,
    };
  }, [moonLongitude]);
}
