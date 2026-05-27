/* eslint-disable react-refresh/only-export-components */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import {
  SunBody, RotatingEarth, LabeledMoon, OrbitRing, AxisLine, Label, SunlitLighting, ManualCamera,
  type VizStep,
} from './shared';
import type { SceneProps } from './EclipseScenes';

const EARTH: [number, number, number] = [0, 0, 0];
const EARTH_R = 1.6;
const MOON_R = 0.45;
const MOON_ORBIT_R = 7;

interface TideStep extends VizStep {
  moonAngle: number;          // Moon position around Earth (XZ)
  sunAngle: number | null;    // Sun direction for spring/neap (null = hide Sun)
  bulge: number;              // tidal bulge amplitude (exaggerated)
  spin: boolean;              // animate Earth + coastal marker
  cameraPos: [number, number, number];
  showMarker: boolean;
}

export const TIDES_STEPS: TideStep[] = [
  { title: 'The Tidal Force', description: 'The Moon\'s gravity pulls hardest on the ocean nearest it. That side of Earth\'s water is drawn into a bulge — a high tide aimed at the Moon.', notes: 'Gravity weakens with distance, so the near ocean, the solid Earth, and the far ocean each feel a slightly different pull. That difference is the tidal force.', moonAngle: 0, sunAngle: null, bulge: 0.5, spin: false, cameraPos: [0, 5, 12], showMarker: false, coverage: 0.45 },
  { title: 'Two Bulges', description: 'A second bulge forms on the far side — there the Moon\'s pull is weakest, so that water is "left behind" as Earth is tugged away from it. Two highs, two lows.', notes: 'This is why most coasts get two high tides and two low tides each day, not one.', moonAngle: 0, sunAngle: null, bulge: 0.62, spin: false, cameraPos: [0, 6, 12], showMarker: true, coverage: 0.55 },
  { title: 'Twice a Day', description: 'The bulges stay aimed at the Moon while Earth rotates beneath them. A coastline sweeps through two highs and two lows every ~24h 50m.', notes: 'The extra 50 minutes is because the Moon has moved along its orbit — Earth must turn a little farther to catch up to it.', moonAngle: 0, sunAngle: null, bulge: 0.6, spin: true, cameraPos: [0, 7, 11], showMarker: true, coverage: 0.55 },
  { title: 'Spring Tides', description: 'At New and Full Moon the Sun lines up with the Moon. Their tidal forces add together, producing the highest highs and lowest lows — "spring" tides (nothing to do with the season).', notes: 'The Sun\'s tidal pull is about 46% as strong as the Moon\'s. Aligned, they reinforce.', moonAngle: 0, sunAngle: Math.PI, bulge: 0.92, spin: false, cameraPos: [0, 7, 14], showMarker: true, coverage: 1.0 },
  { title: 'Neap Tides', description: 'At the quarter Moons the Sun sits at right angles to the Moon. Their pulls partly cancel, flattening the range — gentle "neap" tides.', notes: 'Spring and neap tides alternate roughly every week as the Moon moves through its phases.', moonAngle: 0, sunAngle: Math.PI / 2, bulge: 0.34, spin: false, cameraPos: [0, 7, 14], showMarker: true, coverage: 0.32 },
];

/** Translucent ocean ellipsoid: a sphere stretched along the Earth→Moon axis. */
const Ocean = ({ moonAngle, bulge }: { moonAngle: number; bulge: number }) => {
  const quat = useMemo(() => {
    const dir = new THREE.Vector3(Math.cos(moonAngle), 0, Math.sin(moonAngle)).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
  }, [moonAngle]);
  const sx = EARTH_R * (1 + bulge * 0.32);
  const syz = EARTH_R * (1 + 0.04 - bulge * 0.10);
  return (
    <mesh quaternion={quat} scale={[sx, syz, syz]}>
      <sphereGeometry args={[1, 48, 48]} />
      <meshPhongMaterial color="#2f7fe0" transparent opacity={0.42} shininess={60} depthWrite={false} />
    </mesh>
  );
};

/** A coastline marker riding the water surface; bobs up over bulges as Earth spins. */
const CoastMarker = ({ moonAngle, bulge, spin }: { moonAngle: number; bulge: number; spin: boolean }) => {
  const groupRef = useRef<THREE.Group>(null);
  const phi = useRef(0.6);
  useFrame((_, delta) => {
    if (spin) phi.current += delta * 0.7;
    const rel = phi.current - moonAngle;
    const h = EARTH_R + EARTH_R * bulge * 0.32 * Math.max(0, Math.cos(rel * 2)) + 0.05;
    if (groupRef.current) {
      groupRef.current.position.set(Math.cos(phi.current) * h, 0, Math.sin(phi.current) * h);
    }
  });
  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#ffce63" emissive="#ff9a1f" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

export const TidesScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: SceneProps) => {
  const step = TIDES_STEPS[stepIndex];
  useFrame((_, delta) => { if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18)); });

  const moonPos = useMemo<[number, number, number]>(
    () => [Math.cos(step.moonAngle) * MOON_ORBIT_R, 0, Math.sin(step.moonAngle) * MOON_ORBIT_R],
    [step.moonAngle],
  );
  const sunPos = useMemo<[number, number, number]>(
    () => (step.sunAngle === null ? [-20, 6, 0] : [Math.cos(step.sunAngle) * 20, 0, Math.sin(step.sunAngle) * 20]),
    [step.sunAngle],
  );

  // Near/far high-tide + side low-tide label anchors (aligned to the Moon axis).
  const dir = new THREE.Vector3(Math.cos(step.moonAngle), 0, Math.sin(step.moonAngle));
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const near = dir.clone().multiplyScalar(EARTH_R * (1 + step.bulge * 0.32) + 0.6);
  const far = dir.clone().multiplyScalar(-(EARTH_R * (1 + step.bulge * 0.32) + 0.6));
  const low = side.clone().multiplyScalar(EARTH_R + 0.5);

  return (
    <>
      <SunlitLighting sunPos={sunPos} />
      <RotatingEarth position={EARTH} size={EARTH_R} spin={0} />
      <Ocean moonAngle={step.moonAngle} bulge={step.bulge} />
      {step.showMarker && <CoastMarker moonAngle={step.moonAngle} bulge={step.bulge} spin={step.spin} />}

      <LabeledMoon position={moonPos} size={MOON_R} tint="#d4d4d4" emissive="#15151c" emissiveIntensity={0.16} />
      <OrbitRing center={EARTH} radius={MOON_ORBIT_R} opacity={0.1} />
      <AxisLine from={[-MOON_ORBIT_R * dir.x, 0, -MOON_ORBIT_R * dir.z]} to={moonPos} color="#5fa8ff" opacity={0.18} />

      {step.sunAngle !== null && <SunBody position={sunPos} size={2.2} />}
      {step.sunAngle !== null && <AxisLine from={[0, 0, 0]} to={sunPos} color="#ffd27f" opacity={0.14} />}

      {showLabels && (
        <>
          <Label text="Earth" position={[0, EARTH_R + 1.4, 0]} color="#4A90D9" />
          <Label text="Moon" position={[moonPos[0], moonPos[1] + 1, moonPos[2]]} color="#C0C0C0" />
          {step.sunAngle !== null && <Label text="Sun" position={[sunPos[0] * 0.6, sunPos[1] + 3, sunPos[2] * 0.6]} color="#FFD700" />}
          <Label text="High tide" position={[near.x, near.y + 0.2, near.z]} color="#5fd0ff" />
          <Label text="High tide" position={[far.x, far.y + 0.2, far.z]} color="#5fd0ff" />
          <Label text="Low tide" position={[low.x, low.y + 0.2, low.z]} color="#8aa0b8" />
        </>
      )}

      <Stars radius={120} depth={50} count={2500} factor={4} fade />
      <OrbitControls enablePan minDistance={5} maxDistance={40} target={EARTH} />
      <ManualCamera target={step.cameraPos} />
    </>
  );
};
