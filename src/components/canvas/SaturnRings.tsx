import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

interface SaturnRingsProps {
  position: [number, number, number];
}

export const SaturnRings = ({ position }: SaturnRingsProps) => {
  const ringTexture = useTexture('/textures/saturn-ring.png');
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = 0.3 + Math.sin(clock.elapsedTime * 0.05) * 0.02;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={[Math.PI * 0.45, 0, 0.3]}>
      <ringGeometry args={[3.8, 7.0, 128]} />
      <meshBasicMaterial
        map={ringTexture}
        color="#eaddcf"
        transparent
        opacity={0.85}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
};
