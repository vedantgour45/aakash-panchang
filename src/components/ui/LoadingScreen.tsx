import { useProgress } from '@react-three/drei';
import { useEffect, useState } from 'react';

export const LoadingScreen = () => {
  const { progress, active, loaded, total } = useProgress();
  const [isVisible, setIsVisible] = useState(true);
  const [started, setStarted] = useState(false);
  
  // Array of atmospheric loading text
  const loadingTexts = [
    "INITIALIZING COSMOS...",
    "CALIBRATING ORBITAL MECHANICS...",
    "GENERATING ASTEROID BELT...",
    "IGNITING THE SUN...",
    "CREATING IMMERSIVE EXPERIENCE..."
  ];
  
  const [textIndex, setTextIndex] = useState(0);

  useEffect(() => {
    // Cycle through loading texts every 1.5s
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % loadingTexts.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [loadingTexts.length]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (active) {
      timeout = setTimeout(() => setStarted(true), 0);
    }
    return () => clearTimeout(timeout);
  }, [active]);

  useEffect(() => {
    // Clean successful load
    if (!active && (progress === 100 || (loaded > 0 && loaded === total))) {
      const timer = setTimeout(() => setIsVisible(false), 800);
      return () => clearTimeout(timer);
    }
    
    // Fallback: If it says it's not active anymore but started, assume loaded
    if (started && !active && progress !== 100) {
      const timer = setTimeout(() => setIsVisible(false), 1500);
      return () => clearTimeout(timer);
    }

    // Fallback: If nothing ever loads (e.g., cached or no texture manager usage) 
    // dismiss automatically after 3 seconds
    if (!started && !active && progress === 0) {
      const timer = setTimeout(() => setIsVisible(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [active, progress, started, loaded, total]);

  if (!isVisible) return null;

  // Let the simulated progress go to 100 if we are timing out but it didn't update naturally
  const displayProgress = (!active && !started) ? 100 : Math.round(progress);

  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-void transition-opacity duration-700 pointer-events-none ${
        !isVisible ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center">
        {/* Orbital rings */}
        <div className="w-32 h-32 border border-gold/20 rounded-full animate-[spin_4s_linear_infinite]" />
        <div className="absolute top-0 w-32 h-32 border-t border-gold rounded-full animate-[spin_2s_ease-in-out_infinite]" />
        <div className="absolute top-4 w-24 h-24 border border-gold/30 rounded-full animate-[spin_3s_linear_infinite_reverse]" />
        
        {/* Core glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-gold rounded-full shadow-[0_0_20px_4px_var(--color-gold)] animate-pulse" />
        
        {/* Text */}
        <div className="mt-12 flex flex-col items-center gap-4">
          <p className="font-display text-gold tracking-[0.3em] text-base md:text-base animate-pulse text-center w-80 min-h-[3rem] px-2 flex items-center justify-center">
            {loadingTexts[textIndex]}
          </p>
          
          {/* Progress bar */}
          <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gold transition-all duration-300 ease-out"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
          <p className="font-data text-secondary text-base mt-1">
            {displayProgress}%
          </p>
        </div>
      </div>
    </div>
  );
};
