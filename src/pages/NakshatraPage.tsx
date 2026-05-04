import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { NAKSHATRA_NAMES } from '../lib/panchang/nakshatra';
import { usePanchang } from '../hooks/useAstrology';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Shimmer } from '../components/ui/Shimmer';

export const NakshatraPage = () => {
  const { data: panchang, isLoading } = usePanchang();
  const [moonAngle, setMoonAngle] = useState(0);
  
  // Find the active index based on live API data
  const activeIndex = panchang ? NAKSHATRA_NAMES.indexOf(panchang.core.nakshatra.name) : -1;

  const requestRef = useRef<number>(0);

  useEffect(() => {
    const animate = (time: number) => {
      // One full revolution every 27 seconds for visualization
      const seconds = time / 1000;
      setMoonAngle((seconds % 27) * (360 / 27));
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const segments = Array.from({ length: 27 }, (_, i) => i);
  const segmentAngle = 360 / 27;

  return (
    <div className="relative w-full h-full min-h-screen overflow-hidden flex flex-col pt-24 pb-16 items-center">
      <div className="max-w-7xl mx-auto w-full px-6 flex flex-col items-center">
        
        <div className="flex flex-col items-center mb-16 text-center">
          <h1 className="font-display text-3xl md:text-4xl text-gold mb-1 tracking-widest uppercase">The Nakshatra Wheel</h1>
          <p className="font-data text-secondary tracking-[0.4em] uppercase text-base opacity-60">Lunar Mansion Cyclical Progression</p>
        </div>

        {/* The Wheel Container with 3D Tilt */}
        <div className="relative w-[320px] h-[320px] md:w-[600px] md:h-[600px] flex items-center justify-center transition-transform duration-700 hover:rotate-3"
             style={{ perspective: '1200px' }}>
          
          <div className="relative w-full h-full flex items-center justify-center"
               style={{ transform: 'rotateX(40deg) rotateZ(0deg)' }}>
            
            {/* SVG Wheel */}
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_30px_rgba(230,195,135,0.15)]">
              {/* Central hub */}
              <circle cx="50" cy="50" r="12" fill="url(#central-gradient)" className="animate-pulse" />
              
              <defs>
                <radialGradient id="central-gradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--color-gold-bright)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
                <radialGradient id="ring-gradient" cx="50%" cy="50%" r="50%">
                  <stop offset="60%" stopColor="#0a0818" />
                  <stop offset="100%" stopColor="#1a1535" />
                </radialGradient>
              </defs>

              {/* Segments */}
              {segments.map((i) => {
                const rotation = i * segmentAngle;
                const isActive = i === activeIndex;
                
                return (
                  <g key={i} transform={`rotate(${rotation} 50 50)`}>
                    <path
                      d="M 50 50 L 50 5 A 45 45 0 0 1 60.3 6.4 Z"
                      fill={isActive ? 'rgba(230,195,135,0.15)' : 'rgba(20,20,40,0.4)'}
                      stroke={isActive ? 'var(--color-gold)' : 'rgba(230,195,135,0.1)'}
                      strokeWidth="0.1"
                      className="transition-all duration-500"
                    />
                    {/* Text Label - rotated for readability */}
                    <text
                      x="50" y="8"
                      fontSize="1.2"
                      fill={isActive ? 'var(--color-gold)' : 'rgba(230,195,135,0.4)'}
                      textAnchor="middle"
                      className="font-display tracking-widest"
                      transform={`rotate(${segmentAngle/2} 50 50)`}
                    >
                      {NAKSHATRA_NAMES[i]}
                    </text>
                  </g>
                );
              })}

              {/* Outer boundary star line */}
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(230,195,135,0.05)" strokeWidth="0.2" />
              
              {/* Moving Moon Indicator */}
              <g transform={`rotate(${moonAngle} 50 50)`}>
                <circle cx="50" cy="5" r="1.5" fill="var(--color-moon-silver)" className="blur-[1px]" />
                <circle cx="50" cy="5" r="0.8" fill="white" />
                <path d="M 50 5 L 50 50" stroke="var(--color-moon-silver)" strokeWidth="0.05" opacity="0.3" strokeDasharray="1 1" />
              </g>
            </svg>
          </div>

          {/* Active Detail Overlay */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <GlassPanel className="p-4 md:p-8 rounded-full border-gold/30 text-center flex flex-col items-center justify-center w-40 h-40 md:w-64 md:h-64 backdrop-blur-xl bg-void/40">
              {isLoading ? (
                <div className="flex flex-col items-center gap-2">
                  <Shimmer className="w-20 h-4 mb-2 opacity-20" />
                  <Shimmer className="w-32 h-8 opacity-30" />
                </div>
              ) : (
                <>
                  <span className="text-sm md:text-sm text-secondary tracking-[0.5em] uppercase mb-2">Live Mansion</span>
                  <h2 className="text-2xl md:text-5xl font-display text-gold mb-1">{panchang?.core.nakshatra.name}</h2>
                  <div className="w-12 h-[1px] bg-gold/40 my-3" />
                  <span className="text-sm md:text-xs text-secondary tracking-widest uppercase italic">Lord: {panchang?.core.nakshatra.lord}</span>
                </>
              )}
            </GlassPanel>
          </div>
        </div>

        {/* Info panel */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-16 w-full max-w-2xl"
        >
          <GlassPanel className="p-8">
            <h3 className="font-display text-gold tracking-widest text-lg mb-4 border-b border-white/10 pb-2">Celestial Wisdom</h3>
            <p className="text-secondary leading-relaxed mb-4 text-base md:text-base">
              The {panchang?.core.nakshatra.name || 'Nakshatras'} is one of the 27 lunar mansions in Vedic astrology. Today the Moon transits through this celestial segment, influencing the planetary energy grid.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="flex flex-col">
                <span className="text-sm text-tertiary uppercase tracking-wider mb-1 font-data">Current Tithi</span>
                <span className="text-primary font-medium tracking-widest">{panchang?.core.tithi.name} ({panchang?.core.tithi.paksha})</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-tertiary uppercase tracking-wider mb-1 font-data">Data Source</span>
                <span className="text-gold font-medium tracking-widest uppercase text-sm">{panchang?.provider}</span>
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
};

export default NakshatraPage;
