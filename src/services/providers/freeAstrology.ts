import axios from 'axios';
import type { ComprehensivePanchangData, LocationCoords } from '../../types/astrology';

const API_KEY = import.meta.env.VITE_FREE_ASTRO_KEY;
const BASE_URL = 'https://api.freeastrologyapi.com/v1';

export const fetchFreeAstrology = async (date: Date, location: LocationCoords): Promise<ComprehensivePanchangData | null> => {
  if (!API_KEY || API_KEY.includes('your_')) {
    return null;
  }

  const response = await axios.post(`${BASE_URL}/panchang`, {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: 0,
    min: 0,
    lat: location.lat,
    lon: location.lon,
    tzone: 5.5,
  }, {
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json'
    }
  });

  const data = response.data;

  return {
    date: date.toISOString().split('T')[0],
    core: {
      tithi: { name: data.tithi?.name || 'Unknown', number: data.tithi?.index || 0, paksha: data.tithi?.paksha || 'Shukla', endTime: data.tithi?.end_time },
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
    festivals: [],
    provider: 'FreeAstrologyAPI',
  };
};
