import React, { useEffect, useRef } from 'react';

/**
 * CosmicCursor — zero-lag design.
 * Key: uses CSS `transform: translate()` instead of left/top to avoid layout reflow.
 * Uses requestAnimationFrame to batch DOM writes.
 * Trail is kept to 5 dots with staggered frame delays.
 */
export const CosmicCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posHistory = useRef<{ x: number; y: number }[]>([]);
  const rafId = useRef<number>(0);
  const mouse = useRef({ x: -200, y: -200 });

  const TRAIL_COUNT = 5;

  useEffect(() => {
    // How many frames behind each trail dot is
    const TRAIL_DELAYS = [0, 3, 6, 10, 15];

    const onMouseMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseLeave = () => {
      mouse.current = { x: -200, y: -200 };
    };

    const loop = () => {
      const { x, y } = mouse.current;

      // Push current mouse pos to history
      posHistory.current.unshift({ x, y });
      if (posHistory.current.length > 20) posHistory.current.length = 20;

      // Update primary dot — current exact position
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${x}px, ${y}px)`;
        dotRef.current.style.opacity = x < 0 ? '0' : '1';
      }

      // Update trail dots with historical positions
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = trailRefs.current[i];
        if (!el) continue;
        const delay = TRAIL_DELAYS[i];
        const histPos = posHistory.current[delay] ?? posHistory.current[posHistory.current.length - 1] ?? { x: -200, y: -200 };
        el.style.transform = `translate(${histPos.x}px, ${histPos.y}px)`;
        el.style.opacity = x < 0 ? '0' : `${0.55 - i * 0.09}`;
      }

      rafId.current = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed top-0 left-0 z-[9999]" style={{ willChange: 'transform' }}>
      {/* Trail dots — rendered behind the main dot */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => { trailRefs.current[i] = el; }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: `${8 - i * 1.2}px`,
            height: `${8 - i * 1.2}px`,
            borderRadius: '50%',
            backgroundColor: 'var(--color-gold)',
            transform: 'translate(-200px, -200px)',
            marginLeft: `-${(8 - i * 1.2) / 2}px`,
            marginTop: `-${(8 - i * 1.2) / 2}px`,
            opacity: 0,
            pointerEvents: 'none',
            willChange: 'transform, opacity',
          }}
        />
      ))}

      {/* Primary dot */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '9px',
          height: '9px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-gold-bright)',
          boxShadow: '0 0 10px 2px var(--color-gold)',
          transform: 'translate(-200px, -200px)',
          marginLeft: '-4.5px',
          marginTop: '-4.5px',
          opacity: 0,
          pointerEvents: 'none',
          willChange: 'transform, opacity',
        }}
      />
    </div>
  );
};
