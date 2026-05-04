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

export const NAKSHATRAS: NakshatraData[] = [
  { id: 0, name: 'Ashwini', nameHindi: 'अश्विनी', lord: 'Ketu', deity: 'Ashwini Kumaras', symbol: "Horse's Head", degreeStart: 0, degreeEnd: 13.33, pada: 4, quality: 'Rajasic', nature: 'Deva' },
  { id: 1, name: 'Bharani', nameHindi: 'भरणी', lord: 'Venus', deity: 'Yama', symbol: 'Yoni', degreeStart: 13.33, degreeEnd: 26.67, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 2, name: 'Krittika', nameHindi: 'कृत्तिका', lord: 'Sun', deity: 'Agni', symbol: 'Razor/Flame', degreeStart: 26.67, degreeEnd: 40, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 3, name: 'Rohini', nameHindi: 'रोहिणी', lord: 'Moon', deity: 'Brahma', symbol: 'Cart/Chariot', degreeStart: 40, degreeEnd: 53.33, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 4, name: 'Mrigashira', nameHindi: 'म्रृगशिरा', lord: 'Mars', deity: 'Soma', symbol: "Deer's Head", degreeStart: 53.33, degreeEnd: 66.67, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 5, name: 'Ardra', nameHindi: 'आर्द्रा', lord: 'Rahu', deity: 'Rudra', symbol: 'Teardrop', degreeStart: 66.67, degreeEnd: 80, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 6, name: 'Punarvasu', nameHindi: 'पुनर्वसु', lord: 'Jupiter', deity: 'Aditi', symbol: 'Bow/Quiver', degreeStart: 80, degreeEnd: 93.33, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 7, name: 'Pushya', nameHindi: 'पुष्य', lord: 'Saturn', deity: 'Brihaspati', symbol: 'Cow Udder/Lotus', degreeStart: 93.33, degreeEnd: 106.67, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 8, name: 'Ashlesha', nameHindi: 'आश्लेषा', lord: 'Mercury', deity: 'Nagas', symbol: 'Serpent', degreeStart: 106.67, degreeEnd: 120, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 9, name: 'Magha', nameHindi: 'मघा', lord: 'Ketu', deity: 'Pitris', symbol: 'Palanquin', degreeStart: 120, degreeEnd: 133.33, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 10, name: 'Purva Phalguni', nameHindi: 'पूर्व फाल्गुनी', lord: 'Venus', deity: 'Bhaga', symbol: 'Front Legs of Bed', degreeStart: 133.33, degreeEnd: 146.67, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 11, name: 'Uttara Phalguni', nameHindi: 'उत्तर फाल्गुनी', lord: 'Sun', deity: 'Aryaman', symbol: 'Back Legs of Bed', degreeStart: 146.67, degreeEnd: 160, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 12, name: 'Hasta', nameHindi: 'हस्त', lord: 'Moon', deity: 'Savitr', symbol: 'Hand/Fist', degreeStart: 160, degreeEnd: 173.33, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 13, name: 'Chitra', nameHindi: 'चित्रा', lord: 'Mars', deity: 'Tvashtar', symbol: 'Pearl/Jewel', degreeStart: 173.33, degreeEnd: 186.67, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 14, name: 'Swati', nameHindi: 'स्वाति', lord: 'Rahu', deity: 'Vayu', symbol: 'Coral/Shoot of Plant', degreeStart: 186.67, degreeEnd: 200, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 15, name: 'Vishakha', nameHindi: 'विशाखा', lord: 'Jupiter', deity: 'Indra-Agni', symbol: 'Potter Wheel/Triumphal Arch', degreeStart: 200, degreeEnd: 213.33, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 16, name: 'Anuradha', nameHindi: 'अनुराधा', lord: 'Saturn', deity: 'Mitra', symbol: 'Lotus/Umbrella', degreeStart: 213.33, degreeEnd: 226.67, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 17, name: 'Jyeshtha', nameHindi: 'ज्येष्ठा', lord: 'Mercury', deity: 'Indra', symbol: 'Circular Amulet/Umbrella', degreeStart: 226.67, degreeEnd: 240, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 18, name: 'Mula', nameHindi: 'मूल', lord: 'Ketu', deity: 'Nirriti', symbol: 'Bunch of Roots', degreeStart: 240, degreeEnd: 253.33, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 19, name: 'Purva Ashadha', nameHindi: 'पूर्वाषाढ़ा', lord: 'Venus', deity: 'Apah', symbol: 'Elephant Tusk/Fan', degreeStart: 253.33, degreeEnd: 266.67, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 20, name: 'Uttara Ashadha', nameHindi: 'उत्तराषाढ़ा', lord: 'Sun', deity: 'Vishvadevas', symbol: 'Elephant Tusk/Small Bed', degreeStart: 266.67, degreeEnd: 280, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 21, name: 'Shravana', nameHindi: 'श्रवण', lord: 'Moon', deity: 'Vishnu', symbol: 'Ear', degreeStart: 280, degreeEnd: 293.33, pada: 4, quality: 'Tamasic', nature: 'Deva' },
  { id: 22, name: 'Dhanishta', nameHindi: 'धनिष्ठा', lord: 'Mars', deity: 'Eight Vasus', symbol: 'Drum/Music', degreeStart: 293.33, degreeEnd: 306.67, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 23, name: 'Shatabhisha', nameHindi: 'शतभिषा', lord: 'Rahu', deity: 'Varuna', symbol: 'Empty Circle/100 Flowers', degreeStart: 306.67, degreeEnd: 320, pada: 4, quality: 'Tamasic', nature: 'Rakshasa' },
  { id: 24, name: 'Purva Bhadrapada', nameHindi: 'पूर्व भाद्रपदा', lord: 'Jupiter', deity: 'Aja Ekapada', symbol: 'Sword/Two-Faced Man', degreeStart: 320, degreeEnd: 333.33, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 25, name: 'Uttara Bhadrapada', nameHindi: 'उत्तर भाद्रपदा', lord: 'Saturn', deity: 'Ahirbudhnya', symbol: 'Back Legs of Funeral Cot', degreeStart: 333.33, degreeEnd: 346.67, pada: 4, quality: 'Tamasic', nature: 'Manushya' },
  { id: 26, name: 'Revati', nameHindi: 'रेवती', lord: 'Mercury', deity: 'Pushan', symbol: 'Fish/Drum', degreeStart: 346.67, degreeEnd: 360, pada: 4, quality: 'Tamasic', nature: 'Deva' },
];
