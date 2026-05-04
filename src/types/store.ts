export interface AppViewState {
  viewMode: 'solar-system' | 'calendar' | 'nakshatra' | 'festivals' | 'sky-tonight';
  isTransitioning: boolean;
  liveFeedOpen: boolean;
}

export interface SolarSystemState {
  selectedPlanet: string | null;
  hoveredPlanet: string | null;
  cameraTarget: { x: number; y: number; z: number };
  cameraPosition: { x: number; y: number; z: number };
  isFlying: boolean;
}

export interface CalendarState {
  selectedDate: Date;
  viewMonth: number;
  viewYear: number;
  calendarView: 'month' | 'tithi' | 'nakshatra' | 'year';
  dayDetailOpen: boolean;
}

export interface PanchangState {
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  paksha: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  isLoading: boolean;
}
