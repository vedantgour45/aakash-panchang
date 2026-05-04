import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function generateStarData(count: number, radius: number, depth: number, factor: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const color = new THREE.Color();
  
  for (let i = 0; i < count; i++) {
    const r = radius + (Math.random() * 2 - 1) * depth;
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos((Math.random() * 2) - 1);
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    
    color.setHSL((0.6 + Math.random() * 0.2) % 1.0, 0.3, 0.7 + Math.random() * 0.3);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    
    sizes[i] = (Math.random() * 0.5 + 0.5) * factor;
  }
  return { positions, colors, sizes };
}

const starVertexShader = `
  uniform float uTime;
  uniform vec3 uRayOrigin;
  uniform vec3 uRayDir;
  uniform float uInteract;
  
  attribute float size;
  attribute vec3 color;
  
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    vColor = color;
    vec3 pos = position;
    
    // twinkle effect
    float twinkle = sin(uTime * 1.5 + position.x * 100.0) * 0.5 + 0.5;
    vAlpha = 0.2 + twinkle * 0.35;
    
    // Mouse repulsion logic
    vec3 V = pos - uRayOrigin;
    float t = dot(V, uRayDir);
    
    if (t > 0.0 && uInteract > 0.0) {
      vec3 closestPoint = uRayOrigin + uRayDir * t;
      vec3 diff = pos - closestPoint;
      float dist = length(diff);
      
      float repelRadius = 30.0;
      if (dist < repelRadius) {
        // smooth step for a soft, fluid spring-like falloff
        float force = smoothstep(repelRadius, 0.0, dist); 
        
        // Push the star outwards negligibly (small hint)
        pos += normalize(diff) * force * 5.0 * uInteract;
      }
    }
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Fade stars that are too close to camera
    float camDist = -mvPosition.z;
    float distFade = smoothstep(50.0, 200.0, camDist);
    vAlpha *= distFade;
    
    // Scale point size based on depth and zoom
    gl_PointSize = size * (250.0 / -mvPosition.z);
  }
`;

const starFragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    // Soft circular brush
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    if (ll > 0.5) discard;
    
    // Radial gradient easing
    float alpha = smoothstep(0.5, 0.1, ll) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

interface InteractiveStarsProps {
  count?: number;
  radius?: number;
  depth?: number;
  factor?: number;
}

export const InteractiveStars = ({ 
  count = 20000, 
  radius = 300, 
  depth = 60, 
  factor = 7 
}: InteractiveStarsProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  const starData = useState(() => generateStarData(count, radius, depth, factor))[0];
  const { positions, colors, sizes } = starData;

  const hasInteracted = useRef(false);
  const interactValue = useRef(0);

  useFrame((state, delta) => {
    if (pointsRef.current) {
      // Extremely slow "floating in space" drift
      pointsRef.current.rotation.y -= delta * 0.015;
      pointsRef.current.rotation.x += delta * 0.005;
    }

    if (!materialRef.current) return;
    
    materialRef.current.uniforms.uTime.value += delta;
    
    // Prevent the center-hole bug on start when pointer is default (0,0)
    if (!hasInteracted.current && (state.pointer.x !== 0 || state.pointer.y !== 0)) {
      hasInteracted.current = true;
    }
    
    if (hasInteracted.current) {
      interactValue.current = THREE.MathUtils.lerp(interactValue.current, 1.0, delta * 5);
    }
    
    // calculate mouse ray
    state.camera.updateMatrixWorld();
    state.raycaster.setFromCamera(state.pointer, state.camera);
    
    // update uniforms
    materialRef.current.uniforms.uRayOrigin.value.copy(state.raycaster.ray.origin);
    materialRef.current.uniforms.uRayDir.value.copy(state.raycaster.ray.direction);
    materialRef.current.uniforms.uInteract.value = interactValue.current;
  });

  return (
    <points ref={pointsRef} raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uRayOrigin: { value: new THREE.Vector3() },
          uRayDir: { value: new THREE.Vector3() },
          uInteract: { value: 0 },
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
