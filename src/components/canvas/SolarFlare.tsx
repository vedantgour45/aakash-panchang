import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function generateFlareData(count: number) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 10.5 + Math.random() * 8;
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    sizes[i] = Math.random() * 2 + 0.5;
  }
  
  return { positions, sizes };
}

export const SolarFlare = () => {
  const flareRef = useRef<THREE.Points>(null);
  
  const flareData = useMemo(() => generateFlareData(60), []);
  
  useFrame(({ clock }) => {
    if (!flareRef.current) return;
    const t = clock.elapsedTime;
    
    const positions = flareRef.current.geometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const x = positions[idx];
      const y = positions[idx + 1];
      const z = positions[idx + 2];
      
      const dist = Math.sqrt(x * x + y * y + z * z);
      const speed = 0.5 + Math.sin(t + i) * 0.3;
      
      positions[idx] += (x / dist) * speed * Math.sin(t + i);
      positions[idx + 1] += (y / dist) * speed * Math.cos(t + i * 0.7);
      positions[idx + 2] += (z / dist) * speed * Math.sin(t * 0.8 + i * 0.5);
      
      const newDist = Math.sqrt(positions[idx] ** 2 + positions[idx + 1] ** 2 + positions[idx + 2] ** 2);
      if (newDist > 25) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[idx] = 10.5 * Math.sin(phi) * Math.cos(theta);
        positions[idx + 1] = 10.5 * Math.sin(phi) * Math.sin(theta);
        positions[idx + 2] = 10.5 * Math.cos(phi);
      }
    }
    flareRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  return (
    <points ref={flareRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[flareData.positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[flareData.sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        color="#ff8800"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};
