import { useMemo } from 'react';
import { PLANETS } from '../data/planets';

export interface PlanetPosition {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  angle: number;
}

export function usePlanetPositions(date: Date = new Date()): PlanetPosition[] {
  const dateKey = date.toDateString();
  return useMemo(() => {
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
    
    return PLANETS.filter(p => p.name !== 'sun' && p.name !== 'moon').map(planet => {
      const orbitalPeriod = 1 / planet.orbitSpeed;
      const angle = ((dayOfYear / orbitalPeriod) * Math.PI * 2) % (Math.PI * 2);
      const distance = planet.distance;
      
      return {
        id: planet.name,
        name: planet.displayName,
        x: Math.cos(angle) * distance,
        y: 0,
        z: Math.sin(angle) * distance,
        angle,
      };
    });
  }, [dateKey]); // eslint-disable-line react-hooks/exhaustive-deps
}
