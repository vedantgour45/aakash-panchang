import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';

export const ISSTracker = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const selectedPlanet = useSolarSystemStore(s => s.selectedPlanet);

  // ISS orbits roughly 400km above Earth.
  // In our scene, Earth size is 1.3, so we set distance slightly larger.
  const distance = 1.6;

  useFrame(({ clock }) => {
    // Fast orbit for dramatic effect
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = clock.getElapsedTime() * 0.8;
      orbitGroupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.2) * 0.5;
    }
    
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.05;
    }
  });

  return (
    <group ref={orbitGroupRef}>
      <mesh ref={meshRef} position={[distance, 0, 0]}>
        {/* Simple geometric representation of ISS */}
        <boxGeometry args={[0.08, 0.02, 0.04]} />
        <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.2} />
        
        {/* Blinking light */}
        <pointLight color="#f00" intensity={0.5} distance={1} decay={2} />
        
        {/* Minimal label on hover — hidden when planet card is open */}
        {selectedPlanet === null && (
          <Html distanceFactor={10} position={[0, -0.1, 0]} center zIndexRange={[10, 0]}>
            <div className="text-[6px] tracking-widest text-[#a8c0d8] font-data bg-black/40 px-1 rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap">
              ISS
            </div>
          </Html>
        )}
      </mesh>
    </group>
  );
};
