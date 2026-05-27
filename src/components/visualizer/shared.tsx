/* eslint-disable react-refresh/only-export-components */
import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { TextureLoader } from 'three';

// Default Sun placement used by the eclipse scenes (far to the −X side).
export const SUN_POS: [number, number, number] = [-15, 0, 0];
export const SUN_RADIUS = 3;

export const useVizTexture = (path: string) => useLoader(TextureLoader, path);

export const SunBody = ({ size = SUN_RADIUS, position = SUN_POS }: { size?: number; position?: [number, number, number] }) => {
  const texture = useVizTexture('/textures/sun.jpg');
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[size, 64, 64]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <mesh>
        <sphereGeometry args={[size * 1.18, 32, 32]} />
        <meshBasicMaterial color="#FFA500" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[size * 1.4, 32, 32]} />
        <meshBasicMaterial color="#FF6800" transparent opacity={0.05} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

export const RotatingEarth = ({
  position, size = 1.5, dimmed = false, spin = 0.1, tilt = 0,
}: { position: [number, number, number]; size?: number; dimmed?: boolean; spin?: number; tilt?: number }) => {
  const ref = useRef<THREE.Mesh>(null);
  const texture = useVizTexture('/textures/earth.jpg');
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * spin; });
  return (
    <mesh ref={ref} position={position} rotation={[0, 0, tilt]} castShadow receiveShadow>
      <sphereGeometry args={[size, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.85}
        metalness={0.05}
        emissive="#000000"
        emissiveIntensity={dimmed ? 0 : 0.02}
      />
    </mesh>
  );
};

export const LabeledMoon = ({
  position, size = 0.5, tint = '#C0C0C0', emissive = '#000000', emissiveIntensity = 0,
}: { position: [number, number, number]; size?: number; tint?: string; emissive?: string; emissiveIntensity?: number }) => {
  const texture = useVizTexture('/textures/moon.jpg');
  return (
    <mesh position={position} castShadow receiveShadow>
      <sphereGeometry args={[size, 48, 48]} />
      <meshStandardMaterial map={texture} color={tint} roughness={0.95} metalness={0.02} emissive={emissive} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
};

export const OrbitRing = ({ center, radius, color = '#ffffff', opacity = 0.12 }: { center: [number, number, number]; radius: number; color?: string; opacity?: number }) => (
  <mesh position={center} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[radius - 0.02, radius + 0.02, 128]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>
);

export const AxisLine = ({ from, to, color = '#e6c387', opacity = 0.18 }: { from: [number, number, number]; to: [number, number, number]; color?: string; opacity?: number }) => {
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...from), new THREE.Vector3(...to)]), [from, to]);
  return (
    <line>
      <primitive object={geom} attach="geometry" />
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </line>
  );
};

export const Label = ({ text, position, color = '#ffffff' }: { text: string; position: [number, number, number]; color?: string }) => (
  <Html position={position} center distanceFactor={15} occlude={false} zIndexRange={[10, 0]}>
    <div className="pointer-events-none select-none">
      <span
        className="px-3 py-1 rounded-full text-xs font-display tracking-widest uppercase backdrop-blur-lg border whitespace-nowrap"
        style={{ color, backgroundColor: `${color}15`, borderColor: `${color}30`, textShadow: `0 0 8px ${color}80` }}
      >
        {text}
      </span>
    </div>
  </Html>
);

export const SunlitLighting = ({ sunPos = SUN_POS }: { sunPos?: [number, number, number] }) => (
  <>
    <ambientLight intensity={0.35} color="#3a3a4e" />
    <directionalLight
      position={sunPos}
      intensity={1.6}
      color="#FFF5E0"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-far={80}
      shadow-camera-left={-14}
      shadow-camera-right={14}
      shadow-camera-top={14}
      shadow-camera-bottom={-14}
    />
    <hemisphereLight args={['#cccccc', '#2a2030', 0.25]} />
  </>
);

// Smoothly slides the camera toward `target` whenever it changes.
export const ManualCamera = ({ target, lerp = 0.04 }: { target: [number, number, number]; lerp?: number }) => {
  const targetVec = useMemo(() => new THREE.Vector3(...target), [target]);
  useFrame(({ camera }) => { camera.position.lerp(targetVec, lerp); });
  return null;
};

// Shared step shape consumed by the generic Visualizer page.
export interface VizStep {
  title: string;
  description: string;
  notes: string;
  /** 0..1 value shown in the corner metric meter. */
  coverage: number;
}
