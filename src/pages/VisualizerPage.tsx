import { useState, Suspense, type ComponentType } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import {
  Play, Pause, RotateCcw, ArrowLeft, Sun as SunIcon, Moon as MoonIcon,
  Eye, ChevronLeft, ChevronRight, Info, Droplets, Globe,
} from 'lucide-react';
import { PageShell } from '../components/ui/PageShell';
import type { VizStep } from '../components/visualizer/shared';
import {
  type SceneProps,
  SolarEclipseScene, SOLAR_STEPS,
  LunarEclipseScene, LUNAR_STEPS,
} from '../components/visualizer/EclipseScenes';
import { MoonPhaseScene, MOONPHASE_STEPS, MoonPhaseInset } from '../components/visualizer/MoonPhaseScene';
import { TidesScene, TIDES_STEPS } from '../components/visualizer/TidesScene';
import { SeasonsScene, SEASONS_STEPS } from '../components/visualizer/SeasonsScene';

interface VizDef {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: ComponentType<{ className?: string; style?: React.CSSProperties; size?: number }>;
  color: string;
  /** Label for the corner metric meter. */
  metric: string;
  metricGradient: string;
  steps: VizStep[];
  Scene: ComponentType<SceneProps>;
  /** Optional corner inset (e.g. Earth-view moon phase). */
  Inset?: ComponentType<{ stepIndex: number }>;
}

const VISUALIZERS: VizDef[] = [
  {
    id: 'moon-phases',
    title: 'Moon Phases',
    subtitle: 'Chandra Kala',
    description: 'Why the Moon waxes and wanes — the sunlit half we see grows and shrinks as the Moon orbits Earth.',
    icon: MoonIcon,
    color: '#C0C0C0',
    metric: 'Illumination',
    metricGradient: 'linear-gradient(90deg, #5a5a6a, #e8e8f0)',
    steps: MOONPHASE_STEPS,
    Scene: MoonPhaseScene,
    Inset: MoonPhaseInset,
  },
  {
    id: 'tides',
    title: 'Tides',
    subtitle: 'Jvaar-Bhaata',
    description: 'How the Moon\'s gravity raises two ocean bulges — and how the Sun amplifies or softens them.',
    icon: Droplets,
    color: '#5fa8ff',
    metric: 'Tidal range',
    metricGradient: 'linear-gradient(90deg, #1f4a80, #5fd0ff)',
    steps: TIDES_STEPS,
    Scene: TidesScene,
  },
  {
    id: 'seasons',
    title: 'Seasons',
    subtitle: 'Ritu Chakra',
    description: 'Earth\'s 23.5° tilt — not its distance from the Sun — gives us solstices, equinoxes, and the seasons.',
    icon: Globe,
    color: '#7fd0a0',
    metric: 'N. hemisphere sun',
    metricGradient: 'linear-gradient(90deg, #2a5a8a, #7fd0a0)',
    steps: SEASONS_STEPS,
    Scene: SeasonsScene,
  },
  {
    id: 'solar',
    title: 'Solar Eclipse',
    subtitle: 'Surya Grahan',
    description: 'The Moon passes between Sun and Earth. Its shadow cone touches Earth in a narrow band — totality.',
    icon: SunIcon,
    color: '#FFD700',
    metric: 'Sun obscured',
    metricGradient: 'linear-gradient(90deg, #FFD700, #FF6800)',
    steps: SOLAR_STEPS,
    Scene: SolarEclipseScene,
  },
  {
    id: 'lunar',
    title: 'Lunar Eclipse',
    subtitle: 'Chandra Grahan',
    description: 'Earth passes between Sun and Moon. The Moon enters Earth\'s umbra and turns copper-red.',
    icon: MoonIcon,
    color: '#DC143C',
    metric: 'Moon in umbra',
    metricGradient: 'linear-gradient(90deg, #6a3030, #DC143C)',
    steps: LUNAR_STEPS,
    Scene: LunarEclipseScene,
  },
];

export const VisualizerPage = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showLabels, setShowLabels] = useState(true);

  const active = VISUALIZERS.find((v) => v.id === selectedId);
  const totalSteps = active?.steps.length ?? 0;
  const stepData = active?.steps[currentStep];
  const coverage = stepData?.coverage ?? 0;

  const reset = () => { setCurrentStep(0); setIsPlaying(false); setProgress(0); };
  const goNext = () => { if (currentStep < totalSteps - 1) { setCurrentStep((s) => s + 1); setProgress(0); } };
  const goPrev = () => { if (currentStep > 0) { setCurrentStep((s) => s - 1); setProgress(0); } };

  const ctrlBtn = 'p-2 rounded-full border bg-[var(--surface-1)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--accent-gold)] hover:border-[var(--border-strong)] transition-colors';

  return (
    <PageShell
      title="Visualizer"
      eyebrow="Learn the sky"
      subtitle="Step-by-step explorations of how the Sun and Moon shape our world"
      maxWidth="6xl"
      rightSlot={
        active ? (
          <button
            onClick={() => { setSelectedId(null); reset(); }}
            className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent-gold)] transition-colors text-xs font-display tracking-widest uppercase"
          >
            <ArrowLeft size={14} /> All visualizers
          </button>
        ) : undefined
      }
    >
      <AnimatePresence mode="wait">
        {!active ? (
          <motion.div
            key="cards"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {VISUALIZERS.map((v) => (
              <button
                key={v.id}
                onClick={() => { setSelectedId(v.id); reset(); }}
                className="text-left p-5 rounded-xl border transition-all duration-200 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="p-2.5 rounded-lg border border-[var(--border-default)]" style={{ backgroundColor: `color-mix(in srgb, ${v.color} 14%, transparent)` }}>
                    <v.icon className="w-5 h-5" style={{ color: v.color }} />
                  </div>
                  <Eye className="w-4 h-4 text-[var(--accent-gold)] ml-auto mt-1" />
                </div>
                <h3 className="font-display text-lg text-[var(--text-primary)] tracking-tight mb-0.5">{v.title}</h3>
                <p className="text-xs text-[var(--text-tertiary)] mb-2 italic">{v.subtitle}</p>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{v.description}</p>
                <span className="text-[10px] tracking-widest uppercase text-[var(--text-tertiary)] font-data mt-3 inline-block">
                  {v.steps.length} steps
                </span>
              </button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="viewer"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
              <div>
                <h2 className="font-display text-xl md:text-2xl text-[var(--text-primary)] tracking-tight">{active.title}</h2>
                <p className="text-sm text-[var(--text-secondary)] italic">{active.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLabels((v) => !v)}
                  className="px-4 py-2 rounded-full border text-xs font-display tracking-widest uppercase transition-colors"
                  style={
                    showLabels
                      ? { backgroundColor: 'color-mix(in srgb, var(--accent-gold) 15%, transparent)', borderColor: 'var(--border-strong)', color: 'var(--accent-gold)' }
                      : { backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }
                  }
                >
                  Labels
                </button>
                <button onClick={() => setIsPlaying(!isPlaying)} className={ctrlBtn} aria-label={isPlaying ? 'Pause' : 'Play'}>
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button onClick={() => { setIsPlaying(false); setProgress(0); }} className={ctrlBtn} aria-label="Reset">
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            <div className="w-full h-[58vh] rounded-xl overflow-hidden border border-[var(--border-default)] relative" style={{ backgroundColor: '#000000', boxShadow: 'var(--shadow-card)' }}>
              <Canvas
                shadows
                gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
                onCreated={({ gl }) => gl.setClearAlpha(0)}
                camera={{ position: [0, 11, 22], fov: 50 }}
              >
                <Suspense fallback={null}>
                  <active.Scene
                    stepIndex={currentStep}
                    isPlaying={isPlaying}
                    progress={progress}
                    onProgressChange={setProgress}
                    showLabels={showLabels}
                  />
                </Suspense>
              </Canvas>

              {/* Metric meter */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--accent-gold)]/70 font-display">{active.metric}</span>
                <div className="w-32 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    animate={{ width: `${Math.round(coverage * 100)}%` }}
                    transition={{ duration: 0.6 }}
                    style={{ background: active.metricGradient }}
                  />
                </div>
                <span className="text-[10px] font-data text-[var(--text-secondary)]">{Math.round(coverage * 100)}%</span>
              </div>

              {/* Step counter */}
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/50 border border-white/10 backdrop-blur-md pointer-events-none">
                <span className="text-[10px] font-data tracking-widest uppercase text-[var(--text-secondary)]">
                  Step {currentStep + 1} / {totalSteps}
                </span>
              </div>

              {/* Optional inset (e.g. Earth-view moon phase) */}
              {active.Inset && (
                <div className="absolute bottom-3 right-3 pointer-events-none">
                  <active.Inset stepIndex={currentStep} />
                </div>
              )}
            </div>

            {/* Step navigation */}
            <div className="flex items-center gap-4">
              <button onClick={goPrev} disabled={currentStep === 0} className={`${ctrlBtn} disabled:opacity-30 disabled:cursor-not-allowed`} aria-label="Previous step">
                <ChevronLeft size={18} />
              </button>
              <div className="flex-1 flex items-center gap-2">
                {active.steps.map((s, i) => (
                  <button key={i} onClick={() => { setCurrentStep(i); setProgress(0); }} className="flex-1 flex flex-col items-center gap-1 group">
                    <div
                      className="w-full h-1 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor:
                          i === currentStep ? 'var(--accent-gold)'
                          : i < currentStep ? 'color-mix(in srgb, var(--accent-gold) 40%, transparent)'
                          : 'var(--border-default)',
                      }}
                    />
                    <span className="text-[9px] tracking-wider uppercase transition-colors font-display text-center leading-tight" style={{ color: i === currentStep ? 'var(--accent-gold)' : 'var(--text-tertiary)' }}>
                      {s.title}
                    </span>
                  </button>
                ))}
              </div>
              <button onClick={goNext} disabled={currentStep === totalSteps - 1} className={`${ctrlBtn} disabled:opacity-30 disabled:cursor-not-allowed`} aria-label="Next step">
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Step description */}
            <section className="p-5 rounded-xl border" style={{ backgroundColor: 'var(--surface-1)', borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-card)' }}>
              <h3 className="font-display text-base text-[var(--text-primary)] tracking-tight mb-1.5">{stepData?.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3">{stepData?.description}</p>
              <div className="flex items-start gap-2 pt-3 border-t border-[var(--border-hairline)]">
                <Info size={12} className="text-[var(--accent-gold)] mt-0.5 shrink-0" />
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic">{stepData?.notes}</p>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
};

export default VisualizerPage;
