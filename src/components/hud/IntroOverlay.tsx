import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { Sparkles, ChevronDown, MousePointer2 } from 'lucide-react';

// Shown once per page load. A full-bleed cover that holds the hero content
// while the 3D scene loads behind it; the first scroll / touch / click zooms
// it in and fades it out, revealing the live solar system.
let introSeen = false;

export const IntroOverlay = () => {
  const [visible, setVisible] = useState(!introSeen);
  const [dismissing, setDismissing] = useState(false);
  const dismissingRef = useRef(false);
  const { progress, active } = useProgress();

  const dismiss = () => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    setDismissing(true);
  };

  useEffect(() => {
    if (!visible) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); dismiss(); };
    const onTouch = () => dismiss();
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); dismiss(); }
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible]);

  if (!visible) return null;

  const loadingDone = !active && progress >= 100;

  return (
    <AnimatePresence onExitComplete={() => { introSeen = true; setVisible(false); }}>
      {!dismissing && (
        <motion.div
          key="intro"
          onClick={dismiss}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.7, filter: 'blur(16px)' }}
          transition={{ duration: dismissing ? 0.95 : 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 flex flex-col items-center justify-center text-center px-6 cursor-pointer"
          style={{
            zIndex: 'var(--z-intro)',
            transformOrigin: '50% 45%',
            background:
              'radial-gradient(125% 95% at 50% 44%, color-mix(in srgb, var(--canvas) 32%, transparent) 0%, color-mix(in srgb, var(--canvas) 80%, transparent) 52%, var(--canvas) 100%)',
            backdropFilter: 'blur(3px)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
            className="flex flex-col items-center"
            style={{ textShadow: '0 4px 40px rgba(0,0,0,0.9)' }}
          >
            <span className="eyebrow flex items-center gap-2 mb-4 opacity-90">
              <Sparkles size={11} /> Akash Panchang
            </span>

            <h1 className="display-xl text-[var(--text-primary)] mb-5 max-w-4xl">
              The cosmos, on a calendar.
            </h1>

            <p className="font-body text-base md:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed">
              An immersive 3D solar system woven with live astronomical data and the
              Vedic Panchang — tithi, nakshatra, festivals, and the rhythm of the sky.
            </p>
          </motion.div>

          {/* Footer: progress while loading → scroll prompt when ready */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="absolute bottom-12 left-0 right-0 flex flex-col items-center gap-4"
          >
            {!loadingDone ? (
              <div className="flex flex-col items-center gap-3 w-56">
                <span className="text-[11px] tracking-[0.3em] uppercase text-[var(--text-tertiary)] font-data">
                  Igniting the cosmos · {Math.round(progress)}%
                </span>
                <div className="w-full h-px bg-[color-mix(in_srgb,var(--text-tertiary)_30%,transparent)] overflow-hidden">
                  <motion.div
                    className="h-full"
                    style={{ backgroundColor: 'var(--accent-gold)' }}
                    animate={{ width: `${Math.max(4, progress)}%` }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-2"
              >
                <motion.div
                  animate={{ y: [0, 7, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex flex-col items-center text-[var(--accent-gold)]"
                >
                  <ChevronDown size={22} />
                </motion.div>
                <span className="text-[11px] tracking-[0.3em] uppercase text-[var(--text-secondary)] font-data">
                  Scroll to enter
                </span>
                <span className="flex items-center gap-1.5 text-[10px] tracking-[0.3em] uppercase text-[var(--text-tertiary)] mt-1">
                  <MousePointer2 size={10} /> move · scroll · click
                </span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
