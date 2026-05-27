import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { clsx } from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';

const IconZoomIn = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
  </svg>
);
const IconZoomOut = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>
  </svg>
);
const IconReset = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-6.51L1 10"/>
  </svg>
);
const IconPanLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const IconPanRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const IconPanUp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="18 15 12 9 6 15"/>
  </svg>
);
const IconPanDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

export const CameraControlsHUD = () => {
  const [isOpen, setIsOpen] = useState(false);
  const controls = useSceneStore(s => s.controls);
  const setSelectedPlanet = useSolarSystemStore(s => s.setSelectedPlanet);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-cam-ctrl]')) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const zoom = useCallback((factor: number) => {
    if (!controls) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    const dist = cam.position.distanceTo(controls.target);
    const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, dist * factor));
    const dir = new THREE.Vector3().subVectors(cam.position, controls.target).normalize();
    const targetPos = new THREE.Vector3().copy(controls.target).addScaledVector(dir, newDist);
    gsap.to(cam.position, {
      x: targetPos.x, y: targetPos.y, z: targetPos.z,
      duration: 0.6, ease: 'power3.out', onUpdate: () => controls.update()
    });
  }, [controls]);

  const pan = useCallback((dx: number, dy: number) => {
    if (!controls) return;
    const cam = controls.object;
    const panSpeed = 30;
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    right.setFromMatrixColumn(cam.matrix, 0).normalize();
    up.setFromMatrixColumn(cam.matrix, 1).normalize();
    const panVector = new THREE.Vector3()
      .addScaledVector(right, dx * panSpeed)
      .addScaledVector(up, dy * panSpeed);
    const targetCamPos = cam.position.clone().add(panVector);
    const targetTargetPos = controls.target.clone().add(panVector);
    gsap.to(cam.position, {
      x: targetCamPos.x, y: targetCamPos.y, z: targetCamPos.z,
      duration: 0.7, ease: 'power3.out'
    });
    gsap.to(controls.target, {
      x: targetTargetPos.x, y: targetTargetPos.y, z: targetTargetPos.z,
      duration: 0.7, ease: 'power3.out', onUpdate: () => controls.update()
    });
  }, [controls]);

  const reset = useCallback(() => {
    if (!controls) return;
    const cam = controls.object;
    setSelectedPlanet(null);
    gsap.to(cam.position, { x: 0, y: 100, z: 250, duration: 1.5, ease: 'power3.inOut' });
    gsap.to(controls.target, {
      x: 0, y: 0, z: 0,
      duration: 1.5, ease: 'power3.inOut', onUpdate: () => controls.update()
    });
  }, [controls, setSelectedPlanet]);

  const btnBase =
    'flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--border-default)] bg-[var(--bg-card)] backdrop-blur-xl text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)] transition-all duration-200 cursor-pointer select-none';

  return (
    <div data-cam-ctrl className="relative pointer-events-auto">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          'flex items-center h-9 px-4 rounded-full border font-display text-xs tracking-widest uppercase transition-all duration-300',
          isOpen
            ? 'bg-[var(--accent-gold)] text-[var(--text-on-accent)] border-[var(--accent-gold)]'
            : 'bg-[var(--surface-1)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]',
        )}
        style={{ boxShadow: 'var(--shadow-sm)' }}
      >
        <span>NAVIGATE</span>
        {isOpen ? <ChevronUp size={12} className="ml-1.5 inline" /> : <ChevronDown size={12} className="ml-1.5 inline" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 mt-2 z-50 flex flex-col items-center gap-2 p-2.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-translucent)] backdrop-blur-xl"
            style={{ boxShadow: 'var(--shadow-lg)' }}
          >
            <div className="flex items-center gap-1.5 pb-2 border-b border-[var(--border-default)]">
              <button className={btnBase} onClick={() => zoom(1.25)} title="Zoom Out">
                <IconZoomOut />
              </button>
              <button className={btnBase} onClick={() => zoom(0.8)} title="Zoom In">
                <IconZoomIn />
              </button>
            </div>

            <div className="flex flex-col items-center gap-1.5 py-1">
              <button className={btnBase} onClick={() => pan(0, 1)} title="Pan Up">
                <IconPanUp />
              </button>
              <div className="flex gap-1.5">
                <button className={btnBase} onClick={() => pan(-1, 0)} title="Pan Left">
                  <IconPanLeft />
                </button>
                <button className={btnBase} onClick={() => pan(0, -1)} title="Pan Down">
                  <IconPanDown />
                </button>
                <button className={btnBase} onClick={() => pan(1, 0)} title="Pan Right">
                  <IconPanRight />
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-default)]">
              <button
                className={`${btnBase} hover:text-[var(--status-bad)] hover:border-[color-mix(in_srgb,var(--status-bad)_40%,transparent)] hover:bg-[color-mix(in_srgb,var(--status-bad)_10%,transparent)]`}
                onClick={reset}
                title="Reset View"
              >
                <IconReset />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
