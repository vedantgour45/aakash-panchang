export type PlanetName = 
  | 'mercury' 
  | 'venus' 
  | 'earth' 
  | 'mars' 
  | 'jupiter' 
  | 'saturn' 
  | 'uranus' 
  | 'neptune' 
  | 'sun'  // Though sun is not a planet, keeping it simple for selected entity
  | 'moon'; // Earth's natural satellite

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}
