import { useMemo } from 'react';
import * as THREE from 'three';

interface ShadowConeProps {
  /** World-space position where the cone's circular base sits (the body casting shadow). */
  baseAt: [number, number, number];
  /** World-space position where the cone collapses to its point (the apex of the shadow). */
  apexAt: [number, number, number];
  /** Radius of the body casting the shadow. */
  baseRadius: number;
  variant?: 'umbra' | 'penumbra';
  visible?: boolean;
}

/**
 * Renders a shadow cone (umbra or penumbra) anchored at `baseAt` and converging at `apexAt`.
 *
 * Geometry detail: three.js's coneGeometry has its apex at +Y (height/2) and base at -Y (-height/2).
 * We compute the unit vector from base→apex, build a quaternion that rotates +Y onto that vector,
 * and place the cone's centroid (geometric midpoint) at the midpoint of the segment.
 */
export const ShadowCone = ({ baseAt, apexAt, baseRadius, variant = 'umbra', visible = true }: ShadowConeProps) => {
  const { position, quaternion, length } = useMemo(() => {
    const base = new THREE.Vector3(...baseAt);
    const apex = new THREE.Vector3(...apexAt);
    const dir = new THREE.Vector3().subVectors(apex, base);
    const len = dir.length();
    const center = new THREE.Vector3().addVectors(base, apex).multiplyScalar(0.5);
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    return { position: center.toArray() as [number, number, number], quaternion: q, length: len };
  }, [baseAt, apexAt]);

  if (!visible || length < 0.01) return null;

  const color = variant === 'umbra' ? '#000000' : '#1a0a00';
  const opacity = variant === 'umbra' ? 0.55 : 0.16;

  return (
    <mesh position={position} quaternion={quaternion}>
      <coneGeometry args={[baseRadius, length, 48, 1, true]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
};
