
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export const MilkyWayBox = () => {
  const texture = useTexture('/textures/stars-milky-way.jpg');
  
  return (
    <mesh>
      {/* Huge reverse sphere for skybox background */}
      <sphereGeometry args={[3000, 60, 40]} />
      <meshBasicMaterial 
        map={texture} 
        side={THREE.BackSide} 
        color="#888888" // Slightly dim the background image so InteractiveStars pop
      />
    </mesh>
  );
};
