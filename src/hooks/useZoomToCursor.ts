import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export function useZoomToCursor(controlsRef: React.MutableRefObject<OrbitControlsImpl | null>) {
  const { camera, gl, pointer } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const plane = useRef(new THREE.Plane());

  useEffect(() => {
    const activeControls = controlsRef.current;
    
    const handleWheel = (e: WheelEvent) => {
      const controls = controlsRef.current;
      if (!controls) return;

      // Disable orbit controls zoom temporarily
      controls.enableZoom = false;

      // Setup plane at target looking at camera
      plane.current.setFromNormalAndCoplanarPoint(
        camera.getWorldDirection(new THREE.Vector3()),
        controls.target
      );

      // Raycast from cursor
      raycaster.current.setFromCamera(pointer, camera);
      
      const intersection = new THREE.Vector3();
      raycaster.current.ray.intersectPlane(plane.current, intersection);

      if (intersection) {
        // Calculate zoom factor (e.deltaY)
        const zoomSpeed = 0.1;
        // Invert delta: scroll forward produces negative deltaY and should zoom in (scale < 1)
        const delta = e.deltaY < 0 ? 1 : -1;
        const scale = Math.pow(0.95, delta * zoomSpeed * 10);

        // Calculate offset vector based on where the cursor represents vs center of screen
        const offset = new THREE.Vector3().subVectors(intersection, controls.target);
        
        // As we zoom in, the target should move towards the intersection point
        const moveVector = offset.multiplyScalar(1 - scale);
        
        // Update target
        controls.target.add(moveVector);
        
        // Update camera position
        camera.position.add(moveVector);

        // Now perform the zoom on camera
        if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
          const cam = camera as THREE.PerspectiveCamera;
          const dist = cam.position.distanceTo(controls.target);
          if (dist * scale >= controls.minDistance && dist * scale <= controls.maxDistance) {
            const dir = new THREE.Vector3().subVectors(cam.position, controls.target).normalize();
            cam.position.copy(controls.target).add(dir.multiplyScalar(dist * scale));
          }
        }
        
        controls.update();
      }
    };

    const domElement = gl.domElement;
    domElement.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      domElement.removeEventListener('wheel', handleWheel);
      if (activeControls) {
        activeControls.enableZoom = true;
      }
    };
  }, [camera, gl, pointer, controlsRef]);
}
