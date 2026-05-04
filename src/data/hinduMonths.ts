export interface HinduMonthData {
  name: string;
  nameHindi: string;
  season: string;
  rashi: string;
  approximateGregorianMonths: string;
}

export const HINDU_MONTHS: HinduMonthData[] = [
  { name: 'Chaitra', nameHindi: 'चैत्र', season: 'Vasant (Spring)', rashi: 'Mesha (Aries)', approximateGregorianMonths: 'March-April' },
  { name: 'Vaisakha', nameHindi: 'वैशाख', season: 'Vasant (Spring)', rashi: 'Vrishabha (Taurus)', approximateGregorianMonths: 'April-May' },
  { name: 'Jyeshtha', nameHindi: 'ज्येष्ठ', season: 'Grishma (Summer)', rashi: 'Mithuna (Gemini)', approximateGregorianMonths: 'May-June' },
  { name: 'Ashadha', nameHindi: 'आषाढ़', season: 'Grishma (Summer)', rashi: 'Karka (Cancer)', approximateGregorianMonths: 'June-July' },
  { name: 'Shravana', nameHindi: 'श्रावण', season: 'Varsha (Monsoon)', rashi: 'Simha (Leo)', approximateGregorianMonths: 'July-August' },
  { name: 'Bhadrapada', nameHindi: 'भाद्रपद', season: 'Varsha (Monsoon)', rashi: 'Kanya (Virgo)', approximateGregorianMonths: 'August-September' },
  { name: 'Ashvina', nameHindi: 'आश्विन', season: 'Sharad (Autumn)', rashi: 'Tula (Libra)', approximateGregorianMonths: 'September-October' },
  { name: 'Kartika', nameHindi: 'कार्तिक', season: 'Sharad (Autumn)', rashi: 'Vrishchika (Scorpio)', approximateGregorianMonths: 'October-November' },
  { name: 'Margashirsha', nameHindi: 'मार्गशीर्ष', season: 'Hemant (Pre-Winter)', rashi: 'Dhanu (Sagittarius)', approximateGregorianMonths: 'November-December' },
  { name: 'Pausha', nameHindi: 'पौष', season: 'Hemant (Pre-Winter)', rashi: 'Makara (Capricorn)', approximateGregorianMonths: 'December-January' },
  { name: 'Magha', nameHindi: 'माघ', season: 'Shishir (Winter)', rashi: 'Kumbha (Aquarius)', approximateGregorianMonths: 'January-February' },
  { name: 'Phalguna', nameHindi: 'फाल्गुन', season: 'Shishir (Winter)', rashi: 'Meena (Pisces)', approximateGregorianMonths: 'February-March' },
];
