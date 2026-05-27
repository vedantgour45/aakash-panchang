const TITHI_ORDER = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi',
  'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi',
  'Trayodashi', 'Chaturdashi',
];

export interface TithiMoon {
  illumination: number;
  waxing: boolean;
  label: string;
}

/**
 * Derive moon illumination + waxing direction from a Vedic tithi.
 * Amavasya = new (0%), Purnima = full (100%). Shukla paksha waxes,
 * Krishna paksha wanes.
 */
export function tithiToMoon(tithiName: string | undefined, paksha: string | undefined): TithiMoon {
  const name = (tithiName ?? '').trim();
  if (/purnima/i.test(name)) return { illumination: 1, waxing: true, label: 'Full Moon' };
  if (/amavasya/i.test(name)) return { illumination: 0, waxing: false, label: 'New Moon' };

  const isShukla = /shukla/i.test(paksha ?? '');
  const idx = TITHI_ORDER.findIndex((t) => name.toLowerCase().startsWith(t.toLowerCase()));
  const num = idx >= 0 ? idx + 1 : 7; // 1–14
  const illumination = isShukla ? num / 15 : (15 - num) / 15;

  let label: string;
  if (illumination < 0.04) label = 'New Moon';
  else if (illumination > 0.96) label = 'Full Moon';
  else if (Math.abs(illumination - 0.5) < 0.07) label = isShukla ? 'First Quarter' : 'Last Quarter';
  else if (illumination < 0.5) label = isShukla ? 'Waxing Crescent' : 'Waning Crescent';
  else label = isShukla ? 'Waxing Gibbous' : 'Waning Gibbous';

  return { illumination, waxing: isShukla, label };
}
