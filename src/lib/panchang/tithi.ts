import type { TithiResult } from '../../types/panchang';

/**
 * Tithi = Moon's ecliptic longitude - Sun's ecliptic longitude
 * Each 12° of elongation = 1 Tithi
 * 0–360° / 12° = 30 Tithis (15 Shukla + 15 Krishna)
 */
export function calculateTithi(sunLongitude: number, moonLongitude: number): TithiResult {
  const elongation = ((moonLongitude - sunLongitude) + 360) % 360;
  const tithiIndex = Math.floor(elongation / 12); // 0–29
  
  const paksha = tithiIndex < 15 ? 'Shukla' : 'Krishna';
  const tithiNumber = tithiIndex < 15 ? tithiIndex + 1 : tithiIndex - 14;
  
  return { tithiIndex, tithiNumber, paksha, elongation };
}

export const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'
];
