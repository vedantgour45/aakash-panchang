export interface TithiResult {
  tithiIndex: number;
  tithiNumber: number;
  paksha: 'Shukla' | 'Krishna';
  elongation: number;
}

export interface NakshatraResult {
  nakshatraIndex: number;
  degreeInNakshatra: number;
}

export interface YogaResult {
  yogaIndex: number;
}

export interface KaranaResult {
  karanaIndex: number;
  karanaHalf: number;
}
