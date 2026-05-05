import { useState, useRef, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { TextureLoader } from 'three';
import { ShadowCone } from '../components/visualizer/ShadowCone';
import { Play, Pause, RotateCcw, ArrowLeft, Sun as SunIcon, Moon as MoonIcon, Eye, ChevronLeft, ChevronRight, Info } from 'lucide-react';

// ── Scale constants (illustrative, not strictly to-scale) ─────────────
const SUN_POS: [number, number, number] = [-15, 0, 0];
const SUN_RADIUS = 3;

// Solar eclipse — Earth is the observer body, far from Sun
const SOLAR_EARTH_POS: [number, number, number] = [8, 0, 0];
const SOLAR_EARTH_RADIUS = 1.5;
const SOLAR_MOON_RADIUS = 0.5;
const SOLAR_MOON_ORBIT_R = 4;
const MOON_UMBRA_LENGTH = 4.2;        // tuned so the apex just reaches Earth's near surface during totality
const MOON_PENUMBRA_BASE_R = 1.0;     // wider than umbra at the moon for visual contrast

// Lunar eclipse — Earth is centered, Moon orbits, Earth's umbra extends behind it
const LUNAR_EARTH_POS: [number, number, number] = [0, 0, 0];
const LUNAR_EARTH_RADIUS = 1.5;
const LUNAR_MOON_RADIUS = 0.5;
const LUNAR_MOON_ORBIT_R = 5;
// Earth umbra apex distance: R_earth × D_sun / (R_sun − R_earth) = 1.5 × 15 / (3 − 1.5) = 15
const EARTH_UMBRA_LENGTH = 15;
const EARTH_PENUMBRA_BASE_R = 3.0;    // visual penumbra ~2× umbra base radius

// ── Common scene primitives ───────────────────────────────────────────
const useTexture = (path: string) => useLoader(TextureLoader, path);

const SunBody = ({ size = SUN_RADIUS, position = SUN_POS }: { size?: number; position?: [number, number, number] }) => {
  const texture = useTexture('/textures/sun.jpg');
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[size, 64, 64]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      {/* Outer corona */}
      <mesh>
        <sphereGeometry args={[size * 1.18, 32, 32]} />
        <meshBasicMaterial color="#FFA500" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[size * 1.4, 32, 32]} />
        <meshBasicMaterial color="#FF6800" transparent opacity={0.05} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

const RotatingEarth = ({ position, size = SOLAR_EARTH_RADIUS, dimmed = false }: { position: [number, number, number]; size?: number; dimmed?: boolean }) => {
  const ref = useRef<THREE.Mesh>(null);
  const texture = useTexture('/textures/earth.jpg');
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 0.1; });
  return (
    <mesh ref={ref} position={position} castShadow receiveShadow>
      <sphereGeometry args={[size, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.85}
        metalness={0.05}
        emissive="#000000"
        emissiveIntensity={dimmed ? 0 : 0.02}
      />
    </mesh>
  );
};

const LabeledMoon = ({ position, size = SOLAR_MOON_RADIUS, tint = '#C0C0C0', emissive = '#000000', emissiveIntensity = 0 }: { position: [number, number, number]; size?: number; tint?: string; emissive?: string; emissiveIntensity?: number }) => {
  const texture = useTexture('/textures/moon.jpg');
  return (
    <mesh position={position} castShadow receiveShadow>
      <sphereGeometry args={[size, 48, 48]} />
      <meshStandardMaterial
        map={texture}
        color={tint}
        roughness={0.95}
        metalness={0.02}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

const OrbitRing = ({ center, radius, color = '#ffffff', opacity = 0.12 }: { center: [number, number, number]; radius: number; color?: string; opacity?: number }) => (
  <mesh position={center} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[radius - 0.02, radius + 0.02, 128]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>
);

const SunEarthAxis = ({ from, to, opacity = 0.18 }: { from: [number, number, number]; to: [number, number, number]; opacity?: number }) => {
  const points = useMemo(() => [new THREE.Vector3(...from), new THREE.Vector3(...to)], [from, to]);
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  return (
    <line>
      <primitive object={geom} attach="geometry" />
      <lineBasicMaterial color="#e6c387" transparent opacity={opacity} />
    </line>
  );
};

const Label = ({ text, position, color = '#ffffff' }: { text: string; position: [number, number, number]; color?: string }) => (
  <Html position={position} center distanceFactor={15} occlude={false}>
    <div className="pointer-events-none select-none">
      <span
        className="px-3 py-1 rounded-full text-xs font-display tracking-widest uppercase backdrop-blur-lg border whitespace-nowrap"
        style={{ color, backgroundColor: `${color}15`, borderColor: `${color}30`, textShadow: `0 0 8px ${color}80` }}
      >
        {text}
      </span>
    </div>
  </Html>
);

// ── Scene shells with directional lighting from the Sun ───────────────
const SunlitLighting = () => (
  <>
    {/* Ambient bright enough to keep all bodies visible even when in shadow */}
    <ambientLight intensity={0.35} color="#3a3a4e" />
    <directionalLight
      position={SUN_POS}
      intensity={1.6}
      color="#FFF5E0"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-far={60}
      shadow-camera-left={-12}
      shadow-camera-right={12}
      shadow-camera-top={12}
      shadow-camera-bottom={-12}
    />
    {/* Camera-side fill so the side of bodies facing the viewer is never pitch-dark */}
    <hemisphereLight args={['#cccccc', '#2a2030', 0.25]} />
  </>
);

// ── Step types ────────────────────────────────────────────────────────
interface SolarStep {
  title: string;
  description: string;
  notes: string;
  moonAngle: number;            // π = between Sun and Earth (eclipse alignment)
  moonOffsetY: number;          // tilted-orbit offset in Y to fake the 5° inclination when no eclipse
  cameraPos: [number, number, number];
  showCones: boolean;
  coverage: number;             // 0..1 — fraction of Sun's disc covered (informational)
}

const SOLAR_STEPS: SolarStep[] = [
  {
    title: 'Configuration',
    description: 'Sun, Earth, and Moon in their natural plane. The Moon laps Earth every 27.3 days.',
    notes: 'New-Moon configurations happen monthly, but the Moon\'s orbit is tilted ~5.1°. Most months it passes above or below the Sun-Earth line — no eclipse.',
    moonAngle: Math.PI, moonOffsetY: 1.2, cameraPos: [0, 11, 22], showCones: false, coverage: 0,
  },
  {
    title: 'Approach',
    description: 'The Moon\'s orbital plane intersects the ecliptic at exactly the right node. The shadow cone behind the Moon now points at Earth.',
    notes: 'Penumbra (the light, outer shadow) begins grazing Earth\'s atmosphere. Observers in that band start to see a partial Sun.',
    moonAngle: Math.PI * 0.78, moonOffsetY: 0.25, cameraPos: [4, 8, 18], showCones: true, coverage: 0.15,
  },
  {
    title: 'Partial Eclipse',
    description: 'Penumbra sweeps across a wide swath of Earth. The umbra — the dark inner cone — has not yet touched the surface.',
    notes: 'Across the penumbra path, the Sun looks bitten. Coverage grows toward the central line.',
    moonAngle: Math.PI * 0.92, moonOffsetY: 0.08, cameraPos: [5, 5, 14], showCones: true, coverage: 0.55,
  },
  {
    title: 'Totality',
    description: 'Sun, Moon, Earth align exactly. The umbra\'s apex meets Earth\'s surface — for everyone in that ~150 km strip, the Sun is gone.',
    notes: 'Path of totality: ~150 km wide. Sweeps east at ~1700 km/h. Maximum totality at any point: 7 min 32 s.',
    moonAngle: Math.PI, moonOffsetY: 0, cameraPos: [6, 3, 10], showCones: true, coverage: 1.0,
  },
  {
    title: 'Shadow Path',
    description: 'Earth\'s rotation carries observers through the umbra. The corona — the Sun\'s million-degree outer atmosphere — becomes visible to the naked eye.',
    notes: 'The umbra is the only natural setting where the corona can be seen without instruments.',
    moonAngle: Math.PI, moonOffsetY: 0, cameraPos: [11, 1.5, 3], showCones: true, coverage: 1.0,
  },
];

interface LunarStep {
  title: string;
  description: string;
  notes: string;
  moonAngle: number;       // 0 = directly opposite Sun (deep inside umbra), increasing = receding
  moonOffsetY: number;
  cameraPos: [number, number, number];
  showCones: boolean;
  moonTint: string;
  emissive: string;
  emissiveIntensity: number;
  coverage: number;        // 0..1 — fraction of Moon inside umbra
}

const LUNAR_STEPS: LunarStep[] = [
  {
    title: 'Configuration',
    description: 'A Full Moon — Earth sits between Sun and Moon. Earth\'s umbra (the cone of total shadow) reaches ~1.4 million km into space.',
    notes: 'Most Full Moons miss the umbra: the Moon\'s 5° inclination usually carries it above or below.',
    moonAngle: Math.PI * 0.55, moonOffsetY: 1.0, cameraPos: [0, 11, 22], showCones: false,
    moonTint: '#C0C0C0', emissive: '#000000', emissiveIntensity: 0, coverage: 0,
  },
  {
    title: 'Penumbra Entry',
    description: 'The Moon crosses Earth\'s ecliptic node and slides into the outer shadow.',
    notes: 'Penumbral phase: surface dims by 30–50%. Subtle gradient — most casual observers don\'t notice.',
    moonAngle: Math.PI * 0.30, moonOffsetY: 0.25, cameraPos: [3, 8, 16], showCones: true,
    moonTint: '#a89a8a', emissive: '#1a1410', emissiveIntensity: 0.25, coverage: 0,
  },
  {
    title: 'Umbral Entry',
    description: 'A dark bite appears — the Moon\'s leading edge has entered the umbra. Direct sunlight is now blocked from that part of the surface.',
    notes: 'Partial umbral phase. The shadow boundary is sharp because Earth itself is the occulter.',
    moonAngle: Math.PI * 0.18, moonOffsetY: 0.06, cameraPos: [3, 5, 11], showCones: true,
    moonTint: '#a86840', emissive: '#5a200a', emissiveIntensity: 0.55, coverage: 0.45,
  },
  {
    title: 'Totality (Blood Moon)',
    description: 'The Moon is fully inside Earth\'s umbra — yet still visible. Sunlight refracted through Earth\'s atmosphere is bent inward and reddened by Rayleigh scattering, painting the Moon copper.',
    notes: 'Totality lasts up to 1h 47m. The Moon\'s exact shade depends on Earth\'s atmosphere — volcanic ash, dust, and humidity all tint the result.',
    moonAngle: 0, moonOffsetY: 0, cameraPos: [5, 3, 8], showCones: true,
    moonTint: '#d8401c', emissive: '#a82208', emissiveIntensity: 1.4, coverage: 1.0,
  },
  {
    title: 'Recession',
    description: 'The Moon exits the umbra on the far side. Brightness returns, the bite recedes, the eclipse ends.',
    notes: 'The whole event — first contact to last — typically spans 3 to 4 hours.',
    moonAngle: -Math.PI * 0.18, moonOffsetY: 0.06, cameraPos: [-2, 4, 11], showCones: true,
    moonTint: '#b88060', emissive: '#3a1208', emissiveIntensity: 0.4, coverage: 0.4,
  },
];

// ── Solar eclipse scene ────────────────────────────────────────────────
const SolarEclipseScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: { stepIndex: number; isPlaying: boolean; progress: number; onProgressChange: (p: number) => void; showLabels: boolean }) => {
  const step = SOLAR_STEPS[stepIndex];

  useFrame((_, delta) => {
    if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18));
  });

  // Moon position: orbits Earth, with tilt offset to model the 5° inclination
  const moonX = SOLAR_EARTH_POS[0] + Math.cos(step.moonAngle) * SOLAR_MOON_ORBIT_R;
  const moonY = step.moonOffsetY;
  const moonZ = Math.sin(step.moonAngle) * SOLAR_MOON_ORBIT_R;
  const moonPos: [number, number, number] = [moonX, moonY, moonZ];

  // Direction the moon's shadow extends — away from the sun
  const sunVec = new THREE.Vector3(...SUN_POS);
  const moonVec = new THREE.Vector3(...moonPos);
  const shadowDir = new THREE.Vector3().subVectors(moonVec, sunVec).normalize();
  const umbraApex: [number, number, number] = moonVec.clone().addScaledVector(shadowDir, MOON_UMBRA_LENGTH).toArray() as [number, number, number];

  return (
    <>
      <SunlitLighting />
      <SunBody />
      <RotatingEarth position={SOLAR_EARTH_POS} size={SOLAR_EARTH_RADIUS} />
      {/* Moon: slight emissive so it stays readable against the bright Sun even when its dark side faces the camera */}
      <LabeledMoon position={moonPos} size={SOLAR_MOON_RADIUS} tint="#d4d4d4" emissive="#1a1a1a" emissiveIntensity={0.18} />

      {/* Moon orbit ring around Earth */}
      <group position={SOLAR_EARTH_POS}>
        <OrbitRing center={[0, 0, 0]} radius={SOLAR_MOON_ORBIT_R} opacity={0.1} />
      </group>

      {/* Sun-Earth axis */}
      <SunEarthAxis from={SUN_POS} to={SOLAR_EARTH_POS} opacity={0.12} />

      {/* Shadow cones — only when relevant */}
      {step.showCones && (
        <>
          <ShadowCone baseAt={moonPos} apexAt={umbraApex} baseRadius={SOLAR_MOON_RADIUS * 0.95} variant="umbra" />
          <ShadowCone baseAt={moonPos} apexAt={umbraApex} baseRadius={MOON_PENUMBRA_BASE_R} variant="penumbra" />
        </>
      )}

      {/* Totality patch on Earth's surface */}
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

// ── Lunar eclipse scene ────────────────────────────────────────────────
const LunarEclipseScene = ({ stepIndex, isPlaying, progress, onProgressChange, showLabels }: { stepIndex: number; isPlaying: boolean; progress: number; onProgressChange: (p: number) => void; showLabels: boolean }) => {
  const step = LUNAR_STEPS[stepIndex];

  useFrame((_, delta) => {
    if (isPlaying) onProgressChange(Math.min(1, progress + delta * 0.18));
  });

  // Moon orbits Earth; angle 0 = directly opposite the Sun (along +X), so deepest into umbra.
  const moonX = LUNAR_EARTH_POS[0] + Math.cos(step.moonAngle) * LUNAR_MOON_ORBIT_R;
  const moonY = step.moonOffsetY;
  const moonZ = Math.sin(step.moonAngle) * LUNAR_MOON_ORBIT_R;
  const moonPos: [number, number, number] = [moonX, moonY, moonZ];

  // Earth's umbra: base at Earth, apex at +X
  const umbraApex: [number, number, number] = [LUNAR_EARTH_POS[0] + EARTH_UMBRA_LENGTH, 0, 0];

  return (
    <>
      <SunlitLighting />
      <SunBody />
      <RotatingEarth position={LUNAR_EARTH_POS} size={LUNAR_EARTH_RADIUS} />
      <LabeledMoon
        position={moonPos}
        size={LUNAR_MOON_RADIUS}
        tint={step.moonTint}
        emissive={step.emissive}
        emissiveIntensity={step.emissiveIntensity}
      />

      {/* Moon orbit ring around Earth */}
      <group position={LUNAR_EARTH_POS}>
        <OrbitRing center={[0, 0, 0]} radius={LUNAR_MOON_ORBIT_R} opacity={0.1} />
      </group>

      {/* Sun-Earth axis (extends through the umbra) */}
      <SunEarthAxis from={SUN_POS} to={[LUNAR_EARTH_POS[0] + EARTH_UMBRA_LENGTH, 0, 0]} opacity={0.12} />

      {/* Earth's shadow cones */}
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
          <Label
            text="Moon"
            position={[moonX, moonY + 1, moonZ]}
            color={step.coverage > 0.5 ? '#DC143C' : '#C0C0C0'}
          />
          {step.showCones && (
            <Label text="Umbra" position={[LUNAR_EARTH_POS[0] + EARTH_UMBRA_LENGTH * 0.55, -1.2, 0]} color="#a08070" />
          )}
        </>
      )}

      <Stars radius={120} depth={50} count={3000} factor={4} fade />
      <OrbitControls enablePan minDistance={5} maxDistance={45} target={LUNAR_EARTH_POS} />
      <ManualCamera target={step.cameraPos} />
    </>
  );
};

// Smoothly slides the camera toward `target` whenever it changes.
const ManualCamera = ({ target }: { target: [number, number, number] }) => {
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);
  useFrame(({ camera }) => {
    camera.position.lerp(targetVec, 0.04);
  });
  return null;
};

// ── Eclipse meta cards (selection screen) ─────────────────────────────
const eclipseMeta = [
  {
    id: 'solar',
    title: 'Solar Eclipse',
    subtitle: 'Surya Grahan',
    description: 'The Moon passes between Sun and Earth. Its shadow cone touches Earth in a narrow band — totality.',
    icon: SunIcon,
    color: '#FFD700',
    gradient: 'from-yellow-500/20 to-orange-500/10',
    borderColor: 'border-yellow-500/30',
    steps: SOLAR_STEPS,
  },
  {
    id: 'lunar',
    title: 'Lunar Eclipse',
    subtitle: 'Chandra Grahan',
    description: 'Earth passes between Sun and Moon. The Moon enters Earth\'s umbra and turns copper-red.',
    icon: MoonIcon,
    color: '#DC143C',
    gradient: 'from-red-500/20 to-purple-500/10',
    borderColor: 'border-red-500/30',
    steps: LUNAR_STEPS,
  },
];

// ── Page ──────────────────────────────────────────────────────────────
export const VisualizerPage = () => {
  const [selectedEclipse, setSelectedEclipse] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showLabels, setShowLabels] = useState(true);

  const activeData = eclipseMeta.find((e) => e.id === selectedEclipse);
  const totalSteps = activeData?.steps.length ?? 0;
  const currentStepData = activeData?.steps[currentStep];
  const coverage = currentStepData?.coverage ?? 0;

  const goNext = () => {
    if (currentStep < totalSteps - 1) { setCurrentStep((s) => s + 1); setProgress(0); }
  };
  const goPrev = () => {
    if (currentStep > 0) { setCurrentStep((s) => s - 1); setProgress(0); }
  };

  const ctrlBtn = 'p-2 rounded-full border bg-[var(--bg-card)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:border-[color-mix(in_srgb,var(--accent-gold)_40%,transparent)] transition-colors';

  return (
    <div className="relative w-full h-full min-h-screen overflow-y-auto page-shell px-4 md:px-6" style={{ position: 'relative', zIndex: 2 }}>
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {!selectedEclipse ? (
            <motion.div
              key="cards"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <header className="mb-8 pb-4 border-b border-[var(--border-default)]">
                <h1 className="font-display text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight">Visualizer</h1>
                <p className="text-[var(--text-secondary)] text-sm mt-1">Step-by-step explorations of celestial phenomena</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
                {eclipseMeta.map((eclipse) => (
                  <button
                    key={eclipse.id}
                    onClick={() => { setSelectedEclipse(eclipse.id); setCurrentStep(0); setIsPlaying(false); setProgress(0); }}
                    className="text-left p-5 rounded-lg border transition-all duration-200 hover:border-[color-mix(in_srgb,var(--accent-gold)_40%,transparent)] hover:shadow-[var(--shadow-md)]"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-md border border-[var(--border-default)]" style={{ backgroundColor: `color-mix(in srgb, ${eclipse.color} 12%, transparent)` }}>
                        <eclipse.icon className="w-5 h-5" style={{ color: eclipse.color }} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display text-lg text-[var(--text-primary)] tracking-tight mb-0.5">{eclipse.title}</h3>
                        <p className="text-sm text-[var(--text-secondary)] mb-2 italic">{eclipse.subtitle}</p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{eclipse.description}</p>
                      </div>
                      <Eye className="w-4 h-4 text-[var(--accent-gold)] mt-1" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="viewer"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <button
                onClick={() => { setSelectedEclipse(null); setCurrentStep(0); setIsPlaying(false); setProgress(0); }}
                className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent-gold)] transition-colors mb-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-xs tracking-widest uppercase font-display">Back</span>
              </button>

              <div className="flex items-center justify-between mb-2 pb-3 border-b border-[var(--border-default)]">
                <div>
                  <h2 className="font-display text-xl md:text-2xl text-[var(--text-primary)] tracking-tight">{activeData?.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)] italic">{activeData?.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowLabels((v) => !v)}
                    className="px-3 py-2 rounded-full border text-xs font-display tracking-widest uppercase transition-colors"
                    style={
                      showLabels
                        ? { backgroundColor: 'color-mix(in srgb, var(--accent-gold) 15%, transparent)', borderColor: 'color-mix(in srgb, var(--accent-gold) 35%, transparent)', color: 'var(--accent-gold)' }
                        : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }
                    }
                  >
                    Labels
                  </button>
                  <button onClick={() => setIsPlaying(!isPlaying)} className={ctrlBtn} aria-label={isPlaying ? 'Pause' : 'Play'}>
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button onClick={() => { setIsPlaying(false); setProgress(0); }} className={ctrlBtn} aria-label="Reset">
                    <RotateCcw size={16} />
                  </button>
                </div>
              </div>

              <div className="w-full h-[60vh] rounded-lg overflow-hidden border border-[var(--border-default)] relative" style={{ backgroundColor: '#04030a', boxShadow: 'var(--shadow-card)' }}>
                <Canvas
                  shadows
                  gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
                  onCreated={({ gl }) => gl.setClearAlpha(0)}
                  camera={{ position: [0, 11, 22], fov: 50 }}
                >
                  <Suspense fallback={null}>
                    {selectedEclipse === 'solar' && (
                      <SolarEclipseScene stepIndex={currentStep} isPlaying={isPlaying} progress={progress} onProgressChange={setProgress} showLabels={showLabels} />
                    )}
                    {selectedEclipse === 'lunar' && (
                      <LunarEclipseScene stepIndex={currentStep} isPlaying={isPlaying} progress={progress} onProgressChange={setProgress} showLabels={showLabels} />
                    )}
                  </Suspense>
                </Canvas>

                {/* Coverage / magnitude overlay */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-gold/70 font-display">
                    {selectedEclipse === 'solar' ? 'Sun obscured' : 'Moon in umbra'}
                  </span>
                  <div className="w-32 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      animate={{ width: `${Math.round(coverage * 100)}%` }}
                      transition={{ duration: 0.6 }}
                      style={{ background: selectedEclipse === 'solar' ? 'linear-gradient(90deg, #FFD700, #FF6800)' : 'linear-gradient(90deg, #6a3030, #DC143C)' }}
                    />
                  </div>
                  <span className="text-[10px] font-data text-secondary">{Math.round(coverage * 100)}%</span>
                </div>

                {/* Step counter */}
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/50 border border-white/10 backdrop-blur-md pointer-events-none">
                  <span className="text-[10px] font-data tracking-widest uppercase text-secondary">
                    Step {currentStep + 1} / {totalSteps}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={goPrev}
                  disabled={currentStep === 0}
                  className={`${ctrlBtn} disabled:opacity-30 disabled:cursor-not-allowed`}
                  aria-label="Previous step"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex-1 flex items-center gap-3">
                  {activeData?.steps.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => { setCurrentStep(i); setProgress(0); }}
                      className="flex-1 flex flex-col items-center gap-1 group"
                    >
                      <div
                        className="w-full h-1 rounded-full transition-all duration-300"
                        style={{
                          backgroundColor:
                            i === currentStep
                              ? 'var(--accent-gold)'
                              : i < currentStep
                              ? 'color-mix(in srgb, var(--accent-gold) 40%, transparent)'
                              : 'var(--border-default)',
                        }}
                      />
                      <span
                        className="text-[10px] tracking-wider uppercase transition-colors font-display"
                        style={{ color: i === currentStep ? 'var(--accent-gold)' : 'var(--text-tertiary)' }}
                      >
                        {s.title}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={goNext}
                  disabled={currentStep === totalSteps - 1}
                  className={`${ctrlBtn} disabled:opacity-30 disabled:cursor-not-allowed`}
                  aria-label="Next step"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <section
                className="p-4 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
              >
                <h3 className="font-display text-sm text-[var(--text-primary)] tracking-tight mb-1.5">{currentStepData?.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3">{currentStepData?.description}</p>
                <div className="flex items-start gap-2 pt-3 border-t border-[var(--border-hairline)]">
                  <Info size={12} className="text-[var(--accent-gold)] mt-0.5 shrink-0" />
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic">{currentStepData?.notes}</p>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default VisualizerPage;
