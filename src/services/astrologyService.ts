import {
  getPanchangam,
  Observer,
  tithiNames,
  nakshatraNames,
  yogaNames,
  karanaNames,
  dayNames,
  masaNames,
  rituNames,
  ayanaNames,
  pakshaNames,
  samvatsaraNames,
  getPanchak,
  getDishaShoola,
  getTarabalam,
  getUpcomingFestivals as _getUpcomingFestivals,
  getKundli as _getKundli,
  matchKundli,
  checkMangalDosha,
  getChandrashtama,
  getAuspiciousNakshatras,
  type Festival,
  type FestivalCategory,
} from '@ishubhamx/panchangam-js';
import type { ComprehensivePanchangData, LocationCoords, KundliData, MatchResult } from '../types/astrology';

const DEFAULT_LOCATION: LocationCoords = {
  lat: parseFloat(import.meta.env.VITE_DEFAULT_LAT || '12.9716'),
  lon: parseFloat(import.meta.env.VITE_DEFAULT_LON || '77.5946'),
  tzone: import.meta.env.VITE_DEFAULT_TZ || 'Asia/Kolkata'
};

const NAKSHATRA_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

function formatTime(date: Date | null): string {
  if (!date) return '--:--';
  let h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function getNakshatraLord(index: number): string {
  return NAKSHATRA_LORDS[index % 9];
}

function getPlanetDisplayName(key: string): string {
  const names: Record<string, string> = {
    sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury',
    jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn', rahu: 'Rahu', ketu: 'Ketu'
  };
  return names[key] || key;
}

export const getComprehensivePanchang = async (
  date: Date = new Date(),
  location: LocationCoords = DEFAULT_LOCATION,
  birthNakshatra?: number,
  birthMoonRashi?: number,
): Promise<ComprehensivePanchangData> => {
  const observer = new Observer(location.lat, location.lon, 500);
  const tzOffset = -date.getTimezoneOffset();

  const p = getPanchangam(date, observer, {
    timezoneOffset: tzOffset,
    birthMoonRashi,
    birthNakshatra,
  });

  const choghadiya = p.choghadiya || { day: [], night: [] };
  const gowri = p.gowri || { day: [], night: [] };

  const choghadiyaFormatted = {
    day: choghadiya.day.map((c: { name: string; startTime: Date; endTime: Date; rating: string }) => ({
      name: c.name,
      startTime: formatTime(c.startTime),
      endTime: formatTime(c.endTime),
      rating: c.rating as 'good' | 'bad' | 'neutral',
    })),
    night: choghadiya.night.map((c: { name: string; startTime: Date; endTime: Date; rating: string }) => ({
      name: c.name,
      startTime: formatTime(c.startTime),
      endTime: formatTime(c.endTime),
      rating: c.rating as 'good' | 'bad' | 'neutral',
    })),
  };

  const gowriFormatted = {
    day: gowri.day.map((g: { name: string; startTime: Date; endTime: Date; rating: string }) => ({
      name: g.name,
      startTime: formatTime(g.startTime),
      endTime: formatTime(g.endTime),
      rating: g.rating as 'good' | 'bad' | 'neutral',
    })),
    night: gowri.night.map((g: { name: string; startTime: Date; endTime: Date; rating: string }) => ({
      name: g.name,
      startTime: formatTime(g.startTime),
      endTime: formatTime(g.endTime),
      rating: g.rating as 'good' | 'bad' | 'neutral',
    })),
  };

  const tithiTransitions = (p.tithiTransitions || []).map((t: { index: number; name: string; startTime: Date; endTime: Date }) => ({
    index: t.index,
    name: t.name,
    startTime: formatTime(t.startTime),
    endTime: formatTime(t.endTime),
  }));

  const nakshatraTransitions = (p.nakshatraTransitions || []).map((n: { index: number; name: string; startTime: Date; endTime: Date }) => ({
    index: n.index,
    name: n.name,
    startTime: formatTime(n.startTime),
    endTime: formatTime(n.endTime),
  }));

  const yogaTransitions = (p.yogaTransitions || []).map((y: { index: number; name: string; startTime: Date; endTime: Date }) => ({
    index: y.index,
    name: y.name,
    startTime: formatTime(y.startTime),
    endTime: formatTime(y.endTime),
  }));

  const karanaTransitions = (p.karanaTransitions || []).map((k: { name: string; startTime: Date; endTime: Date }) => ({
    name: k.name,
    startTime: formatTime(k.startTime),
    endTime: formatTime(k.endTime),
  }));

  const panchak = getPanchak(p.nakshatra);
  const dishaShoola = getDishaShoola(p.vara);

  const planetaryPositions = Object.entries(p.planetaryPositions).map(([key, pos]: [string, any]) => ({
    planet: getPlanetDisplayName(key),
    longitude: pos.longitude,
    rashi: pos.rashi,
    rashiName: pos.rashiName,
    degree: pos.degree,
    isRetrograde: pos.isRetrograde,
    speed: pos.speed,
    dignity: pos.dignity,
  }));

  return {
    date: date.toISOString().split('T')[0],
    core: {
      tithi: {
        name: tithiNames[Number(p.tithi)] || 'Unknown',
        number: p.tithi,
        paksha: p.tithi > 15 ? 'Krishna' : 'Shukla',
        startTime: formatTime(p.tithiStartTime),
        endTime: formatTime(p.tithiEndTime),
      },
      nakshatra: {
        name: nakshatraNames[Number(p.nakshatra)] || 'Unknown',
        number: p.nakshatra,
        lord: getNakshatraLord(p.nakshatra),
        pada: p.nakshatraPada,
        startTime: formatTime(p.nakshatraStartTime),
        endTime: formatTime(p.nakshatraEndTime),
      },
      yoga: {
        name: yogaNames[Number(p.yoga)] || 'Unknown',
        number: p.yoga,
        endTime: formatTime(p.yogaEndTime),
      },
      karana: {
        name: karanaNames[Number(p.karana)] || 'Unknown',
        number: Number(p.karana),
        endTime: formatTime(p.karanaTransitions?.[0]?.endTime),
      },
      vara: p.vara,
      varaName: dayNames[p.vara] || 'Unknown',
      paksha: p.paksha || pakshaNames[p.tithi > 15 ? 1 : 0],
      masa: p.masa || { index: 0, name: masaNames[0], isAdhika: false },
      ritu: p.ritu || rituNames[0],
      ayana: p.ayana || ayanaNames[0],
      samvat: p.samvat || { vikram: 0, shaka: 0, samvatsara: samvatsaraNames[0] },
    },
    times: {
      sunrise: formatTime(p.sunrise),
      sunset: formatTime(p.sunset),
      moonrise: formatTime(p.moonrise),
      moonset: formatTime(p.moonset),
      ayanamsa: p.ayanamsa,
    },
    muhurtas: {
      abhijit: p.abhijitMuhurta ? {
        name: 'Abhijit Muhurta',
        start: formatTime(p.abhijitMuhurta.start),
        end: formatTime(p.abhijitMuhurta.end),
      } : null,
      brahma: p.brahmaMuhurta ? {
        name: 'Brahma Muhurta',
        start: formatTime(p.brahmaMuhurta.start),
        end: formatTime(p.brahmaMuhurta.end),
      } : null,
      govardhan: p.govardhanMuhurta ? {
        name: 'Govardhan Muhurta',
        start: formatTime(p.govardhanMuhurta.start),
        end: formatTime(p.govardhanMuhurta.end),
      } : null,
      durMuhurta: p.durMuhurta ? p.durMuhurta.map((d: { start: Date; end: Date }, i: number) => ({
        name: `Dur Muhurta ${i + 1}`,
        start: formatTime(d.start),
        end: formatTime(d.end),
      })) : null,
    },
    inauspicious: {
      rahuKalam: p.rahuKalamStart && p.rahuKalamEnd ? {
        name: 'Rahu Kalam',
        start: formatTime(p.rahuKalamStart),
        end: formatTime(p.rahuKalamEnd),
      } : null,
      yamagandaKalam: p.yamagandaKalam ? {
        name: 'Yamaganda Kalam',
        start: formatTime(p.yamagandaKalam.start),
        end: formatTime(p.yamagandaKalam.end),
      } : null,
      gulikaKalam: p.gulikaKalam ? {
        name: 'Gulika Kalam',
        start: formatTime(p.gulikaKalam.start),
        end: formatTime(p.gulikaKalam.end),
      } : null,
      varjyam: (p.varjyam || []).map((v: { start: Date; end: Date }, i: number) => ({
        name: `Varjyam ${i + 1}`,
        start: formatTime(v.start),
        end: formatTime(v.end),
      })),
    },
    auspicious: {
      amritKalam: (p.amritKalam || []).map((a: { start: Date; end: Date }, i: number) => ({
        name: `Amrit Kalam ${i + 1}`,
        start: formatTime(a.start),
        end: formatTime(a.end),
      })),
    },
    choghadiya: choghadiyaFormatted,
    gowri: gowriFormatted,
    planetaryPositions,
    dishaShoola,
    currentHora: p.currentHora || 'Unknown',
    panchak,
    sankranti: null,
    specialYogas: (p.specialYogas || []).map((s: { name: string; description: string; isAuspicious: boolean }) => ({
      name: s.name,
      description: s.description,
      isAuspicious: s.isAuspicious,
    })),
    tithiTransitions,
    nakshatraTransitions,
    yogaTransitions,
    karanaTransitions,
    moonRashi: p.moonRashi,
    sunRashi: p.sunRashi,
    sunNakshatra: p.sunNakshatra,
    udayaLagna: p.udayaLagna,
    dasha: {
      planet: p.vimshottariDasha?.currentMahadasha?.planet || 'Unknown',
      endTime: formatTime(p.vimshottariDasha?.currentMahadasha?.endTime),
    },
    festivals: p.festivals || [],
    provider: 'High-Precision Local Engine (@ishubhamx/panchangam-js)',
  };
};

export const calculateKundli = async (
  date: Date = new Date(),
  location: LocationCoords = DEFAULT_LOCATION,
  config?: { houseSystem?: 'whole_sign' | 'equal_house' | 'placidus'; ayanamsa?: 'lahiri' | 'raman' | 'kp' },
): Promise<KundliData> => {
  const observer = new Observer(location.lat, location.lon, 500);
  const kundli = _getKundli(date, observer, config);

  const planets = Object.entries(kundli.planets).map(([key, pos]: [string, any]) => ({
    planet: getPlanetDisplayName(key),
    longitude: pos.longitude,
    rashi: pos.rashi,
    rashiName: pos.rashiName,
    degree: pos.degree,
    isRetrograde: pos.isRetrograde,
    speed: pos.speed,
    dignity: pos.dignity,
  }));

  return {
    ascendant: kundli.ascendant,
    planets,
    houses: kundli.houses,
    dasha: {
      birthNakshatra: kundli.dasha.birthNakshatra,
      nakshatraPada: kundli.dasha.nakshatraPada,
      dashaBalance: kundli.dasha.dashaBalance,
      currentMahadasha: {
        planet: kundli.dasha.currentMahadasha.planet,
        endTime: kundli.dasha.currentMahadasha.endTime.toISOString(),
      },
      currentAntardasha: kundli.dasha.currentAntardasha ? {
        planet: kundli.dasha.currentAntardasha.planet,
        endTime: kundli.dasha.currentAntardasha.endTime.toISOString(),
      } : null,
    },
  };
};

export const calculateMatch = async (
  boyDate: Date,
  boyLocation: LocationCoords,
  girlDate: Date,
  girlLocation: LocationCoords,
): Promise<MatchResult> => {
  const boyObserver = new Observer(boyLocation.lat, boyLocation.lon, 500);
  const girlObserver = new Observer(girlLocation.lat, girlLocation.lon, 500);

  const boyKundli = _getKundli(boyDate, boyObserver);
  const girlKundli = _getKundli(girlDate, girlObserver);

  const match = matchKundli(boyKundli, girlKundli);
  const boyMangal = checkMangalDosha(boyKundli);

  return {
    totalScore: match.ashtakoot.totalScore,
    kootas: match.ashtakoot.kootas.map((k: { name: string; score: number; maxScore: number; description: string }) => ({
      name: k.name,
      score: k.score,
      maxScore: k.maxScore,
      description: k.description,
    })),
    mangalDosha: {
      hasDosha: boyMangal.hasDosha,
      isHigh: boyMangal.isHigh,
      description: boyMangal.description,
    },
    verdict: match.verdict,
  };
};

export const fetchUpcomingFestivals = async (
  date: Date = new Date(),
  location: LocationCoords = DEFAULT_LOCATION,
  days: number = 30,
  categories?: FestivalCategory[],
): Promise<Festival[]> => {
  const observer = new Observer(location.lat, location.lon, 500);
  return _getUpcomingFestivals({
    date,
    observer,
    days,
    timezoneOffset: -date.getTimezoneOffset(),
    categories,
  });
};

export const getChandrashtamaInfo = (birthRashi: number, currentMoonRashi: number) => {
  return getChandrashtama(birthRashi, currentMoonRashi);
};

export const getTarabalamInfo = (birthNakshatra: number, currentNakshatra: number) => {
  return getTarabalam(birthNakshatra, currentNakshatra);
};

export const getAuspiciousNakshatrasFor = (birthNakshatra: number): number[] => {
  return getAuspiciousNakshatras(birthNakshatra);
};

export const getMonthlyCalendar = async (
  month: number,
  year: number,
  location: LocationCoords = DEFAULT_LOCATION
) => {
  const events: { date: Date; tithi: string; nakshatra: string; yoga: string; karana: string; festivals: string[] }[] = [];
  const observer = new Observer(location.lat, location.lon, 500);
  const tzOffset = 330;
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const calcDate = new Date(year, month - 1, day);
    const p = getPanchangam(calcDate, observer, { timezoneOffset: tzOffset });
    events.push({
      date: calcDate,
      tithi: tithiNames[Number(p.tithi)] || 'Unknown',
      nakshatra: nakshatraNames[Number(p.nakshatra)] || 'Unknown',
      yoga: yogaNames[Number(p.yoga)] || 'Unknown',
      karana: karanaNames[Number(p.karana)] || 'Unknown',
      festivals: p.festivals?.map((f: { name: string }) => f.name) || [],
    });
  }

  return events;
};
