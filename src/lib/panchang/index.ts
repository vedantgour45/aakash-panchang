import { calculateTithi, TITHI_NAMES } from './tithi';
import { calculateNakshatra, NAKSHATRA_NAMES } from './nakshatra';
import { calculateYoga, YOGA_NAMES } from './yoga';
import { calculateKarana } from './karana';

export interface PanchangInfo {
  tithiName: string;
  tithiNumber: number;
  nakshatra: string;
  nakshatraIndex: number;
  yoga: string;
  yogaIndex: number;
  karana: string;
  karanaIndex: number;
  paksha: string;
}

function getSunLongitude(date: Date): number {
  const startOfYear = new Date(date.getFullYear(), 0, 0).getTime();
  const diff = date.getTime() - startOfYear;
  const dayOfYear = diff / (1000 * 60 * 60 * 24);
  const earthOrbitDays = 365.25;
  const earthAngle = ((dayOfYear / earthOrbitDays) * 360) % 360;
  return (earthAngle + 180) % 360;
}

function getMoonLongitude(date: Date): number {
  const startOfYear = new Date(date.getFullYear(), 0, 0).getTime();
  const diff = date.getTime() - startOfYear;
  const dayOfYear = diff / (1000 * 60 * 60 * 24);
  const moonOrbitDays = 27.321661;
  const moonAngle = ((dayOfYear / moonOrbitDays) * 360) % 360;
  return moonAngle;
}

export function getPanchangForDate(date: Date): PanchangInfo {
  const sunLon = getSunLongitude(date);
  const moonLon = getMoonLongitude(date);

  const tithi = calculateTithi(sunLon, moonLon);
  const nakshatra = calculateNakshatra(moonLon);
  const yoga = calculateYoga(sunLon, moonLon);
  const karana = calculateKarana(sunLon, moonLon);

  return {
    tithiName: TITHI_NAMES[tithi.tithiIndex] || 'Unknown',
    tithiNumber: tithi.tithiIndex < 15 ? tithi.tithiIndex + 1 : tithi.tithiIndex - 14,
    nakshatra: NAKSHATRA_NAMES[nakshatra.nakshatraIndex] || 'Unknown',
    nakshatraIndex: nakshatra.nakshatraIndex,
    yoga: YOGA_NAMES[yoga.yogaIndex] || 'Unknown',
    yogaIndex: yoga.yogaIndex,
    karana: karana.karanaName,
    karanaIndex: karana.karanaIndex,
    paksha: tithi.paksha
  };
}
