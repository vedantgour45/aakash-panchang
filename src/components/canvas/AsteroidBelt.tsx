import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function generateAsteroidData(count: number, radiusMin: number, radiusMax: number) {
  const positions: THREE.Matrix4[] = [];
  const colors = new Float32Array(count * 3);
  const rotations: { x: number; y: number; z: number; speed: number }[] = [];

  for (let i = 0; i < count; i++) {
    const radius = radiusMin + Math.random() * (radiusMax - radiusMin);
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 4;

    const matrix = new THREE.Matrix4();
    const sx = 0.03 + Math.random() * 0.25;
    const sy = 0.03 + Math.random() * 0.2;
    const sz = 0.03 + Math.random() * 0.25;
    matrix.makeScale(sx, sy, sz);
    matrix.setPosition(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
    positions.push(matrix);

    const grey = 0.7 + Math.random() * 0.25;
    const tint = (Math.random() - 0.5) * 0.03;
    colors[i * 3] = grey + tint;
    colors[i * 3 + 1] = grey;
    colors[i * 3 + 2] = grey - tint;

    rotations.push({
      x: Math.random() * Math.PI * 2,
      y: Math.random() * Math.PI * 2,
      z: Math.random() * Math.PI * 2,
      speed: 0.1 + Math.random() * 0.4,
    });
  }

  return { positions, colors, rotations };
}

const AsteroidSubset = ({
  count,
  geometry,
  radiusMin,
  radiusMax,
}: {
  count: number;
  geometry: THREE.BufferGeometry;
  radiusMin: number;
  radiusMax: number;
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => generateAsteroidData(count, radiusMin, radiusMax), [count, radiusMin, radiusMax]);

  const tempMatrix = useRef(new THREE.Matrix4()).current;
  const tempPos = useRef(new THREE.Vector3()).current;
  const tempQuat = useRef(new THREE.Quaternion()).current;
  const tempScale = useRef(new THREE.Vector3()).current;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      data.positions[i].decompose(tempPos, tempQuat, tempScale);

      const orbitSpeed = 0.008 + (i % 20) * 0.001;
      const angle = Math.atan2(tempPos.z, tempPos.x) + t * orbitSpeed;
      const radius = Math.sqrt(tempPos.x * tempPos.x + tempPos.z * tempPos.z);

      tempPos.x = Math.cos(angle) * radius;
      tempPos.z = Math.sin(angle) * radius;

      const rot = data.rotations[i];
      const rotAmount = t * rot.speed * 0.02;
      tempQuat.setFromEuler(
        new THREE.Euler(rot.x + rotAmount, rot.y + rotAmount * 0.7, rot.z + rotAmount * 0.5)
      );

      tempMatrix.compose(tempPos, tempQuat, tempScale);
      meshRef.current.setMatrixAt(i, tempMatrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]}>
      <meshStandardMaterial roughness={0.95} metalness={0.05} vertexColors />
      <instancedBufferAttribute attach="instanceColor" args={[data.colors, 3]} />
    </instancedMesh>
  );
};

// Detect roughly low-power devices so we can scale particle counts down.
const isLowPower = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const cores = (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  return cores <= 4 || mem <= 4;
};

export const AsteroidBelt = () => {
  // 1800 asteroids on capable hardware, 900 on low-power devices.
  // (Previous 3600 across 6 subsets caused per-frame matrix work spikes.)
  const perType = isLowPower() ? 150 : 300;

  return (
    <>
      <AsteroidSubset count={perType} geometry={new THREE.DodecahedronGeometry(1, 0)} radiusMin={46} radiusMax={58} />
      <AsteroidSubset count={perType} geometry={new THREE.IcosahedronGeometry(1, 0)}  radiusMin={46} radiusMax={58} />
      <AsteroidSubset count={perType} geometry={new THREE.OctahedronGeometry(1, 0)}    radiusMin={46} radiusMax={58} />
      <AsteroidSubset count={perType} geometry={new THREE.TetrahedronGeometry(1, 0)}   radiusMin={46} radiusMax={58} />
      <AsteroidSubset count={perType} geometry={new THREE.BoxGeometry(1, 1, 1)}        radiusMin={46} radiusMax={58} />
      <AsteroidSubset count={perType} geometry={new THREE.DodecahedronGeometry(1, 1)} radiusMin={46} radiusMax={58} />
    </>
  );
};
