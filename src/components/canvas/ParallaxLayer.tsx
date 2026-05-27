import { useRef, useEffect, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * ParallaxLayer — wraps background content in a group that sways gently with
 * the pointer, creating a depth-parallax illusion as the mouse moves.
 *
 * Crucially it NEVER touches the camera, so OrbitControls (click-drag rotate,
 * zoom) keep working exactly as before. The sway is a tiny rotation of the
 * wrapped group around the scene origin — far layers (stars, dust) drift
 * laterally relative to the camera-anchored planets, which reads as parallax.
 *
 * Respects prefers-reduced-motion.
 */
export const ParallaxLayer = ({ children, strength = 1 }: { children: ReactNode; strength?: number }) => {
  const ref = useRef<THREE.Group>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduced.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => { reduced.current = e.matches; };
    mq.addEventListener?.('change', onChange);

    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onMove);
      mq.removeEventListener?.('change', onChange);
    };
  }, []);

  useFrame(() => {
    const g = ref.current;
    if (!g || reduced.current) return;
    // Horizontal mouse → yaw; vertical mouse → pitch. Small angles only.
    const targetY = mouse.current.x * 0.06 * strength;
    const targetX = mouse.current.y * 0.04 * strength;
    g.rotation.y += (targetY - g.rotation.y) * 0.04;
    g.rotation.x += (targetX - g.rotation.x) * 0.04;
  });

  return <group ref={ref}>{children}</group>;
};
