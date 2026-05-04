import { create } from 'zustand';
import type { PlanetName, Vector3 } from '../types/planet';

interface SolarSystemState {
  selectedPlanet: PlanetName | null;
  hoveredPlanet: PlanetName | null;
  cameraTarget: Vector3;
  cameraPosition: Vector3;
  isFlying: boolean; // true during GSAP camera tween
  setSelectedPlanet: (planet: PlanetName | null) => void;
  setHoveredPlanet: (planet: PlanetName | null) => void;
  triggerFlyTo: (planet: PlanetName) => void;
}

export const useSolarSystemStore = create<SolarSystemState>((set) => ({
  selectedPlanet: null,
  hoveredPlanet: null,
  cameraTarget: { x: 0, y: 0, z: 0 },
  cameraPosition: { x: 0, y: 40, z: 120 },
  isFlying: false,
  setSelectedPlanet: (planet) => set({ selectedPlanet: planet }),
  setHoveredPlanet: (planet) => set({ hoveredPlanet: planet }),
  triggerFlyTo: (planet) => {
    // We'll update just state here; actual GSAP logic happens in the scene
    set(() => ({ selectedPlanet: planet, isFlying: true }));
  },
}));
