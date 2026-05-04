export interface RahuKaalData {
  dayName: string;
  startTime: string;
  endTime: string;
  description: string;
}

export const RAHU_KAAL: Record<number, RahuKaalData> = {
  0: { dayName: 'Sunday', startTime: '4:30 PM', endTime: '6:00 PM', description: 'Inauspicious period ruled by Rahu' },
  1: { dayName: 'Monday', startTime: '7:30 AM', endTime: '9:00 AM', description: 'Inauspicious period ruled by Rahu' },
  2: { dayName: 'Tuesday', startTime: '3:00 PM', endTime: '4:30 PM', description: 'Inauspicious period ruled by Rahu' },
  3: { dayName: 'Wednesday', startTime: '12:00 PM', endTime: '1:30 PM', description: 'Inauspicious period ruled by Rahu' },
  4: { dayName: 'Thursday', startTime: '1:30 PM', endTime: '3:00 PM', description: 'Inauspicious period ruled by Rahu' },
  5: { dayName: 'Friday', startTime: '10:30 AM', endTime: '12:00 PM', description: 'Inauspicious period ruled by Rahu' },
  6: { dayName: 'Saturday', startTime: '9:00 AM', endTime: '10:30 AM', description: 'Inauspicious period ruled by Rahu' },
};

export function getRahuKaalForDay(weekday: number): RahuKaalData {
  return RAHU_KAAL[weekday];
}
