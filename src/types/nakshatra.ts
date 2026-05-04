export interface NakshatraData {
  id: number;
  name: string;
  nameHindi: string;
  lord: string;
  deity: string;
  symbol: string;
  degreeStart: number;
  degreeEnd: number;
  pada: number;
  quality: string;
  nature: string;
}

export interface NakshatraPanchang {
  index: number;
  name: string;
  nameHindi: string;
  lord: string;
  degreeInNakshatra: number;
  pada: number;
}
