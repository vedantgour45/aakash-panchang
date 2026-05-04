export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface ISSPosition {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface ISSCrew {
  name: string;
  craft: string;
}

export interface AstronautList {
  message: string;
  number: number;
  people: ISSCrew[];
}

export interface SolarWindData {
  speed: number;
  density: number;
  temperature: number;
  timestamp: string;
}

export interface KpData {
  kp: number;
  timestamp: string;
  status: 'quiet' | 'unsettled' | 'active' | 'storm';
}

export interface SolarFlare {
  classType: string;
  peakTime: string;
  sourceLocation: string;
  hoursAgo: number;
}

export interface GeoMagneticStorm {
  gstID: string;
  startTime: string;
  peakTime: string;
  endTime: string;
  kpoIndex: number;
}

export interface APOD {
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  date: string;
  media_type: string;
}

export interface NearEarthObject {
  id: string;
  name: string;
  diameterMin: number;
  diameterMax: number;
  missDistance: number;
  closeApproachDate: string;
  isPotentiallyHazardous: boolean;
}

export interface IslamicDate {
  day: number;
  month: number;
  year: number;
  monthName: string;
  weekday: string;
}

export interface IslamicMonthData {
  month: number;
  year: number;
  days: {
    day: number;
    weekday: string;
  }[];
}

export interface GeoLocation {
  lat: number;
  lng: number;
  city?: string;
  country?: string;
}
