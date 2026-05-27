/* eslint-disable react-refresh/only-export-components */
import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import {
  SunBody, RotatingEarth, LabeledMoon, OrbitRing, AxisLine, Label, SunlitLighting, ManualCamera,
  type VizStep,
} from './shared';
import { MoonPhase } from '../ui/MoonPhase';
import type { SceneProps } from './EclipseScenes';

const SUN: [number, number, number] = [-18, 0, 0];
const EARTH: [number, number, number] = [0, 0, 0];
const EARTH_R = 1.3;
const MOON_R = 0.5;
const ORBIT_R = 5.5;

interface PhaseStep extends VizStep {
  /** orbital fraction: 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter */
  f: number;
  illumination: number;
  waxing: boolean;
}

// angle so that f=0 (new) → Moon toward Sun (−X, a=π); f=0.5 (full) → +X (a=0)
const angleFor = (f: number) => Math.PI - f * 2 * Math.PI;

export const MOONPHASE_STEPS: PhaseStep[] = [
  { title: 'New Moon', f: 0, illumination: 0, waxing: true, coverage: 0, description: 'The Moon sits between Earth and Sun. Its sunlit face points entirely away from us, so the disc is invisible.', notes: 'In the Panchang this is Amavasya — the start of the Shukla (waxing) fortnight. New Moons can produce solar eclipses when alignment is exact.' },
  { title: 'Waxing Crescent', f: 0.125, illumination: 0.15, waxing: true, coverage: 0.15, description: 'A sliver of the sunlit side rotates into view on the western edge, visible just after sunset.', notes: 'Shukla Tritiya–Chaturthi. The "old moon in the new moon\'s arms" — earthshine faintly lights the dark portion.' },
  { title: 'First Quarter', f: 0.25, illumination: 0.5, waxing: true, coverage: 0.5, description: 'Sun, Earth and Moon form a right angle. Exactly half the disc — the right half — is lit.', notes: 'Shukla Ashtami. Highest in the sky around sunset; sets near midnight.' },
  { title: 'Waxing Gibbous', f: 0.375, illumination: 0.8, waxing: true, coverage: 0.8, description: 'More than half lit and growing brighter each night as the Moon swings toward opposition.', notes: 'Shukla Ekadashi–Trayodashi. Rises in the afternoon, dominates the evening sky.' },
  { title: 'Full Moon', f: 0.5, illumination: 1, waxing: true, coverage: 1, description: 'Earth lies between Sun and Moon; the entire near side blazes. Rises at sunset, sets at sunrise.', notes: 'Purnima — the peak of the lunar month. A Full Moon crossing Earth\'s shadow yields a lunar eclipse.' },
  { title: 'Waning Gibbous', f: 0.625, illumination: 0.8, waxing: false, coverage: 0.8, description: 'The terminator creeps back from the right; the Moon now rises after sunset.', notes: 'Krishna Pratipada onward — the dark (waning) fortnight begins.' },
  { title: 'Last Quarter', f: 0.75, illumination: 0.5, waxing: false, coverage: 0.5, description: 'A right angle again, the other way — the left half is lit. Rises around midnight.', notes: 'Krishna Ashtami. Best seen in the morning sky.' },
  { title: 'Waning Crescent', f: 0.875, illumination: 0.15, waxing: false, coverage: 0.15, description: 'A thin morning crescent, dwindling toward the next New Moon.', notes: 'Krishna Chaturdashi. The cycle from New to New (a synodic month) takes 29.5 days.' },
];

export const MoonPhaseScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: SceneProps) => {
  const step = MOONPHASE_STEPS[stepIndex];
  useFrame((_, delta) => { if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18)); });

  const a = angleFor(step.f);
  const moonPos = useMemo<[number, number, number]>(() => [Math.cos(a) * ORBIT_R, 0, Math.sin(a) * ORBIT_R], [a]);

  return (
    <>
      <SunlitLighting sunPos={SUN} />
      <SunBody position={SUN} size={3} />
      <RotatingEarth position={EARTH} size={EARTH_R} />
      {/* Slight emissive so the dark limb stays readable from the orbit view */}
      <LabeledMoon position={moonPos} size={MOON_R} tint="#d4d4d4" emissive="#15151c" emissiveIntensity={0.16} />

      <OrbitRing center={EARTH} radius={ORBIT_R} opacity={0.14} />
      <AxisLine from={SUN} to={EARTH} color="#ffd27f" opacity={0.16} />

      {showLabels && (
        <>
          <Label text="Sun" position={[SUN[0], 4, 0]} color="#FFD700" />
          <Label text="Earth" position={[0, EARTH_R + 1.4, 0]} color="#4A90D9" />
          <Label text={step.title} position={[moonPos[0], moonPos[1] + 1, moonPos[2]]} color="#C0C0C0" />
        </>
      )}

      <Stars radius={120} depth={50} count={3000} factor={4} fade />
      <OrbitControls enablePan minDistance={6} maxDistance={40} target={EARTH} />
      <ManualCamera target={[0, 13, 11]} />
    </>
  );
};

/** Corner inset: the Moon as actually seen from Earth this step. */
export const MoonPhaseInset = ({ stepIndex }: { stepIndex: number }) => {
  const step = MOONPHASE_STEPS[stepIndex] ?? MOONPHASE_STEPS[0];
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-3 rounded-xl border bg-black/50 backdrop-blur-md" style={{ borderColor: 'var(--border-default)' }}>
      <span className="text-[9px] tracking-[0.25em] uppercase text-[var(--text-tertiary)] font-display">From Earth</span>
      <MoonPhase illumination={step.illumination} waxing={step.waxing} size={64} />
      <span className="text-[10px] font-data text-[var(--text-secondary)]">{Math.round(step.illumination * 100)}% lit</span>
    </div>
  );
};
