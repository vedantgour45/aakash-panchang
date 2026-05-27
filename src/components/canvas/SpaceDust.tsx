import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function generateSpaceDust(count: number) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const opacities = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 20 + Math.random() * 300;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    sizes[i] = Math.random() * 1.5 + 0.3;
    opacities[i] = Math.random() * 0.4 + 0.1;
  }

  return { positions, sizes, opacities, count };
}

interface SpaceDustProps {
  count?: number;
}

export const SpaceDust = ({ count = 800 }: SpaceDustProps) => {
  const dustRef = useRef<THREE.Points>(null);
  // Halve count on low-end devices to keep frame budget in check.
  const effectiveCount = useMemo(() => {
    if (typeof navigator === 'undefined') return count;
    const cores = (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency ?? 8;
    return cores <= 4 ? Math.floor(count / 2) : count;
  }, [count]);
  const dustData = useMemo(() => generateSpaceDust(effectiveCount), [effectiveCount]);

  // Throttle the per-frame mutation to every other frame — the visual drift
  // is too slow to perceive at 60Hz cadence and this halves array writes.
  const frameToggle = useRef(false);

  useFrame(({ clock }) => {
    if (!dustRef.current) return;
    frameToggle.current = !frameToggle.current;
    if (!frameToggle.current) return;
    const t = clock.elapsedTime;

    const positions = dustRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < dustData.count; i++) {
      const idx = i * 3;
      positions[idx + 1] += Math.sin(t * 0.3 + i * 0.5) * 0.003;
      positions[idx]     += Math.cos(t * 0.1 + i * 0.2) * 0.001;
    }
    dustRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={dustRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dustData.positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[dustData.sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.2}
        color="#c8a84b"
        transparent
        opacity={0.15}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
};
