import type { PlanetName } from "../types/planet";

export interface PlanetFact {
  label: string;
  value: string;
}

export interface PlanetData {
  name: PlanetName;
  displayName: string;
  displayNameHindi: string;
  distance: number;
  size: number;
  rotationSpeed: number;
  orbitSpeed: number;
  texture: string;
  description: string;
  color: string;
  glowColor: string;
  orbitColor: string;
  emissiveColor: string;
  type: "rocky" | "gas-giant" | "ice-giant" | "star" | "satellite";
  typeLabel: string;
  facts: PlanetFact[];
}

export const PLANETS: PlanetData[] = [
  {
    name: "mercury",
    displayName: "Mercury",
    displayNameHindi: "बुध",
    distance: 15,
    size: 0.8,
    rotationSpeed: 0.004,
    orbitSpeed: 0.04,
    texture: "/textures/mercury.jpg",
    description:
      "A scorched, airless world racing closest to the Sun, where temperatures swing wildly and time moves strangely under intense solar gravity.",
    color: "#A09590", glowColor: "#c8b8a8", orbitColor: "#888880", emissiveColor: "#6a5a50",
    type: "rocky", typeLabel: "Rocky Planet",
    facts: [
      { label: 'Type',           value: 'Terrestrial' },
      { label: 'Orbital Period', value: '88 days' },
      { label: 'Day Length',     value: '58.6 Earth days' },
      { label: 'Avg Temp',       value: '167°C' },
    ],
  },
  {
    name: "venus",
    displayName: "Venus",
    displayNameHindi: "शुक्र",
    distance: 22,
    size: 1.2,
    rotationSpeed: 0.002,
    orbitSpeed: 0.015,
    texture: "/textures/venus.jpg",
    description:
      "Shrouded in thick clouds of acid and heat, Venus is a runaway greenhouse world — beautiful from afar, yet brutally hostile beneath its golden glow.",
    color: "#E3C27A", glowColor: "#ffdd88", orbitColor: "#CCB060", emissiveColor: "#8a6020",
    type: "rocky", typeLabel: "Rocky Planet",
    facts: [
      { label: 'Type',           value: 'Terrestrial' },
      { label: 'Orbital Period', value: '225 days' },
      { label: 'Day Length',     value: '243 Earth days' },
      { label: 'Avg Temp',       value: '464°C' },
    ],
  },
  {
    name: "earth",
    displayName: "Earth",
    displayNameHindi: "पृथ्वी",
    distance: 30,
    size: 1.3,
    rotationSpeed: 0.01,
    orbitSpeed: 0.01,
    texture: "/textures/earth.jpg",
    description:
      "A rare blue oasis in the vast darkness — the only known world where oceans, atmosphere, and life exist in perfect balance.",
    color: "#3399DD", glowColor: "#55ccff", orbitColor: "#2277BB", emissiveColor: "#0a3060",
    type: "rocky", typeLabel: "Rocky Planet",
    facts: [
      { label: 'Type',           value: 'Terrestrial' },
      { label: 'Orbital Period', value: '365.25 days' },
      { label: 'Day Length',     value: '24 hours' },
      { label: 'Avg Temp',       value: '15°C' },
    ],
  },
  {
    name: "mars",
    displayName: "Mars",
    displayNameHindi: "मंगल",
    distance: 40,
    size: 1.0,
    rotationSpeed: 0.008,
    orbitSpeed: 0.008,
    texture: "/textures/mars.jpg",
    description:
      "A dusty red frontier shaped by ancient rivers and towering volcanoes — a silent world that may once have held the secrets of life.",
    color: "#DD5533", glowColor: "#FF7755", orbitColor: "#CC4422", emissiveColor: "#7a2010",
    type: "rocky", typeLabel: "Rocky Planet",
    facts: [
      { label: 'Type',           value: 'Terrestrial' },
      { label: 'Orbital Period', value: '687 days' },
      { label: 'Day Length',     value: '24.6 hours' },
      { label: 'Avg Temp',       value: '-65°C' },
    ],
  },
  {
    name: "jupiter",
    displayName: "Jupiter",
    displayNameHindi: "बृहस्पति",
    distance: 60,
    size: 3.5,
    rotationSpeed: 0.04,
    orbitSpeed: 0.002,
    texture: "/textures/jupiter.jpg",
    description:
      "A colossal gas giant swirling with storms, including a centuries-old hurricane — its immense gravity shields the inner planets from cosmic debris.",
    color: "#C8906A", glowColor: "#FFBB88", orbitColor: "#B07050", emissiveColor: "#603820",
    type: "gas-giant", typeLabel: "Gas Giant",
    facts: [
      { label: 'Type',           value: 'Gas Giant' },
      { label: 'Orbital Period', value: '11.86 years' },
      { label: 'Day Length',     value: '9.9 hours' },
      { label: 'Avg Temp',       value: '-110°C' },
    ],
  },
  {
    name: "saturn",
    displayName: "Saturn",
    displayNameHindi: "शनि",
    distance: 85,
    size: 3.0,
    rotationSpeed: 0.038,
    orbitSpeed: 0.0009,
    texture: "/textures/saturn.jpg",
    description:
      "Encircled by breathtaking rings of ice and rock, Saturn is a celestial masterpiece — elegant, vast, and mesmerizing in motion.",
    color: "#D4BB80", glowColor: "#FFE088", orbitColor: "#B89858", emissiveColor: "#6a4818",
    type: "gas-giant", typeLabel: "Gas Giant",
    facts: [
      { label: 'Type',           value: 'Gas Giant' },
      { label: 'Orbital Period', value: '29.46 years' },
      { label: 'Day Length',     value: '10.7 hours' },
      { label: 'Avg Temp',       value: '-140°C' },
    ],
  },
  {
    name: "uranus",
    displayName: "Uranus",
    displayNameHindi: "अरुण",
    distance: 110,
    size: 2.0,
    rotationSpeed: 0.03,
    orbitSpeed: 0.0004,
    texture: "/textures/uranus.jpg",
    description:
      "An icy giant tilted on its side, rolling through space in a slow cosmic dance — mysterious, distant, and unlike any other planet.",
    color: "#88DDDD", glowColor: "#AAFFEE", orbitColor: "#55AAAA", emissiveColor: "#0a4444",
    type: "ice-giant", typeLabel: "Ice Giant",
    facts: [
      { label: 'Type',           value: 'Ice Giant' },
      { label: 'Orbital Period', value: '84 years' },
      { label: 'Day Length',     value: '17.2 hours' },
      { label: 'Avg Temp',       value: '-195°C' },
    ],
  },
  {
    name: "neptune",
    displayName: "Neptune",
    displayNameHindi: "वरुण",
    distance: 130,
    size: 1.9,
    rotationSpeed: 0.032,
    orbitSpeed: 0.0001,
    texture: "/textures/neptune.jpg",
    description:
      "A deep blue world of supersonic winds and violent storms — Neptune is a cold, distant giant at the edge of the solar system.",
    color: "#4466FF", glowColor: "#88AAFF", orbitColor: "#2244DD", emissiveColor: "#0a1880",
    type: "ice-giant", typeLabel: "Ice Giant",
    facts: [
      { label: 'Type',           value: 'Ice Giant' },
      { label: 'Orbital Period', value: '164.8 years' },
      { label: 'Day Length',     value: '16.1 hours' },
      { label: 'Avg Temp',       value: '-200°C' },
    ],
  },
  {
    name: "sun",
    displayName: "Sun",
    displayNameHindi: "सूर्य",
    distance: 0,
    size: 10,
    rotationSpeed: 0.001,
    orbitSpeed: 0,
    texture: "/textures/sun.jpg",
    description:
      "The blazing heart of our solar system — a colossal sphere of plasma whose gravity binds every planet, and whose energy fuels life across space and time.",
    color: "#FFA020", glowColor: "#FFD060", orbitColor: "#FF8800", emissiveColor: "#FF6600",
    type: "star", typeLabel: "Star",
    facts: [
      { label: 'Type',         value: 'G-type Main Sequence' },
      { label: 'Surface Temp', value: '5,500°C' },
      { label: 'Core Temp',    value: '15M°C' },
      { label: 'Age',          value: '4.6 billion yrs' },
    ],
  },
  {
    name: "moon",
    displayName: "Moon",
    displayNameHindi: "चंद्रमा",
    distance: 0,
    size: 0.55,
    rotationSpeed: 0.001,
    orbitSpeed: 0.035,
    texture: "/textures/moon.jpg",
    description:
      "Earth's silent companion — a timeless guardian that shapes our tides, lights our nights, and has guided human stories for millennia.",
    color: "#c8d6e5", glowColor: "#ddeeff", orbitColor: "#aabbcc", emissiveColor: "#8899aa",
    type: "satellite", typeLabel: "Natural Satellite",
    facts: [
      { label: 'Type',           value: 'Natural Satellite' },
      { label: 'Orbital Period', value: '27.3 days' },
      { label: 'Distance',       value: '384,400 km' },
      { label: 'Avg Temp',       value: '-23°C (avg)' },
    ],
  },
];
