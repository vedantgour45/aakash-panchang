import type { YogaResult } from '../../types/panchang';

/**
 * Yoga = (Sun longitude + Moon longitude) / 13.333°
 */
export function calculateYoga(sunLongitude: number, moonLongitude: number): YogaResult {
  const segment = 360 / 27; // 13.333...
  const sum = (sunLongitude + moonLongitude) % 360;
  const yogaIndex = Math.floor(sum / segment); // 0–26
  
  return { yogaIndex };
}

export const YOGA_NAMES = [
  'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shoola',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha',
  'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'
];
