import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html, useTexture } from '@react-three/drei';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';

const earthVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPosition;
  
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const earthFragmentShader = `
  uniform sampler2D uDayTexture;
  uniform sampler2D uNightTexture;
  uniform vec3 uSunDirection;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPosition;
  
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(uSunDirection);
    
    float NdotL = dot(normal, sunDir);
    float dayMix = smoothstep(-0.15, 0.25, NdotL);
    
    vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
    vec3 nightColor = texture2D(uNightTexture, vUv).rgb;
    
    // Night lights are only visible on dark side
    vec3 nightLights = nightColor * (1.0 - dayMix) * 1.8;
    
    // Day side with basic diffuse
    vec3 dayDiffuse = dayColor * (0.15 + 0.85 * max(NdotL, 0.0));
    
    vec3 finalColor = mix(nightLights, dayDiffuse, dayMix);
    
    // Atmospheric rim
    float fresnel = 1.0 - max(dot(normal, vec3(0.0, 0.0, 1.0)), 0.0);
    fresnel = pow(fresnel, 3.0);
    finalColor += vec3(0.3, 0.6, 1.0) * fresnel * 0.35;
    
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const Earth = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const triggerFlyTo = useSolarSystemStore(s => s.triggerFlyTo);
  const selectedPlanet = useSolarSystemStore(s => s.selectedPlanet);
  
  const dayTexture = useTexture('/textures/earth_day.jpg');
  const nightTexture = useTexture('/textures/earth_night.jpg');
  const cloudsTexture = useTexture('/textures/earth_clouds.jpg');
  
  const uniforms = useMemo(() => ({
    uDayTexture: { value: dayTexture },
    uNightTexture: { value: nightTexture },
    uSunDirection: { value: new THREE.Vector3(1, 0, 0) },
  }), [dayTexture, nightTexture]);
  
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    
    if (earthRef.current) {
      earthRef.current.rotation.y = t * 0.01;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = t * 0.012;
    }
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y = t * 0.01;
    }
  });
  
  return (
    <group>
      {/* Earth surface with day/night shader */}
      <mesh
        ref={earthRef}
        name="earth"
        onPointerOver={(e) => { e.stopPropagation(); setIsHovered(true); }}
        onPointerOut={() => setIsHovered(false)}
        onClick={(e) => { e.stopPropagation(); triggerFlyTo('earth'); }}
      >
        <sphereGeometry args={[1.3, 64, 64]} />
        <shaderMaterial
          vertexShader={earthVertexShader}
          fragmentShader={earthFragmentShader}
          uniforms={uniforms}
        />
      </mesh>
      
      {/* Cloud layer */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[1.32, 64, 64]} />
        <meshPhongMaterial
          map={cloudsTexture}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>
      
      {/* Atmosphere glow */}
      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[1.45, 64, 64]} />
        <meshPhongMaterial
          color="#4488ff"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
      
      {/* Earth label — hidden when any planet detail card is open */}
      {selectedPlanet === null && (
        <Html position={[0, -2.2, 0]} center distanceFactor={20}>
          <div className="pointer-events-none select-none flex flex-col items-center gap-0.5">
            <span className="text-xs uppercase tracking-[0.3em] font-display opacity-80 text-moon-silver"
              style={{ textShadow: '0 0 8px rgba(100,180,255,0.5)' }}>
              पृथ्वी
            </span>
            <div
              className="px-4 py-1.5 rounded-full text-[12px] whitespace-nowrap backdrop-blur-lg shadow-xl border transition-all duration-300 font-display tracking-wider"
              style={{
                backgroundColor: isHovered ? 'rgba(80,160,255,0.2)' : 'rgba(80,160,255,0.1)',
                borderColor: isHovered ? 'rgba(80,160,255,0.7)' : 'rgba(80,160,255,0.3)',
                color: isHovered ? 'white' : '#88bbff',
                boxShadow: isHovered ? '0 0 20px rgba(80,160,255,0.4)' : '0 0 10px rgba(80,160,255,0.15)',
              }}
            >
              Earth
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};
