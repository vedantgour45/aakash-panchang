import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function generateAuroraData(count: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * 0.3;
    const r = 1.5 + Math.random() * 0.3;
    
    const x = r * Math.sin(phi + 1.2) * Math.cos(theta);
    const y = r * Math.cos(phi + 1.2);
    const z = r * Math.sin(phi + 1.2) * Math.sin(theta);
    
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    
    const green = Math.random() * 0.5 + 0.5;
    colors[i * 3] = 0.1;
    colors[i * 3 + 1] = green;
    colors[i * 3 + 2] = 0.3;
  }
  
  return { positions, colors };
}

interface AuroraEffectProps {
  earthPosition: [number, number, number];
  kpIndex?: number;
}

export const AuroraEffect = ({ earthPosition, kpIndex = 2 }: AuroraEffectProps) => {
  const auroraRef = useRef<THREE.Points>(null);
  
  const auroraData = useMemo(() => generateAuroraData(300), []);
  
  useFrame(({ clock }) => {
    if (!auroraRef.current) return;
    const t = clock.elapsedTime;
    
    const positions = auroraRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < auroraData.positions.length / 3; i++) {
      const idx = i * 3;
      positions[idx + 1] += Math.sin(t * 2 + i * 0.1) * 0.002 * kpIndex;
    }
    auroraRef.current.geometry.attributes.position.needsUpdate = true;
  });
  
  const intensity = Math.min(kpIndex / 9, 1);
  
  return (
    <group position={earthPosition}>
      <points ref={auroraRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[auroraData.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[auroraData.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          vertexColors
          transparent
          opacity={0.4 * intensity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
