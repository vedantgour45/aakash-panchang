import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html, useTexture } from '@react-three/drei';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';

// Orbital parameters
const MOON_ORBIT_RADIUS = 5;     // units from Earth centre
const MOON_SIZE        = 0.55;   // radius of the moon sphere
const MOON_ORBIT_SPEED = 0.035;  // much slower — visually realistic
const MOON_SELF_SPIN   = 0.001;  // tidally locked — very slow self-rotation

// Colours
const GLOW_COLOR   = '#c8d6e5';  // pale steel-blue
const EMISSIVE_COL = '#8899aa';

export const Moon = () => {
  const orbitRef = useRef<THREE.Group>(null);
  const meshRef  = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);

  const triggerFlyTo     = useSolarSystemStore(s => s.triggerFlyTo);
  const setHoveredPlanet = useSolarSystemStore(s => s.setHoveredPlanet);
  const selectedPlanet   = useSolarSystemStore(s => s.selectedPlanet);

  // Random start angle so the Moon isn't always at the same spot on load
  const [initAngle]  = useState(() => Math.random() * Math.PI * 2);

  const moonTexture  = useTexture('/textures/moon.jpg');
  const glowCol      = useMemo(() => new THREE.Color(GLOW_COLOR),   []);
  const emissiveCol  = useMemo(() => new THREE.Color(EMISSIVE_COL), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Orbit around Earth
    if (orbitRef.current) {
      orbitRef.current.rotation.y = initAngle + t * MOON_ORBIT_SPEED;
    }

    // Self-rotate
    if (meshRef.current) {
      meshRef.current.rotation.y += MOON_SELF_SPIN;

      // Soft glow on hover
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      if (isHovered) {
        mat.emissive.lerp(glowCol, 0.1);
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.55, 0.1);
      } else {
        mat.emissive.lerp(emissiveCol, 0.1);
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.12, 0.1);
      }
    }
  });

  // Orbit-ring radii
  const innerR = MOON_ORBIT_RADIUS - 0.08;
  const outerR = MOON_ORBIT_RADIUS + 0.08;

  return (
    <group ref={orbitRef}>
      {/* ── Lunar orbital ring ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={2}>
        <ringGeometry args={[innerR, outerR, 128]} />
        <meshBasicMaterial
          color={GLOW_COLOR}
          opacity={isHovered ? 0.45 : 0.22}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ── Moon sphere ── */}
      <mesh
        ref={meshRef}
        name="moon"
        position={[MOON_ORBIT_RADIUS, 0, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setIsHovered(true); setHoveredPlanet('moon'); }}
        onPointerOut={() => { setIsHovered(false); setHoveredPlanet(null); }}
        onClick={(e) => { e.stopPropagation(); triggerFlyTo('moon'); }}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[MOON_SIZE, 32, 32]} />
        <meshStandardMaterial
          map={moonTexture}
          color="#ffffff"
          emissive={EMISSIVE_COL}
          emissiveIntensity={0.12}
          roughness={0.92}
          metalness={0.02}
        />

        {/* Label — hidden when any planet detail card is open */}
        {selectedPlanet === null && (
          <Html
            position={[0, -MOON_SIZE - 1.6, 0]}
            center
            distanceFactor={32}
          >
            <div className="pointer-events-none select-none flex flex-col items-center gap-0.5">
              <span
                className="font-dev-heading text-lg tracking-wide opacity-90"
                style={{ color: GLOW_COLOR, textShadow: `0 0 5px ${GLOW_COLOR}99` }}
              >
                चंद्रमा
              </span>
              <div
                className="px-3 py-1 rounded-full text-base whitespace-nowrap backdrop-blur-lg shadow-xl border transition-all duration-300 font-display tracking-widest"
                style={{
                  backgroundColor: `${GLOW_COLOR}${isHovered ? '22' : '10'}`,
                  borderColor:     `${GLOW_COLOR}${isHovered ? '88' : '38'}`,
                  color:            isHovered ? '#ffffff' : GLOW_COLOR,
                  boxShadow:        isHovered
                    ? `0 0 16px ${GLOW_COLOR}aa`
                    : `0 0 8px ${GLOW_COLOR}33`,
                }}
              >
                Moon
              </div>
            </div>
          </Html>
        )}
      </mesh>
    </group>
  );
};
