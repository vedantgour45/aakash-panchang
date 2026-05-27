import { useRef, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';

/**
 * CinematicLandingCamera
 * Plays a dramatic camera sweep on first load, then hands control back to
 * OrbitControls via onComplete(). Designed to be StrictMode-safe: the effect
 * depends only on the (stable) camera, and the latest onComplete is read from
 * a ref — so a StrictMode mount/cleanup/mount cycle recreates the timeline and
 * onComplete still fires (which is what enables rotation).
 */
export const CinematicLandingCamera = ({ onComplete }: { onComplete: () => void }) => {
  const { camera } = useThree();
  const onCompleteRef = useRef(onComplete);

  // Keep the latest callback without retriggering the animation effect.
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    // Deep-link case (e.g. "Observe Cosmic Alignment"): skip the intro so
    // SceneCamera's fly-to isn't overridden, and enable controls immediately.
    if (useSolarSystemStore.getState().selectedPlanet) {
      camera.position.set(0, 120, 300);
      camera.lookAt(0, 0, 0);
      onCompleteRef.current();
      return;
    }

    // Start far away, high angle, looking down at the system.
    camera.position.set(200, 180, 500);
    camera.lookAt(0, 0, 0);

    const tl = gsap.timeline({ onComplete: () => onCompleteRef.current() });

    // Phase 1: slow approach from deep space.
    tl.to(camera.position, { x: 80, y: 130, z: 350, duration: 4, ease: 'power1.inOut', onUpdate: () => camera.lookAt(0, 0, 0) });
    // Phase 2: arc to the side for a dramatic reveal.
    tl.to(camera.position, { x: -60, y: 100, z: 280, duration: 3, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) });
    // Phase 3: settle into the default overview position.
    tl.to(camera.position, { x: 0, y: 120, z: 300, duration: 2, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) });

    return () => { tl.kill(); };
  }, [camera]);

  return null;
};
