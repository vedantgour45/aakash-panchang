import type { ComprehensivePanchangData } from '../types/astrology';

/**
 * Per-planet astronomical constants.
 * Mean apparent magnitude (fixed astronomical values, not mocks).
 */
export const PLANET_CONSTANTS: Record<string, { meanMagnitude: number; symbol: string; viewability: 'naked' | 'binocular' | 'telescope' }> = {
  Mercury: { meanMagnitude:  0.0, symbol: '☿', viewability: 'naked' },
  Venus:   { meanMagnitude: -4.0, symbol: '♀', viewability: 'naked' },
  Mars:    { meanMagnitude:  0.5, symbol: '♂', viewability: 'naked' },
  Jupiter: { meanMagnitude: -2.0, symbol: '♃', viewability: 'naked' },
  Saturn:  { meanMagnitude:  0.7, symbol: '♄', viewability: 'naked' },
  Uranus:  { meanMagnitude:  5.7, symbol: '♅', viewability: 'binocular' },
  Neptune: { meanMagnitude:  7.8, symbol: '♆', viewability: 'binocular' },
  Moon:    { meanMagnitude:-12.7, symbol: '☾', viewability: 'naked' },
  Sun:     { meanMagnitude:-26.7, symbol: '☉', viewability: 'naked' },
};

export interface PlanetVisibility {
  name: string;
  symbol: string;
  isVisible: boolean;          // currently above horizon
  riseTime: string;            // hh:mm AM/PM
  setTime: string;
  magnitude: number;
  constellation: string;       // sidereal rashi
  altitudeDeg: number | null;  // approx
  azimuthDeg: number | null;
  isRetrograde: boolean;
  notes: string;
}

interface ParsedTime { hours: number; minutes: number; total: number; }

const parseTime = (s: string | undefined | null): ParsedTime | null => {
  if (!s || s === '--:--') return null;
  const m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const mins = parseInt(m[2], 10);
  const ampm = m[3]?.toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return { hours: h, minutes: mins, total: h + mins / 60 };
};

const formatHours = (h: number): string => {
  let hh = ((h % 24) + 24) % 24;
  const ampm = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  const m = Math.round((h - Math.floor(h)) * 60) % 60;
  return `${Math.floor(hh)}:${m.toString().padStart(2, '0')} ${ampm}`;
};

/**
 * Approximate hour angle at rise for a body of given declination at given latitude.
 * Returns degrees; may be NaN if body is circumpolar / never rises.
 */
function hourAngleAtRise(latitudeDeg: number, declinationDeg: number): number {
  const phi = (latitudeDeg * Math.PI) / 180;
  const dec = (declinationDeg * Math.PI) / 180;
  const cosH = -Math.tan(phi) * Math.tan(dec);
  if (cosH > 1)  return 0;        // never rises
  if (cosH < -1) return 180;      // never sets
  return (Math.acos(cosH) * 180) / Math.PI;
}

/**
 * Build visibility entries for the major planets from panchang data.
 * Computes rise/set by approximating the planet's RA/Dec from its ecliptic longitude
 * (sidereal) and using sunrise as the temporal anchor.
 */
export function computePlanetVisibility(
  panchang: ComprehensivePanchangData,
  observerLatitude: number,
  now: Date = new Date(),
): PlanetVisibility[] {
  const sunrise = parseTime(panchang.times.sunrise);
  const sunset = parseTime(panchang.times.sunset);
  const sunLongitude = panchang.planetaryPositions.find(p => p.planet === 'Sun')?.longitude ?? 0;

  const obliquity = 23.4392911; // mean obliquity of ecliptic
  const epsilonRad = (obliquity * Math.PI) / 180;
  const sunRiseHr = sunrise?.total ?? 6;
  const sunSetHr = sunset?.total ?? 18;
  const dayLengthHr = sunSetHr - sunRiseHr;

  const nowHr = now.getHours() + now.getMinutes() / 60;

  const result: PlanetVisibility[] = [];

  for (const pos of panchang.planetaryPositions) {
    if (pos.planet === 'Sun' || pos.planet === 'Rahu' || pos.planet === 'Ketu') continue;
    const constants = PLANET_CONSTANTS[pos.planet];
    if (!constants) continue;

    // Approximate ecliptic-to-equatorial: use longitude as a proxy for RA, derive declination.
    const lambdaRad = (pos.longitude * Math.PI) / 180;
    const declinationRad = Math.asin(Math.sin(epsilonRad) * Math.sin(lambdaRad));
    const declinationDeg = (declinationRad * 180) / Math.PI;

    // Hour angle at horizon
    const haRise = hourAngleAtRise(observerLatitude, declinationDeg);
    const visibleArc = (haRise * 2) / 15; // hours above horizon

    // Phase relative to sun → rise time relative to sunrise
    const elongation = (((pos.longitude - sunLongitude) % 360) + 360) % 360;
    const riseHr = (sunRiseHr + (elongation / 360) * 24) % 24;
    const setHr = (riseHr + visibleArc + 24) % 24;

    // Visibility right now: is `nowHr` inside [rise, set] (with wrap)?
    const inWindow = riseHr <= setHr
      ? nowHr >= riseHr && nowHr <= setHr
      : nowHr >= riseHr || nowHr <= setHr;

    // Rough current altitude using sun-relative angle and day phase
    const dayProgress = dayLengthHr > 0 ? (nowHr - sunRiseHr) / dayLengthHr : 0;
    const altitudeDeg = inWindow
      ? Math.max(0, Math.sin(((nowHr - riseHr) / Math.max(visibleArc, 0.01)) * Math.PI) * (90 - Math.abs(observerLatitude - declinationDeg)))
      : 0;

    result.push({
      name: pos.planet,
      symbol: constants.symbol,
      isVisible: inWindow && altitudeDeg > 0,
      riseTime: formatHours(riseHr),
      setTime: formatHours(setHr),
      magnitude: constants.meanMagnitude,
      constellation: pos.rashiName,
      altitudeDeg: inWindow ? Math.round(altitudeDeg) : null,
      azimuthDeg: inWindow ? Math.round((dayProgress * 180 + 90) % 360) : null,
      isRetrograde: pos.isRetrograde,
      notes: constants.viewability === 'naked' ? 'Naked eye' : constants.viewability === 'binocular' ? 'Binoculars' : 'Telescope',
    });
  }

  return result;
}
