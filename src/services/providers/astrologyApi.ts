import axios from 'axios';
import type { ComprehensivePanchangData, LocationCoords } from '../../types/astrology';

const USER_ID = import.meta.env.VITE_ASTRO_API_USER_ID;
const API_KEY = import.meta.env.VITE_ASTRO_API_KEY;
const BASE_URL = 'https://json.astrologyapi.com/v1';

export const fetchAstrologyApi = async (date: Date, location: LocationCoords): Promise<ComprehensivePanchangData | null> => {
  if (!USER_ID || !API_KEY || API_KEY.includes('your_')) {
    return null;
  }

  const auth = btoa(`${USER_ID}:${API_KEY}`);
  const response = await axios.post(`${BASE_URL}/basic_panchang`, {
    day: date.getDate(),
    month: date.getMonth() + 1,
    year: date.getFullYear(),
    hour: 0,
    min: 0,
    lat: location.lat,
    lon: location.lon,
    tzone: 5.5,
  }, {
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    }
  });

  const data = response.data;

  return {
    date: date.toISOString().split('T')[0],
    core: {
      tithi: { name: data.tithi || 'Unknown', number: 0, paksha: data.paksha || 'Shukla' },
      nakshatra: { name: data.nakshatra || 'Unknown', number: 0, lord: 'Unknown', pada: 1 },
      yoga: { name: data.yoga || 'Unknown', number: 0 },
      karana: { name: data.karana || 'Unknown', number: 0 },
      vara: 0, varaName: 'Unknown', paksha: data.paksha || 'Shukla',
      masa: { index: 0, name: 'Unknown', isAdhika: false },
      ritu: 'Unknown', ayana: 'Unknown',
      samvat: { vikram: 0, shaka: 0, samvatsara: 'Unknown' },
    },
    times: { sunrise: data.sunrise || '06:00 AM', sunset: data.sunset || '06:00 PM', moonrise: '--:--', moonset: '--:--', ayanamsa: 0 },
    muhurtas: { abhijit: null, brahma: null, govardhan: null, durMuhurta: null },
    inauspicious: { rahuKalam: null, yamagandaKalam: null, gulikaKalam: null, varjyam: [] },
    auspicious: { amritKalam: [] },
    choghadiya: { day: [], night: [] },
    gowri: { day: [], night: [] },
    planetaryPositions: [],
    dishaShoola: { vara: 0, varaName: 'Unknown', inauspiciousDirection: 'Unknown', safeDirections: [] },
    currentHora: 'Unknown',
    panchak: { isPanchak: false, nakshatra: 0, nakshatraName: 'Unknown', type: 'Unknown', description: '' },
    sankranti: null,
    specialYogas: [],
    tithiTransitions: [],
    nakshatraTransitions: [],
    yogaTransitions: [],
    karanaTransitions: [],
    moonRashi: { index: 0, name: 'Unknown' },
    sunRashi: { index: 0, name: 'Unknown' },
    sunNakshatra: { index: 0, name: 'Unknown', pada: 1 },
    udayaLagna: 0,
    dasha: { planet: 'Unknown', endTime: '--:--' },
    festivals: [],
    provider: 'AstrologyAPI',
  };
};

export const fetchMonthlyFestivalsAstrologyApi = async (month: number, year: number, location: LocationCoords) => {
  if (!USER_ID || !API_KEY || API_KEY.includes('your_')) {
    return [];
  }

  const auth = btoa(`${USER_ID}:${API_KEY}`);
  const response = await axios.post(`${BASE_URL}/festival_list`, {
    month,
    year,
    lat: location.lat,
    lon: location.lon,
    tzone: 5.5,
  }, {
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    }
  });

  return (response.data || []).map((f: Record<string, unknown>) => ({
    id: f.id || `${f.date}-${f.name}`,
    name: f.name,
    nameHindi: f.name,
    day: parseInt(String(f.date).split(' ')[0]),
    month: month,
    year: year,
    type: 'festival',
    description: f.description || `Hindu festival: ${f.name}`
  }));
};
