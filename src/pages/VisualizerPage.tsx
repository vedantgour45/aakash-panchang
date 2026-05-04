import { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { TextureLoader } from 'three';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Play, Pause, RotateCcw, ArrowLeft, Sun, Moon, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const useTexture = (path: string) => {
  return useLoader(TextureLoader, path);
};

const SunBody = ({ size = 3 }: { size?: number }) => {
  const texture = useTexture('/textures/sun.jpg');
  return (
    <mesh>
      <sphereGeometry args={[size, 64, 64]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
};

const SunGlow = ({ size = 3 }: { size?: number }) => {
  const glowRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (glowRef.current) {
      const s = 1 + 0.03 * Math.sin(clock.getElapsedTime() * 1.5);
      glowRef.current.scale.set(s, s, s);
    }
  });
  return (
    <mesh ref={glowRef}>
      <sphereGeometry args={[size * 1.15, 32, 32]} />
      <meshBasicMaterial color="#FFA500" transparent opacity={0.12} side={THREE.BackSide} />
    </mesh>
  );
};

const EarthBody = ({ position, size = 1.2 }: { position: [number, number, number]; size?: number }) => {
  const texture = useTexture('/textures/earth.jpg');
  return (
    <mesh position={position} castShadow receiveShadow>
      <sphereGeometry args={[size, 64, 64]} />
      <meshStandardMaterial map={texture} roughness={0.7} metalness={0.1} />
    </mesh>
  );
};

const MoonBody = ({ position, size = 0.4 }: { position: [number, number, number]; size?: number }) => {
  const texture = useTexture('/textures/moon.jpg');
  return (
    <mesh position={position} castShadow receiveShadow>
      <sphereGeometry args={[size, 64, 64]} />
      <meshStandardMaterial map={texture} roughness={0.9} metalness={0.05} />
    </mesh>
  );
};

const ShadowPlane = ({ position, size = 2, opacity = 0.3 }: { position: [number, number, number]; size?: number; opacity?: number }) => {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[size, 32]} />
      <meshBasicMaterial color="#000000" transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

const OrbitRing = ({ radius, color = '#ffffff', opacity = 0.15 }: { radius: number; color?: string; opacity?: number }) => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - 0.02, radius + 0.02, 128]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

const Label = ({ text, position, color = '#ffffff' }: { text: string; position: [number, number, number]; color?: string }) => (
  <Html position={position} center distanceFactor={15}>
    <div className="pointer-events-none select-none">
      <span className="px-3 py-1 rounded-full text-xs font-display tracking-widest uppercase backdrop-blur-lg border"
        style={{ color, backgroundColor: `${color}15`, borderColor: `${color}30`, textShadow: `0 0 8px ${color}80` }}>
        {text}
      </span>
    </div>
  </Html>
);

const solarEclipseSteps = [
  {
    title: 'Overview',
    description: 'The Sun, Earth, and Moon in their natural positions. The Moon orbits Earth while both orbit the Sun.',
    moonAngle: 0,
    moonDist: 5,
    showShadow: false,
    showOrbit: true,
    cameraPos: [0, 8, 18] as [number, number, number],
  },
  {
    title: 'Moon Approaches Alignment',
    description: 'The Moon begins to move between the Sun and Earth. Watch how the orbital path brings them into alignment.',
    moonAngle: Math.PI * 0.35,
    moonDist: 5,
    showShadow: false,
    showOrbit: true,
    cameraPos: [2, 6, 14] as [number, number, number],
  },
  {
    title: 'Partial Eclipse',
    description: 'The Moon partially blocks the Sun\'s light. A shadow begins to form on Earth\'s surface.',
    moonAngle: Math.PI * 0.48,
    moonDist: 5,
    showShadow: true,
    showOrbit: true,
    cameraPos: [4, 4, 10] as [number, number, number],
  },
  {
    title: 'Total Solar Eclipse',
    description: 'The Moon completely blocks the Sun. The umbra (dark shadow) falls on a small region of Earth, creating totality.',
    moonAngle: Math.PI * 0.5,
    moonDist: 5,
    showShadow: true,
    showOrbit: true,
    cameraPos: [5, 3, 8] as [number, number, number],
  },
  {
    title: 'Shadow on Earth',
    description: 'The Moon\'s shadow (umbra and penumbra) sweeps across Earth\'s surface at ~1,700 km/h. Only those in the path of totality see a complete eclipse.',
    moonAngle: Math.PI * 0.5,
    moonDist: 5,
    showShadow: true,
    showOrbit: false,
    cameraPos: [8, 2, 5] as [number, number, number],
  },
];

const lunarEclipseSteps = [
  {
    title: 'Overview',
    description: 'The Sun, Earth, and Moon in their natural positions. Earth casts a long shadow opposite the Sun.',
    moonAngle: 0,
    moonDist: 5,
    showShadow: false,
    showOrbit: true,
    cameraPos: [0, 8, 18] as [number, number, number],
  },
  {
    title: 'Moon Approaches Shadow',
    description: 'The Moon moves toward Earth\'s shadow cone (umbra). The penumbra (partial shadow) surrounds the umbra.',
    moonAngle: Math.PI * 0.35,
    moonDist: 5,
    showShadow: false,
    showOrbit: true,
    cameraPos: [2, 6, 14] as [number, number, number],
  },
  {
    title: 'Penumbral Eclipse',
    description: 'The Moon enters Earth\'s penumbra. The dimming is subtle but detectable.',
    moonAngle: Math.PI * 0.45,
    moonDist: 5,
    showShadow: true,
    showOrbit: true,
    cameraPos: [4, 4, 10] as [number, number, number],
  },
  {
    title: 'Total Lunar Eclipse',
    description: 'The Moon is fully within Earth\'s umbra. Sunlight refracted through Earth\'s atmosphere gives the Moon a reddish glow — the "Blood Moon".',
    moonAngle: Math.PI * 0.5,
    moonDist: 5,
    showShadow: true,
    showOrbit: true,
    cameraPos: [5, 3, 8] as [number, number, number],
  },
  {
    title: 'Blood Moon',
    description: 'Earth\'s atmosphere scatters blue light and bends red light toward the Moon. This Rayleigh scattering creates the iconic copper-red color visible from anywhere on Earth\'s night side.',
    moonAngle: Math.PI * 0.5,
    moonDist: 5,
    showShadow: true,
    showOrbit: false,
    cameraPos: [8, 2, 5] as [number, number, number],
  },
];

const SolarEclipseScene = ({ step, isPlaying, progress, onProgressChange }: { step: number; isPlaying: boolean; progress: number; onProgressChange: (p: number) => void }) => {
  const currentStep = solarEclipseSteps[step];
  const moonRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (isPlaying) {
      const newProgress = Math.min(1, progress + delta * 0.15);
      onProgressChange(newProgress);
    }
  });

  const moonAngle = currentStep.moonAngle;
  const moonX = -5 + Math.cos(moonAngle) * currentStep.moonDist;
  const moonZ = Math.sin(moonAngle) * currentStep.moonDist;
  const moonY = Math.sin(moonAngle * 2) * 0.2;

  const isEclipsing = Math.abs(moonX - (-5 + 5)) < 2;

  return (
    <>
      <ambientLight intensity={isEclipsing ? 0.03 : 0.08} />
      <directionalLight
        position={[-15, 0, 0]}
        intensity={2}
        color="#FFF5E0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      <SunBody size={3} />
      <SunGlow size={3} />

      <EarthBody position={[8, 0, 0]} size={1.5} />

      <group ref={moonRef} position={[moonX, moonY, moonZ]}>
        <MoonBody position={[0, 0, 0]} size={0.5} />
      </group>

      {currentStep.showOrbit && (
        <OrbitRing radius={currentStep.moonDist} color="#ffffff" opacity={0.1} />
      )}

      {currentStep.showShadow && isEclipsing && (
        <>
          <ShadowPlane position={[8, -1.55, 0]} size={0.8} opacity={0.5} />
          <ShadowPlane position={[8, -1.55, 0]} size={1.5} opacity={0.15} />
        </>
      )}

      <Label text="Sun" position={[-5, 4, 0]} color="#FFD700" />
      <Label text="Earth" position={[8, 2.5, 0]} color="#4A90D9" />
      <Label text="Moon" position={[moonX, moonY + 1.2, moonZ]} color="#C0C0C0" />

      <Stars radius={100} depth={50} count={3000} factor={4} fade />
      <OrbitControls enablePan={true} minDistance={8} maxDistance={35} />
    </>
  );
};

const LunarEclipseScene = ({ step, isPlaying, progress, onProgressChange }: { step: number; isPlaying: boolean; progress: number; onProgressChange: (p: number) => void }) => {
  const currentStep = lunarEclipseSteps[step];

  useFrame((_, delta) => {
    if (isPlaying) {
      const newProgress = Math.min(1, progress + delta * 0.15);
      onProgressChange(newProgress);
    }
  });

  const moonAngle = currentStep.moonAngle;
  const moonX = 8 + Math.cos(moonAngle) * currentStep.moonDist;
  const moonZ = Math.sin(moonAngle) * currentStep.moonDist;
  const moonY = Math.sin(moonAngle * 2) * 0.2;

  const isInShadow = Math.abs(moonX - 13) < 1.5 && Math.abs(moonZ) < 1.5;
  const moonColor = isInShadow ? '#8B0000' : '#C0C0C0';

  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight
        position={[-15, 0, 0]}
        intensity={2}
        color="#FFF5E0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      <SunBody size={3} />
      <SunGlow size={3} />

      <EarthBody position={[8, 0, 0]} size={1.5} />

      {currentStep.showShadow && (
        <>
          <mesh position={[13, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[1.2, 10, 32, 1, true]} />
            <meshBasicMaterial color="#1a0a00" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[13, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[2, 10, 32, 1, true]} />
            <meshBasicMaterial color="#2a1a10" transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </>
      )}

      <mesh position={[moonX, moonY, moonZ]} castShadow receiveShadow>
        <sphereGeometry args={[0.5, 64, 64]} />
        <meshStandardMaterial
          color={moonColor}
          roughness={0.9}
          metalness={0.05}
          emissive={isInShadow ? '#4a0000' : '#000000'}
          emissiveIntensity={isInShadow ? 0.2 : 0}
        />
      </mesh>

      {currentStep.showOrbit && (
        <OrbitRing radius={currentStep.moonDist} color="#ffffff" opacity={0.1} />
      )}

      <Label text="Sun" position={[-5, 4, 0]} color="#FFD700" />
      <Label text="Earth" position={[8, 2.5, 0]} color="#4A90D9" />
      <Label text="Moon" position={[moonX, moonY + 1.2, moonZ]} color={isInShadow ? '#DC143C' : '#C0C0C0'} />

      <Stars radius={100} depth={50} count={3000} factor={4} fade />
      <OrbitControls enablePan={true} minDistance={8} maxDistance={35} />
    </>
  );
};

const eclipseData = [
  {
    id: 'solar',
    title: 'Solar Eclipse',
    subtitle: 'Surya Grahan',
    description: 'The Moon passes between the Sun and Earth, casting a shadow on Earth and blocking the Sun partially or completely.',
    icon: Sun,
    color: '#FFD700',
    gradient: 'from-yellow-500/20 to-orange-500/10',
    borderColor: 'border-yellow-500/30',
    steps: solarEclipseSteps,
  },
  {
    id: 'lunar',
    title: 'Lunar Eclipse',
    subtitle: 'Chandra Grahan',
    description: 'Earth passes between the Sun and Moon, casting its shadow on the Moon and giving it a reddish hue.',
    icon: Moon,
    color: '#DC143C',
    gradient: 'from-red-500/20 to-purple-500/10',
    borderColor: 'border-red-500/30',
    steps: lunarEclipseSteps,
  },
];

export const VisualizerPage = () => {
  const [selectedEclipse, setSelectedEclipse] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const activeData = eclipseData.find(e => e.id === selectedEclipse);
  const totalSteps = activeData?.steps.length || 0;

  const goNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
      setProgress(0);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setProgress(0);
    }
  };

  return (
    <div className="relative w-full h-full min-h-screen overflow-y-auto pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {!selectedEclipse ? (
            <motion.div
              key="cards"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-12">
                <h1 className="font-display text-3xl md:text-5xl text-gold tracking-widest uppercase mb-2">Visualizer</h1>
                <p className="text-secondary text-base tracking-widest uppercase">Explore Celestial Phenomena</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                {eclipseData.map((eclipse) => (
                  <GlassPanel
                    key={eclipse.id}
                    className={`p-6 cursor-pointer transition-all duration-300 hover:scale-[1.02] border ${eclipse.borderColor} bg-gradient-to-br ${eclipse.gradient}`}
                    onClick={() => { setSelectedEclipse(eclipse.id); setCurrentStep(0); setIsPlaying(false); setProgress(0); }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-white/5">
                        <eclipse.icon className="w-6 h-6" style={{ color: eclipse.color }} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display text-xl text-primary tracking-wider mb-0.5">{eclipse.title}</h3>
                        <p className="text-sm text-secondary mb-3">{eclipse.subtitle}</p>
                        <p className="text-sm text-secondary/80 leading-relaxed">{eclipse.description}</p>
                      </div>
                      <Eye className="w-5 h-5 text-gold/60 mt-1" />
                    </div>
                  </GlassPanel>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="viewer"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <button
                onClick={() => { setSelectedEclipse(null); setCurrentStep(0); setIsPlaying(false); setProgress(0); }}
                className="flex items-center gap-2 text-secondary hover:text-gold transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm tracking-widest uppercase">Back to Visualizer</span>
              </button>

              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="font-display text-2xl text-gold tracking-wider">{activeData?.title}</h2>
                  <p className="text-sm text-secondary">{activeData?.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl text-secondary hover:text-gold hover:border-gold/40 transition-all"
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setProgress(0); }}
                    className="p-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl text-secondary hover:text-gold hover:border-gold/40 transition-all"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              </div>

              <div className="w-full h-[60vh] rounded-2xl overflow-hidden border border-white/10 bg-black/30 relative">
                <Canvas
                  shadows
                  gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
                  onCreated={({ gl }) => gl.setClearAlpha(0)}
                  camera={{ position: [0, 8, 18], fov: 50 }}
                >
                  <Suspense fallback={null}>
                    {selectedEclipse === 'solar' && (
                      <SolarEclipseScene step={currentStep} isPlaying={isPlaying} progress={progress} onProgressChange={setProgress} />
                    )}
                    {selectedEclipse === 'lunar' && (
                      <LunarEclipseScene step={currentStep} isPlaying={isPlaying} progress={progress} onProgressChange={setProgress} />
                    )}
                  </Suspense>
                </Canvas>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={goPrev}
                  disabled={currentStep === 0}
                  className="p-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl text-secondary hover:text-gold hover:border-gold/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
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
                      <div className={`w-full h-1 rounded-full transition-all duration-300 ${i === currentStep ? 'bg-gold' : i < currentStep ? 'bg-gold/40' : 'bg-white/10'}`} />
                      <span className={`text-[10px] tracking-wider uppercase transition-colors ${i === currentStep ? 'text-gold' : 'text-secondary/50'}`}>
                        {s.title}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={goNext}
                  disabled={currentStep === totalSteps - 1}
                  className="p-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl text-secondary hover:text-gold hover:border-gold/40 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <GlassPanel className="p-4">
                <p className="text-sm text-secondary/80 leading-relaxed">{activeData?.steps[currentStep]?.description}</p>
              </GlassPanel>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default VisualizerPage;
