import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useSceneStore } from '../../store/useSceneStore';

/**
 * Smooth pointer-position zoom — zooms toward the cursor, not just the orbit target.
 * Replaces the old wheel hook which was blocking native rotate/pan.
 */
export const ZoomController = ({ controlsRef }: { controlsRef: React.MutableRefObject<OrbitControlsImpl | null> }) => {
  const { camera, gl, pointer } = useThree();
  const setControls = useSceneStore(s => s.setControls);

  // Register controls in shared store so HUD can access them
  useEffect(() => {
    const interval = setInterval(() => {
      if (controlsRef.current) {
        setControls(controlsRef.current);
        clearInterval(interval);
      }
    }, 100);
    return () => {
      clearInterval(interval);
      setControls(null);
    };
  }, [controlsRef, setControls]);

  useEffect(() => {
    const canvas = gl.domElement;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const controls = controlsRef.current;
      if (!controls) return;

      // Build a raycaster from the cursor position
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(pointer.x, pointer.y), camera);

      // Plane at the orbit target, facing the camera
      const normal = new THREE.Vector3();
      camera.getWorldDirection(normal);
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, controls.target);

      const cursorWorld = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, cursorWorld);

      // Zoom direction: negative deltaY = scroll up = zoom in
      const zoomIn = e.deltaY < 0;
      const factor = zoomIn ? 0.88 : 1.14;

      const camDist = camera.position.distanceTo(controls.target);
      const newDist = camDist * factor;

      if (newDist < controls.minDistance || newDist > controls.maxDistance) return;

      // Shift target slightly toward cursor world pos for "zoom to cursor" feel
      if (cursorWorld.lengthSq() > 0) {
        const shift = new THREE.Vector3().subVectors(cursorWorld, controls.target).multiplyScalar(zoomIn ? 0.1 : -0.05);
        controls.target.add(shift);
        camera.position.add(shift);
      }

      // Move camera along the view direction
      const dir = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, newDist);
      controls.update();
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [camera, gl, pointer, controlsRef]);

  return null;
};
