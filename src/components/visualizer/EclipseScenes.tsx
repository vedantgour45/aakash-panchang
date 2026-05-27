/* eslint-disable react-refresh/only-export-components */
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ShadowCone } from './ShadowCone';
import {
  SUN_POS, SunBody, RotatingEarth, LabeledMoon, OrbitRing, AxisLine, Label, SunlitLighting, ManualCamera,
  type VizStep,
} from './shared';

export interface SceneProps {
  stepIndex: number;
  isPlaying: boolean;
  progress: number;
  onProgressChange: (p: number) => void;
  showLabels: boolean;
}

/* ── Solar eclipse ─────────────────────────────────────────── */
const SOLAR_EARTH_POS: [number, number, number] = [8, 0, 0];
const SOLAR_EARTH_RADIUS = 1.5;
const SOLAR_MOON_RADIUS = 0.5;
const SOLAR_MOON_ORBIT_R = 4;
const MOON_UMBRA_LENGTH = 4.2;
const MOON_PENUMBRA_BASE_R = 1.0;

interface SolarStep extends VizStep {
  moonAngle: number;
  moonOffsetY: number;
  cameraPos: [number, number, number];
  showCones: boolean;
}

export const SOLAR_STEPS: SolarStep[] = [
  { title: 'Configuration', description: 'Sun, Earth, and Moon in their natural plane. The Moon laps Earth every 27.3 days.', notes: 'New-Moon configurations happen monthly, but the Moon\'s orbit is tilted ~5.1°. Most months it passes above or below the Sun-Earth line — no eclipse.', moonAngle: Math.PI, moonOffsetY: 1.2, cameraPos: [0, 11, 22], showCones: false, coverage: 0 },
  { title: 'Approach', description: 'The Moon\'s orbital plane intersects the ecliptic at exactly the right node. The shadow cone behind the Moon now points at Earth.', notes: 'Penumbra (the light, outer shadow) begins grazing Earth\'s atmosphere. Observers in that band start to see a partial Sun.', moonAngle: Math.PI * 0.78, moonOffsetY: 0.25, cameraPos: [4, 8, 18], showCones: true, coverage: 0.15 },
  { title: 'Partial Eclipse', description: 'Penumbra sweeps across a wide swath of Earth. The umbra — the dark inner cone — has not yet touched the surface.', notes: 'Across the penumbra path, the Sun looks bitten. Coverage grows toward the central line.', moonAngle: Math.PI * 0.92, moonOffsetY: 0.08, cameraPos: [5, 5, 14], showCones: true, coverage: 0.55 },
  { title: 'Totality', description: 'Sun, Moon, Earth align exactly. The umbra\'s apex meets Earth\'s surface — for everyone in that ~150 km strip, the Sun is gone.', notes: 'Path of totality: ~150 km wide. Sweeps east at ~1700 km/h. Maximum totality at any point: 7 min 32 s.', moonAngle: Math.PI, moonOffsetY: 0, cameraPos: [6, 3, 10], showCones: true, coverage: 1.0 },
  { title: 'Shadow Path', description: 'Earth\'s rotation carries observers through the umbra. The corona — the Sun\'s million-degree outer atmosphere — becomes visible to the naked eye.', notes: 'The umbra is the only natural setting where the corona can be seen without instruments.', moonAngle: Math.PI, moonOffsetY: 0, cameraPos: [11, 1.5, 3], showCones: true, coverage: 1.0 },
];

export const SolarEclipseScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: SceneProps) => {
  const step = SOLAR_STEPS[stepIndex];
  useFrame((_, delta) => { if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18)); });

  const moonX = SOLAR_EARTH_POS[0] + Math.cos(step.moonAngle) * SOLAR_MOON_ORBIT_R;
  const moonY = step.moonOffsetY;
  const moonZ = Math.sin(step.moonAngle) * SOLAR_MOON_ORBIT_R;
  const moonPos: [number, number, number] = [moonX, moonY, moonZ];

  const sunVec = new THREE.Vector3(...SUN_POS);
  const moonVec = new THREE.Vector3(...moonPos);
  const shadowDir = new THREE.Vector3().subVectors(moonVec, sunVec).normalize();
  const umbraApex = moonVec.clone().addScaledVector(shadowDir, MOON_UMBRA_LENGTH).toArray() as [number, number, number];

  return (
    <>
      <SunlitLighting />
      <SunBody />
      <RotatingEarth position={SOLAR_EARTH_POS} size={SOLAR_EARTH_RADIUS} />
      <LabeledMoon position={moonPos} size={SOLAR_MOON_RADIUS} tint="#d4d4d4" emissive="#1a1a1a" emissiveIntensity={0.18} />
      <group position={SOLAR_EARTH_POS}><OrbitRing center={[0, 0, 0]} radius={SOLAR_MOON_ORBIT_R} opacity={0.1} /></group>
      <AxisLine from={SUN_POS} to={SOLAR_EARTH_POS} opacity={0.12} />
      {step.showCones && (
        <>
          <ShadowCone baseAt={moonPos} apexAt={umbraApex} baseRadius={SOLAR_MOON_RADIUS * 0.95} variant="umbra" />
          <ShadowCone baseAt={moonPos} apexAt={umbraApex} baseRadius={MOON_PENUMBRA_BASE_R} variant="penumbra" />
        </>
      )}
      {step.showCones && step.coverage >= 0.95 && (
        <mesh position={[SOLAR_EARTH_POS[0] - SOLAR_EARTH_RADIUS * 0.95, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <circleGeometry args={[0.18, 32]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.8} />
        </mesh>
      )}
      {showLabels && (
        <>
          <Label text="Sun" position={[SUN_POS[0], 4, 0]} color="#FFD700" />
          <Label text="Earth" position={[SOLAR_EARTH_POS[0], SOLAR_EARTH_RADIUS + 1.5, 0]} color="#4A90D9" />
          <Label text="Moon" position={[moonX, moonY + 1, moonZ]} color="#C0C0C0" />
        </>
      )}
      <Stars radius={120} depth={50} count={3000} factor={4} fade />
      <OrbitControls enablePan minDistance={5} maxDistance={45} target={[SOLAR_EARTH_POS[0] - 2, 0, 0]} />
      <ManualCamera target={step.cameraPos} />
    </>
  );
};

/* ── Lunar eclipse ─────────────────────────────────────────── */
const LUNAR_EARTH_POS: [number, number, number] = [0, 0, 0];
const LUNAR_EARTH_RADIUS = 1.5;
const LUNAR_MOON_RADIUS = 0.5;
const LUNAR_MOON_ORBIT_R = 5;
const EARTH_UMBRA_LENGTH = 15;
const EARTH_PENUMBRA_BASE_R = 3.0;

interface LunarStep extends VizStep {
  moonAngle: number;
  moonOffsetY: number;
  cameraPos: [number, number, number];
  showCones: boolean;
  moonTint: string;
  emissive: string;
  emissiveIntensity: number;
}

export const LUNAR_STEPS: LunarStep[] = [
  { title: 'Configuration', description: 'A Full Moon — Earth sits between Sun and Moon. Earth\'s umbra (the cone of total shadow) reaches ~1.4 million km into space.', notes: 'Most Full Moons miss the umbra: the Moon\'s 5° inclination usually carries it above or below.', moonAngle: Math.PI * 0.55, moonOffsetY: 1.0, cameraPos: [0, 11, 22], showCones: false, moonTint: '#C0C0C0', emissive: '#000000', emissiveIntensity: 0, coverage: 0 },
  { title: 'Penumbra Entry', description: 'The Moon crosses Earth\'s ecliptic node and slides into the outer shadow.', notes: 'Penumbral phase: surface dims by 30–50%. Subtle gradient — most casual observers don\'t notice.', moonAngle: Math.PI * 0.30, moonOffsetY: 0.25, cameraPos: [3, 8, 16], showCones: true, moonTint: '#a89a8a', emissive: '#1a1410', emissiveIntensity: 0.25, coverage: 0 },
  { title: 'Umbral Entry', description: 'A dark bite appears — the Moon\'s leading edge has entered the umbra. Direct sunlight is now blocked from that part of the surface.', notes: 'Partial umbral phase. The shadow boundary is sharp because Earth itself is the occulter.', moonAngle: Math.PI * 0.18, moonOffsetY: 0.06, cameraPos: [3, 5, 11], showCones: true, moonTint: '#a86840', emissive: '#5a200a', emissiveIntensity: 0.55, coverage: 0.45 },
  { title: 'Totality (Blood Moon)', description: 'The Moon is fully inside Earth\'s umbra — yet still visible. Sunlight refracted through Earth\'s atmosphere is bent inward and reddened, painting the Moon copper.', notes: 'Totality lasts up to 1h 47m. The Moon\'s exact shade depends on Earth\'s atmosphere — volcanic ash, dust, and humidity all tint the result.', moonAngle: 0, moonOffsetY: 0, cameraPos: [5, 3, 8], showCones: true, moonTint: '#d8401c', emissive: '#a82208', emissiveIntensity: 1.4, coverage: 1.0 },
  { title: 'Recession', description: 'The Moon exits the umbra on the far side. Brightness returns, the bite recedes, the eclipse ends.', notes: 'The whole event — first contact to last — typically spans 3 to 4 hours.', moonAngle: -Math.PI * 0.18, moonOffsetY: 0.06, cameraPos: [-2, 4, 11], showCones: true, moonTint: '#b88060', emissive: '#3a1208', emissiveIntensity: 0.4, coverage: 0.4 },
];

export const LunarEclipseScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: SceneProps) => {
  const step = LUNAR_STEPS[stepIndex];
  useFrame((_, delta) => { if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18)); });

  const moonX = LUNAR_EARTH_POS[0] + Math.cos(step.moonAngle) * LUNAR_MOON_ORBIT_R;
  const moonY = step.moonOffsetY;
  const moonZ = Math.sin(step.moonAngle) * LUNAR_MOON_ORBIT_R;
  const moonPos: [number, number, number] = [moonX, moonY, moonZ];
  const umbraApex: [number, number, number] = [LUNAR_EARTH_POS[0] + EARTH_UMBRA_LENGTH, 0, 0];

  return (
    <>
      <SunlitLighting />
      <SunBody />
      <RotatingEarth position={LUNAR_EARTH_POS} size={LUNAR_EARTH_RADIUS} />
      <LabeledMoon position={moonPos} size={LUNAR_MOON_RADIUS} tint={step.moonTint} emissive={step.emissive} emissiveIntensity={step.emissiveIntensity} />
      <group position={LUNAR_EARTH_POS}><OrbitRing center={[0, 0, 0]} radius={LUNAR_MOON_ORBIT_R} opacity={0.1} /></group>
      <AxisLine from={SUN_POS} to={[LUNAR_EARTH_POS[0] + EARTH_UMBRA_LENGTH, 0, 0]} opacity={0.12} />
      {step.showCones && (
        <>
          <ShadowCone baseAt={LUNAR_EARTH_POS} apexAt={umbraApex} baseRadius={LUNAR_EARTH_RADIUS * 0.99} variant="umbra" />
          <ShadowCone baseAt={LUNAR_EARTH_POS} apexAt={umbraApex} baseRadius={EARTH_PENUMBRA_BASE_R} variant="penumbra" />
        </>
      )}
      {showLabels && (
        <>
          <Label text="Sun" position={[SUN_POS[0], 4, 0]} color="#FFD700" />
          <Label text="Earth" position={[0, LUNAR_EARTH_RADIUS + 1.5, 0]} color="#4A90D9" />
          <Label text="Moon" position={[moonX, moonY + 1, moonZ]} color={step.coverage > 0.5 ? '#DC143C' : '#C0C0C0'} />
          {step.showCones && <Label text="Umbra" position={[LUNAR_EARTH_POS[0] + EARTH_UMBRA_LENGTH * 0.55, -1.2, 0]} color="#a08070" />}
        </>
      )}
      <Stars radius={120} depth={50} count={3000} factor={4} fade />
      <OrbitControls enablePan minDistance={5} maxDistance={45} target={LUNAR_EARTH_POS} />
      <ManualCamera target={step.cameraPos} />
    </>
  );
};
