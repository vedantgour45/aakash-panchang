import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { PLANETS } from '../../data/planets';
import { flyToPlanet, flyToOverview } from '../../lib/three/helpers';
import type { OrbitControlsType } from '../../lib/three/helpers';

/**
 * SceneCamera - listens to selectedPlanet state and triggers GSAP fly-to.
 * Must be placed inside the Canvas.
 */
export const SceneCamera = () => {
  const { camera, controls, scene } = useThree();
  const selectedPlanet = useSolarSystemStore(s => s.selectedPlanet);
  const prevSelected = useRef<string | null>(null);
  const targetRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (selectedPlanet === prevSelected.current) return;

    const ctrl = controls as unknown as OrbitControlsType;
    if (!ctrl) return; // Wait for controls to be ready
    
    prevSelected.current = selectedPlanet;

    if (!selectedPlanet) {
      targetRef.current = null;
      flyToOverview(camera, ctrl);
      return;
    }

    const mesh = scene.getObjectByName(selectedPlanet) as THREE.Mesh;
    if (!mesh) return;

    targetRef.current = mesh;
    const planetData = PLANETS.find(p => p.name === selectedPlanet);
    const radius = planetData?.size || 1;

    // Live world position
    const targetPos = new THREE.Vector3();
    mesh.getWorldPosition(targetPos);

    flyToPlanet(camera, ctrl, targetPos, radius, () => {
      useSolarSystemStore.setState({ isFlying: false });
    });
  }, [selectedPlanet, camera, controls, scene]);

  // Keep following the orbit while a planet is selected
  useFrame(() => {
    if (targetRef.current && controls) {
      const livePos = new THREE.Vector3();
      targetRef.current.getWorldPosition(livePos);
      (controls as unknown as OrbitControlsType).target.lerp(livePos, 0.1);
    }
  });

  return null;
};
