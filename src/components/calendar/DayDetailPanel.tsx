import { motion, AnimatePresence } from 'framer-motion';
import { MoonPhase } from '../ui/MoonPhase';
import { tithiToMoon } from '../../lib/moonPhase';
import { X, Info, Sparkles, Sunrise, Moon as MoonIcon, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { usePanchang } from '../../hooks/useAstrology';
import { Skeleton } from '../ui/Skeleton';
import { cn, getTypographyClass } from '../../lib/utils';

interface DayDetailPanelProps {
  isOpen: boolean;
  date: Date;
  onClose: () => void;
}

export const DayDetailPanel = ({ isOpen, date, onClose }: DayDetailPanelProps) => {
  const navigate = useNavigate();
  const setViewMode = useAppStore(s => s.setViewMode);
  const triggerFlyTo = useSolarSystemStore(s => s.triggerFlyTo);

  const { data: panchang, isLoading, isError } = usePanchang(date);

  // Close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const moon = tithiToMoon(panchang?.core.tithi.name, panchang?.core.tithi.paksha);

  const observeAlignment = () => {
    // Deep-link into the cosmos focused on Earth. Set state BEFORE navigating
    // so CinematicLandingCamera sees the selection on mount and skips its intro.
    setViewMode('solar-system');
    triggerFlyTo('earth');
    onClose();
    navigate('/');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 pointer-events-auto backdrop-blur-md"
            style={{
              zIndex: 'var(--z-overlay)',
              backgroundColor: 'color-mix(in srgb, var(--canvas) 78%, transparent)',
            }}
          />

          {/* Centered modal */}
          <div
            className="fixed inset-0 flex items-center justify-center p-4 md:p-6 pointer-events-none"
            style={{ zIndex: 'var(--z-modal)' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              role="dialog"
              aria-modal="true"
              className="pointer-events-auto w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl"
              style={{
                backgroundColor: 'var(--surface-1)',
                border: '1px solid var(--border-default)',
                boxShadow: 'var(--shadow-lifted)',
              }}
            >
              {/* Accent bar */}
              <div
                className="h-1 w-full"
                style={{ background: 'linear-gradient(90deg, var(--accent-gold), var(--accent-warm-soft), transparent)' }}
              />

              <div className="p-5 md:p-6">
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <span className="eyebrow block mb-1.5">
                      {date.toLocaleDateString('en-US', { weekday: 'long' })}
                    </span>
                    <h2 className="font-display text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight leading-[1.1]">
                      {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </h2>
                    {isLoading ? (
                      <Skeleton variant="line" className="h-4 w-32 mt-2" />
                    ) : (
                      <p className={cn('text-sm text-[var(--text-secondary)] mt-1', getTypographyClass(panchang?.core.tithi.name, false))}>
                        {panchang?.core.tithi.paksha} {panchang?.core.tithi.name} · {moon.label}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--surface-2)] rounded-full transition-colors shrink-0"
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                {isError ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
                    <Info className="text-[var(--status-bad)] opacity-70" size={32} />
                    <p className="font-display text-[var(--text-secondary)] text-sm">Unable to sync celestial data</p>
                    <button onClick={onClose} className="text-xs text-[var(--accent-gold)] underline tracking-widest uppercase">Close</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Left — astrological data */}
                    <div className="space-y-4">
                      <div>
                        <h3 className="eyebrow flex justify-between items-center border-b border-[var(--border-default)] pb-1.5 mb-3">
                          <span>Astrological data</span>
                          {panchang && <span className="text-[9px] opacity-60 normal-case tracking-normal text-[var(--text-tertiary)]">{panchang.provider}</span>}
                        </h3>

                        <div className="grid grid-cols-2 gap-2">
                          {isLoading
                            ? Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="bg-[var(--surface-2)] border border-[var(--border-hairline)] rounded-md p-2.5">
                                  <Skeleton variant="line" className="h-2 w-10 mb-1.5" />
                                  <Skeleton variant="line" className="h-3 w-16" />
                                </div>
                              ))
                            : (
                                <>
                                  <DataChip label="Tithi" value={panchang?.core.tithi.name || '—'} />
                                  <DataChip label="Nakshatra" value={panchang?.core.nakshatra.name || '—'} />
                                  <DataChip label="Yoga" value={panchang?.core.yoga.name || '—'} />
                                  <DataChip label="Karana" value={panchang?.core.karana.name || '—'} />
                                  <DataChip label="Paksha" value={panchang?.core.tithi.paksha || '—'} />
                                  <DataChip label="Vara" value={date.toLocaleDateString('en-US', { weekday: 'long' })} />
                                </>
                              )}
                        </div>
                      </div>

                      {!isLoading && (
                        <div className="space-y-2">
                          <h3 className="eyebrow border-b border-[var(--border-default)] pb-1.5">Solar &amp; lunar</h3>
                          <div className="flex justify-between items-center p-2.5 rounded-md border" style={{ backgroundColor: 'color-mix(in srgb, var(--accent-gold) 8%, transparent)', borderColor: 'color-mix(in srgb, var(--accent-gold) 20%, transparent)' }}>
                            <span className="text-[var(--text-secondary)] text-xs flex items-center gap-1.5"><Sunrise size={12} style={{ color: 'var(--accent-gold)' }} /> Sunrise / Sunset</span>
                            <span className="text-[var(--accent-gold)] font-data text-xs">{panchang?.times.sunrise} — {panchang?.times.sunset}</span>
                          </div>
                          <div className="flex justify-between items-center p-2.5 rounded-md bg-[var(--surface-2)] border border-[var(--border-hairline)]">
                            <span className="text-[var(--text-secondary)] text-xs flex items-center gap-1.5"><MoonIcon size={12} style={{ color: 'var(--accent-cool)' }} /> Moonrise / Moonset</span>
                            <span className="text-[var(--text-primary)] font-data text-xs">{panchang?.times.moonrise} — {panchang?.times.moonset}</span>
                          </div>
                        </div>
                      )}

                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={observeAlignment}
                        className="w-full py-2.5 rounded-md flex items-center justify-center gap-2 transition-all"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--accent-gold) 14%, transparent)',
                          border: '1px solid color-mix(in srgb, var(--accent-gold) 40%, transparent)',
                          color: 'var(--accent-gold)',
                        }}
                      >
                        <span className="font-display tracking-[0.2em] uppercase text-xs">Observe Cosmic Alignment</span>
                        <ArrowRight size={14} />
                      </motion.button>
                    </div>

                    {/* Right — moon + observances */}
                    <div className="space-y-4">
                      <div className="flex flex-col items-center p-5 border border-[var(--border-hairline)] rounded-xl bg-[var(--surface-2)]">
                        {isLoading ? (
                          <div className="w-24 h-24 rounded-full bg-[var(--surface-3)] animate-pulse mb-3" />
                        ) : (
                          <MoonPhase illumination={moon.illumination} waxing={moon.waxing} size={104} className="mb-3" />
                        )}
                        <span className="text-xs tracking-widest text-[var(--text-secondary)] font-display uppercase text-center">
                          {isLoading ? <Skeleton variant="line" className="h-3 w-20" /> : moon.label}
                        </span>
                        {!isLoading && (
                          <span className="text-[10px] text-[var(--text-tertiary)] font-data mt-1">
                            {Math.round(moon.illumination * 100)}% illuminated
                          </span>
                        )}
                      </div>

                      {!isLoading && panchang?.festivals && panchang.festivals.length > 0 ? (
                        <div className="space-y-2">
                          <h3 className="eyebrow border-b border-[var(--border-default)] pb-1.5 flex items-center gap-1.5">
                            <Sparkles size={10} /> Observances
                          </h3>
                          <div className="space-y-2">
                            {panchang.festivals.map((fest, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-lg border-l-2"
                                style={{
                                  backgroundColor: 'color-mix(in srgb, var(--accent-gold) 6%, transparent)',
                                  borderLeftColor: 'color-mix(in srgb, var(--accent-gold) 60%, transparent)',
                                }}
                              >
                                <h4 className={cn('text-sm mb-0.5 text-[var(--text-primary)]', getTypographyClass(fest.name, true))}>{fest.name}</h4>
                                {fest.description && (
                                  <p className={cn('text-xs leading-relaxed text-[var(--text-secondary)]', getTypographyClass(fest.description, false))}>{fest.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : !isLoading ? (
                        <div className="flex flex-col items-center justify-center p-6 opacity-60 text-center">
                          <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-widest">No major festivals this day</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

const DataChip = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-[var(--surface-2)] border border-[var(--border-hairline)] rounded-md p-2.5 group hover:border-[color-mix(in_srgb,var(--accent-gold)_30%,transparent)] transition-colors">
    <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider mb-0.5 font-data">{label}</div>
    <div className={cn('text-[var(--text-primary)] font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis text-sm', getTypographyClass(value, false))}>{value}</div>
  </div>
);
