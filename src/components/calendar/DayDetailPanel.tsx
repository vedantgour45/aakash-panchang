import { motion, AnimatePresence } from 'framer-motion';
import { GlassPanel } from '../ui/GlassPanel';
import { X, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
  const setSelectedPlanet = useSolarSystemStore(s => s.setSelectedPlanet);
  const triggerFlyTo = useSolarSystemStore(s => s.triggerFlyTo);

  const { data: panchang, isLoading, isError } = usePanchang(date);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 pointer-events-auto"
            style={{ backgroundColor: 'color-mix(in srgb, var(--bg-body) 70%, transparent)' }}
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="fixed bottom-0 left-0 right-0 z-50 h-[80vh] md:h-[60vh] overflow-y-auto rounded-t-3xl p-5 md:p-6 pointer-events-auto"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderTop: '1px solid var(--border-default)',
              boxShadow: '0 -10px 30px rgba(31, 29, 26, 0.10)',
            }}
          >
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="font-display text-xl md:text-2xl text-[var(--text-primary)] tracking-tight mb-0.5">
                    {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </h2>
                  {isLoading ? (
                    <Skeleton variant="line" className="h-4 w-28" />
                  ) : (
                    <p className={cn('text-sm text-[var(--text-secondary)]', getTypographyClass(panchang?.core.tithi.name, false))}>
                      {panchang?.core.tithi.paksha} {panchang?.core.tithi.name}
                    </p>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-subtle)] rounded-full transition-colors"
                  aria-label="Close"
                >
                  <X size={20} />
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
                  <div className="space-y-4">
                    <h3 className="font-display text-xs tracking-[0.2em] text-[var(--text-tertiary)] uppercase border-b border-[var(--border-default)] pb-1.5 flex justify-between items-center">
                      <span>Astrological Data</span>
                      {panchang && <span className="text-[10px] opacity-60 italic normal-case tracking-normal">{panchang.provider}</span>}
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      {isLoading
                        ? Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md p-2.5">
                              <Skeleton variant="line" className="h-2 w-10 mb-1.5" />
                              <Skeleton variant="line" className="h-3 w-16" />
                            </div>
                          ))
                        : (
                            <>
                              <DataChip label="Tithi" value={panchang?.core.tithi.name || '---'} />
                              <DataChip label="Nakshatra" value={panchang?.core.nakshatra.name || '---'} />
                              <DataChip label="Yoga" value={panchang?.core.yoga.name || '---'} />
                              <DataChip label="Karana" value={panchang?.core.karana.name || '---'} />
                              <DataChip label="Paksha" value={panchang?.core.tithi.paksha || '---'} />
                              <DataChip label="Vara" value={date.toLocaleDateString('en-US', { weekday: 'long' })} />
                            </>
                          )}
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        setViewMode('solar-system');
                        setSelectedPlanet('earth');
                        triggerFlyTo('earth');
                        onClose();
                        navigate('/');
                      }}
                      className="w-full py-2.5 rounded-md flex items-center justify-center gap-2 transition-all"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--accent-gold) 12%, transparent)',
                        border: '1px solid color-mix(in srgb, var(--accent-gold) 40%, transparent)',
                        color: 'var(--accent-gold)',
                      }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-gold)' }} />
                      <span className="font-display tracking-[0.25em] uppercase text-xs">Observe Cosmic Alignment</span>
                    </motion.button>

                    {!isLoading && (
                      <div className="space-y-2">
                        <h3 className="font-display text-xs tracking-[0.2em] text-[var(--text-tertiary)] uppercase border-b border-[var(--border-default)] pb-1.5">Solar & Lunar Activity</h3>
                        <div className="flex justify-between items-center p-2.5 rounded-md bg-[color-mix(in_srgb,var(--accent-gold)_8%,transparent)] border border-[color-mix(in_srgb,var(--accent-gold)_20%,transparent)]">
                          <span className="text-[var(--text-secondary)] text-xs">Sunrise / Sunset</span>
                          <span className="text-[var(--accent-gold)] font-data text-xs">{panchang?.times.sunrise} — {panchang?.times.sunset}</span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                          <span className="text-[var(--text-secondary)] text-xs">Moonrise / Moonset</span>
                          <span className="text-[var(--text-primary)] font-data text-xs">{panchang?.times.moonrise} — {panchang?.times.moonset}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col items-center p-4 border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-subtle)]">
                      {isLoading ? (
                        <div className="w-20 h-20 rounded-full bg-[var(--bg-subtle)] animate-pulse mb-3" />
                      ) : (
                        <div
                          className="w-20 h-20 rounded-full mb-3"
                          style={{
                            background: 'radial-gradient(circle at 30% 30%, #f5efe1, #cdb98e 60%, #8a7050)',
                            boxShadow: '0 0 30px color-mix(in srgb, var(--accent-gold) 25%, transparent)',
                          }}
                        />
                      )}
                      <span className="text-xs tracking-widest text-[var(--text-secondary)] font-display uppercase">
                        {isLoading ? <Skeleton variant="line" className="h-3 w-20" /> : `${panchang?.core.tithi.name} Moon`}
                      </span>
                    </div>

                    {!isLoading && panchang?.festivals && panchang.festivals.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-display text-xs tracking-[0.2em] text-[var(--text-tertiary)] uppercase border-b border-[var(--border-default)] pb-1.5">Observances</h3>
                        <div className="space-y-2">
                          {panchang.festivals.map((fest, idx) => (
                            <GlassPanel key={idx} className="p-3 border-l-2" style={{ borderLeftColor: 'color-mix(in srgb, var(--accent-gold) 60%, transparent)' }}>
                              <h4 className={cn('text-sm mb-0.5 text-[var(--text-primary)]', getTypographyClass(fest.name, true))}>{fest.name}</h4>
                              <p className={cn('text-xs leading-relaxed text-[var(--text-secondary)]', getTypographyClass(fest.description, false))}>{fest.description}</p>
                            </GlassPanel>
                          ))}
                        </div>
                      </div>
                    )}

                    {!isLoading && (!panchang?.festivals || panchang.festivals.length === 0) && (
                      <div className="flex flex-col items-center justify-center p-6 opacity-60 text-center">
                        <p className="text-xs text-[var(--text-tertiary)] uppercase tracking-widest">No major festivals recorded for this day</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const DataChip = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md p-2.5 group hover:border-[color-mix(in_srgb,var(--accent-gold)_30%,transparent)] transition-colors">
    <div className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider mb-0.5 font-data">{label}</div>
    <div className={cn('text-[var(--text-primary)] font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis text-sm', getTypographyClass(value, false))}>{value}</div>
  </div>
);
