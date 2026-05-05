import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html, useTexture } from '@react-three/drei';
import type { PlanetData } from '../../data/planets';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { SaturnRings } from './SaturnRings';
import { PlanetaryRings } from './PlanetaryRings';
import { ISSTracker } from './ISSTracker';
import { Moon } from './Moon';

interface PlanetProps {
  data: PlanetData;
}

export const Planet = ({ data }: PlanetProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);

  const setHoveredPlanet = useSolarSystemStore(state => state.setHoveredPlanet);
  const triggerFlyTo = useSolarSystemStore(state => state.triggerFlyTo);
  const selectedPlanet = useSolarSystemStore(state => state.selectedPlanet);

  const [isHovered, setIsHovered] = useState(false);
  const isSelected = selectedPlanet === data.name;
  const isAnotherSelected = selectedPlanet !== null && !isSelected;
  // Earth and Moon are paired — when either is selected, both stay visible
  const isEarthMoonPair = (data.name === 'earth' && selectedPlanet === 'moon');
  const visibleInScene = !isAnotherSelected || isEarthMoonPair;

  const [initialRotation] = useState(() => Math.random() * Math.PI * 2);

  const baseColorObj = useMemo(() => new THREE.Color("#ffffff"), []);
  const glowColorObj = useMemo(() => new THREE.Color(data.glowColor), [data.glowColor]);
  const emissiveColorObj = useMemo(() => new THREE.Color(data.emissiveColor), [data.emissiveColor]);
  const dimmedColorObj = useMemo(() => {
    const hsl = { h: 0, s: 0, l: 0 };
    new THREE.Color(data.color).getHSL(hsl);
    return new THREE.Color().setHSL(hsl.h, hsl.s * 0.3, hsl.l * 0.2);
  }, [data.color]);

  const scaleVec = useMemo(() => new THREE.Vector3(), []);
  
  const textureMap = useTexture(`/textures/${data.name}.jpg`);

  const hasAtmosphere = ['earth', 'venus', 'jupiter', 'saturn', 'uranus', 'neptune'].includes(data.name);
  const atmosphereColor = useMemo(() => {
    const colors: Record<string, THREE.Color> = {
      earth: new THREE.Color('#4488ff'),
      venus: new THREE.Color('#ddaa44'),
      jupiter: new THREE.Color('#cc8844'),
      saturn: new THREE.Color('#ddbb66'),
      uranus: new THREE.Color('#66cccc'),
      neptune: new THREE.Color('#4466dd'),
    };
    return colors[data.name] || new THREE.Color('#888888');
  }, [data.name]);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();

    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = initialRotation + time * data.orbitSpeed;
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += data.rotationSpeed;
    }

    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y += data.rotationSpeed * 0.8;
    }

    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      
      const targetScale = isSelected ? 1.4 : (isAnotherSelected ? 0.8 : 1.0);
      scaleVec.setScalar(targetScale);
      meshRef.current.scale.lerp(scaleVec, 0.08);

      if (isAnotherSelected) {
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.0, 0.08);
        mat.color.lerp(dimmedColorObj, 0.08);
      } else {
        if (isHovered && !isSelected) {
          mat.emissive.lerp(glowColorObj, 0.08);
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.6, 0.08);
        } else {
          mat.emissive.lerp(emissiveColorObj, 0.08);
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, 0.15, 0.08);
        }
        mat.color.lerp(baseColorObj, 0.08);
      }
    }

    if (atmosphereRef.current) {
      const pulse = 1 + 0.03 * Math.sin(time * 1.5);
      atmosphereRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={orbitGroupRef} name={`${data.name}-orbit-group`} visible={visibleInScene}>
      {/* Orbital ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={1}>
        <ringGeometry args={[data.distance - 0.15, data.distance + 0.15, 180]} />
        <meshBasicMaterial
          color={data.orbitColor}
          opacity={isAnotherSelected ? 0.04 : (isHovered || isSelected ? 0.55 : 0.28)}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Atmosphere glow */}
      {hasAtmosphere && (
        <mesh ref={atmosphereRef} position={[data.distance, 0, 0]}>
          <sphereGeometry args={[data.size * 1.08, 48, 48]} />
          <meshPhongMaterial
            color={atmosphereColor}
            transparent
            opacity={0.12}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Planet sphere */}
      <mesh
        ref={meshRef}
        name={data.name}
        position={[data.distance, 0, 0]}
        onPointerOver={() => { setIsHovered(true); setHoveredPlanet(data.name); }}
        onPointerOut={() => { setIsHovered(false); setHoveredPlanet(null); }}
        onClick={(e) => { e.stopPropagation(); triggerFlyTo(data.name); }}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[data.size, 64, 64]} />
        <meshStandardMaterial
          map={textureMap}
          color="#ffffff"
          emissive={data.emissiveColor}
          emissiveIntensity={0.15}
          roughness={data.type === 'rocky' ? 0.82 : 0.55}
          metalness={data.type === 'rocky' ? 0.05 : 0.15}
        />

        {/* Planet label */}
        <Html position={[0, -data.size - 2.2, 0]} center distanceFactor={40}>
          <div className="pointer-events-none select-none flex flex-col items-center gap-0.5">
            <span className="font-dev-heading text-xl tracking-wide opacity-90"
              style={{ color: data.glowColor, textShadow: `0 0 5px ${data.glowColor}99` }}>
              {data.displayNameHindi}
            </span>
            <div
              className="px-4 py-1.5 rounded-full text-[14px] whitespace-nowrap backdrop-blur-lg shadow-xl border-2 transition-all duration-300 font-display tracking-widest"
              style={{
                backgroundColor: `${data.glowColor}${isHovered ? '22' : '12'}`,
                borderColor: `${data.glowColor}${isHovered ? '88' : '44'}`,
                color: isHovered ? 'white' : data.glowColor,
                boxShadow: isHovered ? `0 0 20px ${data.glowColor}aa` : `0 0 10px ${data.glowColor}44`,
              }}
            >
              {data.displayName}
            </div>
          </div>
        </Html>
      </mesh>

      {/* Saturn textured rings */}
      {data.name === 'saturn' && (
        <SaturnRings position={[data.distance, 0, 0]} />
      )}

      {/* Procedural rings for Jupiter, Uranus and Neptune */}
      {['jupiter', 'uranus', 'neptune'].includes(data.name) && (
        <PlanetaryRings planetName={data.name} position={[data.distance, 0, 0]} />
      )}

      {/* ISS Tracker + Moon for Earth */}
      {data.name === 'earth' && (
        <group position={[data.distance, 0, 0]}>
          <ISSTracker />
          <Moon />
        </group>
      )}
    </group>
  );
};
