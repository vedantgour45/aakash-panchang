/* eslint-disable react-refresh/only-export-components */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import {
  SunBody, LabeledMoon, OrbitRing, AxisLine, Label, ManualCamera, useVizTexture,
  type VizStep,
} from './shared';
import type { SceneProps } from './EclipseScenes';

const SUN: [number, number, number] = [0, 0, 0];
const ORBIT_R = 9;
const EARTH_R = 1.35;
const TILT = THREE.MathUtils.degToRad(23.5);

interface SeasonStep extends VizStep {
  theta: number;       // orbital angle (Earth position)
  label: string;
  cameraPos?: [number, number, number];
}

// North pole leans toward world +X. N. summer when Earth is on the −X side (θ=π).
export const SEASONS_STEPS: SeasonStep[] = [
  { title: 'June Solstice', label: 'N. Summer', theta: Math.PI, coverage: 1.0, description: 'Earth\'s north pole tilts toward the Sun. The northern hemisphere gets the longest day and the most direct sunlight; the Arctic has 24-hour daylight.', notes: 'The Sun stands directly over the Tropic of Cancer (23.5°N). In India this is around Aakhaa Teej / the start of Dakshinayana.' },
  { title: 'September Equinox', label: 'Equal day & night', theta: Math.PI * 1.5, coverage: 0.5, description: 'The tilt points side-on to the Sun. Day and night are nearly equal everywhere; the Sun sits over the equator.', notes: 'One of two moments each year when the terminator passes through both poles.' },
  { title: 'December Solstice', label: 'N. Winter', theta: 0, coverage: 0.0, description: 'The north pole leans away from the Sun. Northern days are shortest, southern days longest; the Antarctic basks in 24-hour daylight.', notes: 'The Sun is overhead at the Tropic of Capricorn (23.5°S). Marks Uttarayana — the Sun begins its northward journey (Makar Sankranti).' },
  { title: 'March Equinox', label: 'Equal day & night', theta: Math.PI * 0.5, coverage: 0.5, description: 'Tilt side-on again; sunlight is shared equally between the hemispheres. Spring in the north, autumn in the south.', notes: 'Seasons arise from the 23.5° tilt — not from Earth\'s distance to the Sun, which barely changes.' },
];

const TiltedEarth = ({ position }: { position: [number, number, number] }) => {
  const ref = useRef<THREE.Mesh>(null);
  const texture = useVizTexture('/textures/earth.jpg');
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 0.25; });
  return (
    // Tilt is applied on a fixed-orientation group (constant in world space) so the
    // pole keeps pointing the same way all around the orbit — that's what makes seasons.
    <group position={position} rotation={[0, 0, TILT]}>
      <mesh ref={ref} castShadow receiveShadow>
        <sphereGeometry args={[EARTH_R, 64, 64]} />
        <meshStandardMaterial map={texture} roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Spin axis */}
      <AxisLine from={[0, -EARTH_R * 1.8, 0]} to={[0, EARTH_R * 1.8, 0]} color="#ffffff" opacity={0.5} />
      {/* Equator ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[EARTH_R * 1.002, EARTH_R * 1.02, 64]} />
        <meshBasicMaterial color="#ffd27f" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const SeasonsScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: SceneProps) => {
  const step = SEASONS_STEPS[stepIndex];
  useFrame((_, delta) => { if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18)); });

  const earthPos = useMemo<[number, number, number]>(
    () => [Math.cos(step.theta) * ORBIT_R, 0, Math.sin(step.theta) * ORBIT_R],
    [step.theta],
  );

  return (
    <>
      {/* Sun at the centre lights Earth's day side. */}
      <ambientLight intensity={0.18} color="#2a2a3e" />
      <pointLight position={SUN} intensity={2.4} color="#FFF4D8" distance={0} decay={0} castShadow />
      <SunBody position={SUN} size={2.4} />

      <OrbitRing center={SUN} radius={ORBIT_R} opacity={0.12} />
      <TiltedEarth position={earthPos} />
      {/* Sun → Earth ray */}
      <AxisLine from={SUN} to={earthPos} color="#ffd27f" opacity={0.14} />

      {showLabels && (
        <>
          <Label text="Sun" position={[0, 3.4, 0]} color="#FFD700" />
          <Label text={step.label} position={[earthPos[0], EARTH_R + 2.4, earthPos[2]]} color="#4A90D9" />
          {/* Mark the four orbital stations faintly */}
          <Label text="N" position={[earthPos[0] + Math.sin(TILT) * EARTH_R * 1.9, EARTH_R * 1.9, earthPos[2]]} color="#9ec5ff" />
        </>
      )}

      {/* Decorative Moon tagging along (not to scale) */}
      <LabeledMoon position={[earthPos[0] + 2.2, 0, earthPos[2]]} size={0.32} tint="#cfcfcf" emissive="#15151c" emissiveIntensity={0.12} />

      <Stars radius={140} depth={60} count={3000} factor={4} fade />
      <OrbitControls enablePan minDistance={6} maxDistance={48} target={[earthPos[0] * 0.35, 0, earthPos[2] * 0.35]} />
      <ManualCamera target={step.cameraPos ?? [0, 12, 18]} />
    </>
  );
};
