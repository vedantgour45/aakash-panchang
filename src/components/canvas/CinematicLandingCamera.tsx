import { useRef, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { gsap } from 'gsap';

/**
 * CinematicLandingCamera
 * Plays a dramatic camera sweep on first load:
 * 1. Start far away in deep space
 * 2. Slowly drift toward the solar system
 * 3. Arc around to reveal the full system
 * 4. Settle into the default overview position
 * After the animation completes, hand control back to OrbitControls.
 */
export const CinematicLandingCamera = ({ onComplete }: { onComplete: () => void }) => {
  const { camera } = useThree();
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;

    // Start position — far away, high angle, looking down at the system
    camera.position.set(200, 180, 500);
    camera.lookAt(0, 0, 0);

    const tl = gsap.timeline({
      onComplete: () => {
        onComplete();
      },
    });

    // Phase 1: Slow approach from deep space (4s)
    tl.to(camera.position, {
      x: 80,
      y: 130,
      z: 350,
      duration: 4,
      ease: 'power1.inOut',
      onUpdate: () => camera.lookAt(0, 0, 0),
    });

    // Phase 2: Arc to the side for a dramatic reveal (3s)
    tl.to(camera.position, {
      x: -60,
      y: 100,
      z: 280,
      duration: 3,
      ease: 'power2.inOut',
      onUpdate: () => camera.lookAt(0, 0, 0),
    });

    // Phase 3: Settle into the default overview position (2s)
    tl.to(camera.position, {
      x: 0,
      y: 120,
      z: 300,
      duration: 2,
      ease: 'power2.inOut',
      onUpdate: () => camera.lookAt(0, 0, 0),
    });
  }, [camera, onComplete]);

  return null;
};
