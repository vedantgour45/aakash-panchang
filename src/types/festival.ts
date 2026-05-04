export type FestivalType = 
  | 'diwali' | 'holi' | 'navratri' | 'eid' | 'christmas' 
  | 'janmashtami' | 'purnima' | 'ekadashi' | 'eclipse' 
  | 'national' | 'astronomical' | 'other';

export type FestivalCategory = 'hindu' | 'islamic' | 'christian' | 'sikh' | 'national' | 'astronomical';

export interface Festival {
  id: string;
  name: string;               // English name
  nameHindi: string;          // Devanagari
  type: FestivalType;
  category: FestivalCategory;
  dateMode: 'fixed' | 'tithi-based' | 'islamic' | 'easter';
  fixedMonth?: number;        // 1–12
  fixedDay?: number;
  tithiMonth?: string;        // Hindu month name
  tithiNumber?: number;
  paksha?: 'Shukla' | 'Krishna';
  description: string;
  significance: string;
  duration?: number;          // Defaults to 1 if missing
}
