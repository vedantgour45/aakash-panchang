import type { Festival } from '@ishubhamx/panchangam-js';

export interface PanchangTithi {
  name: string;
  number: number;
  paksha: 'Shukla' | 'Krishna';
  startTime?: string;
  endTime?: string;
}

export interface PanchangNakshatra {
  name: string;
  number: number;
  lord: string;
  pada: number;
  startTime?: string;
  endTime?: string;
}

export interface PanchangYoga {
  name: string;
  number: number;
  endTime?: string;
}

export interface PanchangKarana {
  name: string;
  number: number;
  endTime?: string;
}

export interface MuhurtaTime {
  name: string;
  start: string;
  end: string;
}

export interface ChoghadiyaInterval {
  name: string;
  startTime: string;
  endTime: string;
  rating: 'good' | 'bad' | 'neutral';
}

export interface ChoghadiyaResult {
  day: ChoghadiyaInterval[];
  night: ChoghadiyaInterval[];
}

export interface GowriInterval {
  name: string;
  startTime: string;
  endTime: string;
  rating: 'good' | 'bad' | 'neutral';
}

export interface GowriResult {
  day: GowriInterval[];
  night: GowriInterval[];
}

export interface PlanetaryPosition {
  planet: string;
  longitude: number;
  rashi: number;
  rashiName: string;
  degree: number;
  isRetrograde: boolean;
  speed: number;
  dignity: 'exalted' | 'debilitated' | 'own' | 'neutral';
}

export interface DishaShoola {
  vara: number;
  varaName: string;
  inauspiciousDirection: string;
  safeDirections: string[];
}

export interface TarabalamInfo {
  taraNumber: number;
  taraName: string;
  isAuspicious: boolean;
  description: string;
}

export interface PanchakInfo {
  isPanchak: boolean;
  nakshatra: number;
  nakshatraName: string;
  type: string;
  description: string;
}

export interface SankrantiInfo {
  rashi: number;
  rashiName: string;
  name: string;
  exactTime: string;
  punyaKalam: { start: string; end: string } | null;
}

export interface SpecialYoga {
  name: string;
  description: string;
  isAuspicious: boolean;
}

export interface DashaInfo {
  planet: string;
  endTime: string;
}

export interface HinduCalendarEvent {
  id: string;
  name: string;
  nameHindi?: string;
  day: number;
  month: number;
  year: number;
  type: string;
  description?: string;
  significance?: string;
}

export interface KaranaTransition {
  name: string;
  startTime: string;
  endTime: string;
}

export interface TithiTransition {
  index: number;
  name: string;
  startTime: string;
  endTime: string;
}

export interface NakshatraTransition {
  index: number;
  name: string;
  startTime: string;
  endTime: string;
}

export interface YogaTransition {
  index: number;
  name: string;
  startTime: string;
  endTime: string;
}

export interface ComprehensivePanchangData {
  date: string;
  core: {
    tithi: PanchangTithi;
    nakshatra: PanchangNakshatra;
    yoga: PanchangYoga;
    karana: PanchangKarana;
    vara: number;
    varaName: string;
    paksha: string;
    masa: { index: number; name: string; isAdhika: boolean };
    ritu: string;
    ayana: string;
    samvat: { vikram: number; shaka: number; samvatsara: string };
  };
  times: {
    sunrise: string;
    sunset: string;
    moonrise: string;
    moonset: string;
    ayanamsa: number;
  };
  muhurtas: {
    abhijit: MuhurtaTime | null;
    brahma: MuhurtaTime | null;
    govardhan: MuhurtaTime | null;
    durMuhurta: MuhurtaTime[] | null;
  };
  inauspicious: {
    rahuKalam: MuhurtaTime | null;
    yamagandaKalam: MuhurtaTime | null;
    gulikaKalam: MuhurtaTime | null;
    varjyam: MuhurtaTime[];
  };
  auspicious: {
    amritKalam: MuhurtaTime[];
  };
  choghadiya: ChoghadiyaResult;
  gowri: GowriResult;
  planetaryPositions: PlanetaryPosition[];
  dishaShoola: DishaShoola;
  currentHora: string;
  panchak: PanchakInfo;
  sankranti: SankrantiInfo | null;
  specialYogas: SpecialYoga[];
  tithiTransitions: TithiTransition[];
  nakshatraTransitions: NakshatraTransition[];
  yogaTransitions: YogaTransition[];
  karanaTransitions: KaranaTransition[];
  moonRashi: { index: number; name: string };
  sunRashi: { index: number; name: string };
  sunNakshatra: { index: number; name: string; pada: number };
  udayaLagna: number;
  dasha: DashaInfo;
  festivals: Festival[];
  provider: string;
}

export interface LocationCoords {
  lat: number;
  lon: number;
  tzone: string;
}

export interface KundliData {
  ascendant: { rashi: number; rashiName: string; longitude: number; nakshatra: string; pada: number };
  planets: PlanetaryPosition[];
  houses: { number: number; rashi: number; longitude: number; startLongitude: number; endLongitude: number; planets: string[] }[];
  dasha: { birthNakshatra: string; nakshatraPada: number; dashaBalance: string; currentMahadasha: { planet: string; endTime: string }; currentAntardasha: { planet: string; endTime: string } | null };
}

export interface MatchResult {
  totalScore: number;
  kootas: { name: string; score: number; maxScore: number; description: string }[];
  mangalDosha: { hasDosha: boolean; isHigh: boolean; description: string };
  verdict: string;
}
