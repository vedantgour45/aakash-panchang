import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function generateWindData(count: number) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 12 + Math.random() * 80;
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    sizes[i] = Math.random() * 1.5 + 0.3;
  }
  
  return { positions, sizes };
}

export const SolarWind = () => {
  const windRef = useRef<THREE.Points>(null);
  
  const windData = useMemo(() => generateWindData(500), []);
  
  useFrame(({ clock }) => {
    if (!windRef.current) return;
    const t = clock.elapsedTime;
    
    const positions = windRef.current.geometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const x = positions[idx];
      const y = positions[idx + 1];
      const z = positions[idx + 2];
      
      const dist = Math.sqrt(x * x + y * y + z * z);
      if (dist > 0) {
        const speed = 0.15 + Math.sin(t * 0.5 + i) * 0.05;
        positions[idx] += (x / dist) * speed;
        positions[idx + 1] += (y / dist) * speed;
        positions[idx + 2] += (z / dist) * speed;
        
        const newDist = Math.sqrt(positions[idx] ** 2 + positions[idx + 1] ** 2 + positions[idx + 2] ** 2);
        if (newDist > 100) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[idx] = 12 * Math.sin(phi) * Math.cos(theta);
          positions[idx + 1] = 12 * Math.sin(phi) * Math.sin(theta);
          positions[idx + 2] = 12 * Math.cos(phi);
        }
      }
    }
    windRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={windRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[windData.positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[windData.sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        color="#ffaa44"
        transparent
        opacity={0.3}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};
