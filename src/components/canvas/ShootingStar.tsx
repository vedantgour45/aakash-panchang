import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const STAR_COUNT = 6; // Increased simultaneous shooting stars

interface StarState {
  active: boolean;
  timer: number;
  x: number; y: number; z: number;
  dirX: number; dirY: number; dirZ: number;
  speed: number;
  progress: number;
}

const SingleShootingStar = ({ offset }: { offset: number }) => {
  const groupRef = useRef<THREE.Group>(null);
  const stateRef = useRef<StarState | null>(null);

  useEffect(() => {
    stateRef.current = {
      active: false,
      timer: offset + Math.random() * 5,
      x: 0, y: 0, z: 0,
      dirX: 0, dirY: 0, dirZ: 0,
      speed: 0,
      progress: 0,
    };
  }, [offset]);

  const { points, colors } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const cols: [number, number, number][] = [];
    const NUM_POINTS = 30;
    
    for (let i = 0; i < NUM_POINTS; i++) {
        // Stretch the tail backwards
        pts.push(new THREE.Vector3(0, 0, -i * 1.5));
        
        // Non-linear fade so the head stays bright but the far tail vanishes smoothly
        const alpha = Math.max(0, 1 - Math.pow(i / NUM_POINTS, 0.7));
        
        // Additive gradient: glowing white/yellow fading into warm red, then to black 
        const r = Math.min(1, alpha * 2.5);
        const g = Math.min(1, alpha * 2.0 - 0.2);
        const b = Math.min(1, alpha * 1.2 - 0.4);
        
        cols.push([Math.max(0, r), Math.max(0, g), Math.max(0, b)]);
    }
    return { points: pts, colors: cols };
  }, []);

  useFrame((_, delta) => {
    const s = stateRef.current;
    if (!s || !groupRef.current) return;
    s.timer -= delta;

    if (!s.active && s.timer <= 0) {
      // Spawn at a random location overhead
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.4 + 0.1; 
      const R = 220;
      s.x = Math.sin(phi) * Math.cos(theta) * R;
      s.y = Math.cos(phi) * R * 0.5 + 40;
      s.z = Math.sin(phi) * Math.sin(theta) * R;
      
      // Calculate normalized direction vector pointing generally downward/across
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        -(0.8 + Math.random() * 0.6),
        (Math.random() - 0.5) * 1.5
      ).normalize();
      
      s.dirX = dir.x;
      s.dirY = dir.y;
      s.dirZ = dir.z;
      
      // Fast travel speed
      s.speed = 280 + Math.random() * 150;
      s.progress = 0;
      s.active = true;
      groupRef.current.scale.setScalar(0);
    }

    if (s.active) {
      s.progress += delta * s.speed;
      
      // Simulate burning up gracefully in atmosphere using scaling
      let scale = 1;
      const lifespan = 300; // Travel distance before reset
      
      if (s.progress < 40) {
        // Entry burn (rapidly grow)
        scale = s.progress / 40;
      } else if (s.progress > lifespan - 50) {
        // Burnout (rapidly shrink)
        scale = Math.max(0, (lifespan - s.progress) / 50);
      }
      groupRef.current.scale.setScalar(scale);

      // Move along travel path
      groupRef.current.position.set(
        s.x + s.dirX * s.progress,
        s.y + s.dirY * s.progress,
        s.z + s.dirZ * s.progress,
      );
      
      // Point the shooting star perfectly forward
      const dir = new THREE.Vector3(s.dirX, s.dirY, s.dirZ);
      groupRef.current.lookAt(
        groupRef.current.position.x + dir.x,
        groupRef.current.position.y + dir.y,
        groupRef.current.position.z + dir.z,
      );

      // Complete lifecycle
      if (s.progress > lifespan) {
        s.active = false;
        // Wait randomly before spawning another
        s.timer = 6 + Math.random() * 12;
        groupRef.current.position.set(9999, 9999, 9999);
      }
    }
  });

  return (
    <group ref={groupRef} position={[9999, 9999, 9999]}>
      {/* Bright glowing oval head */}
      <mesh position={[0, 0, 0]} scale={[1, 1, 2.5]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial 
          color="#ffffff" 
          transparent 
          opacity={0.9} 
          depthWrite={false} 
          blending={THREE.AdditiveBlending} 
        />
      </mesh>
      
      {/* Dynamic additive color trail */}
      <Line
        points={points}
        vertexColors={colors}
        transparent
        opacity={1}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        lineWidth={3.5}
      />
    </group>
  );
};

export const ShootingStar = () => (
  <>
    {Array.from({ length: STAR_COUNT }, (_, i) => (
      <SingleShootingStar key={i} offset={i * 3} />
    ))}
  </>
);
