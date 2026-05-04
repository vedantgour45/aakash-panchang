import { GlassPanel } from '../ui/GlassPanel';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { PLANETS } from '../../data/planets';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Globe, Orbit, RotateCw, ThermometerSun } from 'lucide-react';

const TYPE_LABELS: Record<string, string> = {
  'rocky':      'Rocky Planet',
  'gas-giant':  'Gas Giant',
  'ice-giant':  'Ice Giant',
  'star':       'Star',
  'satellite':  'Natural Satellite',
};

const FACTS: Record<string, { label: string; value: string; icon: typeof Globe }[]> = {
  mercury: [
    { label: 'Type', value: 'Terrestrial', icon: Globe },
    { label: 'Orbital Period', value: '88 days', icon: Orbit },
    { label: 'Day Length', value: '58.6 Earth days', icon: RotateCw },
    { label: 'Avg Temp', value: '167°C', icon: ThermometerSun },
  ],
  venus: [
    { label: 'Type', value: 'Terrestrial', icon: Globe },
    { label: 'Orbital Period', value: '225 days', icon: Orbit },
    { label: 'Day Length', value: '243 Earth days', icon: RotateCw },
    { label: 'Avg Temp', value: '464°C', icon: ThermometerSun },
  ],
  earth: [
    { label: 'Type', value: 'Terrestrial', icon: Globe },
    { label: 'Orbital Period', value: '365.25 days', icon: Orbit },
    { label: 'Day Length', value: '24 hours', icon: RotateCw },
    { label: 'Avg Temp', value: '15°C', icon: ThermometerSun },
  ],
  mars: [
    { label: 'Type', value: 'Terrestrial', icon: Globe },
    { label: 'Orbital Period', value: '687 days', icon: Orbit },
    { label: 'Day Length', value: '24.6 hours', icon: RotateCw },
    { label: 'Avg Temp', value: '-65°C', icon: ThermometerSun },
  ],
  jupiter: [
    { label: 'Type', value: 'Gas Giant', icon: Globe },
    { label: 'Orbital Period', value: '11.86 years', icon: Orbit },
    { label: 'Day Length', value: '9.9 hours', icon: RotateCw },
    { label: 'Avg Temp', value: '-110°C', icon: ThermometerSun },
  ],
  saturn: [
    { label: 'Type', value: 'Gas Giant', icon: Globe },
    { label: 'Orbital Period', value: '29.46 years', icon: Orbit },
    { label: 'Day Length', value: '10.7 hours', icon: RotateCw },
    { label: 'Avg Temp', value: '-140°C', icon: ThermometerSun },
  ],
  uranus: [
    { label: 'Type', value: 'Ice Giant', icon: Globe },
    { label: 'Orbital Period', value: '84 years', icon: Orbit },
    { label: 'Day Length', value: '17.2 hours', icon: RotateCw },
    { label: 'Avg Temp', value: '-195°C', icon: ThermometerSun },
  ],
  neptune: [
    { label: 'Type', value: 'Ice Giant', icon: Globe },
    { label: 'Orbital Period', value: '164.8 years', icon: Orbit },
    { label: 'Day Length', value: '16.1 hours', icon: RotateCw },
    { label: 'Avg Temp', value: '-200°C', icon: ThermometerSun },
  ],
  sun: [
    { label: 'Type', value: 'G-type Star', icon: Globe },
    { label: 'Surface Temp', value: '5,500°C', icon: ThermometerSun },
    { label: 'Core Temp', value: '15M°C', icon: ThermometerSun },
    { label: 'Age', value: '4.6 billion yrs', icon: Orbit },
  ],
};

export const PlanetCard = () => {
  const selectedPlanet = useSolarSystemStore(state => state.selectedPlanet);
  const setSelectedPlanet = useSolarSystemStore(state => state.setSelectedPlanet);

  const planetData = PLANETS.find((p) => p.name === selectedPlanet);
  const facts = selectedPlanet ? FACTS[selectedPlanet] : undefined;

  return (
    <AnimatePresence>
      {planetData && (
        <>
          {/* Overlay to intercept clicks and blur background */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPlanet(null)}
            className="fixed inset-0 z-40 bg-[#02050a]/70 backdrop-blur-2xl pointer-events-auto"
          />

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
            className="fixed right-4 md:right-8 top-1/2 -translate-y-1/2 w-80 max-h-[90vh] pointer-events-auto z-50 overflow-y-auto rounded-2xl custom-scrollbar"
          >
            <GlassPanel className="p-0 overflow-hidden bg-black/80 border-white/10" style={{
              boxShadow: `0 0 50px ${planetData.glowColor}33, 0 20px 80px rgba(0,0,0,0.95)`,
            }}>
            {/* Header with color accent */}
            <div 
              className="h-1 w-full"
              style={{ 
                background: `linear-gradient(90deg, ${planetData.color}, ${planetData.glowColor}, transparent)`,
              }}
            />
            
            <div className="p-6">
              <button 
                onClick={() => setSelectedPlanet(null)}
                className="absolute top-4 right-4 text-secondary hover:text-white transition-colors"
                aria-label="Close planet details"
              >
                <X size={18} />
              </button>
              
              <div className="mb-6 relative">
                <span className="text-sm text-solar tracking-[0.4em] uppercase font-display block mb-1 opacity-70">
                  {TYPE_LABELS[planetData.type] ?? 'Cosmic Body'}
                </span>
                <h2 className="font-display text-4xl text-primary tracking-widest uppercase mb-1">
                  {planetData.displayName}
                </h2>
                <p className="font-dev-heading tracking-wide drop-shadow-[0_0_8px_rgba(230,195,135,0.4)] text-2xl text-secondary mb-3">
                  {planetData.displayNameHindi}
                </p>
                <div 
                  className="h-0.5 w-20" 
                  style={{ 
                    backgroundColor: planetData.color,
                    boxShadow: `0 0 12px ${planetData.color}`
                  }} 
                />
              </div>
              
              <div className="mb-6 p-4 bg-white/5 border border-white/5 rounded-lg">
                <p className="font-data text-base text-secondary leading-relaxed italic opacity-90">
                  &ldquo;{planetData.description}&rdquo;
                </p>
              </div>
              
              {/* Fact Grid */}
              {facts && (
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {facts.map((fact) => {
                    const Icon = fact.icon;
                    return (
                      <div key={fact.label} className="p-3 rounded-lg bg-white/5 border border-white/5">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon size={10} className="text-gold/60" />
                          <span className="text-xs text-secondary tracking-widest uppercase font-data">{fact.label}</span>
                        </div>
                        <span className="text-xs text-primary font-data tracking-wide">{fact.value}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Close hint */}
              <div className="text-center mt-2">
                <span className="text-xs text-tertiary tracking-[0.3em] uppercase font-data">
                  Click empty space to return
                </span>
              </div>
            </div>
          </GlassPanel>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
