export const KARANAS = [
  'Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila',
  'Gara', 'Vanija', 'Vishti', 'Bava', 'Balava',
  'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'
];

export interface KaranaResult {
  karanaIndex: number;
  karanaName: string;
}

export function calculateKarana(sunLongitude: number, moonLongitude: number): KaranaResult {
  const elongation = ((moonLongitude - sunLongitude) + 360) % 360;
  const tithiIndex = Math.floor(elongation / 12); // 0-29
  
  let karanaIndex: number;
  if (tithiIndex === 0 || tithiIndex === 14) {
    karanaIndex = 0; // Kimstughna
  } else {
    const cycleIndex = (tithiIndex - 1) % 14;
    karanaIndex = cycleIndex < 7 ? cycleIndex + 1 : cycleIndex - 6;
  }
  
  return {
    karanaIndex,
    karanaName: KARANAS[karanaIndex] || 'Unknown'
  };
}
