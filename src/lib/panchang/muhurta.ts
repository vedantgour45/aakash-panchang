export interface MuhurtaResult {
  rahuKaalStart: string;
  rahuKaalEnd: string;
  abhijitMuhurtaStart: string;
  abhijitMuhurtaEnd: string;
  yamaghandaStart: string;
  yamaghandaEnd: string;
  gulikaStart: string;
  gulikaEnd: string;
}

const RAHU_KAAL: Record<number, [number, number]> = {
  0: [9, 10.5],    // Sunday
  1: [7.5, 9],     // Monday
  2: [15, 16.5],   // Tuesday
  3: [12, 13.5],   // Wednesday
  4: [13.5, 15],   // Thursday
  5: [10.5, 12],   // Friday
  6: [16.5, 18],   // Saturday
};

const YAMAGHANDA: Record<number, [number, number]> = {
  0: [12, 13.5],
  1: [10.5, 12],
  2: [9, 10.5],
  3: [7.5, 9],
  4: [15, 16.5],
  5: [13.5, 15],
  6: [10.5, 12],
};

const GULIKA: Record<number, [number, number]> = {
  0: [13.5, 15],
  1: [13.5, 15],
  2: [12, 13.5],
  3: [10.5, 12],
  4: [9, 10.5],
  5: [7.5, 9],
  6: [15, 16.5],
};

function formatTime(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
}

export function calculateMuhurtas(weekday: number, sunrise: number = 6, sunset: number = 18): MuhurtaResult {
  const dayLength = sunset - sunrise;
  const eighth = dayLength / 8;
  
  const rahuSlot = RAHU_KAAL[weekday] || [9, 10.5];
  const yamaghandaSlot = YAMAGHANDA[weekday] || [12, 13.5];
  const gulikaSlot = GULIKA[weekday] || [13.5, 15];
  
  const abhijitStart = sunrise + dayLength * 0.4;
  const abhijitEnd = sunrise + dayLength * 0.6;
  
  return {
    rahuKaalStart: formatTime(sunrise + (rahuSlot[0] - 6) * eighth),
    rahuKaalEnd: formatTime(sunrise + (rahuSlot[1] - 6) * eighth),
    abhijitMuhurtaStart: formatTime(abhijitStart),
    abhijitMuhurtaEnd: formatTime(abhijitEnd),
    yamaghandaStart: formatTime(sunrise + (yamaghandaSlot[0] - 6) * eighth),
    yamaghandaEnd: formatTime(sunrise + (yamaghandaSlot[1] - 6) * eighth),
    gulikaStart: formatTime(sunrise + (gulikaSlot[0] - 6) * eighth),
    gulikaEnd: formatTime(sunrise + (gulikaSlot[1] - 6) * eighth),
  };
}
