import { GlassPanel } from '../ui/GlassPanel';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { PLANETS } from '../../data/planets';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Globe, Orbit, RotateCw, ThermometerSun } from 'lucide-react';

const ICON_FOR_LABEL: Record<string, typeof Globe> = {
  'Type':           Globe,
  'Orbital Period': Orbit,
  'Day Length':     RotateCw,
  'Avg Temp':       ThermometerSun,
  'Surface Temp':   ThermometerSun,
  'Core Temp':      ThermometerSun,
  'Age':            Orbit,
  'Distance':       Globe,
};

export const PlanetCard = () => {
  const selectedPlanet = useSolarSystemStore(state => state.selectedPlanet);
  const setSelectedPlanet = useSolarSystemStore(state => state.setSelectedPlanet);

  const planetData = PLANETS.find((p) => p.name === selectedPlanet);

  return (
    <AnimatePresence>
      {planetData && (
        <>
          {/* Click-catch layer — invisible, only here so empty-space clicks dismiss the card */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPlanet(null)}
            className="fixed inset-0 z-40 pointer-events-auto"
          />

          {/* Right-side gradient that hosts the panel without obscuring the planet */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            aria-hidden
            className="fixed top-0 right-0 bottom-0 w-[55%] md:w-[40%] lg:w-[30%] z-40 pointer-events-none"
            style={{
              background:
                'linear-gradient(to right, transparent 0%, rgba(2,5,10,0.55) 35%, rgba(2,5,10,0.92) 100%)',
              backdropFilter: 'blur(2px)',
            }}
          />

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
            className="fixed right-4 md:right-8 top-28 md:top-32 bottom-6 w-80 pointer-events-auto z-50 overflow-y-auto rounded-2xl"
          >
            <GlassPanel
              className="p-0 overflow-hidden bg-black/80 border-white/10"
              style={{ boxShadow: `0 0 50px ${planetData.glowColor}33, 0 20px 80px rgba(0,0,0,0.95)` }}
            >
              <div
                className="h-1 w-full"
                style={{ background: `linear-gradient(90deg, ${planetData.color}, ${planetData.glowColor}, transparent)` }}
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
                  <span className="text-xs text-solar tracking-[0.4em] uppercase font-display block mb-1 opacity-70">
                    {planetData.typeLabel}
                  </span>
                  <h2 className="font-display text-3xl text-primary tracking-widest uppercase mb-1">
                    {planetData.displayName}
                  </h2>
                  <p className="font-dev-heading tracking-wide drop-shadow-[0_0_8px_rgba(230,195,135,0.4)] text-2xl text-secondary mb-3">
                    {planetData.displayNameHindi}
                  </p>
                  <div
                    className="h-0.5 w-20"
                    style={{ backgroundColor: planetData.color, boxShadow: `0 0 12px ${planetData.color}` }}
                  />
                </div>

                <div className="mb-6 p-4 bg-white/5 border border-white/5 rounded-lg">
                  <p className="font-data text-sm text-secondary leading-relaxed italic opacity-90">
                    &ldquo;{planetData.description}&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {planetData.facts.map((fact) => {
                    const Icon = ICON_FOR_LABEL[fact.label] ?? Globe;
                    return (
                      <div key={fact.label} className="p-3 rounded-lg bg-white/5 border border-white/5">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon size={11} className="text-gold/60" />
                          <span className="text-[10px] text-secondary tracking-widest uppercase font-data">{fact.label}</span>
                        </div>
                        <span className="text-xs text-primary font-data tracking-wide">{fact.value}</span>
                      </div>
                    );
                  })}
                </div>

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
