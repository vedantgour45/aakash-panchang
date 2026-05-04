import { motion, AnimatePresence } from 'framer-motion';
import { GlassPanel } from '../ui/GlassPanel';
import { X, Loader2, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useSolarSystemStore } from '../../store/useSolarSystemStore';
import { usePanchang } from '../../hooks/useAstrology';
import { Shimmer } from '../ui/Shimmer';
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
            className="fixed inset-0 z-40 bg-[#02050a]/85 backdrop-blur-3xl pointer-events-auto"
          />
          
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="fixed bottom-0 left-0 right-0 z-50 h-[85vh] md:h-[65vh] bg-panel-bg border-t border-panel-border overflow-y-auto rounded-t-3xl p-4 md:p-6 pointer-events-auto"
          >
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="font-display text-2xl text-gold mb-0.5">
                    {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </h2>
                  {isLoading ? (
                    <Shimmer className="h-5 w-28 opacity-20" />
                  ) : (
                    <p className={cn("text-base text-secondary", getTypographyClass(panchang?.core.tithi.name, false))}>
                      {panchang?.core.tithi.paksha} {panchang?.core.tithi.name}
                    </p>
                  )}
                </div>
                <button onClick={onClose} className="p-2 text-secondary hover:text-white bg-white/5 rounded-full backdrop-blur-sm transition-all">
                  <X size={20} />
                </button>
              </div>

              {isError ? (
                <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
                  <Info className="text-red-400 opacity-40" size={36} />
                  <p className="font-display tracking-widest text-secondary">Unable to sync with celestial servers</p>
                  <button onClick={onClose} className="text-xs text-gold underline tracking-widest uppercase">Go Back</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-display text-sm tracking-widest text-gold opacity-80 uppercase border-b border-white/10 pb-1.5 flex justify-between items-center">
                      <span>Astrological Data</span>
                      {panchang && <span className="text-[10px] opacity-40 italic">{panchang.provider}</span>}
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {isLoading ? Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 rounded-lg p-2.5">
                          <Shimmer className="h-2 w-10 mb-1.5 opacity-10" />
                          <Shimmer className="h-3.5 w-16 opacity-20" />
                        </div>
                      )) : (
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
                      whileHover={{ scale: 1.02, backgroundColor: 'rgba(230, 195, 135, 0.25)' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setViewMode('solar-system');
                        setSelectedPlanet('earth');
                        triggerFlyTo('earth');
                        onClose();
                        navigate('/');
                      }}
                      className="w-full py-3 bg-gold/10 border border-gold/40 rounded-xl flex items-center justify-center gap-2 group transition-all backdrop-blur-sm"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse shadow-[0_0_12px_var(--color-gold)]" />
                      <span className="font-display text-gold tracking-[0.3em] uppercase text-xs">Observe Cosmic Alignment</span>
                    </motion.button>
                    
                    {!isLoading && (
                      <div className="space-y-2">
                        <h3 className="font-display text-sm tracking-widest text-gold opacity-80 uppercase border-b border-white/10 pb-1.5">Solar & Lunar Activity</h3>
                        <div className="flex justify-between items-center p-2.5 rounded bg-gold/5 border border-gold/10">
                          <span className="text-secondary text-xs">Sunrise / Sunset</span>
                          <span className="text-gold font-data text-xs">{panchang?.times.sunrise} — {panchang?.times.sunset}</span>
                        </div>
                        <div className="flex justify-between items-center p-2.5 rounded bg-white/5 border border-white/10">
                          <span className="text-secondary text-xs">Moonrise / Moonset</span>
                          <span className="text-primary font-data text-xs">{panchang?.times.moonrise} — {panchang?.times.moonset}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col items-center p-4 border border-white/5 rounded-xl bg-gradient-to-b from-transparent to-white/5">
                      {isLoading ? (
                        <div className="w-24 h-24 rounded-full bg-white/10 animate-pulse mb-3" />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-moon-silver shadow-[0_0_40px_rgba(168,192,216,0.3)] mb-3" />
                      )}
                      <span className="text-xs tracking-widest text-secondary font-display uppercase">
                        {isLoading ? <Shimmer className="h-3.5 w-20 opacity-20" /> : `${panchang?.core.tithi.name} Moon`}
                      </span>
                    </div>

                    {!isLoading && panchang?.festivals && panchang.festivals.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-display text-sm tracking-widest text-gold opacity-80 uppercase border-b border-white/10 pb-1.5">Observances</h3>
                        <div className="space-y-2">
                          {panchang.festivals.map((fest, idx) => (
                            <GlassPanel key={idx} className="p-3 border-l-2 border-l-gold/40">
                              <h4 className={cn("text-sm mb-0.5", getTypographyClass(fest.name, true))}>{fest.name}</h4>
                              <p className={cn("text-secondary text-xs leading-relaxed", getTypographyClass(fest.description, false))}>{fest.description}</p>
                            </GlassPanel>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {!isLoading && (!panchang?.festivals || panchang.festivals.length === 0) && (
                      <div className="flex flex-col items-center justify-center p-8 opacity-30 text-center">
                        <Loader2 className="mb-2 opacity-20" size={24} />
                        <p className="text-xs uppercase tracking-widest">No major festivals recorded for this day</p>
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
  <div className="bg-white/5 border border-white/10 rounded-lg p-2.5 group hover:bg-white/10 transition-colors">
    <div className="text-xs text-secondary uppercase tracking-wider mb-0.5 font-data group-hover:text-gold transition-colors">{label}</div>
    <div className={cn("text-primary font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis text-sm", getTypographyClass(value, false))}>{value}</div>
  </div>
);
