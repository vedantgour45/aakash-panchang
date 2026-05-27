import { Suspense, useMemo, useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { Sun } from './Sun';
import { Planet } from './Planet';
import { AsteroidBelt } from './AsteroidBelt';
import { SceneCamera } from './SceneCamera';
import { ZoomController } from './ZoomController';
import { PLANETS } from '../../data/planets';
import { PostProcessing } from './PostProcessing';
import { InteractiveStars } from './InteractiveStars';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { SpaceDust } from './SpaceDust';
import { CinematicLandingCamera } from './CinematicLandingCamera';
import { ParallaxLayer } from './ParallaxLayer';

const ControlsWrapper = ({ enabled }: { enabled: boolean }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const selectedPlanet = useSolarSystemStore(s => s.selectedPlanet);

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enabled={enabled}
        enablePan={!selectedPlanet}
        enableZoom={false}
        enableRotate={!selectedPlanet}
        minDistance={15}
        maxDistance={900}
        enableDamping={true}
        dampingFactor={0.05}
        rotateSpeed={0.6}
        panSpeed={0.8}
        makeDefault
      />
      <ZoomController controlsRef={controlsRef} />
    </>
  );
};

export const SolarSystemScene = () => {
  const planets = useMemo(() => PLANETS.filter(p => p.name !== 'sun' && p.name !== 'moon'), []);
  const [controlsEnabled, setControlsEnabled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: Event) => e.stopPropagation();
    el.addEventListener('contextmenu', handler, true);
    return () => el.removeEventListener('contextmenu', handler, true);
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          outputColorSpace: THREE.SRGBColorSpace,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl, scene }) => {
          gl.setClearAlpha(0);
          scene.fog = new THREE.FogExp2(0x04030a, 0.0006);
        }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 120, 300]} fov={50} near={0.1} far={5000} />
          
          {/* Cinematic landing animation — plays once on mount */}
          <CinematicLandingCamera onComplete={() => setControlsEnabled(true)} />

          <SceneCamera />

          {/* Deep space ambient — nearly zero, sun provides all real light */}
          <ambientLight intensity={0.03} color="#1a1a2e" />

          {/* Subtle blue fill from behind for rim lighting on planets */}
          <directionalLight position={[-200, 50, -150]} intensity={0.06} color="#1a2a5c" />

          {/* Warm fill from below for subtle bounce light */}
          <pointLight position={[0, -80, 100]} intensity={0.1} color="#2a1a0a" distance={400} decay={2} />

          <ControlsWrapper enabled={controlsEnabled} />

          {/* Sun with plasma shader */}
          <Sun />

          {/* Planets with realistic materials */}
          {planets.map((planet) => (
            <Planet key={planet.name} data={planet} />
          ))}

          {/* Asteroid belt between Mars and Jupiter */}
          <AsteroidBelt />

          {/* Background depth layers sway gently with the mouse (parallax).
              Camera is untouched, so OrbitControls rotation/zoom are unaffected. */}
          <ParallaxLayer strength={1}>
            {/* Floating space dust particles for depth */}
            <SpaceDust count={800} />

            {/* Layered star field with mouse interaction */}
            <InteractiveStars radius={300} depth={80} count={1000} factor={4} />
          </ParallaxLayer>

          {/* Milky Way Background Image */}
          <Environment background files="/textures/stars-milky-way.jpg" />

          {/* Cinematic post-processing */}
          <PostProcessing />
        </Suspense>
      </Canvas>
    </div>
  );
};
