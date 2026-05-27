import { GlassPanel } from "../ui/GlassPanel";
import { useSolarSystemStore } from "../../store/useSolarSystemStore";
import { PLANETS } from "../../data/planets";
import { motion, AnimatePresence } from "framer-motion";
import { X, Globe, Orbit, RotateCw, ThermometerSun } from "lucide-react";

const ICON_FOR_LABEL: Record<string, typeof Globe> = {
  Type: Globe,
  "Orbital Period": Orbit,
  "Day Length": RotateCw,
  "Avg Temp": ThermometerSun,
  "Surface Temp": ThermometerSun,
  "Core Temp": ThermometerSun,
  Age: Orbit,
  Distance: Globe,
};

export const PlanetCard = () => {
  const selectedPlanet = useSolarSystemStore((state) => state.selectedPlanet);
  const setSelectedPlanet = useSolarSystemStore(
    (state) => state.setSelectedPlanet,
  );

  const planetData = PLANETS.find((p) => p.name === selectedPlanet);

  return (
    <AnimatePresence>
      {planetData && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPlanet(null)}
            className="fixed inset-0 pointer-events-auto"
            style={{ zIndex: "var(--z-overlay)" }}
          />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            aria-hidden
            className="fixed top-0 right-0 bottom-0 w-[55%] md:w-[40%] lg:w-[30%] pointer-events-none"
            style={{
              zIndex: "var(--z-overlay)",
              background:
                "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 35%, rgba(0,0,0,0.92) 100%)",
              backdropFilter: "blur(2px)",
            }}
          />

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            className="fixed right-4 md:right-8 top-28 md:top-32 bottom-6 w-80 pointer-events-auto overflow-y-auto rounded-2xl"
            style={{ zIndex: "var(--z-sheet)" }}
          >
            <GlassPanel
              className="p-0 overflow-hidden bg-black/80 border-(--border-strong)"
              style={{
                boxShadow: `0 0 50px ${planetData.glowColor}33, 0 20px 80px rgba(0,0,0,0.95)`,
              }}
            >
              <div
                className="h-1 w-full"
                style={{
                  background: `linear-gradient(90deg, ${planetData.color}, ${planetData.glowColor}, transparent)`,
                }}
              />

              <div className="p-6">
                <button
                  onClick={() => setSelectedPlanet(null)}
                  className="absolute top-4 right-4 text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                  aria-label="Close planet details"
                >
                  <X size={18} />
                </button>

                <div className="mb-6 relative">
                  <span className="text-xs text-(--accent-gold) tracking-[0.4em] uppercase font-display block mb-1 opacity-70">
                    {planetData.typeLabel}
                  </span>
                  <div className="flex justify-between align-baseline">
                    <h2 className="font-display text-3xl text-(--text-primary) tracking-widest uppercase mb-1">
                      {planetData.displayName}
                    </h2>
                    <p
                      className="font-dev-heading tracking-wide text-xl text-(--text-secondary)"
                      style={{ textShadow: "0 0 8px rgba(255,128,31,0.4)" }}
                    >
                      {planetData.displayNameHindi}
                    </p>
                  </div>
                  <div
                    className="h-0.5 w-20"
                    style={{
                      backgroundColor: planetData.color,
                      boxShadow: `0 0 12px ${planetData.color}`,
                    }}
                  />
                </div>

                <div className="mb-6 p-4 bg-(--bg-subtle) border border-(--border-hairline) rounded-lg">
                  <p className="font-data text-sm text-(--text-secondary) leading-relaxed italic opacity-90">
                    &ldquo;{planetData.description}&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {planetData.facts.map((fact) => {
                    const Icon = ICON_FOR_LABEL[fact.label] ?? Globe;
                    return (
                      <div
                        key={fact.label}
                        className="p-3 rounded-lg bg-(--bg-subtle) border border-(--border-hairline)"
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon
                            size={11}
                            className="text-(--accent-gold)/60"
                          />
                          <span className="text-[10px] text-(--text-secondary) tracking-widest uppercase font-data">
                            {fact.label}
                          </span>
                        </div>
                        <span className="text-xs text-(--text-primary) font-data tracking-wide">
                          {fact.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </GlassPanel>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
