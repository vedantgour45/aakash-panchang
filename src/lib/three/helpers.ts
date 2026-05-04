import { gsap } from 'gsap';
import * as THREE from 'three';

export type OrbitControlsType = {
  target: THREE.Vector3;
  update: () => void;
};

/**
 * Cinematic GSAP camera fly-to for planet focus.
 * Multi-step tween: slight pull-back → arc around → smooth arrival.
 */
export function flyToPlanet(
  camera: THREE.Camera,
  controls: OrbitControlsType,
  targetPosition: THREE.Vector3,
  planetRadius: number,
  onComplete?: () => void,
  duration = 2.8,
) {
  const distance = Math.max(4, planetRadius * 5);
  
  const endPos = new THREE.Vector3(
    targetPosition.x + distance * 0.8,
    targetPosition.y + distance * 0.5,
    targetPosition.z + distance * 0.6,
  );

  // Slight pull-back before arrival for cinematic feel
  const midPos = new THREE.Vector3(
    camera.position.x * 0.7 + endPos.x * 0.3,
    camera.position.y * 1.15,
    camera.position.z * 0.7 + endPos.z * 0.3,
  );

  const tl = gsap.timeline({ onComplete });
  
  // Phase 1: Pull back and rise
  tl.to(camera.position, {
    x: midPos.x,
    y: midPos.y,
    z: midPos.z,
    duration: duration * 0.35,
    ease: 'power2.in',
    onUpdate: () => {
      controls.target.lerp(targetPosition, 0.06);
      controls.update();
    },
  });
  
  // Phase 2: Arc into position
  tl.to(camera.position, {
    x: endPos.x,
    y: endPos.y,
    z: endPos.z,
    duration: duration * 0.65,
    ease: 'power3.inOut',
    onUpdate: () => {
      controls.target.lerp(targetPosition, 0.1);
      controls.update();
    },
  });
}

/**
 * Reset camera to default solar system overview position.
 * Smooth pull-out with slight rotation for cinematic reset.
 */
export function flyToOverview(
  camera: THREE.Camera,
  controls: OrbitControlsType,
  onComplete?: () => void,
) {
  gsap.to(camera.position, {
    x: 0,
    y: 120,
    z: 300,
    duration: 2.2,
    ease: 'power2.inOut',
    onUpdate: () => {
      controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);
      controls.update();
    },
    onComplete,
  });
}

export const getCameraTargetVector = (
  planetPos: { x: number; y: number; z: number },
  offset = 10,
) => new THREE.Vector3(planetPos.x + offset, planetPos.y + offset, planetPos.z + offset);

export const hexToColor = (hex: string) => new THREE.Color(hex);
