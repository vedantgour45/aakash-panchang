import { useMemo } from 'react';

export interface MoonPhaseResult {
  phase: number;
  phaseName: string;
  illumination: number;
  emoji: string;
  daysUntilFull: number;
  daysUntilNew: number;
}

export function useMoonPhase(date: Date = new Date()): MoonPhaseResult {
  const dateKey = date.toDateString();
  return useMemo(() => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    const c = Math.floor(365.25 * year);
    const e = Math.floor(30.6 * (month + 1));
    const jd = c + e + day - 694039.09;
    const phase = ((jd / 29.53058867) % 1 + 1) % 1;
    const illumination = (1 - Math.cos(phase * 2 * Math.PI)) / 2 * 100;
    
    let phaseName: string;
    let emoji: string;
    if (phase < 0.03 || phase > 0.97) { phaseName = 'New Moon'; emoji = '🌑'; }
    else if (phase < 0.22) { phaseName = 'Waxing Crescent'; emoji = '🌒'; }
    else if (phase < 0.28) { phaseName = 'First Quarter'; emoji = '🌓'; }
    else if (phase < 0.47) { phaseName = 'Waxing Gibbous'; emoji = '🌔'; }
    else if (phase < 0.53) { phaseName = 'Full Moon'; emoji = '🌕'; }
    else if (phase < 0.72) { phaseName = 'Waning Gibbous'; emoji = '🌖'; }
    else if (phase < 0.78) { phaseName = 'Last Quarter'; emoji = '🌗'; }
    else { phaseName = 'Waning Crescent'; emoji = '🌘'; }
    
    const daysUntilFull = ((0.5 - phase + 1) % 1) * 29.53;
    const daysUntilNew = ((1 - phase) % 1) * 29.53;
    
    return { phase, phaseName, illumination, emoji, daysUntilFull, daysUntilNew };
  }, [dateKey]); // eslint-disable-line react-hooks/exhaustive-deps
}
