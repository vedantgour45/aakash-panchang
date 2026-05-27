import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { sunVertexShader, sunFragmentShader } from '../../lib/three/shaders/sunShader';

function createGlowTexture(): THREE.Texture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0.0,  'rgba(255, 220, 120, 0.06)');
  gradient.addColorStop(0.15, 'rgba(255, 180, 60, 0.03)');
  gradient.addColorStop(0.35, 'rgba(255, 140, 30, 0.015)');
  gradient.addColorStop(0.55, 'rgba(255, 100, 15, 0.005)');
  gradient.addColorStop(0.75, 'rgba(255, 60,  0,  0.001)');
  gradient.addColorStop(1.0,  'rgba(0,   0,   0,  0.0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

function createCoronaTexture(): THREE.Texture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, size * 0.15, center, center, center);
  gradient.addColorStop(0.0,  'rgba(255, 200, 100, 0.04)');
  gradient.addColorStop(0.2,  'rgba(255, 160, 50, 0.02)');
  gradient.addColorStop(0.5,  'rgba(255, 100, 20, 0.005)');
  gradient.addColorStop(0.8,  'rgba(255, 60,  0,  0.001)');
  gradient.addColorStop(1.0,  'rgba(0,   0,   0,  0.0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export const Sun = () => {
  const glowSpriteRef = useRef<THREE.Sprite>(null);
  const coronaSpriteRef = useRef<THREE.Sprite>(null);
  const sunMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const [isHovered, setIsHovered] = useState(false);

  const triggerFlyTo = useSolarSystemStore(s => s.triggerFlyTo);
  const selectedPlanet = useSolarSystemStore(s => s.selectedPlanet);

  const glowTexture = useMemo(() => createGlowTexture(), []);
  const coronaTexture = useMemo(() => createCoronaTexture(), []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (glowSpriteRef.current) {
      const s = 35 + 2 * Math.sin(t * 0.4) + Math.sin(t * 1.2);
      glowSpriteRef.current.scale.set(s, s, 1);
    }

    if (coronaSpriteRef.current) {
      const s = 25 + Math.sin(t * 0.6 + 1) + 0.5 * Math.sin(t * 1.8);
      coronaSpriteRef.current.scale.set(s, s, 1);
      coronaSpriteRef.current.material.opacity = 0.2 + 0.05 * Math.sin(t * 0.8);
    }

    if (sunMaterialRef.current) {
      sunMaterialRef.current.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {/* Core plasma sphere with custom shader */}
      <mesh
        name="sun"
        position={[0, 0, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setIsHovered(true); }}
        onPointerOut={() => setIsHovered(false)}
        onClick={(e) => { e.stopPropagation(); triggerFlyTo('sun'); }}
      >
        <sphereGeometry args={[10, 64, 64]} />
        <shaderMaterial
          ref={sunMaterialRef}
          vertexShader={sunVertexShader}
          fragmentShader={sunFragmentShader}
          uniforms={uniforms}
        />
        {/* Primary sun light — warm white */}
        <pointLight intensity={5} decay={0.3} color="#FFF4D0" distance={0} castShadow />

        {/* Secondary warm fill light */}
        <pointLight intensity={1.5} decay={0.5} color="#FFD080" distance={0} position={[5, 3, 2]} />

        {/* Sun label — hidden when any planet detail card is open */}
        {selectedPlanet === null && (
          <Html position={[0, -13, 0]} center distanceFactor={40}>
            <div className="pointer-events-none select-none flex flex-col items-center gap-0.5">
              <span className="font-dev-heading text-xl tracking-wide opacity-90 text-solar"
                style={{ textShadow: '0 0 10px rgba(255, 136, 0, 0.8)' }}>
                सूर्य
              </span>
              <div
                className="px-5 py-2 rounded-full text-[14px] whitespace-nowrap backdrop-blur-lg shadow-2xl border-2 transition-all duration-300 font-display tracking-widest"
                style={{
                  backgroundColor: isHovered ? 'rgba(255, 136, 0, 0.25)' : 'rgba(255, 136, 0, 0.15)',
                  borderColor: isHovered ? 'rgba(255, 136, 0, 0.8)' : 'rgba(255, 136, 0, 0.4)',
                  color: isHovered ? 'white' : '#ff8800',
                  boxShadow: isHovered ? '0 0 30px rgba(255, 136, 0, 0.5)' : '0 0 15px rgba(255, 136, 0, 0.2)',
                }}
              >
                The Sun
              </div>
            </div>
          </Html>
        )}
      </mesh>

      {/* Inner corona — tight glow around sun */}
      <sprite ref={coronaSpriteRef} position={[0, 0, 0]} visible={false}>
        <spriteMaterial
          map={coronaTexture}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
          opacity={0}
        />
      </sprite>

      {/* Outer soft glow sprite — radial gradient, no hard edges */}
      <sprite ref={glowSpriteRef} position={[0, 0, 0]} visible={false}>
        <spriteMaterial
          map={glowTexture}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
          opacity={0}
        />
      </sprite>

      {/* Subtle fill light for slight illumination on dark sides of nearby planets */}
      <pointLight position={[0, 15, 0]} intensity={0.5} color="#FFE0A0" decay={1.2} distance={180} />
    </group>
  );
};
