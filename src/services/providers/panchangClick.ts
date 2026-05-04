import axios from 'axios';
import type { ComprehensivePanchangData, LocationCoords } from '../../types/astrology';

const API_KEY = import.meta.env.VITE_PANCHANG_CLICK_KEY;
const BASE_URL = 'https://api.panchang.click/v1';

export const fetchPanchangClick = async (date: Date, location: LocationCoords): Promise<ComprehensivePanchangData | null> => {
  if (!API_KEY || API_KEY.includes('your_')) {
    return null;
  }

  const dateStr = date.toISOString().split('T')[0];
  const response = await axios.get(`${BASE_URL}/panchang`, {
    params: {
      api_key: API_KEY,
      date: dateStr,
      lat: location.lat,
      lon: location.lon,
      tz: location.tzone,
      language: 'en'
    }
  });

  const data = response.data;

  return {
    date: dateStr,
    core: {
      tithi: { name: data.tithi?.name || 'Unknown', number: data.tithi?.index || 0, paksha: data.tithi?.paksha === 'Shukla' ? 'Shukla' : 'Krishna', endTime: data.tithi?.end_time },
      nakshatra: { name: data.nakshatra?.name || 'Unknown', number: data.nakshatra?.index || 0, lord: data.nakshatra?.lord || 'Unknown', pada: 1, endTime: data.nakshatra?.end_time },
      yoga: { name: data.yoga?.name || 'Unknown', number: 0, endTime: data.yoga?.end_time },
      karana: { name: data.karana?.name || 'Unknown', number: 0, endTime: data.karana?.end_time },
      vara: 0, varaName: 'Unknown', paksha: data.tithi?.paksha || 'Shukla',
      masa: { index: 0, name: 'Unknown', isAdhika: false },
      ritu: 'Unknown', ayana: 'Unknown',
      samvat: { vikram: 0, shaka: 0, samvatsara: 'Unknown' },
    },
    times: { sunrise: data.sunrise || '06:00 AM', sunset: data.sunset || '06:00 PM', moonrise: data.moonrise || '--:--', moonset: data.moonset || '--:--', ayanamsa: 0 },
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
    festivals: (data.festivals || []).map((f: { name: string; description?: string; isFastingDay?: boolean }) => ({
      name: f.name,
      type: 'single' as const,
      category: 'major' as const,
      date: new Date(),
      description: f.description,
      isFastingDay: f.isFastingDay,
    })),
    provider: 'Panchang.Click',
  };
};

export const fetchMonthlyFestivalsClick = async (month: number, year: number, location: LocationCoords) => {
  if (!API_KEY || API_KEY.includes('your_')) {
    return [];
  }

  const response = await axios.get(`${BASE_URL}/festivals/month`, {
    params: {
      api_key: API_KEY,
      month,
      year,
      lat: location.lat,
      lon: location.lon,
      tz: location.tzone,
      language: 'en'
    }
  });

  return (response.data.festivals || []).map((f: { id?: string; name: string; name_hindi?: string; description?: string; significance?: string; date: string }) => ({
    id: f.id || `${f.date}-${f.name}`,
    name: f.name,
    nameHindi: f.name_hindi || f.name,
    day: parseInt(f.date.split('-')[2]),
    month: parseInt(f.date.split('-')[1]),
    year: parseInt(f.date.split('-')[0]),
    type: 'festival',
    description: f.description,
    significance: f.significance
  }));
};
