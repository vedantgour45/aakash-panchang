import type { NakshatraResult } from '../../types/panchang';

/**
 * Nakshatra = Moon's ecliptic longitude / 13.333°
 * 360° / 27 Nakshatras = 13.333° per Nakshatra
 */
export function calculateNakshatra(moonLongitude: number): NakshatraResult {
  const segment = 360 / 27; // 13.333...
  const nakshatraIndex = Math.floor(moonLongitude / segment); // 0–26
  const degreeInNakshatra = moonLongitude % segment;
  
  return { nakshatraIndex, degreeInNakshatra };
}

export const NAKSHATRA_NAMES = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];
